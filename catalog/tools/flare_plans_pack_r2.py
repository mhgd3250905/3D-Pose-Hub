"""Prepare the Flare r2 voice requests or build the local plan and upload list."""

from __future__ import annotations

import argparse
import copy
import json
from pathlib import Path
import re
import sys

from flare_plans_pack import (
    BASE_URL, CATALOG_PACK, CATALOG_SHA256, catalog_ids, is_int,
    require, sha256, validate_plans, voice_lines, write_pack,
)

R1_PLAN_SHA256 = "6f41ac281805f615d1a62691f16bacd4c9793342efc69d918d2a62d1260f44c9"
PLAN_VERSION = "flare-plans-r2"
VOICE_VERSION = "flare-plan-voice-r2"
VOICE_PREFIX = f"pack/r2-v1/plan-voice/{VOICE_VERSION}/"
VOICE_FILE_DIR = "assets/flutter_assets/assets/trainer_voice/_common/voice/zh"
GUIDE_PREFIX = "supplemental.general-warmup."
SOURCE = Path(__file__).with_name("flare_warmup_r2.json")
FORBIDDEN = ("学会", "教会", "掌握", "帮助恢复", "减少酸痛")


def json_bytes(data):
    return (json.dumps(data, indent=2, ensure_ascii=False, allow_nan=False) + "\n").encode("utf-8")


def checked_json(path, expected_sha256):
    raw = path.read_bytes()
    require(sha256(raw) == expected_sha256, f"SHA-256 mismatch for {path}")
    return json.loads(raw)


def build_plans(r1, catalog, authored):
    plans = copy.deepcopy(r1["plans"])
    warmups = [plan for plan in plans if plan["id"] == "general-warmup"]
    require(len(warmups) == 1, "Expected one general-warmup plan in r1")
    warmup = warmups[0]
    old_items = {item["drill"]: (index, item) for index, item in enumerate(warmup["items"], 1)}
    actions = {action["id"]: action for action in catalog["actions"]}

    items, old_positions, introductions = [], {}, {}
    for index, row in enumerate(authored, 1):
        if isinstance(row, str):
            old_position, item = old_items[row]
            old_positions[index] = old_position
            items.append(item)
            continue
        drill = row["drill"]
        action = actions[drill]
        item = {key: value for key, value in row.items() if key != "intro"}
        item.update(sets=1, restSeconds=0, displayName=action["nameZh"],
                    displayNameEn=action["nameEn"], rhythm=action["rhythm"]["execution"])
        if drill == "h-sumo-pry":
            # Flare's typed holdSeconds accepts only integers. The authoritative
            # cadence already contains the exact fractional hold.
            hold = item.pop("holdSeconds")
            require(hold == 2.5 and "hold=2.5s" in item["rhythm"]["phases"], "Missing exact sumo hold")
        items.append(item)
        introductions[index] = row["intro"]

    ids = [item["drill"] for item in items]
    require(len(ids) == len(set(ids)) == 22 and set(ids) <= actions.keys(),
            "Expected 22 distinct r2-v22 warm-up actions")
    require(set(old_positions.values()) == set(range(1, 13)), "Expected all 12 r1 movements")
    require(items[0]["drill"] == "t-step-jack-arm-circles", "Opening movement changed")
    items[0]["seconds"] = 90
    for segment, seconds in zip(items[0]["workSegments"], (45, 23, 22), strict=True):
        segment["seconds"] = seconds
    warmup["items"] = items
    return plans, warmup, old_positions, introductions


def voice_requests(warmup, old_positions, introductions, old_lines):
    def request(key, text, reuse_key=None):
        row = {"file": f"{VOICE_FILE_DIR}/{key}.m4a", "text": text}
        if reuse_key is not None:
            require(text == old_lines[reuse_key]["text"], f"r1 text mismatch for {reuse_key}")
            row["reuseKey"] = reuse_key
        return row

    guides, intros, segments = [], [], []
    r1_direction_key = next(
        key.removesuffix(".segment.clockwise") for key in old_lines
        if key.startswith(GUIDE_PREFIX) and key.endswith(".segment.clockwise")
    )
    for index, item in enumerate(warmup["items"], 1):
        key = item.get("voiceKey", f"{GUIDE_PREFIX}{index}")
        old_key = f"{GUIDE_PREFIX}{old_positions[index]}" if index in old_positions else None
        guides.append(request(key, item["voiceCue"], old_key))
        if index == 1:
            intros.append(request(f"{key}.intro", "开合步绕臂，一分三十秒。"))
        elif old_key is not None:
            old_intro = f"{old_key}.intro"
            intros.append(request(f"{key}.intro", old_lines[old_intro]["text"], old_intro))
        else:
            intros.append(request(f"{key}.intro", introductions[index]))
        if old_key is not None:
            for segment_key, line in old_lines.items():
                if segment_key.startswith(f"{old_key}.segment."):
                    suffix = segment_key.removeprefix(old_key)
                    segments.append(request(key + suffix, line["text"], segment_key))
        elif item.get("movement") == "bothCircleDirections":
            for direction in ("clockwise", "counterclockwise"):
                suffix = f".segment.{direction}"
                reuse_key = r1_direction_key + suffix
                segments.append(request(key + suffix, old_lines[reuse_key]["text"], reuse_key))
    unchanged = [request(key, line["text"], key) for key, line in old_lines.items()
                 if not key.startswith(GUIDE_PREFIX)]
    result = guides + intros + segments + unchanged
    require(len({row["file"] for row in result}) == len(result), "Duplicate r2 voice filename")
    reject_claims(result)
    return {"lines": result}


def reject_claims(value):
    text = json.dumps(value, ensure_ascii=False)
    require(not any(phrase in text for phrase in FORBIDDEN), "Forbidden wording in the plan or voice text")


def verify_manifest(raw, requests, old_lines, r1_meta, voice_dir):
    manifest = json.loads(raw)
    lines = manifest["lines"]
    require(manifest["voiceProfile"] == r1_meta["voiceProfile"] and manifest["standard"] == r1_meta["standard"],
            "Voice profile or processing standard differs from r1")
    require(manifest["format"] == "pose-hub-plan-voice@1"
            and manifest["app"] == "flare" and manifest["version"] == VOICE_VERSION
            and manifest["objectPrefix"] == VOICE_PREFIX, "Unexpected r2 voice manifest identity")
    require(manifest["count"] == len(lines) == len(requests["lines"]), "Incomplete r2 voice manifest")
    require(manifest["sourceManifestSha256"] == sha256(json_bytes(requests)), "Voice requests hash mismatch")
    voice, uploads = {}, []
    for line, request in zip(lines, requests["lines"], strict=True):
        require(line["file"] == request["file"] and line["text"] == request["text"],
                f"Voice manifest row differs from request: {line['file']}")
        key = Path(line["file"]).stem
        require(key not in voice and line["audit"]["status"] == "passed" and not line["audit"]["fails"],
                f"Voice audit missing or failed for {key}")
        voice[key] = line
        if (reuse := request.get("reuseKey")) is not None:
            require(line == {**old_lines[reuse], "file": request["file"]}, f"r1 voice was not preserved: {key}")
            continue
        path = voice_dir / line["file"]
        require(line["objectKey"] == VOICE_PREFIX + line["file"], f"Incorrect object key for {key}")
        body = path.read_bytes()
        require(len(body) == line["bytes"] and sha256(body) == line["sha256"],
                f"Audio differs from manifest for {key}")
        uploads.append(upload_entry(path, line["file"], line["objectKey"], body, "plan-voice", "audio/mp4"))
    reject_claims(lines)
    return voice, uploads


def upload_entry(source, relative, key, body, kind, content_type):
    return {"id": None, "kind": kind, "path": relative, "source": source.as_posix(),
            "objectKey": key, "bytes": len(body),
            "sha256": sha256(body), "contentType": content_type}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--r1", required=True, type=Path, help="Verified r1 flare-plans.json")
    parser.add_argument("--r1-voice", required=True, type=Path, help="Verified r1 voice manifest")
    parser.add_argument("--catalog", required=True, type=Path, help="Pinned r2-v22 catalog.json")
    parser.add_argument("--prepare", action="store_true", help="Write voice requests and exit")
    args = parser.parse_args()
    out = Path(__file__).resolve().parents[2] / "out"
    try:
        r1 = checked_json(args.r1, R1_PLAN_SHA256)
        catalog = checked_json(args.catalog, CATALOG_SHA256)
        r1_voice = args.r1_voice.read_bytes()
        old_lines = voice_lines(r1_voice)
        plans, warmup, positions, intros = build_plans(r1, catalog, json.loads(SOURCE.read_bytes()))
        requests = voice_requests(warmup, positions, intros, old_lines)
        if args.prepare:
            write_pack(out / "voice-requests.json", json_bytes(requests))
            print(json.dumps({"voice_lines": len(requests["lines"]),
                              "new_audio": sum("reuseKey" not in row for row in requests["lines"])}))
            return 0
        return finish(out, r1, catalog, plans, warmup, requests, old_lines, json.loads(r1_voice))
    except (OSError, ValueError, KeyError) as error:
        print(f"Flare r2: {error}", file=sys.stderr)
        return 1


def finish(out, r1, catalog, plans, warmup, requests, old_lines, r1_meta):
    from flare_plan_warmup_timing_r2 import estimate_warmup

    timing = estimate_warmup(warmup["items"], catalog)
    warmup["estimatedMinutes"] = timing["estimatedMinutes"]
    voice_dir = out / VOICE_VERSION
    manifest_path = voice_dir / "manifest.json"
    manifest_bytes = manifest_path.read_bytes()
    voice, upload_list = verify_manifest(manifest_bytes, requests, old_lines, r1_meta, voice_dir)
    _, actions, used_voice = validate_plans({"plans": plans}, catalog_ids(catalog), voice)
    reject_claims(plans)
    require([p for p in plans if p["kind"] == "cooldown"]
            == [p for p in r1["plans"] if p["kind"] == "cooldown"], "r1 cooldown was modified")

    url = f"{BASE_URL}{VOICE_PREFIX}manifest.json"
    voice_meta = {"url": url, "bytes": len(manifest_bytes), "sha256": sha256(manifest_bytes)}
    doc = {"schema": 1, "app": "flare", "version": PLAN_VERSION, "min_catalog_pack": CATALOG_PACK,
           "voice_manifest": voice_meta, "plans": plans}
    raw = json_bytes(doc)
    plan_path = out / PLAN_VERSION / "flare-plans.json"
    upload_list.append(upload_entry(manifest_path, "manifest.json", VOICE_PREFIX + "manifest.json",
                                    manifest_bytes, "manifest", "application/json"))
    upload_list.append(upload_entry(plan_path, "flare-plans.json", f"pack/r2-v1/plans/{PLAN_VERSION}/flare-plans.json",
                                    raw, "plan", "application/json"))
    write_pack(plan_path, raw)
    write_pack(out / "upload-plan-r2.json", json_bytes(upload_list))
    write_pack(out / "warmup-timing-r2.json", json_bytes(timing))
    print(json.dumps({"plan_bytes": len(raw), "plan_sha256": sha256(raw), "manifest": voice_meta,
                      "actions": len(actions), "referenced_voice_keys": len(used_voice),
                      "voice_lines": len(voice), "new_audio": len(upload_list) - 2,
                      "upload_objects": len(upload_list), "plan_seconds": timing["planSeconds"],
                      "estimated_minutes": timing["estimatedMinutes"]}))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
