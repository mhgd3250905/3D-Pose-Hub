#!/usr/bin/env python3
"""Prepare only the twelve approved R3 voice packages with the inherited v42 pipeline."""

import argparse
import asyncio
from concurrent.futures import ThreadPoolExecutor, as_completed
from hashlib import sha256
import json
from pathlib import Path
import shutil
import subprocess
from threading import Lock
import time

from aiohttp import ClientError
from edge_tts.exceptions import EdgeTTSException

import voice_fill_r2_v42 as baseline

REPO = baseline.REPO
VOICE = baseline.voice_layer
V3_TEXT = "catalog/production/v3-text"
APPROVED = {
    "full-body-gaps-r3": (
        "h-doorway-bar-foot-assisted-full-pull-up",
        "h-doorway-bar-full-chin-up",
        "h-prone-hand-behind-back-lift-off",
        "h-seated-band-ankle-eversion",
        "h-seated-band-hip-external-rotation",
        "h-stair-single-leg-full-range-calf-raise",
        "h-supported-dumbbell-wrist-ulnar-deviation",
        "h-wall-forearm-slide-lift-off",
        "n-seated-straddle-active-fold",
        "t-standing-neck-isometric",
    ),
    "full-body-gaps-r3-anti": (
        "h-quadruped-palm-lift",
        "h-wall-half-kneeling-thoracic-sweep",
    ),
}


class SynthesisGate:
    """Serialize only free TTS requests so two consecutive transient errors stop the run."""

    def __init__(self):
        self.lock = Lock()
        self.failures = 0
        self.stopped = False
        self.requests = 0

    def encode(self, root, line, lang, target):
        raw = root / "voice-cache" / f"{fingerprint(lang, line)}.mp3"
        with self.lock:
            if self.stopped:
                raise RuntimeError("Shared TTS stop after two consecutive transient failures")
            while not raw.is_file():
                self.requests += 1
                try:
                    asyncio.run(VOICE.tts(line, lang, raw))
                except (TimeoutError, ConnectionError, ClientError, EdgeTTSException) as err:
                    self.failures += 1
                    print(json.dumps({"ttsTransientFailure": type(err).__name__, "consecutive": self.failures,
                                      "language": lang, "fingerprint": fingerprint(lang, line)}), flush=True)
                    if self.failures >= 2:
                        self.stopped = True
                        raise RuntimeError("Two consecutive transient TTS failures; requests stopped") from err
                    time.sleep(2)
                else:
                    self.failures = 0
        return baseline.ORIGINAL_CLIP(root, line, lang, target)


def fingerprint(lang, line):
    profile = VOICE.PROFILES[lang]
    return sha256(f"{profile['voice']}|{profile['rate']}|{line}".encode()).hexdigest()


def prepare():
    recipes = []
    for family, ids in APPROVED.items():
        for identifier in ids:
            path = f"catalog/production/{family}/recipes/{identifier}.json"
            recipe = baseline.load(REPO / path)
            spec_bytes = (REPO / recipe["spec"]).read_bytes().replace(b"\r\n", b"\n")
            if recipe["id"] != identifier or sha256(spec_bytes).hexdigest() != recipe["specSha256Lf"]:
                raise ValueError(f"{identifier}: selected recipe or LF spec pin differs")
            recipes.append((path, recipe))
    pulse = json.loads(subprocess.check_output([
        "node", str(baseline.HERE / "spec_pulse.mjs"), "--specs",
        ",".join(recipe["spec"] for _, recipe in recipes), "--fps", "30",
    ], cwd=REPO))

    planned = []
    for path, recipe in recipes:
        identifier = recipe["id"]
        text_path = REPO / V3_TEXT / f"{identifier}.json"
        text = baseline.text_layer.load(identifier)
        guide = text["voiceGuide"]
        if guide["status"] != "script-only" or any(p.get("cue") for p in text["training"].get("phases", [])):
            raise ValueError(f"{identifier}: source guide status or in-rep phase speech differs")
        timing = pulse[recipe["spec"]]
        frames = len(timing["frames"]) - 1
        duration = frames / timing["fps"]
        model = recipe["model"]
        row = {
            "id": identifier,
            "rhythm": {"durationSeconds": duration, "frames": frames,
                       "executionSource": {"sha256": VOICE.sha(text_path)}},
            "recipe": {"path": path, "sha256": VOICE.sha(REPO / path)},
            "source": {"model": f"{model['profile']}@{model['version']} / v5-toon",
                       "spec": {"path": recipe["spec"], "sha256": recipe["specSha256Lf"]}},
        }
        document = baseline.define(row, text, timing)
        planned.append((row, text, document))
    return planned


def all_lines(text, document):
    return [*document["voiceScript"].values(),
            *(line for _, line in baseline.guide_lines(text["voiceGuide"]))]


def seed_cache(root, sources, planned):
    dest = root / "voice-cache"
    dest.mkdir(parents=True, exist_ok=True)
    copied = 0
    for _, text, document in planned:
        for line in all_lines(text, document):
            for lang in VOICE.PROFILES:
                source_name = f"{fingerprint(lang, line[lang])}.mp3"
                target = dest / source_name
                if target.exists():
                    continue
                for source in sources:
                    old = source / source_name
                    if old.is_file() and old.stat().st_size >= 500:
                        shutil.copyfile(old, target)
                        copied += 1
                        break
    return copied


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out", type=Path, required=True)
    parser.add_argument("--cache", type=Path, action="append", default=[])
    parser.add_argument("--workers", type=int, choices=(1, 2, 3, 4), default=4)
    parser.add_argument("--check-only", action="store_true")
    args = parser.parse_args()
    planned = prepare()
    expected = 2 * sum(len(all_lines(text, definition)) for _, text, definition in planned)
    header = {"actions": len(planned), "plannedClips": expected, "tempoHits": len(baseline.text_layer.TEMPO_HITS)}
    print(json.dumps(header), flush=True)
    if args.check_only:
        return 0

    root = args.out.resolve()
    root.mkdir(parents=True, exist_ok=True)
    cache_hits = seed_cache(root, args.cache, planned)
    print(json.dumps({"seededRawCacheFiles": cache_hits}), flush=True)

    gate = SynthesisGate()
    baseline.encode_retry = gate.encode
    VOICE.make_clip = baseline.checked_clip
    done, failure = [], {}
    with ThreadPoolExecutor(max_workers=args.workers) as pool:
        tasks = {pool.submit(baseline.produce, root, *entry): entry[0]["id"] for entry in planned}
        for job in as_completed(tasks):
            identifier = tasks[job]
            try:
                receipt = job.result()
            except Exception as err:
                failure[identifier] = f"{type(err).__name__}: {err}"
                print(json.dumps({"id": identifier, "failed": failure[identifier]}, ensure_ascii=False), flush=True)
            else:
                done.append(receipt)
                print(json.dumps({"done": len(done), **receipt}, ensure_ascii=False), flush=True)

    summary = {"plannedClips": expected, "generatedClips": sum(row["clips"] for row in done),
               "actionsCompleted": len(done), "failed": failure, "stoppedForTransientFailure": gate.stopped,
               "ttsRequests": gate.requests, "seededRawCacheFiles": cache_hits,
               "manualListening": "pending"}
    VOICE.write_once(root / "voice-run.json", {**summary, "actions": sorted(done, key=lambda row: row["id"])})
    print(json.dumps(summary, ensure_ascii=False), flush=True)
    return 1 if failure or gate.stopped or summary["generatedClips"] != expected else 0


if __name__ == "__main__":
    raise SystemExit(main())
