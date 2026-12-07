#!/usr/bin/env python3
"""r2-v46: synthesize the 248 fitness-1207 actions' voice (name / primaryCue / phase.* + their own voiceGuide lines,
zh + en) with the inherited r2-v42 / r2-v43 pipeline (tools/action-package-v3/voice.py: free Edge TTS, HipLab
processing and per-clip audit, raw TTS cache by sha256(voice|rate|text)).

    python3 tools/voice-fitness-1207/voice_fill.py --out release/app-pack-r2-v46/voice-fitness-1207 [--check-only]

* ids = main 96263447 ai-tags actions minus old main 9f22b132 (same rule as the r2-v45 build, 248);
* text = this branch's catalog/production/v3-text (= 96263447 except the 7 voiceGuide drafts mhgd approved 16:35);
  every non-voiceGuide field must equal 96263447 byte-for-byte after JSON parse (checked);
* cue points from the spec pulse track of the action's recipe (spec_pulse.mjs, fps 30);
* TTS requests are serialized; two consecutive transient TTS errors stop the run; audio processing is serialized too
  (one ffmpeg at a time);
* outputs are write-once (voice.write_once): rerun resumes, a different existing file stops the run;
* exit 1 if any action failed or the generated clip count differs from the plan (no partial success).
"""
from __future__ import annotations

import argparse
import asyncio
from concurrent.futures import ThreadPoolExecutor, as_completed
from hashlib import sha256
import json
from pathlib import Path
import subprocess
import sys
from threading import Lock
import time

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[1]
sys.path.insert(0, str(REPO / "tools/app-pack"))
sys.path.insert(0, str(REPO / "tools/pack-fitness-1207"))

import voice_fill_r2_v42 as baseline  # noqa: E402  (define / checked_clip / produce / guide_lines)
import common as P45  # noqa: E402

VOICE = baseline.voice_layer
TEXT_LAYER = baseline.text_layer
V3 = "catalog/production/v3-text"
GUIDE_FIELDS = ("voiceGuide",)


def fingerprint(lang, line):
    p = VOICE.PROFILES[lang]
    return sha256(f"{p['voice']}|{p['rate']}|{line}".encode()).hexdigest()


class Gate:
    """One TTS request at a time, one audio processing at a time; 2 consecutive transient TTS errors stop all."""

    def __init__(self, fake=None):
        self.tts_lock, self.proc_lock = Lock(), Lock()
        self.failures, self.stopped, self.requests = 0, False, 0
        self.fake = fake

    def encode(self, root, line, lang, target):
        raw = root / "voice-cache" / f"{fingerprint(lang, line)}.mp3"
        with self.tts_lock:
            if self.stopped:
                raise RuntimeError("TTS stopped after two consecutive transient failures")
            while not raw.is_file():
                self.requests += 1
                try:
                    if self.fake:
                        self.fake(line, lang, raw)
                    else:
                        asyncio.run(VOICE.tts(line, lang, raw))
                except Exception as err:  # network / service errors are all transient from here
                    self.failures += 1
                    print(json.dumps({"ttsTransientFailure": f"{type(err).__name__}: {err}"[:300],
                                      "consecutive": self.failures, "language": lang}, ensure_ascii=False), flush=True)
                    if self.failures >= 2:
                        self.stopped = True
                        raise RuntimeError("Two consecutive transient TTS failures; requests stopped") from err
                    time.sleep(3)
                else:
                    self.failures = 0
        with self.proc_lock:
            return baseline.ORIGINAL_CLIP(root, line, lang, target)


def recipe_of(aid):
    """Same recipe choice as the r2-v45 fixtures: the action's only production recipe; h-pistol-box-squat → fix-r1."""
    if aid == "h-pistol-box-squat":
        hits = [REPO / "catalog/production/fix-r1/recipes/h-pistol-box-squat.json"]
    else:
        hits = sorted((REPO / "catalog/production").glob(f"*/recipes/{aid}.json"))
    if len(hits) != 1:
        raise ValueError(f"{aid}: expected one recipe, found {len(hits)}")
    return hits[0]


def check_text(aid):
    """Non-voiceGuide text must equal main 96263447 (the r2-v45 source)."""
    now = json.loads((REPO / V3 / f"{aid}.json").read_bytes())
    old = json.loads(P45.git_blob(P45.SOURCE_COMMIT, f"{V3}/{aid}.json"))
    strip = lambda d: {k: v for k, v in d.items() if k not in GUIDE_FIELDS}  # noqa: E731
    if strip(now) != strip(old):
        raise ValueError(f"{aid}: v3-text differs from {P45.SOURCE_COMMIT[:8]} outside voiceGuide")
    if not now.get("voiceGuide"):
        raise ValueError(f"{aid}: no voiceGuide")
    return now, old.get("voiceGuide") != now.get("voiceGuide")


def prepare():
    ids = P45.new_action_ids()
    if len(ids) != P45.NEW_COUNT:
        raise ValueError(f"expected {P45.NEW_COUNT} new ids, got {len(ids)}")
    recipes = {}
    for aid in ids:
        path = recipe_of(aid)
        recipe = json.loads(path.read_bytes())
        lf = sha256((REPO / recipe["spec"]).read_bytes().replace(b"\r\n", b"\n")).hexdigest()
        if recipe["id"] != aid or recipe.get("specSha256Lf") not in (None, lf):
            raise ValueError(f"{aid}: recipe id or LF spec pin differs")
        recipes[aid] = (path.relative_to(REPO).as_posix(), recipe, lf)
    specs = sorted({r[1]["spec"] for r in recipes.values()})
    pulse = json.loads(subprocess.check_output(["node", str(REPO / "tools/app-pack/spec_pulse.mjs"),
                                                "--specs", ",".join(specs), "--fps", "30"], cwd=REPO))
    planned, changed = [], []
    for aid in ids:
        rpath, recipe, lf = recipes[aid]
        text, guide_changed = check_text(aid)
        if guide_changed:
            changed.append(aid)
        tpath = REPO / V3 / f"{aid}.json"
        timing = pulse[recipe["spec"]]
        frames = len(timing["frames"]) - 1
        model = recipe.get("model")
        row = {"id": aid,
               "rhythm": {"durationSeconds": frames / timing["fps"], "frames": frames,
                          "executionSource": {"sha256": VOICE.sha(tpath)}},
               "recipe": {"path": rpath, "sha256": VOICE.sha(REPO / rpath)},
               "source": {"model": f"{model['profile']}@{model['version']} / v5-toon" if isinstance(model, dict) else "v5-toon",
                          "spec": {"path": recipe["spec"], "sha256": lf}}}
        planned.append((row, text, baseline.define(row, text, timing)))
    return planned, changed


def lines_of(text, document):
    return [*document["voiceScript"].values(), *(line for _, line in baseline.guide_lines(text["voiceGuide"]))]


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--out", type=Path, required=True)
    ap.add_argument("--workers", type=int, choices=(1, 2, 3), default=2)
    ap.add_argument("--check-only", action="store_true")
    ap.add_argument("--fake-tts", action="store_true", help="sandbox self-test only: sine tone instead of Edge TTS")
    a = ap.parse_args(argv)
    planned, changed = prepare()
    expected = 2 * sum(len(lines_of(t, d)) for _, t, d in planned)
    guide = 2 * sum(len(list(baseline.guide_lines(t["voiceGuide"]))) for _, t, _ in planned)
    print(json.dumps({"actions": len(planned), "plannedClips": expected, "baseClips": expected - guide, "guideClips": guide,
                      "guideChangedFromMain": changed, "tempoHits": len(TEXT_LAYER.TEMPO_HITS)}, ensure_ascii=False), flush=True)
    if a.check_only:
        return 0
    root = a.out.resolve()
    root.mkdir(parents=True, exist_ok=True)
    fake = None
    if a.fake_tts:
        def fake(line, lang, raw):
            raw.parent.mkdir(parents=True, exist_ok=True)
            secs = max(0.6, min(4.0, len(line) / (4 if lang == "zh" else 14)))
            freq = 220 + int(fingerprint(lang, line)[:3], 16) % 600
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", f"sine=f={freq}:d={secs}",
                            "-af", "volume=0.3", "-ar", "24000", "-ac", "1", "-b:a", "48k", str(raw.with_suffix(".part.mp3"))], check=True)
            raw.with_suffix(".part.mp3").rename(raw)
    gate = Gate(fake)
    baseline.encode_retry = gate.encode
    VOICE.make_clip = baseline.checked_clip
    done, failed = [], {}
    with ThreadPoolExecutor(max_workers=a.workers) as pool:
        jobs = {pool.submit(baseline.produce, root, *item): item[0]["id"] for item in planned}
        for job in as_completed(jobs):
            aid = jobs[job]
            try:
                r = job.result()
            except Exception as err:
                failed[aid] = f"{type(err).__name__}: {err}"
                print(json.dumps({"id": aid, "failed": failed[aid]}, ensure_ascii=False), flush=True)
            else:
                done.append(r)
                print(json.dumps({"done": len(done), **r}, ensure_ascii=False), flush=True)
    summary = {"plannedClips": expected, "generatedClips": sum(r["clips"] for r in done), "actionsCompleted": len(done),
               "failed": failed, "stoppedForTransientFailure": gate.stopped, "ttsRequests": gate.requests,
               "fakeTts": bool(a.fake_tts), "guideChangedFromMain": changed, "manualListening": "pending"}
    ok = not failed and not gate.stopped and summary["generatedClips"] == expected
    if ok:
        (root / "voice-run.json").write_text(json.dumps({**summary, "actions": sorted(done, key=lambda r: r["id"])},
                                                        ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n")
    print(json.dumps(summary, ensure_ascii=False), flush=True)
    return 0 if ok else 1


if __name__ == "__main__":
    raise SystemExit(main())
