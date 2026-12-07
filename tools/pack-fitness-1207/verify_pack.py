#!/usr/bin/env python3
"""Read-only checks for the fitness-1207 pack r2-v45 (never writes anything online).

  python verify_pack.py snapshot <out.json> [--check-only]   live pointers + version gap; saves pointer bytes once
  python verify_pack.py local    <pack dir>                   plan.json closure: every object local, bytes + SHA, scope, catalog refs
  python verify_pack.py absent   <pack dir>                   every plan key on the public domain: 404 (or already identical)
  python verify_pack.py online   <pack dir>                   every plan key public: 200, bytes + SHA + Content-Type (after upload)
  python verify_pack.py channels <pack dir> --before <snapshot.json> [--moved dev,beta]
                                                              pointers vs snapshot: moved ones = their candidate, others unchanged
Last line is JSON; exit 0 ok, 1 problem.  P45_ORIGIN=<dir> reads "online" objects from a directory (tests).
"""
from __future__ import annotations

import argparse
import json
from pathlib import Path
import re
import sys

sys.path.insert(0, str(Path(__file__).resolve().parent))
import common as C  # noqa: E402
from common import PACK, PREV, fetch, frc, load, rc  # noqa: E402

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
    n_media = len(report["newActions"]) * len(C.KINDS)
    if len(rows) != n_media + len(C.CATALOG_FILES):
        probs.append(f"plan 条数 {len(rows)} ≠ {n_media}+{len(C.CATALOG_FILES)}")
    if [r["path"] for r in rows[-len(C.CATALOG_FILES):]] != list(C.CATALOG_FILES):
        probs.append("plan 末尾不是 4 个目录文件（catalog.json 最后）")
    files = {}
    for a in catalog["actions"][C.BASE_ACTIONS:]:
        for k, f in a["files"].items():
            files[f["path"]] = f
    for r in rows:
        key, rel = r["objectKey"], r["path"]
        if r["kind"] == "catalog":
            if key != C.CATALOG_KEY_PREFIX + rel or r["contentType"] != "application/json":
                probs.append(f"目录对象范围不对 {key}")
            continue
        aid = r["id"]
        want = f"media/{aid}/{PACK}/{aid}.{C.KINDS.get(r['kind'], '?')}"
        if not ID.fullmatch(aid or "") or aid not in report["newActions"] or rel != want or key != C.MEDIA_PREFIX + want \
                or r["contentType"] != C.CTYPE.get(r["kind"]):
            probs.append(f"媒体对象范围不对 {key}")
        f = files.get(rel)
        if not f or f["bytes"] != r["bytes"] or f["sha256"] != r["sha256"]:
            probs.append(f"目录里的描述与 plan 不同 {rel}")
    return rows, report, catalog, probs


def cmd_snapshot(path, check_only):
    snap, probs = {}, []
    for ch in (*C.ALL_CHANNELS, "af-plans/dev"):
        st, body, _, err = fetch(C.CHANNEL_KEY.format(ch))
        if st != 200:
            probs.append(f"{ch} 读不到 {st or err}")
            continue
        snap[ch] = body.decode("utf-8")
        if body != C.live_before(ch):
            probs.append(f"{ch} 与本分支 live-before 原字节不同（线上已变：停下）")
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
    st, body, _, err = fetch(f"pack/{PREV}/catalog.json")
    base = rc(body) if body else None
    if base != {"bytes": C.BASE_BYTES, "sha256": C.BASE_SHA}:
        probs.append(f"线上 {PREV} 目录与发布回执不同 {base}")
    packs = {ch: json.loads(b)["pack"] for ch, b in snap.items()}
    p = Path(path)
    if not probs:
        if p.exists():
            saved = load(p)
            if saved["pointers"] != snap:
                probs.append(f"{p} 已存在且与线上不同（不覆盖）")
        elif not check_only:
            p.parent.mkdir(parents=True, exist_ok=True)
            p.write_text(json.dumps({"pointers": snap, "sha256": {ch: rc(b.encode())["sha256"] for ch, b in snap.items()}},
                                    ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    out(not probs, packs=packs, gap=gap, prevCatalog=base, saved=p.exists(), checkOnly=check_only, problems=probs)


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
    """A moved channel holds r2-v45 when it equals its before bytes with only the 5 pointer keys changed to this pack."""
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
    for ch in (*C.ALL_CHANNELS, "af-plans/dev"):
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
    a = ap.parse_args()
    try:
        if a.command == "snapshot":
            cmd_snapshot(a.target, a.check_only)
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
