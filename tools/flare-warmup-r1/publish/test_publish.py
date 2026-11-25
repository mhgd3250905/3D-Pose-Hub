#!/usr/bin/env python3
"""build_r2_v26.py / verify_warmup_media.py 的沙箱自测（小样数据，不联网，不上传）。照抄 tools/flare2-moves-r3/publish/test_publish.py（r2-v22）。

    python3 tools/flare-warmup-r1/publish/test_publish.py [--keep <dir>]

用 make_fixture.py --fake-voice 生成 6 个动作（5 个热身新动作 + s-9090）的小样母帧清单/成片/5 个新动作的语音，然后：
  1. 草稿构建 ok；
  2. 定稿构建 ok：290 个动作、前 285 个里除 s-9090 外与 r2-v25 逐字节相同、s-9090 只改换片字段（文字/语音/剂量/状态不变，sourceRevision s-9090-wu1、
     latestOverrides 跟着改）、18 成片 + 70 语音 + 4 目录 = 92 个上传对象、plan.json 没有 pack/channels/ 键、没写 channels/ 目录、pointer-preview 只换 5 个键；
     新动作剂量 = 开哥口述；单侧 t-9090-back-knee-lift startingSide left；新 drill apps [] tags thomas + flare2:warmup-r1；讲解句 586 = 576 + 10；
  3. 本地核对 88/88；
  4. 反例必须被拦下：缺一个成片 → 构建拒绝；语音清单文字与文字稿不同 → 构建拒绝；
     母帧配方 SHA 不符 → 构建拒绝；母帧没有裆部补丁 → 构建拒绝；工作区有未提交改动 → 构建拒绝；导出文件被改一个字节 → 本地核对失败；
     目录里未改的旧动作 / s-9090 的语音被改 → 本地核对失败；
  5. verify 的网络重试（本机 127.0.0.1 假服务器，不碰线上）：GET 正文 IncompleteRead、连接被重置、503 → 退避后读到完整正文；
     404 立即返回不重试；一直截断 → 最终失败（不当作通过）。
最后一行打印 JSON {"passed": n, "failed": [...]}；全部通过退出码 0。
"""
import argparse, http.server, json, os, shutil, socket, subprocess, sys, tempfile, threading

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
PY = sys.executable
N_OLD, N_NEW = 285, 5
REPLACE = "s-9090"
DOSE = {"t-quadruped-wrist-shift": {"mode": "reps", "sets": 2, "reps": 15, "restSeconds": 20},
        "t-quadruped-wrist-circle": {"mode": "reps", "sets": 1, "reps": 10, "restSeconds": 20},
        "t-quadruped-backhand-press": {"mode": "reps", "sets": 1, "reps": 10, "restSeconds": 20},
        "t-9090-back-knee-lift": {"mode": "reps", "sets": 1, "reps": 8, "restSeconds": 10},
        "t-9090-hip-switch-planted": {"mode": "reps", "sets": 1, "reps": 10, "restSeconds": 15}}


def run(*a):
    p = subprocess.run([PY, *a], cwd=ROOT, capture_output=True, text=True)
    last = (p.stdout.strip().splitlines() or [""])[-1]
    try: j = json.loads(last)
    except Exception: j = {"raw": last, "stderr": p.stderr[-500:]}
    return p.returncode, j


def fetch_tests(check):
    """verify_warmup_media.fetch 的重试规则（只连本机假服务器）。"""
    for k in ("http_proxy", "https_proxy", "HTTP_PROXY", "HTTPS_PROXY", "all_proxy", "ALL_PROXY"): os.environ.pop(k, None)
    os.environ["no_proxy"] = os.environ["NO_PROXY"] = "127.0.0.1,localhost"
    sys.path.insert(0, HERE)
    import verify_warmup_media as V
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


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--keep"); a = ap.parse_args()
    d = a.keep or tempfile.mkdtemp(prefix="warmup-pub-")
    if a.keep and os.path.exists(d): shutil.rmtree(d)
    commit = subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=ROOT, text=True).strip()
    B, V = os.path.join(HERE, "build_r2_v26.py"), os.path.join(HERE, "verify_warmup_media.py")
    res, failed = [], []

    def check(name, ok, info=None):
        res.append(name)
        if not ok: failed.append({"test": name, "info": info})

    rc, j = run(os.path.join(HERE, "make_fixture.py"), "--root", d, "--fake-voice")
    check("fixture", rc == 0, j)
    rc, j = run(B, "--out", f"{d}/draft", "--source-commit", commit, "--draft")
    check("draft build ok", rc == 0 and j.get("ok") and j.get("actions") == N_OLD + N_NEW and j.get("untouched") == N_OLD - 1, j)
    args = ["--source-commit", commit, "--render-root", f"{d}/render", "--media-root", f"{d}/media", "--voice-root", f"{d}/voice"]
    rc, j = run(B, "--out", f"{d}/pack", *args)
    check("final build ok (92 = 18 + 70 + 4)", rc == 0 and j.get("ok") and j.get("uploadFiles") == 92
          and j.get("mediaFiles") == 18 and j.get("voiceFiles") == 70 and j.get("replaced") == 1 and j.get("new") == 5, j)
    if rc == 0:
        cat = json.load(open(f"{d}/pack/catalog.json", encoding="utf-8"))
        base = json.load(open(os.path.join(HERE, "base-r2-v25", "catalog.json"), encoding="utf-8"))
        ids = [x["id"] for x in base["actions"]]; k9 = ids.index(REPLACE)
        check("290 actions, 284 identical", len(cat["actions"]) == N_OLD + N_NEW and
              all(x == y for n, (x, y) in enumerate(zip(cat["actions"], base["actions"])) if n != k9))
        s9, s0 = cat["actions"][k9], base["actions"][k9]
        same = ("voice", "voiceGuide", "nameZh", "cues", "cuesEn", "defaultDose", "doseRange", "training", "poseHubText", "phases",
                "reviewed", "releaseEligible", "state", "status", "reviewStatus")
        check("s-9090 text/voice/dose/flags unchanged", all(s9.get(k) == s0.get(k) for k in same))
        check("s-9090 recipe + sourceRevision + latestOverrides", s9["recipe"]["path"] == "catalog/production/flare-warmup-r1/recipes/s-9090.json"
              and s9["sourceRevision"] == "s-9090-wu1" and cat["latestOverrides"][REPLACE] == "s-9090-wu1"
              and s9["source"]["spec"]["path"] == "drill-anim/specs/s-9090-wu1.js", [s9["recipe"], s9["sourceRevision"]])
        check("s-9090 media keys r2-v26", all(f["path"].startswith("media/s-9090/r2-v26/") for f in s9["files"].values()))
        check("s-9090 evidence recipe swapped", any(e.get("path") == s9["recipe"]["path"] for e in s9["trainingSemantics"]["evidence"])
              and not any(e.get("path") == s0["recipe"]["path"] for e in s9["trainingSemantics"]["evidence"]))
        plan = json.load(open(f"{d}/pack/plan.json", encoding="utf-8"))
        check("no channel pointer in plan", not any(e["objectKey"].startswith("pack/channels/") for e in plan))
        check("no channels dir written", not os.path.exists(f"{d}/pack/channels"))
        check("all new object keys are r2-v26 keys", all(e["objectKey"].startswith(("pack/r2-v1/media/", "pack/r2-v1/voice/")) and "/r2-v26/" in e["objectKey"]
                                                          for e in plan if e["kind"] != "catalog"))
        check("catalog keys only pack/r2-v26", sorted(e["objectKey"] for e in plan if e["kind"] == "catalog") ==
              sorted(f"pack/r2-v26/{n}" for n in ("catalog.json", "catalog/catalog.json", "report.json", "media-receipts.json")))
        ptr = json.load(open(f"{d}/pack/pointer-preview.json", encoding="utf-8"))
        dev0 = json.load(open(os.path.join(HERE, "base-r2-v25", "dev-pointer.json"), encoding="utf-8"))
        check("pointer-preview = dev pointer with 5 keys swapped", {k: v for k, v in ptr.items() if k not in ("pack", "catalog", "catalog_sha256", "catalog_bytes", "published_at")}
              == {k: v for k, v in dev0.items() if k not in ("pack", "catalog", "catalog_sha256", "catalog_bytes", "published_at")} and ptr["pack"] == "r2-v26")
        nw = {x["id"]: x for x in cat["actions"][N_OLD:]}
        check("new ids in order", list(nw) == list(DOSE), list(nw))
        check("defaultDose = 开哥口述", all(nw[i]["defaultDose"] == v for i, v in DOSE.items()), {i: nw[i]["defaultDose"] for i in nw})
        kl = nw["t-9090-back-knee-lift"]
        check("t-9090-back-knee-lift startingSide left, each side", kl.get("startingSide") == "left"
              and kl["rhythm"]["execution"].get("perSide") == "each-side-separately", kl["rhythm"]["execution"])
        hs = nw["t-9090-hip-switch-planted"]
        check("t-9090-hip-switch-planted alternate left+right", hs["rhythm"]["execution"].get("repUnit") == "left+right", hs["rhythm"]["execution"])
        n_guide = sum(1 for x in cat["actions"] for s2 in ("set", "reminders", "steps")
                      for y in (x.get("voiceGuide") or {}).get(s2) or [] if isinstance(y, dict) and "clipId" in y)
        check("guide sentences 586 (576 + 10 new)", n_guide == 586, n_guide)
        sem = json.load(open(f"{d}/pack/catalog/catalog.json", encoding="utf-8"))
        nd = [x for x in sem["drills"] if x["id"] in nw]
        check("new drills apps [] tags thomas + flare2:warmup-r1", len(nd) == N_NEW and all(x["apps"] == [] and x["tags"] == ["thomas", "flare2:warmup-r1"] for x in nd))
        rc, j = run(V, "local", f"{d}/pack/catalog.json", "--media-root", f"{d}/media", "--voice-root", f"{d}/voice")
        check("verify local 88/88", rc == 0 and j.get("checked") == 88 and j.get("okCount") == 88, j)
        mp = f"{d}/media/media/t-quadruped-wrist-circle/r2-v26/t-quadruped-wrist-circle.cover.alpha.webp"
        orig = open(mp, "rb").read(); open(mp, "wb").write(orig[:-1] + bytes([orig[-1] ^ 1]))
        rc, j = run(V, "local", f"{d}/pack/catalog.json", "--media-root", f"{d}/media", "--voice-root", f"{d}/voice")
        check("verify local catches changed byte", rc != 0 and j.get("failed") == 1, j)
        open(mp, "wb").write(orig)
        for k, field in ((0, "nameZh"), (284, "nameZh"), (k9, "voiceGuide")):
            bad = json.loads(json.dumps(cat))
            if field == "nameZh": bad["actions"][k]["nameZh"] += "x"
            else: bad["actions"][k]["voiceGuide"]["status"] = "x"
            json.dump(bad, open(f"{d}/pack/catalog.bad{k}.json", "w", encoding="utf-8"), ensure_ascii=False)
            rc, j = run(V, "local", f"{d}/pack/catalog.bad{k}.json", "--media-root", f"{d}/media", "--voice-root", f"{d}/voice")
            check(f"verify catches changed {base['actions'][k]['id']}.{field}", rc != 0 and any(base["actions"][k]["id"] in p for p in j.get("problems", [])), j)
    # 反例：缺一个成片
    vp = f"{d}/media/media/t-9090-back-knee-lift/r2-v26/t-9090-back-knee-lift.rgb-alpha.mp4"; os.rename(vp, vp + ".x")
    rc, j = run(B, "--out", f"{d}/neg1", *args)
    check("build refuses missing media", rc == 1 and j.get("problemCount", 0) >= 1, j)
    os.rename(vp + ".x", vp)
    # 反例：语音文字与文字稿不同
    gp = f"{d}/voice/packages/t-quadruped-backhand-press/voice-manifest.json"; g0 = open(gp, encoding="utf-8").read()
    g = json.loads(g0); g["lines"]["zh"]["name"]["text"] = "拉伸"; json.dump(g, open(gp, "w", encoding="utf-8"), ensure_ascii=False)
    rc, j = run(B, "--out", f"{d}/neg2", *args)
    check("build refuses voice text mismatch", rc == 1, j)
    open(gp, "w", encoding="utf-8").write(g0)
    # 反例：母帧配方 SHA 不符 / 没有裆部补丁（s-9090 与新动作各一个）
    for aid, mut, label in (("t-quadruped-wrist-shift", lambda l: l["recipe"].update(sha256="0" * 64), "foreign masters"),
                            ("s-9090", lambda l: l["v5"].update(crotchFix={"version": False, "by": "off"}), "masters without crotchfix")):
        lp = f"{d}/render/masters/{aid}/layer-manifest.json"; l0 = open(lp, encoding="utf-8").read()
        l = json.loads(l0); mut(l); json.dump(l, open(lp, "w", encoding="utf-8"))
        rc, j = run(B, "--out", f"{d}/neg3", *args)
        check(f"build refuses {label} ({aid})", rc == 1, j)
        open(lp, "w", encoding="utf-8").write(l0)
    # 反例：工作区有未提交改动（文字稿）→ 按 HEAD blob 取数的 build 拒绝
    tpth = os.path.join(ROOT, "catalog/production/flare-warmup-r1/text/t-9090-back-knee-lift.json"); tb0 = open(tpth, "rb").read()
    try:
        open(tpth, "wb").write(tb0.replace("后脚贴地".encode(), "后脚贴住".encode(), 1))
        rc, j = run(B, "--out", f"{d}/neg4", *args)
        check("build refuses uncommitted text change", rc != 0, j)
    finally:
        open(tpth, "wb").write(tb0)
    fetch_tests(check)
    if not a.keep: shutil.rmtree(d, ignore_errors=True)
    print(json.dumps({"passed": len(res) - len(failed), "total": len(res), "failed": failed}, ensure_ascii=False))
    sys.exit(1 if failed else 0)


if __name__ == "__main__": main()
