#!/usr/bin/env python3
"""Read-only checks for the fitness-1207 voice pack r2-v46 (never writes anything online).

  python verify_voice.py snapshot <work dir> --dev-expected <r2-v45 卡写的 dev 新指针文件> [--check-only]
        live pointers before the switch: dev = r2-v45 (bytes = the file r2-v45's publish wrote), beta / stable /
        af-plans/dev = the fixed r2-v44-era bytes (tools/pack-fitness-1207/live-before), af-plans beta/stable 404,
        pack/r2-v46 + r2-v47 404, pack/r2-v45/catalog.json = dev pointer's sha.  Saves <work>/channels-before.json and
        <work>/live-before/*.json once (a rerun only compares).
  python verify_voice.py local    <pack dir>   plan.json closure: every object local, bytes + SHA, scope, catalog refs
  python verify_voice.py absent   <pack dir>   every plan key on the public domain: 404 (or already identical)
  python verify_voice.py online   <pack dir>   every plan key public: 200, bytes + SHA + Content-Type (after upload)
  python verify_voice.py channels <pack dir> --before <work>/channels-before.json [--moved dev,beta]
Last line is JSON; exit 0 ok, 1 problem.  P46_ORIGIN=<dir> reads "online" objects from a directory (tests).
"""
from __future__ import annotations

import argparse
import json
from pathlib import Path
import re
import sys

sys.path.insert(0, str(Path(__file__).resolve().parent))
import common46 as C  # noqa: E402
from common46 import PACK, PREV, fetch, frc, load, rc  # noqa: E402

ID = re.compile(r"[a-z0-9]+(?:-[a-z0-9]+)*")


def out(ok, **kw):
    print(json.dumps({"ok": ok, **kw}, ensure_ascii=False))
    sys.exit(0 if ok else 1)


def plan_rows(pack):
    rows = load(pack / "plan.json")
    report = load(pack / "report.json")
    catalog = load(pack / "catalog.json")
    probs = []
    keys = [r["objectKey"] for r in rows]
    if len(keys) != len(set(keys)):
        probs.append("plan.json 有重复对象键")
    if len(rows) != C.CLIPS + len(C.CATALOG_FILES):
        probs.append(f"plan 条数 {len(rows)} ≠ {C.CLIPS}+{len(C.CATALOG_FILES)}")
    if [r["path"] for r in rows[-len(C.CATALOG_FILES):]] != list(C.CATALOG_FILES):
        probs.append("plan 末尾不是 4 个目录文件（catalog.json 最后）")
    new = set(report["newActions"])
    files = {}
    for a in catalog["actions"]:
        for f in (a.get("voice") or {}).get("files", []):
            if a["id"] in new:
                files[f["path"]] = f
    for r in rows:
        key, rel = r["objectKey"], r["path"]
        if r["kind"] == "catalog":
            if key != C.CATALOG_KEY_PREFIX + rel or r["contentType"] != "application/json":
                probs.append(f"目录对象范围不对 {key}")
            continue
        aid = r.get("id")
        want = C.voice_key(aid, r.get("language"), r.get("clipId"))
        if r["kind"] != "voice" or not ID.fullmatch(aid or "") or aid not in new or r.get("language") not in C.LANGS \
                or rel != want or key != C.MEDIA_PREFIX + want or r["contentType"] != "audio/mp4":
            probs.append(f"录音对象范围不对 {key}")
        f = files.get(rel)
        if not f or f["bytes"] != r["bytes"] or f["sha256"] != r["sha256"]:
            probs.append(f"目录里的描述与 plan 不同 {rel}")
    if len(files) != C.CLIPS:
        probs.append(f"目录里新动作录音 {len(files)} ≠ {C.CLIPS}")
    return rows, report, catalog, probs


def cmd_snapshot(work, dev_expected, check_only):
    work = Path(work)
    snap, probs = {}, []
    exp_dev = Path(dev_expected).read_bytes() if dev_expected else None
    if exp_dev is None:
        probs.append("缺 --dev-expected（r2-v45 卡写的 dev 新指针文件）")
    for ch in C.SNAP:
        st, body, _, err = fetch(C.CHANNEL_KEY.format(ch))
        if st != 200:
            probs.append(f"{ch} 读不到 {st or err}")
            continue
        snap[ch] = body
        if ch in C.FIXED_BEFORE and body != C.fixed_before(ch):
            probs.append(f"{ch} 与 r2-v44 时期原字节不同（线上已变：停下）")
    if "dev" in snap and exp_dev is not None and snap["dev"] != exp_dev:
        probs.append("dev 不是 r2-v45 发布写入的那份指针（线上已变或 r2-v45 未切 dev：停下）")
    for ch in C.MUST_404:
        st, _, _, err = fetch(C.CHANNEL_KEY.format(ch))
        if st != 404:
            probs.append(f"{ch} 应 404，实际 {st or err}")
    gap = {}
    for v in (PACK, f"r2-v{int(PACK.split('-v')[1]) + 1}"):
        st, _, _, err = fetch(f"pack/{v}/catalog.json")
        gap[v] = st or err
        if st != 404:
            probs.append(f"pack/{v}/catalog.json 应 404，实际 {st or err}")
    packs = {ch: json.loads(b)["pack"] for ch, b in snap.items()}
    for ch, want in C.EXPECT_BEFORE.items():
        if packs.get(ch) != want:
            probs.append(f"{ch} 切换前应是 {want}，实际 {packs.get(ch)}")
    prev = None
    if "dev" in snap:
        d = json.loads(snap["dev"])
        st, body, _, err = fetch(f"pack/{PREV}/catalog.json")
        prev = rc(body) if body else None
        if prev != {"bytes": d.get("catalog_bytes"), "sha256": d.get("catalog_sha256")}:
            probs.append(f"线上 {PREV} 目录与 dev 指针不同 {prev}")
    sp = work / "channels-before.json"
    saved = {"pointers": {ch: b.decode("utf-8") for ch, b in snap.items()},
             "sha256": {ch: rc(b)["sha256"] for ch, b in snap.items()}}
    if not probs:
        if sp.exists():
            if load(sp)["pointers"] != saved["pointers"]:
                probs.append(f"{sp} 已存在且与线上不同（不覆盖）")
            for ch, b in snap.items():
                f = work / "live-before" / C.LIVE_FILE[ch]
                if not f.is_file() or f.read_bytes() != b:
                    probs.append(f"{f} 与线上不同")
        elif not check_only:
            for ch, b in snap.items():
                C.write_identical(work / "live-before" / C.LIVE_FILE[ch], b)
            C.write_identical(sp, C.dump(saved))
    out(not probs, packs=packs, sha256={ch: v[:12] for ch, v in saved["sha256"].items()}, gap=gap, prevCatalog=prev,
        saved=sp.exists(), checkOnly=check_only, problems=probs)


def cmd_local(pack):
    rows, report, catalog, probs = plan_rows(pack)
    total = 0
    for r in rows:
        f = (pack / r["path"]).resolve()
        if not f.is_relative_to(pack) or not f.is_file():
            probs.append(f"缺本地文件 {r['path']}")
            continue
        got = frc(f)
        if got != {"bytes": r["bytes"], "sha256": r["sha256"]}:
            probs.append(f"本地文件与 plan 不同 {r['path']}")
        total += r["bytes"]
    if rc((pack / "catalog.json").read_bytes()) != report["catalog"]:
        probs.append("catalog.json 与 report 不同")
    sem = rc((pack / "catalog/catalog.json").read_bytes())
    if any(catalog["semanticCatalog"].get(k) != v for k, v in sem.items()):
        probs.append("semanticCatalog 描述与 catalog/catalog.json 不同")
    if rc((pack / "voice-receipts.json").read_bytes()) != {k: next(r for r in rows if r["path"] == "voice-receipts.json")[k] for k in ("bytes", "sha256")}:
        probs.append("voice-receipts.json 与 plan 不同")
    for ch in C.MOVE:
        p = json.loads((pack / "channels" / f"{ch}.candidate.json").read_bytes())
        if (p["pack"], p["catalog_sha256"], p["catalog_bytes"]) != (PACK, report["catalog"]["sha256"], report["catalog"]["bytes"]):
            probs.append(f"{ch}.candidate.json 不指向本目录")
    for ch in ("stable",):
        if (pack / "channels" / f"{ch}.candidate.json").exists():
            probs.append("不应生成 stable 指针")
    out(not probs, checked=len(rows), bytes=total, actions=len(catalog["actions"]), problems=probs[:30])


def cmd_absent(pack):
    rows, _, _, probs = plan_rows(pack)
    absent = same = 0
    for r in rows:
        st, body, _, err = fetch(r["objectKey"])
        if st == 404:
            absent += 1
        elif st == 200 and rc(body) == {"bytes": r["bytes"], "sha256": r["sha256"]}:
            same += 1
        else:
            probs.append(f"{r['objectKey']} 已存在且不同 / 读不到：{st or err}")
    out(not probs, checked=len(rows), absent=absent, alreadyIdentical=same, problems=probs[:30])


def cmd_online(pack):
    rows, _, _, probs = plan_rows(pack)
    good = 0
    for r in rows:
        st, body, ct, err = fetch(r["objectKey"])
        if st != 200 or rc(body) != {"bytes": r["bytes"], "sha256": r["sha256"]} or ct != r["contentType"]:
            probs.append(f"{r['objectKey']} {st or err} {ct}")
        else:
            good += 1
    out(not probs, checked=len(rows), passed=good, failed=len(rows) - good, problems=probs[:30])


def is_new_pointer(body, before, report):
    """A moved channel holds r2-v46 when it equals its before bytes with only the 5 pointer keys changed to this pack."""
    try:
        a, b = json.loads(before), json.loads(body)
    except ValueError:
        return False
    return (list(a) == list(b) and all(a[k] == b[k] for k in a if k not in C.POINTER_KEYS)
            and b.get("pack") == PACK and b.get("catalog") == f"{C.PUBLIC}pack/{PACK}/catalog.json"
            and b.get("catalog_sha256") == report["catalog"]["sha256"] and b.get("catalog_bytes") == report["catalog"]["bytes"])


def cmd_channels(pack, before, moved):
    snap = load(before)["pointers"]
    report = load(pack / "report.json")
    probs, res = [], {}
    for ch in C.SNAP:
        st, body, _, err = fetch(C.CHANNEL_KEY.format(ch))
        if st != 200:
            probs.append(f"{ch} 读不到 {st or err}")
            continue
        if ch in moved:
            state = "new" if is_new_pointer(body, snap[ch].encode(), report) else "before" if body.decode() == snap[ch] else "other"
            if state != "new":
                probs.append(f"{ch} 应为新指针，实际 {state}")
        else:
            state = "before" if body.decode() == snap[ch] else "other"
            if state != "before":
                probs.append(f"{ch} 被改动了（应保持切换前原字节）")
        res[ch] = {"state": state, **rc(body), "pack": json.loads(body)["pack"]}
    for ch in C.MUST_404:
        st, _, _, err = fetch(C.CHANNEL_KEY.format(ch))
        res[ch] = st or err
        if st != 404:
            probs.append(f"{ch} 应 404")
    out(not probs, checked=len(res), channels=res, problems=probs)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("command", choices=("snapshot", "local", "absent", "online", "channels"))
    ap.add_argument("target")
    ap.add_argument("--check-only", action="store_true")
    ap.add_argument("--before")
    ap.add_argument("--moved", default="")
    ap.add_argument("--dev-expected")
    a = ap.parse_args()
    try:
        if a.command == "snapshot":
            cmd_snapshot(a.target, a.dev_expected, a.check_only)
        pack = Path(a.target).resolve(strict=True)
        if a.command == "local":
            cmd_local(pack)
        elif a.command == "absent":
            cmd_absent(pack)
        elif a.command == "online":
            cmd_online(pack)
        else:
            moved = [c for c in a.moved.split(",") if c]
            if any(c not in C.MOVE for c in moved):
                out(False, problems=[f"--moved 只能是 {C.MOVE} 的子集"])
            cmd_channels(pack, a.before, moved)
    except (ValueError, OSError, KeyError) as e:
        out(False, problems=[f"{type(e).__name__}: {e}"])


if __name__ == "__main__":
    main()
