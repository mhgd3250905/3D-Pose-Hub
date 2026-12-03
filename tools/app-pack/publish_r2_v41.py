#!/usr/bin/env python3
"""Apply the checked r2-v41 plan and the three scoped channel updates."""

import argparse
from datetime import datetime, timedelta, timezone
import importlib.util
import json
from pathlib import Path
import re
import sys
from urllib.request import Request, urlopen

from build_r2_v41 import PACK, PREV, SPECS, load, receipt, require, write
from catalog_pointer import validate_catalog_pointer

PUBLIC = "https://media.uuugk.win/"
CHANNELS = ("dev", "beta", "stable")
CATALOGS = ("catalog.json", "catalog/catalog.json", "report.json", "media-receipts.json")
SUFFIX = {"video": "rgb-alpha.mp4", "cover": "cover.alpha.webp", "thumbnail": "thumbnail.alpha.webp"}
BASE_POINTER = {
    "dev": "313b0a1e66b9f2a3c956dd5c16142e27fadbdae43af3ff94abedd104937e702b",
    "beta": "cbb7b9e718c25050d5ac2a2b224c451afe426c987c03459dcaea4bbfb2ebbdfa",
    "stable": "cbb7b9e718c25050d5ac2a2b224c451afe426c987c03459dcaea4bbfb2ebbdfa",
}
SAMPLES = ("h-feet-elevated-pike-pushup", "h-doorway-bar-negative-pull-up",
           "t-wall-handstand-straddle-lower", "t-lsit-tuck-planche-switch")


def public_get(key):
    request = Request(PUBLIC + key, headers={
        "User-Agent": "curl/8.5.0", "Cache-Control": "no-cache", "Accept-Encoding": "identity",
    })
    with urlopen(request, timeout=45) as response:
        return response.read(), response.headers


def read_plan(root):
    rows = load(root / "plan.json")
    catalog = load(root / "catalog.json")
    report = load(root / "report.json")
    ids = set(report["newActions"])
    require(catalog["pack"] == PACK and len(ids) == 28, "Wrong append set")
    require(len(rows) == len({item["objectKey"] for item in rows}) == 88, "Wrong plan count")
    for index, item in enumerate(rows):
        relative = item["path"]
        path = (root / relative).resolve(strict=True)
        require(path.is_relative_to(root), f"Out-of-scope file {relative}")
        require(all(item[k] == v for k, v in receipt(path).items()), f"Plan SHA mismatch {relative}")
        if index < 84:
            aid, kind = item["id"], item["kind"]
            require(aid in ids and bool(re.fullmatch(r"[a-z0-9-]+", aid)), f"Out-of-scope ID {aid}")
            expected = f"media/{aid}/{PACK}/{aid}.{SUFFIX[kind]}"
            require(relative == expected and item["objectKey"] == f"pack/r2-v1/{expected}"
                    and item["contentType"] == SPECS[kind][2], f"Out-of-scope media key {relative}")
        else:
            expected = CATALOGS[index - 84]
            require(relative == expected and item["objectKey"] == f"pack/{PACK}/{expected}"
                    and item["contentType"] == "application/json", f"Out-of-scope catalog key {relative}")
    return rows


def known_transport(path):
    sys.dont_write_bytecode = True
    spec = importlib.util.spec_from_file_location("posehub_known_r2_client", path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    require(module.BUCKET == "posehub-media", "Unexpected target R2 bucket")
    return module


def upload(root, rows, transport):
    allowed = {item["objectKey"]: item for item in rows}

    class ExactR2(transport.R2):
        def request(self, method, key, data=None, headers=None, retry_missing=False):
            require(key in allowed and method in {"HEAD", "GET", "PUT"}, f"Out-of-scope R2 request {method} {key}")
            item = allowed[key]
            if method == "PUT":
                require(headers == {"Content-Type": item["contentType"], "If-None-Match": "*"},
                        f"Missing append-only gate: {key}")
                transport.verify(data, item)
            return super().request(method, key, data, headers, retry_missing)

    transport.R2 = ExactR2
    transport.WORK = root
    transport.upload_plan([{**item, "source": str(root / item["path"])} for item in rows])


def verify_public(root, rows):
    report = []
    for item in rows:
        if item["kind"] != "catalog" and item["id"] not in SAMPLES:
            continue
        content, headers = public_get(item["objectKey"])
        expected = root / item["path"]
        require(content == expected.read_bytes(), f"Anonymous object differs {item['objectKey']}")
        require(headers.get_content_type() == item["contentType"], f"Public type mismatch {item['objectKey']}")
        report.append({k: item[k] for k in ("objectKey", "bytes", "sha256")})
    write(root / "verify-public.json", report)
    print(f"Verified {len(report)} anonymous objects", flush=True)


def change_channel(root, api, channel, rollback):
    key = f"pack/channels/{channel}.json"
    control = root / "channels"
    control.mkdir(exist_ok=True)
    before = control / f"{channel}.before.json"
    after = control / f"{channel}.after.json"
    status, current, headers = api.request("GET", key)
    if status != 200:
        api.fail("GET", key, status, current)
    etag = headers.get("ETag")
    require(bool(etag), f"Missing authenticated channel ETag {channel}")
    if rollback:
        previous = before.read_bytes()
        require(receipt(before)["sha256"] == BASE_POINTER[channel], f"Rollback backup changed {channel}")
        if current == previous:
            published, _ = public_get(key)
            require(published == previous, f"Rollback readback differs {channel}")
            return
        require(current == after.read_bytes(), f"Unexpected newer channel content {channel}")
        candidate = previous
    else:
        checked = load(root / "verify-public.json")
        require(len(checked) == 16, "Anonymous check required before channel changes")
        catalog = receipt(root / "catalog.json")
        for prior in CHANNELS[:CHANNELS.index(channel)]:
            smoke = load(control / f"{prior}.smoke.json")
            require(
                smoke["channel"] == prior and smoke["pack"] == PACK
                and smoke["outcome"] == "updated" and smoke["catalogSha256"] == catalog["sha256"]
                and smoke["checkedMedia"] == 12 and smoke["decodedVideos"] == 4,
                f"Previous channel {prior} has no matching pass receipt",
            )
        if not before.exists():
            with before.open("xb") as file:
                file.write(current)
        require(current == before.read_bytes() and receipt(before)["sha256"] == BASE_POINTER[channel],
                f"Online {channel} baseline changed")
        pointer = json.loads(current)
        require(pointer["pack"] == PREV, f"Unexpected prior pack {channel}")
        pointer.update(pack=PACK, catalog=f"{PUBLIC}pack/{PACK}/catalog.json",
                       catalog_sha256=catalog["sha256"], catalog_bytes=catalog["bytes"],
                       published_at=datetime.now(timezone(timedelta(hours=8))).isoformat(timespec="seconds"))
        validate_catalog_pointer(pointer)
        if not after.exists():
            write(after, pointer)
        candidate = after.read_bytes()
        require(json.loads(candidate) == pointer or (
            json.loads(candidate) | {"published_at": pointer["published_at"]}) == pointer,
            f"Candidate pointer changed {channel}")
    status, result, _ = api.request("PUT", key, candidate, {"Content-Type": "application/json", "If-Match": etag})
    if status not in (200, 201) or json.loads(result).get("success") is not True:
        api.fail("PUT", key, status, result)
    published, _ = public_get(key)
    require(published == candidate, f"Anonymous channel readback differs {channel}")
    print(json.dumps({"channel": channel, "pack": json.loads(candidate)["pack"],
                      **receipt(before if rollback else after), "rollback": rollback}), flush=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("command", choices=("check", "upload", "readback", "apply", "rollback"))
    parser.add_argument("--package", required=True, type=Path)
    parser.add_argument("--transport", type=Path)
    parser.add_argument("--channel", choices=CHANNELS)
    args = parser.parse_args()
    root = args.package.resolve(strict=True)
    rows = read_plan(root)
    if args.command == "check":
        print(json.dumps({"objects": len(rows), "bytes": sum(r["bytes"] for r in rows),
                          "catalog": receipt(root / "catalog.json"), "plan": receipt(root / "plan.json")}))
    elif args.command == "readback":
        verify_public(root, rows)
    else:
        require(args.transport, "Existing project R2 transport is required")
        transport = known_transport(args.transport)
        if args.command == "upload":
            upload(root, rows, transport)
        else:
            require(args.channel, "Channel is required")
            change_channel(root, transport.R2(), args.channel, args.command == "rollback")


if __name__ == "__main__":
    main()
