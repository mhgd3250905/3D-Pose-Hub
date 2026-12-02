#!/usr/bin/env python3
"""build_r2_v29.py / verify_r2_v29.py / voice_fingers_out.py 的沙箱自测（小样数据，不上传、不写线上）。照抄 tools/flare-warmup-r2/publish/test_publish.py（r2-v27）。

    python3 tools/fingers-out-r1/publish/test_publish.py [--keep <dir>] [--reuse-cache <dir>]

0. 本目录每个 .py 语法编译 + import（r2-v28 上传那次缺 `import re` 才在运行时炸）；produce.mjs `node --check`；
   voice_fingers_out.py --check-only：30 段 = 沿用 24 + 重合成 6（两个 name 中英 + t 的 g.set.2 中英）。
1. make_fixture.py --fake-voice（重合成的 6 段用正弦波；沿用的 24 段 = 原动作线上语音原字节，**只读 GET 公网 CDN**，对 r2-v28 目录核字节 / SHA）；
2. 草稿构建 ok；定稿构建 ok：295 个动作、前 293 个与 r2-v28 逐字节相同（latestOverrides 旧键不变）、6 成片 + 30 语音 + 4 目录 = 40 个上传对象、
   语音沿用 24 / 重合成 6、plan.json 没有 pack/channels/ 键、没写 channels/ 目录、pointer-preview 只换 5 个键；
   变体剂量 / 节奏执行 / 肌群…与原动作相同；英文不再有 "toward your feet"；新 drill apps [] tags thomas + flare2:fingers-out-r1；讲解句 608 = 603 + 5；
3. 本地核对 36/36；
4. 反例必须被拦下：缺一个成片；语音清单文字与文字稿不同；文字相同的句子没沿用原字节（换成别的音频）；母帧配方 SHA 不符；母帧没有裆部补丁；
   工作区有未提交改动；导出文件被改一个字节 → 本地核对失败；目录里 r2-v28 的旧动作（首个、h-tabletop、末个 t-reverse-plank-hold）被改 → 本地核对失败；
5. snapshot 的 stable 判定：r2-v25 原字节通过、按 dev 同款切到 r2-v26 通过、指向别的包或别的 sha 不通过；
6. verify 的网络重试（本机 127.0.0.1 假服务器）：IncompleteRead、连接被重置、503 → 退避后读到完整正文；404 立即返回；一直截断 → 最终失败。
最后一行打印 JSON {"passed": n, "total": n, "failed": [...]}；全部通过退出码 0。
"""
import argparse, glob, http.server, importlib, json, os, py_compile, shutil, socket, subprocess, sys, tempfile, threading

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
PY = sys.executable
N_OLD, N_NEW = 293, 2
NEW = ["h-tabletop-fingers-out", "t-reverse-plank-hold-fingers-out"]
BASE_OF = {"h-tabletop-fingers-out": "h-tabletop", "t-reverse-plank-hold-fingers-out": "t-reverse-plank-hold"}
DOSE = {"h-tabletop-fingers-out": {"mode": "reps", "sets": 3, "reps": 10, "restSeconds": 30},
        "t-reverse-plank-hold-fingers-out": {"mode": "time", "sets": 1, "seconds": 30, "restSeconds": 15}}


def run(*a, env=None):
    p = subprocess.run([PY, *a], cwd=ROOT, capture_output=True, text=True, env=env)
    last = (p.stdout.strip().splitlines() or [""])[-1]
    try: j = json.loads(last)
    except Exception: j = {"raw": last, "stderr": p.stderr[-800:]}
    return p.returncode, j


def import_tests(check):
    """每个脚本语法编译 + import（不跑 main）；produce.mjs node --check。"""
    sys.path.insert(0, HERE)
    for f in sorted(glob.glob(os.path.join(HERE, "*.py"))):
        name = os.path.basename(f)[:-3]
        try:
            py_compile.compile(f, doraise=True, cfile=os.path.join(tempfile.gettempdir(), name + ".pyc-check"))
            ok, info = True, None
        except py_compile.PyCompileError as e: ok, info = False, str(e)[:300]
        check(f"syntax {name}.py", ok, info)
        if name == "test_publish": continue
        try: importlib.import_module(name); ok, info = True, None
        except BaseException as e: ok, info = False, f"{type(e).__name__}: {e}"[:300]
        check(f"import {name}", ok, info)
    p = subprocess.run(["node", "--check", os.path.join(ROOT, "tools/fingers-out-r1/produce.mjs")], capture_output=True, text=True)
    check("node --check produce.mjs", p.returncode == 0, p.stderr[-300:])


def fetch_tests(check):
    for k in ("http_proxy", "https_proxy", "HTTP_PROXY", "HTTPS_PROXY", "all_proxy", "ALL_PROXY"): os.environ.pop(k, None)
    os.environ["no_proxy"] = os.environ["NO_PROXY"] = "127.0.0.1,localhost"
    sys.path.insert(0, HERE)
    import verify_r2_v29 as V
    V.BACKOFF = (0.01,) * 6
    body = b"x" * 1000
    hits = {}

    class H(http.server.BaseHTTPRequestHandler):
        def log_message(self, *a): pass

        def do_GET(self):
            n = hits[self.path] = hits.get(self.path, 0) + 1
            if self.path == "/incomplete" and n == 1 or self.path == "/always-incomplete":
                self.send_response(200); self.send_header("Content-Length", str(len(body))); self.end_headers()
                self.wfile.write(body[:400]); self.wfile.flush(); self.connection.shutdown(socket.SHUT_RDWR); return
            if self.path == "/reset" and n == 1:
                self.connection.setsockopt(socket.SOL_SOCKET, socket.SO_LINGER, b"\x01\x00\x00\x00\x00\x00\x00\x00")
                self.connection.close(); return
            if self.path == "/503" and n <= 2:
                self.send_response(503); self.send_header("Content-Length", "0"); self.end_headers(); return
            if self.path == "/404":
                self.send_response(404); self.send_header("Content-Length", "0"); self.end_headers(); return
            self.send_response(200); self.send_header("Content-Length", str(len(body))); self.end_headers(); self.wfile.write(body)

    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), H)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    u = f"http://127.0.0.1:{srv.server_address[1]}"
    try:
        st, b, err = V.fetch(u + "/incomplete")
        check("fetch retries GET IncompleteRead then reads full body", st == 200 and b == body and hits["/incomplete"] == 2, [st, err, hits])
        st, b, err = V.fetch(u + "/reset")
        check("fetch retries connection reset", st == 200 and b == body and hits["/reset"] == 2, [st, err, hits])
        st, b, err = V.fetch(u + "/503")
        check("fetch retries 5xx", st == 200 and b == body and hits["/503"] == 3, [st, err, hits])
        st, b, err = V.fetch(u + "/404")
        check("fetch 404 returns at once (no retry)", st == 404 and b is None and hits["/404"] == 1, [st, err, hits])
        st, b, err = V.fetch(u + "/always-incomplete")
        check("fetch gives up after 7 truncated reads (not a pass)", st is None and b is None and hits["/always-incomplete"] == 7, [st, err, hits])
    finally:
        srv.shutdown()


def stable_tests(check):
    sys.path.insert(0, HERE)
    import verify_r2_v29 as V
    import gitbytes
    bd = os.path.join(HERE, "base-r2-v28")
    dev = gitbytes.blob(os.path.join(bd, "dev-pointer.json")).decode("utf-8")
    st = gitbytes.blob(os.path.join(bd, "stable-pointer.json")).decode("utf-8")
    check("stable r2-v25 original bytes ok", V.stable_ok(st, dev)[0])
    sw = json.loads(dev); sw["published_at"] = "Thu 2026-11-26 9:00 PM CST (UTC+08:00)"
    check("stable switched to r2-v26 like dev ok", V.stable_ok(json.dumps(sw, indent=2) + "\n", dev)[0])
    bad = dict(sw); bad["catalog_sha256"] = "0" * 64
    check("stable r2-v26 with other sha refused", not V.stable_ok(json.dumps(bad), dev)[0])
    for pk in ("r2-v28", "r2-v29"):
        bad2 = dict(sw); bad2["pack"] = pk
        check(f"stable {pk} refused", not V.stable_ok(json.dumps(bad2), dev)[0])


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--keep"); ap.add_argument("--reuse-cache"); a = ap.parse_args()
    d = a.keep or tempfile.mkdtemp(prefix="fingers-pub-")
    if a.keep and os.path.exists(d): shutil.rmtree(d)
    commit = subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=ROOT, text=True).strip()
    B, V, VO = os.path.join(HERE, "build_r2_v29.py"), os.path.join(HERE, "verify_r2_v29.py"), os.path.join(HERE, "voice_fingers_out.py")
    res, failed = [], []

    def check(name, ok, info=None):
        res.append(name)
        if not ok: failed.append({"test": name, "info": info})

    import_tests(check)
    rc, j = run(VO, "--check-only")
    check("voice --check-only: 30 clips = reuse 24 + synth 6", rc == 0 and j.get("clips") == 30 and j.get("reuse") == 24 and j.get("synth") == 6
          and j.get("synthList") == {"h-tabletop-fingers-out": ["en/name", "zh/name"],
                                     "t-reverse-plank-hold-fingers-out": ["en/g.set.2", "en/name", "zh/g.set.2", "zh/name"]}, j)
    fx = [os.path.join(HERE, "make_fixture.py"), "--root", d, "--fake-voice"] + (["--reuse-cache", a.reuse_cache] if a.reuse_cache else [])
    rc, j = run(*fx)
    check("fixture (24 reused clips read from public CDN, verified)", rc == 0, j)
    rc, j = run(B, "--out", f"{d}/draft", "--source-commit", commit, "--draft")
    check("draft build ok", rc == 0 and j.get("ok") and j.get("actions") == N_OLD + N_NEW and j.get("untouched") == N_OLD, j)
    args = ["--source-commit", commit, "--render-root", f"{d}/render", "--media-root", f"{d}/media", "--voice-root", f"{d}/voice"]
    rc, j = run(B, "--out", f"{d}/pack", *args)
    check("final build ok (40 = 6 + 30 + 4; voice reused 24 / resynth 6)", rc == 0 and j.get("ok") and j.get("uploadFiles") == 40
          and j.get("mediaFiles") == 6 and j.get("voiceFiles") == 30 and j.get("new") == 2 and j.get("untouched") == N_OLD
          and j.get("voiceReused") == 24 and j.get("voiceResynth") == 6, j)
    if rc == 0:
        cat = json.load(open(f"{d}/pack/catalog.json", encoding="utf-8"))
        base = json.load(open(os.path.join(HERE, "base-r2-v28", "catalog.json"), encoding="utf-8"))
        bid = {x["id"]: x for x in base["actions"]}
        check("295 actions, 293 identical", len(cat["actions"]) == N_OLD + N_NEW and all(x == y for x, y in zip(cat["actions"], base["actions"])))
        check("latestOverrides old keys unchanged, 2 new", all(cat["latestOverrides"].get(k) == v for k, v in base["latestOverrides"].items())
              and len(cat["latestOverrides"]) == len(base["latestOverrides"]) + N_NEW)
        check("voiceCommon unchanged", cat["voiceCommon"] == base["voiceCommon"])
        plan = json.load(open(f"{d}/pack/plan.json", encoding="utf-8"))
        check("no channel pointer in plan", not any(e["objectKey"].startswith("pack/channels/") for e in plan))
        check("no channels dir written", not os.path.exists(f"{d}/pack/channels"))
        check("all new object keys are r2-v29 keys of the 2 new ids", all(e["objectKey"].startswith(("pack/r2-v1/media/", "pack/r2-v1/voice/"))
              and f"/{e['id']}/r2-v29/" in e["objectKey"] and e["id"] in NEW for e in plan if e["kind"] != "catalog"))
        check("catalog keys only pack/r2-v29", sorted(e["objectKey"] for e in plan if e["kind"] == "catalog") ==
              sorted(f"pack/r2-v29/{n}" for n in ("catalog.json", "catalog/catalog.json", "report.json", "media-receipts.json")))
        ptr = json.load(open(f"{d}/pack/pointer-preview.json", encoding="utf-8"))
        dev0 = json.load(open(os.path.join(HERE, "base-r2-v28", "dev-pointer.json"), encoding="utf-8"))
        sw = ("pack", "catalog", "catalog_sha256", "catalog_bytes", "published_at")
        check("pointer-preview = dev pointer with 5 keys swapped", {k: v for k, v in ptr.items() if k not in sw}
              == {k: v for k, v in dev0.items() if k not in sw} and ptr["pack"] == "r2-v29")
        nw = {x["id"]: x for x in cat["actions"][N_OLD:]}
        check("new ids in order", list(nw) == NEW, list(nw))
        check("defaultDose = original", all(nw[i]["defaultDose"] == v == bid[BASE_OF[i]]["defaultDose"] for i, v in DOSE.items()))
        check("rhythm.execution = original", all(nw[i]["rhythm"]["execution"] == bid[BASE_OF[i]]["rhythm"]["execution"] for i in NEW),
              {i: nw[i]["rhythm"]["execution"] for i in NEW})
        check("names carry (手指朝外)", [nw[i]["nameZh"] for i in NEW] == ["桌面式后撑抬髋（手指朝外）", "直腿后撑静态（手指朝外）"])
        shown = [{k: ({kk: vv for kk, vv in v.items() if kk not in ("sources", "fingersOutR1")} if k == "poseHubText" else v) for k, v in x.items()}
                 for x in nw.values()]   # 只有 poseHubText.sources / fingersOutR1（改句记录的 from）里留着旧句，属出处记录
        blob = json.dumps(shown, ensure_ascii=False)
        check("no 'toward your feet' / 手指朝脚 / 手指朝着脚 in new actions (except edit-log provenance)", "toward your feet" not in blob and "手指朝脚" not in blob and "手指朝着脚" not in blob)
        g2 = next(x for x in nw["t-reverse-plank-hold-fingers-out"]["voiceGuide"]["set"] if x.get("clipId") == "g.set.2")
        check("t g.set.2 zh/en", g2["zh"] == "手肘伸直，手指朝两侧外" and g2["en"] == "Elbows straight, fingers out to the sides", g2)
        vf = {(f["language"], f["clipId"]): f for f in nw["t-reverse-plank-hold-fingers-out"]["voice"]["files"]}
        check("t g.set.2 voice text matches", vf[("zh", "g.set.2")]["text"] == g2["zh"] and vf[("en", "g.set.2")]["text"] == g2["en"])
        check("h caution zh/en", nw["h-tabletop-fingers-out"]["cautions"][0] == "手指朝两侧外撑地，掌根在肩下"
              and nw["h-tabletop-fingers-out"]["cautionsEn"][0] == "Fingers pointing out to the sides, heels of your hands under your shoulders.")
        check("new actions unreviewed", all(x["reviewed"] is False and x["releaseEligible"] is False for x in nw.values()))
        n_guide = sum(1 for x in cat["actions"] for s2 in ("set", "reminders", "steps")
                      for y in (x.get("voiceGuide") or {}).get(s2) or [] if isinstance(y, dict) and "clipId" in y)
        check("guide sentences 608 (603 + 5 new)", n_guide == 608, n_guide)
        sem = json.load(open(f"{d}/pack/catalog/catalog.json", encoding="utf-8"))
        nd = [x for x in sem["drills"] if x["id"] in nw]
        check("new drills apps [] tags thomas + flare2:fingers-out-r1", len(nd) == N_NEW and all(x["apps"] == [] and x["tags"] == ["thomas", "flare2:fingers-out-r1"] for x in nd))
        rc, j = run(V, "local", f"{d}/pack/catalog.json", "--media-root", f"{d}/media", "--voice-root", f"{d}/voice")
        check("verify local 36/36", rc == 0 and j.get("checked") == 36 and j.get("okCount") == 36, j)
        rc, j = run(V, "--dry-run", f"{d}/draft/catalog.draft.json")
        check("verify dry-run on draft ok", rc == 0, j)
        mp = f"{d}/media/media/h-tabletop-fingers-out/r2-v29/h-tabletop-fingers-out.cover.alpha.webp"
        orig = open(mp, "rb").read(); open(mp, "wb").write(orig[:-1] + bytes([orig[-1] ^ 1]))
        rc, j = run(V, "local", f"{d}/pack/catalog.json", "--media-root", f"{d}/media", "--voice-root", f"{d}/voice")
        check("verify local catches changed byte", rc != 0 and j.get("failed") == 1, j)
        open(mp, "wb").write(orig)
        for k, field in ((0, "nameZh"), (139, "nameZh"), (292, "voiceGuide")):
            bad = json.loads(json.dumps(cat))
            if field == "nameZh": bad["actions"][k]["nameZh"] += "x"
            else: bad["actions"][k]["voiceGuide"]["status"] = "x"
            json.dump(bad, open(f"{d}/pack/catalog.bad{k}.json", "w", encoding="utf-8"), ensure_ascii=False)
            rc, j = run(V, "local", f"{d}/pack/catalog.bad{k}.json", "--media-root", f"{d}/media", "--voice-root", f"{d}/voice")
            check(f"verify catches changed {base['actions'][k]['id']}.{field}", rc != 0 and any(base["actions"][k]["id"] in p for p in j.get("problems", [])), j)
    # 反例：缺一个成片
    vp = f"{d}/media/media/t-reverse-plank-hold-fingers-out/r2-v29/t-reverse-plank-hold-fingers-out.rgb-alpha.mp4"; os.rename(vp, vp + ".x")
    rc, j = run(B, "--out", f"{d}/neg1", *args)
    check("build refuses missing media", rc == 1 and j.get("problemCount", 0) >= 1, j)
    os.rename(vp + ".x", vp)
    # 反例：语音文字与文字稿不同
    gp = f"{d}/voice/packages/h-tabletop-fingers-out/voice-manifest.json"; g0 = open(gp, encoding="utf-8").read()
    g = json.loads(g0); g["lines"]["zh"]["name"]["text"] = "桌面式后撑抬髋"; json.dump(g, open(gp, "w", encoding="utf-8"), ensure_ascii=False)
    rc, j = run(B, "--out", f"{d}/neg2", *args)
    check("build refuses voice text mismatch", rc == 1, j)
    open(gp, "w", encoding="utf-8").write(g0)
    # 反例：文字相同的句子没沿用原字节（换成重合成的音频，清单 SHA 同步改）
    vpath = f"{d}/voice/packages/t-reverse-plank-hold-fingers-out/voice/zh/g.set.1.m4a"; v0 = open(vpath, "rb").read()
    gp2 = f"{d}/voice/packages/t-reverse-plank-hold-fingers-out/voice-guide-manifest.json"; m0 = open(gp2, encoding="utf-8").read()
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", "sine=f=555:d=0.3", "-c:a", "aac", "-b:a", "64k", vpath], check=True)
    import hashlib
    m = json.loads(m0); m["lines"]["zh"]["g.set.1"]["ref"]["sha256"] = hashlib.sha256(open(vpath, "rb").read()).hexdigest()
    json.dump(m, open(gp2, "w", encoding="utf-8"), ensure_ascii=False)
    rc, j = run(B, "--out", f"{d}/neg2b", *args)
    check("build refuses same-text clip that is not the original bytes", rc == 1, j)
    open(vpath, "wb").write(v0); open(gp2, "w", encoding="utf-8").write(m0)
    # 反例：母帧配方 SHA 不符 / 没有裆部补丁
    for aid, mut, label in (("h-tabletop-fingers-out", lambda l: l["recipe"].update(sha256="0" * 64), "foreign masters"),
                            ("t-reverse-plank-hold-fingers-out", lambda l: l["v5"].update(crotchFix={"version": False, "by": "off"}), "masters without crotchfix")):
        lp = f"{d}/render/masters/{aid}/layer-manifest.json"; l0 = open(lp, encoding="utf-8").read()
        l = json.loads(l0); mut(l); json.dump(l, open(lp, "w", encoding="utf-8"))
        rc, j = run(B, "--out", f"{d}/neg3", *args)
        check(f"build refuses {label} ({aid})", rc == 1, j)
        open(lp, "w", encoding="utf-8").write(l0)
    # 反例：工作区有未提交改动（文字稿）
    tpth = os.path.join(ROOT, "catalog/production/fingers-out-r1/text/t-reverse-plank-hold-fingers-out.json"); tb0 = open(tpth, "rb").read()
    try:
        assert "肩膀往下".encode() in tb0
        open(tpth, "wb").write(tb0.replace("肩膀往下".encode(), "肩膀往后".encode(), 1))
        rc, j = run(B, "--out", f"{d}/neg4", *args)
        check("build refuses uncommitted text change", rc != 0, j)
    finally:
        open(tpth, "wb").write(tb0)
    stable_tests(check)
    fetch_tests(check)
    if not a.keep: shutil.rmtree(d, ignore_errors=True)
    print(json.dumps({"passed": len(res) - len(failed), "total": len(res), "failed": failed}, ensure_ascii=False))
    sys.exit(1 if failed else 0)


if __name__ == "__main__": main()
