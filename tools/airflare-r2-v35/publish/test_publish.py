#!/usr/bin/env python3
"""r2-v35（r2-v34 只改 breaking-airflare：首页永续循环成片 + motionTrack.loop 循环轨道；AF 计划包沿用；AF 渠道指针覆盖）发布脚本沙箱自测。
不联网、不写线上（「线上」= 本机临时目录，AF35_ORIGIN）。正式渲染目录在渲染机上，用 make_fixture.py 的夹具。
  0 每个 .py 编译 + import；两张卡 PowerShell 变量名不只差大小写；样片渲染脚本 / 循环页 / 共用渲染代码自 8dc6163f 一个字节没改；循环轨道 = 仓库原字节且 test_loop.py 过；
    定稿身体文件原字节；本分支自 8dc6163f 只加 tools/airflare-r2-v35/；基线 / 指针快照 SHA；字段文件与脚本常量一致；
  1 夹具 → render_check（未批准字节被拒、--allow-rerender 过、批准 SHA 一致时 approvedSampleMatch）、build 草稿 / 定稿（300 个、299 个逐字节不变、AF 只改允许字段、
    motionTrack = r2-v34 + loop、rhythm 124 / 61、上传清单 8 = 3 成片 + 1 循环轨道 + 4 目录；两个指针预览）；篡改输入 → build 拒绝；同 published-at 重建同 SHA；
  2 verify dry-run / local / 篡改 → 不过；
  3 假「线上」：snapshot（四个指针 + af-plans/beta、stable 404 + 沿用对象）、absent（8）、上传后 online、channels（6）；
  4 pointer_r2v35.py：prepare → dev（gate / 写 / readback / 预检）→ af-dev（gate / If-Match 覆盖 / readback / 预检）→ report；顺序门禁、预检不过 → 3 → 回滚（写回原文）→ 停；
    beta / stable 被动过 → 1；循环轨道对象缺 → 3。
  python tools/airflare-r2-v35/publish/test_publish.py      # 最后一行 {"passed": N, "total": N, "failed": []}；退出码 0
"""
import copy, hashlib, json, os, py_compile, re, shutil, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
PY = sys.executable
RES = []
AF = "breaking-airflare"
PUB_AT = "2026-11-29" + "T19:45:00+08:00"
COVER_KEYS = ["122", "178", "348", "368", "426"]
TRACK_KEY = f"pack/r2-v1/media/{AF}/r2-v33/{AF}.track.json"
TRACK_PATH = "tools/v5/breaking/release/breaking-airflare-r9f.json"
LOOP_KEY = f"pack/r2-v1/media/{AF}/r2-v35/{AF}.loop-track.json"
LOOP_PATH = "tools/airflare-loop/breaking-airflare-r9f-loop.json"
AFP_KEY = "pack/r2-v1/plans/af-plans-r1/af-plans.json"
AFP_PATH = "tools/airflare-r2-v34/publish/af-plans-r1/af-plans.json"
RENDER_COMMIT = "8dc6163f066e731e367713e5991b62a9ee1a8425"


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
def jsave(p, d): json.dump(d, open(p, "w", encoding="utf-8"), ensure_ascii=False)
def git(*a): return subprocess.run(["git", *a], cwd=ROOT, capture_output=True)
def blob(rel): return git("cat-file", "blob", f"HEAD:{rel}").stdout


def main():
    t = tempfile.mkdtemp(prefix="af35-test-")
    S = os.path.join(HERE, "{}")
    B = S.format("build_r2_v35.py"); VF = S.format("verify_r2_v35.py"); PT = S.format("pointer_r2v35.py")
    # ---- 0
    for f in sorted(os.listdir(HERE)):
        if f.endswith(".py"):
            try: py_compile.compile(os.path.join(HERE, f), doraise=True); ok(f"0 compile {f}", True)
            except Exception as e: ok(f"0 compile {f}", False, str(e))
    imp = subprocess.run([PY, "-c", "import sys;sys.path.insert(0,sys.argv[1]);import build_r2_v35,verify_r2_v35,pointer_r2v35,make_fixture,render_check,gitbytes", HERE],
                         cwd=ROOT, capture_output=True, text=True, encoding="utf-8", errors="replace")
    ok("0 import all", imp.returncode == 0, imp.stderr[-300:])
    for card in ("PUBLISH-R2-V35.md", "POINTER-R2-V35-DEV.md"):
        txt = open(os.path.join(HERE, card), encoding="utf-8").read()
        names = set(re.findall(r"\$([A-Za-z_][A-Za-z0-9_]*)", txt)) - {"env", "LASTEXITCODE", "true", "false"}
        low = {}
        for n in names: low.setdefault(n.lower(), set()).add(n)
        clash = {k: sorted(v) for k, v in low.items() if len(v) > 1}
        ok(f"0 {card} no case-only variable clash", not clash, clash)
        ok(f"0 {card} no stale r2-v34 tool paths", "tools/airflare-r2-v34/publish/pointer_r2v34" not in txt and "af34_preflight_test.dart\" \"$(" not in txt)
    anc = git("merge-base", "--is-ancestor", RENDER_COMMIT, "HEAD")
    ok("0 HEAD contains approved sample commit 8dc6163f", anc.returncode == 0)
    rq = subprocess.run(["git", "diff", "--quiet", RENDER_COMMIT, "--", "tools/airflare-loop", "tools/airflare-r2-v34", "tools/v5", "drill-anim/lib", "tools/action-package-v3", "tools/app-pack"], cwd=ROOT)
    ok("0 render script / loop page / AF page / runtime / compose untouched since 8dc6163f", rq.returncode == 0)
    chg = subprocess.run(["git", "diff", "--name-only", RENDER_COMMIT, "--"], cwd=ROOT, capture_output=True, text=True).stdout.split()
    ok("0 only tools/airflare-r2-v35/ changed since 8dc6163f", chg and all(x.startswith("tools/airflare-r2-v35/") for x in chg), [x for x in chg if not x.startswith("tools/airflare-r2-v35/")])
    lb = blob(LOOP_PATH)
    ok("0 loop track = approved bytes (blob)", (len(lb), sha(lb)) == (262571, "a92269893eee861232a5e2a2f36248b990e05318c1c620e6cd0f532f6b4735b1"))
    at = git("check-attr", "eol", LOOP_PATH).stdout.decode()
    ok("0 loop track eol=lf", at.strip().endswith("lf"), at)
    tl = subprocess.run([PY, os.path.join(ROOT, "tools/airflare-loop/test_loop.py")], cwd=ROOT, capture_output=True, text=True, encoding="utf-8", errors="replace")
    ok("0 tools/airflare-loop/test_loop.py 9 tests OK", tl.returncode == 0 and "Ran 9 tests" in tl.stderr and tl.stderr.strip().endswith("OK"), tl.stderr[-300:])
    mp = subprocess.run([PY, os.path.join(ROOT, "tools/airflare-loop/page/make_page.py"), "--check"], cwd=ROOT, capture_output=True, text=True)
    ok("0 loop page = r2-v34 AF page + AF-LOOP block (make_page --check)", mp.returncode == 0 and mp.stdout.strip().endswith("ok"), mp.stdout[-200:])
    rs = open(os.path.join(ROOT, "tools/airflare-loop/render-airflare-loop.mjs"), encoding="utf-8").read()
    ok("0 render script constants (loop sha, 248 / step 2, cover 122 → 61, fxref 661)", "ANIM_SHA='a92269893eee861232a5e2a2f36248b990e05318c1c620e6cd0f532f6b4735b1'" in rs
       and "ANIM_COUNT=248" in rs and "STEP=2" in rs and "COVER_TRACK=122" in rs and "SRC_COUNT=661" in rs)
    sys.path.insert(0, HERE)
    import build_r2_v35 as BM
    F = jload(os.path.join(HERE, "airflare-r2v35-fields.json"))
    bad_body = []
    for x in F["body"]["files"]:
        b = open(os.path.join(ROOT, x["file"]), "rb").read()
        if not x["file"].endswith(".glb"): b = b.replace(b"\r\n", b"\n")
        if (sha(b), len(b)) != (x["sha256"], x["bytes"]) or f"sha256:'{x['sha256']}'" not in rs: bad_body.append(x["name"])
    ok("0 approved body files = original bytes (offline, LF) = render script constants", not bad_body, bad_body)
    ok("0 fields body = r2-v34 fields body", F["body"]["files"] == jload(os.path.join(ROOT, "tools/airflare-r2-v34/publish/airflare-r2v34-fields.json"))["body"]["files"])
    base = jload(os.path.join(HERE, "base-r2-v34", "catalog.json"))
    ok("0 base / live-before bytes", sha(blob("tools/airflare-r2-v35/publish/base-r2-v34/catalog.json")) == BM.SRC_CATALOG_SHA
       and sha(blob("tools/airflare-r2-v35/publish/base-r2-v34/catalog/catalog.json")) == BM.SRC_SEMANTIC_SHA
       and sha(blob("tools/airflare-r2-v35/publish/live-before/dev-pointer.json")) == BM.SRC_DEV_SHA
       and sha(blob("tools/airflare-r2-v35/publish/live-before/af-dev-pointer.json")) == BM.SRC_AFDEV_SHA
       and sha(blob("tools/airflare-r2-v35/publish/live-before/beta-pointer.json")) == sha(blob("tools/airflare-r2-v35/publish/live-before/stable-pointer.json"))
       == "ed8e644378593185718e94602f70bcff128fb9785070358bb013711eccd6bfbd" and sha(blob(AFP_PATH)) == BM.AF_PLANS["sha256"])
    ok("0 fields = constants", F["loopTrack"]["sha256"] == BM.LOOP["sha256"] and F["video"]["coverVideoFrame"] == BM.COVER_VIDEO and F["video"]["frames"] == BM.VIDEO_FRAMES
       and F["approvedSample"]["commit"] == BM.RENDER_COMMIT and F["afPlans"]["sha256"] == BM.AF_PLANS["sha256"])
    head = git("rev-parse", "HEAD").stdout.decode().strip()
    old = next(x for x in base["actions"] if x["id"] == AF)
    # ---- 1
    fx = os.path.join(t, "fx")
    c, j = run([S.format("make_fixture.py"), fx]); ok("1 fixture", c == 0, j)
    fixture_videos = j.get("themeVideos") or {}
    R, P = os.path.join(fx, "render"), os.path.join(fx, "pack")
    c, j = run([S.format("render_check.py"), R]); ok("1 render_check refuses non-approved bytes", c == 1 and j.get("approvedSampleMatch") is False, j)
    c, j = run([S.format("render_check.py"), R, "--allow-rerender"])
    ok("1 render_check --allow-rerender ok", c == 0 and j.get("ok") and j.get("cover") == 61 and j.get("loopFrames") == 124 and j["crotchfixApplied"]["frames"] == 124, j)
    F2 = copy.deepcopy(F)
    pk_ = jload(os.path.join(R, "packages", AF, "package.json"))
    for th in ("light", "dark"):
        v = pk_["skins"]["v5-toon"]["themes"][th]["video"]; F2["approvedSample"]["qaVideos"][th].update(bytes=v["bytes"], sha256=v["sha256"])
    os.chdir(ROOT)

    class A_:
        render_root = R; allow_rerender = False
    pr_ = []; _, _, inf = BM.master_checks(A_, F2, pr_)
    ok("1 approved-sample match logic (qaVideos = package theme videos)", not pr_ and inf["approvedSampleMatch"] is True and set(fixture_videos) == {"light", "dark"}, pr_)
    c, j = run([B, "--out", os.path.join(t, "draft"), "--source-commit", head, "--draft"])
    ok("1 build draft ok", c == 0 and j.get("ok") and j.get("untouched") == 299 and j["rhythm"] == {"frames": 124, "durationSeconds": 4.1333, "coverFrame": 61}
       and j["afPlans"]["kept"] and j["afPlans"]["minCatalogPack"] == "r2-v34", j)

    def bad_render(label, fn, media=None, flag=True):
        R2 = os.path.join(t, "bad-r-" + label); shutil.copytree(R, R2); fn(R2)
        P2 = os.path.join(t, "bad-p-" + label); shutil.copytree(P, P2)
        if media: media(P2)
        c_, j_ = run([B, "--out", P2, "--source-commit", head, "--render-root", R2, "--media-root", P2] + (["--allow-rerender"] if flag else []))
        ok(f"1 build refuses {label}", c_ == 1 and not os.path.exists(os.path.join(P2, "catalog.json")), j_)

    def mut(rel, fn):
        def f(R2):
            p = os.path.join(R2, rel); d = jload(p); fn(d); jsave(p, d)
        return f
    MAN, PKG, INFO, POSE = f"masters/{AF}/layer-manifest.json", f"packages/{AF}/package.json", "_airflare-work/info.json", "_airflare-work/pose.json"

    def man_and_pkg(fn):   # 改母帧清单，同时让成片包记的母帧 SHA 跟上（只测这一项条件）
        def f(R2):
            mut(MAN, fn)(R2); mp_ = os.path.join(R2, MAN)
            mut(PKG, lambda d: d["masters"].update(sha256=sha(open(mp_, "rb").read())))(R2)
        return f
    bad_render("not approved sample (no --allow-rerender)", lambda R2: None, flag=False)
    bad_render("recipe = r9f full track (r2-v34 render)", man_and_pkg(lambda d: d["recipe"].update(path=TRACK_PATH, sha256=BM.TRACK["sha256"])))
    bad_render("size 360 sample", man_and_pkg(lambda d: d.update(size=360)))
    bad_render("loopFrames 330", man_and_pkg(lambda d: d.update(loopFrames=330)))
    bad_render("anim src range", man_and_pkg(lambda d: d["v5"]["anim"]["src"].update(range=[178, 425])))
    bad_render("cover 62", man_and_pkg(lambda d: d["v5"]["cover"].update(videoFrame=62, trackFrame=124)))
    bad_render("package peak not 61", mut(PKG, lambda d: d["keyframes"].update(peak=60)))
    bad_render("masters changed after package", mut(MAN, lambda d: d.update(note="x")))
    bad_render("crotchfix layer off", mut(INFO, lambda d: d["crotchfix"].update(v31=False)))
    bad_render("toon-r6 loaded", mut(INFO, lambda d: d.update(loaded=[x.replace("/tools/airflare-loop/page/toon-r5.js", "/tools/v5/runtime/toon-r6.js") for x in d["loaded"]])))
    bad_render("wristfix glb loaded", mut(INFO, lambda d: d["loaded"].append("/tools/v5/runtime/model/coach-v3r3-wristfix.glb")))
    bad_render("fxref missing", mut(INFO, lambda d: d.update(afloop={"fxref": 0})))
    bad_render("pose crotchfix error", mut(POSE, lambda d: d["frames"][5]["crotchfix"]["r7"].update(err="boom")))
    bad_render("pose frame map", mut(POSE, lambda d: d["frames"][3].update(anim=7)))
    bad_render("theme video tampered", lambda R2: open(os.path.join(R2, f"packages/{AF}/v5-toon/light/loop.720.mp4"), "ab").write(b"x"))
    bad_render("info.json missing", lambda R2: os.remove(os.path.join(R2, INFO)))
    bad_render("other action exported", lambda R2: None, lambda P2: (os.makedirs(os.path.join(P2, "media", "t-wall-leg-arc-swing", "r2-v35")),
                                                                     open(os.path.join(P2, "media", "t-wall-leg-arc-swing", "r2-v35", "x.webp"), "wb").write(b"x")))
    bad_render("missing video", lambda R2: None, lambda P2: os.remove(os.path.join(P2, "media", AF, "r2-v35", f"{AF}.rgb-alpha.mp4")))
    # 定稿
    c, j = run([B, "--out", P, "--source-commit", head, "--render-root", R, "--media-root", P, "--published-at", PUB_AT, "--allow-rerender"])
    ok("1 build final ok", c == 0 and j.get("ok") and j.get("uploadFiles") == 8 and j.get("mediaFiles") == 3 and j.get("loopTrackFiles") == 1
       and j.get("untouched") == 299 and j["rhythm"] == {"frames": 124, "durationSeconds": 4.1333, "coverFrame": 61} and j["loopTrack"]["objectKey"] == LOOP_KEY, j)
    ok("1 no channels / plans dir", not os.path.exists(os.path.join(P, "channels")) and not os.path.exists(os.path.join(P, "plans")))
    plan = jload(os.path.join(P, "plan.json"))
    ok("1 plan kinds / keys", [e["kind"] for e in plan] == ["video", "cover", "thumbnail", "loop-track"] + ["catalog"] * 4
       and plan[3]["objectKey"] == LOOP_KEY and plan[3]["contentType"] == "application/json" and open(plan[3]["source"], "rb").read() == lb
       and all(e["objectKey"].startswith(f"pack/r2-v1/media/{AF}/r2-v35/") for e in plan[:4]) and [e["objectKey"] for e in plan[4:]] ==
       [f"pack/r2-v35/{n}" for n in ("catalog.json", "catalog/catalog.json", "report.json", "media-receipts.json")], [e["objectKey"] for e in plan])
    cat = jload(os.path.join(P, "catalog.json"))
    ok("1 299 byte-identical", sum(dump(x) == dump(y) for x, y in zip(cat["actions"], base["actions"])) == 299)
    new = next(x for x in cat["actions"] if x["id"] == AF)
    ok("1 af only allowed fields", {k for k in set(new) | set(old) if new.get(k) != old.get(k)} <= BM.AF_CHANGED and list(new) == list(old) and new["sourceRevision"] == old["sourceRevision"])
    mt, omt = new["motionTrack"], old["motionTrack"]
    ok("1 motionTrack = r2-v34 + loop (last)", {k: v for k, v in mt.items() if k != "loop"} == omt and list(mt) == list(omt) + ["loop"])
    lp = mt["loop"]
    ok("1 motionTrack.loop receipt", list(lp) == BM.LOOP_KEYS and (lp["path"], lp["bytes"], lp["sha256"], lp["frames"], lp["fps"], lp["laps"], lp["source"]["range"]) ==
       (f"media/{AF}/r2-v35/{AF}.loop-track.json", 262571, BM.LOOP["sha256"], 248, 120, 2, [246, 493]) and lp["downloadUrl"] == "https://media.uuugk.win/pack/r2-v1/" + lp["path"]
       and lp["videoMapping"]["videoFrames"] == 124 and lp["videoMapping"]["coverVideoFrame"] == 61 and lp["seamless"] is True and lp["frameMap"]["blendLoopFrames"] == [[236, 247], [0, 11]])
    ok("1 files r2-v35 + rhythm + revisions + source", all(f["path"].startswith(f"media/{AF}/r2-v35/") for f in new["files"].values()) and new["revision"] == f"{AF}-r2-v35"
       and new["mediaRevision"] == new["packRevision"] == "r2-v35" and (new["rhythm"]["frames"], new["rhythm"]["coverFrame"]) == (124, 61)
       and {k: v for k, v in new["rhythm"].items() if k not in BM.RHYTHM_CHANGED} == {k: v for k, v in old["rhythm"].items() if k not in BM.RHYTHM_CHANGED}
       and new["source"]["renderScript"] == "tools/airflare-loop/render-airflare-loop.mjs" and new["source"]["track"]["sha256"] == BM.LOOP["sha256"] and list(new["source"]) == list(old["source"]))
    md, mb = cat["mediaDistribution"], base["mediaDistribution"]
    ok("1 top-level", cat["pack"] == "r2-v35" and cat["previousPack"] == "r2-v34" and cat["latestOverrides"] == base["latestOverrides"] and cat["voiceCommon"] == base["voiceCommon"]
       and cat["semanticCatalog"] == base["semanticCatalog"] and md["mediaFiles"] == mb["mediaFiles"] and (md["motionTrackFiles"], md["motionTrackBytes"]) == (2, 686997 + 262571)
       and cat["sourceRuns"][:-1] == base["sourceRuns"] and cat["sourceRuns"][-1]["commit"] == RENDER_COMMIT)
    rep = jload(os.path.join(P, "report.json"))
    ptr = jload(os.path.join(P, "pointer-preview.json")); ptra = jload(os.path.join(P, "pointer-preview-af.json"))
    dev0 = jload(os.path.join(HERE, "live-before", "dev-pointer.json")); af0 = jload(os.path.join(HERE, "live-before", "af-dev-pointer.json"))
    ok("1 pointer previews", {k: v for k, v in ptr.items() if k not in BM.PTR_CHANGED} == {k: v for k, v in dev0.items() if k not in BM.PTR_CHANGED}
       and {k: v for k, v in ptra.items() if k not in BM.PTR_CHANGED} == {k: v for k, v in af0.items() if k not in BM.PTR_CHANGED}
       and list(ptra) == list(ptr) and {k: v for k, v in ptra.items() if k != "plans"} == {k: v for k, v in ptr.items() if k != "plans"} and ptra["plans"] == af0["plans"])
    ok("1 local af-plans copy for E-step routing (not uploaded)", open(os.path.join(P, "af-plans/af-plans-r1/af-plans.json"), "rb").read() == blob(AFP_PATH)
       and AFP_KEY not in [e["objectKey"] for e in plan])
    cs, cb = rep["catalog"]["sha256"], rep["catalog"]["bytes"]
    P2 = os.path.join(t, "rebuild"); shutil.copytree(os.path.join(P, "media"), os.path.join(P2, "media"))
    c, j = run([B, "--out", P2, "--source-commit", head, "--render-root", R, "--media-root", P2, "--published-at", PUB_AT, "--allow-rerender"])
    ok("1 rebuild same sha (loop track already present)", c == 0 and j["catalog"]["sha256"] == cs, j)
    P3 = os.path.join(t, "rebuild-badloop"); shutil.copytree(os.path.join(P, "media"), os.path.join(P3, "media"))
    open(os.path.join(P3, f"media/{AF}/r2-v35/{AF}.loop-track.json"), "ab").write(b" ")
    c, j = run([B, "--out", P3, "--source-commit", head, "--render-root", R, "--media-root", P3, "--published-at", PUB_AT, "--allow-rerender"])
    ok("1 rebuild refuses foreign loop-track file", c != 0 and not os.path.exists(os.path.join(P3, "catalog.json")), j)
    # ---- 2
    c, j = run([VF, "--dry-run", os.path.join(t, "draft", "catalog.draft.json")]); ok("2 dry-run", c == 0 and j.get("checked") == 4, j)
    c, j = run([VF, "local", os.path.join(P, "catalog.json"), "--media-root", P]); ok("2 local 5", c == 0 and j.get("checked") == 5, j)
    lpf = os.path.join(P, f"media/{AF}/r2-v35/{AF}.loop-track.json"); keep = open(lpf, "rb").read(); open(lpf, "ab").write(b" ")
    c, j = run([VF, "local", os.path.join(P, "catalog.json"), "--media-root", P]); ok("2 local tamper loop track fails", c == 1, j)
    open(lpf, "wb").write(keep)
    for lab, fn in (("loop sha", lambda a: a["motionTrack"]["loop"].update(sha256="0" * 64)),
                    ("phaseCovers changed", lambda a: a["motionTrack"]["phaseCovers"].update({"241": a["motionTrack"]["phaseCovers"].pop("368")})),
                    ("segments changed", lambda a: a["motionTrack"]["segments"]["phases"][0]["segments"][0].update(coverFrame=120)),
                    ("videoMapping changed", lambda a: a["motionTrack"]["videoMapping"].update(videoFrames=124)),
                    ("loop missing", lambda a: a["motionTrack"].pop("loop")),
                    ("track changed", lambda a: a["motionTrack"].update(path=f"media/{AF}/r2-v35/{AF}.track.json")),
                    ("rhythm cover", lambda a: a["rhythm"].update(coverFrame=184)),
                    ("flag changed", lambda a: a.update(availableForTraining=True))):
        cj = jload(os.path.join(P, "catalog.json")); fn(next(x for x in cj["actions"] if x["id"] == AF)); jsave(os.path.join(t, "bad.json"), cj)
        c, j = run([VF, "--dry-run", os.path.join(t, "bad.json")]); ok(f"2 structure {lab} fails", c == 1, j)
    # ---- 3 假线上
    O = os.path.join(t, "origin"); env = {"AF35_ORIGIN": O}
    for d in ("pack/channels/af-plans", "pack/r2-v34/catalog", "pack/r2-v1/plans/flare-plans-r5", "pack/r2-v1/plans/af-plans-r1", "pack/r2-v1/plan-voice/flare-plan-voice-r4", f"pack/r2-v1/media/{AF}/r2-v33"):
        os.makedirs(os.path.join(O, d))
    PUBD = "tools/airflare-r2-v35/publish/"   # 假线上一律写 git blob 原字节（Windows CRLF 检出也与线上一致）
    for ch in ("dev", "beta", "stable"): open(os.path.join(O, f"pack/channels/{ch}.json"), "wb").write(blob(PUBD + f"live-before/{ch}-pointer.json"))
    open(os.path.join(O, "pack/channels/af-plans/dev.json"), "wb").write(blob(PUBD + "live-before/af-dev-pointer.json"))
    open(os.path.join(O, "pack/r2-v34/catalog.json"), "wb").write(blob(PUBD + "base-r2-v34/catalog.json"))
    open(os.path.join(O, "pack/r2-v1/plans/flare-plans-r5/flare-plans.json"), "wb").write(blob(PUBD + "base-plans-r5/flare-plans.json"))
    open(os.path.join(O, "pack/r2-v1/plan-voice/flare-plan-voice-r4/manifest.json"), "wb").write(blob(PUBD + "base-plans-r5/flare-plan-voice-r4.manifest.json"))
    open(os.path.join(O, TRACK_KEY), "wb").write(blob(TRACK_PATH)); open(os.path.join(O, AFP_KEY), "wb").write(blob(AFP_PATH))
    snap = os.path.join(t, "channels-before.json")
    c, j = run([VF, "snapshot", snap, "--no-kept-stills"], env)
    ok("3 snapshot", c == 0 and j.get("packs") == {"dev": "r2-v34", "beta": "r2-v32", "stable": "r2-v32", "af-dev": "r2-v34"} and j.get("r2v35Status") == 404
       and j.get("afOtherStatus") == {"beta.json": 404, "stable.json": 404} and j["plans"]["af-dev"] == "af-plans-r1" and len(j.get("reused") or {}) == 4, j)
    c, j = run([VF, "snapshot", snap, "--no-kept-stills"], env); ok("3 snapshot refuses overwrite", c == 1, j)
    open(os.path.join(O, "pack/channels/af-plans/beta.json"), "wb").write(b"{}")
    c, j = run([VF, "snapshot", os.path.join(t, "snap2.json"), "--no-kept-stills"], env); ok("3 snapshot af-plans/beta exists -> fail", c == 1, j)
    os.remove(os.path.join(O, "pack/channels/af-plans/beta.json"))
    c, j = run([PT, "prepare", "--out", os.path.join(t, "ck"), "--pack-dir", P, "--expect-sha", cs, "--expect-bytes", str(cb), "--check-only", "--before-upload"], env)
    ok("3 pointer check-only before upload", c == 0 and j.get("wrote") is False, j)
    c, j = run([VF, "absent", os.path.join(P, "catalog.json"), "--plan", os.path.join(P, "plan.json")], env); ok("3 absent 8", c == 0 and j.get("checked") == 8, j)
    for e in plan[:3]:
        d = os.path.join(O, e["objectKey"]); os.makedirs(os.path.dirname(d), exist_ok=True); shutil.copy(e["source"], d)
    c, j = run([VF, "online", os.path.join(P, "catalog.json"), "--plan", os.path.join(P, "plan.json"), "--spot", "0", "--no-reused"], env); ok("3 online partial fails", c == 1, j)
    for e in plan:
        d = os.path.join(O, e["objectKey"]); os.makedirs(os.path.dirname(d), exist_ok=True); shutil.copy(e["source"], d)
    c, j = run([VF, "absent", os.path.join(P, "catalog.json"), "--plan", os.path.join(P, "plan.json")], env); ok("3 absent after upload fails", c == 1, j)
    c, j = run([VF, "online", os.path.join(P, "catalog.json"), "--plan", os.path.join(P, "plan.json"), "--spot", "0", "--no-kept-stills"], env)
    ok("3 online 8 + plans r5 + voice r4 + r9f track + af-plans = 12", c == 0 and j.get("checked") == 12, j)
    c, j = run([VF, "channels", os.path.join(P, "catalog.json"), "--before", snap], env); ok("3 channels unchanged (4 pointers + 2 af 404)", c == 0 and j.get("checked") == 6, j)
    # ---- 4 指针：dev → af-dev
    pre = ["--pack-dir", P, "--expect-sha", cs, "--expect-bytes", str(cb)]
    sdks = ("0.8.0", "1.0.1", "1.0.2", "1.0.3", "1.0.3-detail", "1.0.4"); psdks = sdks[2:]
    field = {"0.8.0": "0.8.0", "1.0.1": "1.0.1", "1.0.2": "1.0.2", "1.0.3": "1.0.3", "1.0.3-detail": "1.0.3", "1.0.4": "1.0.3"}
    import pointer_r2v35 as PM

    def logs(vdir, bad=None):
        ls, pls = [], []
        S_ = PM.St(vdir)
        for s_ in sdks:
            r = dict(PM.expect_pf(S_, "dev")); r.update(sdk=field[s_], guideSentences=616, baseGuideSentences=616)
            if bad == s_: r["loopFileOk"] = False
            lp_ = os.path.join(vdir, "preflight", f"dev-{s_}.log")
            open(lp_, "w", encoding="utf-8").write(f"AF35_PREFLIGHT {json.dumps(r)}\nAF35_PREFLIGHT {json.dumps(r)}\n00:01 +1: All tests passed!\nFLUTTER_EXIT 0\n"); ls.append(lp_)
        for s_ in psdks:
            r = dict(PM.expect_plans_pf(S_, "dev")); r.update(sdk=field[s_], events=["pack.updated(pack: r2-v35, reason: null)", "plans.updated(pack: r2-v35, reason: null)"])
            lp_ = os.path.join(vdir, "preflight", f"dev-plans-{s_}.log")
            open(lp_, "w", encoding="utf-8").write(f"PLANS35_PREFLIGHT {json.dumps(r)}\n00:01 +1: All tests passed!\nFLUTTER_EXIT 0\n"); pls.append(lp_)
        return ["--log"] + ls + ["--plans-log"] + pls

    def aflog(vdir, bad=False):
        S_ = PM.St(vdir); r = dict(PM.expect_af_pf(S_)); r["events"] = ["pack.updated(pack: r2-v35, reason: null)", "plans.updated(pack: r2-v35, reason: null)"]
        if bad: r["loopFileOk"] = False
        lp_ = os.path.join(vdir, "preflight", "af-dev-1.0.4.log")
        open(lp_, "w", encoding="utf-8").write(f"AFPLANS35_PREFLIGHT {json.dumps(r)}\n00:01 +1: All tests passed!\nFLUTTER_EXIT 0\n")
        return ["--log", lp_]

    def write(o, ch, src):
        dst = os.path.join(o, PM.KEY[ch]); os.makedirs(os.path.dirname(dst), exist_ok=True); shutil.copy(src, dst)
    V = os.path.join(t, "ptr")
    c, j = run([PT, "prepare", "--out", V, "--pack-dir", P, "--expect-sha", "0" * 64, "--expect-bytes", str(cb)], env); ok("4 prepare wrong sha fails", c == 1, j)
    c, j = run([PT, "prepare", "--out", V] + pre, env)
    ok("4 prepare", c == 0 and j.get("next") == "gate dev" and j["channels"]["af-dev"]["before"] == "1b0e8d089c02" and j["channels"]["dev"]["before"] == "31448a11cea6", j)
    nd, na = jload(os.path.join(V, "channels", "dev.json")), jload(os.path.join(V, "channels", "af-dev.json"))
    ok("4 new dev pointer (5 keys, plans r5 kept)", nd["pack"] == "r2-v35" and nd["catalog_sha256"] == cs and nd["plans"] == dev0["plans"] and list(nd) == list(dev0)
       and {k: v for k, v in nd.items() if k not in PM.KEYS} == {k: v for k, v in dev0.items() if k not in PM.KEYS})
    ok("4 new af-dev pointer = af-dev before with 5 keys = new dev except plans", {k: v for k, v in na.items() if k != "plans"} == {k: v for k, v in nd.items() if k != "plans"}
       and na["plans"] == af0["plans"] and list(na) == list(af0) and {k: v for k, v in na.items() if k not in PM.KEYS} == {k: v for k, v in af0.items() if k not in PM.KEYS})
    ok("4 rollbacks = live originals", open(os.path.join(V, "rollback", "dev.json"), "rb").read() == blob("tools/airflare-r2-v35/publish/live-before/dev-pointer.json")
       and open(os.path.join(V, "rollback", "af-dev.json"), "rb").read() == blob("tools/airflare-r2-v35/publish/live-before/af-dev-pointer.json"))
    c, j = run([PT, "prepare", "--out", V] + pre, env); ok("4 prepare twice refused", c == 2, j)
    c, j = run([PT, "gate", "af-dev", "--out", V], env); ok("4 gate af-dev before dev refused", c == 2, j)
    c, j = run([PT, "gate", "dev", "--out", V], env); ok("4 gate dev", c == 0 and j.get("objectKey") == "pack/channels/dev.json" and "If-Match" in j.get("mode", ""), j)
    write(O, "dev", os.path.join(V, "channels", "dev.json"))
    c, j = run([PT, "readback", "dev", "--out", V], env); ok("4 readback dev", c == 0, j)
    V2 = os.path.join(t, "ptr-bad"); shutil.copytree(V, V2); O2 = os.path.join(t, "origin2"); shutil.copytree(O, O2); env2 = {"AF35_ORIGIN": O2}
    c, j = run([PT, "preflight", "dev", "--out", V2] + logs(V2, bad="1.0.1"), env2); ok("4b preflight dev bad loop -> 3", c == 3, j)
    write(O2, "dev", os.path.join(V2, "rollback", "dev.json"))
    c, j = run([PT, "rollback-verify", "dev", "--out", V2], env2); ok("4b rollback-verify dev (original bytes back)", c == 0 and j.get("stillOnNew") == [], j)
    c, j = run([PT, "gate", "af-dev", "--out", V2], env2); ok("4b gate af-dev after dev rollback refused", c == 2, j)
    c, j = run([PT, "preflight", "dev", "--out", V] + logs(V), env); ok("4 preflight dev", c == 0 and j.get("next") == "gate af-dev", j)
    c, j = run([PT, "gate", "af-dev", "--out", V], env)
    ok("4 gate af-dev (If-Match overwrite)", c == 0 and j.get("objectKey") == "pack/channels/af-plans/dev.json" and "If-Match" in j.get("mode", ""), j)
    keepb = open(os.path.join(O, "pack/channels/beta.json"), "rb").read()
    open(os.path.join(O, "pack/channels/beta.json"), "wb").write(keepb.replace(b'"r2-v32"', b'"r2-v31"'))
    c, j = run([PT, "gate", "af-dev", "--out", V], env); ok("4 gate af-dev with beta tampered -> 1", c == 1, j)
    open(os.path.join(O, "pack/channels/beta.json"), "wb").write(keepb)
    open(os.path.join(O, "pack/channels/af-plans/stable.json"), "wb").write(b"{}")
    c, j = run([PT, "gate", "af-dev", "--out", V], env); ok("4 gate af-dev with af-plans/stable created -> 1", c == 1, j)
    os.remove(os.path.join(O, "pack/channels/af-plans/stable.json"))
    V3 = os.path.join(t, "ptr-afbad"); shutil.copytree(V, V3); O3 = os.path.join(t, "origin3"); shutil.copytree(O, O3); env3 = {"AF35_ORIGIN": O3}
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
    ok("4 report ok", c == 0 and j["channels"]["dev"]["pack"] == "r2-v35" and j["channels"]["dev"]["plans"] == "flare-plans-r5" and j["channels"]["af-dev"]["plans"] == "af-plans-r1"
       and j["channels"]["af-dev"]["pack"] == "r2-v35" and j["channels"]["beta"]["untouched"] and j["channels"]["stable"]["untouched"] and j["channels"]["beta"]["pack"] == "r2-v32", j)
    c, j = run([VF, "channels", os.path.join(P, "catalog.json"), "--before", snap], env); ok("4 channels now differ", c == 1, j)
    shutil.rmtree(t, ignore_errors=True)
    failed = [(n, i) for n, g, i in RES if not g]
    for n, i in failed: print("FAIL", n, json.dumps(i, ensure_ascii=False)[:700])
    print(json.dumps({"passed": len(RES) - len(failed), "total": len(RES), "failed": [n for n, _ in failed]}, ensure_ascii=False))
    sys.exit(1 if failed else 0)


if __name__ == "__main__": main()
