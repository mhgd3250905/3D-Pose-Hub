#!/usr/bin/env python3
"""Build the one-name r2-v44 Pose-Hub correction from the immutable r2-v43 archive."""

from __future__ import annotations

import argparse
from datetime import datetime, timedelta, timezone
import json
from pathlib import Path
import re
import subprocess
import unicodedata

from build_r2_v43 import bytes_receipt, dump, load, require, write_identical
from catalog_pointer import validate_catalog_pointer
from publish_r2_v41 import CHANNELS, PUBLIC

PACK = "r2-v44"
PREVIOUS = "r2-v43"
ROOT = Path(__file__).resolve().parents[2]
BASE = ROOT / "release" / f"app-pack-{PREVIOUS}"
ID = "h-supported-dumbbell-wrist-ulnar-deviation"
OLD_NAME = "前臂支撑轻哑铃腕尺偏"
NAME = "手腕哑铃下摆"
ENGLISH_NAME = "Supported Offset-Dumbbell Wrist Ulnar Deviation"
VOICE_PATH = f"voice/{ID}/{PACK}/zh/name.m4a"
VOICE_KEY = f"pack/r2-v1/{VOICE_PATH}"
DISPLAY_SPEC = f"drill-anim/specs/{ID}-r2.js"
CATALOG_OBJECTS = ("catalog/catalog.json", "report.json", "voice-receipts.json", "catalog.json")
EXPECTED_BASE_SHA = "22bff051b3d82fd8063c795de9602d53f09ce60e829e8de823923919e8e386b3"
APPROVED_VOICE_SHA = "f229607736688450246c70d557a542638c4e92901729de25f0199118164c999a"
APPROVAL_SHA = "c73cb75d549365a1d0e5e955b6443d167d7a07f458e1e8c8a35d5fc47c920c38"
EXPECTED_ASR_OBSERVATIONS = (("large-v3-turbo", "手外哑铃下摆"), ("small", "手外啞鈴下擺。"))


def only(items, predicate):
    matches = [value for value in items if predicate(value)]
    require(len(matches) == 1, f"Expected one {ID} record, found {len(matches)}")
    return matches[0]


def git_bytes(commit, path):
    return subprocess.check_output(["git", "show", f"{commit}:{path}"], cwd=ROOT)


def timestamp():
    return datetime.now(timezone(timedelta(hours=8))).isoformat(timespec="seconds")


def verify_voice(root, previous_voice):
    report = load(root / "voice-receipt.json")
    require(all(report[key] == expected for key, expected in {
        "id": ID, "language": "zh", "clipId": "name", "text": NAME, "path": VOICE_PATH, "ttsRequests": 1,
    }.items()), "Voice receipt does not cover the one approved name")
    actual = bytes_receipt((root / VOICE_PATH).read_bytes())
    require(all(report[key] == actual[key] for key in actual) and actual["sha256"] == APPROVED_VOICE_SHA,
            "New voice bytes do not match the approved audio")
    require(report["durationSeconds"] > 0 and report["audit"]["status"] == "passed" and report["audit"]["fails"] == [],
            "Voice technical audit failed")
    require(report["prior"] == {key: previous_voice[key] for key in ("path", "sha256", "bytes")}, "Wrong prior clip")
    asr = report["asr"]
    observations = tuple((attempt["model"], attempt["text"]) for attempt in asr["attempts"])
    require(asr["language"] == "zh" and asr["originalVerdict"] == "blocked"
            and asr["verdict"] == "misrecognition-confirmed-by-human" and observations == EXPECTED_ASR_OBSERVATIONS,
            "The original two ASR observations were not preserved")
    for attempt in asr["attempts"]:
        text = "".join(c for c in unicodedata.normalize("NFKC", attempt["text"]) if c.isalnum())
        require(text.translate(str.maketrans("啞鈴擺", "哑铃摆")) == attempt["normalizedText"] == "手外哑铃下摆",
                "Incorrect normalized ASR observation")
    review = report["humanReview"]
    public_review = dict(review)
    approval = public_review.pop("approval")
    canonical = json.dumps(approval, ensure_ascii=False, sort_keys=True, separators=(",", ":")).encode()
    require(bytes_receipt(canonical)["sha256"] == APPROVAL_SHA and public_review == {
        "status": "passed", "source": "Feishu in-thread listening", "assetSha256": APPROVED_VOICE_SHA,
        "language": "zh", "confirmedText": NAME,
    }, "Missing exact human approval of these audio bytes")
    public_asr = {**asr, "attempts": [{key: attempt[key] for key in ("model", "text", "normalizedText")}
                                     for attempt in asr["attempts"]]}
    return {**report, "asr": public_asr, "humanReview": public_review}


def prepare(root, source_commit, stamp):
    require(re.fullmatch(r"[0-9a-f]{40}", source_commit) is not None, "Source commit must be a full SHA")
    base_raw = (BASE / "catalog.json").read_bytes()
    catalog = json.loads(base_raw)
    source_catalog = bytes_receipt(base_raw)
    require(source_catalog["sha256"] == EXPECTED_BASE_SHA, "Immutable r2-v43 app catalog differs")
    base_semantic_raw = (BASE / "catalog" / "catalog.json").read_bytes()
    base_semantic = bytes_receipt(base_semantic_raw)
    require(all(catalog["semanticCatalog"][key] == base_semantic[key] for key in base_semantic), "Immutable r2-v43 semantic catalog differs")
    semantic = json.loads(base_semantic_raw)
    require(catalog["pack"] == PREVIOUS and len(catalog["actions"]) == 340 and len(semantic["drills"]) == 339,
            "Unexpected r2-v43 inventory")
    action = only(catalog["actions"], lambda row: row["id"] == ID)
    drill = only(semantic["drills"], lambda row: row["id"] == ID)
    prior_voice = only(action["voice"]["files"], lambda row: (row["language"], row["clipId"]) == ("zh", "name"))
    english_voice = only(action["voice"]["files"], lambda row: (row["language"], row["clipId"]) == ("en", "name"))
    require(len(action["voice"]["files"]) == 10 and all(value == OLD_NAME for value in (
        action["nameZh"], action["poseHubText"]["name"]["zh"], drill["name"]["zh"], prior_voice["text"],
    )), "The baseline does not have the expected 10 clips and original name")
    require(all(value == ENGLISH_NAME for value in (
        action["nameEn"], action["poseHubText"]["name"]["en"], drill["name"]["en"], english_voice["text"],
    )), "Baseline English names differ")
    new_voice = verify_voice(root, prior_voice)

    current_text_path = f"catalog/production/v3-text/{ID}.json"
    current_text = json.loads(git_bytes(source_commit, current_text_path))
    prior_source_text = json.loads(git_bytes(catalog["sourceCommit"], current_text_path))
    authoring_fields = {"review", "voiceGuide"}
    require(prior_source_text.keys() - action["poseHubText"].keys() == authoring_fields
            and {key: value for key, value in prior_source_text.items() if key not in authoring_fields} == action["poseHubText"],
            "r2-v43 runtime text differs from the expected source projection")
    prior_source_text["sources"].append(DISPLAY_SPEC)
    prior_source_text["name"]["zh"] = NAME
    require(current_text == prior_source_text, "Current v3 text differs outside the name and backing display spec")
    projected_text = {key: value for key, value in current_text.items() if key not in authoring_fields}
    prior_voice_bytes = prior_voice["bytes"]
    action.update(nameZh=NAME, poseHubText=projected_text)
    recipe = action["recipe"]
    recipe_raw = git_bytes(source_commit, recipe["path"])
    recipe_hash = bytes_receipt(recipe_raw)["sha256"]
    current_recipe = json.loads(recipe_raw)
    require(current_recipe["id"] == ID and current_recipe["nameZh"] == NAME, "The current recipe does not resolve the approved name")
    recipe.update(sha256=recipe_hash, fingerprint=f"sha256:{recipe_hash}")
    for item in action["trainingSemantics"]["evidence"]:
        item["sha256"] = bytes_receipt(git_bytes(source_commit, item["path"]))["sha256"]
    action["voice"]["revision"] = PACK
    prior_voice.update({
        "path": VOICE_PATH, "sourcePath": VOICE_PATH,
        "downloadUrl": PUBLIC + VOICE_KEY, "bytes": new_voice["bytes"], "sha256": new_voice["sha256"],
        "durationSeconds": new_voice["durationSeconds"], "text": NAME,
    })

    drill["name"]["zh"] = NAME
    semantic["generatedAt"] = stamp
    semantic["source"].update(pack=PACK, previousPack=PREVIOUS, commit=source_commit)
    semantic_body = dump(semantic)
    catalog["semanticCatalog"].update(bytes_receipt(semantic_body))
    catalog.update(pack=PACK, id=f"app-pack-{PACK}", previousPack=PREVIOUS, sourceCommit=source_commit)
    distribution = catalog["mediaDistribution"]
    distribution.update(
        version=f"posehub-app-pack-{PACK}",
        note=f"{PACK}：更新手腕哑铃下摆的中文名称和同名语音，沿用 {PREVIOUS} 其余动作、语音和媒体。",
        voiceBytes=distribution["voiceBytes"] - prior_voice_bytes + new_voice["bytes"],
    )
    catalog_raw = dump(catalog)
    receipt = bytes_receipt(catalog_raw)

    report = {
        "pack": PACK, "from": PREVIOUS, "sourceCommit": source_commit,
        "fromCatalog": source_catalog, "catalog": receipt, "semanticCatalog": bytes_receipt(semantic_body),
        "semanticCatalogRef": catalog["semanticCatalog"], "actions": 340, "trainingActions": 339,
        "newActions": [], "updatedActions": [ID], "unchangedActions": 339, "newMediaObjects": 0,
        "newVoiceObjects": 1, "newVoiceBytes": new_voice["bytes"], "otherTargetVoiceClipsRetained": 9,
        "oldNameZh": OLD_NAME, "nameZh": NAME, "nameEn": ENGLISH_NAME,
        "asr": new_voice["asr"], "humanReview": new_voice["humanReview"],
    }
    payloads = {
        "catalog/catalog.json": semantic_body, "report.json": dump(report),
        "voice-receipts.json": dump([new_voice]), "catalog.json": catalog_raw,
    }
    plan = [{"path": VOICE_PATH, "objectKey": VOICE_KEY, "kind": "voice", "contentType": "audio/mp4",
             **{key: new_voice[key] for key in ("sha256", "bytes")}}]
    plan += [{"path": name, "objectKey": f"pack/{PACK}/{name}", "kind": "catalog",
              "contentType": "application/json", **bytes_receipt(payload)} for name, payload in payloads.items()]
    return report, plan, payloads


def candidate(channel, receipt, stamp):
    pointer = load(BASE / "channels" / f"{channel}.after.json")
    require(pointer["pack"] == PREVIOUS and pointer["catalog_sha256"] == EXPECTED_BASE_SHA, "Wrong prior pointer")
    pointer.update(pack=PACK, catalog=f"{PUBLIC}pack/{PACK}/catalog.json",
                   catalog_sha256=receipt["sha256"], catalog_bytes=receipt["bytes"], published_at=stamp)
    validate_catalog_pointer(pointer)
    return pointer


def build(root, source_commit):
    preview = root / "channels" / "dev.candidate.json"
    stamp = load(preview)["published_at"] if preview.is_file() else timestamp()
    report, plan, payloads = prepare(root, source_commit, stamp)
    for path, data in payloads.items():
        write_identical(root / path, data)
    for channel in CHANNELS:
        write_identical(root / "channels" / f"{channel}.candidate.json", dump(candidate(channel, report["catalog"], stamp)))
    write_identical(root / "plan.json", dump(plan))
    return {"catalog": report["catalog"], "actions": report["actions"], "objects": len(plan),
            "objectBytes": sum(row["bytes"] for row in plan)}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--package", type=Path, required=True)
    parser.add_argument("--source-commit", required=True)
    args = parser.parse_args()
    result = build(args.package.resolve(strict=True), args.source_commit)
    print(json.dumps(result))


if __name__ == "__main__":
    main()
