#!/usr/bin/env python3
"""Sandbox self-test for `build_pack.py compose` (masters-only renders -> V5 package) and GBK package.json tolerance.

Uses test_pack.fixtures (all 248 as V5 packages), then turns some into the real 2026-12-07 render layout
(<run>/<id>/masters/<id>/layer-manifest.json + <id>.{light,dark}.rgb-alpha.mp4, no packages/<id>/):
  4 R1 ids (one of them also has a stale inventory copy), h-pistol-box-squat under R1/pistol-r3, the YAO id,
  1 inventory id whose inventory line names masters/<id>/layer-manifest.json,
and rewrites one inventory package.json label in GBK bytes (as Windows Python without encoding= writes it).
compose.py itself is replaced by a stub (P45_COMPOSE) that restores the stashed package; the stub fails once for one
id after writing a partial dir, to check the half-written retry.

python tools/pack-fitness-1207/test_compose.py   ->  last line "compose self-test N/N"
"""
from __future__ import annotations

import json
import os
from pathlib import Path
import shutil
import sys
import tempfile

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import test_pack as T  # noqa: E402

STUB = r'''
import argparse, os, shutil, sys
from pathlib import Path
ap = argparse.ArgumentParser(); ap.add_argument("--root"); ap.add_argument("--id"); a = ap.parse_args()
root = Path(a.root); out = root / "packages" / a.id
assert (root / "masters" / a.id / "layer-manifest.json").is_file(), "masters link missing"
if out.exists(): sys.exit("exists")
flag = Path(os.environ["P45_STUB_DIR"]) / ("failed-once-" + a.id)
if os.environ.get("P45_STUB_FAIL") == a.id and not flag.exists():
    out.mkdir(parents=True); (out / "partial.bin").write_bytes(b"x"); flag.write_text("1")
    print("encoding error (stub)", file=sys.stderr); sys.exit(3)
shutil.copytree(Path(os.environ["P45_STUB_DIR"]) / a.id / "packages" / a.id, out)
print('{"event": "done"}')
'''

PASS = []


def check(name, cond, detail=""):
    PASS.append(bool(cond))
    print(("PASS " if cond else "FAIL ") + name + ("" if cond else f"  {str(detail)[:600]}"))


def to_masters_only(run_root, aid, stash, at_run_root=False):
    """Move <run_root>/packages/<id> to the stash; leave masters (+ App-style light/dark videos) as the renderer does."""
    src = run_root / "packages" / aid
    dst = stash / aid / "packages" / aid
    dst.parent.mkdir(parents=True, exist_ok=True)
    shutil.move(str(src), str(dst))
    base = run_root if at_run_root else run_root / aid
    m = base / "masters" / aid
    m.mkdir(parents=True, exist_ok=True)
    (m / "layer-manifest.json").write_text('{"actionId": "%s"}' % aid)
    for t in ("light", "dark"):
        (base / f"{aid}.{t}.rgb-alpha.mp4").write_bytes(b"app-" + t.encode())
    return m / "layer-manifest.json"


def main():
    work = Path(tempfile.mkdtemp(prefix="p45c-"))
    B = "tools/pack-fitness-1207/build_pack.py"
    ids, fx = T.fixtures(work)
    r1, yao, inv = fx["r1"], fx["yao"], fx["inv"]
    stash = work / "stash"
    first, others = fx["first"], fx["others"]
    for aid in first[:4]:
        to_masters_only(r1, aid, stash)
    to_masters_only(r1 / "pistol-r3", "h-pistol-box-squat", stash)
    to_masters_only(yao, "h-prone-bench-head-lift", stash)
    # inventory id -> masters-only, line rewritten to point at the masters manifest
    inv_id = others[1]
    old_line = next(x for x in inv.read_text(encoding="utf-8").splitlines() if x.startswith(inv_id + "\t"))
    run_root = Path(old_line.split("\t")[2])
    while run_root.name != "packages":
        run_root = run_root.parent
    run_root = run_root.parent
    mf = to_masters_only(run_root, inv_id, stash, at_run_root=True)
    inv.write_text(inv.read_text(encoding="utf-8").replace(old_line, f"{inv_id}\tmasters\t{mf}"), encoding="utf-8")
    # GBK label in one inventory package.json
    gbk_id = others[0]
    gl = next(x for x in inv.read_text(encoding="utf-8").splitlines() if x.startswith(gbk_id + "\t"))
    gp = Path(gl.split("\t")[2])
    while gp.name != gbk_id:
        gp = gp.parent
    pj = json.loads((gp / "package.json").read_text(encoding="utf-8"))
    pj["skins"]["v5-toon"]["label"] = "V5 卡通"
    (gp / "package.json").write_bytes(json.dumps(pj, ensure_ascii=False, indent=2).encode("gbk"))

    roots = ["--r1", str(r1), "--r2", str(fx["r2"]), "--yao", str(yao), "--inventory", str(inv)]
    comp = work / "w" / "compose"
    stub = work / "stub_compose.py"
    stub.write_text(STUB, encoding="utf-8")
    env = {"P45_COMPOSE": str(stub), "P45_STUB_DIR": str(stash), "P45_STUB_FAIL": first[1]}

    code, js, p = T.run([B, "scan", *roots], env)
    miss = set(js.get("missingIds") or [])
    want = set(first[:4]) | {"h-pistol-box-squat", "h-prone-bench-head-lift", inv_id}
    check("scan before compose: exit 1, exactly the 7 masters-only ids missing (GBK one resolves)",
          code == 1 and miss == want and js.get("resolved") == 241, js)

    code, js, p = T.run([B, "compose", *roots, "--composed", str(comp), "--jobs", "2"], env)
    check("compose #1: exit 1, one stub failure (partial dir), 6 composed",
          code == 1 and js.get("failedIds") == [first[1]] and js.get("byStatus") == {"composed": 6, "failed": 1}, js)
    check("compose plan: R1 5 (4 + pistol) / YAO 1 / inventory 1",
          js.get("composeFrom") == {"R1": 5, "R2": 0, "YAO": 1, "inventory": 1} and js.get("noMasters") == 0, js)
    check("compose: stale inventory copy of an R1 id was not used (R1 masters win)",
          json.loads((comp / first[0] / "origin.json").read_text(encoding="utf-8"))["from"] == "R1")
    check("compose: render dirs untouched (no packages/ written under R1/<id>)",
          not (r1 / first[0] / "packages").exists() and not (r1 / "packages" / first[0]).exists())

    code, js, p = T.run([B, "compose", *roots, "--composed", str(comp), "--jobs", "2"], env)
    check("compose #2 (resume): exit 0, 6 kept + 1 composed, partial moved aside",
          code == 0 and js.get("byStatus") == {"kept": 6, "composed": 1}
          and (comp / first[1] / "packages" / f"{first[1]}.failed-1").is_dir(), js)

    code, js, p = T.run([B, "scan", *roots, "--composed", str(comp), "--report", str(work / "scan.json")], env)
    check("scan with --composed: exit 0, 248 resolved, byFrom R1 21 / R2 21 / YAO 1 / inventory 205",
          code == 0 and js.get("resolved") == 248
          and js.get("byFrom") == {"R1": 21, "R2": 21, "YAO": 1, "inventory": 205}, js)
    rep = json.loads((work / "scan.json").read_text(encoding="utf-8"))["sources"]
    check("scan: composed ids read from the compose dir",
          all(str(comp) in rep[a]["root"] or comp.as_posix() in rep[a]["root"] for a in want), {a: rep[a]["root"] for a in want})
    check("scan: GBK package.json resolved with full file set", rep.get(gbk_id, {}).get("fileCount") == 18, rep.get(gbk_id))

    code, js, p = T.run([B, "build", *roots, "--composed", str(comp), "--source-commit", T.C.SOURCE_COMMIT, "--check-only"], env)
    check("build --check-only with --composed: exit 0, 248 new", code == 0 and js.get("newActions") == 248, js)

    n = sum(PASS)
    print(f"compose self-test {n}/{len(PASS)}")
    if os.environ.get("P45_KEEP") != "1":
        shutil.rmtree(work, ignore_errors=True)
    sys.exit(0 if n == len(PASS) else 1)


if __name__ == "__main__":
    main()
