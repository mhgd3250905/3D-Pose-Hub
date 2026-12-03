#!/usr/bin/env python3
"""Apply the hash-checked r2-v42 voice-only plan and ordered channel changes."""

import argparse
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone
import json
from pathlib import Path
import re

from catalog_pointer import validate_catalog_pointer
from publish_r2_v41 import known_transport, public_get
from build_r2_v41 import load, receipt, require, write

PACK, PREV = "r2-v42", "r2-v41"
PUBLIC = "https://media.uuugk.win/"
CHANNELS = ("dev", "beta", "stable")
CATALOGS = {"catalog.json", "catalog/catalog.json", "report.json", "voice-receipts.json"}
BASE = Path(__file__).resolve().parents[2] / "release/app-pack-r2-v41"
TARGETS = 28
CLIPS = 364
WORKERS = 4
SAMPLES = ("h-anchored-nordic-eccentric-pause", "h-feet-elevated-pike-pushup",
           "t-lsit-tuck-planche-switch", "t-wall-handstand-straddle-lower")


def verify_plan(root):
    rows = load(root / "plan.json")
    report = load(root / "report.json")
    previous = load(BASE / "catalog.json")
    catalog = load(root / "catalog.json")
    ids = set(previous["mediaDistribution"]["pendingVoiceIds"])
    require(len(ids) == TARGETS and ids == set(report["voiceActions"]), "Wrong voice release scope")
    require(report["catalog"] == receipt(root / "catalog.json"), "Wrong catalog SHA")
    require(catalog["pack"] == PACK and catalog["mediaDistribution"]["pendingVoiceIds"] == [], "Wrong publish pack")
    require(len(rows) == len({r["objectKey"] for r in rows}) == CLIPS + len(CATALOGS), "Wrong object count")
    require({r["path"] for r in rows if r["kind"] == "catalog"} == CATALOGS, "Wrong catalog keys")
    closure = {
        (action["id"], obj["language"], obj["clipId"]): obj
        for action in catalog["actions"] if action["id"] in ids for obj in action["voice"]["files"]
    }
    require(len(closure) == CLIPS, "Catalog clip count differs")
    for row in rows:
        relative = row["path"]
        path = (root / relative).resolve(strict=True)
        require(path.is_relative_to(root) and all(row[k] == v for k, v in receipt(path).items()), f"Bad local object {path}")
        if row["kind"] == "voice":
            aid, lang, clip = (row[k] for k in ("id", "language", "clipId"))
            descriptor = closure.get((aid, lang, clip))
            require(aid in ids and lang in {"zh", "en"} and re.fullmatch(r"[a-zA-Z0-9.]+", clip) and descriptor,
                    f"Out-of-scope audio path {relative}")
            require(all(row[k] == descriptor[k] for k in ("path", "bytes", "sha256")), f"Catalog/file mismatch {relative}")
            expected = f"voice/{aid}/{PACK}/{lang}/{clip}.m4a"
            require(relative == expected and row["objectKey"] == f"pack/r2-v1/{expected}"
                    and row["contentType"] == "audio/mp4", f"Out-of-scope audio object {relative}")
        else:
            require(row["kind"] == "catalog" and relative in CATALOGS
                    and row["objectKey"] == f"pack/{PACK}/{relative}"
                    and row["contentType"] == "application/json", f"Out-of-scope catalog object {relative}")
    return rows


def upload_checked(root, rows, transport_path):
    """Upload disjoint voice objects concurrently, then the catalogs in order."""
    directory = root / "r2-upload"
    directory.mkdir(exist_ok=True)
    voices = [row for row in rows if row["kind"] == "voice"]
    catalogs = [row for row in rows if row["kind"] == "catalog"]
    catalogs.sort(key=lambda row: row["path"] == "catalog.json")
    slices = [(directory / f"voice-{n+1}", voices[n::WORKERS]) for n in range(WORKERS)]

    def run(part):
        logdir, items = part
        logdir.mkdir(exist_ok=True)
        transport = known_transport(transport_path)
        approved = {row["objectKey"]: row for row in items}

        class ExactR2(transport.R2):
            def request(self, method, key, data=None, headers=None, retry_missing=False):
                require(key in approved and method in {"HEAD", "GET", "PUT"}, f"Out-of-scope R2 request {method} {key}")
                row = approved[key]
                if method == "PUT":
                    require(headers == {"Content-Type": row["contentType"], "If-None-Match": "*"},
                            f"Append-only condition missing for {key}")
                    transport.verify(data, row)
                return super().request(method, key, data, headers, retry_missing)

        transport.R2, transport.WORK = ExactR2, logdir
        transport.upload_plan([{**row, "source": str(root / row["path"])} for row in items])

    with ThreadPoolExecutor(max_workers=WORKERS) as pool:
        list(pool.map(run, slices))
    run((directory / "catalog", catalogs))
    actual = {}
    expected = {item["objectKey"]: item for item in rows}
    for log in sorted(directory.glob("*/upload.log")):
        for line in log.read_text(encoding="utf-8").splitlines():
            result = json.loads(line)
            key = result["key"]
            require(all(result[k] == expected[key][k] for k in ("bytes", "sha256")), f"Bad upload receipt {key}")
            if key not in actual or result["operation"] == "uploaded":
                actual[key] = result
    require(actual.keys() == expected.keys(), "Not every R2 object has a verified upload receipt")
    write(root / "upload-receipts.json", [actual[row["objectKey"]] for row in rows])
    added = [v for v in actual.values() if v["operation"] == "uploaded"]
    print(json.dumps({"verified": len(actual), "uploaded": len(added),
                      "uploadBytes": sum(v["bytes"] for v in added)}), flush=True)


def readback(root, rows):
    wanted = [row for row in rows if row["kind"] == "catalog" or row["id"] in SAMPLES]

    def check(row):
        content, headers = public_get(row["objectKey"])
        require(content == (root / row["path"]).read_bytes(), f"Anonymous object bytes differ {row['objectKey']}")
        require(headers.get_content_type() == row["contentType"], f"Wrong public MIME type {row['objectKey']}")
        return {k: row[k] for k in ("objectKey", "bytes", "sha256")}

    with ThreadPoolExecutor(max_workers=WORKERS) as pool:
        results = list(pool.map(check, wanted))
    write(root / "verify-public.json", results)
    print(f"Verified {len(results)} anonymous objects", flush=True)


def change_channel(root, client, channel, rollback):
    key = f"pack/channels/{channel}.json"
    control = root / "channels"
    control.mkdir(exist_ok=True)
    before = control / f"{channel}.before.json"
    after = control / f"{channel}.after.json"
    current_base = (BASE / "channels" / f"{channel}.after.json").read_bytes()
    status, current, headers = client.request("GET", key)
    if status != 200:
        client.fail("GET", key, status, current)
    etag = headers.get("ETag")
    require(bool(etag), f"Missing authenticated ETag {channel}")
    if rollback:
        require(before.read_bytes() == current_base, f"Backup differs from prior {channel}")
        if current == current_base:
            published, _ = public_get(key)
            require(published == current_base, f"Rollback readback differs {channel}")
            print(f"{channel} already at {PREV}", flush=True)
            return
        require(current == after.read_bytes(), f"Channel changed since this task's switch: {channel}")
        candidate = current_base
    else:
        require(len(load(root / "upload-receipts.json")) == CLIPS + len(CATALOGS), "R2 upload verification is missing")
        public = load(root / "verify-public.json")
        require(len(public) >= 4 and any(row["objectKey"] == f"pack/{PACK}/catalog.json" for row in public),
                "Anonymous package checks are missing")
        catalog = receipt(root / "catalog.json")
        for prior in CHANNELS[:CHANNELS.index(channel)]:
            smoke = load(control / f"{prior}.smoke.json")
            require(smoke["channel"] == prior and smoke["pack"] == PACK and smoke["outcome"] == "updated"
                    and smoke["catalogSha256"] == catalog["sha256"] and smoke["checkedClips"] >= 24
                    and smoke["decodedClips"] >= 24, f"Previous channel has no verified smoke receipt: {prior}")
        require(current == current_base, f"Online {channel} baseline changed")
        if not before.exists():
            with before.open("xb") as stream:
                stream.write(current)
        require(before.read_bytes() == current_base, f"Backup differs from prior {channel}")
        pointer = json.loads(current_base)
        require(pointer["pack"] == PREV, f"Wrong prior channel pack: {channel}")
        pointer.update(pack=PACK, catalog=f"{PUBLIC}pack/{PACK}/catalog.json",
                       catalog_sha256=catalog["sha256"], catalog_bytes=catalog["bytes"],
                       published_at=datetime.now(timezone(timedelta(hours=8))).isoformat(timespec="seconds"))
        if after.exists():
            saved = load(after)
            pointer["published_at"] = saved["published_at"]
            require(saved == pointer, f"Saved candidate pointer differs {channel}")
        else:
            write(after, pointer)
        validate_catalog_pointer(pointer)
        candidate = after.read_bytes()
    status, result, _ = client.request("PUT", key, candidate, {"Content-Type": "application/json", "If-Match": etag})
    if status not in (200, 201) or json.loads(result).get("success") is not True:
        client.fail("PUT", key, status, result)
    checked, _ = public_get(key)
    require(checked == candidate, f"Anonymous channel readback differs: {channel}")
    pointer = json.loads(candidate)
    print(json.dumps({"channel": channel, "pack": pointer["pack"], "publishedAt": pointer["published_at"],
                      **receipt(before if rollback else after), "rollback": rollback}), flush=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("command", choices=("check", "upload", "readback", "apply", "rollback"))
    parser.add_argument("--package", required=True, type=Path)
    parser.add_argument("--transport", type=Path)
    parser.add_argument("--channel", choices=CHANNELS)
    args = parser.parse_args()
    root = args.package.resolve(strict=True)
    rows = verify_plan(root)
    if args.command == "check":
        print(json.dumps({"objects": len(rows), "bytes": sum(r["bytes"] for r in rows),
                          "catalog": receipt(root / "catalog.json"), "plan": receipt(root / "plan.json")}))
    elif args.command == "readback":
        readback(root, rows)
    else:
        require(args.transport, "Existing project R2 transport is required")
        if args.command == "upload":
            upload_checked(root, rows, args.transport)
        else:
            require(args.channel, "Channel is required")
            change_channel(root, known_transport(args.transport).R2(), args.channel, args.command == "rollback")


if __name__ == "__main__":
    main()
