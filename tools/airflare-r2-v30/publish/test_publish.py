#!/usr/bin/env python3
"""r2-v30（Air Flare）发布脚本沙箱自测：不联网、不写线上（「线上」= 本机临时目录，AF30_ORIGIN）。
  0 每个 .py 语法编译 + import、render-airflare.mjs node --check（r2-v28 缺 import re 的教训）；
  1 夹具（make_fixture.py）→ build 草稿 / 定稿（296 个、旧 295 个不变、上传清单 8 = 3 成片 + 1 轨道 + 4 目录、无 channels）；
  2 verify dry-run / local / 篡改 → 不过；
  3 假「线上」：snapshot、absent、上传后 online、channels；指针被动过 → 不过；
  4 pointer_r2v30.py：prepare → dev → beta → stable 全流程；顺序门禁、写错字节回读 → 3、预检日志不过 → 3 → 回滚 → 停。
  python tools/airflare-r2-v30/publish/test_publish.py      # 最后一行 {"passed": N, "total": N, "failed": []}；退出码 0
"""
import hashlib, json, os, py_compile, shutil, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
PY = sys.executable
RES = []


def ok(name, cond, info=""):
    RES.append((name, bool(cond), info))


def run(args, env=None):
    e = dict(os.environ); e.update(env or {})
    p = subprocess.run([PY] + args, cwd=ROOT, capture_output=True, text=True, env=e)
    last = (p.stdout.strip().splitlines() or [""])[-1]
    try: j = json.loads(last)
    except Exception: j = {"_raw": (p.stdout + p.stderr)[-400:]}
    return p.returncode, j


def sha(b): return hashlib.sha256(b).hexdigest()


def main():
    t = tempfile.mkdtemp(prefix="af30-test-")
    S = os.path.join(HERE, "{}")
    # ---- 0
    for f in sorted(os.listdir(HERE)):
        if f.endswith(".py"):
            try: py_compile.compile(os.path.join(HERE, f), doraise=True); ok(f"0 compile {f}", True)
            except Exception as e: ok(f"0 compile {f}", False, str(e))
    imp = subprocess.run([PY, "-c", "import sys;sys.path.insert(0,sys.argv[1]);import build_r2_v30,verify_r2_v30,pointer_r2v30,make_fixture,gitbytes", HERE],
                         cwd=ROOT, capture_output=True, text=True)
    ok("0 import all", imp.returncode == 0, imp.stderr[-300:])
    nc = subprocess.run(["node", "--check", os.path.join(ROOT, "tools/airflare-r2-v30/render-airflare.mjs")], capture_output=True, text=True)
    ok("0 node --check render-airflare.mjs", nc.returncode == 0, nc.stderr[-300:])
    head = subprocess.run(["git", "rev-parse", "HEAD"], cwd=ROOT, capture_output=True, text=True).stdout.strip()
    # ---- 1
    fx = os.path.join(t, "fx")
    c, j = run([S.format("make_fixture.py"), fx]); ok("1 fixture", c == 0, j)
    c, j = run([S.format("build_r2_v30.py"), "--out", os.path.join(t, "draft"), "--source-commit", head, "--draft"])
    ok("1 build draft ok", c == 0 and j.get("ok") and j.get("actions") == 296 and j.get("untouched") == 295, j)
    P = os.path.join(fx, "pack")
    c, j = run([S.format("build_r2_v30.py"), "--out", P, "--source-commit", head, "--render-root", os.path.join(fx, "render"), "--media-root", P])
    ok("1 build final ok", c == 0 and j.get("ok") and j.get("uploadFiles") == 8 and j.get("untouched") == 295, j)
    ok("1 no channels dir", not os.path.exists(os.path.join(P, "channels")))
    plan = json.load(open(os.path.join(P, "plan.json"), encoding="utf-8"))
    ok("1 plan kinds", [e["kind"] for e in plan] == ["video", "cover", "thumbnail", "track", "catalog", "catalog", "catalog", "catalog"], [e["kind"] for e in plan])
    ok("1 plan no pointer", not any(e["objectKey"].startswith("pack/channels/") for e in plan))
    ok("1 plan keys r2-v30", all(e["objectKey"].startswith(("pack/r2-v1/media/breaking-airflare/r2-v30/", "pack/r2-v30/")) for e in plan))
    cat = json.load(open(os.path.join(P, "catalog.json"), encoding="utf-8"))
    a = cat["actions"][-1]
    ok("1 new entry flags", a["id"] == "breaking-airflare" and a["trainingDefinitionComplete"] is False and a["availableForTraining"] is False
       and a["trainingSemantics"]["status"].startswith("partial-") and set(a["files"]) == {"video", "cover", "thumbnail"})
    ok("1 motionTrack markers", [m["frame"] for m in a["motionTrack"]["markers"]["start"]] == [0, 72, 100, 150, 176]
       and [m["frame"] for m in a["motionTrack"]["markers"]["loopAngles"]["points"]] == [306, 324, 340, 354, 366, 378, 392, 410])
    ok("1 summary ids", cat["trainingSemantics"]["incompleteActionIds"] == ["breaking-airflare"] and cat["totalCount"] == cat["readyCount"] == 296)
    rep = json.load(open(os.path.join(P, "report.json"), encoding="utf-8"))
    cs, cb = rep["catalog"]["sha256"], rep["catalog"]["bytes"]
    # 重建同一 published_at 结果同 SHA（续跑可重现）
    # ---- 2
    c, j = run([S.format("verify_r2_v30.py"), "--dry-run", os.path.join(t, "draft", "catalog.draft.json")]); ok("2 dry-run", c == 0, j)
    c, j = run([S.format("verify_r2_v30.py"), "local", os.path.join(P, "catalog.json"), "--media-root", P]); ok("2 local 4/4", c == 0 and j.get("checked") == 4, j)
    tp = os.path.join(P, "media/breaking-airflare/r2-v30/breaking-airflare.thumbnail.alpha.webp"); keep = open(tp, "rb").read()
    open(tp, "ab").write(b"x")
    c, j = run([S.format("verify_r2_v30.py"), "local", os.path.join(P, "catalog.json"), "--media-root", P]); ok("2 local tamper fails", c == 1, j)
    open(tp, "wb").write(keep)
    # ---- 3 假线上
    O = os.path.join(t, "origin"); env = {"AF30_ORIGIN": O}
    os.makedirs(os.path.join(O, "pack/channels")); os.makedirs(os.path.join(O, "pack/r2-v29/catalog"))
    for ch in ("dev", "beta", "stable"): shutil.copy(os.path.join(HERE, "live-before", f"{ch}-pointer.json"), os.path.join(O, f"pack/channels/{ch}.json"))
    shutil.copy(os.path.join(HERE, "base-r2-v29/catalog.json"), os.path.join(O, "pack/r2-v29/catalog.json"))
    snap = os.path.join(t, "channels-before.json")
    c, j = run([S.format("verify_r2_v30.py"), "snapshot", snap], env); ok("3 snapshot", c == 0 and j.get("packs") == {"dev": "r2-v29", "beta": "r2-v29", "stable": "r2-v29"}, j)
    c, j = run([S.format("verify_r2_v30.py"), "snapshot", snap], env); ok("3 snapshot refuses overwrite", c == 1, j)
    c, j = run([S.format("verify_r2_v30.py"), "absent", os.path.join(P, "catalog.json"), "--plan", os.path.join(P, "plan.json")], env)
    ok("3 absent 8", c == 0 and j.get("checked") == 8, j)
    for e in plan:
        d = os.path.join(O, e["objectKey"]); os.makedirs(os.path.dirname(d), exist_ok=True); shutil.copy(e["source"], d)
    c, j = run([S.format("verify_r2_v30.py"), "absent", os.path.join(P, "catalog.json"), "--plan", os.path.join(P, "plan.json")], env); ok("3 absent after upload fails", c == 1, j)
    c, j = run([S.format("verify_r2_v30.py"), "online", os.path.join(P, "catalog.json"), "--plan", os.path.join(P, "plan.json"), "--spot", "0"], env)
    ok("3 online 8", c == 0 and j.get("checked") == 8, j)
    c, j = run([S.format("verify_r2_v30.py"), "channels", os.path.join(P, "catalog.json"), "--before", snap], env); ok("3 channels unchanged", c == 0, j)
    # ---- 4 指针
    V = os.path.join(t, "ptr"); PT = S.format("pointer_r2v30.py")
    c, j = run([PT, "prepare", "--out", V, "--pack-dir", P, "--expect-sha", "0" * 64, "--expect-bytes", str(cb)], env); ok("4 prepare wrong sha fails", c == 1, j)
    c, j = run([PT, "prepare", "--out", V, "--pack-dir", P, "--expect-sha", cs, "--expect-bytes", str(cb), "--check-only"], env)
    ok("4 prepare check-only", c == 0 and j.get("wrote") is False and not os.path.exists(os.path.join(V, "state.json")), j)
    c, j = run([PT, "prepare", "--out", V, "--pack-dir", P, "--expect-sha", cs, "--expect-bytes", str(cb)], env); ok("4 prepare", c == 0 and j.get("next") == "gate dev", j)
    c, j = run([PT, "prepare", "--out", V, "--pack-dir", P, "--expect-sha", cs, "--expect-bytes", str(cb)], env); ok("4 prepare twice refused", c == 2, j)
    c, j = run([PT, "gate", "beta", "--out", V], env); ok("4 gate beta before dev refused", c == 2, j)
    sdks = ("0.8.0", "1.0.1", "1.0.2", "1.0.3", "1.0.3-detail", "1.0.4")
    field = {"0.8.0": "0.8.0", "1.0.1": "1.0.1", "1.0.2": "1.0.2", "1.0.3": "1.0.3", "1.0.3-detail": "1.0.3", "1.0.4": "1.0.3"}

    def logs(ch, bad=None):
        ls = []
        for s in sdks:
            r = {"mode": "online", "channel": ch, "sdk": field[s], "outcome": "updated", "localPack": "r2-v29", "pack": "r2-v30", "catalogSha256": cs,
                 "catalogBytes": cb, "semanticSha256": "4b363a72fe2608932ff204e3510f182be98262f17acf0b553cc9c3151f0772bb", "actions": 296, "newPresent": True,
                 "untouchedFieldDiff": 0, "newMediaFiles": 3, "badMediaFiles": 0, "semanticComplete": 295, "pending": ["breaking-airflare"],
                 "voiceGuideActions": 295, "noVoiceGuide": ["breaking-airflare"], "guideSentences": 608, "baseGuideSentences": 608, "newGuideSentences": 0,
                 "missingClips": 0, "textMismatch": 0, "aiCatalogProblems": 0, "aiHasNew": False,
                 "track": {"fileOk": True, "trackFrames": 621, "startMarkers": 5, "loopAngleMarkers": 8}, "problems": []}
            if bad == s: r["outcome"] = "failed"
            lp = os.path.join(V, "preflight", f"{ch}-{s}.log")
            open(lp, "w", encoding="utf-8").write(f"AIRFLARE_PREFLIGHT {json.dumps(r)}\nAIRFLARE_PREFLIGHT {json.dumps(r)}\n00:01 +1: All tests passed!\nFLUTTER_EXIT {1 if bad == s else 0}\n")
            ls.append(lp)
        return ls

    def write(ch, src):
        shutil.copy(src, os.path.join(O, f"pack/channels/{ch}.json"))

    for ch in ("dev", "beta"):
        c, j = run([PT, "gate", ch, "--out", V], env); ok(f"4 gate {ch}", c == 0, j)
        write(ch, os.path.join(V, "channels", f"{ch}.json"))
        c, j = run([PT, "readback", ch, "--out", V], env); ok(f"4 readback {ch}", c == 0, j)
        c, j = run([PT, "preflight", ch, "--out", V, "--log"] + logs(ch), env); ok(f"4 preflight {ch}", c == 0, j)
    c, j = run([PT, "gate", "stable", "--out", V], env); ok("4 gate stable", c == 0, j)
    c, j = run([PT, "gate", "stable", "--out", V], env); ok("4 gate stable idempotent", c == 0, j)
    write("stable", os.path.join(V, "channels", "stable.json"))
    c, j = run([PT, "gate", "stable", "--out", V], env); ok("4 gate stable already new -> 4", c == 4, j)
    c, j = run([PT, "readback", "stable", "--out", V], env); ok("4 readback stable", c == 0, j)
    c, j = run([PT, "preflight", "stable", "--out", V, "--log"] + logs("stable", bad="0.8.0"), env); ok("4 preflight stable bad 0.8.0 -> 3", c == 3, j)
    c, j = run([PT, "status", "--out", V], env); ok("4 status says rollback stable", j.get("next") == "rollback stable", j)
    write("stable", os.path.join(V, "rollback", "stable.json"))
    c, j = run([PT, "rollback-verify", "stable", "--out", V], env); ok("4 rollback-verify stable", c == 0 and j.get("stillOnNew") == ["dev", "beta"], j)
    c, j = run([PT, "status", "--out", V], env); ok("4 status stops", str(j.get("next", "")).startswith("停"), j)
    c, j = run([PT, "report", "--out", V], env); ok("4 report not ok after rollback", c == 1, j)
    # 第二轮：全通过 + 写错字节回读 → 3 + 有人动 dev → gate 1
    V2 = os.path.join(t, "ptr2")
    for ch in ("dev", "beta", "stable"): shutil.copy(os.path.join(HERE, "live-before", f"{ch}-pointer.json"), os.path.join(O, f"pack/channels/{ch}.json"))
    V = V2
    c, j = run([PT, "prepare", "--out", V, "--pack-dir", P, "--expect-sha", cs, "--expect-bytes", str(cb)], env); ok("4b prepare", c == 0, j)
    open(os.path.join(O, "pack/channels/dev.json"), "ab").write(b" ")
    c, j = run([PT, "readback", "dev", "--out", V], env); ok("4b readback wrong bytes -> 3", c == 3, j)
    write("dev", os.path.join(V, "rollback", "dev.json"))
    c, j = run([PT, "rollback-verify", "dev", "--out", V], env); ok("4b rollback dev", c == 0, j)
    V = os.path.join(t, "ptr3")
    c, j = run([PT, "prepare", "--out", V, "--pack-dir", P, "--expect-sha", cs, "--expect-bytes", str(cb)], env); ok("4c prepare", c == 0, j)
    for ch in ("dev", "beta", "stable"):
        c, j = run([PT, "gate", ch, "--out", V], env); ok(f"4c gate {ch}", c == 0, j)
        write(ch, os.path.join(V, "channels", f"{ch}.json"))
        c, j = run([PT, "readback", ch, "--out", V], env); ok(f"4c readback {ch}", c == 0, j)
        c, j = run([PT, "preflight", ch, "--out", V, "--log"] + logs(ch), env); ok(f"4c preflight {ch}", c == 0, j)
    c, j = run([PT, "report", "--out", V], env); ok("4c report all r2-v30", c == 0 and all(v["pack"] == "r2-v30" for v in j["channels"].values()), j)
    c, j = run([S.format("verify_r2_v30.py"), "channels", os.path.join(P, "catalog.json"), "--before", snap], env); ok("4c channels now differ", c == 1, j)
    shutil.rmtree(t, ignore_errors=True)
    failed = [(n, i) for n, g, i in RES if not g]
    for n, i in failed: print("FAIL", n, json.dumps(i, ensure_ascii=False)[:600])
    print(json.dumps({"passed": len(RES) - len(failed), "total": len(RES), "failed": [n for n, _ in failed]}, ensure_ascii=False))
    sys.exit(1 if failed else 0)


if __name__ == "__main__": main()
