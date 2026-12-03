#!/usr/bin/env python3
"""Verify the r2-v43 release plan, append immutable R2 objects, and move scoped channels."""
from __future__ import annotations

import argparse
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone
import json
from pathlib import Path
import re

from build_r2_v41 import load, receipt, require, write
from catalog_pointer import validate_catalog_pointer
from publish_r2_v41 import known_transport, public_get, PUBLIC, CHANNELS, SUFFIX, SPECS

PACK = "r2-v43"
PREVIOUS = "r2-v42"
BASE = Path(__file__).resolve().parents[2] / "release" / f"app-pack-{PREVIOUS}"
CATALOGS = {"catalog.json", "catalog/catalog.json", "report.json", "media-receipts.json", "voice-receipts.json"}
ROOT = Path(__file__).resolve().parents[2]
FAMILIES = ("full-body-gaps-r3", "full-body-gaps-r3-anti")
ID = re.compile(r"[a-z0-9-]+")
CLIP = re.compile(r"[a-zA-Z0-9._-]+")


def approved_ids():
    selected = set()
    for group in FAMILIES:
        folder = ROOT / "catalog" / "production" / group
        selected.update(path.stem for path in (folder / "recipes").glob("*.json"))
    require(len(selected) == 12, "Expected exactly 12 approved action recipes")
    return selected


def verify_plan(root):
    rows = load(root / "plan.json")
    catalog = load(root / "catalog.json")
    report = load(root / "report.json")
    before = load(BASE / "catalog.json")
    old = {action["id"]: action for action in before["actions"]}
    new = {action["id"]: action for action in catalog["actions"]}
    ids = approved_ids()
    require(catalog["pack"] == PACK and catalog["previousPack"] == PREVIOUS, "Wrong catalog version")
    require(report["catalog"] == receipt(root / "catalog.json"), "Catalog fingerprint mismatch")
    require(report["semanticCatalog"] == receipt(root / "catalog" / "catalog.json"), "Semantic catalog fingerprint mismatch")
    require(len(new) == len(catalog["actions"]) and set(new) == set(old) | ids, "Wrong release scope")
    require(all(new[aid] == old[aid] for aid in set(old) - ids), "Changed out-of-scope action")
    require(catalog["voiceCommon"] == before["voiceCommon"], "Shared voice changed")
    require(catalog["mediaDistribution"]["pendingVoiceIds"] == [], "Voice is still pending")
    media = {(aid, k): new[aid]["files"][k] for aid in ids for k in SPECS}
    voices = {(aid, file["language"], file["clipId"]): file for aid in ids for file in new[aid]["voice"]["files"]}
    require(len(voices) > 0 and all(new[aid]["voice"]["status"] == "ready" for aid in ids), "Missing approved voice clips")
    require(len(rows) == len({r["objectKey"] for r in rows}) == len(media) + len(voices) + len(CATALOGS), "Object count differs")
    seen_media, seen_voices, seen_catalogs = set(), set(), set()
    for row in rows:
        relative, kind = row["path"], row["kind"]
        path = (root / relative).resolve(strict=True)
        require(path.is_relative_to(root) and all(row[k] == v for k, v in receipt(path).items()), f"Local object differs: {relative}")
        if kind == "catalog":
            require(relative in CATALOGS and row["objectKey"] == f"pack/{PACK}/{relative}" and row["contentType"] == "application/json",
                    f"Out-of-scope catalog {relative}")
            seen_catalogs.add(relative)
            continue
        aid = row["id"]
        require(aid in ids and ID.fullmatch(aid), f"Unknown action {aid}")
        if kind in SPECS:
            identity = (aid, kind)
            seen_media.add(identity)
            published = media[identity]
            expected = f"media/{aid}/{PACK}/{aid}.{SUFFIX[kind]}"
            expected_mime = SPECS[kind][2]
        else:
            require(kind == "voice", f"Unknown media kind {kind}")
            lang, clip = row["language"], row["clipId"]
            require(lang in {"zh", "en"} and CLIP.fullmatch(clip), f"Unknown clip {relative}")
            identity = (aid, lang, clip)
            seen_voices.add(identity)
            published = voices[identity]
            expected = f"voice/{aid}/{PACK}/{lang}/{clip}.m4a"
            expected_mime = "audio/mp4"
        require(relative == expected and row["objectKey"] == f"pack/r2-v1/{expected}" and row["contentType"] == expected_mime,
                f"Out-of-scope object {relative}")
        require(all(published[k] == row[k] for k in ("path", "bytes", "sha256")), f"Catalog object differs: {relative}")
    require(seen_media == set(media) and seen_voices == set(voices) and seen_catalogs == CATALOGS, "Object closure differs")
    return rows


def upload(root, rows, transport_path):
    work = root / "r2-upload"
    work.mkdir(exist_ok=True)
    assets = [row for row in rows if row["kind"] != "catalog"]
    docs = sorted((row for row in rows if row["kind"] == "catalog"), key=lambda row: row["path"] == "catalog.json")

    def upload_slice(part):
        label, items = part
        logfile = work / label
        logfile.mkdir(exist_ok=True)
        transport = known_transport(transport_path)
        allowed = {row["objectKey"]: row for row in items}

        class ExactR2(transport.R2):
            def request(self, method, key, data=None, headers=None, retry_missing=False):
                require(key in allowed and method in {"HEAD", "GET", "PUT"}, f"Out-of-scope R2 request {method} {key}")
                if method == "PUT":
                    item = allowed[key]
                    require(headers == {"Content-Type": item["contentType"], "If-None-Match": "*"}, f"Missing append-only gate on {key}")
                    transport.verify(data, item)
                return super().request(method, key, data, headers, retry_missing)

        transport.R2, transport.WORK = ExactR2, logfile
        transport.upload_plan([{**row, "source": str(root / row["path"])} for row in items])

    with ThreadPoolExecutor(max_workers=4) as pool:
        list(pool.map(upload_slice, [(f"assets-{n+1}", assets[n::4]) for n in range(4)]))
    upload_slice(("catalog", docs))
    expected = {row["objectKey"]: row for row in rows}
    replies = {}
    for path in sorted(work.glob("*/upload.log")):
        for line in path.read_text(encoding="utf-8").splitlines():
            item = json.loads(line)
            key = item["key"]
            require(key in expected and all(item[k] == expected[key][k] for k in ("sha256", "bytes")),
                    f"Invalid R2 receipt {key}")
            if key not in replies or item["operation"] == "uploaded":
                replies[key] = item
    require(replies.keys() == expected.keys(), "Upload receipts incomplete")
    write(root / "upload-receipts.json", [replies[row["objectKey"]] for row in rows])
    added = [item for item in replies.values() if item["operation"] == "uploaded"]
    print(json.dumps({"verified": len(replies), "uploaded": len(added), "uploadBytes": sum(item["bytes"] for item in added)}))


def verify_public(root, rows):
    def lookup(row):
        body, headers = public_get(row["objectKey"])
        require(body == (root / row["path"]).read_bytes() and headers.get_content_type() == row["contentType"],
                f"Public object differs: {row['objectKey']}")
        return {k: row[k] for k in ("objectKey", "sha256", "bytes")}

    with ThreadPoolExecutor(max_workers=4) as pool:
        checked = list(pool.map(lookup, rows))
    write(root / "verify-public.json", checked)
    print(json.dumps({"publicObjects": len(checked), "publicBytes": sum(row["bytes"] for row in checked)}))


def transition(root, rows, client, channel, rollback):
    key = f"pack/channels/{channel}.json"
    controls = root / "channels"
    controls.mkdir(exist_ok=True)
    before, after = (controls / f"{channel}.{phase}.json" for phase in ("before", "after"))
    baseline = (BASE / "channels" / f"{channel}.after.json").read_bytes()
    status, current, headers = client.request("GET", key)
    if status != 200:
        client.fail("GET", key, status, current)
    etag = headers.get("ETag")
    require(bool(etag), f"Missing authenticated ETag for {channel}")
    if rollback:
        require(before.read_bytes() == baseline, f"Invalid backup for {channel}")
        if current == baseline:
            require(public_get(key)[0] == baseline, f"Wrong public rollback state for {channel}")
            print(json.dumps({"channel": channel, "pack": PREVIOUS, "rollback": True, "alreadyRestored": True}))
            return
        require(current == after.read_bytes(), f"Channel changed independently: {channel}")
        candidate = baseline
    else:
        expected = {row["objectKey"] for row in rows}
        require({row["key"] for row in load(root / "upload-receipts.json")} == expected, "Incomplete upload receipts")
        require({row["objectKey"] for row in load(root / "verify-public.json")} == expected, "Incomplete public readback")
        catalog = receipt(root / "catalog.json")
        for prior in ("local", *CHANNELS[:CHANNELS.index(channel)]):
            result = load(controls / f"{prior}.smoke.json")
            require(result["channel"] == prior and result["pack"] == PACK and result["outcome"] == "updated"
                    and result["catalogSha256"] == catalog["sha256"] and result["checkedClips"] >= 24
                    and result["decodedClips"] >= 24 and result["checkedMedia"] == 36 and result["decodedVideos"] >= 4,
                    f"Incomplete SDK smoke receipt: {prior}")
        require(current == baseline and public_get(key)[0] == baseline, f"Baseline changed for {channel}")
        if not before.exists():
            with before.open("xb") as stream:
                stream.write(current)
        require(before.read_bytes() == baseline, f"Backup differs for {channel}")
        pointer = json.loads(baseline)
        require(pointer["pack"] == PREVIOUS, f"Wrong previous pack {channel}")
        moment = datetime.now(timezone(timedelta(hours=8))).isoformat(timespec="seconds")
        pointer.update(pack=PACK, catalog=f"{PUBLIC}pack/{PACK}/catalog.json",
                       catalog_sha256=catalog["sha256"], catalog_bytes=catalog["bytes"], published_at=moment)
        validate_catalog_pointer(pointer)
        write(after, pointer)
        candidate = after.read_bytes()

    status, response, _ = client.request("PUT", key, candidate, {"Content-Type": "application/json", "If-Match": etag})
    if status not in {200, 201} or json.loads(response).get("success") is not True:
        client.fail("PUT", key, status, response)
    require(client.request("GET", key)[1] == candidate and public_get(key)[0] == candidate, f"Pointer readback differs: {channel}")
    pointer = json.loads(candidate)
    print(json.dumps({"channel": channel, "pack": pointer["pack"], "publishedAt": pointer["published_at"], "rollback": rollback,
                      **receipt(before if rollback else after)}))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("command", choices=("check", "upload", "readback", "apply", "rollback"))
    parser.add_argument("--package", type=Path, required=True)
    parser.add_argument("--transport", type=Path)
    parser.add_argument("--channel", choices=CHANNELS)
    args = parser.parse_args()
    root = args.package.resolve(strict=True)
    rows = verify_plan(root)
    if args.command == "check":
        print(json.dumps({"objects": len(rows), "bytes": sum(row["bytes"] for row in rows), "catalog": receipt(root / "catalog.json")}))
    elif args.command == "readback":
        verify_public(root, rows)
    else:
        require(args.transport, "Project R2 transport is required")
        if args.command == "upload":
            upload(root, rows, args.transport)
        else:
            require(args.channel, "Channel is required")
            transition(root, rows, known_transport(args.transport).R2(), args.channel, args.command == "rollback")


if __name__ == "__main__":
    main()
