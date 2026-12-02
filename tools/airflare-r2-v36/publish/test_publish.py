#!/usr/bin/env python3
"""r2-v36（r2-v35 只改目录：breaking-airflare 的 motionTrack.loop 加 segments；没有新媒体对象；AF 计划包沿用；AF 渠道指针覆盖）发布脚本沙箱自测。
不联网、不写线上（「线上」= 本机临时目录，AF36_ORIGIN）。由 tools/airflare-r2-v35/publish/test_publish.py 改，去掉渲染 / 导出 / 夹具部分。
  0 每个 .py 编译 + import；两张卡 PowerShell 变量名不只差大小写、不残留 r2-v35 工具路径；本分支自 c3394bdf 只加 tools/airflare-r2-v36/；循环轨道 = 仓库原字节；
    基线 / 指针快照 / plans r5 原字节 SHA；字段文件与脚本常量一致；
  1 build（300 个、299 个逐字节不变、AF 只多 motionTrack.loop.segments、segments = 写死 JSON、顶层只改 pack 标识、去掉 segments 后 = r2-v35 原字节、
    上传清单 4 = 目录文件、media-receipts []、两个指针预览）；同 published-at 重建同 SHA；分段 / 锁地 / 封面 / 跨接缝写法被篡改 → make_segments 报错；
  2 verify dry-run / local / 篡改 → 不过；
  3 假「线上」：snapshot（四个指针 + af-plans/beta、stable 404 + 沿用对象）、absent（4）、上传后 online、channels（6）；
  4 pointer_r2v36.py：prepare → dev（gate / 写 / readback / 预检）→ af-dev（gate / If-Match 覆盖 / readback / 预检）→ report；顺序门禁、预检不过 → 3 → 回滚（写回原文）→ 停；
    beta / stable 被动过 → 1；af-plans/stable 被新建 → 1；循环轨道对象缺 → 3。
  python tools/airflare-r2-v36/publish/test_publish.py      # 最后一行 {"passed": N, "total": N, "failed": []}；退出码 0
"""
import copy, hashlib, json, os, py_compile, re, shutil, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
PY = sys.executable
RES = []
AF = "breaking-airflare"
PUB_AT = "2026-11-29" + "T21:00:00+08:00"
TRACK_KEY = f"pack/r2-v1/media/{AF}/r2-v33/{AF}.track.json"
TRACK_PATH = "tools/v5/breaking/release/breaking-airflare-r9f.json"
LOOP_KEY = f"pack/r2-v1/media/{AF}/r2-v35/{AF}.loop-track.json"
LOOP_PATH = "tools/airflare-loop/breaking-airflare-r9f-loop.json"
AFP_KEY = "pack/r2-v1/plans/af-plans-r1/af-plans.json"
AFP_PATH = "tools/airflare-r2-v34/publish/af-plans-r1/af-plans.json"
PLANS5 = "tools/airflare-r2-v35/publish/base-plans-r5/"
BASE_COMMIT = "c3394bdf6096d1b12822711c486f98259daabba9"   # origin/codex/airflare-r2-v35-publish（本分支起点）
EXPECT_SEGMENTS_JSON = [
    {"index": 0, "phaseKey": "loop3", "nameZh": "循环3 右手单撑接回", "nameEn": "Loop 3 · Right-hand support & return", "startFrame": 18, "endFrame": 58, "coverFrame": 58, "wraps": False, "parts": [[18, 58]]},
    {"index": 1, "phaseKey": "loop1", "nameZh": "循环1 左手单撑", "nameEn": "Loop 1 · Left-hand support", "startFrame": 58, "endFrame": 102, "coverFrame": 102, "wraps": False, "parts": [[58, 102]]},
    {"index": 2, "phaseKey": "loop2", "nameZh": "循环2 推地腾空", "nameEn": "Loop 2 · Push off & airborne", "startFrame": 102, "endFrame": 142, "coverFrame": 122, "wraps": False, "parts": [[102, 142]]},
    {"index": 3, "phaseKey": "loop3", "nameZh": "循环3 右手单撑接回", "nameEn": "Loop 3 · Right-hand support & return", "startFrame": 142, "endFrame": 180, "coverFrame": 180, "wraps": False, "parts": [[142, 180]]},
    {"index": 4, "phaseKey": "loop1", "nameZh": "循环1 左手单撑", "nameEn": "Loop 1 · Left-hand support", "startFrame": 180, "endFrame": 226, "coverFrame": 203, "wraps": False, "parts": [[180, 226]]},
    {"index": 5, "phaseKey": "loop2", "nameZh": "循环2 推地腾空", "nameEn": "Loop 2 · Push off & airborne", "startFrame": 226, "endFrame": 266, "coverFrame": 246, "wraps": True, "parts": [[226, 248], [0, 18]]},
]


def ok(name, cond, info=""):
    RES.append((name, bool(cond), info))


def run(args, env=None):
    e = dict(os.environ); e.update({"PYTHONUTF8": "1", "PYTHONIOENCODING": "utf-8"}); e.update(env or {})
    p = subprocess.run([PY] + args, cwd=ROOT, capture_output=True, text=True, encoding="utf-8", errors="replace", env=e)
    last = (p.stdout.strip().splitlines() or [""])[-1]
    try: j = json.loads(last)
    except Exception: j = {"_raw": (p.stdout + p.stderr)[-500:]}
    return p.returncode, j


def sha(b): return hashlib.sha256(b).hexdigest()
def dump(o): return (json.dumps(o, ensure_ascii=False, indent=1) + "\n").encode()
def jload(p): return json.load(open(p, encoding="utf-8"))
def jsave(p, d): json.dump(d, open(p, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
def git(*a): return subprocess.run(["git", *a], cwd=ROOT, capture_output=True)
def blob(rel): return git("cat-file", "blob", f"HEAD:{rel}").stdout


def main():
    t = tempfile.mkdtemp(prefix="af36-test-")
    S = os.path.join(HERE, "{}")
    B = S.format("build_r2_v36.py"); VF = S.format("verify_r2_v36.py"); PT = S.format("pointer_r2v36.py")
    PUBD = "tools/airflare-r2-v36/publish/"
    # ---- 0
    for f in sorted(os.listdir(HERE)):
        if f.endswith(".py"):
            try: py_compile.compile(os.path.join(HERE, f), doraise=True); ok(f"0 compile {f}", True)
            except Exception as e: ok(f"0 compile {f}", False, str(e))
    imp = subprocess.run([PY, "-c", "import sys;sys.path.insert(0,sys.argv[1]);import build_r2_v36,verify_r2_v36,pointer_r2v36,gitbytes", HERE],
                         cwd=ROOT, capture_output=True, text=True, encoding="utf-8", errors="replace")
    ok("0 import all", imp.returncode == 0, imp.stderr[-300:])
    for card in ("PUBLISH-R2-V36.md", "POINTER-R2-V36-DEV.md"):
        txt = open(os.path.join(HERE, card), encoding="utf-8").read()
        names = set(re.findall(r"\$([A-Za-z_][A-Za-z0-9_]*)", txt)) - {"env", "LASTEXITCODE", "true", "false"}
        low = {}
        for n in names: low.setdefault(n.lower(), set()).add(n)
        clash = {k: sorted(v) for k, v in low.items() if len(v) > 1}
        ok(f"0 {card} no case-only variable clash", not clash, clash)
        stale = [x for x in ("pointer_r2v35.py", "build_r2_v35.py", "verify_r2_v35.py", "af35_preflight_test.dart\"", "airflare-r2-v35-upload", "airflare-r2-v35-pointer", "AF35_MODE")
                 if x in txt]
        ok(f"0 {card} no stale r2-v35 tool paths", not stale, stale)
    anc = git("merge-base", "--is-ancestor", BASE_COMMIT, "HEAD")
    ok("0 HEAD contains r2-v35 publish commit c3394bdf", anc.returncode == 0)
    chg = subprocess.run(["git", "diff", "--name-only", BASE_COMMIT, "--"], cwd=ROOT, capture_output=True, text=True).stdout.split()
    ok("0 only tools/airflare-r2-v36/ changed since c3394bdf", chg and all(x.startswith("tools/airflare-r2-v36/") for x in chg), [x for x in chg if not x.startswith("tools/airflare-r2-v36/")])
    lb = blob(LOOP_PATH)
    ok("0 loop track = r2-v35 object bytes (blob)", (len(lb), sha(lb)) == (262571, "a92269893eee861232a5e2a2f36248b990e05318c1c620e6cd0f532f6b4735b1"))
    sys.path.insert(0, HERE)
    import build_r2_v36 as BM
    F = json.loads(blob(PUBD + "airflare-r2v36-fields.json"))
    ok("0 base / live-before / plans bytes", sha(blob(PUBD + "base-r2-v35/catalog.json")) == BM.SRC_CATALOG_SHA and len(blob(PUBD + "base-r2-v35/catalog.json")) == 6312521
       and sha(blob(PUBD + "base-r2-v35/catalog/catalog.json")) == BM.SRC_SEMANTIC_SHA
       and sha(blob(PUBD + "live-before/dev-pointer.json")) == BM.SRC_DEV_SHA and sha(blob(PUBD + "live-before/af-dev-pointer.json")) == BM.SRC_AFDEV_SHA
       and sha(blob(PUBD + "live-before/beta-pointer.json")) == sha(blob(PUBD + "live-before/stable-pointer.json")) == BM.SRC_BETA_SHA
       and sha(blob(AFP_PATH)) == BM.AF_PLANS["sha256"] and sha(blob(PLANS5 + "flare-plans.json")) == BM.PLANS_SHA
       and sha(blob(PLANS5 + "flare-plan-voice-r4.manifest.json")) == BM.PV_SHA)
    ok("0 fields = constants", F["loopTrack"]["sha256"] == BM.LOOP["sha256"] and F["loopSegments"]["source"] == BM.SOURCE and F["afPlans"]["sha256"] == BM.AF_PLANS["sha256"]
       and [[s["phaseKey"], s["startFrame"], s["endFrame"]] for s in F["loopSegments"]["segments"]] == [e[:3] for e in BM.EXPECT])
    head = git("rev-parse", "HEAD").stdout.decode().strip()
    base = jload(os.path.join(HERE, "base-r2-v35", "catalog.json"))
    old = next(x for x in base["actions"] if x["id"] == AF)
    # ---- 1 build
    P = os.path.join(t, "pack")
    c, j = run([B, "--out", P, "--source-commit", "abc"]); ok("1 build refuses short source commit", c != 0, j)
    c, j = run([B, "--out", P, "--source-commit", head, "--published-at", PUB_AT])
    ok("1 build ok", c == 0 and j.get("ok") and j.get("uploadFiles") == 4 and j.get("mediaFiles") == 0 and j.get("untouched") == 299 and j.get("changed") == 1
       and j.get("revertEqualsPrev") is True and j["afPlans"]["kept"] and j["afPlans"]["minCatalogPack"] == "r2-v34"
       and j["loopSegments"] == ["loop3:18-58@58", "loop1:58-102@102", "loop2:102-142@122", "loop3:142-180@180", "loop1:180-226@203", "loop2:226-266@246~wrap"], j)
    ok("1 no channels / plans / media dir", all(not os.path.exists(os.path.join(P, d)) for d in ("channels", "plans", "media")))
    plan = jload(os.path.join(P, "plan.json"))
    ok("1 plan = 4 catalog files", [e["kind"] for e in plan] == ["catalog"] * 4 and [e["objectKey"] for e in plan] ==
       [f"pack/r2-v36/{n}" for n in ("catalog.json", "catalog/catalog.json", "report.json", "media-receipts.json")], [e["objectKey"] for e in plan])
    ok("1 media-receipts = []", jload(os.path.join(P, "media-receipts.json")) == [])
    cat = jload(os.path.join(P, "catalog.json"))
    ok("1 299 byte-identical", sum(dump(x) == dump(y) for x, y in zip(cat["actions"], base["actions"])) == 299)
    new = next(x for x in cat["actions"] if x["id"] == AF)
    new2 = copy.deepcopy(new); seg = new2["motionTrack"]["loop"].pop("segments")
    ok("1 af only motionTrack.loop.segments added (last key)", dump(new2) == dump(old) and list(new["motionTrack"]["loop"])[-1] == "segments"
       and list(new["motionTrack"]["loop"]) == BM.LOOP_KEYS)
    ok("1 segments exact JSON", seg["segments"] == EXPECT_SEGMENTS_JSON, seg["segments"])
    ok("1 segments header", list(seg) == BM.SEG_KEYS and (seg["format"], seg["unit"], seg["fps"], seg["frames"], seg["revision"], seg["display"], seg["order"], seg["source"]) ==
       ("airflare-segments@1", "loopTrackFrame", 120, 248, "r9f-loop-r1", "equal-width", "playback", BM.SOURCE) and "226" in seg["seam"] and "[[226,248],[0,18]]" in seg["seam"].replace(" ", ""))
    ok("1 names = motionTrack.segments.phases", all((s["nameZh"], s["nameEn"]) == next((p["nameZh"], p["nameEn"]) for p in old["motionTrack"]["segments"]["phases"] if p["phaseKey"] == s["phaseKey"])
                                                    for s in seg["segments"]))
    raw35 = blob(PUBD + "base-r2-v35/catalog.json")
    back = copy.deepcopy(cat); del next(x for x in back["actions"] if x["id"] == AF)["motionTrack"]["loop"]["segments"]
    for k in ("pack", "id", "sourceCommit", "previousPack"): back[k] = base[k]
    for k in ("version", "note"): back["mediaDistribution"][k] = base["mediaDistribution"][k]
    ok("1 revert (drop segments + pack ids) = r2-v35 bytes", dump(back) == raw35)
    ok("1 top-level", cat["pack"] == "r2-v36" and cat["id"] == "app-pack-r2-v36" and cat["previousPack"] == "r2-v35" and cat["sourceCommit"] == head
       and cat["mediaDistribution"]["version"] == "posehub-app-pack-r2-v36" and cat["mediaDistribution"]["note"].startswith("r2-v36：")
       and cat["sourceRuns"] == base["sourceRuns"] and cat["semanticCatalog"] == base["semanticCatalog"] and new["packRevision"] == new["mediaRevision"] == "r2-v35"
       and all(f["path"].startswith(f"media/{AF}/r2-v35/") for f in new["files"].values()))
    ok("1 semantic unchanged", open(os.path.join(P, "catalog", "catalog.json"), "rb").read() == blob(PUBD + "base-r2-v35/catalog/catalog.json"))
    rep = jload(os.path.join(P, "report.json"))
    ptr = jload(os.path.join(P, "pointer-preview.json")); ptra = jload(os.path.join(P, "pointer-preview-af.json"))
    dev0 = jload(os.path.join(HERE, "live-before", "dev-pointer.json")); af0 = jload(os.path.join(HERE, "live-before", "af-dev-pointer.json"))
    ok("1 pointer previews", ptr["pack"] == "r2-v36" and ptr["catalog_sha256"] == rep["catalog"]["sha256"]
       and {k: v for k, v in ptr.items() if k not in BM.PTR_CHANGED} == {k: v for k, v in dev0.items() if k not in BM.PTR_CHANGED}
       and {k: v for k, v in ptra.items() if k not in BM.PTR_CHANGED} == {k: v for k, v in af0.items() if k not in BM.PTR_CHANGED}
       and list(ptra) == list(ptr) and {k: v for k, v in ptra.items() if k != "plans"} == {k: v for k, v in ptr.items() if k != "plans"} and ptra["plans"] == af0["plans"])
    ok("1 local af-plans copy (not uploaded)", open(os.path.join(P, "af-plans/af-plans-r1/af-plans.json"), "rb").read() == blob(AFP_PATH) and AFP_KEY not in [e["objectKey"] for e in plan])
    ok("1 report", rep["kind"] == "catalog-only" and rep["newMediaObjects"] == 0 and rep["revertEqualsPrev"] is True and rep["changedKeys"] == [f"{AF}.motionTrack.loop.segments"]
       and all(x["ok"] for x in rep["segmentChecks"]["lockAtStart"]))
    cs, cb = rep["catalog"]["sha256"], rep["catalog"]["bytes"]
    P2 = os.path.join(t, "rebuild")
    c, j = run([B, "--out", P2, "--source-commit", head, "--published-at", PUB_AT]); ok("1 rebuild same sha", c == 0 and j["catalog"]["sha256"] == cs, j)
    P3 = os.path.join(t, "rebuild-media"); os.makedirs(os.path.join(P3, "media"))
    c, j = run([B, "--out", P3, "--source-commit", head, "--published-at", PUB_AT]); ok("1 build refuses out dir with media/", c != 0 and not os.path.exists(os.path.join(P3, "catalog.json")), j)
    # make_segments 篡改（进程内）
    LJ = json.loads(lb); omt = old["motionTrack"]

    def seg_bad(label, fF=None, fL=None):
        F2 = copy.deepcopy(F); L2 = copy.deepcopy(LJ)
        if fF: fF(F2)
        if fL: fL(L2)
        pr = []; BM.make_segments(F2, omt, L2, pr)
        ok(f"1 make_segments refuses {label}", pr, pr[:3])
    pr0 = []; BM.make_segments(F, omt, LJ, pr0); ok("1 make_segments clean", not pr0, pr0)
    seg_bad("boundary 102 -> 104", lambda F2: (F2["loopSegments"]["segments"][1].update(endFrame=104), F2["loopSegments"]["segments"][2].update(startFrame=104)))
    seg_bad("label order", lambda F2: F2["loopSegments"]["segments"][0].update(phaseKey="loop1"))
    seg_bad("wrap parts wrong", lambda F2: F2["loopSegments"]["segments"][5].update(parts=[[226, 266]]))
    seg_bad("wrap missing (end 248)", lambda F2: (F2["loopSegments"]["segments"][5].update(endFrame=248, wraps=False), F2["loopSegments"]["segments"][5].pop("parts")))
    seg_bad("display not equal-width", lambda F2: F2["loopSegments"].update(display="proportional"))
    seg_bad("source text", lambda F2: F2["loopSegments"].update(source="x"))
    seg_bad("lock flag at loop2 start", fL=lambda L2: L2["frames"][226].update(lock=[False, True]))
    seg_bad("lock flag at loop1 start", fL=lambda L2: L2["frames"][58].update(lock=[False, True]))
    # ---- 2 verify
    c, j = run([VF, "--dry-run", os.path.join(P, "catalog.json")]); ok("2 dry-run", c == 0, j)
    c, j = run([VF, "local", os.path.join(P, "catalog.json")]); ok("2 local", c == 0 and j.get("checked") == 6, j)
    PL = os.path.join(t, "pack-tamper"); shutil.copytree(P, PL); open(os.path.join(PL, "report.json"), "ab").write(b" ")
    c, j = run([VF, "local", os.path.join(PL, "catalog.json")]); ok("2 local report tampered after plan fails", c == 1, j)

    def afm(fn):
        def f(cj): fn(next(x for x in cj["actions"] if x["id"] == AF))
        return f
    for lab, fn in (("segment cover", afm(lambda a: a["motionTrack"]["loop"]["segments"]["segments"][4].update(coverFrame=226))),
                    ("segments missing", afm(lambda a: a["motionTrack"]["loop"].pop("segments"))),
                    ("segment name", afm(lambda a: a["motionTrack"]["loop"]["segments"]["segments"][0].update(nameZh="循环3"))),
                    ("segments not last", afm(lambda a: a["motionTrack"]["loop"].update({"approval": a["motionTrack"]["loop"].pop("approval")}))),
                    ("display", afm(lambda a: a["motionTrack"]["loop"]["segments"].update(display="proportional"))),
                    ("rhythm changed", afm(lambda a: a["rhythm"].update(coverFrame=62))),
                    ("packRevision changed", afm(lambda a: a.update(packRevision="r2-v36"))),
                    ("motionTrack.segments changed", afm(lambda a: a["motionTrack"]["segments"]["phases"][2]["segments"][0].update(coverFrame=200))),
                    ("loop receipt changed", afm(lambda a: a["motionTrack"]["loop"].update(sha256="0" * 64))),
                    ("other action changed", lambda cj: cj["actions"][0].update(revision="x")),
                    ("voiceCommon changed", lambda cj: cj["voiceCommon"].update(revision="x")),
                    ("sourceRuns appended", lambda cj: cj["sourceRuns"].append({"batch": "x"})),
                    ("mediaFiles changed", lambda cj: cj["mediaDistribution"].update(mediaFiles=1)),
                    ("pack r2-v35", lambda cj: cj.update(pack="r2-v35"))):
        cj = jload(os.path.join(P, "catalog.json")); fn(cj); jsave(os.path.join(t, "bad.json"), cj)
        c, j = run([VF, "--dry-run", os.path.join(t, "bad.json")]); ok(f"2 structure {lab} fails", c == 1, j)
    # ---- 3 假线上
    O = os.path.join(t, "origin"); env = {"AF36_ORIGIN": O}
    for d in ("pack/channels/af-plans", "pack/r2-v35/catalog", "pack/r2-v1/plans/flare-plans-r5", "pack/r2-v1/plans/af-plans-r1", "pack/r2-v1/plan-voice/flare-plan-voice-r4",
              f"pack/r2-v1/media/{AF}/r2-v33", f"pack/r2-v1/media/{AF}/r2-v35"):
        os.makedirs(os.path.join(O, d))
    for ch in ("dev", "beta", "stable"): open(os.path.join(O, f"pack/channels/{ch}.json"), "wb").write(blob(PUBD + f"live-before/{ch}-pointer.json"))
    open(os.path.join(O, "pack/channels/af-plans/dev.json"), "wb").write(blob(PUBD + "live-before/af-dev-pointer.json"))
    open(os.path.join(O, "pack/r2-v35/catalog.json"), "wb").write(raw35)
    open(os.path.join(O, "pack/r2-v35/catalog/catalog.json"), "wb").write(blob(PUBD + "base-r2-v35/catalog/catalog.json"))
    open(os.path.join(O, "pack/r2-v1/plans/flare-plans-r5/flare-plans.json"), "wb").write(blob(PLANS5 + "flare-plans.json"))
    open(os.path.join(O, "pack/r2-v1/plan-voice/flare-plan-voice-r4/manifest.json"), "wb").write(blob(PLANS5 + "flare-plan-voice-r4.manifest.json"))
    open(os.path.join(O, TRACK_KEY), "wb").write(blob(TRACK_PATH)); open(os.path.join(O, AFP_KEY), "wb").write(blob(AFP_PATH)); open(os.path.join(O, LOOP_KEY), "wb").write(lb)
    snap = os.path.join(t, "channels-before.json")
    c, j = run([VF, "snapshot", snap, "--no-kept-stills"], env)
    ok("3 snapshot", c == 0 and j.get("packs") == {"dev": "r2-v35", "beta": "r2-v32", "stable": "r2-v32", "af-dev": "r2-v35"} and j.get("r2v36Status") == 404
       and j.get("r2v37Status") == 404 and j.get("afOtherStatus") == {"beta.json": 404, "stable.json": 404} and j["plans"]["af-dev"] == "af-plans-r1" and len(j.get("reused") or {}) == 5, j)
    c, j = run([VF, "snapshot", snap, "--no-kept-stills"], env); ok("3 snapshot refuses overwrite", c == 1, j)
    open(os.path.join(O, "pack/channels/af-plans/beta.json"), "wb").write(b"{}")
    c, j = run([VF, "snapshot", os.path.join(t, "snap2.json"), "--no-kept-stills"], env); ok("3 snapshot af-plans/beta exists -> fail", c == 1, j)
    os.remove(os.path.join(O, "pack/channels/af-plans/beta.json"))
    keepd = open(os.path.join(O, "pack/channels/dev.json"), "rb").read(); open(os.path.join(O, "pack/channels/dev.json"), "wb").write(keepd.replace(b"r2-v35", b"r2-v34"))
    c, j = run([VF, "snapshot", os.path.join(t, "snap3.json"), "--no-kept-stills"], env); ok("3 snapshot dev moved -> fail", c == 1, j)
    open(os.path.join(O, "pack/channels/dev.json"), "wb").write(keepd)
    c, j = run([PT, "prepare", "--out", os.path.join(t, "ck"), "--pack-dir", P, "--expect-sha", cs, "--expect-bytes", str(cb), "--check-only", "--before-upload"], env)
    ok("3 pointer check-only before upload", c == 0 and j.get("wrote") is False, j)
    c, j = run([VF, "absent", os.path.join(P, "catalog.json"), "--plan", os.path.join(P, "plan.json")], env); ok("3 absent 4", c == 0 and j.get("checked") == 4, j)
    for e in plan[:1]:
        d = os.path.join(O, e["objectKey"]); os.makedirs(os.path.dirname(d), exist_ok=True); shutil.copy(e["source"], d)
    c, j = run([VF, "online", os.path.join(P, "catalog.json"), "--plan", os.path.join(P, "plan.json"), "--spot", "0", "--no-reused"], env); ok("3 online partial fails", c == 1, j)
    for e in plan:
        d = os.path.join(O, e["objectKey"]); os.makedirs(os.path.dirname(d), exist_ok=True); shutil.copy(e["source"], d)
    c, j = run([VF, "absent", os.path.join(P, "catalog.json"), "--plan", os.path.join(P, "plan.json")], env); ok("3 absent after upload fails", c == 1, j)
    c, j = run([VF, "online", os.path.join(P, "catalog.json"), "--plan", os.path.join(P, "plan.json"), "--spot", "0", "--no-kept-stills"], env)
    ok("3 online 4 + plans r5 + voice r4 + r9f track + af-plans + loop track = 9", c == 0 and j.get("checked") == 9, j)
    c, j = run([VF, "channels", os.path.join(P, "catalog.json"), "--before", snap], env); ok("3 channels unchanged (4 pointers + 2 af 404)", c == 0 and j.get("checked") == 6, j)
    # ---- 4 指针：dev → af-dev
    pre = ["--pack-dir", P, "--expect-sha", cs, "--expect-bytes", str(cb)]
    sdks = ("0.8.0", "1.0.1", "1.0.2", "1.0.3", "1.0.3-detail", "1.0.4"); psdks = sdks[2:]
    field = {"0.8.0": "0.8.0", "1.0.1": "1.0.1", "1.0.2": "1.0.2", "1.0.3": "1.0.3", "1.0.3-detail": "1.0.3", "1.0.4": "1.0.3"}
    import pointer_r2v36 as PM

    def logs(vdir, bad=None):
        ls, pls = [], []
        S_ = PM.St(vdir)
        for s_ in sdks:
            r = dict(PM.expect_pf(S_, "dev")); r.update(sdk=field[s_], guideSentences=616, baseGuideSentences=616)
            if bad == s_: r["loopSegmentsMatch"] = False
            lp_ = os.path.join(vdir, "preflight", f"dev-{s_}.log")
            open(lp_, "w", encoding="utf-8").write(f"AF36_PREFLIGHT {json.dumps(r)}\nAF36_PREFLIGHT {json.dumps(r)}\n00:01 +1: All tests passed!\nFLUTTER_EXIT 0\n"); ls.append(lp_)
        for s_ in psdks:
            r = dict(PM.expect_plans_pf(S_, "dev")); r.update(sdk=field[s_], events=["pack.updated(pack: r2-v36, reason: null)", "plans.updated(pack: r2-v36, reason: null)"])
            lp_ = os.path.join(vdir, "preflight", f"dev-plans-{s_}.log")
            open(lp_, "w", encoding="utf-8").write(f"PLANS36_PREFLIGHT {json.dumps(r)}\n00:01 +1: All tests passed!\nFLUTTER_EXIT 0\n"); pls.append(lp_)
        return ["--log"] + ls + ["--plans-log"] + pls

    def aflog(vdir, bad=False):
        S_ = PM.St(vdir); r = dict(PM.expect_af_pf(S_)); r["events"] = ["pack.updated(pack: r2-v36, reason: null)", "plans.updated(pack: r2-v36, reason: null)"]
        if bad: r["loopSegments"] = 5
        lp_ = os.path.join(vdir, "preflight", "af-dev-1.0.4.log")
        open(lp_, "w", encoding="utf-8").write(f"AFPLANS36_PREFLIGHT {json.dumps(r)}\n00:01 +1: All tests passed!\nFLUTTER_EXIT 0\n")
        return ["--log", lp_]

    def write(o, ch, src):
        dst = os.path.join(o, PM.KEY[ch]); os.makedirs(os.path.dirname(dst), exist_ok=True); shutil.copy(src, dst)
    V = os.path.join(t, "ptr")
    c, j = run([PT, "prepare", "--out", V, "--pack-dir", P, "--expect-sha", "0" * 64, "--expect-bytes", str(cb)], env); ok("4 prepare wrong sha fails", c == 1, j)
    c, j = run([PT, "prepare", "--out", V] + pre, env)
    ok("4 prepare", c == 0 and j.get("next") == "gate dev" and j["channels"]["af-dev"]["before"] == "142e8a5814ce" and j["channels"]["dev"]["before"] == "a9e987b64b98", j)
    nd, na = jload(os.path.join(V, "channels", "dev.json")), jload(os.path.join(V, "channels", "af-dev.json"))
    ok("4 new dev pointer (5 keys, plans r5 kept)", nd["pack"] == "r2-v36" and nd["catalog_sha256"] == cs and nd["catalog_bytes"] == cb and nd["plans"] == dev0["plans"] and list(nd) == list(dev0)
       and {k: v for k, v in nd.items() if k not in PM.KEYS} == {k: v for k, v in dev0.items() if k not in PM.KEYS})
    ok("4 new af-dev pointer = af-dev before with 5 keys = new dev except plans", {k: v for k, v in na.items() if k != "plans"} == {k: v for k, v in nd.items() if k != "plans"}
       and na["plans"] == af0["plans"] and list(na) == list(af0) and {k: v for k, v in na.items() if k not in PM.KEYS} == {k: v for k, v in af0.items() if k not in PM.KEYS})
    ok("4 rollbacks = live originals", open(os.path.join(V, "rollback", "dev.json"), "rb").read() == blob(PUBD + "live-before/dev-pointer.json")
       and open(os.path.join(V, "rollback", "af-dev.json"), "rb").read() == blob(PUBD + "live-before/af-dev-pointer.json"))
    c, j = run([PT, "prepare", "--out", V] + pre, env); ok("4 prepare twice refused", c == 2, j)
    c, j = run([PT, "gate", "af-dev", "--out", V], env); ok("4 gate af-dev before dev refused", c == 2, j)
    c, j = run([PT, "gate", "dev", "--out", V], env); ok("4 gate dev", c == 0 and j.get("objectKey") == "pack/channels/dev.json" and "If-Match" in j.get("mode", ""), j)
    write(O, "dev", os.path.join(V, "channels", "dev.json"))
    c, j = run([PT, "readback", "dev", "--out", V], env); ok("4 readback dev", c == 0, j)
    V2 = os.path.join(t, "ptr-bad"); shutil.copytree(V, V2); O2 = os.path.join(t, "origin2"); shutil.copytree(O, O2); env2 = {"AF36_ORIGIN": O2}
    c, j = run([PT, "preflight", "dev", "--out", V2] + logs(V2, bad="1.0.1"), env2); ok("4b preflight dev bad segments -> 3", c == 3, j)
    write(O2, "dev", os.path.join(V2, "rollback", "dev.json"))
    c, j = run([PT, "rollback-verify", "dev", "--out", V2], env2); ok("4b rollback-verify dev (original bytes back)", c == 0 and j.get("stillOnNew") == [], j)
    c, j = run([PT, "gate", "af-dev", "--out", V2], env2); ok("4b gate af-dev after dev rollback refused", c == 2, j)
    c, j = run([PT, "preflight", "dev", "--out", V] + logs(V), env); ok("4 preflight dev", c == 0 and j.get("next") == "gate af-dev", j)
    c, j = run([PT, "gate", "af-dev", "--out", V], env)
    ok("4 gate af-dev (If-Match overwrite)", c == 0 and j.get("objectKey") == "pack/channels/af-plans/dev.json" and "If-Match" in j.get("mode", ""), j)
    keepb = open(os.path.join(O, "pack/channels/beta.json"), "rb").read()
    open(os.path.join(O, "pack/channels/beta.json"), "wb").write(keepb.replace(b'"r2-v32"', b'"r2-v36"'))
    c, j = run([PT, "gate", "af-dev", "--out", V], env); ok("4 gate af-dev with beta tampered -> 1", c == 1, j)
    open(os.path.join(O, "pack/channels/beta.json"), "wb").write(keepb)
    keeps = open(os.path.join(O, "pack/channels/stable.json"), "rb").read()
    open(os.path.join(O, "pack/channels/stable.json"), "wb").write(keeps + b" ")
    c, j = run([PT, "gate", "af-dev", "--out", V], env); ok("4 gate af-dev with stable tampered -> 1", c == 1, j)
    open(os.path.join(O, "pack/channels/stable.json"), "wb").write(keeps)
    open(os.path.join(O, "pack/channels/af-plans/stable.json"), "wb").write(b"{}")
    c, j = run([PT, "gate", "af-dev", "--out", V], env); ok("4 gate af-dev with af-plans/stable created -> 1", c == 1, j)
    os.remove(os.path.join(O, "pack/channels/af-plans/stable.json"))
    V3 = os.path.join(t, "ptr-afbad"); shutil.copytree(V, V3); O3 = os.path.join(t, "origin3"); shutil.copytree(O, O3); env3 = {"AF36_ORIGIN": O3}
    write(O3, "af-dev", os.path.join(V3, "channels", "af-dev.json"))
    c, j = run([PT, "readback", "af-dev", "--out", V3], env3); ok("4c readback af-dev", c == 0, j)
    c, j = run([PT, "preflight", "af-dev", "--out", V3] + aflog(V3, bad=True), env3); ok("4c preflight af-dev bad -> 3", c == 3, j)
    write(O3, "af-dev", os.path.join(V3, "rollback", "af-dev.json"))
    c, j = run([PT, "rollback-verify", "af-dev", "--out", V3], env3); ok("4c rollback-verify af-dev (original back, no delete)", c == 0 and j.get("stillOnNew") == ["dev"], j)
    c, j = run([PT, "report", "--out", V3], env3); ok("4c report not ok after rollback", c == 1, j)
    write(O, "af-dev", os.path.join(V, "channels", "af-dev.json"))
    c, j = run([PT, "gate", "af-dev", "--out", V], env); ok("4 gate af-dev already new -> 4", c == 4, j)
    lo = os.path.join(O, LOOP_KEY); keepl = open(lo, "rb").read(); os.remove(lo)
    c, j = run([PT, "readback", "af-dev", "--out", V], env); ok("4 readback af-dev with loop track object missing -> 3", c == 3, j)
    open(lo, "wb").write(keepl)
    V4 = os.path.join(t, "ptr4"); shutil.copytree(V, V4)
    st_ = jload(os.path.join(V4, "state.json")); st_["channels"]["af-dev"]["phase"] = "pending"; jsave(os.path.join(V4, "state.json"), st_)
    c, j = run([PT, "readback", "af-dev", "--out", V4], env); ok("4 readback af-dev", c == 0 and j.get("next") == "preflight af-dev", j)
    c, j = run([PT, "preflight", "af-dev", "--out", V4] + aflog(V4), env); ok("4 preflight af-dev", c == 0 and j.get("next") == "report", j)
    c, j = run([PT, "report", "--out", V4], env)
    ok("4 report ok", c == 0 and j["channels"]["dev"]["pack"] == "r2-v36" and j["channels"]["dev"]["plans"] == "flare-plans-r5" and j["channels"]["af-dev"]["plans"] == "af-plans-r1"
       and j["channels"]["af-dev"]["pack"] == "r2-v36" and j["channels"]["beta"]["untouched"] and j["channels"]["stable"]["untouched"] and j["channels"]["beta"]["pack"] == "r2-v32", j)
    c, j = run([VF, "channels", os.path.join(P, "catalog.json"), "--before", snap], env); ok("4 channels now differ", c == 1, j)
    shutil.rmtree(t, ignore_errors=True)
    failed = [(n, i) for n, g, i in RES if not g]
    for n, i in failed: print("FAIL", n, json.dumps(i, ensure_ascii=False)[:700])
    print(json.dumps({"passed": len(RES) - len(failed), "total": len(RES), "failed": [n for n, _ in failed]}, ensure_ascii=False))
    sys.exit(1 if failed else 0)


if __name__ == "__main__": main()
