#!/usr/bin/env python3
"""r2-v32（r2-v31 只换 t-wall-leg-arc-swing 成片）发布脚本沙箱自测：不联网、不写线上（「线上」= 本机临时目录，W32_ORIGIN）。正式成片还没出来，用 make_fixture.py 的夹具。
  0 每个 .py 语法编译 + import（r2-v28 缺 import re 的教训）；两张卡 PowerShell 变量名不只差大小写；
  1 夹具 → build 草稿 / 定稿（300 个、299 个逐字节不变、t-wall-leg-arc-swing 只改成片相关字段、语音沿用 r2-v31、plans 沿用 r5、
    上传清单 7 = 3 成片 + 4 目录、无 channels / plans；预览指针只换 5 键、plans 原样）；篡改输入（样片目录 / 别的提交 / 渲染没跑完 / 母帧样片 /
    另 3 个配方不对 / 多导出了别的动作 / 缺成片）→ build 拒绝；同 published-at 重建同 SHA；
  2 verify dry-run / local（3）/ 篡改 → 不过；
  3 假「线上」：snapshot、absent（7）、上传后 online、channels；指针被动过 → 不过；
  4 pointer_r2v32.py：prepare → 只切 dev → report --upto dev（beta / stable 不动）；顺序门禁、写错字节回读 → 3、预检日志不过 → 3 → 回滚 → 停；
    第二轮 dev → beta → stable 全流程（后续卡用同一个 $V 续；beta / stable 的 plans 从 r4 换成同一个 r5 对象）。
  python tools/flare-warmup-r2-v32/publish/test_publish.py      # 最后一行 {"passed": N, "total": N, "failed": []}；退出码 0
"""
import hashlib, json, os, py_compile, re, shutil, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
PY = sys.executable
RES = []
FIX = "t-wall-leg-arc-swing"
KEEP = ["t-high-plank-back-kick", "glute-max-A-straight-line", "t-prone-straight-leg-raise"]
PLAN_NEW = ["t-wall-leg-arc-swing", "t-high-plank-back-kick", "t-prone-straight-leg-raise", "glute-max-A-straight-line"]
ALLOWED = {"files", "source", "mediaRevision", "revision", "repairReason", "recipe", "rhythm", "trainingSemantics"}
PUB_AT = "2026-11-29T09:30:00+08:00"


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


def main():
    t = tempfile.mkdtemp(prefix="w32-test-")
    S = os.path.join(HERE, "{}")
    B = S.format("build_r2_v32.py"); VF = S.format("verify_r2_v32.py"); PT = S.format("pointer_r2v32.py")
    # ---- 0
    for f in sorted(os.listdir(HERE)):
        if f.endswith(".py"):
            try: py_compile.compile(os.path.join(HERE, f), doraise=True); ok(f"0 compile {f}", True)
            except Exception as e: ok(f"0 compile {f}", False, str(e))
    imp = subprocess.run([PY, "-c", "import sys;sys.path.insert(0,sys.argv[1]);import build_r2_v32,verify_r2_v32,pointer_r2v32,make_fixture,gitbytes", HERE],
                         cwd=ROOT, capture_output=True, text=True, encoding="utf-8", errors="replace")
    ok("0 import all", imp.returncode == 0, imp.stderr[-300:])
    for card in ("PUBLISH-R2-V32.md", "POINTER-R2-V32-DEV.md"):
        names = set(re.findall(r"\$([A-Za-z_][A-Za-z0-9_]*)", open(os.path.join(HERE, card), encoding="utf-8").read())) - {"env", "LASTEXITCODE", "true", "false"}
        low = {}
        for n in names: low.setdefault(n.lower(), set()).add(n)
        clash = {k: sorted(v) for k, v in low.items() if len(v) > 1}
        ok(f"0 {card} no case-only variable clash", not clash, clash)
    head = subprocess.run(["git", "rev-parse", "HEAD"], cwd=ROOT, capture_output=True, text=True, encoding="utf-8", errors="replace").stdout.strip()
    # 文字稿未改 → 口播句与 r2-v31 语音逐字相同（语音沿用的依据）
    sys.path.insert(0, HERE)
    import build_r2_v32 as BM
    txt = json.loads(subprocess.run(["git", "show", f"HEAD:catalog/production/flare-warmup-r4/text/{FIX}.json"], cwd=ROOT, capture_output=True).stdout)
    base = jload(os.path.join(HERE, "base-r2-v31", "catalog.json"))
    old = next(x for x in base["actions"] if x["id"] == FIX)
    ok("0 spoken lines = r2-v31 voice", BM.spoken_lines(txt) == {(f["language"], f["clipId"]): f["text"] for f in old["voice"]["files"]} and len(old["voice"]["files"]) == 14)
    ok("0 pack order rule", BM.compare_packs("r2-v32", "r2-v31") == 1 and BM.compare_packs("r2-v31", "r2-v31") == 0 and BM.compare_packs("r2-v30", "r2-v31") == -1
       and BM.compare_packs("r2-v100", "r2-v31") == 1 and BM.compare_packs("x", "r2-v31") is None)
    # ---- 1
    fx = os.path.join(t, "fx")
    c, j = run([S.format("make_fixture.py"), fx]); ok("1 fixture", c == 0, j)
    R, P = os.path.join(fx, "render"), os.path.join(fx, "pack")
    c, j = run([B, "--out", os.path.join(t, "draft"), "--source-commit", head, "--draft"])
    ok("1 build draft ok", c == 0 and j.get("ok") and j.get("actions") == 300 and j.get("untouched") == 299 and j.get("replaced") == 1 and j.get("voiceReused") == 14, j)

    def bad_render(label, fn, media=None):
        R2 = os.path.join(t, "bad-r-" + label); shutil.copytree(R, R2); fn(R2)
        P2 = os.path.join(t, "bad-p-" + label); shutil.copytree(P, P2)
        if media: media(P2)
        c_, j_ = run([B, "--out", P2, "--source-commit", head, "--render-root", R2, "--media-root", P2])
        ok(f"1 build refuses {label}", c_ == 1 and not os.path.exists(os.path.join(P2, "catalog.json")), j_)

    def rj(R2, **kw):
        p = os.path.join(R2, "_run", "render.json"); d = jload(p); d.update(kw); jsave(p, d)

    def mut_pk(i, **kw):
        def f(R2):
            p = os.path.join(R2, "packages", i, "package.json"); d = jload(p); d["flags"].update(kw); jsave(p, d)
        return f

    def mut_recipe(i):
        def f(R2):
            p = os.path.join(R2, "masters", i, "layer-manifest.json"); d = jload(p); d["recipe"]["sha256"] = "0" * 64; jsave(p, d)
        return f

    def mut_frames(i):
        def f(R2):
            p = os.path.join(R2, "masters", i, "layer-manifest.json"); d = jload(p); d["loopFrames"] = 239; jsave(p, d)
            p = os.path.join(R2, "packages", i, "package.json"); d = jload(p); d["loopFrames"] = 239; jsave(p, d)
        return f

    bad_render("samples dir", lambda R2: rj(R2, final=False))
    bad_render("other render commit", lambda R2: rj(R2, renderCommit="c630af2f1d56392ffcd1dd0e2914dd3873e4fcd9"))
    bad_render("lock present", lambda R2: open(os.path.join(R2, "_run", "LOCK"), "w").write("1"))
    bad_render("fix sampledOnly", mut_pk(FIX, sampledOnly=True))
    bad_render("keep recipe sha", mut_recipe(KEEP[1]))
    bad_render("keep frames changed", mut_frames(KEEP[2]))
    bad_render("keep masters missing", lambda R2: shutil.rmtree(os.path.join(R2, "masters", KEEP[0])))
    bad_render("fix recipe sha", mut_recipe(FIX))

    def extra_media(P2):
        d = os.path.join(P2, "media", KEEP[0], "r2-v32"); os.makedirs(d); open(os.path.join(d, "x.webp"), "wb").write(b"x")
    bad_render("other action exported", lambda R2: None, extra_media)
    bad_render("missing video", lambda R2: None, lambda P2: os.remove(os.path.join(P2, "media", FIX, "r2-v32", f"{FIX}.rgb-alpha.mp4")))
    c, j = run([B, "--out", os.path.join(t, "bad-noarg"), "--source-commit", head, "--render-root", R])
    ok("1 build final needs media root", c != 0 and not os.path.exists(os.path.join(t, "bad-noarg", "catalog.json")), j)
    c, j = run([B, "--out", P, "--source-commit", head, "--render-root", R, "--media-root", P, "--published-at", PUB_AT])
    ok("1 build final ok", c == 0 and j.get("ok") and j.get("uploadFiles") == 7 and j.get("mediaFiles") == 3 and j.get("untouched") == 299
       and j.get("voiceReused") == 14 and j.get("rendersChecked") == 4 and j["plans"]["kept"] and j["plans"]["version"] == "flare-plans-r5", j)
    ok("1 no channels / plans dir", not os.path.exists(os.path.join(P, "channels")) and not os.path.exists(os.path.join(P, "plans")))
    plan = jload(os.path.join(P, "plan.json"))
    ok("1 plan kinds", [e["kind"] for e in plan] == ["video", "cover", "thumbnail"] + ["catalog"] * 4, [e["kind"] for e in plan])
    ok("1 plan keys", [e["objectKey"] for e in plan] == [f"pack/r2-v1/media/{FIX}/r2-v32/{FIX}.{s}" for s in ("rgb-alpha.mp4", "cover.alpha.webp", "thumbnail.alpha.webp")]
       + [f"pack/r2-v32/{n}" for n in ("catalog.json", "catalog/catalog.json", "report.json", "media-receipts.json")])
    cat = jload(os.path.join(P, "catalog.json"))
    ok("1 299 byte-identical", sum(dump(x) == dump(y) for x, y in zip(cat["actions"], base["actions"])) == 299 and [x["id"] for x in cat["actions"]] == [x["id"] for x in base["actions"]])
    new = next(x for x in cat["actions"] if x["id"] == FIX)
    ok("1 fix only allowed fields", {k for k in set(new) | set(old) if new.get(k) != old.get(k)} <= ALLOWED and set(new) == set(old))
    ok("1 fix media keys", all(f["path"].startswith(f"media/{FIX}/r2-v32/") and f["status"] == "ready" for f in new["files"].values()))
    ok("1 fix voice reused", new["voice"] == old["voice"] and new["voiceGuide"] == old["voiceGuide"] and all(f["path"].startswith(f"voice/{FIX}/r2-v31/") for f in new["voice"]["files"]))
    rec = subprocess.run(["git", "show", f"HEAD:catalog/production/flare-warmup-r4/recipes/{FIX}.json"], cwd=ROOT, capture_output=True).stdout
    ok("1 fix recipe + evidence", new["recipe"]["sha256"] == sha(rec) != old["recipe"]["sha256"]
       and [e.get("sha256") for e in new["trainingSemantics"]["evidence"] if e.get("path") == new["recipe"]["path"]] == [sha(rec)]
       and {k: v for k, v in new["trainingSemantics"].items() if k != "evidence"} == {k: v for k, v in old["trainingSemantics"].items() if k != "evidence"})
    ok("1 fix source / revision", new["source"]["renderCommit"] == "5562c4bef229edc3a290010466c591525e47a782" and new["source"]["branch"] == "codex/flare-warmup-r5"
       and new["source"]["commit"] == head and new["source"]["spec"]["sha256"] != old["source"]["spec"]["sha256"] and new["revision"] == f"{FIX}-r2-v32"
       and new["mediaRevision"] == "r2-v32" and list(new["source"]) == list(old["source"]))
    ok("1 fix rhythm", new["rhythm"]["coverFrame"] == 39 and new["rhythm"]["frames"] == 240
       and {k: v for k, v in new["rhythm"].items() if k not in ("fps", "frames", "durationSeconds", "coverFrame")} == {k: v for k, v in old["rhythm"].items() if k not in ("fps", "frames", "durationSeconds", "coverFrame")})
    ok("1 flags unchanged", all(new.get(k) == old.get(k) for k in ("reviewed", "releaseEligible", "state", "status", "availableForTraining", "availableForApp", "trainingDefinitionComplete", "packRevision", "qa")))
    ok("1 top-level", cat["pack"] == "r2-v32" and cat["previousPack"] == "r2-v31" and cat["voiceCommon"] == base["voiceCommon"] and cat["latestOverrides"] == base["latestOverrides"]
       and cat["trainingSemantics"] == base["trainingSemantics"] and cat["mediaDistribution"]["mediaFiles"] == base["mediaDistribution"]["mediaFiles"]
       and cat["mediaDistribution"]["voiceFiles"] == base["mediaDistribution"]["voiceFiles"] and len(cat["sourceRuns"]) == len(base["sourceRuns"]) + 1)
    sem = jload(os.path.join(P, "catalog", "catalog.json")); sem0 = jload(os.path.join(HERE, "base-r2-v31", "catalog", "catalog.json"))
    ok("1 semantic drills identical", dump(sem["drills"]) == dump(sem0["drills"]) and sem["taxonomy"] == sem0["taxonomy"] and sem["source"]["pack"] == "r2-v32")
    sb = open(os.path.join(P, "catalog", "catalog.json"), "rb").read()
    ok("1 semantic ref", cat["semanticCatalog"]["sha256"] == sha(sb) and cat["semanticCatalog"]["bytes"] == len(sb))
    rep = jload(os.path.join(P, "report.json"))
    ok("1 report decisions", rep["voice"]["reused"] and rep["voice"]["resynthesized"] == [] and rep["plans"]["kept"] and rep["plans"]["sha256"] == BM.PLANS_SHA
       and rep["replaced"] == [FIX] and [r["id"] for r in rep["renderedNotUsed"]] == KEEP)
    ptr = jload(os.path.join(P, "pointer-preview.json")); dev0 = jload(os.path.join(HERE, "live-before", "dev-pointer.json"))
    ok("1 pointer preview", {k: v for k, v in ptr.items() if k not in BM.PTR_CHANGED} == {k: v for k, v in dev0.items() if k not in BM.PTR_CHANGED}
       and ptr["plans"] == dev0["plans"] and ptr["pack"] == "r2-v32" and list(ptr) == list(dev0) and ptr["catalog_sha256"] == rep["catalog"]["sha256"])
    cs, cb = rep["catalog"]["sha256"], rep["catalog"]["bytes"]
    P2 = os.path.join(t, "rebuild"); shutil.copytree(os.path.join(P, "media"), os.path.join(P2, "media"))
    c, j = run([B, "--out", P2, "--source-commit", head, "--render-root", R, "--media-root", P2, "--published-at", PUB_AT])
    ok("1 rebuild same sha", c == 0 and j["catalog"]["sha256"] == cs, j)
    # ---- 2
    c, j = run([VF, "--dry-run", os.path.join(t, "draft", "catalog.draft.json")]); ok("2 dry-run", c == 0 and j.get("checked") == 3, j)
    c, j = run([VF, "local", os.path.join(P, "catalog.json"), "--media-root", P]); ok("2 local 3/3", c == 0 and j.get("checked") == 3, j)
    tp = os.path.join(P, f"media/{FIX}/r2-v32/{FIX}.thumbnail.alpha.webp"); keep = open(tp, "rb").read()
    open(tp, "ab").write(b"x")
    c, j = run([VF, "local", os.path.join(P, "catalog.json"), "--media-root", P]); ok("2 local tamper media fails", c == 1, j)
    open(tp, "wb").write(keep)
    xd = os.path.join(P, "media", KEEP[0]); os.makedirs(xd); open(os.path.join(xd, "x"), "wb").write(b"x")
    c, j = run([VF, "local", os.path.join(P, "catalog.json"), "--media-root", P]); ok("2 local extra media fails", c == 1, j)
    shutil.rmtree(xd)
    cj = jload(os.path.join(P, "catalog.json")); cj["actions"][0]["nameZh"] += "x"; jsave(os.path.join(t, "bad-cat.json"), cj)
    c, j = run([VF, "--dry-run", os.path.join(t, "bad-cat.json")]); ok("2 structure untouched changed fails", c == 1, j)
    # ---- 3 假线上
    O = os.path.join(t, "origin"); env = {"W32_ORIGIN": O}
    for d in ("pack/channels", "pack/r2-v31/catalog", "pack/r2-v1/plans/flare-plans-r5", "pack/r2-v1/plan-voice/flare-plan-voice-r4"): os.makedirs(os.path.join(O, d))
    for ch in ("dev", "beta", "stable"): shutil.copy(os.path.join(HERE, "live-before", f"{ch}-pointer.json"), os.path.join(O, f"pack/channels/{ch}.json"))
    shutil.copy(os.path.join(HERE, "base-r2-v31/catalog.json"), os.path.join(O, "pack/r2-v31/catalog.json"))
    shutil.copy(os.path.join(HERE, "base-plans-r5/flare-plans.json"), os.path.join(O, "pack/r2-v1/plans/flare-plans-r5/flare-plans.json"))
    shutil.copy(os.path.join(HERE, "base-plans-r5/flare-plan-voice-r4.manifest.json"), os.path.join(O, "pack/r2-v1/plan-voice/flare-plan-voice-r4/manifest.json"))
    snap = os.path.join(t, "channels-before.json")
    c, j = run([VF, "snapshot", snap], env)
    ok("3 snapshot", c == 0 and j.get("packs") == {"dev": "r2-v31", "beta": "r2-v30", "stable": "r2-v30"} and j.get("plans") == {"dev": "flare-plans-r5", "beta": "flare-plans-r4", "stable": "flare-plans-r4"}
       and j.get("r2v32Status") == 404 and j.get("plansR5") == 200, j)
    c, j = run([VF, "snapshot", snap], env); ok("3 snapshot refuses overwrite", c == 1, j)
    c, j = run([PT, "prepare", "--out", os.path.join(t, "ck"), "--pack-dir", P, "--expect-sha", cs, "--expect-bytes", str(cb), "--check-only", "--before-upload"], env)
    ok("3 pointer check-only before upload", c == 0 and j.get("wrote") is False, j)
    c, j = run([VF, "absent", os.path.join(P, "catalog.json"), "--plan", os.path.join(P, "plan.json")], env); ok("3 absent 7", c == 0 and j.get("checked") == 7, j)
    for e in plan[:2]:
        d = os.path.join(O, e["objectKey"]); os.makedirs(os.path.dirname(d), exist_ok=True); shutil.copy(e["source"], d)
    c, j = run([VF, "online", os.path.join(P, "catalog.json"), "--plan", os.path.join(P, "plan.json"), "--spot", "0", "--no-reused"], env); ok("3 online partial fails", c == 1, j)
    for e in plan:
        d = os.path.join(O, e["objectKey"]); os.makedirs(os.path.dirname(d), exist_ok=True); shutil.copy(e["source"], d)
    c, j = run([VF, "absent", os.path.join(P, "catalog.json"), "--plan", os.path.join(P, "plan.json")], env); ok("3 absent after upload fails", c == 1, j)
    c, j = run([VF, "online", os.path.join(P, "catalog.json"), "--plan", os.path.join(P, "plan.json"), "--spot", "0", "--no-reused"], env)
    ok("3 online 7", c == 0 and j.get("checked") == 7, j)
    c, j = run([VF, "online", os.path.join(P, "catalog.json"), "--plan", os.path.join(P, "plan.json"), "--spot", "0"], env)
    ok("3 online with reused voice: fake origin lacks r2-v31 voice -> fails (real card reads 41)", c == 1 and j.get("checked") == 23, j)
    c, j = run([VF, "channels", os.path.join(P, "catalog.json"), "--before", snap], env); ok("3 channels unchanged", c == 0, j)
    # ---- 4 指针：只切 dev
    V = os.path.join(t, "ptr")
    pre = ["--pack-dir", P, "--expect-sha", cs, "--expect-bytes", str(cb)]
    c, j = run([PT, "prepare", "--out", V, "--pack-dir", P, "--expect-sha", "0" * 64, "--expect-bytes", str(cb)], env); ok("4 prepare wrong sha fails", c == 1, j)
    c, j = run([PT, "prepare", "--out", V, "--pack-dir", P, "--expect-sha", cs, "--expect-bytes", str(cb + 1)], env); ok("4 prepare wrong bytes fails", c == 1, j)
    c, j = run([PT, "prepare", "--out", V] + pre + ["--check-only"], env)
    ok("4 prepare check-only", c == 0 and j.get("wrote") is False and not os.path.exists(os.path.join(V, "state.json")), j)
    c, j = run([PT, "prepare", "--out", V] + pre, env); ok("4 prepare", c == 0 and j.get("next") == "gate dev", j)
    newdev = jload(os.path.join(V, "channels", "dev.json")); newbeta = jload(os.path.join(V, "channels", "beta.json"))
    beta0 = jload(os.path.join(HERE, "live-before", "beta-pointer.json"))
    ok("4 new dev pointer", newdev["pack"] == "r2-v32" and newdev["catalog_sha256"] == cs and newdev["plans"] == dev0["plans"] and list(newdev) == list(dev0)
       and {k: v for k, v in newdev.items() if k not in BM.PTR_CHANGED} == {k: v for k, v in dev0.items() if k not in BM.PTR_CHANGED})
    ok("4 new beta pointer (later card)", newbeta["pack"] == "r2-v32" and newbeta["plans"] == dev0["plans"] and beta0["plans"]["version"] == "flare-plans-r4"
       and {k: v for k, v in newbeta.items() if k not in BM.PTR_CHANGED + ("plans",)} == {k: v for k, v in beta0.items() if k not in BM.PTR_CHANGED + ("plans",)})
    c, j = run([PT, "prepare", "--out", V] + pre, env); ok("4 prepare twice refused", c == 2, j)
    c, j = run([PT, "gate", "beta", "--out", V], env); ok("4 gate beta before dev refused", c == 2, j)
    sdks = ("0.8.0", "1.0.1", "1.0.2", "1.0.3", "1.0.3-detail", "1.0.4"); psdks = sdks[2:]
    field = {"0.8.0": "0.8.0", "1.0.1": "1.0.1", "1.0.2": "1.0.2", "1.0.3": "1.0.3", "1.0.3-detail": "1.0.3", "1.0.4": "1.0.3"}
    sem_sha = rep["semantic"]["sha256"]

    def logs(vdir, ch, bad=None, badplan=None):
        ls, pls = [], []
        for s in sdks:
            r = {"mode": "online", "channel": ch, "sdk": field[s], "outcome": "updated", "localPack": "r2-v31", "pack": "r2-v32", "catalogSha256": cs,
                 "catalogBytes": cb, "semanticSha256": sem_sha, "actions": 300, "changedActions": [FIX], "untouchedFieldDiff": 0, "fixFieldsOutsideAllowed": [],
                 "newMediaFiles": 3, "badMediaFiles": 0, "fixVoiceSameAsBase": True, "fixRenderCommit": "5562c4bef229edc3a290010466c591525e47a782",
                 "semanticComplete": 299, "pending": ["breaking-airflare"], "voiceGuideActions": 299, "noVoiceGuide": ["breaking-airflare"],
                 "guideSentences": 616, "baseGuideSentences": 616, "missingClips": 0, "textMismatch": 0, "aiCatalogProblems": 0, "aiHasFix": True, "problems": []}
            if bad == s: r["fixVoiceSameAsBase"] = False
            lp = os.path.join(vdir, "preflight", f"{ch}-{s}.log")
            open(lp, "w", encoding="utf-8").write(f"WARMUP32_PREFLIGHT {json.dumps(r)}\nWARMUP32_PREFLIGHT {json.dumps(r)}\n00:01 +1: All tests passed!\nFLUTTER_EXIT 0\n")
            ls.append(lp)
        for s in psdks:
            r = {"mode": "online", "channel": ch, "sdk": field[s], "outcome": "updated", "events": ["pack.updated(pack: r2-v32, reason: null)", "plans.updated(pack: r2-v32, reason: null)"],
                 "pack": "r2-v32", "pointerPlans": "flare-plans-r5", "plansVersion": "flare-plans-r5", "plansSha256": BM.PLANS_SHA, "minCatalogPack": "r2-v31",
                 "minSdk": "1.0.2", "warmupItems": 25, "sections": {"stretch": 18, "activation": 7},
                 "activation": ["t-seated-straddle-lift-1leg", "t-seated-straddle-lifts", "adductors-A"] + PLAN_NEW,
                 "unknownDrills": [], "voiceFiles": 185, "newVoiceClips": [f"{d}:supplemental.general-warmup-r3.{d}" for d in PLAN_NEW],
                 "newVoiceMissing": [], "fixCueMatchesCatalog": True, "r2v30Snapshot": None, "problems": []}
            if badplan == s: r["fixCueMatchesCatalog"] = False
            lp = os.path.join(vdir, "preflight", f"{ch}-plans-{s}.log")
            open(lp, "w", encoding="utf-8").write(f"PLANS32_PREFLIGHT {json.dumps(r)}\nPLANS32_PREFLIGHT {json.dumps(r)}\n00:01 +1: All tests passed!\nFLUTTER_EXIT 0\n")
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
    c, j = run([PT, "readback", "dev", "--out", V3], env); ok("4c readback dev", c == 0, j)
    c, j = run([PT, "preflight", "dev", "--out", V3, "--log", "x", "--plans-log", "y"], env); ok("4c preflight wrong log count refused", c == 2, j)
    c, j = run([PT, "preflight", "dev", "--out", V3] + logs(V3, "dev", bad="1.0.1"), env); ok("4c preflight dev bad catalog -> 3", c == 3, j)
    # 回到 readback-ok 再来一次（模拟：回滚后重新 prepare 是正式做法；这里直接新 $V）
    write("dev", os.path.join(V3, "rollback", "dev.json"))
    c, j = run([PT, "rollback-verify", "dev", "--out", V3], env); ok("4c rollback dev", c == 0, j)
    V4 = os.path.join(t, "ptr4")
    c, j = run([PT, "prepare", "--out", V4] + pre, env); ok("4d prepare", c == 0, j)
    c, j = run([PT, "gate", "dev", "--out", V4], env); ok("4d gate dev", c == 0, j)
    write("dev", os.path.join(V4, "channels", "dev.json"))
    c, j = run([PT, "readback", "dev", "--out", V4], env); ok("4d readback dev", c == 0, j)
    c, j = run([PT, "preflight", "dev", "--out", V4] + logs(V4, "dev"), env); ok("4d preflight dev", c == 0 and j.get("next") == "gate beta", j)
    c, j = run([PT, "report", "--out", V4, "--upto", "dev"], env)
    ok("4d report --upto dev ok", c == 0 and j["channels"]["dev"]["pack"] == "r2-v32" and j["channels"]["dev"]["plans"] == "flare-plans-r5"
       and j["channels"]["beta"]["pack"] == "r2-v30" and j["channels"]["stable"]["plans"] == "flare-plans-r4" and j.get("next") == "gate beta", j)
    c, j = run([PT, "report", "--out", V4], env); ok("4d report (stable) not ok yet", c == 1, j)
    c, j = run([PT, "status", "--out", V4], env); ok("4d status next gate beta", j.get("next") == "gate beta" and j["live"]["dev"] == "r2-v32(新)", j)
    keepb = open(os.path.join(O, "pack/channels/beta.json"), "rb").read()
    open(os.path.join(O, "pack/channels/beta.json"), "wb").write(keepb.replace(b'"r2-v30"', b'"r2-v29"'))
    c, j = run([PT, "gate", "beta", "--out", V4], env); ok("4d gate beta tampered -> 1", c == 1, j)
    open(os.path.join(O, "pack/channels/beta.json"), "wb").write(keepb)
    for ch in ("beta", "stable"):
        c, j = run([PT, "gate", ch, "--out", V4], env); ok(f"4e gate {ch}", c == 0, j)
        write(ch, os.path.join(V4, "channels", f"{ch}.json"))
        c, j = run([PT, "readback", ch, "--out", V4], env); ok(f"4e readback {ch}", c == 0, j)
        c, j = run([PT, "preflight", ch, "--out", V4] + logs(V4, ch), env); ok(f"4e preflight {ch}", c == 0, j)
    c, j = run([PT, "report", "--out", V4], env); ok("4e report all r2-v32 + plans r5", c == 0 and all(v["pack"] == "r2-v32" and v["plans"] == "flare-plans-r5" for v in j["channels"].values()), j)
    c, j = run([VF, "channels", os.path.join(P, "catalog.json"), "--before", snap], env); ok("4e channels now differ", c == 1, j)
    shutil.rmtree(t, ignore_errors=True)
    failed = [(n, i) for n, g, i in RES if not g]
    for n, i in failed: print("FAIL", n, json.dumps(i, ensure_ascii=False)[:600])
    print(json.dumps({"passed": len(RES) - len(failed), "total": len(RES), "failed": [n for n, _ in failed]}, ensure_ascii=False))
    sys.exit(1 if failed else 0)


if __name__ == "__main__": main()
