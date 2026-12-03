#!/usr/bin/env python3
"""Fill the 28 r2-v41 actions' base and guide clips using the existing voice engine."""

import argparse
import hashlib
from concurrent.futures import ThreadPoolExecutor, as_completed
import json
from pathlib import Path
import shutil
import subprocess
import sys
from threading import Lock
import time

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[1]
sys.path.insert(0, str(REPO / "tools/action-package-v3"))

import definition as definition_layer
import text as text_layer
import voice as voice_layer

ORIGINAL_CLIP = voice_layer.make_clip
GUIDE_SECTIONS = (("set", "set"), ("reminders", "rem"), ("steps", "step"))
LOCKS = {}
LOCKS_GUARD = Lock()


def load(path):
    return json.loads(path.read_bytes())


def guide_lines(guide):
    for section, key in GUIDE_SECTIONS:
        for index, line in enumerate(guide.get(section) or []):
            if isinstance(line, dict) and "key" not in line and "zh" in line and "en" in line:
                yield f"g.{key}.{index}", line


def define(action, text, pulses):
    aid = action["id"]
    relative = f"catalog/production/v3-text/{aid}.json"
    spec = action["source"]["spec"]
    recipe = action["recipe"]
    duration = action["rhythm"]["durationSeconds"]
    if abs(duration - pulses["durationSeconds"]) > 1e-6 or len(pulses["frames"]) != action["rhythm"]["frames"] + 1:
        raise ValueError(f"{aid}: spec playback duration or frames differ")
    if voice_layer.sha(REPO / relative) != action["rhythm"]["executionSource"]["sha256"]:
        raise ValueError(f"{aid}: main text differs from r2-v41")
    cue = definition_layer.cue_points(pulses)
    cue["method"] += " (computed from spec pulse track)"
    source_text = {**text}
    return {
        "format": definition_layer.FORMAT,
        "id": aid,
        "text": {"path": relative, "sha256": voice_layer.sha(REPO / relative), "reviewStatus": text["reviewStatus"]},
        "recipe": {"path": recipe["path"], "sha256": recipe["sha256"],
                   "spec": spec["path"], "specSha256Lf": spec["sha256"]},
        "productionModel": action["source"]["model"],
        "definition": {k: v for k, v in source_text.items()
                       if k in {"name", "purpose", "cues", "commonErrors", "tags", "unilateral",
                                "startingSide", "defaultDose", "cautions", "training"}},
        "voiceScript": {
            "name": text["name"], "primaryCue": next(c["text"] for c in text["cues"] if c["primary"]),
            **{f"phase.{phase}": text["phases"][phase] for phase in ("start", "peak", "end")},
        },
        "rhythm": {"durationSeconds": duration, "fps": pulses["fps"], "cuePoints": cue,
                   "binding": {"phase.start": "start", "phase.peak": "peak", "phase.end": "end"}},
        "review": {"editorial": "pending" if text["reviewStatus"].startswith("draft") else "passed"},
    }


def encode_retry(root, line, lang, target):
    with LOCKS_GUARD:
        lock = LOCKS.setdefault((lang, line), Lock())
    with lock:
        for attempt in range(3):
            try:
                return ORIGINAL_CLIP(root, line, lang, target)
            except Exception:
                if attempt == 2:
                    raise
                time.sleep(2 ** (attempt + 1))


def checked_clip(root, text, lang, dest):
    """Keep the source text and exact technical thresholds; vary punctuation only at an early tail."""
    bare = text.rstrip("。.!?！？…")
    options = [text, bare + "…", bare + ("。" if lang == "zh" else "."), bare + ("，" if lang == "zh" else ",")]
    failures = []
    for number, candidate in enumerate(dict.fromkeys(options)):
        trial = root / "attempts" / f"p{number}" / dest.relative_to(root)
        result = encode_retry(root, candidate, lang, trial)
        if result["audit"]["status"] != "passed":
            failures.extend(result["audit"]["fails"])
            if not any(issue.startswith(("tail ", "abrupt end", "truncated:")) for issue in result["audit"]["fails"]):
                break
            continue
        dest.parent.mkdir(parents=True, exist_ok=True)
        if not dest.exists():
            shutil.copyfile(trial, dest)
        if voice_layer.sha(dest) != result["ref"]["sha256"]:
            raise ValueError(f"Existing clip differs: {dest}")
        result["ref"]["path"] = dest.relative_to(root).as_posix()
        if candidate != text:
            result["text"] = text
            result["provenance"].update(ttsInput=candidate, ttsRetries=number)
        return result
    raise ValueError(f"{dest.relative_to(root)}: {failures}")


def produce(root, action, text, document):
    aid = action["id"]
    parent = root / "packages" / aid
    voice_layer.write_once(parent / "definition.json", document)
    base_path = parent / "voice-manifest.json"
    guide_path = parent / "voice-guide-manifest.json"
    if not base_path.is_file():
        voice_layer.action(root, aid)
    base = load(base_path)
    if not guide_path.is_file():
        rows = {}
        for lang in voice_layer.PROFILES:
            rows[lang] = {}
            for clip, line in guide_lines(text["voiceGuide"]):
                value = checked_clip(root, line[lang], lang, parent / "voice" / lang / f"{clip}.m4a")
                value.update(role="guide", guideRole=line.get("role"))
                rows[lang][clip] = value
        voice_layer.write_once(guide_path, {
            "format": "pose-hub-voice-guide-clips@1", "actionId": aid,
            "text": {"path": document["text"]["path"], "sha256": document["text"]["sha256"]},
            "standard": voice_layer.STANDARD, "voiceProfile": voice_layer.PROFILES, "lines": rows,
            "status": "technical-passed", "summary": {"clips": sum(map(len, rows.values())), "auditFailed": []},
        })
    guide = load(guide_path)
    if any(m["status"] != "technical-passed" or m["summary"]["auditFailed"] for m in (base, guide)):
        raise ValueError(f"{aid}: failed clip in voice manifests")
    clips = [value for manifest in (base, guide) for lang in manifest["lines"].values() for value in lang.values()]
    return {"id": aid, "clips": len(clips), "punctuationAdjusted": sum("ttsInput" in c["provenance"] for c in clips),
            "scheduleEarly": len(base["summary"]["scheduleEarly"]), "cuePoints": base["cuePoints"]}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--catalog", required=True, type=Path)
    parser.add_argument("--out", required=True, type=Path)
    parser.add_argument("--workers", type=int, default=4, choices=(1, 2, 3, 4))
    parser.add_argument("--check-only", action="store_true")
    args = parser.parse_args()
    catalog = load(args.catalog)
    ids = set(catalog["mediaDistribution"]["pendingVoiceIds"])
    actions = [row for row in catalog["actions"] if row["id"] in ids]
    if catalog["pack"] != "r2-v41" or len(ids) != len(actions) or len(actions) != 28:
        raise ValueError("Expected exactly the 28 pending actions in r2-v41")
    specs = [row["source"]["spec"]["path"] for row in actions]
    hashes = {row["source"]["spec"]["path"]: row["source"]["spec"]["sha256"] for row in actions}
    for spec in specs:
        actual = hashlib.sha256((REPO / spec).read_bytes().replace(b"\r\n", b"\n")).hexdigest()
        if actual != hashes[spec]:
            raise ValueError(f"Spec fingerprint differs: {spec}")
    pulses = json.loads(subprocess.check_output(
        ["node", str(HERE / "spec_pulse.mjs"), "--specs", ",".join(specs), "--fps", "30"], cwd=REPO,
    ))
    planned = []
    expected = 0
    for row in actions:
        text = text_layer.load(row["id"])
        if text["voiceGuide"] != row["voiceGuide"]:
            raise ValueError(f"{row['id']}: voice-guide text differs from r2-v41")
        document = define(row, text, pulses[row["source"]["spec"]["path"]])
        planned.append((row, text, document))
        expected += 2 * (len(document["voiceScript"]) + len(list(guide_lines(text["voiceGuide"]))))
    print(json.dumps({"actions": len(actions), "plannedClips": expected, "tempoHits": len(text_layer.TEMPO_HITS)}), flush=True)
    if args.check_only:
        return 0
    root = args.out.resolve()
    root.mkdir(parents=True, exist_ok=True)
    voice_layer.make_clip = checked_clip
    done, failed = [], {}
    with ThreadPoolExecutor(max_workers=args.workers) as pool:
        futures = {pool.submit(produce, root, *item): item[0]["id"] for item in planned}
        for future in as_completed(futures):
            aid = futures[future]
            try:
                row = future.result()
            except Exception as err:
                failed[aid] = f"{type(err).__name__}: {err}"
                print(json.dumps({"id": aid, "failed": failed[aid]}, ensure_ascii=False), flush=True)
            else:
                done.append(row)
                print(json.dumps({"done": len(done), **row}, ensure_ascii=False), flush=True)
    report = {"plannedClips": expected, "generatedClips": sum(row["clips"] for row in done),
              "actionsCompleted": len(done), "failed": failed, "actions": sorted(done, key=lambda row: row["id"])}
    (root / "voice-run.json").write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n")
    print(json.dumps({k: v for k, v in report.items() if k != "actions"}, ensure_ascii=False), flush=True)
    return 1 if failed or report["generatedClips"] != expected else 0


if __name__ == "__main__":
    raise SystemExit(main())
