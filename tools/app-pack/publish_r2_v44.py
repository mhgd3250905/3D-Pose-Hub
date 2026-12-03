#!/usr/bin/env python3
"""Append the validated r2-v44 objects and switch only the three scoped channels."""

from __future__ import annotations

import argparse
from concurrent.futures import ThreadPoolExecutor
import json
from pathlib import Path

from build_r2_v44 import BASE, CHANNELS, PACK, PREVIOUS, candidate, prepare, timestamp
from build_r2_v43 import bytes_receipt, dump, load, require, write_identical
from publish_r2_v41 import known_transport, public_get
from publish_r2_v43 import upload, verify_public


def verified_plan(root):
    report = load(root / "report.json")
    stamp = load(root / "channels/dev.candidate.json")["published_at"]
    expected, plan, payloads = prepare(root, report["sourceCommit"], stamp)
    require(expected == report and load(root / "plan.json") == plan, "Release plan differs from its inputs")
    for path, content in payloads.items():
        require((root / path).read_bytes() == content, f"Unexpected bytes in {path}")
    for channel in CHANNELS:
        require((root / "channels" / f"{channel}.candidate.json").read_bytes()
                == dump(candidate(channel, report["catalog"], stamp)), f"Changed preview pointer for {channel}")
    return report, plan


def check_smoke(root, name, report, sdk, mode, channel):
    result = load(root / "channels" / f"{name}.smoke.json")
    for key, expected in {
        "sdk": sdk, "mode": mode, "channel": channel, "pack": PACK, "outcome": "updated",
        "catalogSha256": report["catalog"]["sha256"], "parsedActions": 340, "checkedName": True,
    }.items():
        require(result[key] == expected, f"Unverified SDK smoke {name}: {key}")


def check_local_smokes(root, report):
    for sdk in ("0.8.0", "1.0.3"):
        check_smoke(root, f"local.sdk-{sdk}", report, sdk, "local", "local")


def check_readbacks(root, rows):
    expected = {r["objectKey"]: (r["bytes"], r["sha256"]) for r in rows}
    for name, key in (("upload-receipts.json", "key"), ("verify-public.json", "objectKey")):
        checked = load(root / name)
        require(len(checked) == len(rows) and {r[key]: (r["bytes"], r["sha256"]) for r in checked} == expected,
                f"Incomplete object readback: {name}")


def fetch_pointer(client, channel):
    key = f"pack/channels/{channel}.json"
    status, data, headers = client.request("GET", key)
    if status != 200:
        client.fail("GET", key, status, data)
    etag = headers.get("ETag")
    require(bool(etag), f"Missing authenticated ETag for {channel}")
    return key, data, etag


def change_pointer(client, channel, key, data, etag):
    status, body, _ = client.request("PUT", key, data, {"Content-Type": "application/json", "If-Match": etag})
    if status not in {200, 201} or json.loads(body).get("success") is not True:
        client.fail("PUT", key, status, body)
    readback_pointer(client, channel, data)


def readback_pointer(client, channel, expected):
    key, current, _ = fetch_pointer(client, channel)
    require(current == expected and public_get(key)[0] == expected, f"Authenticated or public pointer differs: {channel}")


def apply(root, report, rows, client, channel):
    check_local_smokes(root, report)
    check_readbacks(root, rows)
    for earlier in CHANNELS[:CHANNELS.index(channel)]:
        check_smoke(root, f"{earlier}.online", report, "1.0.3", "online", earlier)
    check_smoke(root, f"{channel}.candidate", report, "1.0.3", "candidate", channel)

    controls = root / "channels"
    before = controls / f"{channel}.before.json"
    after = controls / f"{channel}.after.json"
    baseline = (BASE / "channels" / f"{channel}.after.json").read_bytes()
    key, current, etag = fetch_pointer(client, channel)
    if after.is_file() and current == after.read_bytes():
        require(before.read_bytes() == baseline, f"Wrong saved baseline: {channel}")
        readback_pointer(client, channel, current)
        published = current
    else:
        require(current == baseline and public_get(key)[0] == baseline, f"Live baseline changed: {channel}")
        write_identical(before, baseline)
        if after.is_file():
            published = after.read_bytes()
            require(published == dump(candidate(channel, report["catalog"], json.loads(published)["published_at"])),
                    f"Wrong prior attempt pointer: {channel}")
        else:
            published = dump(candidate(channel, report["catalog"], timestamp()))
            write_identical(after, published)
        change_pointer(client, channel, key, published, etag)
    print(json.dumps({"channel": channel, "pack": PACK, "publishedAt": json.loads(published)["published_at"],
                      **bytes_receipt(published)}))


def rollback(root, report, client, channel):
    controls = root / "channels"
    before, after = (controls / f"{channel}.{label}.json" for label in ("before", "after"))
    baseline = (BASE / "channels" / f"{channel}.after.json").read_bytes()
    key, current, etag = fetch_pointer(client, channel)
    if current == baseline:
        readback_pointer(client, channel, baseline)
    else:
        require(before.read_bytes() == baseline, f"Wrong saved baseline: {channel}")
        proposed = after.read_bytes()
        require(proposed == dump(candidate(channel, report["catalog"], json.loads(proposed)["published_at"])),
                f"Unexpected saved candidate: {channel}")
        require(current == proposed, f"Pointer changed independently: {channel}")
        change_pointer(client, channel, key, baseline, etag)
    print(json.dumps({"channel": channel, "pack": PREVIOUS, "rolledBack": True, **bytes_receipt(baseline)}))


def check_channels(root, report, transport, final):
    def inspect(channel):
        if final:
            check_smoke(root, f"{channel}.online", report, "1.0.3", "online", channel)
            pointer = root / "channels" / f"{channel}.after.json"
        else:
            pointer = BASE / "channels" / f"{channel}.after.json"
        data = pointer.read_bytes()
        readback_pointer(transport.R2(), channel, data)
        contents = json.loads(data)
        return {"channel": channel, "pack": contents["pack"], "publishedAt": contents["published_at"],
                **bytes_receipt(data)}

    with ThreadPoolExecutor(max_workers=3) as executor:
        results = list(executor.map(inspect, CHANNELS))
    print(json.dumps(results))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("command", choices=("check", "baseline", "upload", "readback", "apply", "rollback", "final"))
    parser.add_argument("--package", type=Path, required=True)
    parser.add_argument("--transport", type=Path)
    parser.add_argument("--channel", choices=CHANNELS)
    args = parser.parse_args()
    root = args.package.resolve(strict=True)
    report, rows = verified_plan(root)
    if args.command == "check":
        print(json.dumps({"objects": len(rows), "bytes": sum(r["bytes"] for r in rows), "catalog": report["catalog"]}))
    elif args.command == "readback":
        verify_public(root, rows)
    else:
        require(args.transport, "Project R2 transport is required")
        if args.command == "upload":
            check_local_smokes(root, report)
            upload(root, rows, args.transport)
        else:
            transport = known_transport(args.transport)
            if args.command in {"baseline", "final"}:
                check_channels(root, report, transport, args.command == "final")
            else:
                require(args.channel, "Channel is required")
                client = transport.R2()
                if args.command == "apply":
                    apply(root, report, rows, client, args.channel)
                else:
                    rollback(root, report, client, args.channel)


if __name__ == "__main__":
    main()
