#!/usr/bin/env python3
"""fitness-1207 pack r2-v45 = immutable r2-v44 (340 actions, byte-for-byte) + the 248 actions main 96263447 added.

  python build_pack.py compose --r1 <dir> --r2 <dir> --yao <dir> --inventory <txt> --composed <work dir> [--jobs 2]
  python build_pack.py scan  --r1 <dir> --r2 <dir> --yao <dir> --inventory <txt> --report <json>
  python build_pack.py build --r1 ... --r2 ... --yao ... --inventory ... --out <pack dir> --source-commit <40> [--check-only]

scan   resolves every one of the 248 ids to its render source (priority in media.py), verifies the full V5 set
       (both dark and light themes, transparent loop/cover/first frame, framing; bytes + SHA per package.json) and
       writes a report. Exit 0 all 248 complete; 1 any missing / incomplete (listed, nothing written); 4 some id only
       exists as an App four-piece without the V5 package (layout differs from the card: stop and report).
build  = scan, then exports the App media (media.py) into <out>/media/<id>/r2-v45/, writes catalog.json,
       catalog/catalog.json, report.json, media-receipts.json, plan.json (744 media + 4 catalog files, catalog.json last)
       and channels/{dev,beta}.candidate.json (the pointer each channel gets: live r2-v44 bytes with only pack /
       catalog / catalog_sha256 / catalog_bytes / published_at changed; stable is never produced). Exit 1 on any problem.
       --check-only stops after scan + catalog derivation with placeholder media (writes nothing).

Catalog rules (precedent r2-v41, the last "append new actions" pack):
  * the 340 r2-v44 records, voiceCommon and the semantic drills of r2-v44 are kept byte-for-byte (checked);
  * each new action is derived from catalog/production/v3-text/<id>.json + catalog/ai-tags/actions/<id>.json + its recipe
    at the source commit (same field set as build_r2_v41 / audit-r1 build_rc); doseRange = the text's doseRange when it
    declares one, otherwise the r1 rule from defaultDose (reps [d//2, d+d//2], seconds [d//2, 2d], sets/rest = default);
  * voice: {"status": "pending-voice", "files": []} with the text's script-only voiceGuide (r2-v41 precedent; the
    audio is a follow-up voice pack like r2-v42); mediaDistribution.pendingVoiceIds lists the 248;
  * reviewed / releaseEligible stay false; availableForApp / availableForTraining true (they have media).
Environment P45_TEST=1 only in test_pack.py (accepts fake source commits); the last line prints testMode.
"""
from __future__ import annotations

import argparse
from copy import deepcopy
from datetime import datetime, timedelta, timezone
import json
import os
from pathlib import Path
import re
import sys

sys.path.insert(0, str(Path(__file__).resolve().parent))
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "app-pack"))
from catalog_pointer import published_at, validate_catalog_pointer  # noqa: E402
import common as C  # noqa: E402
from common import (BASE, CTYPE, KINDS, MEDIA_BASE, MEDIA_PREFIX, PACK, PREV, PUBLIC, ROOT, SPECS, dump, frc,  # noqa: E402
                    git_blob, load, rc, require, write_identical)
import media as M  # noqa: E402

AUTHORING = ("voiceGuide", "review")
NEW_MUSCLE = {"core": "abs", "glutes": "glute-max", "abductors": "hip-abductors", "upper-back": "scapular",
              "lower-back": "erectors", "traps": "scapular",
              "shoulders": "deltoids"}   # fitness-1207: only h-inchworm-walkout lists "shoulders" as active; pack word = deltoids
NEW_CATEGORY = {"stability": "core", "balance": "core", "assessment": "mobility"}
NEW_POSITION = {"plank": "prone", "side-lying": "side_lying", "half-kneeling": "kneeling", "other": "support"}
NEW_EQUIPMENT = {"resistance-band": "band", "mini-band": "band", "cable-machine": "cable", "ankle-strap": None, "d-handle": None,
                 "pull-up-bar": "pullup-bar", "gymnastic-rings": "rings", "stability-ball": "swiss-ball", "sliders": "slider",
                 "yoga-block": "block", "yoga-blocks": "block", "foam-block": "block", "stool": "chair"}
# accepted as-rendered (mhgd 2026-12-07 14:48): recorded in qa.metrics.note
QA_NOTES = {
    "h-lunge-to-half-split-flow": "渲染告警可接受：第 31、179 帧左腕可达告警（mhgd 2026-12-07 14:48 认可）。",
    "t-supported-db-wrist-lever-low": "人物出框属配方本意（mhgd 2026-12-07 14:48 认可）。",
}
# two recipes register this id with the same spec (h-pistol-box-squat-r3.js); fix-r1 is the one the pistol-r3 render follows
PREFERRED_RECIPE = {"h-pistol-box-squat": "catalog/production/fix-r1/recipes/h-pistol-box-squat.json"}
DOSE_SOURCE_TEXT = "fitness-1207-v3-text-dose-range"
DOSE_SOURCE_RULE = "fitness-1207-r1-rule-from-default-dose"


def test_mode():
    return os.environ.get("P45_TEST") == "1"


def mapped(codes, table):
    out = []
    for c in codes:
        v = table.get(c, c)
        if v is not None and v not in out:
            out.append(v)
    return out


def rule_range(dd):
    out = {}
    for k in (k for k in dd if k != "mode"):
        d = dd[k]
        out[k] = ([max(1, d // 2), d + d // 2] if k == "reps" else [max(1, d // 2), 2 * d] if k == "seconds" else [d, d])
    return out


def dose_range_ok(dd, dr):
    keys = {k for k in dd if k != "mode"}
    return isinstance(dr, dict) and set(dr) == keys and all(
        isinstance(dr[k], list) and len(dr[k]) == 2 and dr[k][0] <= dd[k] <= dr[k][1] for k in keys)


def text_json(commit, rel):
    return json.loads(git_blob(commit, rel))


def recipe_for(aid, commit, source_recipe):
    """The recipe the render used (package.json recipe.path) must exist at the source commit; else the only one there."""
    if source_recipe and source_recipe.get("path"):
        try:
            raw = git_blob(commit, source_recipe["path"])
            return source_recipe["path"], raw
        except Exception:  # noqa: BLE001
            pass
    if aid in PREFERRED_RECIPE:
        return PREFERRED_RECIPE[aid], git_blob(commit, PREFERRED_RECIPE[aid])
    hits = sorted(p for p in (ROOT / "catalog/production").glob(f"*/recipes/{aid}.json"))
    rels = [p.relative_to(ROOT).as_posix() for p in hits]
    require(len(rels) == 1, f"{aid}: 渲染记录的配方 {source_recipe and source_recipe.get('path')} 不在源提交里，候选 {rels}")
    return rels[0], git_blob(commit, rels[0])


def ensure_tax(tax, section, code, repo_tax, vocab, added):
    if code in tax[section]:
        return
    entry = repo_tax.get(section, {}).get(code)
    if entry is None and section == "equipment":
        v = vocab["dimensions"]["equipment"]["values"].get(code)
        entry = {"zh": v["zh"], "scenes": v.get("defaultScenes", ["home"])} if v else None
    require(entry is not None, f"taxonomy {section}/{code} 未知")
    tax[section][code] = entry
    added.append(f"{section}/{code}")


def new_action(aid, src, objects, tax, known, commit, notes, repo_tax, vocab, tax_added):
    tpath, gpath = f"catalog/production/v3-text/{aid}.json", f"catalog/ai-tags/actions/{aid}.json"
    traw, graw = git_blob(commit, tpath), git_blob(commit, gpath)
    text, ai_tags = json.loads(traw), json.loads(graw)
    rpath, rraw = recipe_for(aid, commit, src.get("recipe"))
    recipe = json.loads(rraw)
    if src.get("recipe") and src["recipe"].get("sha256") not in (None, rc(rraw)["sha256"], rc(rraw.replace(b"\r\n", b"\n"))["sha256"]):
        notes.append(f"{aid}: 渲染时的配方 SHA 与源提交 {commit[:8]} 不同（{src['recipe']['sha256'][:12]} vs {rc(rraw)['sha256'][:12]}）")
    require(text["id"] == aid and ai_tags.get("id", aid) == aid, f"{aid}: text / tags id")
    tags, cues = text["tags"], text["cues"]
    active, synergists = tags["activeMuscles"], tags["synergistMuscles"]
    groups = mapped(active, NEW_MUSCLE)
    equipment = mapped(tags["equipment"], NEW_EQUIPMENT)
    for g in groups:
        ensure_tax(tax, "muscleGroups", g, repo_tax, vocab, tax_added)
    for e in equipment:
        ensure_tax(tax, "equipment", e, repo_tax, vocab, tax_added)
    category = NEW_CATEGORY.get(tags["category"], tags["category"])
    position = NEW_POSITION.get(tags["position"], tags["position"])
    require(category in tax["categories"], f"{aid}: category {category}")
    require(position in tax["positions"], f"{aid}: position {position}")
    muscles = [tax["muscleGroups"][c]["zh"] for c in groups]
    primary = [i for i, c in enumerate(cues) if c.get("primary")]
    require(len(primary) == 1, f"{aid}: primary cue")
    default = text["defaultDose"]
    if text.get("doseRange") is not None:
        require(dose_range_ok(default, text["doseRange"]), f"{aid}: text doseRange 与 defaultDose 不一致 {text['doseRange']}")
        dose_range, dose_source = text["doseRange"], DOSE_SOURCE_TEXT
    else:
        dose_range, dose_source = rule_range(default), DOSE_SOURCE_RULE
    alternative = text.get("alternative")
    if alternative not in known:
        alternative = next((c for c in ai_tags.get("alternatives", []) if c in known), None)
    scenes = [s for s in ai_tags["scenes"] if s in tax["scenes"]]
    require(scenes, f"{aid}: 没有规范场景")
    if text["unilateral"]:
        require(text.get("startingSide") in {"left", "right"}, f"{aid}: startingSide")
    batch = Path(rpath).parts[2] if len(Path(rpath).parts) > 3 else "fitness-1207"
    fps, frames = src["fps"], src["frames"]
    tsha, gsha, rsha = rc(traw)["sha256"], rc(graw)["sha256"], rc(rraw)["sha256"]
    content = {
        "purpose": text["purpose"]["zh"], "category": category, "muscles": muscles, "muscleGroups": groups,
        "equipment": equipment, "position": position, "unilateral": text["unilateral"], "level": tags["difficulty"],
        "scenes": scenes, "defaultDose": default, "doseRange": dose_range,
        "cues": {"zh": [c["text"]["zh"] for c in cues]}, "primaryCue": primary[0],
        "cautions": [c["zh"] for c in text["cautions"]], "contraindications": text.get("contraindications", []),
        "alternative": alternative,
    }
    pkg_name = Path(src["root"]).name
    action = {
        "id": aid, "nameZh": text["name"]["zh"], **content,
        "rhythm": {
            "fps": fps, "frames": frames, "durationSeconds": frames / fps, "coverFrame": src["coverFrame"],
            "policy": "pose-hub-v3-source-motion",
            "execution": {**text["training"], **({"startingSide": text["startingSide"]} if text["unilateral"] else {})},
            "executionStatus": text["reviewStatus"],
            "executionSource": {"path": tpath, "actionId": aid, "sha256": tsha},
            "videoLoopIsTrainingDose": False,
        },
        "source": {
            "branch": "main", "commit": commit, "renderCommit": None,
            "spec": {"path": recipe["spec"], "sha256": recipe.get("specSha256Lf")},
            "mediaSet": pkg_name,
            "model": f"{recipe['model']['profile']}@{recipe['model']['version']} / v5-toon" if isinstance(recipe.get("model"), dict) else "v5-toon",
        },
        "revision": f"{aid}-{PACK}", "state": "ready-test-unreviewed", "reviewed": False, "releaseEligible": False,
        "family": aid, "muscleGroupsZh": "、".join(muscles),
        "equipmentZh": "、".join(tax["equipment"][c]["zh"] for c in equipment),
        "trainingDefinitionComplete": True,
        "trainingSemantics": {
            "status": "complete-unreviewed", "reviewed": False, "releaseEligible": False, "batchId": batch,
            "definitionComplete": True, "missingRequiredFields": [], "unknownFields": [], "videoLoopIsTrainingDose": False,
            "evidence": [{"path": tpath, "sha256": tsha}, {"path": rpath, "sha256": rsha}, {"path": gpath, "sha256": gsha}],
        },
        "sourceRevision": Path(recipe["spec"]).stem, "mediaRevision": PACK,
        "repairReason": "健身新动作（fitness-1207，main 96263447 新增 248 项），V5 成片导出为 App 透明成片。",
        "files": {},
        "qa": {"metrics": {"status": "pass", "packageSha256": src["packageJson"]["sha256"], "mediaSource": src["from"],
                           **({"note": QA_NOTES[aid]} if aid in QA_NOTES else {})}},
        "availableForApp": True, "availableForTraining": True, "nameEn": text["name"]["en"],
        "purposeEn": text["purpose"]["en"], "activeMuscles": active, "synergistMuscles": synergists,
        "equipmentEn": equipment, "cuesEn": [c["text"]["en"] for c in cues], "commonErrors": text["commonErrors"],
        "cautionsEn": [c["en"] for c in text["cautions"]], "phases": text["phases"], "training": text["training"],
        "reviewStatus": text["reviewStatus"], "packRevision": PACK, "assetStatus": "ready",
        "recipe": {"path": rpath, "sha256": rsha, "fingerprint": f"sha256:{rsha}"},
        "doseRangeSource": dose_source, "scenesSource": "ai-tags-canonical-scene-intersection",
        "poseHubText": {k: v for k, v in text.items() if k not in AUTHORING},
        "aiTags": ai_tags, "voice": {"status": "pending-voice", "revision": PACK, "files": []},
        "voiceGuide": text.get("voiceGuide"), "status": "active",
    }
    if text["unilateral"]:
        action["startingSide"] = text["startingSide"]
    if text.get("coverFrame") is not None and text["coverFrame"] != src["coverFrame"]:
        notes.append(f"{aid}: v3-text coverFrame {text['coverFrame']} ≠ 成片封面帧（peak）{src['coverFrame']}，按成片")
    for kind in KINDS:
        obj = objects[kind]
        w, h = SPECS[kind]
        action["files"][kind] = {"path": obj["path"], "bytes": obj["bytes"], "sha256": obj["sha256"],
                                 "assetName": Path(obj["path"]).name, "downloadUrl": MEDIA_BASE + obj["path"],
                                 "status": "ready", "width": w, "height": h,
                                 **({"codec": "h264", "pixelFormat": "yuv420p"} if kind == "video" else {"alpha": True})}
    drill = {"id": aid, "name": text["name"], **content, "apps": [], "tags": [batch],
             "review": {"status": text["reviewStatus"]}}
    return action, drill


def placeholder_objects(aid):
    return {k: {"path": f"media/{aid}/{PACK}/{aid}.{s}", "bytes": 1, "sha256": "0" * 64} for k, s in KINDS.items()}


def catalog_build(sources, objects_by_id, commit, stamp):
    base_raw = (BASE / "catalog.json").read_bytes()
    sem_raw = (BASE / "catalog/catalog.json").read_bytes()
    require(rc(base_raw) == {"bytes": C.BASE_BYTES, "sha256": C.BASE_SHA}, "r2-v44 catalog.json 与发布回执不同")
    require(rc(sem_raw)["sha256"] == C.BASE_SEM_SHA, "r2-v44 catalog/catalog.json 与发布回执不同")
    stable = json.loads(C.live_before("stable"))
    require(stable["pack"] == PREV and stable["catalog_sha256"] == C.BASE_SHA, "live-before 指针不是 r2-v44")
    catalog, semantic = json.loads(base_raw), json.loads(sem_raw)
    base_actions, base_drills = deepcopy(catalog["actions"]), deepcopy(semantic["drills"])
    old_ids = [a["id"] for a in base_actions]
    require(len(old_ids) == C.BASE_ACTIONS, "r2-v44 动作数")
    new_ids = sorted(sources)
    require(len(new_ids) == C.NEW_COUNT and not set(new_ids) & set(old_ids), f"新动作数 {len(new_ids)}")
    md = catalog["mediaDistribution"]
    require(md["baseUrl"] == MEDIA_BASE and md["objectKeyPrefix"] == MEDIA_PREFIX, "media base")
    tax = semantic["taxonomy"]
    repo_tax = json.loads(git_blob(commit, "catalog/taxonomy.json"))
    vocab = json.loads(git_blob(commit, "catalog/ai-tags/vocabulary.json"))
    known = set(old_ids) | set(new_ids)
    notes, tax_added, media = [], [], []
    for aid in new_ids:
        action, drill = new_action(aid, sources[aid], objects_by_id[aid], tax, known, commit, notes, repo_tax, vocab, tax_added)
        catalog["actions"].append(action)
        semantic["drills"].append(drill)
        catalog["latestOverrides"][aid] = action["revision"]
        for kind in KINDS:
            o = objects_by_id[aid][kind]
            media.append({"id": aid, "kind": kind, "path": o["path"], "objectKey": MEDIA_PREFIX + o["path"],
                          "contentType": CTYPE[kind], "bytes": o["bytes"], "sha256": o["sha256"], "inCatalog": True})
    require(catalog["actions"][:C.BASE_ACTIONS] == base_actions and semantic["drills"][:len(base_drills)] == base_drills,
            "r2-v44 原有记录被改动")
    added = sum(r["bytes"] for r in media)
    md.update(version=f"posehub-app-pack-{PACK}", mediaFiles=md["mediaFiles"] + len(media), mediaBytes=md["mediaBytes"] + added,
              pendingVoiceIds=md["pendingVoiceIds"] + new_ids,
              note=f"{PACK}：沿用 {PREV} 的 {C.BASE_ACTIONS} 项，新增健身新动作 {len(new_ids)} 项（main 96263447）、"
                   f"{len(media)} 个成片对象。新增语音待产。")
    ts = catalog["trainingSemantics"]
    for key, count_key in (("updatedActionIds", "updatedActionCount"), ("definitionCompleteIds", "definitionCompleteCount")):
        ts[key].extend(new_ids)
        ts[count_key] = len(ts[key])
    catalog.update(pack=PACK, id=f"app-pack-{PACK}", previousPack=PREV, sourceCommit=commit,
                   readyCount=len(catalog["actions"]), totalCount=len(catalog["actions"]))
    catalog["sourceRuns"].append({"batch": "fitness-1207", "commit": commit, "selectedActions": len(new_ids),
                                  "roots": sorted({s["root"] for s in sources.values()})})
    semantic["source"].update(pack=PACK, previousPack=PREV, commit=commit)
    semantic["generatedAt"] = stamp
    sem_body = dump(semantic)
    catalog["semanticCatalog"].update(rc(sem_body))
    cat_body = dump(catalog)
    return catalog, cat_body, sem_body, media, notes, tax_added


def candidate_pointer(channel, receipt, stamp):
    before = C.live_before(channel)
    p = json.loads(before)
    require(p["pack"] == PREV and p["catalog_sha256"] == C.BASE_SHA, f"{channel} live-before 不是 r2-v44")
    p.update(pack=PACK, catalog=f"{PUBLIC}pack/{PACK}/catalog.json", catalog_sha256=receipt["sha256"],
             catalog_bytes=receipt["bytes"], published_at=stamp)
    validate_catalog_pointer(p)
    a, b = json.loads(before), p
    require(list(a) == list(b) and all(a[k] == b[k] for k in a if k not in C.POINTER_KEYS), "指针只许改 5 个键")
    return (json.dumps(p, ensure_ascii=False, indent=1) + "\n").encode()


def roots_of(args):
    return {"R1": args.r1, "R2": args.r2, "YAO": args.yao}


def emit(code, **kw):
    kw["testMode"] = test_mode()
    print(json.dumps({"ok": code == 0, "exit": code, **kw}, ensure_ascii=False))
    sys.exit(code)


def do_scan(args, hash_files=True):
    ids = C.new_action_ids()
    require(len(ids) == C.NEW_COUNT, f"main 新增动作数 {len(ids)} ≠ {C.NEW_COUNT}")
    sources, missing, mismatch, notes = M.resolve(ids, roots_of(args), args.inventory, hash_files, composed=args.composed)
    by_from = {}
    for s in sources.values():
        by_from[s["from"]] = by_from.get(s["from"], 0) + 1
    summary = {"ids": len(ids), "resolved": len(sources), "missing": len(missing), "layoutMismatch": len(mismatch),
               "byFrom": by_from, "appSetReused": sum(1 for s in sources.values() if s.get("appSet"))}
    return ids, sources, missing, mismatch, notes, summary


def do_compose(a):
    """Masters-only renders (<run>/<id>/masters/<id>/ + <id>.{light,dark}.rgb-alpha.mp4, no packages/<id>/) -> V5
    packages under --composed, via tools/action-package-v3/compose.py with the V5 profile. No 3D render; the render
    dirs are only read (a junction / symlink points at their masters)."""
    require(a.composed, "--composed")
    ids = C.new_action_ids()
    require(len(ids) == C.NEW_COUNT, f"main 新增动作数 {len(ids)} ≠ {C.NEW_COUNT}")
    repo = Path(__file__).resolve().parents[2]
    profile = repo / "tools/v5/profile-v5.json"
    require(profile.is_file(), f"缺 {profile}")
    plan, have, none = M.plan_compose(ids, roots_of(a), a.inventory)
    work = Path(a.composed)
    work.mkdir(parents=True, exist_ok=True)
    results = []
    from concurrent.futures import ThreadPoolExecutor
    with ThreadPoolExecutor(max_workers=max(1, a.jobs)) as ex:
        futs = [ex.submit(M.compose_one, work, aid, plan[aid], repo, profile) for aid in sorted(plan)]
        for f in futs:
            try:
                results.append(f.result())
            except Exception as e:  # noqa: BLE001
                results.append({"id": "?", "status": "failed", "log": [repr(e)]})
    failed = [r for r in results if r["status"] == "failed"]
    by = {}
    for r in results:
        by[r["status"]] = by.get(r["status"], 0) + 1
    summary = {"ids": len(ids), "havePackage": len(have), "toCompose": len(plan), "noMasters": len(none),
               "byStatus": by, "composeFrom": {k: sum(1 for v in plan.values() if v["from"] == k) for k in ("R1", "R2", "YAO", "inventory")}}
    (work / "compose.json").write_bytes(dump({"summary": summary, "results": results, "noMasters": none,
                                              "plan": plan, "have": have}))
    emit(1 if failed or none else 0, **summary, failedIds=[r["id"] for r in failed][:60],
         noMastersIds=[n["id"] for n in none][:60], firstFailure=failed[0] if failed else None)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("command", choices=("compose", "scan", "build"))
    ap.add_argument("--composed", help="work dir of `compose` (packages made from masters-only renders)")
    ap.add_argument("--r1", required=True)
    ap.add_argument("--r2", required=True)
    ap.add_argument("--yao", required=True)
    ap.add_argument("--inventory", required=True)
    ap.add_argument("--report")
    ap.add_argument("--out")
    ap.add_argument("--source-commit")
    ap.add_argument("--published-at", type=published_at)
    ap.add_argument("--check-only", action="store_true")
    ap.add_argument("--threads", type=int, default=2, help="x264 threads per encode")
    ap.add_argument("--jobs", type=int, default=1, help="actions exported in parallel")
    a = ap.parse_args()
    if a.command == "compose":
        try:
            do_compose(a)
        except ValueError as e:
            emit(1, error=str(e))
    try:
        ids, sources, missing, mismatch, notes, summary = do_scan(a)
    except ValueError as e:
        emit(1, error=str(e))
    if a.command == "scan":
        if a.report:
            Path(a.report).parent.mkdir(parents=True, exist_ok=True)
            Path(a.report).write_bytes(dump({"summary": summary, "missing": missing, "layoutMismatch": mismatch, "notes": notes,
                                             "sources": sources}))
        code = 1 if missing else 4 if mismatch else 0
        emit(code, **summary, missingIds=[m["id"] for m in missing][:60], mismatchIds=[m["id"] for m in mismatch][:60],
             notes=notes[:10])
    # ---- build
    if missing or mismatch:
        emit(1 if missing else 4, **summary, missingIds=[m["id"] for m in missing], mismatchIds=[m["id"] for m in mismatch],
             missing=missing[:20])
    commit = a.source_commit or ""
    if not test_mode():
        if commit != C.SOURCE_COMMIT:
            emit(1, error=f"--source-commit 必须是 {C.SOURCE_COMMIT}")
    require(re.fullmatch(r"[0-9a-f]{40}", commit) is not None, "--source-commit 40 位")
    out = Path(a.out) if a.out else None
    if not a.check_only:
        require(out is not None, "--out")
        out = out.resolve()
        out.mkdir(parents=True, exist_ok=True)
        extra = [p for p in out.iterdir() if p.name not in {"media", "catalog", "channels", "catalog.json", "report.json",
                                                             "media-receipts.json", "plan.json", "build-state.json"}]
        require(not extra, f"输出目录里有不认识的文件：{[p.name for p in extra][:5]}")
    stamp_file = out / "build-state.json" if out else None
    if stamp_file and stamp_file.is_file():
        stamp = load(stamp_file)["publishedAt"]
        require(a.published_at in (None, stamp), "续跑时 --published-at 必须与第一次相同（或不给）")
    else:
        stamp = a.published_at or datetime.now(timezone(timedelta(hours=8))).isoformat(timespec="seconds")
    if stamp_file and not stamp_file.is_file():
        write_identical(stamp_file, dump({"publishedAt": stamp, "sourceCommit": commit}))
    objects, how = {}, {}
    try:
        if a.check_only:
            objects = {aid: placeholder_objects(aid) for aid in ids}
        else:
            from concurrent.futures import ThreadPoolExecutor, as_completed
            with ThreadPoolExecutor(max_workers=max(1, a.jobs)) as pool:
                futs = {pool.submit(M.export_action, out, aid, sources[aid], a.threads): aid for aid in ids}
                for n, fut in enumerate(as_completed(futs), 1):
                    aid = futs[fut]
                    objects[aid], how[aid] = fut.result()
                    print(json.dumps({"exported": aid, "n": n, "of": len(ids), "how": how[aid]}, ensure_ascii=False), flush=True)
        catalog, cat_body, sem_body, media, notes2, tax_added = catalog_build(sources, objects, commit, stamp)
    except (ValueError, OSError) as e:
        emit(1, error=str(e), **summary)
    notes += notes2
    cat_rc = rc(cat_body)
    if a.check_only:
        emit(0, checkOnly=True, **summary, actions=len(catalog["actions"]), newActions=len(ids), mediaObjects=len(media),
             taxonomyAdded=tax_added, notes=notes[:30], noteCount=len(notes))
    new_ids = sorted(sources)
    pending = [aid for aid in new_ids if not catalog["actions"][C.BASE_ACTIONS + new_ids.index(aid)].get("voiceGuide")]
    report = {
        "pack": PACK, "from": PREV, "sourceCommit": commit, "publishedAt": stamp,
        "fromCatalog": {"bytes": C.BASE_BYTES, "sha256": C.BASE_SHA}, "catalog": cat_rc,
        "semanticCatalog": catalog["semanticCatalog"], "actions": len(catalog["actions"]),
        "trainingActions": len(catalog["actions"]) - 1, "untouched": C.BASE_ACTIONS, "newActions": new_ids,
        "newMediaObjects": len(media), "newMediaBytes": sum(r["bytes"] for r in media), "pendingVoiceIds": new_ids,
        "noVoiceGuideIds": pending, "taxonomyAdded": tax_added, "mediaHow": {k: sum(1 for v in how.values() if v == k) for k in sorted(set(how.values()))}, "edgeBleed": M.BLEED,
        "sources": {aid: {k: sources[aid][k] for k in ("from", "root", "package", "packageJson", "frames", "coverFrame")} for aid in new_ids},
        "minSdk": json.loads(C.live_before("dev"))["min_sdk"], "notes": notes, "problems": [],
    }
    payloads = {"catalog/catalog.json": sem_body, "report.json": dump(report), "media-receipts.json": dump(media),
                "catalog.json": cat_body}
    try:
        for rel, data in payloads.items():
            write_identical(out / rel, data)
        for ch in C.MOVE:
            write_identical(out / "channels" / f"{ch}.candidate.json", candidate_pointer(ch, cat_rc, stamp))
        plan = [dict(r) for r in media]
        for rel in C.CATALOG_FILES:
            plan.append({"id": None, "kind": "catalog", "path": rel, "objectKey": C.CATALOG_KEY_PREFIX + rel,
                         "contentType": "application/json", **frc(out / rel), "inCatalog": False})
        write_identical(out / "plan.json", dump(plan))
        media_files = sorted(p for p in (out / "media").rglob("*") if p.is_file())
        require(len(media_files) == len(media), f"media 目录文件数 {len(media_files)} ≠ {len(media)}（有多余或缺少）")
    except (ValueError, OSError) as e:
        emit(1, error=str(e), **summary)
    emit(0, checkOnly=False, **summary, catalog=cat_rc, semantic=rc(sem_body), actions=len(catalog["actions"]),
         newActions=len(new_ids), mediaObjects=len(media), mediaBytes=report["newMediaBytes"], uploadObjects=len(plan),
         uploadBytes=sum(r["bytes"] for r in plan), noVoiceGuide=len(pending), taxonomyAdded=tax_added,
         noteCount=len(notes), publishedAt=stamp, edgeBleed=M.BLEED)


if __name__ == "__main__":
    main()
