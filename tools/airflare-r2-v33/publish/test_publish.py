#!/usr/bin/env python3
"""r2-v33（r2-v32 只改 breaking-airflare：r9f 轨道 + 新标记 + segments + 新成片）发布脚本沙箱自测：不联网、不写线上（「线上」= 本机临时目录，AF33_ORIGIN）。
正式成片还没出来，用 make_fixture.py 的夹具。
  0 每个 .py 语法编译 + import（r2-v28 缺 import re 的教训）；三张卡 PowerShell 变量名不只差大小写；渲染脚本 node --check、写死的 r9f SHA / 帧数 / 封面帧；
    r9f 轨道 blob = 原字节（*.json -text）；
  1 夹具 → build 草稿 / 定稿（300 个、299 个逐字节不变、AF 只改允许字段、motionTrack 换 r9f + 13 个标记 + segments、轨道对象 = r9f 原字节、
    上传清单 8 = 3 成片 + 1 轨道 + 4 目录、无 channels / plans；semantic 逐字节 = r2-v32；预览指针只换 5 键、plans 原样）；
    篡改输入（不是 r9f 渲的 / 帧数不对 / 封面帧不对 / 母帧样片 / 多导出了别的动作 / 缺成片 / 字段文件分段不接续 / 标记越界）→ build 拒绝；同 published-at 重建同 SHA；
  2 verify dry-run（4）/ local（4）/ 篡改 → 不过；
  3 假「线上」：snapshot、absent（8）、上传后 online、channels；指针被动过 → 不过；
  4 pointer_r2v33.py：prepare → 只切 dev → report --upto dev（beta / stable 不动）；顺序门禁、写错字节回读 → 3、预检日志不过 → 3 → 回滚 → 停；
    第二轮 dev → beta → stable 全流程（后续卡用同一个 $V 续；三个渠道 plans 都原样 r5）。
  python tools/airflare-r2-v33/publish/test_publish.py      # 最后一行 {"passed": N, "total": N, "failed": []}；退出码 0
"""
import hashlib, json, os, py_compile, re, shutil, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
PY = sys.executable
RES = []
AF = "breaking-airflare"
ALLOWED = {"rhythm", "source", "revision", "trainingSemantics", "sourceRevision", "mediaRevision", "packRevision", "repairReason", "files", "motionTrack"}
PLAN_NEW = ["t-wall-leg-arc-swing", "t-high-plank-back-kick", "t-prone-straight-leg-raise", "glute-max-A-straight-line"]
PUB_AT = "2026-11-29T13:30:00+08:00"
TRACK_SHA = "5cdead11b0a3d8614b885350292c6cef121994399c758a322e6bdebd785c1351"
TRACK_PATH = "tools/v5/breaking/release/breaking-airflare-r9f.json"
SEGS = {"start1": [[1, 0, 122, 122]], "start2": [[1, 122, 178, 178]], "loop1": [[1, 178, 223, 223], [2, 304, 348, 348]],
        "loop2": [[1, 223, 264, 241], [2, 348, 388, 368]], "loop3": [[1, 264, 304, 304], [2, 388, 426, 426]]}


def ok(name, cond, info=""):
    RES.append((name, bool(cond), info))


def run(args, env=None):
    e = dict(os.environ); e.update({"PYTHONUTF8": "1", "PYTHONIOENCODING": "utf-8"}); e.update(env or {})
    p = subprocess.run([PY] + args, cwd=ROOT, capture_output=True, text=True, encoding="utf-8", errors="replace", env=e)
    last = (p.stdout.strip().splitlines() or [""])[-1]
    try: j = json.loads(last)
    except Exception: j = {"_raw": (p.stdout + p.stderr)[-400:]}
    return p.returncode, j


def sha(b): return hashlib.sha256(b).hexdigest()
def dump(o): return (json.dumps(o, ensure_ascii=False, indent=1) + "\n").encode()
def jload(p): return json.load(open(p, encoding="utf-8"))
def jsave(p, d): json.dump(d, open(p, "w", encoding="utf-8"), ensure_ascii=False)
def git(*a): return subprocess.run(["git", *a], cwd=ROOT, capture_output=True)


def main():
    t = tempfile.mkdtemp(prefix="af33-test-")
    S = os.path.join(HERE, "{}")
    B = S.format("build_r2_v33.py"); VF = S.format("verify_r2_v33.py"); PT = S.format("pointer_r2v33.py")
    # ---- 0
    for f in sorted(os.listdir(HERE)):
        if f.endswith(".py"):
            try: py_compile.compile(os.path.join(HERE, f), doraise=True); ok(f"0 compile {f}", True)
            except Exception as e: ok(f"0 compile {f}", False, str(e))
    imp = subprocess.run([PY, "-c", "import sys;sys.path.insert(0,sys.argv[1]);import build_r2_v33,verify_r2_v33,pointer_r2v33,make_fixture,render_check,gitbytes", HERE],
                         cwd=ROOT, capture_output=True, text=True, encoding="utf-8", errors="replace")
    ok("0 import all", imp.returncode == 0, imp.stderr[-300:])
    for card in ("RENDER-AIRFLARE-R9F.md", "PUBLISH-R2-V33.md", "POINTER-R2-V33-DEV.md"):
        names = set(re.findall(r"\$([A-Za-z_][A-Za-z0-9_]*)", open(os.path.join(HERE, card), encoding="utf-8").read())) - {"env", "LASTEXITCODE", "true", "false"}
        low = {}
        for n in names: low.setdefault(n.lower(), set()).add(n)
        clash = {k: sorted(v) for k, v in low.items() if len(v) > 1}
        ok(f"0 {card} no case-only variable clash", not clash, clash)
    rs = os.path.join(HERE, "..", "render-airflare-r9f.mjs")
    nc = subprocess.run(["node", "--check", rs], capture_output=True, text=True)
    src = open(rs, encoding="utf-8").read()
    ok("0 render script syntax + constants", nc.returncode == 0 and f"ANIM_SHA='{TRACK_SHA}'" in src and "ANIM_COUNT=661" in src
       and f"ANIM='{TRACK_PATH}'" in src and "COVER_TRACK=368" in src and "qa/airflare-r2-v33" in src, nc.stderr[-300:])
    # ---- 0 裆部两层（hark-mhgd 2026-11-29 13:04：成片 = af-crotch-preview）：原字节、AF 专用页 = 共用页 + 标记块、共用代码一个字节都没改
    sys.path.insert(0, HERE)
    import build_r2_v33 as BM0
    lfb = lambda rel: open(os.path.join(ROOT, rel), "rb").read().replace(b"\r\n", b"\n")
    ok("0 crotchfix layers = preview original bytes", [(n, sha(lfb(f))) for n, f, _ in BM0.CF_LAYERS] == [(n, h) for n, _, h in BM0.CF_LAYERS]
       and [len(lfb(f)) for _, f, _ in BM0.CF_LAYERS] == [15971, 21380]
       and [h[:8] for _, _, h in BM0.CF_LAYERS] == ["6236b03d", "0eabfa49"])
    ok("0 render script crotchfix constants", all(f"sha256:'{h}'" in src and f"file:'{f}'" in src for _, f, h in BM0.CF_LAYERS)
       and f"PAGE='{BM0.RENDER_PAGE}'" in src and "/tools/v5/breaking/move.html?anim=" not in src)
    mk = re.compile(rb"// >>> AF-CROTCHFIX[\s\S]*?// <<< AF-CROTCHFIX\n")
    pj = lfb("tools/airflare-r2-v33/page/move-airflare.js"); shared_js = lfb("tools/v5/breaking/move.js")
    ok("0 AF page = shared move.js + 2 marked blocks", len(mk.findall(pj)) == 2 and mk.sub(b"", pj) == shared_js
       and sha(shared_js) == "96b0002689ecefcebc835e8ce0ba54df23cb805cc34f181fe5f44ea60401b43c" and f"SHARED_JS_SHA='{sha(shared_js)}'" in src
       and b"import('./crotchfix.js')" in pj and b"import('./crotchfix-v31.js')" in pj and pj.index(b"applyToon(") < pj.index(b"./crotchfix.js") < pj.index(b"./crotchfix-v31.js") < pj.index(b"applyFx("))
    ph = lfb("tools/airflare-r2-v33/page/move-airflare.html"); shared_html = lfb("tools/v5/breaking/move.html")
    ok("0 AF page html = shared move.html (script src only)", ph.replace(b'src="./move-airflare.js"', b'src="./move.js"') == shared_html
       and f"SHARED_HTML_SHA='{sha(shared_html)}'" in src)
    sh_ = subprocess.run(["git", "diff", "--quiet", "091e9057a3dcfd987badba6949941128aa736fea", "--", "tools/v5/breaking/move.js", "tools/v5/breaking/move.html"], cwd=ROOT)
    ok("0 shared render page untouched (= r2-v30 @091e9057)", sh_.returncode == 0)
    chg = subprocess.run(["git", "diff", "--name-only", "c0234a50279ba6815e7342a9f808a47f66d722d2", "--"], cwd=ROOT, capture_output=True, text=True).stdout.split()
    ok("0 only AF-only paths changed since r2-v32 branch", chg and all(x.startswith("tools/airflare-r2-v33/") or x == TRACK_PATH for x in chg), [x for x in chg if not x.startswith("tools/airflare-r2-v33/")])
    at = git("check-attr", "eol", "tools/airflare-r2-v33/page/crotchfix.js", "tools/airflare-r2-v33/page/crotchfix-v31.js", "tools/airflare-r2-v33/page/move-airflare.js").stdout.decode()
    ok("0 AF page files eol=lf", at.count(": eol: lf") == 3, at)
    tb = git("cat-file", "blob", f"HEAD:{TRACK_PATH}").stdout
    ok("0 r9f blob = original bytes", sha(tb) == TRACK_SHA and len(tb) == 686997 and open(os.path.join(ROOT, TRACK_PATH), "rb").read() == tb)
    attr = git("check-attr", "text", TRACK_PATH).stdout.decode()
    ok("0 r9f is -text (no EOL conversion)", attr.strip().endswith("unset"), attr)
    head = git("rev-parse", "HEAD").stdout.decode().strip()
    sys.path.insert(0, HERE)
    import build_r2_v33 as BM
    ok("0 pack order rule", BM.compare_packs("r2-v33", "r2-v31") == 1 and BM.compare_packs("r2-v30", "r2-v31") == -1 and BM.compare_packs("x", "r2-v31") is None)
    base = jload(os.path.join(HERE, "base-r2-v32", "catalog.json"))
    old = next(x for x in base["actions"] if x["id"] == AF)
    # ---- 1
    fx = os.path.join(t, "fx")
    c, j = run([S.format("make_fixture.py"), fx]); ok("1 fixture", c == 0, j)
    R, P = os.path.join(fx, "render"), os.path.join(fx, "pack")
    c, j = run([S.format("render_check.py"), R]); ok("1 render_check ok", c == 0 and j.get("ok") and j.get("cover") == 184 and j.get("loopFrames") == 330, j)
    Rb = os.path.join(t, "rc-bad"); shutil.copytree(R, Rb)
    pj_ = os.path.join(Rb, "packages", AF, "package.json"); d_ = jload(pj_); d_["keyframes"]["peak"] = 224; jsave(pj_, d_)
    c, j = run([S.format("render_check.py"), Rb]); ok("1 render_check refuses auto cover", c == 1, j)
    c, j = run([S.format("render_check.py"), R]); ok("1 render_check reports crotchfix layers", j.get("crotchfix", {}).get("layers") == ["r7:6236b03d", "v3.1:0eabfa49"], j)
    Rc = os.path.join(t, "rc-nocf"); shutil.copytree(R, Rc)
    mp_ = os.path.join(Rc, "masters", AF, "layer-manifest.json"); d_ = jload(mp_); d_["v5"].pop("crotchfix"); jsave(mp_, d_)
    c, j = run([S.format("render_check.py"), Rc]); ok("1 render_check refuses render without crotchfix", c == 1 and any("crotchfix" in x for x in j.get("problems", [])), j)
    c, j = run([B, "--out", os.path.join(t, "draft"), "--source-commit", head, "--draft"])
    ok("1 build draft ok", c == 0 and j.get("ok") and j.get("actions") == 300 and j.get("untouched") == 299 and j.get("replaced") == 1, j)

    def bad_render(label, fn, media=None):
        R2 = os.path.join(t, "bad-r-" + label); shutil.copytree(R, R2); fn(R2)
        P2 = os.path.join(t, "bad-p-" + label); shutil.copytree(P, P2)
        if media: media(P2)
        c_, j_ = run([B, "--out", P2, "--source-commit", head, "--render-root", R2, "--media-root", P2])
        ok(f"1 build refuses {label}", c_ == 1 and not os.path.exists(os.path.join(P2, "catalog.json")), j_)

    def mut(rel, fn):
        def f(R2):
            p = os.path.join(R2, rel); d = jload(p); fn(d); jsave(p, d)
        return f
    MAN, PKG = f"masters/{AF}/layer-manifest.json", f"packages/{AF}/package.json"
    bad_render("r7 recipe", mut(MAN, lambda d: d["recipe"].update(path="tools/v5/breaking/release/breaking-airflare.json", sha256="648c6b10c7c1266a07868195eb0a83574c7fe9fac21b6afed7a825ea767bf505")))
    bad_render("310 frames", mut(MAN, lambda d: d.update(loopFrames=310)))
    bad_render("anim count 621", mut(MAN, lambda d: d["v5"]["anim"].update(count=621)))
    bad_render("cover not 184", mut(PKG, lambda d: d["keyframes"].update(peak=224)))
    bad_render("manifest cover missing", mut(MAN, lambda d: d["v5"].pop("cover")))
    bad_render("sampledOnly", mut(PKG, lambda d: d["flags"].update(sampledOnly=True)))
    bad_render("incomplete", mut(MAN, lambda d: d.update(complete=False)))
    bad_render("masters missing", lambda R2: shutil.rmtree(os.path.join(R2, "masters", AF)))
    bad_render("no crotchfix (r2-v30 page)", mut(MAN, lambda d: d["v5"].pop("crotchfix")))
    bad_render("crotchfix v3.1 sha", mut(MAN, lambda d: d["v5"]["crotchfix"]["layers"][1].update(sha256="0" * 64)))
    bad_render("crotchfix only r7", mut(MAN, lambda d: d["v5"]["crotchfix"].update(layers=d["v5"]["crotchfix"]["layers"][:1])))
    bad_render("crotchfix not applied", mut(MAN, lambda d: d["v5"]["crotchfix"]["applied"].update(v31Frames=0)))
    bad_render("crotchfix shared page", mut(MAN, lambda d: d["v5"]["crotchfix"].update(page="tools/v5/breaking/move.html")))

    def extra_media(P2):
        d = os.path.join(P2, "media", "t-wall-leg-arc-swing", "r2-v33"); os.makedirs(d); open(os.path.join(d, "x.webp"), "wb").write(b"x")
    bad_render("other action exported", lambda R2: None, extra_media)
    bad_render("missing video", lambda R2: None, lambda P2: os.remove(os.path.join(P2, "media", AF, "r2-v33", f"{AF}.rgb-alpha.mp4")))
    c, j = run([B, "--out", os.path.join(t, "bad-noarg"), "--source-commit", head, "--render-root", R])
    ok("1 build final needs media root", c != 0 and not os.path.exists(os.path.join(t, "bad-noarg", "catalog.json")), j)
    # 字段文件篡改（marker / segment 校验）：直接调函数
    F0 = json.loads(git("cat-file", "blob", "HEAD:tools/airflare-r2-v33/publish/airflare-r9f-fields.json").stdout)
    trk = json.loads(tb)
    pr = []; BM.marker_checks(F0, trk, pr); tl = BM.segment_checks(F0, pr)
    ok("1 fields markers + segments valid", pr == [] and len(tl) == 8, pr)
    import copy
    F1 = copy.deepcopy(F0); F1["segments"]["phases"][3]["segments"][1]["startFrame"] = 350; pr = []; BM.segment_checks(F1, pr)
    ok("1 segments gap detected", any("首尾相接" in x for x in pr), pr)
    F1 = copy.deepcopy(F0); F1["segments"]["phases"][3]["segments"][0]["coverFrame"] = 300; pr = []; BM.segment_checks(F1, pr)
    ok("1 segments cover outside detected", any("不合法" in x for x in pr), pr)
    F1 = copy.deepcopy(F0); F1["segments"]["phases"][2]["nameEn"] = "Loop 1"; pr = []; BM.segment_checks(F1, pr)
    ok("1 segments name detected", any("名称" in x for x in pr), pr)
    F1 = copy.deepcopy(F0); F1["markers"]["loopAngles"]["points"][7]["frame"] = 430; pr = []; BM.marker_checks(F1, trk, pr)
    ok("1 loop angle outside lap 2 detected", any("第 2 圈" in x for x in pr), pr)
    F1 = copy.deepcopy(F0); F1["markers"]["start"][2]["frame"] = 60; pr = []; BM.marker_checks(F1, trk, pr)
    ok("1 start markers not increasing detected", any("递增" in x for x in pr), pr)
    pr = []; BM.track_checks(tb + b" ", F0, pr); ok("1 track bytes changed detected", any("不是 r9f" in x for x in pr), pr)
    # 定稿
    c, j = run([B, "--out", P, "--source-commit", head, "--render-root", R, "--media-root", P, "--published-at", PUB_AT])
    ok("1 build final ok", c == 0 and j.get("ok") and j.get("uploadFiles") == 8 and j.get("mediaFiles") == 3 and j.get("trackFiles") == 1
       and j.get("untouched") == 299 and j.get("replaced") == 1 and j["plans"]["kept"] and j["rhythm"] == {"frames": 330, "durationSeconds": 11.0, "coverFrame": 184}, j)
    ok("1 no channels / plans dir", not os.path.exists(os.path.join(P, "channels")) and not os.path.exists(os.path.join(P, "plans")))
    plan = jload(os.path.join(P, "plan.json"))
    ok("1 plan kinds", [e["kind"] for e in plan] == ["video", "cover", "thumbnail", "track"] + ["catalog"] * 4, [e["kind"] for e in plan])
    ok("1 plan keys", [e["objectKey"] for e in plan] == [f"pack/r2-v1/media/{AF}/r2-v33/{AF}.{s}" for s in ("rgb-alpha.mp4", "cover.alpha.webp", "thumbnail.alpha.webp", "track.json")]
       + [f"pack/r2-v33/{n}" for n in ("catalog.json", "catalog/catalog.json", "report.json", "media-receipts.json")])
    tp = os.path.join(P, f"media/{AF}/r2-v33/{AF}.track.json")
    ok("1 track object = r9f bytes", open(tp, "rb").read() == tb and plan[3]["sha256"] == TRACK_SHA and plan[3]["contentType"] == "application/json")
    cat = jload(os.path.join(P, "catalog.json"))
    ok("1 299 byte-identical", sum(dump(x) == dump(y) for x, y in zip(cat["actions"], base["actions"])) == 299 and [x["id"] for x in cat["actions"]] == [x["id"] for x in base["actions"]])
    new = next(x for x in cat["actions"] if x["id"] == AF)
    ok("1 af only allowed fields", {k for k in set(new) | set(old) if new.get(k) != old.get(k)} <= ALLOWED and list(new) == list(old))
    ok("1 af flags / names unchanged", all(new.get(k) == old.get(k) for k in ("nameZh", "nameEn", "trainingDefinitionComplete", "availableForApp", "availableForTraining",
                                                                               "reviewed", "releaseEligible", "state", "status", "qa", "reviewStatus", "assetStatus", "family")))
    ok("1 af media keys", all(f["path"].startswith(f"media/{AF}/r2-v33/") and f["status"] == "ready" for f in new["files"].values()) and set(new["files"]["cover"]) == set(old["files"]["cover"]))
    mt, omt = new["motionTrack"], old["motionTrack"]
    ok("1 motionTrack r9f", (mt["path"], mt["bytes"], mt["sha256"], mt["frames"], mt["fps"], mt["revision"], mt["downloadUrl"]) ==
       (f"media/{AF}/r2-v33/{AF}.track.json", 686997, TRACK_SHA, 661, 120, "r9f", f"https://media.uuugk.win/pack/r2-v1/media/{AF}/r2-v33/{AF}.track.json"))
    ok("1 motionTrack keys = r2-v32 + segments (after markers)", list(mt) == [k for k in omt for k in ([k, "segments"] if k == "markers" else [k])]
       and mt["skeleton"] == omt["skeleton"] and mt["format"] == omt["format"] and mt["camera"] == omt["camera"] and mt["laps"] == 3)
    ok("1 markers 13", [(m["id"], m["frame"]) for m in mt["markers"]["start"]] == [("S1", 0), ("S2", 72), ("S3", 95), ("S4", 129), ("S5", 178)]
       and [m["frame"] for m in mt["markers"]["loopAngles"]["points"]] == [303, 315, 335, 345, 369, 388, 401, 418] and mt["markers"]["loopAngles"]["lap"] == 2
       and set(mt["markers"]) == set(omt["markers"]))
    sg = mt["segments"]
    ok("1 segments", sg["format"] == "airflare-segments@1" and sg["unit"] == "trackFrame" and sg["fps"] == 120
       and {p["phaseKey"]: [[s["lap"], s["startFrame"], s["endFrame"], s["coverFrame"]] for s in p["segments"]] for p in sg["phases"]} == SEGS
       and [p["phaseKey"] for p in sg["phases"]] == list(SEGS) and [p["nameZh"] for p in sg["phases"]] == ["起步1", "起步2", "循环1 左手单撑", "循环2 推地腾空", "循环3 右手单撑接回"]
       and all(list(s) == ["lap", "startFrame", "endFrame", "coverFrame"] for p in sg["phases"] for s in p["segments"]))
    ok("1 phases from r9f track", mt["phases"] == [{"name": p["n"], "frame": p["f"]} for p in trk["phases"]] and mt["videoMapping"]["videoFrames"] == 330)
    ok("1 af rhythm / revisions", new["rhythm"]["frames"] == 330 and new["rhythm"]["coverFrame"] == 184 and new["rhythm"]["policy"] == old["rhythm"]["policy"]
       and new["revision"] == f"{AF}-r2-v33" and new["sourceRevision"] == f"{AF}-r9f" and new["mediaRevision"] == new["packRevision"] == "r2-v33"
       and new["source"]["branch"] == "codex/airflare-r2-v33-publish" and new["source"]["track"]["sha256"] == TRACK_SHA and list(new["source"]) == list(old["source"]))
    ok("1 af source.model = AF page + both crotchfix layers", "6236b03d" in new["source"]["model"] and "0eabfa49" in new["source"]["model"]
       and "tools/airflare-r2-v33/page/move-airflare.html" in new["source"]["model"] and "无 crotchfix" not in new["source"]["model"]
       and "crotchfix-v3.1" in new["repairReason"])
    ok("1 top-level", cat["pack"] == "r2-v33" and cat["previousPack"] == "r2-v32" and cat["voiceCommon"] == base["voiceCommon"]
       and cat["trainingSemantics"] == base["trainingSemantics"] and cat["semanticCatalog"] == base["semanticCatalog"]
       and cat["latestOverrides"][AF] == f"{AF}-r9f" and {k: v for k, v in cat["latestOverrides"].items() if k != AF} == {k: v for k, v in base["latestOverrides"].items() if k != AF}
       and cat["mediaDistribution"]["mediaFiles"] == base["mediaDistribution"]["mediaFiles"] and cat["mediaDistribution"]["motionTrackBytes"] == 686997
       and cat["mediaDistribution"]["motionTrackFiles"] == 1 and len(cat["sourceRuns"]) == len(base["sourceRuns"]) + 1)
    sb = open(os.path.join(P, "catalog", "catalog.json"), "rb").read()
    ok("1 semantic byte-identical to r2-v32", sb == open(os.path.join(HERE, "base-r2-v32", "catalog", "catalog.json"), "rb").read())
    rep = jload(os.path.join(P, "report.json"))
    ok("1 report", rep["replaced"] == [AF] and rep["plans"]["kept"] and rep["track"]["sha256"] == TRACK_SHA and rep["semanticUnchanged"] and rep["cover"]["videoFrame"] == 184)
    ptr = jload(os.path.join(P, "pointer-preview.json")); dev0 = jload(os.path.join(HERE, "live-before", "dev-pointer.json"))
    ok("1 pointer preview", {k: v for k, v in ptr.items() if k not in BM.PTR_CHANGED} == {k: v for k, v in dev0.items() if k not in BM.PTR_CHANGED}
       and ptr["plans"] == dev0["plans"] and ptr["pack"] == "r2-v33" and list(ptr) == list(dev0) and ptr["catalog_sha256"] == rep["catalog"]["sha256"])
    cs, cb = rep["catalog"]["sha256"], rep["catalog"]["bytes"]
    P2 = os.path.join(t, "rebuild"); shutil.copytree(os.path.join(P, "media"), os.path.join(P2, "media"))
    c, j = run([B, "--out", P2, "--source-commit", head, "--render-root", R, "--media-root", P2, "--published-at", PUB_AT])
    ok("1 rebuild same sha (track already present)", c == 0 and j["catalog"]["sha256"] == cs, j)
    P3 = os.path.join(t, "rebuild-badtrack"); shutil.copytree(os.path.join(P, "media"), os.path.join(P3, "media"))
    open(os.path.join(P3, f"media/{AF}/r2-v33/{AF}.track.json"), "ab").write(b" ")
    c, j = run([B, "--out", P3, "--source-commit", head, "--render-root", R, "--media-root", P3, "--published-at", PUB_AT])
    ok("1 rebuild refuses foreign track file", c != 0 and not os.path.exists(os.path.join(P3, "catalog.json")), j)
    # ---- 2
    c, j = run([VF, "--dry-run", os.path.join(t, "draft", "catalog.draft.json")]); ok("2 dry-run", c == 0 and j.get("checked") == 4, j)
    c, j = run([VF, "local", os.path.join(P, "catalog.json"), "--media-root", P]); ok("2 local 4/4", c == 0 and j.get("checked") == 4, j)
    thp = os.path.join(P, f"media/{AF}/r2-v33/{AF}.thumbnail.alpha.webp"); keep = open(thp, "rb").read()
    open(thp, "ab").write(b"x")
    c, j = run([VF, "local", os.path.join(P, "catalog.json"), "--media-root", P]); ok("2 local tamper media fails", c == 1, j)
    open(thp, "wb").write(keep)
    keept = open(tp, "rb").read(); open(tp, "ab").write(b" ")
    c, j = run([VF, "local", os.path.join(P, "catalog.json"), "--media-root", P]); ok("2 local tamper track fails", c == 1, j)
    open(tp, "wb").write(keept)
    xd = os.path.join(P, "media", "t-wall-leg-arc-swing"); os.makedirs(xd); open(os.path.join(xd, "x"), "wb").write(b"x")
    c, j = run([VF, "local", os.path.join(P, "catalog.json"), "--media-root", P]); ok("2 local extra media fails", c == 1, j)
    shutil.rmtree(xd)
    cj = jload(os.path.join(P, "catalog.json")); cj["actions"][0]["nameZh"] += "x"; jsave(os.path.join(t, "bad-cat.json"), cj)
    c, j = run([VF, "--dry-run", os.path.join(t, "bad-cat.json")]); ok("2 structure untouched changed fails", c == 1, j)
    cj = jload(os.path.join(P, "catalog.json")); next(x for x in cj["actions"] if x["id"] == AF)["availableForTraining"] = True; jsave(os.path.join(t, "bad-cat2.json"), cj)
    c, j = run([VF, "--dry-run", os.path.join(t, "bad-cat2.json")]); ok("2 structure af flag changed fails", c == 1, j)
    cj = jload(os.path.join(P, "catalog.json")); next(x for x in cj["actions"] if x["id"] == AF)["motionTrack"].pop("segments"); jsave(os.path.join(t, "bad-cat3.json"), cj)
    c, j = run([VF, "--dry-run", os.path.join(t, "bad-cat3.json")]); ok("2 structure segments missing fails", c == 1, j)
    # ---- 3 假线上
    O = os.path.join(t, "origin"); env = {"AF33_ORIGIN": O}
    for d in ("pack/channels", "pack/r2-v32/catalog", "pack/r2-v1/plans/flare-plans-r5", "pack/r2-v1/plan-voice/flare-plan-voice-r4"): os.makedirs(os.path.join(O, d))
    for ch in ("dev", "beta", "stable"): shutil.copy(os.path.join(HERE, "live-before", f"{ch}-pointer.json"), os.path.join(O, f"pack/channels/{ch}.json"))
    shutil.copy(os.path.join(HERE, "base-r2-v32/catalog.json"), os.path.join(O, "pack/r2-v32/catalog.json"))
    shutil.copy(os.path.join(HERE, "base-plans-r5/flare-plans.json"), os.path.join(O, "pack/r2-v1/plans/flare-plans-r5/flare-plans.json"))
    shutil.copy(os.path.join(HERE, "base-plans-r5/flare-plan-voice-r4.manifest.json"), os.path.join(O, "pack/r2-v1/plan-voice/flare-plan-voice-r4/manifest.json"))
    snap = os.path.join(t, "channels-before.json")
    c, j = run([VF, "snapshot", snap], env)
    ok("3 snapshot", c == 0 and j.get("packs") == {"dev": "r2-v32", "beta": "r2-v32", "stable": "r2-v32"} and j.get("plans") == {"dev": "flare-plans-r5", "beta": "flare-plans-r5", "stable": "flare-plans-r5"}
       and j.get("r2v33Status") == 404 and j.get("r2v34Status") == 404 and j.get("plansR5") == 200, j)
    c, j = run([VF, "snapshot", snap], env); ok("3 snapshot refuses overwrite", c == 1, j)
    c, j = run([PT, "prepare", "--out", os.path.join(t, "ck"), "--pack-dir", P, "--expect-sha", cs, "--expect-bytes", str(cb), "--check-only", "--before-upload"], env)
    ok("3 pointer check-only before upload", c == 0 and j.get("wrote") is False, j)
    c, j = run([VF, "absent", os.path.join(P, "catalog.json"), "--plan", os.path.join(P, "plan.json")], env); ok("3 absent 8", c == 0 and j.get("checked") == 8, j)
    for e in plan[:2]:
        d = os.path.join(O, e["objectKey"]); os.makedirs(os.path.dirname(d), exist_ok=True); shutil.copy(e["source"], d)
    c, j = run([VF, "online", os.path.join(P, "catalog.json"), "--plan", os.path.join(P, "plan.json"), "--spot", "0", "--no-reused"], env); ok("3 online partial fails", c == 1, j)
    for e in plan:
        d = os.path.join(O, e["objectKey"]); os.makedirs(os.path.dirname(d), exist_ok=True); shutil.copy(e["source"], d)
    c, j = run([VF, "absent", os.path.join(P, "catalog.json"), "--plan", os.path.join(P, "plan.json")], env); ok("3 absent after upload fails", c == 1, j)
    c, j = run([VF, "online", os.path.join(P, "catalog.json"), "--plan", os.path.join(P, "plan.json"), "--spot", "0", "--no-reused"], env)
    ok("3 online 8", c == 0 and j.get("checked") == 8, j)
    c, j = run([VF, "online", os.path.join(P, "catalog.json"), "--plan", os.path.join(P, "plan.json"), "--spot", "0"], env)
    ok("3 online with plans r5 / voice r4 = 10", c == 0 and j.get("checked") == 10, j)
    c, j = run([VF, "channels", os.path.join(P, "catalog.json"), "--before", snap], env); ok("3 channels unchanged", c == 0, j)
    # ---- 4 指针：只切 dev
    V = os.path.join(t, "ptr")
    pre = ["--pack-dir", P, "--expect-sha", cs, "--expect-bytes", str(cb)]
    c, j = run([PT, "prepare", "--out", V, "--pack-dir", P, "--expect-sha", "0" * 64, "--expect-bytes", str(cb)], env); ok("4 prepare wrong sha fails", c == 1, j)
    c, j = run([PT, "prepare", "--out", V, "--pack-dir", P, "--expect-sha", cs, "--expect-bytes", str(cb + 1)], env); ok("4 prepare wrong bytes fails", c == 1, j)
    c, j = run([PT, "prepare", "--out", V] + pre + ["--check-only"], env)
    ok("4 prepare check-only", c == 0 and j.get("wrote") is False and not os.path.exists(os.path.join(V, "state.json")), j)
    trk_obj = os.path.join(O, plan[3]["objectKey"]); keep_trk = open(trk_obj, "rb").read(); os.remove(trk_obj)
    c, j = run([PT, "prepare", "--out", V] + pre + ["--check-only"], env); ok("4 prepare without track online fails", c == 1, j)
    open(trk_obj, "wb").write(keep_trk)
    c, j = run([PT, "prepare", "--out", V] + pre, env); ok("4 prepare", c == 0 and j.get("next") == "gate dev", j)
    newdev = jload(os.path.join(V, "channels", "dev.json")); newbeta = jload(os.path.join(V, "channels", "beta.json"))
    ok("4 new dev pointer", newdev["pack"] == "r2-v33" and newdev["catalog_sha256"] == cs and newdev["plans"] == dev0["plans"] and list(newdev) == list(dev0)
       and {k: v for k, v in newdev.items() if k not in BM.PTR_CHANGED} == {k: v for k, v in dev0.items() if k not in BM.PTR_CHANGED})
    ok("4 new beta pointer (later card) plans unchanged", newbeta["pack"] == "r2-v33" and newbeta["plans"] == dev0["plans"])
    c, j = run([PT, "prepare", "--out", V] + pre, env); ok("4 prepare twice refused", c == 2, j)
    c, j = run([PT, "gate", "beta", "--out", V], env); ok("4 gate beta before dev refused", c == 2, j)
    sdks = ("0.8.0", "1.0.1", "1.0.2", "1.0.3", "1.0.3-detail", "1.0.4"); psdks = sdks[2:]
    field = {"0.8.0": "0.8.0", "1.0.1": "1.0.1", "1.0.2": "1.0.2", "1.0.3": "1.0.3", "1.0.3-detail": "1.0.3", "1.0.4": "1.0.3"}
    sem_sha = rep["semantic"]["sha256"]

    def logs(vdir, ch, bad=None, badplan=None):
        ls, pls = [], []
        for s in sdks:
            r = {"mode": "online", "channel": ch, "sdk": field[s], "outcome": "updated", "localPack": "r2-v32", "pack": "r2-v33", "catalogSha256": cs,
                 "catalogBytes": cb, "semanticSha256": sem_sha, "actions": 300, "changedActions": [AF], "untouchedFieldDiff": 0, "fixFieldsOutsideAllowed": [],
                 "newMediaFiles": 3, "badMediaFiles": 0, "semanticComplete": 299, "pending": [AF], "voiceGuideActions": 299, "noVoiceGuide": [AF],
                 "guideSentences": 616, "baseGuideSentences": 616, "missingClips": 0, "textMismatch": 0, "aiCatalogProblems": 0, "aiHasAf": False,
                 "trackRevision": "r9f", "trackFileOk": True, "trackFrames": 661, "startMarkers": 5, "loopAngleMarkers": 8, "markersMatch": True,
                 "segmentPhases": 5, "segmentCount": 8, "segmentsMatch": True, "problems": []}
            if bad == s: r["segmentsMatch"] = False
            lp = os.path.join(vdir, "preflight", f"{ch}-{s}.log")
            open(lp, "w", encoding="utf-8").write(f"AF33_PREFLIGHT {json.dumps(r)}\nAF33_PREFLIGHT {json.dumps(r)}\n00:01 +1: All tests passed!\nFLUTTER_EXIT 0\n")
            ls.append(lp)
        for s in psdks:
            r = {"mode": "online", "channel": ch, "sdk": field[s], "outcome": "updated", "events": ["pack.updated(pack: r2-v33, reason: null)", "plans.updated(pack: r2-v33, reason: null)"],
                 "pack": "r2-v33", "pointerPlans": "flare-plans-r5", "plansVersion": "flare-plans-r5", "plansSha256": BM.PLANS_SHA, "minCatalogPack": "r2-v31",
                 "minSdk": "1.0.2", "warmupItems": 25, "sections": {"stretch": 18, "activation": 7},
                 "activation": ["t-seated-straddle-lift-1leg", "t-seated-straddle-lifts", "adductors-A"] + PLAN_NEW,
                 "unknownDrills": [], "voiceFiles": 185, "newVoiceClips": [f"{d}:supplemental.general-warmup-r3.{d}" for d in PLAN_NEW],
                 "newVoiceMissing": [], "fixCueMatchesCatalog": True, "r2v30Snapshot": None, "problems": []}
            if badplan == s: r["unknownDrills"] = ["x:y"]
            lp = os.path.join(vdir, "preflight", f"{ch}-plans-{s}.log")
            open(lp, "w", encoding="utf-8").write(f"PLANS33_PREFLIGHT {json.dumps(r)}\nPLANS33_PREFLIGHT {json.dumps(r)}\n00:01 +1: All tests passed!\nFLUTTER_EXIT 0\n")
            pls.append(lp)
        return ["--log"] + ls + ["--plans-log"] + pls

    def write(ch, src):
        shutil.copy(src, os.path.join(O, f"pack/channels/{ch}.json"))

    c, j = run([PT, "gate", "dev", "--out", V], env); ok("4 gate dev", c == 0 and j.get("objectKey") == "pack/channels/dev.json", j)
    write("dev", os.path.join(V, "channels", "dev.json"))
    c, j = run([PT, "readback", "dev", "--out", V], env); ok("4 readback dev", c == 0 and j.get("next") == "preflight dev", j)
    c, j = run([PT, "preflight", "dev", "--out", V] + logs(V, "dev", badplan="1.0.3-detail"), env); ok("4 preflight dev bad plans -> 3", c == 3, j)
    c, j = run([PT, "status", "--out", V], env); ok("4 status says rollback dev", j.get("next") == "rollback dev", j)
    write("dev", os.path.join(V, "rollback", "dev.json"))
    c, j = run([PT, "rollback-verify", "dev", "--out", V], env); ok("4 rollback-verify dev", c == 0 and j.get("stillOnNew") == [], j)
    c, j = run([PT, "gate", "dev", "--out", V], env); ok("4 gate after rollback refused", c == 2, j)
    c, j = run([PT, "report", "--out", V, "--upto", "dev"], env); ok("4 report not ok after rollback", c == 1, j)
    V2 = os.path.join(t, "ptr2")
    c, j = run([PT, "prepare", "--out", V2] + pre, env); ok("4b prepare", c == 0, j)
    c, j = run([PT, "gate", "dev", "--out", V2], env); ok("4b gate dev", c == 0, j)
    open(os.path.join(O, "pack/channels/dev.json"), "wb").write(open(os.path.join(V2, "channels", "dev.json"), "rb").read() + b" ")
    c, j = run([PT, "readback", "dev", "--out", V2], env); ok("4b readback wrong bytes -> 3", c == 3, j)
    write("dev", os.path.join(V2, "rollback", "dev.json"))
    c, j = run([PT, "rollback-verify", "dev", "--out", V2], env); ok("4b rollback dev", c == 0, j)
    V3 = os.path.join(t, "ptr3")
    c, j = run([PT, "prepare", "--out", V3] + pre, env); ok("4c prepare", c == 0, j)
    c, j = run([PT, "gate", "dev", "--out", V3], env); ok("4c gate dev", c == 0, j)
    write("dev", os.path.join(V3, "channels", "dev.json"))
    c, j = run([PT, "gate", "dev", "--out", V3], env); ok("4c gate dev already new -> 4", c == 4, j)
    os.remove(trk_obj)
    c, j = run([PT, "readback", "dev", "--out", V3], env); ok("4c readback with track missing -> 3", c == 3, j)
    open(trk_obj, "wb").write(keep_trk)
    write("dev", os.path.join(V3, "rollback", "dev.json"))
    c, j = run([PT, "rollback-verify", "dev", "--out", V3], env); ok("4c rollback dev", c == 0, j)
    V4 = os.path.join(t, "ptr4")
    c, j = run([PT, "prepare", "--out", V4] + pre, env); ok("4d prepare", c == 0, j)
    c, j = run([PT, "gate", "dev", "--out", V4], env); ok("4d gate dev", c == 0, j)
    write("dev", os.path.join(V4, "channels", "dev.json"))
    c, j = run([PT, "readback", "dev", "--out", V4], env); ok("4d readback dev", c == 0, j)
    c, j = run([PT, "preflight", "dev", "--out", V4, "--log", "x", "--plans-log", "y"], env); ok("4d preflight wrong log count refused", c == 2, j)
    V5 = os.path.join(t, "ptr5"); shutil.copytree(V4, V5)
    c, j = run([PT, "preflight", "dev", "--out", V5] + logs(V5, "dev", bad="1.0.1"), env); ok("4d preflight dev bad segments -> 3", c == 3, j)
    c, j = run([PT, "preflight", "dev", "--out", V4] + logs(V4, "dev"), env); ok("4d preflight dev", c == 0 and j.get("next") == "gate beta", j)
    c, j = run([PT, "report", "--out", V4, "--upto", "dev"], env)
    ok("4d report --upto dev ok", c == 0 and j["channels"]["dev"]["pack"] == "r2-v33" and j["channels"]["dev"]["plans"] == "flare-plans-r5"
       and j["channels"]["beta"]["pack"] == "r2-v32" and j["channels"]["stable"]["pack"] == "r2-v32" and j.get("next") == "gate beta", j)
    c, j = run([PT, "report", "--out", V4], env); ok("4d report (stable) not ok yet", c == 1, j)
    c, j = run([PT, "status", "--out", V4], env); ok("4d status next gate beta", j.get("next") == "gate beta" and j["live"]["dev"] == "r2-v33(新)" and j["live"]["beta"] == "r2-v32 原文", j)
    keepb = open(os.path.join(O, "pack/channels/beta.json"), "rb").read()
    open(os.path.join(O, "pack/channels/beta.json"), "wb").write(keepb.replace(b'"r2-v32"', b'"r2-v31"'))
    c, j = run([PT, "gate", "beta", "--out", V4], env); ok("4d gate beta tampered -> 1", c == 1, j)
    open(os.path.join(O, "pack/channels/beta.json"), "wb").write(keepb)
    for ch in ("beta", "stable"):
        c, j = run([PT, "gate", ch, "--out", V4], env); ok(f"4e gate {ch}", c == 0, j)
        write(ch, os.path.join(V4, "channels", f"{ch}.json"))
        c, j = run([PT, "readback", ch, "--out", V4], env); ok(f"4e readback {ch}", c == 0, j)
        c, j = run([PT, "preflight", ch, "--out", V4] + logs(V4, ch), env); ok(f"4e preflight {ch}", c == 0, j)
    c, j = run([PT, "report", "--out", V4], env); ok("4e report all r2-v33 + plans r5", c == 0 and all(v["pack"] == "r2-v33" and v["plans"] == "flare-plans-r5" for v in j["channels"].values()), j)
    c, j = run([VF, "channels", os.path.join(P, "catalog.json"), "--before", snap], env); ok("4e channels now differ", c == 1, j)
    shutil.rmtree(t, ignore_errors=True)
    failed = [(n, i) for n, g, i in RES if not g]
    for n, i in failed: print("FAIL", n, json.dumps(i, ensure_ascii=False)[:600])
    print(json.dumps({"passed": len(RES) - len(failed), "total": len(RES), "failed": [n for n, _ in failed]}, ensure_ascii=False))
    sys.exit(1 if failed else 0)


if __name__ == "__main__": main()
