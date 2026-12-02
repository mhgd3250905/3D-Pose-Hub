#!/usr/bin/env python3
"""r2-v31 + flare-plans-r5 发布脚本沙箱自测：不联网、不写线上（「线上」= 本机临时目录，W31_ORIGIN）。正式成片还没出来，用 make_fixture.py 的夹具。
  0 每个 .py 语法编译 + import（r2-v28 缺 import re 的教训）；
  0b voice_warmup31.py / voice_plan_r4.py --check-only（文字稿规则、节拍词 0、56 段 / 4 条）；voice_plan_r4 续跑与篡改；
  1 夹具（假录音）→ build 草稿 / 定稿（300 个、旧 296 个不变、新 4 个训练说明完整且配语音 14 段 + voiceGuide；
    上传清单 78 = 12 成片 + 56 语音 + 4 计划口播 + 口播 manifest + 1 plans + 4 目录、无 channels；
    plans r5 = 18 stretch + 7 activation、冷身逐字节不变、新项 voiceCue + voiceKey、voice_manifest = flare-plan-voice-r4（r3 181 条逐条原样 + 4 条）；
    预览指针只换 5 键 + plans 4 键）；篡改输入（母帧是样片 / 缺皮肤目录 / 配方 / 缺计划口播 / 旧口播被改 / 语音文字不符）→ build 拒绝；
  2 verify dry-run / local（74 = 12 成片 + 56 语音 + 5 计划口播 + plans）/ 篡改 → 不过；
  3 假「线上」：snapshot、absent、上传后 online、channels；指针被动过 → 不过；
  4 pointer_r2v31.py：prepare → 只切 dev → report --upto dev（beta / stable 不动）；顺序门禁、写错字节回读 → 3、预检日志不过 → 3 → 回滚 → 停；
    第二轮 dev → beta → stable 全流程（后续卡用同一个 $V 续）。
  python tools/flare-warmup-r2-v31/publish/test_publish.py      # 最后一行 {"passed": N, "total": N, "failed": []}；退出码 0
"""
import hashlib, json, os, py_compile, shutil, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
PY = sys.executable
RES = []
NEW = ["t-wall-leg-arc-swing", "t-high-plank-back-kick", "glute-max-A-straight-line", "t-prone-straight-leg-raise"]
PLAN_NEW = ["t-wall-leg-arc-swing", "t-high-plank-back-kick", "t-prone-straight-leg-raise", "glute-max-A-straight-line"]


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


def main():
    t = tempfile.mkdtemp(prefix="w31-test-")
    S = os.path.join(HERE, "{}")
    # ---- 0
    for f in sorted(os.listdir(HERE)):
        if f.endswith(".py"):
            try: py_compile.compile(os.path.join(HERE, f), doraise=True); ok(f"0 compile {f}", True)
            except Exception as e: ok(f"0 compile {f}", False, str(e))
    imp = subprocess.run([PY, "-c", "import sys;sys.path.insert(0,sys.argv[1]);import build_r2_v31,verify_r2_v31,pointer_r2v31,make_fixture,gitbytes,voice_warmup31,voice_plan_r4", HERE],
                         cwd=ROOT, capture_output=True, text=True, encoding="utf-8", errors="replace")
    ok("0 import all", imp.returncode == 0, imp.stderr[-300:])
    # 两张卡的 PowerShell 变量：大小写不敏感，不能有只差大小写的两个名字（$s / $S、$v / $V 的教训）；环境变量 $env:X 不算
    import re as _re
    for card in ("PUBLISH-R2-V31.md", "POINTER-R2-V31-DEV.md"):
        names = set(_re.findall(r"\$([A-Za-z_][A-Za-z0-9_]*)", open(os.path.join(HERE, card), encoding="utf-8").read())) - {"env", "LASTEXITCODE", "true", "false"}
        low = {}
        for n in names: low.setdefault(n.lower(), set()).add(n)
        clash = {k: sorted(v) for k, v in low.items() if len(v) > 1}
        ok(f"0 {card} no case-only variable clash", not clash, clash)
    head = subprocess.run(["git", "rev-parse", "HEAD"], cwd=ROOT, capture_output=True, text=True, encoding="utf-8", errors="replace").stdout.strip()
    # ---- 0b 语音工具
    c, j = run([S.format("voice_warmup31.py"), "--check-only"]); ok("0b voice_warmup31 check-only 56", c == 0 and j == {"checkProblems": [], "actions": 4, "clips": 56}, j)
    c, j = run([S.format("voice_plan_r4.py"), "--check-only"])
    ok("0b voice_plan_r4 check-only", c == 0 and j.get("checkProblems") == [] and (j.get("newLines"), j.get("baseLines"), j.get("count")) == (4, 181, 185), j)
    F = json.load(open(os.path.join(HERE, "plans-r5-fields.json"), encoding="utf-8"))
    ok("0b voice cues = text primary cue, no tempo words", all(n["voiceCue"] == next(c_["text"]["zh"] for c_ in json.load(open(os.path.join(ROOT, "catalog/production/flare-warmup-r4/text", n["drill"] + ".json"), encoding="utf-8"))["cues"] if c_["primary"])
                                                            and n["voiceKey"] == "supplemental.general-warmup-r3." + n["drill"] for n in F["newItems"]))
    # ---- 1
    fx = os.path.join(t, "fx")
    c, j = run([S.format("make_fixture.py"), fx]); ok("1 fixture", c == 0, j)
    VR, PVR = os.path.join(fx, "voice"), os.path.join(fx, "plan-voice")
    pvm = json.load(open(os.path.join(PVR, "manifest.json"), encoding="utf-8"))
    r3m = json.load(open(os.path.join(HERE, "base-plans-r4", "flare-plan-voice-r3.manifest.json"), encoding="utf-8"))
    ok("1 plan-voice r4 = r3 + 4", pvm["count"] == 185 and pvm["lines"][:181] == r3m["lines"] and pvm["version"] == "flare-plan-voice-r4"
       and [l["text"] for l in pvm["lines"][181:]] == [n["voiceCue"] for n in F["newItems"]]
       and all(l["objectKey"].startswith("pack/r2-v1/plan-voice/flare-plan-voice-r4/") for l in pvm["lines"][181:])
       and {k: v for k, v in pvm.items() if k not in ("version", "objectPrefix", "count", "lines", "sourceManifestSha256", "baseManifest")}
       == {k: v for k, v in r3m.items() if k not in ("version", "objectPrefix", "count", "lines", "sourceManifestSha256")})
    mb0 = open(os.path.join(PVR, "manifest.json"), "rb").read()
    c, j = run([S.format("voice_plan_r4.py"), "--work", PVR], {"W31_FAKE_TTS": "1"}); ok("1 voice_plan_r4 resume no rewrite", c == 0 and j.get("resumed") and open(os.path.join(PVR, "manifest.json"), "rb").read() == mb0, j)
    ok("1 voice_plan_r4 removed internal plan.json", not os.path.exists(os.path.join(PVR, "synth", "plan.json")))
    PVX = os.path.join(t, "pv-tamper"); shutil.copytree(PVR, PVX)
    d_ = json.load(open(os.path.join(PVX, "manifest.json"), encoding="utf-8")); d_["lines"][181]["text"] = "改过"
    open(os.path.join(PVX, "manifest.json"), "wb").write(dump(d_))
    c, j = run([S.format("voice_plan_r4.py"), "--work", PVX], {"W31_FAKE_TTS": "1"}); ok("1 voice_plan_r4 resume detects mismatch", c == 1, j)
    FIN = ["--voice-root", VR, "--plan-voice", PVR]
    c, j = run([S.format("build_r2_v31.py"), "--out", os.path.join(t, "draft"), "--source-commit", head, "--draft"])
    ok("1 build draft ok", c == 0 and j.get("ok") and j.get("actions") == 300 and j.get("untouched") == 296 and j.get("new") == 4, j)
    R, P = os.path.join(fx, "render"), os.path.join(fx, "pack")
    # 母帧是样片 / 缺皮肤目录 → 拒绝（先在副本上试）
    for label, mut in (("sampledOnly", "sampled"), ("no skin dir", "skin"), ("recipe sha", "recipe")):
        R2 = os.path.join(t, "bad-" + mut); shutil.copytree(R, R2)
        i = NEW[1]
        if mut == "sampled":
            pk = os.path.join(R2, "packages", i, "package.json"); d = json.load(open(pk, encoding="utf-8")); d["flags"]["sampledOnly"] = True; json.dump(d, open(pk, "w", encoding="utf-8"))
        elif mut == "skin": shutil.rmtree(os.path.join(R2, "packages", i, "v5-toon"))
        else:
            mp = os.path.join(R2, "masters", i, "layer-manifest.json"); d = json.load(open(mp, encoding="utf-8")); d["recipe"]["sha256"] = "0" * 64; json.dump(d, open(mp, "w", encoding="utf-8"))
        c, j = run([S.format("build_r2_v31.py"), "--out", os.path.join(t, "bad-out-" + mut), "--source-commit", head, "--render-root", R2, "--media-root", P] + FIN)
        ok(f"1 build refuses {label}", c == 1 and not os.path.exists(os.path.join(t, "bad-out-" + mut, "catalog.json")), j)
    # 计划口播 / 语音被动过 → 拒绝
    PV2 = os.path.join(t, "pv-old-line"); shutil.copytree(PVR, PV2)
    d_ = json.load(open(os.path.join(PV2, "manifest.json"), encoding="utf-8")); d_["lines"][3]["text"] += "。"
    open(os.path.join(PV2, "manifest.json"), "wb").write(dump(d_))
    VR2 = os.path.join(t, "voice-bad"); shutil.copytree(VR, VR2)
    gp = os.path.join(VR2, "packages", NEW[0], "voice-guide-manifest.json"); d_ = json.load(open(gp, encoding="utf-8"))
    d_["lines"]["zh"]["g.rem.0"]["text"] = "别的话"; json.dump(d_, open(gp, "w", encoding="utf-8"), ensure_ascii=False)
    for label, args in (("r3 line changed", ["--voice-root", VR, "--plan-voice", PV2]), ("voice text mismatch", ["--voice-root", VR2, "--plan-voice", PVR]),
                        ("no plan-voice dir", ["--voice-root", VR, "--plan-voice", os.path.join(t, "nope")])):
        c, j = run([S.format("build_r2_v31.py"), "--out", os.path.join(t, "bad-v-" + label[:4]), "--source-commit", head, "--render-root", R, "--media-root", P] + args)
        ok(f"1 build refuses {label}", c == 1 and not os.path.exists(os.path.join(t, "bad-v-" + label[:4], "catalog.json")), j)
    c, j = run([S.format("build_r2_v31.py"), "--out", os.path.join(t, "bad-noarg"), "--source-commit", head, "--render-root", R, "--media-root", P])
    ok("1 build final needs voice args", c != 0 and not os.path.exists(os.path.join(t, "bad-noarg", "catalog.json")), j)
    c, j = run([S.format("build_r2_v31.py"), "--out", P, "--source-commit", head, "--render-root", R, "--media-root", P,
                "--published-at", "2026-11-28T23:30:00+08:00"] + FIN)
    ok("1 build final ok", c == 0 and j.get("ok") and j.get("uploadFiles") == 78 and j.get("mediaFiles") == 12 and j.get("voiceFiles") == 56
       and j.get("planVoiceFiles") == 5 and j.get("untouched") == 296, j)
    ok("1 no channels dir", not os.path.exists(os.path.join(P, "channels")))
    plan = json.load(open(os.path.join(P, "plan.json"), encoding="utf-8"))
    ok("1 plan kinds", [e["kind"] for e in plan] == (["video", "cover", "thumbnail"] + ["voice"] * 14) * 4 + ["plan-voice"] * 4 + ["plan-voice-manifest", "plans"] + ["catalog"] * 4,
       [e["kind"] for e in plan])
    ok("1 plan no pointer", not any(e["objectKey"].startswith("pack/channels/") for e in plan))
    ok("1 plan keys new only", all(e["objectKey"].startswith(tuple([f"pack/r2-v1/media/{i}/r2-v31/" for i in NEW] + [f"pack/r2-v1/voice/{i}/r2-v31/" for i in NEW] +
                                                                    ["pack/r2-v1/plan-voice/flare-plan-voice-r4/", "pack/r2-v1/plans/flare-plans-r5/", "pack/r2-v31/"])) for e in plan))
    ok("1 plan-voice manifest entry = file", next(e for e in plan if e["kind"] == "plan-voice-manifest")["sha256"] == sha(mb0))
    cat = json.load(open(os.path.join(P, "catalog.json"), encoding="utf-8"))
    base = json.load(open(os.path.join(HERE, "base-r2-v30", "catalog.json"), encoding="utf-8"))
    ok("1 old 296 byte-identical", all(dump(x) == dump(y) for x, y in zip(cat["actions"][:296], base["actions"])))
    new = cat["actions"][296:]
    ok("1 new ids", [a["id"] for a in new] == NEW, [a["id"] for a in new])
    tmpl = next(x for x in base["actions"] if x["id"] == "t-quadruped-straight-leg-raise")
    ok("1 new complete, with voice", all(a["trainingDefinitionComplete"] and a["availableForTraining"] and a["voice"]["status"] == "ready"
                                         and len(a["voice"]["files"]) == 14 and a["voiceGuide"]["status"] == "ready"
                                         and list(a["voice"]) == list(tmpl["voice"]) and list(a["voice"]["files"][0]) == list(tmpl["voice"]["files"][0])
                                         and set(a) - {"startingSide"} == set(tmpl) - {"startingSide"}
                                         and set(a["files"]) == {"video", "cover", "thumbnail"} for a in new))
    ok("1 new voice clips", all([f["clipId"] for f in a["voice"]["files"]] == ["name", "primaryCue", "phase.start", "phase.peak", "phase.end", "g.rem.0", "g.rem.1"] * 2
                                and all(f["path"].startswith(f"voice/{a['id']}/r2-v31/") for f in a["voice"]["files"]) for a in new))
    ok("1 summary", cat["trainingSemantics"]["incompleteActionIds"] == ["breaking-airflare"] and cat["totalCount"] == cat["readyCount"] == 300
       and cat["trainingSemantics"]["definitionCompleteCount"] == 299 and cat["mediaDistribution"]["voiceFiles"] == base["mediaDistribution"]["voiceFiles"] + 56
       and cat["voiceCommon"] == base["voiceCommon"])
    sem = json.load(open(os.path.join(P, "catalog", "catalog.json"), encoding="utf-8"))
    sem0 = json.load(open(os.path.join(HERE, "base-r2-v30", "catalog", "catalog.json"), encoding="utf-8"))
    ok("1 semantic old drills identical + 4", len(sem["drills"]) == len(sem0["drills"]) + 4 and all(dump(x) == dump(y) for x, y in zip(sem["drills"], sem0["drills"]))
       and [d["id"] for d in sem["drills"][-4:]] == NEW and sem["taxonomy"] == sem0["taxonomy"])
    sb = open(os.path.join(P, "catalog", "catalog.json"), "rb").read()
    ok("1 semantic ref", cat["semanticCatalog"]["sha256"] == sha(sb) and cat["semanticCatalog"]["bytes"] == len(sb))
    pb = open(os.path.join(P, "plans", "flare-plans-r5", "flare-plans.json"), "rb").read(); r5 = json.loads(pb)
    r4b = open(os.path.join(HERE, "base-plans-r4", "flare-plans.json"), "rb").read(); r4 = json.loads(r4b)
    ok("1 plans r5 header", (r5["version"], r5["min_catalog_pack"], r5["voice_manifest"]) == ("flare-plans-r5", "r2-v31",
       {"url": "https://media.uuugk.win/pack/r2-v1/plan-voice/flare-plan-voice-r4/manifest.json", "bytes": len(mb0), "sha256": sha(mb0)}) and r5["app"] == "flare"
       and {k: v for k, v in r5.items() if k not in ("version", "min_catalog_pack", "voice_manifest", "plans")} == {k: v for k, v in r4.items() if k not in ("version", "min_catalog_pack", "voice_manifest", "plans")})
    ok("1 plans cooldowns byte-identical", all(dump(x) == dump(y) for x, y in zip(r4["plans"][1:], r5["plans"][1:])) and len(r5["plans"]) == len(r4["plans"]))
    w4, w5 = r4["plans"][0]["items"], r5["plans"][0]["items"]
    ok("1 plans sections", [x["section"] for x in w5] == ["stretch"] * 18 + ["activation"] * 7)
    ok("1 plans stretch order", [x["drill"] for x in w5[:18]] == [x["drill"] for k, x in enumerate(w4, 1) if k not in (15, 16, 17)])
    ok("1 plans activation order", [x["drill"] for x in w5[18:]] == [w4[14]["drill"], w4[15]["drill"], w4[16]["drill"]] + PLAN_NEW)
    old = {x["drill"]: x for x in w4}
    ok("1 plans old items unchanged but section", all({k: v for k, v in x.items() if k != "section"} == old[x["drill"]] for x in w5 if x["drill"] in old))
    ok("1 plans new items voiceCue", [x.get("voiceCue") for x in w5[21:]] == [n["voiceCue"] for n in F["newItems"]])
    ok("1 plans new items", all(x.get("voiceKey") == f"supplemental.general-warmup-r3.{x['drill']}" and x["sets"] == 1 and x["reps"] == 8 and x["restSeconds"] == 0
                                and x.get("displayName") and x.get("displayNameEn") for x in w5[21:])
       and [bool(x.get("perSide")) for x in w5[21:]] == [True, False, True, True])
    rep = json.load(open(os.path.join(P, "report.json"), encoding="utf-8"))
    ok("1 report plans sha", rep["plans"]["sha256"] == sha(pb) and rep["plans"]["bytes"] == len(pb))
    ptr = json.load(open(os.path.join(P, "pointer-preview.json"), encoding="utf-8"))
    dev0 = json.load(open(os.path.join(HERE, "live-before", "dev-pointer.json"), encoding="utf-8"))
    ok("1 pointer preview keys", {k: v for k, v in ptr.items() if k not in ("pack", "catalog", "catalog_sha256", "catalog_bytes", "published_at", "plans")}
       == {k: v for k, v in dev0.items() if k not in ("pack", "catalog", "catalog_sha256", "catalog_bytes", "published_at", "plans")}
       and ptr["plans"]["min_sdk"] == dev0["plans"]["min_sdk"] == "1.0.2" and ptr["plans"]["sha256"] == sha(pb) and list(ptr) == list(dev0))
    cs, cb = rep["catalog"]["sha256"], rep["catalog"]["bytes"]
    ps, pbn = rep["plans"]["sha256"], rep["plans"]["bytes"]
    # 同一 published-at 重建 → 同 SHA（续跑可重现）
    P2 = os.path.join(t, "rebuild"); os.makedirs(os.path.join(P2, "media"))
    for i in NEW: shutil.copytree(os.path.join(P, "media", i), os.path.join(P2, "media", i))
    c, j = run([S.format("build_r2_v31.py"), "--out", P2, "--source-commit", head, "--render-root", R, "--media-root", P2, "--published-at", "2026-11-28T23:30:00+08:00"] + FIN)
    ok("1 rebuild same sha", c == 0 and j["catalog"]["sha256"] == cs and j["plans"]["sha256"] == ps, j)
    # ---- 2
    c, j = run([S.format("verify_r2_v31.py"), "--dry-run", os.path.join(t, "draft", "catalog.draft.json")]); ok("2 dry-run", c == 0 and j.get("checked") == 12, j)
    LOC = ["--media-root", P, "--voice-root", VR, "--plan-voice", PVR]
    c, j = run([S.format("verify_r2_v31.py"), "local", os.path.join(P, "catalog.json")] + LOC); ok("2 local 74/74", c == 0 and j.get("checked") == 74, j)
    for label, fp_ in (("voice", os.path.join(VR, "packages", NEW[2], "voice", "en", "g.rem.1.m4a")),
                       ("plan-voice clip", next(e["source"] for e in plan if e["kind"] == "plan-voice"))):
        keep_ = open(fp_, "rb").read(); open(fp_, "ab").write(b"x")
        c, j = run([S.format("verify_r2_v31.py"), "local", os.path.join(P, "catalog.json")] + LOC); ok(f"2 local tamper {label} fails", c == 1, j)
        open(fp_, "wb").write(keep_)
    tp = os.path.join(P, f"media/{NEW[0]}/r2-v31/{NEW[0]}.thumbnail.alpha.webp"); keep = open(tp, "rb").read()
    open(tp, "ab").write(b"x")
    c, j = run([S.format("verify_r2_v31.py"), "local", os.path.join(P, "catalog.json")] + LOC); ok("2 local tamper media fails", c == 1, j)
    open(tp, "wb").write(keep)
    pp = os.path.join(P, "plans", "flare-plans-r5", "flare-plans.json"); open(pp, "ab").write(b" ")
    c, j = run([S.format("verify_r2_v31.py"), "local", os.path.join(P, "catalog.json")] + LOC); ok("2 local tamper plans fails", c == 1, j)
    open(pp, "wb").write(pb)
    # ---- 3 假线上
    O = os.path.join(t, "origin"); env = {"W31_ORIGIN": O}
    os.makedirs(os.path.join(O, "pack/channels")); os.makedirs(os.path.join(O, "pack/r2-v30/catalog"))
    os.makedirs(os.path.join(O, "pack/r2-v1/plan-voice/flare-plan-voice-r3"))
    shutil.copy(os.path.join(HERE, "base-plans-r4/flare-plan-voice-r3.manifest.json"), os.path.join(O, "pack/r2-v1/plan-voice/flare-plan-voice-r3/manifest.json"))
    for ch in ("dev", "beta", "stable"): shutil.copy(os.path.join(HERE, "live-before", f"{ch}-pointer.json"), os.path.join(O, f"pack/channels/{ch}.json"))
    shutil.copy(os.path.join(HERE, "base-r2-v30/catalog.json"), os.path.join(O, "pack/r2-v30/catalog.json"))
    snap = os.path.join(t, "channels-before.json")
    c, j = run([S.format("verify_r2_v31.py"), "snapshot", snap], env)
    ok("3 snapshot", c == 0 and j.get("packs") == {"dev": "r2-v30", "beta": "r2-v30", "stable": "r2-v30"} and j.get("plansR5Status") == 404, j)
    c, j = run([S.format("verify_r2_v31.py"), "snapshot", snap], env); ok("3 snapshot refuses overwrite", c == 1, j)
    PT = S.format("pointer_r2v31.py")
    c, j = run([PT, "prepare", "--out", os.path.join(t, "ck"), "--pack-dir", P, "--expect-sha", cs, "--expect-bytes", str(cb),
                "--expect-plans-sha", ps, "--expect-plans-bytes", str(pbn), "--check-only", "--before-upload"], env)
    ok("3 pointer check-only before upload", c == 0 and j.get("wrote") is False, j)
    c, j = run([S.format("verify_r2_v31.py"), "absent", os.path.join(P, "catalog.json"), "--plan", os.path.join(P, "plan.json")], env)
    ok("3 absent 78", c == 0 and j.get("checked") == 78, j)
    for e in plan[:5]:
        d = os.path.join(O, e["objectKey"]); os.makedirs(os.path.dirname(d), exist_ok=True); shutil.copy(e["source"], d)
    c, j = run([S.format("verify_r2_v31.py"), "online", os.path.join(P, "catalog.json"), "--plan", os.path.join(P, "plan.json"), "--spot", "0"], env)
    ok("3 online partial fails", c == 1, j)
    for e in plan:
        d = os.path.join(O, e["objectKey"]); os.makedirs(os.path.dirname(d), exist_ok=True); shutil.copy(e["source"], d)
    c, j = run([S.format("verify_r2_v31.py"), "absent", os.path.join(P, "catalog.json"), "--plan", os.path.join(P, "plan.json")], env); ok("3 absent after upload fails", c == 1, j)
    c, j = run([S.format("verify_r2_v31.py"), "online", os.path.join(P, "catalog.json"), "--plan", os.path.join(P, "plan.json"), "--spot", "0"], env)
    ok("3 online 78", c == 0 and j.get("checked") == 78, j)
    c, j = run([S.format("verify_r2_v31.py"), "channels", os.path.join(P, "catalog.json"), "--before", snap], env); ok("3 channels unchanged", c == 0, j)
    # ---- 4 指针：只切 dev
    V = os.path.join(t, "ptr")
    pre = ["--pack-dir", P, "--expect-sha", cs, "--expect-bytes", str(cb), "--expect-plans-sha", ps, "--expect-plans-bytes", str(pbn)]
    c, j = run([PT, "prepare", "--out", V, "--pack-dir", P, "--expect-sha", "0" * 64, "--expect-bytes", str(cb), "--expect-plans-sha", ps,
                "--expect-plans-bytes", str(pbn)], env); ok("4 prepare wrong sha fails", c == 1, j)
    c, j = run([PT, "prepare", "--out", V, "--pack-dir", P, "--expect-sha", cs, "--expect-bytes", str(cb), "--expect-plans-sha", "1" * 64,
                "--expect-plans-bytes", str(pbn)], env); ok("4 prepare wrong plans sha fails", c == 1, j)
    c, j = run([PT, "prepare", "--out", V] + pre + ["--check-only"], env)
    ok("4 prepare check-only", c == 0 and j.get("wrote") is False and not os.path.exists(os.path.join(V, "state.json")), j)
    c, j = run([PT, "prepare", "--out", V] + pre, env); ok("4 prepare", c == 0 and j.get("next") == "gate dev", j)
    newdev = json.load(open(os.path.join(V, "channels", "dev.json"), encoding="utf-8"))
    ok("4 new dev pointer", newdev["pack"] == "r2-v31" and newdev["plans"]["version"] == "flare-plans-r5" and newdev["plans"]["sha256"] == ps
       and newdev["plans"]["min_sdk"] == "1.0.2" and newdev["min_sdk"] == dev0["min_sdk"] and list(newdev) == list(dev0) and list(newdev["plans"]) == list(dev0["plans"]))
    c, j = run([PT, "prepare", "--out", V] + pre, env); ok("4 prepare twice refused", c == 2, j)
    c, j = run([PT, "gate", "beta", "--out", V], env); ok("4 gate beta before dev refused", c == 2, j)
    sdks = ("0.8.0", "1.0.1", "1.0.2", "1.0.3", "1.0.3-detail", "1.0.4"); psdks = sdks[2:]
    field = {"0.8.0": "0.8.0", "1.0.1": "1.0.1", "1.0.2": "1.0.2", "1.0.3": "1.0.3", "1.0.3-detail": "1.0.3", "1.0.4": "1.0.3"}
    sem_sha = rep["semantic"]["sha256"]

    def logs(vdir, ch, bad=None, badplan=None):
        ls, pls = [], []
        for s in sdks:
            r = {"mode": "online", "channel": ch, "sdk": field[s], "outcome": "updated", "localPack": "r2-v30", "pack": "r2-v31", "catalogSha256": cs,
                 "catalogBytes": cb, "semanticSha256": sem_sha, "actions": 300, "newPresent": True, "untouchedFieldDiff": 0, "newMediaFiles": 12,
                 "badMediaFiles": 0, "semanticComplete": 299, "pending": ["breaking-airflare"], "voiceGuideActions": 299,
                 "noVoiceGuide": ["breaking-airflare"], "guideSentences": 616, "baseGuideSentences": 608, "newGuideSentences": 8,
                 "newVoiceFiles": 56, "newVoiceReady": True,
                 "missingClips": 0, "textMismatch": 0, "aiCatalogProblems": 0, "aiHasNew": True, "problems": []}
            if bad == s: r["outcome"] = "failed"
            lp = os.path.join(vdir, "preflight", f"{ch}-{s}.log")
            open(lp, "w", encoding="utf-8").write(f"WARMUP31_PREFLIGHT {json.dumps(r)}\nWARMUP31_PREFLIGHT {json.dumps(r)}\n00:01 +1: All tests passed!\nFLUTTER_EXIT {1 if bad == s else 0}\n")
            ls.append(lp)
        for s in psdks:
            r = {"mode": "online", "channel": ch, "sdk": field[s], "outcome": "updated", "events": ["pack.updated(pack: r2-v31, reason: null)", "plans.updated(pack: r2-v31, reason: null)"],
                 "pack": "r2-v31", "pointerPlans": "flare-plans-r5", "plansVersion": "flare-plans-r5", "plansSha256": ps, "minCatalogPack": "r2-v31",
                 "minSdk": "1.0.2", "warmupItems": 25, "sections": {"stretch": 18, "activation": 7},
                 "activation": ["t-seated-straddle-lift-1leg", "t-seated-straddle-lifts", "adductors-A"] + PLAN_NEW,
                 "unknownDrills": [], "voiceFiles": 185, "newVoiceClips": [f"{d}:supplemental.general-warmup-r3.{d}" for d in PLAN_NEW],
                 "newVoiceMissing": [], "r2v30Snapshot": None, "problems": []}
            if badplan == s: r["unknownDrills"] = ["general-warmup:t-wall-leg-arc-swing"]
            lp = os.path.join(vdir, "preflight", f"{ch}-plans-{s}.log")
            open(lp, "w", encoding="utf-8").write(f"PLANS31_PREFLIGHT {json.dumps(r)}\nPLANS31_PREFLIGHT {json.dumps(r)}\n00:01 +1: All tests passed!\nFLUTTER_EXIT 0\n")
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
    # 第二轮：只切 dev 成功 → report --upto dev 通过，beta / stable 不动
    V2 = os.path.join(t, "ptr2")
    c, j = run([PT, "prepare", "--out", V2] + pre, env); ok("4b prepare", c == 0, j)
    c, j = run([PT, "gate", "dev", "--out", V2], env); ok("4b gate dev", c == 0, j)
    c, j = run([PT, "gate", "dev", "--out", V2], env); ok("4b gate dev idempotent", c == 0, j)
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
    c, j = run([PT, "preflight", "dev", "--out", V3, "--log", "x"] + ["--plans-log", "y"], env); ok("4c preflight wrong log count refused", c == 2, j)
    c, j = run([PT, "preflight", "dev", "--out", V3] + logs(V3, "dev"), env); ok("4c preflight dev", c == 0 and j.get("next") == "gate beta", j)
    c, j = run([PT, "report", "--out", V3, "--upto", "dev"], env)
    ok("4c report --upto dev ok", c == 0 and j["channels"]["dev"]["pack"] == "r2-v31" and j["channels"]["dev"]["plans"] == "flare-plans-r5"
       and j["channels"]["beta"]["pack"] == "r2-v30" and j["channels"]["stable"]["plans"] == "flare-plans-r4" and j.get("next") == "gate beta", j)
    c, j = run([PT, "report", "--out", V3], env); ok("4c report (stable) not ok yet", c == 1, j)
    c, j = run([PT, "status", "--out", V3], env); ok("4c status next gate beta", j.get("next") == "gate beta" and j["live"]["dev"] == "r2-v31(新)", j)
    # 有人动了 beta → gate beta 拒绝（1）
    keepb = open(os.path.join(O, "pack/channels/beta.json"), "rb").read()
    open(os.path.join(O, "pack/channels/beta.json"), "wb").write(keepb.replace(b'"r2-v30"', b'"r2-v29"'))
    c, j = run([PT, "gate", "beta", "--out", V3], env); ok("4c gate beta tampered -> 1", c == 1, j)
    open(os.path.join(O, "pack/channels/beta.json"), "wb").write(keepb)
    # 后续卡：同一个 $V 续 beta、stable
    for ch in ("beta", "stable"):
        c, j = run([PT, "gate", ch, "--out", V3], env); ok(f"4d gate {ch}", c == 0, j)
        write(ch, os.path.join(V3, "channels", f"{ch}.json"))
        c, j = run([PT, "readback", ch, "--out", V3], env); ok(f"4d readback {ch}", c == 0, j)
        c, j = run([PT, "preflight", ch, "--out", V3] + logs(V3, ch), env); ok(f"4d preflight {ch}", c == 0, j)
    c, j = run([PT, "report", "--out", V3], env); ok("4d report all r2-v31", c == 0 and all(v["pack"] == "r2-v31" and v["plans"] == "flare-plans-r5" for v in j["channels"].values()), j)
    c, j = run([S.format("verify_r2_v31.py"), "channels", os.path.join(P, "catalog.json"), "--before", snap], env); ok("4d channels now differ", c == 1, j)
    shutil.rmtree(t, ignore_errors=True)
    failed = [(n, i) for n, g, i in RES if not g]
    for n, i in failed: print("FAIL", n, json.dumps(i, ensure_ascii=False)[:600])
    print(json.dumps({"passed": len(RES) - len(failed), "total": len(RES), "failed": [n for n, _ in failed]}, ensure_ascii=False))
    sys.exit(1 if failed else 0)


if __name__ == "__main__": main()
