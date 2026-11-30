#!/usr/bin/env python3
"""r2-v39（r2-v38 的 breaking-airflare motionTrack 三个描述换值：主轨道 r9f → r9g、loop r9f-loop-r1 → r9g-loop-r1、deformation af-dev-r6-r1 → af-dev-r6-r2；
新上传 38 个对象；AF 计划包沿用；AF 渠道指针覆盖）发布脚本沙箱自测。不联网、不写线上（「线上」= 本机临时目录，AF39_ORIGIN）。由 tools/airflare-r2-v38/publish/test_publish.py 改。
  0 每个 .py 编译 + import；两张卡 PowerShell 变量名不只差大小写、不残留 r2-v38 工具路径；本分支自 02301a7f 只加 tools/airflare-r2-v39/（外加 tools/airflare-loop/make_loop.py 的参数化）；
    基线 / 指针快照 / plans r5 原字节 SHA；形变包 36 个文件在 98a97b50 的 git 原字节 = 字段文件清单 = manifest；manifest 建议的前缀 / catalogExample = 写死描述；描述里无 URL；
    r9g / r9g-loop-r1 仓库原字节 = 形变包 full / loop 源轨；循环派生核对（tools/airflare-r2-v39/loop/test_loop_r9g.py）通过；
  1 build（300 个、299 个逐字节不变、AF 只差 fieldChanges 的 35 个路径（键位置不变）、三个描述 = 写死值、顶层只改 pack 标识、换回旧值后 = r2-v38 原字节、
    38 个新对象写到 media/… = git 原字节、上传清单 42（轨道、循环、形变包 35、af-r6-deformation.json、目录 4）、media-receipts 38、两个指针预览）；同 published-at 重建同 SHA；
    已有 media/ 下多出别的文件 → 拒绝；轨道 / 形变包字节 / manifest / 描述 / fieldChanges 被篡改 → 报错；
  2 verify dry-run / local / 篡改 → 不过；
  3 假「线上」：snapshot（四个指针 + af-plans/beta、stable 404 + 沿用 / 被替换对象 6 + 38 个新键 404）、absent（42）、上传后 online（42 + 6）、channels（6）；
  4 pointer_r2v39.py：prepare → dev（gate / 写 / readback / 预检）→ af-dev（gate / If-Match 覆盖 / readback / 预检）→ report；顺序门禁、预检不过 → 3 → 回滚（写回原文）→ 停；
    beta / stable 被动过 → 1；af-plans/stable 被新建 → 1；r9g 轨道 / 形变包描述对象缺 → readback 3；prepare 时新对象缺一个 → 1。
  python tools/airflare-r2-v39/publish/test_publish.py      # 最后一行 {"passed": N, "total": N, "failed": []}；退出码 0
渲染机要先 git fetch origin codex/af-dev-r6-r2（形变包原字节从 98a97b50 取）。
"""
import copy, hashlib, json, os, py_compile, re, shutil, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
PY = sys.executable
RES = []
AF = "breaking-airflare"
PUB_AT = "2026-11-30" + "T09:00:00+08:00"
OLD_TRACK_KEY = f"pack/r2-v1/media/{AF}/r2-v33/{AF}.track.json"
OLD_TRACK_PATH = "tools/v5/breaking/release/breaking-airflare-r9f.json"
OLD_LOOP_KEY = f"pack/r2-v1/media/{AF}/r2-v35/{AF}.loop-track.json"
OLD_LOOP_PATH = "tools/airflare-loop/breaking-airflare-r9f-loop.json"
TRACK_REPO = "tools/airflare-r2-v39/track/breaking-airflare-r9g.json"
LOOP_REPO = "tools/airflare-r2-v39/loop/breaking-airflare-r9g-loop.json"
TRACK_KEY = f"pack/r2-v1/media/{AF}/r2-v39/{AF}.track.json"
LOOP_KEY = f"pack/r2-v1/media/{AF}/r2-v39/{AF}.loop-track.json"
TRACK_SHA, LOOP_SHA = "2d2a4011ce3766860af98edf652ffd0cbaa0b496e5624d4a3afc7951bb75939a", "31441f4b7a2d48a1e0e252801f449e60e02dad0eadf4eec199803b7f79ae80a2"
AFP_KEY = "pack/r2-v1/plans/af-plans-r1/af-plans.json"
AFP_PATH = "tools/airflare-r2-v34/publish/af-plans-r1/af-plans.json"
PLANS5 = "tools/airflare-r2-v35/publish/base-plans-r5/"
BASE_COMMIT = "02301a7f50375bdcb9466604137702d1419469a1"   # origin/codex/airflare-r2-v38-publish（本分支起点）
DEFORM_COMMIT = "98a97b50a9d7adef74fabad79be85beff3f44766"
DEFORM_DIR = "tools/body-deform-r1/af-dev-r6-r2/"
OBJ_PREFIX = "pack/r2-v1/media/breaking-airflare/r2-v39/af-dev-r6-r2/"
CAT_PREFIX = "media/breaking-airflare/r2-v39/af-dev-r6-r2/"
EXPECT_DEFORMATION = {"path": CAT_PREFIX + "af-r6-deformation.json", "bytes": 9718, "sha256": "dce720575d30422b6b68f5511c2b1d117d67af9abdb2a4f1617d2000e4af55c6",
                      "assetName": "af-r6-deformation.json", "contentType": "application/json",
                      "downloadUrl": "https://media.uuugk.win/pack/r2-v1/" + CAT_PREFIX + "af-r6-deformation.json", "status": "ready"}
R6R1_COMMIT, R6R1_DIR = "be1f8fa4660c8c44156dbbe66f711f6bf7ab14b6", "tools/body-deform-r1/af-dev-r6-r1/"
PREV_DEFORMATION = {"path": "media/breaking-airflare/r2-v38/af-dev-r6-r1/af-r6-deformation.json", "bytes": 9718, "sha256": "4d9d281e1d9de22e49605a2a98af16876308cc4da038c358b7dafb0845fabe3b",
                    "assetName": "af-r6-deformation.json", "contentType": "application/json",
                    "downloadUrl": "https://media.uuugk.win/pack/r2-v1/media/breaking-airflare/r2-v38/af-dev-r6-r1/af-r6-deformation.json", "status": "ready"}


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
def blob(rel, rev="HEAD"): return git("cat-file", "blob", f"{rev}:{rel}").stdout


def main():
    t = tempfile.mkdtemp(prefix="af39-test-")
    S = os.path.join(HERE, "{}")
    B = S.format("build_r2_v39.py"); VF = S.format("verify_r2_v39.py"); PT = S.format("pointer_r2v39.py")
    PUBD = "tools/airflare-r2-v39/publish/"
    # ---- 0
    for f in sorted(os.listdir(HERE)):
        if f.endswith(".py"):
            try: py_compile.compile(os.path.join(HERE, f), doraise=True); ok(f"0 compile {f}", True)
            except Exception as e: ok(f"0 compile {f}", False, str(e))
    imp = subprocess.run([PY, "-c", "import sys;sys.path.insert(0,sys.argv[1]);import build_r2_v39,verify_r2_v39,pointer_r2v39,gitbytes", HERE],
                         cwd=ROOT, capture_output=True, text=True, encoding="utf-8", errors="replace")
    ok("0 import all", imp.returncode == 0, imp.stderr[-300:])
    for card in ("PUBLISH-R2-V39.md", "POINTER-R2-V39-DEV.md"):
        txt = open(os.path.join(HERE, card), encoding="utf-8").read()
        names = set(re.findall(r"\$([A-Za-z_][A-Za-z0-9_]*)", txt)) - {"env", "LASTEXITCODE", "true", "false"}
        low = {}
        for n in names: low.setdefault(n.lower(), set()).add(n)
        clash = {k: sorted(v) for k, v in low.items() if len(v) > 1}
        ok(f"0 {card} no case-only variable clash", not clash, clash)
        stale = [x for x in ("pointer_r2v38.py", "build_r2_v38.py", "verify_r2_v38.py", "af38_preflight_test.dart", "airflare-r2-v38-upload", "airflare-r2-v38-pointer", "AF38_MODE",
                             "plans38_preflight", "afplans38_preflight", "AF38_PREFLIGHT", "AF38_ORIGIN", "codex/body-deform-r1") if x in txt]
        ok(f"0 {card} no stale r2-v38 tool paths", not stale, stale)
    anc = git("merge-base", "--is-ancestor", BASE_COMMIT, "HEAD")
    ok("0 HEAD contains r2-v38 publish commit 02301a7f", anc.returncode == 0)
    chg = subprocess.run(["git", "diff", "--name-only", BASE_COMMIT, "--"], cwd=ROOT, capture_output=True, text=True).stdout.split()
    extra_ok = {"tools/airflare-loop/make_loop.py"}
    ok("0 only tools/airflare-r2-v39/ (+ make_loop.py params) changed since 02301a7f", chg and all(x.startswith("tools/airflare-r2-v39/") or x in extra_ok for x in chg),
       [x for x in chg if not x.startswith("tools/airflare-r2-v39/") and x not in extra_ok])
    ok("0 deformation commit fetched", git("cat-file", "-e", DEFORM_COMMIT + "^{commit}").returncode == 0, "git fetch origin codex/af-dev-r6-r2")
    sys.path.insert(0, HERE)
    import build_r2_v39 as BM
    F = json.loads(blob(PUBD + "airflare-r2v39-fields.json"))
    ok("0 base / live-before / plans bytes", sha(blob(PUBD + "base-r2-v38/catalog.json")) == BM.SRC_CATALOG_SHA and len(blob(PUBD + "base-r2-v38/catalog.json")) == 6319357
       and sha(blob(PUBD + "base-r2-v38/catalog/catalog.json")) == BM.SRC_SEMANTIC_SHA
       and sha(blob(PUBD + "live-before/dev-pointer.json")) == BM.SRC_DEV_SHA and sha(blob(PUBD + "live-before/af-dev-pointer.json")) == BM.SRC_AFDEV_SHA
       and sha(blob(PUBD + "live-before/beta-pointer.json")) == sha(blob(PUBD + "live-before/stable-pointer.json")) == BM.SRC_BETA_SHA
       and sha(blob(AFP_PATH)) == BM.AF_PLANS["sha256"] and sha(blob(PLANS5 + "flare-plans.json")) == BM.PLANS_SHA
       and sha(blob(PLANS5 + "flare-plan-voice-r4.manifest.json")) == BM.PV_SHA)
    man = json.loads(blob(DEFORM_DIR + "manifest.json", DEFORM_COMMIT))
    gb = {f["path"]: blob(DEFORM_DIR + f["path"], DEFORM_COMMIT) for f in F["deformation"]["files"]}
    ok("0 deformation package 36 git blobs = fields = manifest", len(gb) == 36 and all((len(gb[f["path"]]), sha(gb[f["path"]])) == (f["bytes"], f["sha256"]) for f in F["deformation"]["files"])
       and [{k: f[k] for k in ("path", "bytes", "sha256", "contentType")} for f in man["files"]] == F["deformation"]["files"]
       and sum(len(b) for b in gb.values()) == 8359166 and sha(blob(DEFORM_DIR + "manifest.json", DEFORM_COMMIT)) == BM.DEFORM_MANIFEST_SHA)
    ok("0 fields = constants", F["deformation"]["descriptor"] == BM.DEFORMATION == EXPECT_DEFORMATION and list(F["deformation"]["descriptor"]) == BM.DEF_KEYS
       and man["catalogExample"]["addition"]["motionTrack"]["deformation"] == EXPECT_DEFORMATION
       and man["publication"]["proposedObjectKeyPrefix"] == OBJ_PREFIX and BM.R6R1_COMMIT == R6R1_COMMIT and BM.PREV_DEFORMATION == PREV_DEFORMATION == F["deformation"]["previousDescriptor"]
       and F["afPlans"]["sha256"] == BM.AF_PLANS["sha256"] and F["deformation"]["objectKeyPrefix"] == OBJ_PREFIX == BM.OBJ_PREFIX and F["deformation"]["sourceCommit"] == DEFORM_COMMIT
       and [c_["path"] for c_ in F["fieldChanges"]] == BM.CHANGED_PATHS and len(BM.CHANGED_PATHS) == 35)
    db6 = gb["af-r6-deformation.json"]
    ok("0 r6-r2 descriptor has no URL / pack prefix (relative package paths only)", b"http" not in db6 and b"r2-v3" not in db6 and b"pack/" not in db6 and json.loads(db6)["pathBase"] == "packageRoot"
       and json.loads(db6)["version"] == "af-dev-r6-r2")
    r1m = {f["path"]: f for f in json.loads(blob(R6R1_DIR + "manifest.json", R6R1_COMMIT))["files"]}
    same = sorted(p_ for p_ in gb if p_ in r1m and (r1m[p_]["bytes"], r1m[p_]["sha256"]) == (len(gb[p_]), sha(gb[p_])))
    added = sorted(p_ for p_ in gb if p_ not in r1m)
    ok("0 vs r6-r1: 27 identical (model / hair / surface / runtime), 6 added = r9g full + loop source / helper", len(same) == 27 and all(x in same for x in (
        "assets/af-r5-coach-palm.glb", "assets/af-r5-hair-v3r5.glb", "assets/af-r6-surface.zst", "runtime/index.mjs")) and all("r9g" in x for x in added) and len(added) == 6, (same, added))
    tb, lb = blob(TRACK_REPO), blob(LOOP_REPO)
    ok("0 r9g / r9g-loop-r1 repo bytes = package full / loop sources", sha(tb) == TRACK_SHA and sha(lb) == LOOP_SHA
       and gb["assets/breaking-airflare-r9g-r5.source.json"] == tb and gb["assets/breaking-airflare-r9g-loop-r1-r5.source.json"] == lb)
    lt = subprocess.run([PY, os.path.join(ROOT, "tools/airflare-r2-v39/loop/test_loop_r9g.py")], cwd=ROOT, capture_output=True, text=True, encoding="utf-8", errors="replace")
    ok("0 loop derivation checks (test_loop_r9g.py)", lt.returncode == 0, lt.stdout[-400:])
    head = git("rev-parse", "HEAD").stdout.decode().strip()
    base = jload(os.path.join(HERE, "base-r2-v38", "catalog.json"))
    old = next(x for x in base["actions"] if x["id"] == AF)
    # ---- 1 build
    P = os.path.join(t, "pack")
    c, j = run([B, "--out", P, "--source-commit", "abc"]); ok("1 build refuses short source commit", c != 0, j)
    c, j = run([B, "--out", P, "--source-commit", head, "--published-at", PUB_AT])
    ok("1 build ok", c == 0 and j.get("ok") and j.get("uploadFiles") == 42 and j.get("mediaFiles") == 38 and j.get("mediaBytes") == 687330 + 262903 + 8359166 and j.get("untouched") == 299
       and j.get("changed") == 1 and j.get("revertEqualsPrev") is True and j.get("changedFields") == 35 and j["afPlans"]["kept"] and j["afPlans"]["minCatalogPack"] == "r2-v34"
       and j["package"] == {"commit": "98a97b50", "files": 36, "distinctRefs": 29, "vsR6R1": {"identical": 27, "changed": 3, "added": 6, "r6r1Only": 6}}, j)
    ok("1 no channels / plans dir", all(not os.path.exists(os.path.join(P, d)) for d in ("channels", "plans")))
    plan = jload(os.path.join(P, "plan.json"))
    order = [f["path"] for f in F["deformation"]["files"] if f["path"] != "af-r6-deformation.json"] + ["af-r6-deformation.json"]
    ok("1 plan = track + loop + 36 deformation (descriptor last) + 4 catalog", [e["kind"] for e in plan] == ["track", "loop-track"] + ["deformation"] * 36 + ["catalog"] * 4
       and [e["objectKey"] for e in plan] == [TRACK_KEY, LOOP_KEY] + [OBJ_PREFIX + x for x in order] + [f"pack/r2-v39/{n}" for n in ("catalog.json", "catalog/catalog.json", "report.json", "media-receipts.json")],
       [e["objectKey"] for e in plan][-6:])
    ok("1 plan media entries = git bytes on disk, contentType from manifest",
       open(plan[0]["source"], "rb").read() == tb and open(plan[1]["source"], "rb").read() == lb and plan[0]["contentType"] == plan[1]["contentType"] == "application/json"
       and all(open(e["source"], "rb").read() == gb[e["packagePath"]] and e["path"] == CAT_PREFIX + e["packagePath"] and e["source"].replace(os.sep, "/").endswith(e["path"])
               and e["contentType"] == next(f["contentType"] for f in F["deformation"]["files"] if f["path"] == e["packagePath"]) for e in plan[2:38]))
    rec = jload(os.path.join(P, "media-receipts.json"))
    ok("1 media-receipts = 38 plan entries without source", rec == [{k: v for k, v in e.items() if k != "source"} for e in plan[:38]])
    cat = jload(os.path.join(P, "catalog.json"))
    ok("1 299 byte-identical", sum(dump(x) == dump(y) for x, y in zip(cat["actions"], base["actions"])) == 299)
    new = next(x for x in cat["actions"] if x["id"] == AF)
    new2 = copy.deepcopy(new)
    for c_ in F["fieldChanges"]: BM.set_path(new2, c_["path"], copy.deepcopy(c_["old"]))
    ok("1 af only the 35 fieldChanges (same keys / order)", dump(new2) == dump(old) and list(new["motionTrack"]) == list(old["motionTrack"]) == BM.MT_KEYS
       and list(new["motionTrack"]["loop"]) == list(old["motionTrack"]["loop"]) and BM.diff_paths(new, old, set(BM.CHANGED_PATHS)) == BM.CHANGED_PATHS)
    mt, lp_ = new["motionTrack"], new["motionTrack"]["loop"]
    dfm = mt["deformation"]
    ok("1 deformation exact JSON + key order", dfm == EXPECT_DEFORMATION and list(dfm) == BM.DEF_KEYS, dfm)
    ok("1 main track descriptor = r9g object", (mt["path"], mt["downloadUrl"], mt["bytes"], mt["sha256"], mt["revision"]) ==
       (f"media/{AF}/r2-v39/{AF}.track.json", "https://media.uuugk.win/" + TRACK_KEY, 687330, TRACK_SHA, "r9g")
       and mt["source"] == {"revision": "r9g", "path": TRACK_REPO, "branch": "codex/airflare-r2-v39-publish", "commit": BM.TRACK_COMMIT, "md5": "c38ee12d13caf82b13477f81696b965f",
                            "previewUrl": None, "replaces": {"revision": "r9f", "path": f"media/{AF}/r2-v33/{AF}.track.json",
                                                             "sha256": "5cdead11b0a3d8614b885350292c6cef121994399c758a322e6bdebd785c1351", "bytes": 686997}}, mt["source"])
    ok("1 loop descriptor = r9g-loop-r1 object (segments / videoMapping / phases / closure numbers unchanged)",
       (lp_["path"], lp_["downloadUrl"], lp_["bytes"], lp_["sha256"], lp_["revision"], lp_["frames"], lp_["source"]["range"], lp_["source"]["sha256"], lp_["source"]["path"]) ==
       (f"media/{AF}/r2-v39/{AF}.loop-track.json", "https://media.uuugk.win/" + LOOP_KEY, 262903, LOOP_SHA, "r9g-loop-r1", 248, [246, 493], TRACK_SHA, f"media/{AF}/r2-v39/{AF}.track.json")
       and all(dump(lp_[k]) == dump(old["motionTrack"]["loop"][k]) for k in ("segments", "videoMapping", "phases", "approval", "endpoint", "skeleton"))
       and lp_["closure"]["alphaDeg"] == old["motionTrack"]["loop"]["closure"]["alphaDeg"] == 33.6392 and lp_["generator"]["commit"] == BM.TRACK_COMMIT
       and lp_["seamQuality"] == json.loads(lb)["loop"]["seamQuality"]["loop"])
    ok("1 markers / segments / phaseCovers / onboarding / videoMapping / files unchanged", all(dump(mt[k]) == dump(old["motionTrack"][k]) for k in
       ("markers", "segments", "phaseCovers", "onboardingFigure", "phases", "videoMapping", "camera", "skeleton", "fps", "frames", "durationSeconds", "laps"))
       and new["files"] == old["files"] and new["rhythm"] == old["rhythm"] and new["source"] == old["source"])
    raw38 = blob(PUBD + "base-r2-v38/catalog.json")
    back = copy.deepcopy(cat); ba = next(x for x in back["actions"] if x["id"] == AF)
    for c_ in F["fieldChanges"]: BM.set_path(ba, c_["path"], copy.deepcopy(c_["old"]))
    for k in ("pack", "id", "sourceCommit", "previousPack"): back[k] = base[k]
    for k in ("version", "note"): back["mediaDistribution"][k] = base["mediaDistribution"][k]
    ok("1 revert (fieldChanges old + pack ids back) = r2-v38 bytes", dump(back) == raw38)
    ok("1 top-level", cat["pack"] == "r2-v39" and cat["id"] == "app-pack-r2-v39" and cat["previousPack"] == "r2-v38" and cat["sourceCommit"] == head
       and cat["mediaDistribution"]["version"] == "posehub-app-pack-r2-v39" and cat["mediaDistribution"]["note"].startswith("r2-v39：")
       and cat["mediaDistribution"]["mediaFiles"] == base["mediaDistribution"]["mediaFiles"] and cat["mediaDistribution"]["motionTrackFiles"] == base["mediaDistribution"]["motionTrackFiles"]
       and cat["sourceRuns"] == base["sourceRuns"] and cat["semanticCatalog"] == base["semanticCatalog"] and new["packRevision"] == new["mediaRevision"] == "r2-v35"
       and all(f["path"].startswith(f"media/{AF}/r2-v35/") for f in new["files"].values()) and "segments" in new["motionTrack"]["loop"])
    ok("1 semantic unchanged", open(os.path.join(P, "catalog", "catalog.json"), "rb").read() == blob(PUBD + "base-r2-v38/catalog/catalog.json"))
    rep = jload(os.path.join(P, "report.json"))
    ptr = jload(os.path.join(P, "pointer-preview.json")); ptra = jload(os.path.join(P, "pointer-preview-af.json"))
    dev0 = jload(os.path.join(HERE, "live-before", "dev-pointer.json")); af0 = jload(os.path.join(HERE, "live-before", "af-dev-pointer.json"))
    ok("1 pointer previews", ptr["pack"] == "r2-v39" and ptr["catalog_sha256"] == rep["catalog"]["sha256"]
       and {k: v for k, v in ptr.items() if k not in BM.PTR_CHANGED} == {k: v for k, v in dev0.items() if k not in BM.PTR_CHANGED}
       and {k: v for k, v in ptra.items() if k not in BM.PTR_CHANGED} == {k: v for k, v in af0.items() if k not in BM.PTR_CHANGED}
       and list(ptra) == list(ptr) and {k: v for k, v in ptra.items() if k != "plans"} == {k: v for k, v in ptr.items() if k != "plans"} and ptra["plans"] == af0["plans"])
    ok("1 local af-plans copy (not uploaded)", open(os.path.join(P, "af-plans/af-plans-r1/af-plans.json"), "rb").read() == blob(AFP_PATH) and AFP_KEY not in [e["objectKey"] for e in plan])
    ok("1 report", rep["kind"] == "track-loop-deformation-replace" and rep["newMediaObjects"] == 38 and rep["revertEqualsPrev"] is True
       and rep["changedKeys"] == [f"{AF}.{p_}" for p_ in BM.CHANGED_PATHS] and rep["receipts"] == {"files": 38, "totalBytes": 9309399} and rep["deformation"] == EXPECT_DEFORMATION
       and rep["deformationReplaced"] == PREV_DEFORMATION and rep["track"]["sha256"] == TRACK_SHA and rep["loop"]["sha256"] == LOOP_SHA
       and rep["deformationPackage"]["fullSourceIsTrack"] and rep["deformationPackage"]["loopSourceIsLoop"] and rep["trackChecks"]["loopFrameDiffs"] == 90)
    cs, cb = rep["catalog"]["sha256"], rep["catalog"]["bytes"]
    c, j = run([B, "--out", P, "--source-commit", head, "--published-at", PUB_AT]); ok("1 rebuild into same dir (media present, identical) ok, same sha", c == 0 and j["catalog"]["sha256"] == cs, j)
    P2 = os.path.join(t, "rebuild")
    c, j = run([B, "--out", P2, "--source-commit", head, "--published-at", PUB_AT]); ok("1 rebuild same sha", c == 0 and j["catalog"]["sha256"] == cs, j)
    P3 = os.path.join(t, "rebuild-foreign"); os.makedirs(os.path.join(P3, "media", "x")); open(os.path.join(P3, "media", "x", "y.bin"), "wb").write(b"1")
    c, j = run([B, "--out", P3, "--source-commit", head, "--published-at", PUB_AT]); ok("1 build refuses foreign file under media/", c != 0 and not os.path.exists(os.path.join(P3, "catalog.json")), j)
    P4 = os.path.join(t, "rebuild-diff"); shutil.copytree(P, P4)
    open(os.path.join(P4, *(f"media/{AF}/r2-v39/{AF}.loop-track.json").split("/")), "ab").write(b" ")
    c, j = run([B, "--out", P4, "--source-commit", head, "--published-at", PUB_AT]); ok("1 build refuses existing media file with different bytes", c != 0, j)
    P5 = os.path.join(t, "rebuild-ch"); os.makedirs(os.path.join(P5, "channels"))
    c, j = run([B, "--out", P5, "--source-commit", head, "--published-at", PUB_AT]); ok("1 build refuses out dir with channels/", c != 0 and not os.path.exists(os.path.join(P5, "catalog.json")), j)
    # load_deformation / load_tracks / check_new_values 篡改（进程内）
    orig_blob = BM.blob

    def dbad(label, fF=None, fB=None, tb_=None, lb_=None):
        F2 = copy.deepcopy(F)
        if fF: fF(F2)
        if fB:
            BM.blob = lambda p_, rev="HEAD": fB(p_, orig_blob(p_, rev))
        pr = []
        try: BM.load_deformation(F2, pr, tb_ if tb_ is not None else tb, lb_ if lb_ is not None else lb)
        except SystemExit as e: pr.append(str(e))
        finally: BM.blob = orig_blob
        ok(f"1 load_deformation refuses {label}", pr, pr[:3])
    pr0 = []; BM.load_deformation(F, pr0, tb, lb); ok("1 load_deformation clean", not pr0, pr0)
    dbad("glb byte flipped", fB=lambda p_, b: (b[:-1] + bytes([b[-1] ^ 1])) if p_.endswith("af-r5-coach-palm.glb") else b)
    dbad("runtime module CRLF", fB=lambda p_, b: b.replace(b"\n", b"\r\n") if p_.endswith("runtime/toon.mjs") else b)
    dbad("deformation json changed", fB=lambda p_, b: b.replace(b'"af-dev-r6-r2"', b'"af-dev-r6-r1"') if p_.endswith("af-r6-deformation.json") else b)
    dbad("surface table byte flipped", fB=lambda p_, b: (b[:-1] + bytes([b[-1] ^ 1])) if p_.endswith("assets/af-r6-surface.zst") else b)
    dbad("deformation json with absolute url", fB=lambda p_, b: b.replace(b'"pathBase": "packageRoot"', b'"pathBase": "https://media.uuugk.win/pack/r2-v1/media/breaking-airflare/r2-v39/af-dev-r6-r2/"') if p_.endswith("af-r6-deformation.json") else b)
    dbad("manifest changed", fB=lambda p_, b: b + b" " if p_.endswith("manifest.json") else b)
    dbad("loop helper json changed", fB=lambda p_, b: b.replace(b'"frames": 248', b'"frames": 247') if p_.endswith("r9g-loop-r1-r5.helper.json") else b)
    dbad("published track is r9f (helper mismatch)", tb_=blob(OLD_TRACK_PATH))
    dbad("published loop is r9f loop (helper mismatch)", lb_=blob(OLD_LOOP_PATH))
    dbad("fields descriptor sha", fF=lambda F2: F2["deformation"]["descriptor"].update(sha256="0" * 64))
    dbad("fields descriptor key order", fF=lambda F2: F2["deformation"].update(descriptor={k: F2["deformation"]["descriptor"][k] for k in reversed(BM.DEF_KEYS)}))
    dbad("fields file list drops one", fF=lambda F2: F2["deformation"]["files"].pop())
    dbad("fields prefix", fF=lambda F2: F2["deformation"].update(objectKeyPrefix="pack/r2-v1/media/breaking-airflare/r2-v38/af-dev-r6-r2/"))
    pr0 = []; BM.load_tracks(F, pr0); ok("1 load_tracks clean", not pr0, pr0)

    def tbad(label, fF=None, fB=None):
        F2 = copy.deepcopy(F)
        if fF: fF(F2)
        if fB: BM.blob = lambda p_, rev="HEAD": fB(p_, orig_blob(p_, rev))
        pr = []
        try: BM.load_tracks(F2, pr)
        except SystemExit as e: pr.append(str(e))
        finally: BM.blob = orig_blob
        ok(f"1 load_tracks refuses {label}", pr, pr[:3])
    tbad("track bytes changed", fB=lambda p_, b: b.replace(b'"fps":120', b'"fps":121', 1) if p_.endswith("breaking-airflare-r9g.json") else b)
    tbad("loop bytes changed", fB=lambda p_, b: b + b" " if p_.endswith("breaking-airflare-r9g-loop.json") else b)
    tbad("fields track sha", fF=lambda F2: F2["tracks"]["track"].update(sha256="0" * 64))
    tbad("fields loop path", fF=lambda F2: F2["tracks"]["loop"].update(path=OLD_LOOP_KEY[len("pack/r2-v1/"):]))
    _, _, ti = BM.load_tracks(F, [])

    def cbad(label, fF):
        F2 = copy.deepcopy(F); fF(F2); pr = []
        try: BM.check_new_values(F2, old, pr, ti["loopDoc"])
        except (KeyError, TypeError) as e: pr.append(str(e))
        ok(f"1 check_new_values refuses {label}", pr, pr[:3])
    pr0 = []; BM.check_new_values(F, old, pr0, ti["loopDoc"]); ok("1 check_new_values clean", not pr0, pr0)
    fc = lambda F2, p_: next(c_ for c_ in F2["fieldChanges"] if c_["path"] == p_)
    cbad("loop revision r9g-loop-r2", lambda F2: fc(F2, "motionTrack.loop.revision").update(new="r9g-loop-r2"))
    cbad("track sha", lambda F2: fc(F2, "motionTrack.sha256").update(new="0" * 64))
    cbad("old value not live", lambda F2: fc(F2, "motionTrack.bytes").update(old=1))
    cbad("extra path loop.segments.revision", lambda F2: F2["fieldChanges"].append({"path": "motionTrack.loop.segments.revision", "old": "r9f-loop-r1", "new": "r9g-loop-r1"}))
    cbad("dropped path previewUrl", lambda F2: F2.update(fieldChanges=[c_ for c_ in F2["fieldChanges"] if c_["path"] != "motionTrack.source.previewUrl"]))
    cbad("seamQuality not from loop file", lambda F2: fc(F2, "motionTrack.loop.seamQuality.typRotMeanDeg").update(new=1.5))
    cbad("frameMap text other than r9f->r9g", lambda F2: fc(F2, "motionTrack.loop.frameMap.rule").update(new="循环帧 i ↔ r9g 帧 246+i"))
    # ---- 2 verify
    c, j = run([VF, "--dry-run", os.path.join(P, "catalog.json")]); ok("2 dry-run", c == 0, j)
    c, j = run([VF, "local", os.path.join(P, "catalog.json")]); ok("2 local", c == 0 and j.get("checked") == 44, j)
    PL = os.path.join(t, "pack-tamper"); shutil.copytree(P, PL); open(os.path.join(PL, "report.json"), "ab").write(b" ")
    c, j = run([VF, "local", os.path.join(PL, "catalog.json")]); ok("2 local report tampered after plan fails", c == 1, j)
    PL2 = os.path.join(t, "pack-tamper2"); shutil.copytree(P, PL2); open(os.path.join(PL2, *(CAT_PREFIX + "assets/af-r5-r7-solver.wasm").split("/")), "ab").write(b"\0")
    c, j = run([VF, "local", os.path.join(PL2, "catalog.json")]); ok("2 local media file tampered fails", c == 1, j)
    PL3 = os.path.join(t, "pack-tamper3"); shutil.copytree(P, PL3); open(os.path.join(PL3, *(CAT_PREFIX + "manifest.json").split("/")), "wb").write(b"{}")
    c, j = run([VF, "local", os.path.join(PL3, "catalog.json")]); ok("2 local extra file under media fails", c == 1, j)

    def afm(fn):
        def f(cj): fn(next(x for x in cj["actions"] if x["id"] == AF))
        return f
    for lab, fn in (("deformation sha", afm(lambda a: a["motionTrack"]["deformation"].update(sha256="0" * 64))),
                    ("deformation missing", afm(lambda a: a["motionTrack"].pop("deformation"))),
                    ("deformation still r6-r1", afm(lambda a: a["motionTrack"].update(deformation=dict(PREV_DEFORMATION)))),
                    ("deformation path r2-v38 prefix", afm(lambda a: a["motionTrack"]["deformation"].update(path=a["motionTrack"]["deformation"]["path"].replace("r2-v39", "r2-v38")))),
                    ("deformation extra key", afm(lambda a: a["motionTrack"]["deformation"].update(width=1))),
                    ("deformation not last", afm(lambda a: a["motionTrack"].update({"loop": a["motionTrack"].pop("loop")}))),
                    ("track still r9f object", afm(lambda a: a["motionTrack"].update(path=f"media/{AF}/r2-v33/{AF}.track.json"))),
                    ("track sha", afm(lambda a: a["motionTrack"].update(sha256="0" * 64))),
                    ("track previewUrl restored", afm(lambda a: a["motionTrack"]["source"].update(previewUrl="https://x/anim/breaking-airflare-r9g.json"))),
                    ("loop still r9f-loop-r1 sha", afm(lambda a: a["motionTrack"]["loop"].update(sha256="a92269893eee861232a5e2a2f36248b990e05318c1c620e6cd0f532f6b4735b1"))),
                    ("loop segments changed", afm(lambda a: a["motionTrack"]["loop"]["segments"]["segments"][4].update(coverFrame=226))),
                    ("loop segments revision renamed", afm(lambda a: a["motionTrack"]["loop"]["segments"].update(revision="r9g-loop-r1"))),
                    ("loop videoMapping changed", afm(lambda a: a["motionTrack"]["loop"]["videoMapping"].update(coverVideoFrame=60))),
                    ("motionTrack segments revision renamed", afm(lambda a: a["motionTrack"]["segments"].update(revision="r9g"))),
                    ("rhythm changed", afm(lambda a: a["rhythm"].update(coverFrame=62))),
                    ("packRevision changed", afm(lambda a: a.update(packRevision="r2-v39"))),
                    ("sourceRevision changed", afm(lambda a: a.update(sourceRevision="breaking-airflare-r9g"))),
                    ("video path changed", afm(lambda a: a["files"]["video"].update(path=a["files"]["video"]["path"].replace("r2-v35", "r2-v39")))),
                    ("other action changed", lambda cj: cj["actions"][0].update(revision="x")),
                    ("voiceCommon changed", lambda cj: cj["voiceCommon"].update(revision="x")),
                    ("sourceRuns appended", lambda cj: cj["sourceRuns"].append({"batch": "x"})),
                    ("mediaFiles changed", lambda cj: cj["mediaDistribution"].update(mediaFiles=926)),
                    ("motionTrackFiles changed", lambda cj: cj["mediaDistribution"].update(motionTrackFiles=3)),
                    ("pack r2-v38", lambda cj: cj.update(pack="r2-v38"))):
        cj = jload(os.path.join(P, "catalog.json")); fn(cj); jsave(os.path.join(t, "bad.json"), cj)
        c, j = run([VF, "--dry-run", os.path.join(t, "bad.json")]); ok(f"2 structure {lab} fails", c == 1, j)
    # ---- 3 假线上
    O = os.path.join(t, "origin"); env = {"AF39_ORIGIN": O}
    for d in ("pack/channels/af-plans", "pack/r2-v38/catalog", "pack/r2-v1/plans/flare-plans-r5", "pack/r2-v1/plans/af-plans-r1", "pack/r2-v1/plan-voice/flare-plan-voice-r4",
              f"pack/r2-v1/media/{AF}/r2-v33", f"pack/r2-v1/media/{AF}/r2-v35"):
        os.makedirs(os.path.join(O, d))
    for ch in ("dev", "beta", "stable"): open(os.path.join(O, f"pack/channels/{ch}.json"), "wb").write(blob(PUBD + f"live-before/{ch}-pointer.json"))
    open(os.path.join(O, "pack/channels/af-plans/dev.json"), "wb").write(blob(PUBD + "live-before/af-dev-pointer.json"))
    open(os.path.join(O, "pack/r2-v38/catalog.json"), "wb").write(raw38)
    open(os.path.join(O, "pack/r2-v38/catalog/catalog.json"), "wb").write(blob(PUBD + "base-r2-v38/catalog/catalog.json"))
    open(os.path.join(O, "pack/r2-v1/plans/flare-plans-r5/flare-plans.json"), "wb").write(blob(PLANS5 + "flare-plans.json"))
    open(os.path.join(O, "pack/r2-v1/plan-voice/flare-plan-voice-r4/manifest.json"), "wb").write(blob(PLANS5 + "flare-plan-voice-r4.manifest.json"))
    r5k = os.path.join(O, "pack/r2-v1/" + PREV_DEFORMATION["path"]); os.makedirs(os.path.dirname(r5k)); open(r5k, "wb").write(blob(R6R1_DIR + "af-r6-deformation.json", R6R1_COMMIT))
    open(os.path.join(O, OLD_TRACK_KEY), "wb").write(blob(OLD_TRACK_PATH)); open(os.path.join(O, AFP_KEY), "wb").write(blob(AFP_PATH)); open(os.path.join(O, OLD_LOOP_KEY), "wb").write(blob(OLD_LOOP_PATH))
    snap = os.path.join(t, "channels-before.json")
    c, j = run([VF, "snapshot", snap, "--no-kept-stills"], env)
    ok("3 snapshot", c == 0 and j.get("packs") == {"dev": "r2-v38", "beta": "r2-v32", "stable": "r2-v32", "af-dev": BM.AFDEV_PACK} and j.get("r2v39Status") == 404
       and j.get("r2v40Status") == 404 and j.get("afOtherStatus") == {"beta.json": 404, "stable.json": 404} and j["plans"]["af-dev"] == "af-plans-r1" and len(j.get("reused") or {}) == 6
       and j.get("newMediaKeysAbsent") == 38, j)
    c, j = run([VF, "snapshot", snap, "--no-kept-stills"], env); ok("3 snapshot refuses overwrite", c == 1, j)
    open(os.path.join(O, "pack/channels/af-plans/beta.json"), "wb").write(b"{}")
    c, j = run([VF, "snapshot", os.path.join(t, "snap2.json"), "--no-kept-stills"], env); ok("3 snapshot af-plans/beta exists -> fail", c == 1, j)
    os.remove(os.path.join(O, "pack/channels/af-plans/beta.json"))
    keepd = open(os.path.join(O, "pack/channels/dev.json"), "rb").read(); open(os.path.join(O, "pack/channels/dev.json"), "wb").write(keepd.replace(b"r2-v38", b"r2-v35"))
    c, j = run([VF, "snapshot", os.path.join(t, "snap3.json"), "--no-kept-stills"], env); ok("3 snapshot dev moved -> fail", c == 1, j)
    open(os.path.join(O, "pack/channels/dev.json"), "wb").write(keepd)
    dk = os.path.join(O, plan[3]["objectKey"]); os.makedirs(os.path.dirname(dk), exist_ok=True); open(dk, "wb").write(b"x")
    c, j = run([VF, "snapshot", os.path.join(t, "snap4.json"), "--no-kept-stills"], env); ok("3 snapshot new key occupied -> fail", c == 1, j)
    c, j = run([VF, "absent", os.path.join(P, "catalog.json"), "--plan", os.path.join(P, "plan.json")], env); ok("3 absent with occupied key fails", c == 1, j)
    os.remove(dk)
    c, j = run([PT, "prepare", "--out", os.path.join(t, "ck"), "--pack-dir", P, "--expect-sha", cs, "--expect-bytes", str(cb), "--check-only", "--before-upload"], env)
    ok("3 pointer check-only before upload", c == 0 and j.get("wrote") is False, j)
    c, j = run([VF, "absent", os.path.join(P, "catalog.json"), "--plan", os.path.join(P, "plan.json")], env); ok("3 absent 42", c == 0 and j.get("checked") == 42, j)

    def up(entries, o_=None):
        for e in entries:
            d = os.path.join(o_ or O, e["objectKey"]); os.makedirs(os.path.dirname(d), exist_ok=True); shutil.copy(e["source"], d)
    up(plan[:39])
    c, j = run([VF, "online", os.path.join(P, "catalog.json"), "--plan", os.path.join(P, "plan.json"), "--spot", "0", "--no-reused"], env); ok("3 online partial fails", c == 1, j)
    up(plan)
    c, j = run([VF, "absent", os.path.join(P, "catalog.json"), "--plan", os.path.join(P, "plan.json")], env); ok("3 absent after upload fails", c == 1, j)
    c, j = run([VF, "online", os.path.join(P, "catalog.json"), "--plan", os.path.join(P, "plan.json"), "--spot", "0", "--no-kept-stills"], env)
    ok("3 online 42 + plans r5 + voice r4 + old r9f track + af-plans + old loop + r6-r1 descriptor = 48", c == 0 and j.get("checked") == 48, j)
    keep5 = open(r5k, "rb").read(); os.remove(r5k)
    c, j = run([VF, "online", os.path.join(P, "catalog.json"), "--plan", os.path.join(P, "plan.json"), "--spot", "0", "--no-kept-stills"], env); ok("3 online r6-r1 descriptor gone (overwritten / deleted) fails", c == 1, j)
    open(r5k, "wb").write(keep5)
    wk = os.path.join(O, OBJ_PREFIX + "assets/af-r5-hair-v3r5.glb"); keepw = open(wk, "rb").read(); open(wk, "wb").write(keepw[:-1])
    c, j = run([VF, "online", os.path.join(P, "catalog.json"), "--plan", os.path.join(P, "plan.json"), "--spot", "0", "--no-kept-stills"], env); ok("3 online truncated media fails", c == 1, j)
    open(wk, "wb").write(keepw)
    ok_ = os.path.join(O, OLD_TRACK_KEY); keepo = open(ok_, "rb").read(); open(ok_, "wb").write(tb)
    c, j = run([VF, "online", os.path.join(P, "catalog.json"), "--plan", os.path.join(P, "plan.json"), "--spot", "0", "--no-kept-stills"], env); ok("3 online old r9f object overwritten fails", c == 1, j)
    open(ok_, "wb").write(keepo)
    c, j = run([VF, "channels", os.path.join(P, "catalog.json"), "--before", snap], env); ok("3 channels unchanged (4 pointers + 2 af 404)", c == 0 and j.get("checked") == 6, j)
    # ---- 4 指针：dev → af-dev
    pre = ["--pack-dir", P, "--expect-sha", cs, "--expect-bytes", str(cb)]
    sdks = ("0.8.0", "1.0.1", "1.0.2", "1.0.3", "1.0.3-detail", "1.0.4"); psdks = sdks[2:]
    field = {"0.8.0": "0.8.0", "1.0.1": "1.0.1", "1.0.2": "1.0.2", "1.0.3": "1.0.3", "1.0.3-detail": "1.0.3", "1.0.4": "1.0.3"}
    import pointer_r2v39 as PM

    def logs(vdir, bad=None):
        ls, pls = [], []
        S_ = PM.St(vdir)
        for s_ in sdks:
            r = dict(PM.expect_pf(S_, "dev")); r.update(sdk=field[s_], guideSentences=616, baseGuideSentences=616, parsedActions=300, baseParsedActions=300)
            if bad == s_: r["deformationRefsOk"] = 23
            if bad == "parse" and s_ == "0.8.0": r["parsedActions"] = 299
            lp_ = os.path.join(vdir, "preflight", f"dev-{s_}.log")
            open(lp_, "w", encoding="utf-8").write(f"AF39_PREFLIGHT {json.dumps(r)}\nAF39_PREFLIGHT {json.dumps(r)}\n00:01 +1: All tests passed!\nFLUTTER_EXIT 0\n"); ls.append(lp_)
        for s_ in psdks:
            r = dict(PM.expect_plans_pf(S_, "dev")); r.update(sdk=field[s_], events=["pack.updated(pack: r2-v39, reason: null)", "plans.updated(pack: r2-v39, reason: null)"])
            lp_ = os.path.join(vdir, "preflight", f"dev-plans-{s_}.log")
            open(lp_, "w", encoding="utf-8").write(f"PLANS39_PREFLIGHT {json.dumps(r)}\n00:01 +1: All tests passed!\nFLUTTER_EXIT 0\n"); pls.append(lp_)
        return ["--log"] + ls + ["--plans-log"] + pls

    def aflog(vdir, bad=False):
        S_ = PM.St(vdir); r = dict(PM.expect_af_pf(S_)); r["events"] = ["pack.updated(pack: r2-v39, reason: null)", "plans.updated(pack: r2-v39, reason: null)"]
        if bad: r["deformationTracksMatchCatalog"] = False
        lp_ = os.path.join(vdir, "preflight", "af-dev-1.0.4.log")
        open(lp_, "w", encoding="utf-8").write(f"AFPLANS39_PREFLIGHT {json.dumps(r)}\n00:01 +1: All tests passed!\nFLUTTER_EXIT 0\n")
        return ["--log", lp_]

    def write(o, ch, src):
        dst = os.path.join(o, PM.KEY[ch]); os.makedirs(os.path.dirname(dst), exist_ok=True); shutil.copy(src, dst)
    V = os.path.join(t, "ptr")
    c, j = run([PT, "prepare", "--out", V, "--pack-dir", P, "--expect-sha", "0" * 64, "--expect-bytes", str(cb)], env); ok("4 prepare wrong sha fails", c == 1, j)
    mk = os.path.join(O, plan[7]["objectKey"]); keepm = open(mk, "rb").read(); os.remove(mk)
    c, j = run([PT, "prepare", "--out", V] + pre, env); ok("4 prepare with one new object missing fails", c == 1 and not os.path.exists(os.path.join(V, "state.json")), j)
    open(mk, "wb").write(keepm)
    c, j = run([PT, "prepare", "--out", V] + pre, env)
    ok("4 prepare", c == 0 and j.get("next") == "gate dev" and j["channels"]["af-dev"]["before"] == BM.SRC_AFDEV_SHA[:12] and j["channels"]["dev"]["before"] == "9e7906bf2498", j)
    nd, na = jload(os.path.join(V, "channels", "dev.json")), jload(os.path.join(V, "channels", "af-dev.json"))
    ok("4 new dev pointer (5 keys, plans r5 kept)", nd["pack"] == "r2-v39" and nd["catalog_sha256"] == cs and nd["catalog_bytes"] == cb and nd["plans"] == dev0["plans"] and list(nd) == list(dev0)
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
    V2 = os.path.join(t, "ptr-bad"); shutil.copytree(V, V2); O2 = os.path.join(t, "origin2"); shutil.copytree(O, O2); env2 = {"AF39_ORIGIN": O2}
    c, j = run([PT, "preflight", "dev", "--out", V2] + logs(V2, bad="1.0.1"), env2); ok("4b preflight dev bad deformation refs -> 3", c == 3, j)
    write(O2, "dev", os.path.join(V2, "rollback", "dev.json"))
    c, j = run([PT, "rollback-verify", "dev", "--out", V2], env2); ok("4b rollback-verify dev (original bytes back)", c == 0 and j.get("stillOnNew") == [], j)
    c, j = run([PT, "gate", "af-dev", "--out", V2], env2); ok("4b gate af-dev after dev rollback refused", c == 2, j)
    V5 = os.path.join(t, "ptr-parse"); shutil.copytree(V, V5)
    c, j = run([PT, "preflight", "dev", "--out", V5] + logs(V5, bad="parse"), env); ok("4b preflight dev old SDK parses 299 -> 3", c == 3, j)
    c, j = run([PT, "preflight", "dev", "--out", V] + logs(V), env); ok("4 preflight dev", c == 0 and j.get("next") == "gate af-dev", j)
    c, j = run([PT, "gate", "af-dev", "--out", V], env)
    ok("4 gate af-dev (If-Match overwrite)", c == 0 and j.get("objectKey") == "pack/channels/af-plans/dev.json" and "If-Match" in j.get("mode", ""), j)
    keepb = open(os.path.join(O, "pack/channels/beta.json"), "rb").read()
    open(os.path.join(O, "pack/channels/beta.json"), "wb").write(keepb.replace(b'"r2-v32"', b'"r2-v39"'))
    c, j = run([PT, "gate", "af-dev", "--out", V], env); ok("4 gate af-dev with beta tampered -> 1", c == 1, j)
    open(os.path.join(O, "pack/channels/beta.json"), "wb").write(keepb)
    keeps = open(os.path.join(O, "pack/channels/stable.json"), "rb").read()
    open(os.path.join(O, "pack/channels/stable.json"), "wb").write(keeps + b" ")
    c, j = run([PT, "gate", "af-dev", "--out", V], env); ok("4 gate af-dev with stable tampered -> 1", c == 1, j)
    open(os.path.join(O, "pack/channels/stable.json"), "wb").write(keeps)
    open(os.path.join(O, "pack/channels/af-plans/stable.json"), "wb").write(b"{}")
    c, j = run([PT, "gate", "af-dev", "--out", V], env); ok("4 gate af-dev with af-plans/stable created -> 1", c == 1, j)
    os.remove(os.path.join(O, "pack/channels/af-plans/stable.json"))
    V3 = os.path.join(t, "ptr-afbad"); shutil.copytree(V, V3); O3 = os.path.join(t, "origin3"); shutil.copytree(O, O3); env3 = {"AF39_ORIGIN": O3}
    write(O3, "af-dev", os.path.join(V3, "channels", "af-dev.json"))
    c, j = run([PT, "readback", "af-dev", "--out", V3], env3); ok("4c readback af-dev", c == 0, j)
    c, j = run([PT, "preflight", "af-dev", "--out", V3] + aflog(V3, bad=True), env3); ok("4c preflight af-dev bad -> 3", c == 3, j)
    write(O3, "af-dev", os.path.join(V3, "rollback", "af-dev.json"))
    c, j = run([PT, "rollback-verify", "af-dev", "--out", V3], env3); ok("4c rollback-verify af-dev (original back, no delete)", c == 0 and j.get("stillOnNew") == ["dev"], j)
    c, j = run([PT, "report", "--out", V3], env3); ok("4c report not ok after rollback", c == 1, j)
    write(O, "af-dev", os.path.join(V, "channels", "af-dev.json"))
    c, j = run([PT, "gate", "af-dev", "--out", V], env); ok("4 gate af-dev already new -> 4", c == 4, j)
    dko = os.path.join(O, OBJ_PREFIX + "af-r6-deformation.json"); keepdk = open(dko, "rb").read(); os.remove(dko)
    c, j = run([PT, "readback", "af-dev", "--out", V], env); ok("4 readback af-dev with deformation object missing -> 3", c == 3, j)
    open(dko, "wb").write(keepdk)
    tko = os.path.join(O, TRACK_KEY); keeptk = open(tko, "rb").read(); os.remove(tko)
    c, j = run([PT, "readback", "af-dev", "--out", V], env); ok("4 readback af-dev with r9g track object missing -> 3", c == 3, j)
    open(tko, "wb").write(keeptk)
    V4 = os.path.join(t, "ptr4"); shutil.copytree(V, V4)
    st_ = jload(os.path.join(V4, "state.json")); st_["channels"]["af-dev"]["phase"] = "pending"; jsave(os.path.join(V4, "state.json"), st_)
    c, j = run([PT, "readback", "af-dev", "--out", V4], env); ok("4 readback af-dev", c == 0 and j.get("next") == "preflight af-dev", j)
    c, j = run([PT, "preflight", "af-dev", "--out", V4] + aflog(V4), env); ok("4 preflight af-dev", c == 0 and j.get("next") == "report", j)
    c, j = run([PT, "report", "--out", V4], env)
    ok("4 report ok", c == 0 and j["channels"]["dev"]["pack"] == "r2-v39" and j["channels"]["dev"]["plans"] == "flare-plans-r5" and j["channels"]["af-dev"]["plans"] == "af-plans-r1"
       and j["channels"]["af-dev"]["pack"] == "r2-v39" and j["channels"]["beta"]["untouched"] and j["channels"]["stable"]["untouched"] and j["channels"]["beta"]["pack"] == "r2-v32", j)
    c, j = run([VF, "channels", os.path.join(P, "catalog.json"), "--before", snap], env); ok("4 channels now differ", c == 1, j)
    shutil.rmtree(t, ignore_errors=True)
    failed = [(n, i) for n, g, i in RES if not g]
    for n, i in failed: print("FAIL", n, json.dumps(i, ensure_ascii=False)[:700])
    print(json.dumps({"passed": len(RES) - len(failed), "total": len(RES), "failed": [n for n, _ in failed]}, ensure_ascii=False))
    sys.exit(1 if failed else 0)


if __name__ == "__main__": main()
