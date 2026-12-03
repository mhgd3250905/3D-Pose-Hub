#!/usr/bin/env python3
"""Build the combined r2-v43 append plan from the approved r3 media and voice."""

import argparse
from copy import deepcopy
import os
from pathlib import Path
from tempfile import NamedTemporaryFile

from build_r2_v41 import SPECS, action_and_drill
from build_r2_v42 import (
    LANGUAGES, PACK as VOICE_HELPER_PACK, PROFILES, STANDARD, convert_action, dump,
    receipt as bytes_receipt, voice_totals,
)
from catalog_pointer import default_published_at, published_at, validate_catalog_pointer
from export_r2_v43_media import (
    APPROVED_PACKAGES, MODEL_SHA256, PACK, WAIVER_PIXELS, exact_path, load,
    normalized, receipt, require, sha_bytes,
)

ROOT = Path(__file__).resolve().parents[2]
PREV = "r2-v42"
SOURCE = "46785aac0b61bc528ccb902dc7bb9567dd9beca3"
APPROVAL_JOB = "f26eff92-1489-4f21-9baf-408dedf37175"
BASE = {"bytes": 6980959, "sha256": "6fcbfa1b07d0297290f7bc4784cfc6a639bce2048cc6415198b809dd2ccf6d71"}
SEMANTIC = {"bytes": 427455, "sha256": "814492c504ef2664790b451712b9b4f5e638c6ad712474d8d82a17653dd2db4b"}
WAIVER_BONES = {
    "h-doorway-bar-foot-assisted-full-pull-up": 0.18843,
    "h-doorway-bar-full-chin-up": 0.07512,
    "n-seated-straddle-active-fold": 0.17871,
    "h-quadruped-palm-lift": 0.02116,
}
MEDIA_SUFFIXES = {
    "video": "rgb-alpha.mp4", "cover": "cover.alpha.webp", "thumbnail": "thumbnail.alpha.webp",
}
CATALOG_PATH = "catalog/catalog.json"
PRIMARY_FAMILY = "full-body-gaps-r3"
CANDIDATES = f"catalog/production/{PRIMARY_FAMILY}/semantic-candidates.json"


def index(rows):
    by_id = {row["id"]: row for row in rows}
    require(len(rows) == len(by_id), "Duplicate action IDs")
    return by_id


def write_identical(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    if path.exists():
        require(path.read_bytes() == data, f"Existing staged data differs: {path}")
        return
    with NamedTemporaryFile(dir=path.parent, delete=False) as handle:
        temporary = Path(handle.name)
        handle.write(data)
    try:
        os.link(temporary, path)
    except FileExistsError:
        require(path.read_bytes() == data, f"Existing staged data differs: {path}")
    finally:
        temporary.unlink()


def check_media(out, prefix):
    summary = load(out / "media-export-summary.json")
    require(summary["pack"] == PACK and summary["approvedObjectBytesPreserved"] is True, "Wrong media export")
    sources = {source["package"]: source for source in summary["sources"]}
    require(len(summary["sources"]) == len(sources) and sources.keys() == APPROVED_PACKAGES.keys(),
            "Unexpected media packages")
    families = {}
    for package, expected in APPROVED_PACKAGES.items():
        source = sources[package]
        require(source["sourceCommit"] == expected["commit"]
                and source["manifestSha256"] == expected["manifestSha256"],
                f"Package differs from the approved source: {package}")
        for aid in expected["ids"]:
            families[aid] = (expected, source)
    rows = index(summary["exports"])
    require(rows.keys() == families.keys() and len(rows) == 12, "Unexpected staged action IDs")

    media = []
    waivers = []
    for aid, row in sorted(rows.items()):
        expected, source = families[aid]
        family = expected["family"]
        source_receipt = exact_path(out, f"media/{aid}/{PACK}/source-receipt.json")
        require(load(source_receipt) == row, f"Per-action and aggregate media receipts differ: {aid}")
        require(row["sourceCommit"] == expected["commit"]
                and row["manifestSha256"] == expected["manifestSha256"]
                and row["sha256sumsSha256"] == source["sha256sumsSha256"]
                and row["modelSha256"] == MODEL_SHA256, f"Unapproved source receipt: {aid}")
        recipe_path = f"catalog/production/{family}/recipes/{aid}.json"
        recipe = load(ROOT / recipe_path)
        require(row["recipe"] == recipe_path
                and sha_bytes(normalized((ROOT / recipe_path).read_bytes())) == row["recipeSha256"]
                and recipe["specSha256Lf"] == row["specSha256Lf"]
                and sha_bytes(normalized((ROOT / recipe["spec"]).read_bytes())) == row["specSha256Lf"],
                f"Recipe or spec differs from approved media: {aid}")
        definition = ROOT / f"catalog/production/v3-text/{aid}.json"
        require(Path(row["definition"]).resolve() == definition
                and sha_bytes(normalized(definition.read_bytes())) == row["definitionSha256"],
                f"Text differs from the staged media receipt: {aid}")
        playback = row["playbackVerification"]
        require(row["fps"] == 30 and playback["fps"] == "30/1" and playback["frames"] == row["frames"]
                and 0 <= row["coverFrame"] < row["frames"] and playback["codec"] == "h264"
                and playback["pixelFormat"] == "yuv420p"
                and (playback["width"], playback["height"]) == SPECS["video"][:2],
                f"Playback verification differs: {aid}")

        waived = aid in WAIVER_PIXELS
        seam = row["seam"]
        require(row["waiver"] is waived and seam["waiver"] is waived
                and row["sourceStatus"] == ("qa-issue" if waived else "pass"),
                f"Unexpected seam status: {aid}")
        require(seam["pixelsDeltaAbove4"] == WAIVER_PIXELS.get(aid, 0)
                and seam["maxBoneDeltaDegrees"] == WAIVER_BONES.get(aid, 0.0)
                and seam["approval"] == ("as-rendered loop seam" if waived else None),
                f"Unexpected seam metrics or approval: {aid}")
        if waived:
            waivers.append({
                "id": aid, "approvalJob": APPROVAL_JOB, "sourceCommit": row["sourceCommit"],
                "manifestSha256": row["manifestSha256"], "layerManifestSha256": row["layerManifestSha256"],
                "specSha256Lf": row["specSha256Lf"], "mediaSha256": row["objects"]["video"]["sha256"], **seam,
            })

        require(row["objects"].keys() == MEDIA_SUFFIXES.keys(), f"Incomplete media set: {aid}")
        for kind, suffix in MEDIA_SUFFIXES.items():
            obj = row["objects"][kind]
            path = f"media/{aid}/{PACK}/{aid}.{suffix}"
            require(obj["path"] == path
                    and receipt(exact_path(out, path)) == {key: obj[key] for key in ("bytes", "sha256")},
                    f"Staged media bytes differ: {aid}/{kind}")
            media.append({**obj, "id": aid, "kind": kind, "contentType": SPECS[kind][2],
                          "objectKey": prefix + path, "inCatalog": True})
    require(len(media) == 36 and len(waivers) == 4, "Incomplete per-release media set")
    return rows, families, media, waivers, summary["sources"]


def semantic_rows(taxonomy):
    candidates = load(ROOT / CANDIDATES)
    for section, additions in candidates["taxonomyAdditions"].items():
        for code, entry in additions.items():
            existing = taxonomy[section].setdefault(code, entry)
            require(entry == existing, f"Taxonomy redefines {section}/{code}")
    curated = index(candidates["drills"])
    expected = next(item["ids"] for item in APPROVED_PACKAGES.values() if item["family"] == PRIMARY_FAMILY)
    require(curated.keys() == expected, "Primary semantic candidates do not match approved action IDs")
    return curated


def release_rows(row, family, curated, taxonomy, known, base_url, source_commit):
    aid = row["id"]
    app, drill = action_and_drill(row, taxonomy, known, base_url)
    app["source"]["commit"] = source_commit
    app["trainingSemantics"]["batchId"] = family
    app.update(
        revision=f"{aid}-{PACK}", mediaRevision=PACK, packRevision=PACK,
        repairReason="全身补全 r3，使用已验收的 V5 Toon 成片。" + ("循环衔接豁免见发布记录。" if row["waiver"] else ""),
        doseRangeSource=f"{family}-v3-text-default-dose",
    )
    app["voice"]["revision"] = PACK
    drill["tags"] = [family]
    if curated is not None:
        require(curated["defaultDose"] == app["defaultDose"] and curated["primaryCue"] == app["primaryCue"]
                and curated["cues"]["zh"] == app["cues"]["zh"][:3],
                f"Curated dose or cues differ from the selected text: {aid}")
        require(curated["alternative"] is None or curated["alternative"] in known,
                f"Unknown curated alternative: {aid}")
        curated_fields = {key: curated[key] for key in ("doseRange", "alternative", "trainingLevel")}
        app.update(curated_fields, doseRangeSource=CANDIDATES)
        drill.update(curated_fields, apps=curated["apps"])
    app["cues"] = {"zh": drill["cues"]["zh"][:3]}
    app["cuesEn"] = app["cuesEn"][:3]
    drill["cues"] = app["cues"]
    require(0 <= app["primaryCue"] < len(app["cuesEn"]) <= 3, f"Invalid release cues: {aid}")
    return app, drill


def fill_voice(app, voice_root, common, prefix, base_url):
    app, entries, schedule_early = convert_action(app, voice_root, common, prefix, base_url)
    aid = app["id"]
    app["voice"]["revision"] = PACK
    for desc, item, _ in entries:
        previous_path = f"voice/{aid}/{VOICE_HELPER_PACK}/{item['language']}/{item['clipId']}.m4a"
        require(desc["path"] == item["path"] == previous_path
                and item["objectKey"] == prefix + previous_path
                and desc["downloadUrl"] == base_url + previous_path,
                f"Voice object layout differs: {aid}/{item['clipId']}")
        path = f"voice/{aid}/{PACK}/{item['language']}/{item['clipId']}.m4a"
        desc.update(path=path, downloadUrl=base_url + path)
        item.update(path=path, objectKey=prefix + path)
    return app, entries, schedule_early


def merge_rows(previous, changes):
    previous_ids = index(previous)
    return [changes.get(row["id"], row) for row in previous] + [
        row for aid, row in changes.items() if aid not in previous_ids
    ]


def main_media_totals(catalog):
    objects = [action["files"][kind] for action in catalog["actions"] for kind in MEDIA_SUFFIXES]
    paths = {obj["path"] for obj in objects}
    require(len(paths) == len(objects), "Main media paths are not unique")
    return len(objects), sum(obj["bytes"] for obj in objects), paths


def assert_unchanged(previous, merged, changes):
    old = index(previous)
    new = index(merged)
    require(len(merged) == len(old.keys() | changes.keys())
            and all(new[aid] == row for aid, row in old.items() if aid not in changes),
            "An inherited row changed")


def build(base, out, voice_root, source_commit, stamp=None):
    require(source_commit == SOURCE, "Unexpected pinned source commit")
    require(receipt(base / "catalog.json") == BASE and receipt(base / CATALOG_PATH) == SEMANTIC,
            "The pinned r2-v42 catalogs differ")
    previous = load(base / "catalog.json")
    semantic = load(base / CATALOG_PATH)
    require(previous["pack"] == PREV and len(previous["actions"]) == 328 and len(semantic["drills"]) == 327,
            "Unexpected r2-v42 catalog")
    require(all(previous["semanticCatalog"][key] == val for key, val in SEMANTIC.items()),
            "The r2-v42 semantic reference differs")
    old_distribution = previous["mediaDistribution"]
    prefix = old_distribution["objectKeyPrefix"]
    base_url = old_distribution["baseUrl"]
    require(prefix == "pack/r2-v1/" and base_url == "https://media.uuugk.win/" + prefix,
            "Unexpected immutable asset root")
    rows, families, media, waivers, media_sources = check_media(out, prefix)
    old_actions = index(previous["actions"])
    updated = sorted(rows.keys() & old_actions.keys())
    added = sorted(rows.keys() - old_actions.keys())
    known = set(rows) | set(old_actions)
    curated = semantic_rows(semantic["taxonomy"])
    voice_run = load(voice_root / "voice-run.json")
    voice_run_actions = index(voice_run["actions"])
    require(voice_run_actions.keys() == rows.keys() and voice_run["actionsCompleted"] == len(rows)
            and voice_run["failed"] == {} and voice_run["stoppedForTransientFailure"] is False,
            "Voice run has missing actions or reported a failure")
    common = {lang: {item["key"] for item in previous["voiceCommon"]["files"] if item["language"] == lang}
              for lang in LANGUAGES}
    app_updates = {}
    drill_updates = {}
    voice_files = []
    schedule_early = 0
    for aid, row in sorted(rows.items()):
        expected, _ = families[aid]
        app, drill = release_rows(row, expected["family"], curated.get(aid), semantic["taxonomy"],
                                  known, base_url, source_commit)
        app, entries, early = fill_voice(app, voice_root, common, prefix, base_url)
        require(voice_run_actions[aid]["clips"] == len(entries)
                and voice_run_actions[aid]["scheduleEarly"] == early,
                f"Voice run counters differ from the accepted manifests: {aid}")
        app_updates[aid] = app
        drill_updates[aid] = drill
        voice_files.extend(entries)
        schedule_early += early
    voice = [item for _, item, _ in voice_files]
    require({item["id"] for item in voice} == rows.keys()
            and voice_run["plannedClips"] == voice_run["generatedClips"] == len(voice),
            "Voice does not cover every selected action or planned clip")
    catalog = deepcopy(previous)
    catalog["actions"] = merge_rows(previous["actions"], app_updates)
    previous_drills = semantic["drills"]
    semantic["drills"] = merge_rows(previous_drills, drill_updates)
    assert_unchanged(previous["actions"], catalog["actions"], app_updates)
    assert_unchanged(previous_drills, semantic["drills"], drill_updates)
    old_media_count, old_media_bytes, old_media_paths = main_media_totals(previous)
    old_voice_count, old_voice_bytes, old_voice_paths = voice_totals(previous)
    require((old_media_count, old_media_bytes) == (old_distribution["mediaFiles"], old_distribution["mediaBytes"])
            and (old_voice_count, old_voice_bytes) == (old_distribution["voiceFiles"], old_distribution["voiceBytes"]),
            "r2-v42 distribution totals differ")
    require(not old_media_paths & {item["path"] for item in media}
            and not old_voice_paths & {item["path"] for item in voice}, "The plan reuses an old immutable path")
    media_count, media_bytes, _ = main_media_totals(catalog)
    voice_count, voice_bytes, _ = voice_totals(catalog)
    pending = sorted(action["id"] for action in catalog["actions"] if action.get("availableForTraining")
                     and (action.get("voice") or {}).get("status") != "ready")
    require(not pending, f"Trainable actions still need voice: {pending}")
    catalog["mediaDistribution"].update(
        version=f"posehub-app-pack-{PACK}", mediaFiles=media_count, mediaBytes=media_bytes,
        voiceFiles=voice_count, voiceBytes=voice_bytes, pendingVoiceIds=pending,
        note=f"{PACK}：合并全身补全 r3 两批共 {len(rows)} 项 V5 Toon 成片及中英语音，沿用 {PREV} 其余对象。",
    )
    training = catalog["trainingSemantics"]
    for key, count in (("updatedActionIds", "updatedActionCount"), ("definitionCompleteIds", "definitionCompleteCount")):
        training[key].extend(aid for aid in sorted(rows) if aid not in training[key])
        training[count] = len(training[key])
    for aid, app in app_updates.items():
        catalog["latestOverrides"][aid] = app["revision"]
    for package, expected in APPROVED_PACKAGES.items():
        catalog["sourceRuns"].append({
            "batch": expected["family"], "commit": expected["commit"], "selectedActions": len(expected["ids"]),
            "package": package, "manifestSha256": expected["manifestSha256"],
        })
    catalog.update(pack=PACK, id=f"app-pack-{PACK}", previousPack=PREV, sourceCommit=source_commit,
                   readyCount=len(catalog["actions"]), totalCount=len(catalog["actions"]))

    pointer_path = out / "pointer-preview.json"
    stamp = stamp or (load(pointer_path)["published_at"] if pointer_path.exists() else default_published_at())
    published_at(stamp)
    semantic["generatedAt"] = stamp
    semantic["source"].update(pack=PACK, previousPack=PREV, commit=source_commit)
    semantic_raw = dump(semantic)
    catalog["semanticCatalog"].update(bytes_receipt(semantic_raw))
    catalog_raw = dump(catalog)
    cat = bytes_receipt(catalog_raw)
    pointer = load(base / "channels/stable.after.json")
    validate_catalog_pointer(pointer)
    require(pointer["pack"] == PREV and pointer["catalog"] == f"https://media.uuugk.win/pack/{PREV}/catalog.json"
            and pointer["catalog_sha256"] == BASE["sha256"] and pointer["catalog_bytes"] == BASE["bytes"],
            "r2-v42 stable pointer differs from the base catalog")
    pointer.update(pack=PACK, catalog=f"https://media.uuugk.win/pack/{PACK}/catalog.json",
                   catalog_sha256=cat["sha256"], catalog_bytes=cat["bytes"], published_at=stamp)
    validate_catalog_pointer(pointer)

    report = {
        "pack": PACK, "from": PREV, "sourceCommit": source_commit, "fromCatalogSha256": BASE["sha256"],
        "catalog": cat, "semanticCatalog": bytes_receipt(semantic_raw),
        "semanticCatalogRef": catalog["semanticCatalog"], "actions": len(catalog["actions"]),
        "semanticActions": len(semantic["drills"]), "approvedActions": sorted(rows),
        "newActions": added, "updatedActions": updated, "voiceActions": sorted(app_updates),
        "untouched": len(old_actions) - len(updated), "mediaSources": media_sources, "waivers": waivers,
        "newMediaObjects": len(media), "newMediaBytes": sum(item["bytes"] for item in media),
        "newVoiceObjects": len(voice), "newVoiceBytes": sum(item["bytes"] for item in voice),
        "pendingVoiceIds": pending, "technicalFailedClips": 0, "scheduleEarlyClips": schedule_early,
        "voiceProfiles": PROFILES, "voiceStandard": STANDARD, "manualListening": "pending",
        "minSdk": pointer["min_sdk"], "problems": [],
    }
    payloads = {"catalog.json": catalog_raw, CATALOG_PATH: semantic_raw, "report.json": dump(report),
                "media-receipts.json": dump(media), "voice-receipts.json": dump(voice)}
    plan = media + voice + [
        {"path": path, "objectKey": f"pack/{PACK}/{path}", "kind": "catalog",
         "contentType": "application/json", **bytes_receipt(data)}
        for path, data in payloads.items()
    ]
    require(len({item["objectKey"] for item in plan}) == len(plan)
            and len({item["path"] for item in plan}) == len(plan), "Duplicate append plan object")

    write_identical(pointer_path, dump(pointer))
    for _, item, data in voice_files:
        write_identical(exact_path(out, item["path"]), data)
    for path, data in payloads.items():
        write_identical(out / path, data)
    for item in plan:
        require(receipt(out / item["path"]) == {key: item[key] for key in ("bytes", "sha256")},
                f"Staged plan object differs: {item['path']}")
    plan_raw = dump(plan)
    write_identical(out / "plan.json", plan_raw)
    print(dump({"catalog": cat, "actions": len(catalog["actions"]), "newActions": len(added),
                "updatedActions": len(updated), "newMediaObjects": len(media), "newVoiceObjects": len(voice),
                "objectsPlanned": len(plan), "bytesPlanned": sum(row["bytes"] for row in plan),
                "plan": bytes_receipt(plan_raw)}).decode(), end="")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--base", type=Path, required=True)
    parser.add_argument("--out", type=Path, required=True)
    parser.add_argument("--voice-root", type=Path, required=True)
    parser.add_argument("--source-commit", default=SOURCE)
    parser.add_argument("--published-at")
    args = parser.parse_args()
    build(args.base.resolve(), args.out.resolve(), args.voice_root.resolve(), args.source_commit, args.published_at)


if __name__ == "__main__":
    main()
