#!/usr/bin/env python3
"""Append the 28 accepted full-body gap exercises to the published r2-v40 catalog."""

import argparse
from copy import deepcopy
from datetime import datetime, timedelta, timezone
import json
from pathlib import Path

from catalog_pointer import published_at, validate_catalog_pointer
from export_r2_v41_media import load, receipt, require

PACK = "r2-v41"
PREV = "r2-v40"
SOURCE = "f1051bec88fab7153d5b85d2ac2950a095649d7a"
BASE_SHA = "46f43086451154ce860825a399d2be8aa4f9c90582098de97f1e1f1a7ff85172"
SEM_SHA = "562bdf67747c37f0f3c77ee3c7d8974e542b417838f7bab1d8d012e11add975a"
ROOT = Path(__file__).resolve().parents[2]
SPECS = {"video": (720, 1440, "video/mp4"),
         "cover": (640, 640, "image/webp"), "thumbnail": (192, 192, "image/webp")}
WAIVER_IDS = {"t-lsit-tuck-planche-switch", "t-wall-handstand-straddle-lower"}
POSITION = {"other": "support", "side-lying": "side_lying", "half-kneeling": "kneeling"}
EQUIPMENT_ZH = {
    "door-anchor": "门锚", "ankle-strap": "脚踝绑带", "countertop": "稳固台面",
    "ab-wheel": "健腹轮", "stable-table": "稳固桌子", "sofa-bed-anchor": "稳固沙发或床的固定点",
}
MUSCLE_ZH = {"upper-back": "上背部", "hip-rotators": "髋旋转肌群"}


def write(path, value):
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("x", encoding="utf-8", newline="\n") as file:
        json.dump(value, file, ensure_ascii=False, indent=1)
        file.write("\n")


def extend_taxonomy(taxonomy):
    taxonomy["categories"]["stability"] = {"zh": "稳定性", "en": "Stability"}
    for code, zh in EQUIPMENT_ZH.items():
        taxonomy["equipment"][code] = {"zh": zh, "scenes": ["home"]}
    for code, zh in MUSCLE_ZH.items():
        taxonomy["muscleGroups"][code] = {"zh": zh}


def action_and_drill(row, tax, known, urls):
    aid = row["id"]
    text_path = f"catalog/production/v3-text/{aid}.json"
    tag_path = f"catalog/ai-tags/actions/{aid}.json"
    text = load(ROOT / text_path)
    ai_tags = load(ROOT / tag_path)
    source_recipe = row["recipe"]
    recipe = load(ROOT / source_recipe)
    text_sha = receipt(ROOT / text_path)["sha256"]
    recipe_sha = receipt(ROOT / source_recipe)["sha256"]
    tags = text["tags"]
    cues = text["cues"]
    active = tags["activeMuscles"]
    synergists = tags["synergistMuscles"]
    equipment = tags["equipment"]
    muscles = [tax["muscleGroups"][code]["zh"] for code in active]
    primary = [index for index, cue in enumerate(cues) if cue.get("primary")]
    require(len(primary) == 1, f"Invalid primary cue {aid}")
    default = text["defaultDose"]
    dose_range = {k: [v, v] for k, v in default.items() if k != "mode"}
    alternative = text.get("alternative")
    if alternative not in known:
        alternative = next((candidate for candidate in ai_tags["alternatives"] if candidate in known), None)
    scenes = [scene for scene in ai_tags["scenes"] if scene in tax["scenes"]]
    require(bool(scenes), f"Missing canonical scene {aid}")
    require(tags["category"] in tax["categories"], f"Missing category {aid}")
    position = POSITION.get(tags["position"], tags["position"])
    require(position in tax["positions"], f"Missing position {aid}")
    content = {
        "purpose": text["purpose"]["zh"], "category": tags["category"], "muscles": muscles,
        "muscleGroups": active, "equipment": equipment, "position": position,
        "unilateral": text["unilateral"], "level": tags["difficulty"], "scenes": scenes,
        "defaultDose": default, "doseRange": dose_range, "cues": {"zh": [cue["text"]["zh"] for cue in cues]},
        "primaryCue": primary[0], "cautions": [cue["zh"] for cue in text["cautions"]],
        "contraindications": text.get("contraindications", []), "alternative": alternative,
    }
    if text["unilateral"]:
        require(text.get("startingSide") in {"left", "right"}, f"Missing starting side {aid}")
    action = {
        "id": aid, "nameZh": text["name"]["zh"], **content,
        "rhythm": {
            "fps": row["fps"], "frames": row["frames"], "durationSeconds": row["frames"] / row["fps"],
            "coverFrame": row["coverFrame"], "policy": "pose-hub-v3-source-motion",
            "execution": {**text["training"], **({"startingSide": text["startingSide"]} if text["unilateral"] else {})},
            "executionStatus": text["reviewStatus"],
            "executionSource": {"path": text_path, "actionId": aid, "sha256": text_sha},
            "videoLoopIsTrainingDose": False,
        },
        "source": {
            "branch": "main", "commit": SOURCE, "renderCommit": row["sourceCommit"],
            "spec": {"path": recipe["spec"], "sha256": recipe["specSha256Lf"]},
            "mediaSet": Path(row["manifest"]).parent.name,
            "model": f"{recipe['model']['profile']}@{recipe['model']['version']} / v5-toon",
        },
        "revision": f"{aid}-{PACK}", "state": "ready-test-unreviewed", "reviewed": False,
        "releaseEligible": False, "family": aid, "muscleGroupsZh": "、".join(muscles),
        "equipmentZh": "、".join(tax["equipment"][code]["zh"] for code in equipment),
        "trainingDefinitionComplete": True,
        "trainingSemantics": {
            "status": "complete-unreviewed", "reviewed": False, "releaseEligible": False,
            "batchId": "full-body-gaps-r2", "definitionComplete": True, "missingRequiredFields": [],
            "unknownFields": [], "videoLoopIsTrainingDose": False,
            "evidence": [{"path": text_path, "sha256": text_sha}, {"path": source_recipe, "sha256": recipe_sha},
                         {"path": tag_path, "sha256": receipt(ROOT / tag_path)["sha256"]}],
        },
        "sourceRevision": Path(recipe["spec"]).stem, "mediaRevision": PACK,
        "repairReason": "全身补全 r2，验收母帧转码。" + ("成片验收豁免见发布卡。" if row["waiver"] else ""),
        "files": {},
        "qa": {"metrics": {"status": "accepted-with-waiver" if row["waiver"] else "pass",
                           "sourceManifestSha256": row["manifestSha256"], "layerManifestSha256": row["layerManifestSha256"]}},
        "availableForApp": True, "availableForTraining": True, "nameEn": text["name"]["en"],
        "purposeEn": text["purpose"]["en"], "activeMuscles": active, "synergistMuscles": synergists,
        "equipmentEn": equipment, "cuesEn": [cue["text"]["en"] for cue in cues],
        "commonErrors": text["commonErrors"], "cautionsEn": [cue["en"] for cue in text["cautions"]],
        "phases": text["phases"], "training": text["training"], "reviewStatus": text["reviewStatus"],
        "packRevision": PACK, "assetStatus": "ready",
        "recipe": {"path": source_recipe, "sha256": recipe_sha, "fingerprint": f"sha256:{recipe_sha}"},
        "doseRangeSource": "full-body-gaps-r2-v3-text-default-dose",
        "scenesSource": "ai-tags-canonical-scene-intersection",
        "poseHubText": {k: v for k, v in text.items() if k not in ("voiceGuide", "review")},
        "aiTags": ai_tags, "voice": {"status": "pending-voice", "revision": PACK, "files": []},
        "voiceGuide": text["voiceGuide"], "status": "active",
    }
    if text["unilateral"]:
        action["startingSide"] = text["startingSide"]
    for kind, obj in row["objects"].items():
        width, height, _ = SPECS[kind]
        action["files"][kind] = {
            **obj, "assetName": Path(obj["path"]).name, "downloadUrl": urls + obj["path"],
            "status": "ready", "width": width, "height": height,
            **({"codec": "h264", "pixelFormat": "yuv420p"} if kind == "video" else {"alpha": True}),
        }
    drill = {"id": aid, "name": text["name"], **content, "apps": [], "tags": ["full-body-gaps-r2"],
             "review": {"status": text["reviewStatus"]}}
    return action, drill


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--base", type=Path, required=True)
    parser.add_argument("--out", type=Path, required=True)
    parser.add_argument("--published-at", default=datetime.now(timezone(timedelta(hours=8))).isoformat(timespec="seconds"))
    args = parser.parse_args()
    published_at(args.published_at)
    out = args.out.resolve()
    base = args.base
    require(receipt(base / "catalog.json")["sha256"] == BASE_SHA, "Base catalog SHA changed")
    require(receipt(base / "catalog/catalog.json")["sha256"] == SEM_SHA, "Base semantic catalog SHA changed")
    catalog = load(base / "catalog.json")
    semantic = load(base / "catalog/catalog.json")
    base_actions = deepcopy(catalog["actions"])
    base_drills = deepcopy(semantic["drills"])
    old_ids = {action["id"] for action in base_actions}
    md = catalog["mediaDistribution"]
    rows = [load(file) for file in out.glob(f"media/*/{PACK}/source-receipt.json")]
    new_ids = {row["id"] for row in rows}
    require(len(rows) == len(new_ids) == 28 and len(old_ids) == 300 and not (old_ids & new_ids), "Unexpected append set")
    require({row["id"] for row in rows if row["waiver"]} == WAIVER_IDS, "Unexpected waiver set")
    taxonomy = semantic["taxonomy"]
    extend_taxonomy(taxonomy)
    media = []
    rows.sort(key=lambda row: row["id"])
    for row in rows:
        aid = row["id"]
        require(row["objects"].keys() == SPECS.keys(), f"Incomplete export {aid}")
        for kind, obj in row["objects"].items():
            require(obj["path"].startswith(f"media/{aid}/{PACK}/"), "Unexpected object key")
            local = receipt(out / obj["path"])
            require(all(obj[k] == v for k, v in local.items()), f"Export changed {aid}/{kind}")
            media.append({**obj, "id": aid, "kind": kind, "contentType": SPECS[kind][2],
                          "objectKey": md["objectKeyPrefix"] + obj["path"], "inCatalog": True})
        action, drill = action_and_drill(row, taxonomy, new_ids | old_ids, md["baseUrl"])
        catalog["actions"].append(action)
        semantic["drills"].append(drill)
        catalog["latestOverrides"][aid] = action["revision"]
    require(catalog["actions"][:300] == base_actions and semantic["drills"][:len(base_drills)] == base_drills,
            "Base records changed")
    require(len(media) == len({r["objectKey"] for r in media}) == 84, "Unexpected media count")
    added_bytes = sum(row["bytes"] for row in media)
    md.update(version=f"posehub-app-pack-{PACK}", mediaFiles=md["mediaFiles"]+len(media),
              mediaBytes=md["mediaBytes"]+added_bytes, pendingVoiceIds=md["pendingVoiceIds"]+sorted(new_ids),
              note=f"{PACK}：沿用 {PREV} 的 300 项，新增全身补全 r2 的 28 项、84 个成片对象。新增语音待产。")
    ts = catalog["trainingSemantics"]
    for key, count_key in [("updatedActionIds", "updatedActionCount"), ("definitionCompleteIds", "definitionCompleteCount")]:
        ts[key].extend(sorted(new_ids))
        ts[count_key] = len(ts[key])
    catalog.update(pack=PACK, id=f"app-pack-{PACK}", previousPack=PREV, sourceCommit=SOURCE,
                   readyCount=len(catalog["actions"]), totalCount=len(catalog["actions"]))
    catalog["sourceRuns"].append({"batch": "full-body-gaps-r2", "commit": SOURCE, "selectedActions": 28})
    semantic["source"].update(pack=PACK, previousPack=PREV, commit=SOURCE)
    semantic["generatedAt"] = args.published_at
    write(out / "catalog/catalog.json", semantic)
    catalog["semanticCatalog"].update(receipt(out / "catalog/catalog.json"))
    write(out / "catalog.json", catalog)
    cat = receipt(out / "catalog.json")
    pointer = load(base / "pointer-preview.json")
    pointer.update(pack=PACK, catalog=f"https://media.uuugk.win/pack/{PACK}/catalog.json",
                   catalog_sha256=cat["sha256"], catalog_bytes=cat["bytes"], published_at=args.published_at)
    validate_catalog_pointer(pointer)
    write(out / "pointer-preview.json", pointer)
    write(out / "media-receipts.json", media)
    write(out / "report.json", {
        "pack": PACK, "from": PREV, "sourceCommit": SOURCE, "fromCatalogSha256": BASE_SHA, "catalog": cat,
        "semanticCatalog": catalog["semanticCatalog"], "actions": 328, "newActions": sorted(new_ids),
        "untouched": 300, "newMediaObjects": len(media), "newMediaBytes": added_bytes, "minSdk": pointer["min_sdk"],
        "waivers": [{"id": row["id"], "manifestSha256": row["manifestSha256"]} for row in rows if row["waiver"]],
        "pendingVoiceIds": sorted(new_ids), "problems": [],
    })
    plan = list(media)
    for path in ("catalog.json", "catalog/catalog.json", "report.json", "media-receipts.json"):
        plan.append({"path": path, "objectKey": f"pack/{PACK}/{path}", "kind": "catalog",
                     "contentType": "application/json", **receipt(out / path)})
    write(out / "plan.json", plan)
    print(json.dumps({"catalog": cat, "uploadedObjectsPlanned": len(plan),
                      "uploadBytesPlanned": sum(row["bytes"] for row in plan),
                      "addedMediaBytes": added_bytes, "plan": receipt(out / "plan.json")}, indent=2))


if __name__ == "__main__":
    main()
