#!/usr/bin/env python3
"""r2-v39 循环轨道 r9g-loop-r1 派生核对（不联网；只读 git blob 与本目录文件）。
  python tools/airflare-r2-v39/loop/test_loop_r9g.py      # 最后一行 {"passed": N, "total": N, "failed": []}
核：
  1 r9f 原字节（5cdead11）+ 同一工具（tools/airflare-loop/make_loop.py，默认参数）重跑 → 逐字节 = r2-v35 线上循环轨道 a9226989（= 8dc6163 提交的样片轨道）；
  2 r9g（2d2a4011）vs r9f：只 name / source / frames 不同；帧差恰在 f270–314、f394–438、f518–562；lock / phases / cams / count 不变；
  3 同一工具 + 只换身份 / 标签参数（--src-sha 2d2a… --src-label r9g --version airflare-r9g-loop-r1 --src-path assets/breaking-airflare-r9g-r5.source.json）重跑 r9g
    → 逐字节 = 本目录 breaking-airflare-r9g-loop.json（31441f4b）= PoseHub af-dev-r6-r2（98a97b50）的 assets/breaking-airflare-r9g-loop-r1-r5.source.json；
  4 r9g 循环 vs r9f 循环：帧差恰在循环帧 24–68、148–192（= r9g 改动窗口 270–314 / 394–438 减 246；518–562 不在 246–493 + 融合源帧内），
    接缝帧 0 / 247 与融合窗口（0–11、236–247）逐值不变；lock 逐帧相同；刚体闭合 α / 枢轴 / 腾空段 / phases 不变；
  5 r2-v38 目录 loop.segments 的 6 段边界（18 / 58 / 102 / 142 / 180 / 226）两侧锁地标记在新循环上与旧循环相同（分段仍按同一撑地 / 腾空节奏）；
  6 两个辅助骨轨的 trackContentSha256（= sha256(JSON.stringify(track))，AF 读取器 runtime/track.mjs 的核法）在 node 可用时核对。
"""
import hashlib, json, os, shutil, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
TOOL = os.path.join(ROOT, "tools", "airflare-loop", "make_loop.py")
R9F_REPO = "tools/v5/breaking/release/breaking-airflare-r9f.json"
R9F_SHA = "5cdead11b0a3d8614b885350292c6cef121994399c758a322e6bdebd785c1351"
R9F_LOOP_REPO = "tools/airflare-loop/breaking-airflare-r9f-loop.json"
R9F_LOOP_SHA = "a92269893eee861232a5e2a2f36248b990e05318c1c620e6cd0f532f6b4735b1"
R9G = os.path.join(ROOT, "tools", "airflare-r2-v39", "track", "breaking-airflare-r9g.json")
R9G_SHA, R9G_BYTES = "2d2a4011ce3766860af98edf652ffd0cbaa0b496e5624d4a3afc7951bb75939a", 687330
R9G_LOOP = os.path.join(HERE, "breaking-airflare-r9g-loop.json")
R9G_LOOP_SHA, R9G_LOOP_BYTES = "31441f4b7a2d48a1e0e252801f449e60e02dad0eadf4eec199803b7f79ae80a2", 262903
PH_COMMIT = "98a97b50a9d7adef74fabad79be85beff3f44766"
PH_DIR = "tools/body-deform-r1/af-dev-r6-r2/"
ARGS = ["--src-sha", R9G_SHA, "--src-label", "r9g", "--version", "airflare-r9g-loop-r1", "--src-path", "assets/breaking-airflare-r9g-r5.source.json"]
WIN_SRC = [(270, 314), (394, 438), (518, 562)]
WIN_LOOP = [(24, 68), (148, 192)]
SEG_BOUNDS = [18, 58, 102, 142, 180, 226]
HELPER_CONTENT = {"full": "816aea513f33dfbe32fbeb2eb3283bf7f0f9f0f5d5a82118e2473345c237b108", "loop": "a28711ec15dc623585418ef35efb9d253a3d5fe294286f81b0c8b5ccfb768d77"}
RES = []


def ok(name, cond, info=""):
    RES.append((name, bool(cond))); print(("PASS " if cond else "FAIL ") + name + ("" if cond else f"  {str(info)[:300]}"))


def sha(b): return hashlib.sha256(b).hexdigest()
def blob(rel, rev="HEAD"):
    r = subprocess.run(["git", "cat-file", "blob", f"{rev}:{rel}"], cwd=ROOT, capture_output=True)
    return r.stdout if r.returncode == 0 else None
def inwin(i, ws): return any(a <= i <= b for a, b in ws)


def make(src, out, extra=()):
    r = subprocess.run([sys.executable, "-B", TOOL, "--src", src, "--out", out, *extra], cwd=ROOT, capture_output=True, text=True)
    if r.returncode != 0: raise SystemExit(r.stderr[-800:])
    return open(out, "rb").read(), json.loads(r.stdout)


def main():
    t = tempfile.mkdtemp(prefix="afloop39-")
    try:
        r9f_b = open(os.path.join(ROOT, R9F_REPO), "rb").read()
        ok("0 r9f source bytes = 5cdead11", sha(r9f_b) == R9F_SHA and len(r9f_b) == 686997)
        r9g_b = open(R9G, "rb").read()
        ok("0 r9g source bytes = 2d2a4011 (687,330 B)", sha(r9g_b) == R9G_SHA and len(r9g_b) == R9G_BYTES)
        # 1
        f_loop, f_info = make(os.path.join(ROOT, R9F_REPO), os.path.join(t, "r9f-loop.json"))
        ok("1 r9f re-run (default args) = a9226989 byte-for-byte", sha(f_loop) == R9F_LOOP_SHA and f_loop == blob(R9F_LOOP_REPO, "8dc6163f066e731e367713e5991b62a9ee1a8425"), sha(f_loop))
        # 2
        F, G = json.loads(r9f_b), json.loads(r9g_b)
        ok("2 r9g vs r9f: only name/source/frames differ", sorted(k for k in set(F) | set(G) if F.get(k) != G.get(k)) == ["frames", "name", "source"])
        fd = [i for i, (a, b) in enumerate(zip(F["frames"], G["frames"])) if a != b]
        ok("2 r9g frame diffs exactly inside f270–314 / f394–438 / f518–562, each window touched",
           len(F["frames"]) == len(G["frames"]) == 661 and all(inwin(i, WIN_SRC) for i in fd) and all(any(a <= i <= b for i in fd) for a, b in WIN_SRC), (fd[:3], fd[-3:]))
        ok("2 r9g lock flags unchanged", [x["lock"] for x in F["frames"]] == [x["lock"] for x in G["frames"]])
        # 3
        g_loop, g_info = make(R9G, os.path.join(t, "r9g-loop.json"), ARGS)
        g2, _ = make(R9G, os.path.join(t, "r9g-loop-2.json"), ARGS)
        mine = open(R9G_LOOP, "rb").read()
        ok("3 r9g loop deterministic and = committed file 31441f4b", g_loop == g2 == mine and sha(mine) == R9G_LOOP_SHA and len(mine) == R9G_LOOP_BYTES, sha(g_loop))
        ph = blob(PH_DIR + "assets/breaking-airflare-r9g-loop-r1-r5.source.json", PH_COMMIT)
        ph_full = blob(PH_DIR + "assets/breaking-airflare-r9g-r5.source.json", PH_COMMIT)
        if ph is None: ok("3 PoseHub 98a97b50 fetched (git fetch origin codex/af-dev-r6-r2)", False)
        else:
            ok("3 PoseHub loop source byte-identical to ours", ph == mine, sha(ph))
            ok("3 PoseHub full source byte-identical to r9g", ph_full == r9g_b, sha(ph_full or b""))
        # 4
        A, B = json.loads(f_loop), json.loads(mine)
        ld = [i for i, (a, b) in enumerate(zip(A["frames"], B["frames"])) if a != b]
        ok("4 loop frame diffs exactly loop 24–68 and 148–192 (90 frames)", len(A["frames"]) == len(B["frames"]) == 248 and ld == [i for a, b in WIN_LOOP for i in range(a, b + 1)], (len(ld), ld[:2], ld[-2:]))
        ok("4 seam frames 0/247 and blend windows unchanged", all(A["frames"][i] == B["frames"][i] for i in list(range(0, 12)) + list(range(236, 248))))
        ok("4 loop lock flags identical", [x["lock"] for x in A["frames"]] == [x["lock"] for x in B["frames"]])
        ra, rb = A["loop"]["seam"]["rigid"], B["loop"]["seam"]["rigid"]
        ok("4 rigid closure identical (alpha 33.6392, pivot, flight runs)", ra == rb and ra["alphaDeg"] == 33.6392, (ra, rb))
        ok("4 loop phases / count / fps / srcRange identical", (A["phases"], A["count"], A["fps"], A["loop"]["srcRange"]) == (B["phases"], B["count"], B["fps"], B["loop"]["srcRange"]))
        ok("4 r9g loop provenance labels", B["loop"]["version"] == "airflare-r9g-loop-r1" and B["loop"]["srcSha256"] == R9G_SHA and B["source"].startswith("airflare-r9g-loop-r1 (= r9g 轨道帧 246–493"))
        # 5
        Lf, Lg = [tuple(x["lock"]) for x in A["frames"]], [tuple(x["lock"]) for x in B["frames"]]
        ok("5 loop.segments boundaries keep the same lock pattern", all((Lf[(b - 1) % 248], Lf[b % 248]) == (Lg[(b - 1) % 248], Lg[b % 248]) for b in SEG_BOUNDS),
           [(b, Lf[(b - 1) % 248], Lf[b % 248]) for b in SEG_BOUNDS])
        # 6
        node = shutil.which("node")
        if node:
            js = "const fs=require('fs'),c=require('crypto');for(const f of process.argv.slice(1)){const t=JSON.parse(fs.readFileSync(f,'utf8'));console.log(c.createHash('sha256').update(Buffer.from(JSON.stringify(t),'utf8')).digest('hex'))}"
            out = subprocess.run([node, "-e", js, R9G, R9G_LOOP], capture_output=True, text=True).stdout.split()
            ok("6 helper trackContentSha256 (JSON.stringify) = full 816aea51 / loop a28711ec", out == [HELPER_CONTENT["full"], HELPER_CONTENT["loop"]], out)
        print(json.dumps({"r9fLoopRepro": sha(f_loop), "r9gLoop": sha(mine), "loopDiffFrames": len(ld), "rigid": rb["alphaDeg"]}))
    finally:
        shutil.rmtree(t, ignore_errors=True)
    failed = [n for n, c in RES if not c]
    print(json.dumps({"passed": len(RES) - len(failed), "total": len(RES), "failed": failed}, ensure_ascii=False))
    sys.exit(1 if failed else 0)


if __name__ == "__main__": main()
