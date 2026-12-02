#!/usr/bin/env python3
"""r2-v34（r2-v33 只改 breaking-airflare：定稿身体新成片 + motionTrack.phaseCovers / onboardingFigure；新增 AF 计划包 af-plans-r1 与 AF 渠道指针）发布脚本沙箱自测。
不联网、不写线上（「线上」= 本机临时目录，AF34_ORIGIN）。正式成片还没出来，用 make_fixture.py 的夹具。
  0 每个 .py 编译 + import；三张卡 PowerShell 变量名不只差大小写；渲染脚本 node --check + 写死常量；AF 页 = 共用页 + 6 段标记块（make_page.py --check）；
    定稿身体文件原字节；共用渲染页 / runtime 一个字节都没改；本分支只加 tools/airflare-r2-v34/；af-plans 由 AirFlare-App cad2a39 源文件原样生成；
  1 夹具 → render_check、build 草稿 / 定稿（300 个、299 个逐字节不变、AF 只改允许字段、motionTrack 只加 phaseCovers + onboardingFigure、轨道仍 r2-v33 对象、
    上传清单 14 = 3 成片 + 6 静帧 + 1 AF 计划包 + 4 目录；两个指针预览）；篡改输入 → build 拒绝；同 published-at 重建同 SHA；
  2 verify dry-run / local / 篡改 → 不过；
  3 假「线上」：snapshot（含 af-plans/dev 404）、absent（14）、上传后 online、channels；
  4 pointer_r2v34.py：prepare → dev（gate / 写 / readback / 预检）→ af-dev（gate / 新建 / readback / 预检）→ report；顺序门禁、预检不过 → 3 → 回滚 → 停；
    beta / stable 被动过 → 1。
  python tools/airflare-r2-v34/publish/test_publish.py      # 最后一行 {"passed": N, "total": N, "failed": []}；退出码 0
"""
import copy, hashlib, json, os, py_compile, re, shutil, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
PY = sys.executable
RES = []
AF = "breaking-airflare"
PUB_AT = "2026-11-29T16:30:00+08:00"
COVER_KEYS = ["122", "178", "348", "368", "426"]
TRACK_KEY = f"pack/r2-v1/media/{AF}/r2-v33/{AF}.track.json"
TRACK_PATH = "tools/v5/breaking/release/breaking-airflare-r9f.json"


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


def main():
    t = tempfile.mkdtemp(prefix="af34-test-")
    S = os.path.join(HERE, "{}")
    B = S.format("build_r2_v34.py"); VF = S.format("verify_r2_v34.py"); PT = S.format("pointer_r2v34.py")
    # ---- 0
    for f in sorted(os.listdir(HERE)) + ["../page/make_page.py", "../make_stills.py"]:
        if f.endswith(".py"):
            try: py_compile.compile(os.path.join(HERE, f), doraise=True); ok(f"0 compile {f}", True)
            except Exception as e: ok(f"0 compile {f}", False, str(e))
    imp = subprocess.run([PY, "-c", "import sys;sys.path.insert(0,sys.argv[1]);import build_r2_v34,verify_r2_v34,pointer_r2v34,make_fixture,render_check,gitbytes,make_af_plans", HERE],
                         cwd=ROOT, capture_output=True, text=True, encoding="utf-8", errors="replace")
    ok("0 import all", imp.returncode == 0, imp.stderr[-300:])
    for card in ("RENDER-AIRFLARE-R2V34.md", "PUBLISH-R2-V34.md", "POINTER-R2-V34-DEV.md"):
        txt = open(os.path.join(HERE, card), encoding="utf-8").read()
        names = set(re.findall(r"\$([A-Za-z_][A-Za-z0-9_]*)", txt)) - {"env", "LASTEXITCODE", "true", "false"}
        low = {}
        for n in names: low.setdefault(n.lower(), set()).add(n)
        clash = {k: sorted(v) for k, v in low.items() if len(v) > 1}
        ok(f"0 {card} no case-only variable clash", not clash, clash)
    rs = os.path.join(HERE, "..", "render-airflare-r2v34.mjs")
    nc = subprocess.run(["node", "--check", rs], capture_output=True, text=True)
    src = open(rs, encoding="utf-8").read()
    ok("0 render script syntax + constants", nc.returncode == 0 and "ANIM_SHA='5cdead11b0a3d8614b885350292c6cef121994399c758a322e6bdebd785c1351'" in src
       and "ANIM_COUNT=661" in src and "COVER_TRACK=368" in src and "qa/airflare-r2-v34" in src
       and all(f"trackFrame:{f}" in src for f in (122, 178, 348, 426)) and "key:'onboarding',kind:'onboarding',trackFrame:368" in src, nc.stderr[-300:])
    # 渲染机在 82691983 出的成片 / 静帧照样能进本卡：渲染依赖与 82691983 一字不差；渲染脚本只改了最后一行报告里的 ${pdir}（块内变量，渲染全做完后报 ReferenceError）
    R0 = "826919832aacb34e133eeab04b1169d495f3f71d"
    rq = subprocess.run(["git", "diff", "--quiet", R0, "--", "tools/airflare-r2-v34/page", "tools/airflare-r2-v34/make_stills.py", "tools/v5", "drill-anim/lib", "tools/action-package-v3"], cwd=ROOT)
    rd = subprocess.run(["git", "diff", "-U0", "--no-color", R0, "--", "tools/airflare-r2-v34/render-airflare-r2v34.mjs"], cwd=ROOT, capture_output=True, text=True, encoding="utf-8", errors="replace").stdout
    rm_ = [x[1:] for x in rd.splitlines() if x.startswith("-") and not x.startswith("---")]; ad_ = [x[1:] for x in rd.splitlines() if x.startswith("+") and not x.startswith("+++")]
    ok("0 render @82691983 accepted (deps identical; script = only report pdir fix)", rq.returncode == 0 and (not rd or (len(rm_) == len(ad_) == 1
       and rm_[0].replace("${pdir}", "${path.join(out,'packages',ID)}") == ad_[0])), rd[-400:])
    mp = subprocess.run([PY, os.path.join(HERE, "..", "page", "make_page.py"), "--check"], cwd=ROOT, capture_output=True, text=True)
    ok("0 AF page = shared page + 6 marked blocks (make_page --check)", mp.returncode == 0, mp.stdout[-300:])
    sys.path.insert(0, HERE)
    import build_r2_v34 as BM
    import make_af_plans as AFP
    F = jload(os.path.join(HERE, "airflare-r2v34-fields.json"))
    lfb = lambda rel: open(os.path.join(ROOT, rel), "rb").read()
    # 离线、确定：只比本地字节与 page/SOURCE.md 记下的完整 SHA（不联网；在线比对不在本测试里）。
    # 文本文件（非 .glb）按 LF 比：Windows 上 core.autocrlf 会把 text=auto 的 tools/v5/runtime/fx.js 检出成 CRLF
    # （仓库 blob 是 LF，渲染脚本也按 LF 核 SHA）；d3d5caa8 版本拿原始字节数比，Windows 上 fx 必然不等 → 95/96。
    src_md = open(os.path.join(HERE, "..", "page", "SOURCE.md"), encoding="utf-8").read()
    def body_bytes(f):
        b = lfb(f)
        return b if f.endswith(".glb") else b.replace(b"\r\n", b"\n")
    bad_body = []
    for x in F["body"]["files"]:
        b = body_bytes(x["file"])
        if (sha(b), len(b)) != (x["sha256"], x["bytes"]) or f"`{x['sha256']}`" not in src_md:
            bad_body.append({"name": x["name"], "file": x["file"], "sha256": sha(b), "bytes": len(b), "want": [x["sha256"], x["bytes"]],
                             "inSOURCE.md": f"`{x['sha256']}`" in src_md, "rawHasCR": b"\r\n" in lfb(x["file"])})
    ok("0 approved body files = preview original bytes (offline, LF-normalised text, = page/SOURCE.md)", not bad_body
       and [x["sha256"][:8] for x in F["body"]["files"]] == ["ce9b7f1f", "49e49946", "4ddb1edf", "6236b03d", "0eabfa49", "c08ec4b6"], bad_body)
    ok("0 render script body constants = fields", all(f"sha256:'{x['sha256']}'" in src and f"bytes:{x['bytes']}" in src for x in F["body"]["files"]))
    shp = subprocess.run(["git", "diff", "--quiet", "1d689bdc08c0a25b7baa1d9f4e918485f5351269", "--", "tools/v5", "drill-anim/lib", "tools/action-package-v3", "tools/app-pack"], cwd=ROOT)
    ok("0 shared render code / runtime untouched since r2-v33 (1d689bdc)", shp.returncode == 0)
    chg = subprocess.run(["git", "diff", "--name-only", "1d689bdc08c0a25b7baa1d9f4e918485f5351269", "--"], cwd=ROOT, capture_output=True, text=True).stdout.split()
    ok("0 only tools/airflare-r2-v34/ changed since r2-v33 branch", chg and all(x.startswith("tools/airflare-r2-v34/") for x in chg), [x for x in chg if not x.startswith("tools/airflare-r2-v34/")])
    at = git("check-attr", "eol", "tools/airflare-r2-v34/page/move-airflare.js", "tools/airflare-r2-v34/page/toon-r5.js", "tools/airflare-r2-v34/page/crotchfix.js").stdout.decode()
    ok("0 AF page js eol=lf", at.count(": eol: lf") == 3, at)
    gb = git("check-attr", "binary", "tools/airflare-r2-v34/page/model/coach-v3r3.glb").stdout.decode()
    ok("0 coach-v3r3.glb binary", gb.strip().endswith("set"), gb)
    c, j = run([S.format("make_af_plans.py"), "--check"]); ok("0 af-plans = cad2a39 source regenerated", c == 0 and j.get("sha256") == sha(lfb("tools/airflare-r2-v34/publish/af-plans-r1/af-plans.json")), j)
    src_pl = jload(os.path.join(HERE, "af-plans-src", "af-local-plans.json")); afj = jload(os.path.join(HERE, "af-plans-r1", "af-plans.json"))
    ok("0 af-plans verbatim + SDK fields", afj["plans"] == src_pl["plans"] and "pendingWarmupTiers" not in afj and "pendingWarmupTiers" not in src_pl and afj["note"] == src_pl["note"]
       and [f"{p['id']}:{p.get('tier')}" for p in afj["plans"] if p["kind"] == "warmup"] == ["af-warmup-t1:1", "af-warmup:2", "af-warmup-t3:3"]
       and (afj["schema"], afj["app"], afj["version"], afj["min_catalog_pack"]) == (1, "af-plans", "af-plans-r1", "r2-v34") and len(afj["plans"]) == 96
       and afj["source"]["commit"] == "cad2a39ab65eb2737f5904eee3d79ff56f162d96" and afj["voice_manifest"]["sha256"] == BM.PV_SHA)
    head = git("rev-parse", "HEAD").stdout.decode().strip()
    base = jload(os.path.join(HERE, "base-r2-v33", "catalog.json"))
    old = next(x for x in base["actions"] if x["id"] == AF)
    # ---- 1
    fx = os.path.join(t, "fx")
    c, j = run([S.format("make_fixture.py"), fx]); ok("1 fixture", c == 0, j)
    R, P = os.path.join(fx, "render"), os.path.join(fx, "pack")
    c, j = run([S.format("render_check.py"), R])
    ok("1 render_check ok", c == 0 and j.get("ok") and j.get("cover") == 184 and len(j.get("stills") or {}) == 6
       and j.get("body") == ["model:ce9b7f1f", "toon:49e49946", "hair:4ddb1edf", "r7:6236b03d", "v3.1:0eabfa49", "fx:c08ec4b6"], j)
    c, j = run([B, "--out", os.path.join(t, "draft"), "--source-commit", head, "--draft"])
    ok("1 build draft ok", c == 0 and j.get("ok") and j.get("untouched") == 299 and j["afPlans"]["plans"] == 96 and j["afPlans"]["warmupTiers"] == ["af-warmup-t1:1", "af-warmup:2", "af-warmup-t3:3"], j)

    def bad_render(label, fn, media=None, want=None):
        R2 = os.path.join(t, "bad-r-" + label); shutil.copytree(R, R2); fn(R2)
        P2 = os.path.join(t, "bad-p-" + label); shutil.copytree(P, P2)
        if media: media(P2)
        c_, j_ = run([B, "--out", P2, "--source-commit", head, "--render-root", R2, "--media-root", P2])
        ok(f"1 build refuses {label}", c_ == 1 and not os.path.exists(os.path.join(P2, "catalog.json")), j_)

    def mut(rel, fn):
        def f(R2):
            p = os.path.join(R2, rel); d = jload(p); fn(d); jsave(p, d)
        return f
    MAN, PKG, SM = f"masters/{AF}/layer-manifest.json", f"packages/{AF}/package.json", f"stills/{AF}/stills-manifest.json"
    bad_render("r2-v33 body (wristfix model)", mut(MAN, lambda d: d["v5"]["body"]["files"][0].update(file="tools/v5/runtime/model/coach-v3r3-wristfix.glb", sha256="06fb4e73e82a7f47ccc9b42cb16a736feb110f2ff64aa4126f89aedf06372899")))
    bad_render("toon-r6", mut(MAN, lambda d: d["v5"]["body"]["files"][1].update(sha256="0217d8d9feccf99e055253fd1222e23a2a20ea9bac5b055a76a496f177631fff")))
    bad_render("no body record (r2-v33 render)", mut(MAN, lambda d: d["v5"].pop("body")))
    bad_render("r2-v33 page", mut(MAN, lambda d: d["v5"]["crotchfix"].update(page="tools/airflare-r2-v33/page/move-airflare.html")))
    bad_render("cover not 184", mut(PKG, lambda d: d["keyframes"].update(peak=224)))
    bad_render("crotchfix not applied", mut(MAN, lambda d: d["v5"]["crotchfix"]["applied"].update(r7Frames=0)))
    bad_render("stills manifest missing", lambda R2: os.remove(os.path.join(R2, SM)))
    bad_render("stills fx on", mut(SM, lambda d: d.update(fx=True)))
    bad_render("stills body toon-r6", mut(SM, lambda d: d["body"]["files"][1].update(sha256="0" * 64)))
    bad_render("still wrong frame", mut(SM, lambda d: d["files"][2].update(trackFrame=304)))
    bad_render("still bytes tampered", lambda R2: open(os.path.join(R2, f"stills/{AF}/{AF}.phase-loop2.cover.alpha.webp"), "ab").write(b"x"))
    bad_render("still missing", lambda R2: os.remove(os.path.join(R2, f"stills/{AF}/{AF}.onboarding.alpha.webp")))

    def wrong_size(R2):
        from PIL import Image
        p = os.path.join(R2, f"stills/{AF}/{AF}.phase-start1.cover.alpha.webp"); Image.new("RGBA", (640, 640), (0, 0, 0, 0)).save(p, "WEBP")
        d = jload(os.path.join(R2, SM)); b = open(p, "rb").read()
        next(x for x in d["files"] if x["file"].endswith("start1.cover.alpha.webp")).update(bytes=len(b), sha256=sha(b)); jsave(os.path.join(R2, SM), d)
    bad_render("still wrong size", wrong_size)
    bad_render("other action exported", lambda R2: None, lambda P2: (os.makedirs(os.path.join(P2, "media", "t-wall-leg-arc-swing", "r2-v34")),
                                                                     open(os.path.join(P2, "media", "t-wall-leg-arc-swing", "r2-v34", "x.webp"), "wb").write(b"x")))
    bad_render("missing video", lambda R2: None, lambda P2: os.remove(os.path.join(P2, "media", AF, "r2-v34", f"{AF}.rgb-alpha.mp4")))
    # 定稿
    c, j = run([B, "--out", P, "--source-commit", head, "--render-root", R, "--media-root", P, "--published-at", PUB_AT])
    ok("1 build final ok", c == 0 and j.get("ok") and j.get("uploadFiles") == 14 and j.get("mediaFiles") == 3 and j.get("stillFiles") == 6 and j.get("afPlansFiles") == 1
       and j.get("untouched") == 299 and j["rhythm"] == {"frames": 330, "durationSeconds": 11.0, "coverFrame": 184} and list(j["phaseCovers"]) == COVER_KEYS, j)
    ok("1 no channels / plans dir", not os.path.exists(os.path.join(P, "channels")) and not os.path.exists(os.path.join(P, "plans")))
    plan = jload(os.path.join(P, "plan.json"))
    ok("1 plan kinds", [e["kind"] for e in plan] == ["video", "cover", "thumbnail"] + ["still"] * 6 + ["af-plans"] + ["catalog"] * 4, [e["kind"] for e in plan])
    ok("1 plan keys", [e["objectKey"] for e in plan][3:10] == [f"pack/r2-v1/media/{AF}/r2-v34/{AF}.phase-{k}.cover.alpha.webp" for k in ("start1", "start2", "loop1", "loop2", "loop3")]
       + [f"pack/r2-v1/media/{AF}/r2-v34/{AF}.onboarding.alpha.webp", "pack/r2-v1/plans/af-plans-r1/af-plans.json"]
       and all(e["contentType"] == "image/webp" for e in plan[3:9]) and plan[9]["contentType"] == "application/json"
       and open(plan[9]["source"], "rb").read() == open(os.path.join(HERE, "af-plans-r1", "af-plans.json"), "rb").read())
    cat = jload(os.path.join(P, "catalog.json"))
    ok("1 299 byte-identical", sum(dump(x) == dump(y) for x, y in zip(cat["actions"], base["actions"])) == 299)
    new = next(x for x in cat["actions"] if x["id"] == AF)
    ok("1 af only allowed fields", {k for k in set(new) | set(old) if new.get(k) != old.get(k)} <= BM.AF_CHANGED and list(new) == list(old) and new["sourceRevision"] == old["sourceRevision"])
    mt, omt = new["motionTrack"], old["motionTrack"]
    ok("1 motionTrack = r2-v33 + phaseCovers + onboardingFigure after segments", {k: v for k, v in mt.items() if k not in ("phaseCovers", "onboardingFigure")} == omt
       and list(mt) == [k for k in omt for k in ([k, "phaseCovers", "onboardingFigure"] if k == "segments" else [k])] and mt["path"] == f"media/{AF}/r2-v33/{AF}.track.json")
    pc = mt["phaseCovers"]
    ok("1 phaseCovers keyed by coverFrame strings, SDK file descriptors", list(pc) == COVER_KEYS and all(list(v) == list(old["files"]["cover"]) for v in pc.values())
       and [pc[k]["path"] for k in COVER_KEYS] == [f"media/{AF}/r2-v34/{AF}.phase-{p}.cover.alpha.webp" for p in ("start1", "start2", "loop1", "loop2", "loop3")]
       and all((v["width"], v["height"], v["alpha"], v["status"]) == (900, 1000, True, "ready") and v["downloadUrl"] == "https://media.uuugk.win/pack/r2-v1/" + v["path"] for v in pc.values()))
    segc = {str(s["coverFrame"]) for p in omt["segments"]["phases"] for s in p["segments"]}
    ok("1 phaseCovers keys are segment coverFrames", set(COVER_KEYS) <= segc)
    ob = mt["onboardingFigure"]
    ok("1 onboardingFigure", ob["path"] == f"media/{AF}/r2-v34/{AF}.onboarding.alpha.webp" and ob["trackFrame"] == 368 and (ob["width"], ob["height"]) == (900, 1000))
    ok("1 files r2-v34 + revisions", all(f["path"].startswith(f"media/{AF}/r2-v34/") for f in new["files"].values()) and new["revision"] == f"{AF}-r2-v34"
       and new["mediaRevision"] == new["packRevision"] == "r2-v34" and "ce9b7f1f" in new["source"]["model"] and "49e49946" in new["source"]["model"] and "无 wristfix" in new["source"]["model"])
    ok("1 top-level", cat["pack"] == "r2-v34" and cat["previousPack"] == "r2-v33" and cat["latestOverrides"] == base["latestOverrides"] and cat["voiceCommon"] == base["voiceCommon"]
       and cat["semanticCatalog"] == base["semanticCatalog"] and cat["mediaDistribution"]["mediaFiles"] == base["mediaDistribution"]["mediaFiles"])
    rep = jload(os.path.join(P, "report.json"))
    ptr = jload(os.path.join(P, "pointer-preview.json")); ptra = jload(os.path.join(P, "pointer-preview-af.json")); dev0 = jload(os.path.join(HERE, "live-before", "dev-pointer.json"))
    ok("1 pointer previews", {k: v for k, v in ptr.items() if k not in BM.PTR_CHANGED} == {k: v for k, v in dev0.items() if k not in BM.PTR_CHANGED}
       and list(ptra) == list(ptr) and {k: v for k, v in ptra.items() if k != "plans"} == {k: v for k, v in ptr.items() if k != "plans"}
       and ptra["plans"] == {"version": "af-plans-r1", "url": AFP.URL, "bytes": rep["afPlans"]["bytes"], "sha256": rep["afPlans"]["sha256"], "min_sdk": "1.0.2"}
       and list(ptra["plans"]) == list(ptr["plans"]))
    cs, cb = rep["catalog"]["sha256"], rep["catalog"]["bytes"]
    P2 = os.path.join(t, "rebuild"); shutil.copytree(os.path.join(P, "media"), os.path.join(P2, "media"))
    c, j = run([B, "--out", P2, "--source-commit", head, "--render-root", R, "--media-root", P2, "--published-at", PUB_AT])
    ok("1 rebuild same sha (stills already present)", c == 0 and j["catalog"]["sha256"] == cs, j)
    P3 = os.path.join(t, "rebuild-badstill"); shutil.copytree(os.path.join(P, "media"), os.path.join(P3, "media"))
    open(os.path.join(P3, f"media/{AF}/r2-v34/{AF}.onboarding.alpha.webp"), "ab").write(b"x")
    c, j = run([B, "--out", P3, "--source-commit", head, "--render-root", R, "--media-root", P3, "--published-at", PUB_AT])
    ok("1 rebuild refuses foreign still file", c != 0 and not os.path.exists(os.path.join(P3, "catalog.json")), j)
    # ---- 2
    c, j = run([VF, "--dry-run", os.path.join(t, "draft", "catalog.draft.json")]); ok("2 dry-run", c == 0 and j.get("checked") == 10, j)
    c, j = run([VF, "local", os.path.join(P, "catalog.json"), "--media-root", P]); ok("2 local 10", c == 0 and j.get("checked") == 10, j)
    sp = os.path.join(P, f"media/{AF}/r2-v34/{AF}.phase-loop3.cover.alpha.webp"); keep = open(sp, "rb").read(); open(sp, "ab").write(b"x")
    c, j = run([VF, "local", os.path.join(P, "catalog.json"), "--media-root", P]); ok("2 local tamper still fails", c == 1, j)
    open(sp, "wb").write(keep)
    afl = os.path.join(P, "af-plans/af-plans-r1/af-plans.json"); keepa = open(afl, "rb").read(); open(afl, "ab").write(b" ")
    c, j = run([VF, "local", os.path.join(P, "catalog.json"), "--media-root", P]); ok("2 local tamper af-plans fails", c == 1, j)
    open(afl, "wb").write(keepa)
    for lab, fn in (("phaseCovers key", lambda a: a["motionTrack"]["phaseCovers"].update({"241": a["motionTrack"]["phaseCovers"].pop("368")})),
                    ("segments changed", lambda a: a["motionTrack"]["segments"]["phases"][0]["segments"][0].update(coverFrame=120)),
                    ("track changed", lambda a: a["motionTrack"].update(path=f"media/{AF}/r2-v34/{AF}.track.json")),
                    ("flag changed", lambda a: a.update(availableForTraining=True))):
        cj = jload(os.path.join(P, "catalog.json")); fn(next(x for x in cj["actions"] if x["id"] == AF)); jsave(os.path.join(t, "bad.json"), cj)
        c, j = run([VF, "--dry-run", os.path.join(t, "bad.json")]); ok(f"2 structure {lab} fails", c == 1, j)
    # ---- 3 假线上
    O = os.path.join(t, "origin"); env = {"AF34_ORIGIN": O}
    for d in ("pack/channels", "pack/r2-v33/catalog", "pack/r2-v1/plans/flare-plans-r5", "pack/r2-v1/plan-voice/flare-plan-voice-r4", f"pack/r2-v1/media/{AF}/r2-v33"): os.makedirs(os.path.join(O, d))
    for ch in ("dev", "beta", "stable"): shutil.copy(os.path.join(HERE, "live-before", f"{ch}-pointer.json"), os.path.join(O, f"pack/channels/{ch}.json"))
    shutil.copy(os.path.join(HERE, "base-r2-v33/catalog.json"), os.path.join(O, "pack/r2-v33/catalog.json"))
    shutil.copy(os.path.join(HERE, "base-plans-r5/flare-plans.json"), os.path.join(O, "pack/r2-v1/plans/flare-plans-r5/flare-plans.json"))
    shutil.copy(os.path.join(HERE, "base-plans-r5/flare-plan-voice-r4.manifest.json"), os.path.join(O, "pack/r2-v1/plan-voice/flare-plan-voice-r4/manifest.json"))
    open(os.path.join(O, TRACK_KEY), "wb").write(git("cat-file", "blob", f"HEAD:{TRACK_PATH}").stdout)
    snap = os.path.join(t, "channels-before.json")
    c, j = run([VF, "snapshot", snap], env)
    ok("3 snapshot", c == 0 and j.get("packs") == {"dev": "r2-v33", "beta": "r2-v32", "stable": "r2-v32"} and j.get("r2v34Status") == 404 and j.get("afPointerStatus") == 404
       and j.get("afPlansStatus") == 404, j)
    c, j = run([VF, "snapshot", snap], env); ok("3 snapshot refuses overwrite", c == 1, j)
    c, j = run([PT, "prepare", "--out", os.path.join(t, "ck"), "--pack-dir", P, "--expect-sha", cs, "--expect-bytes", str(cb), "--check-only", "--before-upload"], env)
    ok("3 pointer check-only before upload", c == 0 and j.get("wrote") is False, j)
    c, j = run([VF, "absent", os.path.join(P, "catalog.json"), "--plan", os.path.join(P, "plan.json")], env); ok("3 absent 14", c == 0 and j.get("checked") == 14, j)
    for e in plan[:4]:
        d = os.path.join(O, e["objectKey"]); os.makedirs(os.path.dirname(d), exist_ok=True); shutil.copy(e["source"], d)
    c, j = run([VF, "online", os.path.join(P, "catalog.json"), "--plan", os.path.join(P, "plan.json"), "--spot", "0", "--no-reused"], env); ok("3 online partial fails", c == 1, j)
    for e in plan:
        d = os.path.join(O, e["objectKey"]); os.makedirs(os.path.dirname(d), exist_ok=True); shutil.copy(e["source"], d)
    c, j = run([VF, "absent", os.path.join(P, "catalog.json"), "--plan", os.path.join(P, "plan.json")], env); ok("3 absent after upload fails", c == 1, j)
    c, j = run([VF, "online", os.path.join(P, "catalog.json"), "--plan", os.path.join(P, "plan.json"), "--spot", "0"], env)
    ok("3 online 14 + plans r5 + voice r4 + track = 17", c == 0 and j.get("checked") == 17, j)
    c, j = run([VF, "channels", os.path.join(P, "catalog.json"), "--before", snap], env); ok("3 channels unchanged (+ af-plans/dev 404)", c == 0 and j.get("checked") == 4, j)
    # ---- 4 指针：dev → af-dev
    pre = ["--pack-dir", P, "--expect-sha", cs, "--expect-bytes", str(cb)]
    sdks = ("0.8.0", "1.0.1", "1.0.2", "1.0.3", "1.0.3-detail", "1.0.4"); psdks = sdks[2:]
    field = {"0.8.0": "0.8.0", "1.0.1": "1.0.1", "1.0.2": "1.0.2", "1.0.3": "1.0.3", "1.0.3-detail": "1.0.3", "1.0.4": "1.0.3"}
    import pointer_r2v34 as PM

    def logs(vdir, bad=None):
        ls, pls = [], []
        S_ = PM.St(vdir)
        for s_ in sdks:
            r = dict(PM.expect_pf(S_, "dev")); r.update(sdk=field[s_], guideSentences=616, baseGuideSentences=616)
            if bad == s_: r["phaseCoverFilesOk"] = 4
            lp = os.path.join(vdir, "preflight", f"dev-{s_}.log")
            open(lp, "w", encoding="utf-8").write(f"AF34_PREFLIGHT {json.dumps(r)}\nAF34_PREFLIGHT {json.dumps(r)}\n00:01 +1: All tests passed!\nFLUTTER_EXIT 0\n"); ls.append(lp)
        for s_ in psdks:
            r = dict(PM.expect_plans_pf(S_, "dev")); r.update(sdk=field[s_], events=["pack.updated(pack: r2-v34, reason: null)", "plans.updated(pack: r2-v34, reason: null)"])
            lp = os.path.join(vdir, "preflight", f"dev-plans-{s_}.log")
            open(lp, "w", encoding="utf-8").write(f"PLANS34_PREFLIGHT {json.dumps(r)}\n00:01 +1: All tests passed!\nFLUTTER_EXIT 0\n"); pls.append(lp)
        return ["--log"] + ls + ["--plans-log"] + pls

    def aflog(vdir, bad=False):
        S_ = PM.St(vdir); r = dict(PM.expect_af_pf(S_)); r["events"] = ["pack.updated(pack: r2-v34, reason: null)", "plans.updated(pack: r2-v34, reason: null)"]
        if bad: r["unknownDrills"] = ["af-warmup:x"]
        lp = os.path.join(vdir, "preflight", "af-dev-1.0.4.log")
        open(lp, "w", encoding="utf-8").write(f"AFPLANS34_PREFLIGHT {json.dumps(r)}\n00:01 +1: All tests passed!\nFLUTTER_EXIT 0\n")
        return ["--log", lp]

    def write(ch, src):
        dst = os.path.join(O, PM.KEY[ch]); os.makedirs(os.path.dirname(dst), exist_ok=True); shutil.copy(src, dst)
    V = os.path.join(t, "ptr")
    c, j = run([PT, "prepare", "--out", V, "--pack-dir", P, "--expect-sha", "0" * 64, "--expect-bytes", str(cb)], env); ok("4 prepare wrong sha fails", c == 1, j)
    c, j = run([PT, "prepare", "--out", V] + pre, env); ok("4 prepare", c == 0 and j.get("next") == "gate dev" and j["channels"]["af-dev"]["before"] == "404", j)
    nd, na = jload(os.path.join(V, "channels", "dev.json")), jload(os.path.join(V, "channels", "af-dev.json"))
    ok("4 new dev pointer (plans r5 kept)", nd["pack"] == "r2-v34" and nd["catalog_sha256"] == cs and nd["plans"] == dev0["plans"] and list(nd) == list(dev0))
    ok("4 new af-dev pointer = dev + af plans", {k: v for k, v in na.items() if k != "plans"} == {k: v for k, v in nd.items() if k != "plans"} and na["plans"]["version"] == "af-plans-r1"
       and na["plans"]["url"].endswith("/af-plans.json") and list(na) == list(nd))
    rba = jload(os.path.join(V, "rollback", "af-dev.json"))
    ok("4 af-dev rollback = dev before minus plans", "plans" not in rba and rba == {k: v for k, v in dev0.items() if k != "plans"})
    c, j = run([PT, "prepare", "--out", V] + pre, env); ok("4 prepare twice refused", c == 2, j)
    c, j = run([PT, "gate", "af-dev", "--out", V], env); ok("4 gate af-dev before dev refused", c == 2, j)
    c, j = run([PT, "gate", "dev", "--out", V], env); ok("4 gate dev", c == 0 and j.get("objectKey") == "pack/channels/dev.json", j)
    write("dev", os.path.join(V, "channels", "dev.json"))
    c, j = run([PT, "readback", "dev", "--out", V], env); ok("4 readback dev", c == 0, j)
    V2 = os.path.join(t, "ptr-bad"); shutil.copytree(V, V2)
    c, j = run([PT, "preflight", "dev", "--out", V2] + logs(V2, bad="1.0.1"), env); ok("4 preflight dev bad phaseCovers -> 3", c == 3, j)
    c, j = run([PT, "preflight", "dev", "--out", V] + logs(V), env); ok("4 preflight dev", c == 0 and j.get("next") == "gate af-dev", j)
    c, j = run([PT, "gate", "af-dev", "--out", V], env); ok("4 gate af-dev (create)", c == 0 and j.get("objectKey") == "pack/channels/af-plans/dev.json" and "If-None-Match" in j.get("mode", ""), j)
    keepb = open(os.path.join(O, "pack/channels/beta.json"), "rb").read()
    open(os.path.join(O, "pack/channels/beta.json"), "wb").write(keepb.replace(b'"r2-v32"', b'"r2-v31"'))
    c, j = run([PT, "gate", "af-dev", "--out", V], env); ok("4 gate af-dev with beta tampered -> 1", c == 1, j)
    open(os.path.join(O, "pack/channels/beta.json"), "wb").write(keepb)
    V3 = os.path.join(t, "ptr-afbad"); shutil.copytree(V, V3); O3 = os.path.join(t, "origin3"); shutil.copytree(O, O3); env3 = {"AF34_ORIGIN": O3}
    os.makedirs(os.path.join(O3, "pack/channels/af-plans"), exist_ok=True)
    shutil.copy(os.path.join(V3, "channels", "af-dev.json"), os.path.join(O3, "pack/channels/af-plans/dev.json"))
    c, j = run([PT, "readback", "af-dev", "--out", V3], env3); ok("4b readback af-dev", c == 0, j)
    c, j = run([PT, "preflight", "af-dev", "--out", V3] + aflog(V3, bad=True), env3); ok("4b preflight af-dev bad -> 3", c == 3, j)
    shutil.copy(os.path.join(V3, "rollback", "af-dev.json"), os.path.join(O3, "pack/channels/af-plans/dev.json"))
    c, j = run([PT, "rollback-verify", "af-dev", "--out", V3], env3); ok("4b rollback-verify af-dev (no delete)", c == 0 and j.get("stillOnNew") == ["dev"], j)
    c, j = run([PT, "report", "--out", V3], env3); ok("4b report not ok after rollback", c == 1, j)
    write("af-dev", os.path.join(V, "channels", "af-dev.json"))
    c, j = run([PT, "gate", "af-dev", "--out", V], env); ok("4 gate af-dev already new -> 4", c == 4, j)
    afo = os.path.join(O, "pack/r2-v1/plans/af-plans-r1/af-plans.json"); keepo = open(afo, "rb").read(); os.remove(afo)
    c, j = run([PT, "readback", "af-dev", "--out", V], env); ok("4 readback af-dev with af-plans object missing -> 3", c == 3, j)
    open(afo, "wb").write(keepo)
    V4 = os.path.join(t, "ptr4"); shutil.copytree(V, V4)
    st_ = jload(os.path.join(V4, "state.json")); st_["channels"]["af-dev"]["phase"] = "pending"; jsave(os.path.join(V4, "state.json"), st_)
    c, j = run([PT, "readback", "af-dev", "--out", V4], env); ok("4 readback af-dev", c == 0 and j.get("next") == "preflight af-dev", j)
    c, j = run([PT, "preflight", "af-dev", "--out", V4] + aflog(V4), env); ok("4 preflight af-dev", c == 0 and j.get("next") == "report", j)
    c, j = run([PT, "report", "--out", V4], env)
    ok("4 report ok", c == 0 and j["channels"]["dev"]["pack"] == "r2-v34" and j["channels"]["dev"]["plans"] == "flare-plans-r5" and j["channels"]["af-dev"]["plans"] == "af-plans-r1"
       and j["channels"]["beta"]["untouched"] and j["channels"]["stable"]["untouched"] and j["channels"]["beta"]["pack"] == "r2-v32", j)
    c, j = run([VF, "channels", os.path.join(P, "catalog.json"), "--before", snap], env); ok("4 channels now differ", c == 1, j)
    shutil.rmtree(t, ignore_errors=True)
    failed = [(n, i) for n, g, i in RES if not g]
    for n, i in failed: print("FAIL", n, json.dumps(i, ensure_ascii=False)[:700])
    print(json.dumps({"passed": len(RES) - len(failed), "total": len(RES), "failed": [n for n, _ in failed]}, ensure_ascii=False))
    sys.exit(1 if failed else 0)


if __name__ == "__main__": main()
