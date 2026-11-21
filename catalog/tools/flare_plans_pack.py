"""Build or verify the local Flare warm-up and cooldown plan pack.

Pass the committed Flare export with --source. The default writes
out/flare-plans.json. --check-only validates inputs without writing, and
--verify checks that the existing output matches a fresh build.
"""

from __future__ import annotations

import argparse
from concurrent.futures import ThreadPoolExecutor
import hashlib
from http.client import IncompleteRead
import json
import os
from pathlib import Path
import re
import sys
from tempfile import NamedTemporaryFile
import time
from urllib.error import HTTPError, URLError
from urllib.parse import quote
from urllib.request import Request, urlopen


BASE_URL = "https://media.uuugk.win/"
CATALOG_PACK = "r2-v22"
CATALOG_URL = f"{BASE_URL}pack/{CATALOG_PACK}/catalog.json"
CATALOG_SHA256 = "bcb139236691df601c63b91cf317242fb124f346c3427d30bec71e18715bf647"
CATALOG_BYTES = 5_928_849
VOICE_VERSION = "flare-plan-voice-r1"
VOICE_PREFIX = f"pack/r2-v1/plan-voice/{VOICE_VERSION}/"
VOICE_URL = f"{BASE_URL}{VOICE_PREFIX}manifest.json"
VOICE_SHA256 = "6c5d81a9b80e9565729ee003825b72b6a8c04ce44c57a6b9af5b3468b043c3f4"
OUTPUT = Path(__file__).resolve().parents[2] / "out" / "flare-plans.json"
MEDIA_FIELDS = ("drill", "bodyweight", "home", "secondaryStretchDrill")


def sha256(raw):
    return hashlib.sha256(raw).hexdigest()


def require(condition, message):
    if not condition:
        raise ValueError(message)


def is_text(value):
    return isinstance(value, str) and bool(value.strip())


def is_int(value, minimum):
    return type(value) is int and value >= minimum


def validate_amount(data, label):
    reps, seconds = data.get("reps"), data.get("seconds")
    require((reps is None) != (seconds is None), f"{label}: expected exactly one of reps or seconds")
    require(is_int(reps if reps is not None else seconds, 1), f"{label}: invalid reps or seconds")


def validate_dose(data, label):
    require(isinstance(data, dict), f"{label}: expected a dose object")
    require(is_int(data.get("sets"), 1), f"{label}: missing or invalid sets")
    require(is_int(data.get("restSeconds"), 0), f"{label}: missing or invalid restSeconds")
    validate_amount(data, label)
    require(type(data.get("perSide", False)) is bool, f"{label}: invalid perSide")
    for field, amount in (("holdSeconds", "reps"), ("pnfSeconds", "seconds")):
        if (value := data.get(field)) is not None:
            require(is_int(value, 1) and data.get(amount) is not None, f"{label}: invalid {field}")

    segments = data.get("workSegments", [])
    require(isinstance(segments, list), f"{label}: workSegments must be an array")
    if not segments:
        return
    require(data.get("seconds") is not None and not data.get("perSide")
            and data.get("movement") is None, f"{label}: invalid segmented dose")
    segment_ids = set()
    for segment in segments:
        require(isinstance(segment, dict), f"{label}: invalid work segment")
        segment_id = segment.get("id")
        require(is_text(segment_id) and is_text(segment.get("label")), f"{label}: incomplete work segment")
        require(segment_id not in segment_ids, f"{label}: duplicate work segment {segment_id}")
        segment_ids.add(segment_id)
        validate_amount(segment, f"{label}/{segment_id}")
    if all(segment.get("seconds") is not None for segment in segments):
        require(sum(segment["seconds"] for segment in segments) == data["seconds"],
                f"{label}: work segment seconds do not match the dose")


def catalog_ids(catalog):
    require(isinstance(catalog, dict) and catalog.get("pack") == CATALOG_PACK,
            f"Expected the {CATALOG_PACK} catalog")
    actions = catalog.get("actions")
    require(isinstance(actions, list) and actions, "Catalog is missing actions")
    result = set()
    for action in actions:
        require(isinstance(action, dict) and is_text(action.get("id")), "Invalid catalog action ID")
        action_id = action["id"]
        require(action_id not in result, f"Duplicate catalog action {action_id}")
        result.add(action_id)
    return result


def voice_lines(raw):
    require(sha256(raw) == VOICE_SHA256, "Voice manifest SHA-256 mismatch")
    manifest = json.loads(raw)
    require(isinstance(manifest, dict) and manifest.get("format") == "pose-hub-plan-voice@1"
            and manifest.get("app") == "flare" and manifest.get("version") == VOICE_VERSION
            and manifest.get("objectPrefix") == VOICE_PREFIX, "Unexpected voice manifest identity")
    lines = manifest.get("lines")
    require(isinstance(lines, list) and lines and manifest.get("count") == len(lines),
            "Voice manifest is missing lines or has the wrong count")
    indexed = {}
    for line in lines:
        require(isinstance(line, dict), "Invalid voice manifest line")
        file = line.get("file")
        require(isinstance(file, str) and file.endswith(".m4a")
                and all(re.fullmatch(r"[\w.-]+", part, re.ASCII) and part not in (".", "..")
                        for part in file.split("/")), f"Invalid voice filename {file!r}")
        key = file.rsplit("/", 1)[-1][:-4]
        require(key and key not in indexed, f"Duplicate or empty voice key {key!r}")
        digest = line.get("sha256")
        require(line.get("objectKey") == VOICE_PREFIX + file and is_int(line.get("bytes"), 1)
                and isinstance(digest, str) and re.fullmatch(r"[0-9a-f]{64}", digest),
                f"{key}: incomplete voice object metadata")
        indexed[key] = line
    return indexed


def validate_plans(source, actions, available_voice):
    plans = source.get("plans") if isinstance(source, dict) else None
    require(isinstance(plans, list) and plans, "Source is missing plans")
    seen, used_actions, used_voice = set(), set(), set()
    for plan in plans:
        require(isinstance(plan, dict), "Invalid plan")
        plan_id, kind = plan.get("id"), plan.get("kind")
        require(is_text(plan_id) and plan_id not in seen, f"Duplicate or invalid plan ID {plan_id!r}")
        seen.add(plan_id)
        require(kind in ("warmup", "cooldown"), f"{plan_id}: expected warmup or cooldown")
        require(is_int(plan.get("estimatedMinutes"), 1), f"{plan_id}: missing or invalid estimatedMinutes")
        tier = plan.get("tier")
        require(tier is None or (kind == "cooldown" and is_int(tier, 1) and tier <= 3),
                f"{plan_id}: invalid tier")
        items, strengthening = plan.get("items"), plan.get("strengtheningItems", [])
        require(isinstance(items, list) and items, f"{plan_id}: missing items")
        require(isinstance(strengthening, list), f"{plan_id}: invalid strengtheningItems")
        rounds = plan.get("strengtheningRounds", 0)
        rest = plan.get("strengtheningRestSeconds", 0)
        round_rest = plan.get("strengtheningRoundRestSeconds", 0)
        require(all(is_int(value, 0) for value in (rounds, rest, round_rest)),
                f"{plan_id}: invalid strengthening round or rest fields")
        require((kind == "cooldown" and rounds >= 2) if strengthening else rounds == rest == round_rest == 0,
                f"{plan_id}: strengthening items and rounds disagree")
        # Flare numbers default voice keys in playback order, strengthening first.
        for index, item in enumerate([*strengthening, *items], 1):
            label = f"{plan_id} item {index}"
            validate_dose(item, label)
            for field in MEDIA_FIELDS:
                action = item.get(field)
                if field != "drill" and action is None:
                    continue
                require(is_text(action) and action in actions, f"{label}.{field}: {action!r} missing from {CATALOG_PACK}")
                used_actions.add(action)
            # trainingDrill is the SDK session identity. The media IDs above are
            # the values Flare looks up in the catalog.
            for field in ("trainingDrill", "voiceCue", "voiceKey", "safetyNote", "displayName", "displayNameEn"):
                value = item.get(field)
                require(value is None or is_text(value), f"{label}.{field}: expected text")
            for field in ("bodyweightDose", "homeDose"):
                if (value := item.get(field)) is not None:
                    validate_dose(value, f"{label}.{field}")
            key = item.get("voiceKey")
            if key is None and item.get("voiceCue") is not None:
                key = f"supplemental.{plan_id}.{index}"
            if key is not None:
                require(key in available_voice, f"{label}: voice key {key!r} is missing from the manifest")
                used_voice.add(key)
    return plans, used_actions, used_voice


def verify_voice_objects(lines, fetch):
    def verify(line):
        url = BASE_URL + quote(line["objectKey"], safe="/")
        try:
            data = fetch(url)
        except (OSError, IncompleteRead) as error:
            raise ValueError(f"{line['file']}: voice object cannot be fetched: {error}") from error
        require(len(data) == line["bytes"] and sha256(data) == line["sha256"],
                f"{line['file']}: voice object size or SHA-256 mismatch")

    with ThreadPoolExecutor(max_workers=6) as pool:
        for _ in pool.map(verify, lines.values()):
            pass


def build_pack(source, catalog, voice_manifest_bytes, fetch):
    actions = catalog_ids(catalog)
    lines = voice_lines(voice_manifest_bytes)
    plans, used_actions, used_voice = validate_plans(source, actions, lines)
    verify_voice_objects(lines, fetch)
    document = {
        "schema": 1,
        "app": "flare",
        "version": "flare-plans-r1",
        "min_catalog_pack": CATALOG_PACK,
        "voice_manifest": {"url": VOICE_URL, "bytes": len(voice_manifest_bytes), "sha256": VOICE_SHA256},
        "plans": plans,
    }
    raw = (json.dumps(document, indent=2, ensure_ascii=False, allow_nan=False) + "\n").encode("utf-8")
    return raw, {
        "plans": len(plans),
        "catalog_actions": len(actions),
        "referenced_action_ids": len(used_actions),
        "referenced_voice_keys": len(used_voice),
        "verified_voice_objects": len(lines),
        "voice_manifest_bytes": len(voice_manifest_bytes),
        "voice_manifest_sha256": VOICE_SHA256,
        "bytes": len(raw),
        "sha256": sha256(raw),
    }


def fetch_public(url, byte_range=None):
    # The media edge rejects the default urllib client identification on this route.
    headers = {"User-Agent": "curl/8.5.0", "Accept-Encoding": "identity"}
    if byte_range:
        first, last = byte_range
        headers["Range"] = f"bytes={first}-{last}"
    for attempt in range(3):
        try:
            with urlopen(Request(url, headers=headers), timeout=20) as response:
                if byte_range:
                    require(response.status == 206 and response.headers.get("Content-Range")
                            == f"bytes {first}-{last}/{CATALOG_BYTES}", "Invalid catalog range response")
                return response.read()
        except HTTPError as error:
            if (error.code != 429 and error.code < 500) or attempt == 2:
                raise
        except (URLError, TimeoutError, IncompleteRead, ConnectionError):
            if attempt == 2:
                raise
        time.sleep(2 ** attempt)


def load_catalog():
    try:
        raw = fetch_public(CATALOG_URL)
    except (URLError, TimeoutError, IncompleteRead, ConnectionError):
        step = 1024 * 1024
        raw = b"".join(fetch_public(CATALOG_URL, (start, min(start + step, CATALOG_BYTES) - 1))
                       for start in range(0, CATALOG_BYTES, step))
    require(len(raw) == CATALOG_BYTES and sha256(raw) == CATALOG_SHA256, "r2-v22 catalog bytes or SHA-256 mismatch")
    return json.loads(raw)


def write_pack(path, raw):
    path.parent.mkdir(parents=True, exist_ok=True)
    with NamedTemporaryFile(dir=path.parent, prefix=".flare-plans-", delete=False) as stream:
        temp = Path(stream.name)
        try:
            stream.write(raw)
        except OSError:
            stream.close()
            temp.unlink(missing_ok=True)
            raise
    try:
        # An exclusive link publishes the complete file without overwriting a
        # different result, including when another build finishes concurrently.
        os.link(temp, path)
    except FileExistsError:
        require(path.read_bytes() == raw, f"{path} already exists with different bytes")
    finally:
        temp.unlink(missing_ok=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source", type=Path, required=True, help="Committed flare-plans-source.json")
    modes = parser.add_mutually_exclusive_group()
    modes.add_argument("--check-only", action="store_true", help="Verify inputs without writing a pack")
    modes.add_argument("--verify", action="store_true", help="Check existing out/flare-plans.json")
    args = parser.parse_args()
    try:
        source = json.loads(args.source.read_bytes())
        raw, report = build_pack(source, load_catalog(), fetch_public(VOICE_URL), fetch_public)
        if args.verify:
            require(OUTPUT.read_bytes() == raw, f"{OUTPUT} differs from the validated build")
        elif not args.check_only:
            write_pack(OUTPUT, raw)
        print(json.dumps({"output": None if args.check_only else str(OUTPUT), **report}))
        return 0
    except (ValueError, OSError, IncompleteRead) as error:
        print(f"Unable to validate Flare plan pack: {error}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
