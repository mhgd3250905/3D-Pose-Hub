#!/usr/bin/env python3
"""Offline self-check of the audit-r1 pack candidate (no network, no Flutter).

Mirrors the SDK rules that would reject a pack (ugk-3d-pose-sdk lib/src/catalog/pose_hub_voice_guide.dart
and the catalog pointer validator) and the immutable-path rules of the app-pack builders:
* pointer candidates validate; catalog/semantic receipts match the files on disk;
* every voice guide parses: mode hold|reps, reps → phaseCues first-2-reps|steps, repSeconds > 0,
  count key with {rep} at rep-end|rep-start, hold → non-empty set, steps → non-empty steps;
* every clip a guide can speak (custom g.* clipId, shared keys, n.1..reps, name, primaryCue)
  resolves to a file of that action / voiceCommon in both languages;
* every voice path is either an r2-v44 published object (same bytes/sha) or staged in the candidate
  with matching bytes/sha; no staged object reuses an r2-v44 path; no duplicate paths;
* media of every action unchanged from r2-v44; mediaDistribution totals match.
Exit 1 on any error.
"""

import argparse
from hashlib import sha256
import json
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "tools/app-pack"))
from catalog_pointer import validate_catalog_pointer  # noqa: E402

LANGS = ("zh", "en")


def rc(p):
    d = Path(p).read_bytes()
    return {"bytes": len(d), "sha256": sha256(d).hexdigest()}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--pack", type=Path, required=True)
    a = ap.parse_args()
    out = a.pack
    errors, warns = [], []
    base = ROOT / "release/app-pack-r2-v44"
    v44 = json.loads((base / "catalog.json").read_bytes())
    cat = json.loads((out / "catalog.json").read_bytes())
    report = json.loads((out / "report.json").read_bytes())
    if rc(out / "catalog.json") != report["catalog"]:
        errors.append("catalog.json receipt differs from report")
    if {k: cat["semanticCatalog"][k] for k in ("bytes", "sha256")} != rc(out / "catalog/catalog.json"):
        errors.append("semantic catalog receipt differs")
    for ch in ("dev", "beta", "stable"):
        p = json.loads((out / "channels" / f"{ch}.candidate.json").read_bytes())
        try:
            validate_catalog_pointer(p)
        except ValueError as e:
            errors.append(f"pointer {ch}: {e}")
        if p["catalog_sha256"] != report["catalog"]["sha256"] or p["catalog_bytes"] != report["catalog"]["bytes"]:
            errors.append(f"pointer {ch} does not name the candidate catalog")

    old_voice = {f["path"]: f for f in v44["voiceCommon"]["files"]}
    for x in v44["actions"]:
        for f in (x.get("voice") or {}).get("files", []):
            old_voice[f["path"]] = f
    staged = {r["path"]: r for r in json.loads((out / "voice-receipts.json").read_bytes())}
    for path in staged:
        if path in old_voice:
            errors.append(f"staged object reuses r2-v44 path {path}")
        elif rc(out / path) != {"bytes": staged[path]["bytes"], "sha256": staged[path]["sha256"]}:
            errors.append(f"staged bytes differ {path}")

    def check_file(owner, f):
        p = f["path"]
        if p in old_voice:
            o = old_voice[p]
            if (o["bytes"], o["sha256"]) != (f["bytes"], f["sha256"]):
                errors.append(f"{owner}: {p} differs from the published object")
        elif p in staged:
            if (staged[p]["bytes"], staged[p]["sha256"]) != (f["bytes"], f["sha256"]):
                errors.append(f"{owner}: {p} differs from the staged object")
        else:
            errors.append(f"{owner}: {p} neither published nor staged")
        if not f.get("downloadUrl", "").endswith(p):
            errors.append(f"{owner}: downloadUrl does not end with path {p}")
        if not (f.get("durationSeconds") or 0) > 0:
            errors.append(f"{owner}: {p} has no duration")

    common = {}
    seen = set()
    for f in cat["voiceCommon"]["files"]:
        common[(f["language"], f["key"])] = f
        check_file("_common", f)
        if f["path"] in seen:
            errors.append(f"duplicate path {f['path']}")
        seen.add(f["path"])

    old_actions = {x["id"]: x for x in v44["actions"]}
    guides = 0
    clips = 0
    for x in cat["actions"]:
        aid = x["id"]
        if x.get("files") != old_actions[aid].get("files"):
            errors.append(f"{aid}: media changed")
        files = (x.get("voice") or {}).get("files", [])
        by = {}
        for f in files:
            check_file(aid, f)
            clips += 1
            if f["path"] in seen and not any(f["path"] == g["path"] for g in files if g is not f):
                pass
            seen.add(f["path"])
            if (f["language"], f["clipId"]) in by:
                errors.append(f"{aid}: duplicate clip {f['language']}/{f['clipId']}")
            by[(f["language"], f["clipId"])] = f
        g = x.get("voiceGuide")
        if not g or not files:
            continue
        guides += 1
        if g.get("status") != "ready":
            errors.append(f"{aid}: guide not ready")
            continue
        mode = g.get("mode")
        if mode not in ("hold", "reps"):
            errors.append(f"{aid}: guide mode {mode}")
            continue
        if mode == "reps":
            if g.get("phaseCues") not in ("first-2-reps", "steps"):
                errors.append(f"{aid}: SDK rejects phaseCues {g.get('phaseCues')}")
            if not (g.get("repSeconds") or 0) > 0:
                errors.append(f"{aid}: repSeconds")
            cnt = g.get("count") or {}
            if "{rep}" not in (cnt.get("key") or "") or cnt.get("at") not in ("rep-end", "rep-start"):
                errors.append(f"{aid}: count")
            if g.get("phaseCues") == "steps" and not g.get("steps"):
                errors.append(f"{aid}: steps missing")
            if x.get("defaultDose", {}).get("mode") != "reps":
                errors.append(f"{aid}: reps guide on a {x.get('defaultDose', {}).get('mode')} dose")
        else:
            if not g.get("set"):
                errors.append(f"{aid}: hold guide without set")
            if x.get("defaultDose", {}).get("mode") != "time":
                errors.append(f"{aid}: hold guide on a {x.get('defaultDose', {}).get('mode')} dose")
        need_custom, need_keys = {"name", "primaryCue"}, set()
        for sec in ("set", "reminders", "steps"):
            for it in g.get(sec) or []:
                if isinstance(it, dict) and "key" in it:
                    need_keys.add(it["key"])
                elif isinstance(it, dict):
                    if "clipId" not in it:
                        errors.append(f"{aid}: custom {sec} line without clipId")
                    else:
                        need_custom.add(it["clipId"])
        for seq in (g.get("afterSet") or {}).values():
            need_keys |= set(seq)
        need_keys |= set(g.get("before") or [])
        if mode == "reps":
            need_keys |= {f"n.{r}" for r in range(1, x["defaultDose"]["reps"] + 1)}
        for lang in LANGS:
            for c in need_custom:
                f = by.get((lang, c))
                if f is None:
                    errors.append(f"{aid}: missing {lang}/{c}")
            for k in need_keys:
                if (lang, k) not in common:
                    errors.append(f"{aid}: missing shared {lang}/{k}")
        # spoken text must equal the current guide / name / primary cue
        for lang in LANGS:
            want = {"name": x["poseHubText"]["name"][lang],
                    "primaryCue": next(c["text"][lang] for c in x["poseHubText"]["cues"] if c["primary"])}
            for sec in ("set", "reminders", "steps"):
                for it in g.get(sec) or []:
                    if isinstance(it, dict) and "clipId" in it:
                        want[it["clipId"]] = it[lang]
            for c, t in want.items():
                f = by.get((lang, c))
                if f is not None and f["text"].strip() != t.strip():
                    errors.append(f"{aid}: {lang}/{c} audio text「{f['text']}」≠「{t}」")
        ph = ((x.get("rhythm") or {}).get("execution") or {}).get("phases")
        if "phase." in json.dumps(ph, ensure_ascii=False):
            warns.append(f"{aid}: rhythm has phase markers (phase words spoken)")

    md = cat["mediaDistribution"]
    allv = cat["voiceCommon"]["files"] + [f for x in cat["actions"] for f in (x.get("voice") or {}).get("files", [])]
    if (md["voiceFiles"], md["voiceBytes"]) != (len(allv), sum(f["bytes"] for f in allv)):
        errors.append("voice totals differ")
    media = [x["files"][k] for x in cat["actions"] for k in ("video", "cover", "thumbnail") if k in x.get("files", {})]
    if (md["mediaFiles"], md["mediaBytes"]) != (len(media), sum(f["bytes"] for f in media)):
        errors.append("media totals differ")
    res = {"actions": len(cat["actions"]), "guidesChecked": guides, "actionClips": clips,
           "commonClips": len(cat["voiceCommon"]["files"]), "stagedObjects": len(staged),
           "errors": len(errors), "warnings": len(warns)}
    print(json.dumps(res, ensure_ascii=False))
    for e in errors[:50]:
        print("ERROR", e)
    for w in warns[:20]:
        print("WARN", w)
    return 1 if errors else 0


if __name__ == "__main__":
    raise SystemExit(main())
