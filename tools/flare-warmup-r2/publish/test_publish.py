#!/usr/bin/env python3
"""build_r2_v27.py / verify_warmup_media.py 的沙箱自测（小样数据，不联网，不上传）。照抄 tools/flare-warmup-r1/publish/test_publish.py（r2-v26），去掉换片部分。

    python3 tools/flare-warmup-r2/publish/test_publish.py [--keep <dir>]

用 make_fixture.py --fake-voice 生成 3 个热身 r2 新动作的小样母帧清单/成片/语音，然后：
  1. 草稿构建 ok；
  2. 定稿构建 ok：293 个动作、前 290 个与 r2-v26 逐字节相同（latestOverrides 旧键不变）、9 成片 + 64 语音 + 4 目录 = 77 个上传对象、
     plan.json 没有 pack/channels/ 键、没写 channels/ 目录、pointer-preview 只换 5 个键；
     新动作剂量 = 开哥定稿；单侧 t-quadruped-straight-leg-raise startingSide right、每侧分开；两个保持动作 kind hold；
     新 drill apps [] tags thomas + flare2:warmup-r2；讲解句 603 = 586 + 17；
  3. 本地核对 73/73；
  4. 反例必须被拦下：缺一个成片 → 构建拒绝；语音清单文字与文字稿不同 → 构建拒绝；
     母帧配方 SHA 不符 → 构建拒绝；母帧没有裆部补丁 → 构建拒绝；工作区有未提交改动 → 构建拒绝；导出文件被改一个字节 → 本地核对失败；
     目录里 r2-v26 的旧动作（首个、末个、r2-v26 新加的 voiceGuide）被改 → 本地核对失败；
  5. snapshot 的 stable 判定：r2-v25 原字节通过、按 dev 同款切到 r2-v26 通过、指向别的包或别的 sha 不通过；
  6. verify 的网络重试（本机 127.0.0.1 假服务器，不碰线上）：GET 正文 IncompleteRead、连接被重置、503 → 退避后读到完整正文；
     404 立即返回不重试；一直截断 → 最终失败（不当作通过）。
最后一行打印 JSON {"passed": n, "failed": [...]}；全部通过退出码 0。
"""
import argparse, http.server, json, os, shutil, socket, subprocess, sys, tempfile, threading

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
PY = sys.executable
N_OLD, N_NEW = 290, 3
DOSE = {"t-quadruped-straight-leg-raise": {"mode": "reps", "sets": 1, "reps": 10, "restSeconds": 10},
        "t-standing-straddle-hands-floor": {"mode": "time", "sets": 1, "seconds": 120, "restSeconds": 15},
        "t-reverse-plank-hold": {"mode": "time", "sets": 1, "seconds": 30, "restSeconds": 15}}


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


def stable_tests(check):
    """snapshot 的 stable 判定（不联网）。"""
    sys.path.insert(0, HERE)
    import verify_warmup_media as V
    import gitbytes
    bd = os.path.join(HERE, "base-r2-v26")
    dev = gitbytes.blob(os.path.join(bd, "dev-pointer.json")).decode("utf-8")
    st = gitbytes.blob(os.path.join(bd, "stable-pointer.json")).decode("utf-8")
    check("stable r2-v25 original bytes ok", V.stable_ok(st, dev)[0])
    sw = json.loads(dev); sw["published_at"] = "Thu 2026-11-26 9:00 PM CST (UTC+08:00)"
    check("stable switched to r2-v26 like dev ok", V.stable_ok(json.dumps(sw, indent=2) + "\n", dev)[0])
    bad = dict(sw); bad["catalog_sha256"] = "0" * 64
    check("stable r2-v26 with other sha refused", not V.stable_ok(json.dumps(bad), dev)[0])
    bad2 = dict(sw); bad2["pack"] = "r2-v27"
    check("stable r2-v27 refused", not V.stable_ok(json.dumps(bad2), dev)[0])


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--keep"); a = ap.parse_args()
    d = a.keep or tempfile.mkdtemp(prefix="warmup-pub-")
    if a.keep and os.path.exists(d): shutil.rmtree(d)
    commit = subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=ROOT, text=True).strip()
    B, V = os.path.join(HERE, "build_r2_v27.py"), os.path.join(HERE, "verify_warmup_media.py")
    res, failed = [], []

    def check(name, ok, info=None):
        res.append(name)
        if not ok: failed.append({"test": name, "info": info})

    rc, j = run(os.path.join(HERE, "make_fixture.py"), "--root", d, "--fake-voice")
    check("fixture", rc == 0, j)
    rc, j = run(B, "--out", f"{d}/draft", "--source-commit", commit, "--draft")
    check("draft build ok", rc == 0 and j.get("ok") and j.get("actions") == N_OLD + N_NEW and j.get("untouched") == N_OLD, j)
    args = ["--source-commit", commit, "--render-root", f"{d}/render", "--media-root", f"{d}/media", "--voice-root", f"{d}/voice"]
    rc, j = run(B, "--out", f"{d}/pack", *args)
    check("final build ok (77 = 9 + 64 + 4)", rc == 0 and j.get("ok") and j.get("uploadFiles") == 77
          and j.get("mediaFiles") == 9 and j.get("voiceFiles") == 64 and j.get("new") == 3 and j.get("untouched") == N_OLD, j)
    if rc == 0:
        cat = json.load(open(f"{d}/pack/catalog.json", encoding="utf-8"))
        base = json.load(open(os.path.join(HERE, "base-r2-v26", "catalog.json"), encoding="utf-8"))
        check("293 actions, 290 identical", len(cat["actions"]) == N_OLD + N_NEW and
              all(x == y for x, y in zip(cat["actions"], base["actions"])))
        check("latestOverrides old keys unchanged, 3 new", all(cat["latestOverrides"].get(k) == v for k, v in base["latestOverrides"].items())
              and len(cat["latestOverrides"]) == len(base["latestOverrides"]) + N_NEW)
        check("voiceCommon unchanged", cat["voiceCommon"] == base["voiceCommon"])
        plan = json.load(open(f"{d}/pack/plan.json", encoding="utf-8"))
        check("no channel pointer in plan", not any(e["objectKey"].startswith("pack/channels/") for e in plan))
        check("no channels dir written", not os.path.exists(f"{d}/pack/channels"))
        check("all new object keys are r2-v27 keys", all(e["objectKey"].startswith(("pack/r2-v1/media/", "pack/r2-v1/voice/")) and "/r2-v27/" in e["objectKey"]
                                                          for e in plan if e["kind"] != "catalog"))
        check("catalog keys only pack/r2-v27", sorted(e["objectKey"] for e in plan if e["kind"] == "catalog") ==
              sorted(f"pack/r2-v27/{n}" for n in ("catalog.json", "catalog/catalog.json", "report.json", "media-receipts.json")))
        ptr = json.load(open(f"{d}/pack/pointer-preview.json", encoding="utf-8"))
        dev0 = json.load(open(os.path.join(HERE, "base-r2-v26", "dev-pointer.json"), encoding="utf-8"))
        check("pointer-preview = dev pointer with 5 keys swapped", {k: v for k, v in ptr.items() if k not in ("pack", "catalog", "catalog_sha256", "catalog_bytes", "published_at")}
              == {k: v for k, v in dev0.items() if k not in ("pack", "catalog", "catalog_sha256", "catalog_bytes", "published_at")} and ptr["pack"] == "r2-v27")
        nw = {x["id"]: x for x in cat["actions"][N_OLD:]}
        check("new ids in order", list(nw) == list(DOSE), list(nw))
        check("defaultDose = 开哥口述", all(nw[i]["defaultDose"] == v for i, v in DOSE.items()), {i: nw[i]["defaultDose"] for i in nw})
        lr = nw["t-quadruped-straight-leg-raise"]
        check("t-quadruped-straight-leg-raise startingSide right, each side", lr.get("startingSide") == "right"
              and lr["rhythm"]["execution"].get("perSide") == "each-side-separately" and lr["rhythm"]["execution"].get("reps") == 10, lr["rhythm"]["execution"])
        check("two holds kind hold, no startingSide", all(nw[i]["rhythm"]["execution"]["kind"] == "hold" and "startingSide" not in nw[i]
                                                          for i in ("t-standing-straddle-hands-floor", "t-reverse-plank-hold")))
        check("new actions unreviewed draft", all(x["reviewStatus"] == "draft-ai-needs-user-review" and x["reviewed"] is False and x["releaseEligible"] is False
                                                  for x in nw.values()))
        n_guide = sum(1 for x in cat["actions"] for s2 in ("set", "reminders", "steps")
                      for y in (x.get("voiceGuide") or {}).get(s2) or [] if isinstance(y, dict) and "clipId" in y)
        check("guide sentences 603 (586 + 17 new)", n_guide == 603, n_guide)
        sem = json.load(open(f"{d}/pack/catalog/catalog.json", encoding="utf-8"))
        nd = [x for x in sem["drills"] if x["id"] in nw]
        check("new drills apps [] tags thomas + flare2:warmup-r2", len(nd) == N_NEW and all(x["apps"] == [] and x["tags"] == ["thomas", "flare2:warmup-r2"] for x in nd))
        rc, j = run(V, "local", f"{d}/pack/catalog.json", "--media-root", f"{d}/media", "--voice-root", f"{d}/voice")
        check("verify local 73/73", rc == 0 and j.get("checked") == 73 and j.get("okCount") == 73, j)
        rc, j = run(V, "--dry-run", f"{d}/draft/catalog.draft.json")
        check("verify dry-run on draft ok", rc == 0, j)
        mp = f"{d}/media/media/t-standing-straddle-hands-floor/r2-v27/t-standing-straddle-hands-floor.cover.alpha.webp"
        orig = open(mp, "rb").read(); open(mp, "wb").write(orig[:-1] + bytes([orig[-1] ^ 1]))
        rc, j = run(V, "local", f"{d}/pack/catalog.json", "--media-root", f"{d}/media", "--voice-root", f"{d}/voice")
        check("verify local catches changed byte", rc != 0 and j.get("failed") == 1, j)
        open(mp, "wb").write(orig)
        for k, field in ((0, "nameZh"), (284, "nameZh"), (289, "voiceGuide")):
            bad = json.loads(json.dumps(cat))
            if field == "nameZh": bad["actions"][k]["nameZh"] += "x"
            else: bad["actions"][k]["voiceGuide"]["status"] = "x"
            json.dump(bad, open(f"{d}/pack/catalog.bad{k}.json", "w", encoding="utf-8"), ensure_ascii=False)
            rc, j = run(V, "local", f"{d}/pack/catalog.bad{k}.json", "--media-root", f"{d}/media", "--voice-root", f"{d}/voice")
            check(f"verify catches changed {base['actions'][k]['id']}.{field}", rc != 0 and any(base["actions"][k]["id"] in p for p in j.get("problems", [])), j)
    # 反例：缺一个成片
    vp = f"{d}/media/media/t-reverse-plank-hold/r2-v27/t-reverse-plank-hold.rgb-alpha.mp4"; os.rename(vp, vp + ".x")
    rc, j = run(B, "--out", f"{d}/neg1", *args)
    check("build refuses missing media", rc == 1 and j.get("problemCount", 0) >= 1, j)
    os.rename(vp + ".x", vp)
    # 反例：语音文字与文字稿不同
    gp = f"{d}/voice/packages/t-standing-straddle-hands-floor/voice-manifest.json"; g0 = open(gp, encoding="utf-8").read()
    g = json.loads(g0); g["lines"]["zh"]["name"]["text"] = "拉伸"; json.dump(g, open(gp, "w", encoding="utf-8"), ensure_ascii=False)
    rc, j = run(B, "--out", f"{d}/neg2", *args)
    check("build refuses voice text mismatch", rc == 1, j)
    open(gp, "w", encoding="utf-8").write(g0)
    # 反例：母帧配方 SHA 不符 / 没有裆部补丁
    for aid, mut, label in (("t-quadruped-straight-leg-raise", lambda l: l["recipe"].update(sha256="0" * 64), "foreign masters"),
                            ("t-reverse-plank-hold", lambda l: l["v5"].update(crotchFix={"version": False, "by": "off"}), "masters without crotchfix")):
        lp = f"{d}/render/masters/{aid}/layer-manifest.json"; l0 = open(lp, encoding="utf-8").read()
        l = json.loads(l0); mut(l); json.dump(l, open(lp, "w", encoding="utf-8"))
        rc, j = run(B, "--out", f"{d}/neg3", *args)
        check(f"build refuses {label} ({aid})", rc == 1, j)
        open(lp, "w", encoding="utf-8").write(l0)
    # 反例：工作区有未提交改动（文字稿）→ 按 HEAD blob 取数的 build 拒绝
    tpth = os.path.join(ROOT, "catalog/production/flare-warmup-r2/text/t-reverse-plank-hold.json"); tb0 = open(tpth, "rb").read()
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
