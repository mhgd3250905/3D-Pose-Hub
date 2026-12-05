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
* media of every r2-v44 action unchanged; actions added here (fitness-meta-r1 loops already on R2) carry
  video/cover/thumbnail whose video matches its R2 HEAD/GET receipt and whose stills are staged with matching
  bytes/sha; rolled-back actions (report rolledBackToR2v44) equal their r2-v44 record byte-for-byte;
* SDK pose_hub_app_test_pack.dart structure rules: counts, completeness summary ids, review/availability flags,
  videoLoopIsTrainingDose false, media path/basename/downloadUrl rules, semantic drill agreement;
  mediaDistribution totals match.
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
    mrec = json.loads((out / "media-receipts.json").read_bytes())
    r2 = {r["id"]: r for r in mrec["r2"]}
    mobj = {m["path"]: m for m in mrec["objects"]}
    old_media = {x["files"][k]["path"] for x in v44["actions"] for k in ("video", "cover", "thumbnail")}
    base_url = cat["mediaDistribution"]["baseUrl"]
    semantic = json.loads((out / "catalog/catalog.json").read_bytes())
    drills = {d["id"]: d for d in semantic["drills"]}
    DEF = ("purpose", "category", "muscles", "muscleGroups", "equipment", "position", "unilateral", "level", "scenes",
           "defaultDose", "doseRange", "cues", "primaryCue", "cautions", "contraindications", "alternative")
    for aid in report.get("rolledBackToR2v44", {}):
        x = next((y for y in cat["actions"] if y["id"] == aid), None)
        if x != old_actions.get(aid):
            errors.append(f"{aid}: rolled back but differs from the r2-v44 record")
    ids = [x["id"] for x in cat["actions"]]
    if len(ids) != len(set(ids)):
        errors.append("duplicate action ids")
    if not (cat["totalCount"] == len(ids) == cat["readyCount"] + cat["pendingCount"]):
        errors.append("totalCount/readyCount/pendingCount")
    ts = cat["trainingSemantics"]
    comp = {x["id"] for x in cat["actions"] if x["trainingDefinitionComplete"]}
    if set(ts["definitionCompleteIds"]) != comp or ts["definitionCompleteCount"] != len(comp) \
            or len(ts["definitionCompleteIds"]) != len(comp) or set(ts["incompleteActionIds"]) != set(ids) - comp:
        errors.append("trainingSemantics completeness summary disagrees with actions")
    allpaths = set()
    for x in cat["actions"]:
        aid = x["id"]
        sem = x["trainingSemantics"]
        if (x.get("releaseEligible") and not x.get("reviewed")) or (sem.get("releaseEligible") and not sem.get("reviewed")):
            errors.append(f"{aid}: releaseEligible without reviewed")
        if x["availableForTraining"] and not x["availableForApp"]:
            errors.append(f"{aid}: availableForTraining without availableForApp")
        if sem.get("definitionComplete") != x["trainingDefinitionComplete"]:
            errors.append(f"{aid}: definitionComplete flag")
        if sem.get("videoLoopIsTrainingDose") is not False or x["rhythm"].get("videoLoopIsTrainingDose") is not False:
            errors.append(f"{aid}: videoLoopIsTrainingDose")
        fs = x.get("files") or {}
        if set(fs) != {"video", "cover", "thumbnail"}:
            errors.append(f"{aid}: media kinds {sorted(fs)}")
            continue
        for k, f in fs.items():
            if not f["path"].startswith(f"media/{aid}/") or not f["path"].endswith(".mp4" if k == "video" else ".webp"):
                errors.append(f"{aid}: {k} path {f['path']}")
            if f.get("assetName") != f["path"].split("/")[-1] or f.get("downloadUrl") != base_url + f["path"]:
                errors.append(f"{aid}: {k} assetName/downloadUrl")
            if f["path"] in allpaths:
                errors.append(f"{aid}: repeated media path {f['path']}")
            allpaths.add(f["path"])
        if aid in comp:
            d = drills.get(aid)
            if d is None:
                if aid not in old_actions:
                    errors.append(f"{aid}: no semantic drill")
            else:
                if d["name"]["zh"] != x["nameZh"]:
                    errors.append(f"{aid}: semantic name differs")
                for k in DEF:
                    if k in x and x[k] != d.get(k):
                        errors.append(f"{aid}: semantic {k} differs")
    guides = 0
    clips = 0
    for x in cat["actions"]:
        aid = x["id"]
        if aid in old_actions:
            if x.get("files") != old_actions[aid].get("files"):
                errors.append(f"{aid}: media changed")
        else:
            r = r2.get(aid)
            v = x["files"]["video"]
            if r is None or r["head"] != 200 or not r.get("verified") or (v["path"], v["bytes"], v["sha256"]) != (r["path"], r["bytes"], r["sha256"]) \
                    or v["downloadUrl"] != r["url"]:
                errors.append(f"{aid}: video does not match its R2 receipt")
            for k in ("cover", "thumbnail"):
                f = x["files"][k]
                m = mobj.get(f["path"])
                if m is None or m["alreadyOnR2"] or rc(out / f["path"]) != {"bytes": f["bytes"], "sha256": f["sha256"]}:
                    errors.append(f"{aid}: {k} not staged with matching bytes")
            if x["files"]["cover"]["path"] in old_media or x["files"]["thumbnail"]["path"] in old_media:
                errors.append(f"{aid}: staged still reuses an r2-v44 path")
            if x.get("releaseEligible") is not False or x.get("reviewed") is not False:
                errors.append(f"{aid}: new action must stay reviewed/releaseEligible false")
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
