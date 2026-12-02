#!/usr/bin/env python3
"""pointer_r2v40_bs.py 自测（不联网、不写线上；只用本机临时目录）。
用 R40_ORIGIN=<临时目录> 伪造「线上」：四个指针 = live-before-bs 原字节、af-plans/beta、stable 不存在（404）、
pack/r2-v40 目录 = --pack-dir 下的 catalog.json / catalog/catalog.json（渲染机 = $P；沙箱 = 线上只读下载的同一份字节）、
plans r5 / 口播清单 r4 = 仓库 base-plans-r5、AF 主轨道 / 循环 = 仓库 tools/airflare-r2-v39、形变包 = live-before-bs/af-r6-deformation.json。
预检日志按 SDK 输出格式伪造（R40_PREFLIGHT / PLANS40_PREFLIGHT 行 + All tests passed + FLUTTER_EXIT 0）。
覆盖：prepare（check-only 预览 / 正式 / 重复）→ beta gate / 写 / readback / preflight → stable 同样 → report；
负例：顺序、渠道参数、dev / af-dev 被动、af-plans/beta 出现、目录 / AF 形变包 / 轨道被换、新指针写错、日志顺序 / 渠道 / 数字不对、
beta 失败回滚、stable 失败只回滚 stable（beta 留新）、回滚后不能再切、手改 channels 文件。
  python tools/r2-v40/publish/test_pointer_r2v40_bs.py --pack-dir <r2-v40 目录>   → 最后一行 {"passed": N, "total": N, "failed": []}
"""
import argparse, hashlib, json, os, shutil, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.join(ROOT, "tools", "app-pack"))
import common_r2v40 as K  # noqa: E402
import gitbytes  # noqa: E402
import pointer_r2v40_bs as B  # noqa: E402

PY = sys.executable
TOOL = os.path.join(HERE, "pointer_r2v40_bs.py")
RESULTS = []
PUB = "2026-11-30T23:30:00+08:00"


def check(name, cond, detail=""):
    RESULTS.append((name, bool(cond), detail))
    print(("PASS " if cond else "FAIL ") + name + ("" if cond else f"  {str(detail)[:800]}"))


def sha(b): return hashlib.sha256(b).hexdigest()


def run(args, origin):
    e = dict(os.environ); e["R40_ORIGIN"] = origin; e["PYTHONUTF8"] = "1"; e["PYTHONIOENCODING"] = "utf-8"
    r = subprocess.run([PY, TOOL] + args, capture_output=True, text=True, encoding="utf-8", errors="replace", env=e, cwd=ROOT)
    last = r.stdout.strip().splitlines()[-1] if r.stdout.strip() else ""
    try: j = json.loads(last)
    except Exception: j = None
    return r.returncode, j, r.stdout + r.stderr


def put(origin, key, b):
    p = os.path.join(origin, key); os.makedirs(os.path.dirname(p), exist_ok=True); open(p, "wb").write(b)


def rm(origin, key):
    p = os.path.join(origin, key)
    if os.path.exists(p): os.remove(p)


def make_origin(root, pack_dir):
    o = os.path.join(root, "origin")
    for ch in ("dev", "beta", "stable"): put(o, f"pack/channels/{ch}.json", gitbytes.blob(os.path.join(HERE, "live-before-bs", f"{ch}-pointer.json")))
    put(o, "pack/channels/af-plans/dev.json", gitbytes.blob(os.path.join(HERE, "live-before-bs", "af-dev-pointer.json")))
    put(o, "pack/r2-v40/catalog.json", open(os.path.join(pack_dir, "catalog.json"), "rb").read())
    put(o, "pack/r2-v40/catalog/catalog.json", open(os.path.join(pack_dir, "catalog", "catalog.json"), "rb").read())
    put(o, K.PLANS_KEY, gitbytes.blob(K.PLANS_SRC))
    put(o, B.PV_KEY, gitbytes.blob(K.PV_MANIFEST))
    put(o, "pack/r2-v1/" + B.AF_TRACK["path"], gitbytes.blob(os.path.join(ROOT, "tools", "airflare-r2-v39", "track", "breaking-airflare-r9g.json")))
    put(o, "pack/r2-v1/" + B.AF_LOOP["path"], gitbytes.blob(os.path.join(ROOT, "tools", "airflare-r2-v39", "loop", "breaking-airflare-r9g-loop.json")))
    put(o, "pack/r2-v1/" + B.AF_DEFORMATION["path"], gitbytes.blob(os.path.join(HERE, "live-before-bs", "af-r6-deformation.json")))
    return o


def logs(d, ch, mutate=None, names=None):
    """伪造六版目录 + 四版 plans 预检日志；mutate(kind, sdk, row) 可改行。"""
    os.makedirs(d, exist_ok=True)
    S = None
    cat, pl = [], []
    for sdk in B.SDKS:
        row = dict(B.expect_pf(S, ch)); row.update({"sdk": B.P40.SDK_FIELD[sdk], "guideSentences": 608, "baseGuideSentences": 608, "events": ["catalog.updated"]})
        if mutate: mutate("catalog", sdk, row)
        p = os.path.join(d, (names or {}).get(("catalog", sdk), f"{ch}-{sdk}.log"))
        line = "R40_PREFLIGHT " + json.dumps(row, ensure_ascii=False)
        open(p, "w", encoding="utf-8").write(f"00:01 +0: loading\n{line}\n{line}\n00:09 +1: All tests passed!\n\nFLUTTER_EXIT 0\n"); cat.append(p)
    for sdk in B.PLAN_SDKS:
        row = dict(B.expect_plans_pf(S, ch)); row.update({"sdk": B.P40.SDK_FIELD[sdk], "events": ["catalog.updated", "plans.updated(flare-plans-r5)"]})
        if mutate: mutate("plans", sdk, row)
        p = os.path.join(d, (names or {}).get(("plans", sdk), f"{ch}-plans-{sdk}.log"))
        line = "PLANS40_PREFLIGHT " + json.dumps(row, ensure_ascii=False)
        open(p, "w", encoding="utf-8").write(f"{line}\n00:05 +1: All tests passed!\n\nFLUTTER_EXIT 0\n"); pl.append(p)
    return ["--log"] + cat + ["--plans-log"] + pl


def flow_to(o, V, ch):
    """gate → 「写」（把 channels/<ch>.json 原样放到假线上）→ readback。"""
    c1, j1, _ = run(["gate", ch, "--out", V], o)
    put(o, f"pack/channels/{ch}.json", open(os.path.join(V, "channels", f"{ch}.json"), "rb").read())
    c2, j2, _ = run(["readback", ch, "--out", V], o)
    return c1, j1, c2, j2


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--pack-dir", required=True); a = ap.parse_args()
    tmp = tempfile.mkdtemp(prefix="r40bs-test-")
    try:
        base_o = make_origin(tmp, a.pack_dir)
        dev_b = open(os.path.join(base_o, "pack/channels/dev.json"), "rb").read()
        beta_b = open(os.path.join(base_o, "pack/channels/beta.json"), "rb").read()
        d = json.loads(dev_b); d["published_at"] = PUB; want_new = K.ptr_bytes(d)
        check("fixture: live-before-bs 原字节 = 写死 SHA", all(sha(gitbytes.blob(os.path.join(HERE, "live-before-bs", f"{c}-pointer.json"))) == B.BEFORE[c][0] for c in ("dev", "af-dev", "beta", "stable")))
        check("fixture: --pack-dir 目录 = 写死 r2-v40 目录", (lambda b: (len(b), sha(b)) == (B.CAT_BYTES, B.CAT_SHA))(open(os.path.join(a.pack_dir, "catalog.json"), "rb").read()))

        # ---- check-only
        c, j, t = run(["prepare", "--out", os.path.join(tmp, "nope"), "--check-only", "--published-at", PUB], base_o)
        np_ = (j or {}).get("newPointer") or {}
        check("prepare --check-only 退出 0、不写目录", c == 0 and not os.path.exists(os.path.join(tmp, "nope")), t)
        check("预览：新指针 = dev 只换 published_at、= beta 只换 5 键、551 B", np_.get("sha256") == sha(want_new) and np_.get("bytes") == len(want_new) == 551
              and np_.get("diffVsLiveDev") == ["published_at"] and np_.get("diffVsLiveBeta") == sorted(K.PTR_CHANGED), np_)
        c, j, t = run(["prepare", "--out", os.path.join(tmp, "nope"), "--check-only", "--published-at", json.loads(dev_b)["published_at"]], base_o)
        check("预览：published_at 取 dev 原值时新指针 = dev 原字节", c == 0 and (j or {}).get("newPointer", {}).get("sha256") == B.BEFORE["dev"][0], t)
        c, _, t = run(["prepare", "--out", os.path.join(tmp, "nope"), "--check-only", "--published-at", "2026-11-30 23:30"], base_o)
        check("prepare: published_at 不是 ISO → 退出 2", c == 2, t)

        # ---- 负例：prepare 前置
        def neg_prepare(name, mut, want_sub):
            o = shutil.copytree(base_o, os.path.join(tmp, "o-" + name))
            mut(o)
            c, j, t = run(["prepare", "--out", os.path.join(tmp, "v-" + name), "--published-at", PUB], o)
            ok = c == 1 and not os.path.exists(os.path.join(tmp, "v-" + name, "state.json")) and any(want_sub in p for p in (j or {}).get("problems", []))
            check(f"prepare 负例 {name} → 退出 1 且报「{want_sub}」", ok, t)
        neg_prepare("beta-moved", lambda o: put(o, "pack/channels/beta.json", want_new), "pack/channels/beta.json 不是切换前原字节")
        neg_prepare("dev-moved", lambda o: put(o, "pack/channels/dev.json", beta_b), "pack/channels/dev.json 不是切换前原字节")
        neg_prepare("afdev-moved", lambda o: put(o, "pack/channels/af-plans/dev.json", dev_b), "af-plans/dev.json 不是切换前原字节")
        neg_prepare("af-beta-exists", lambda o: put(o, "pack/channels/af-plans/beta.json", b"{}"), "af-plans/beta.json 不是 404")
        neg_prepare("af-stable-exists", lambda o: put(o, "pack/channels/af-plans/stable.json", b"{}"), "af-plans/stable.json 不是 404")
        neg_prepare("catalog-bytes", lambda o: put(o, "pack/r2-v40/catalog.json", open(os.path.join(a.pack_dir, "catalog.json"), "rb").read() + b" "), "catalog.json 读不到或不是")
        neg_prepare("catalog-missing", lambda o: rm(o, "pack/r2-v40/catalog.json"), "catalog.json 读不到或不是")
        neg_prepare("semantic", lambda o: put(o, "pack/r2-v40/catalog/catalog.json", b"{}"), "catalog/catalog.json 读不到或不符")
        neg_prepare("af-deformation", lambda o: put(o, "pack/r2-v1/" + B.AF_DEFORMATION["path"], b"x"), "形变包 读不到或字节")
        neg_prepare("af-track", lambda o: rm(o, "pack/r2-v1/" + B.AF_TRACK["path"]), "主轨道 r9g 读不到或字节")
        neg_prepare("af-loop", lambda o: put(o, "pack/r2-v1/" + B.AF_LOOP["path"], b"x"), "循环轨道 读不到或字节")
        neg_prepare("plans", lambda o: put(o, K.PLANS_KEY, b"{}"), "flare-plans-r5 读不到或不符")
        neg_prepare("pv", lambda o: rm(o, B.PV_KEY), "flare-plan-voice-r4 manifest")

        # AF 描述符核对（直接调函数：把目录里 AF 的 deformation / revision 改掉）
        cat = json.loads(open(os.path.join(a.pack_dir, "catalog.json"), "rb").read())
        af = next(x for x in cat["actions"] if x["id"] == B.AF)
        check("AF 主轨道描述写死值：r9g", af["motionTrack"]["revision"] == "r9g" and af["motionTrack"]["sha256"] == B.AF_TRACK["sha256"] and af["motionTrack"]["deformation"] == B.AF_DEFORMATION)

        # key_problems 负例
        kp = B.key_problems(beta_b, want_new, dev_b)
        check("key_problems: 正确新指针无问题", kp == [], kp)
        d2 = json.loads(want_new); d2["min_sdk"] = "1.0.0"
        check("key_problems: 改 min_sdk → 报不允许改的键", any("min_sdk" in x for x in B.key_problems(beta_b, K.ptr_bytes(d2), dev_b)))
        d3 = json.loads(want_new); d3["channel"] = "beta"
        check("key_problems: 加 channel 字段 → 报错", any("channel" in x for x in B.key_problems(beta_b, K.ptr_bytes(d3), dev_b)))
        d4 = json.loads(want_new); d4["plans"] = dict(d4["plans"], min_sdk="1.0.3")
        check("key_problems: 改 plans → 报错", any("plans" in x for x in B.key_problems(beta_b, K.ptr_bytes(d4), dev_b)))
        d5 = {k: json.loads(want_new)[k] for k in reversed(list(json.loads(want_new)))}
        check("key_problems: 键顺序变 → 报错", any("键顺序" in x for x in B.key_problems(beta_b, K.ptr_bytes(d5), dev_b)))

        # ---- 正常流程
        o = shutil.copytree(base_o, os.path.join(tmp, "o-main")); V = os.path.join(tmp, "v-main")
        c, j, t = run(["status", "--out", V], o)
        check("status 未 prepare → prepared false、next prepare", c == 0 and j and j.get("prepared") is False and j.get("next") == "prepare", t)
        c, j, t = run(["prepare", "--out", V, "--published-at", PUB], o)
        check("prepare 退出 0、next gate beta", c == 0 and j and j.get("next") == "gate beta", t)
        check("prepare: channels/beta = stable = 预览字节；rollback = ed8e6443 原文",
              open(os.path.join(V, "channels", "beta.json"), "rb").read() == want_new == open(os.path.join(V, "channels", "stable.json"), "rb").read()
              and all(sha(open(os.path.join(V, "rollback", f"{ch}.json"), "rb").read()) == B.BEFORE[ch][0] for ch in ("beta", "stable")))
        c, _, t = run(["prepare", "--out", V, "--published-at", PUB], o)
        check("再次 prepare → 退出 2（不覆盖）", c == 2, t)
        c, _, t = run(["gate", "stable", "--out", V], o)
        check("gate stable 先于 beta → 退出 2", c == 2, t)
        c, _, t = run(["gate", "dev", "--out", V], o)
        check("gate dev → 退出 2（argparse 不接受）", c == 2, t)
        c, j, t = run(["gate", "af-dev", "--out", V], o)
        check("gate af-dev → 退出 2", c == 2, t)
        c, j, t = run(["readback", "beta", "--out", V], o)
        check("没写就 readback → 退出 1「仍是切换前」", c == 1 and "仍是切换前" in json.dumps(j, ensure_ascii=False), t)
        c, j, t = run(["preflight", "beta", "--out", V] + logs(os.path.join(tmp, "l-early"), "beta"), o)
        check("readback 前 preflight → 退出 2", c == 2, t)
        c1, j1, c2, j2 = flow_to(o, V, "beta")
        check("gate beta 退出 0、objectKey beta、If-Match、sha = 预览", c1 == 0 and j1["objectKey"] == "pack/channels/beta.json" and "If-Match" in j1["mode"] and j1["sha256"] == sha(want_new) and j1["bytes"] == 551, j1)
        check("readback beta 退出 0、next preflight beta", c2 == 0 and j2.get("next") == "preflight beta", j2)
        c, j, t = run(["gate", "beta", "--out", V], o)
        check("readback 后再 gate beta（续跑）→ 退出 4", c == 4, t)
        c, j, t = run(["status", "--out", V], o)
        check("status: beta r2-v40(新)、next preflight beta", c == 0 and j["live"]["beta"].startswith("r2-v40") and j["next"] == "preflight beta", t)
        c, j, t = run(["gate", "stable", "--out", V], o)
        check("beta 未预检完 gate stable → 退出 2", c == 2, t)
        # 日志负例（不改状态：preflight 失败会把阶段打成 preflight-failed，所以负例用副本）

        def neg_pf(name, args_fn, want_code=3, want_sub=""):
            V2 = os.path.join(tmp, "v-pf-" + name); shutil.copytree(V, V2)
            c, j, t = run(["preflight", "beta", "--out", V2] + args_fn(os.path.join(tmp, "l-" + name)), o)
            check(f"preflight 负例 {name} → 退出 {want_code}" + (f"「{want_sub}」" if want_sub else ""), c == want_code and want_sub in json.dumps(j, ensure_ascii=False), t)
        neg_pf("channel-dev", lambda d_: logs(d_, "beta", mutate=lambda k, s, r: r.update(channel="dev")), 3, "channel")
        neg_pf("sdk080-parse", lambda d_: logs(d_, "beta", mutate=lambda k, s, r: r.update(parsedActions=299) if (k, s) == ("catalog", "0.8.0") else None), 3, "parsedActions")
        neg_pf("af-changed", lambda d_: logs(d_, "beta", mutate=lambda k, s, r: r.update(afUnchanged=False) if s == "1.0.3-detail" and k == "catalog" else None), 3, "afUnchanged")
        neg_pf("new-media", lambda d_: logs(d_, "beta", mutate=lambda k, s, r: r.update(newMediaFilesOk=103) if k == "catalog" and s == "1.0.4" else None), 3, "newMediaFilesOk")
        neg_pf("plans-ver", lambda d_: logs(d_, "beta", mutate=lambda k, s, r: r.update(plansVersion="flare-plans-r4") if k == "plans" else None), 3, "plansVersion")
        neg_pf("sdk-field", lambda d_: logs(d_, "beta", mutate=lambda k, s, r: r.update(sdk="1.0.2") if (k, s) == ("catalog", "1.0.1") else None), 3, "sdk")
        neg_pf("problems", lambda d_: logs(d_, "beta", mutate=lambda k, s, r: r.update(problems=["x"]) if (k, s) == ("catalog", "1.0.2") else None), 3, "problems")
        neg_pf("order", lambda d_: logs(d_, "beta", names={("catalog", "0.8.0"): "beta-1.0.1.log", ("catalog", "1.0.1"): "beta-0.8.0.log"}), 3, "顺序不对")
        neg_pf("too-few", lambda d_: logs(d_, "beta")[:6] + logs(d_, "beta")[7:], 2, "")
        c, j, t = run(["preflight", "beta", "--out", V] + logs(os.path.join(tmp, "l-beta"), "beta"), o)
        check("preflight beta（六版 + 四版）退出 0、next gate stable", c == 0 and j.get("next") == "gate stable", t)
        c, j, t = run(["gate", "beta", "--out", V], o)
        check("beta done 后再 gate beta → 退出 2", c == 2, t)
        # stable 前：有人改了 dev → gate stable 1
        o_bad = shutil.copytree(o, os.path.join(tmp, "o-devmoved")); put(o_bad, "pack/channels/dev.json", want_new)
        c, j, t = run(["gate", "stable", "--out", V], o_bad)
        check("gate stable 时 dev 被动过 → 退出 1、不写", c == 1 and "dev.json 不是原字节" in json.dumps(j, ensure_ascii=False), t)
        o_bad2 = shutil.copytree(o, os.path.join(tmp, "o-betamoved")); put(o_bad2, "pack/channels/beta.json", beta_b)
        c, j, t = run(["gate", "stable", "--out", V], o_bad2)
        check("gate stable 时 beta 被改回 → 退出 1", c == 1 and "beta.json 不是应有内容" in json.dumps(j, ensure_ascii=False), t)
        # 手改 channels/stable.json → gate 1
        V3 = os.path.join(tmp, "v-handedit"); shutil.copytree(V, V3)
        open(os.path.join(V3, "channels", "stable.json"), "ab").write(b" ")
        c, j, t = run(["gate", "stable", "--out", V3], o)
        check("手改 channels/stable.json → gate 退出 1", c == 1, t)

        # stable 写错字节 → readback 3 → 回滚 stable，beta 留新
        Vs = os.path.join(tmp, "v-stable-bad"); shutil.copytree(V, Vs); os_ = shutil.copytree(o, os.path.join(tmp, "o-stable-bad"))
        c, j, t = run(["gate", "stable", "--out", Vs], os_)
        put(os_, "pack/channels/stable.json", want_new.replace(b"r2-v40/catalog", b"r2-v39/catalog"))
        c, j, t = run(["readback", "stable", "--out", Vs], os_)
        check("stable 写错 → readback 退出 3、next rollback stable", c == 3 and j.get("next") == "rollback stable", t)
        c, j, t = run(["rollback-verify", "stable", "--out", Vs], os_)
        check("还没写回滚内容 → rollback-verify 退出 1", c == 1, t)
        put(os_, "pack/channels/stable.json", open(os.path.join(Vs, "rollback", "stable.json"), "rb").read())
        c, j, t = run(["rollback-verify", "stable", "--out", Vs], os_)
        check("回滚 stable → rollback-verify 退出 0、stillOnNew [beta]", c == 0 and j.get("stillOnNew") == ["beta"], t)
        c, j, t = run(["gate", "stable", "--out", Vs], os_)
        check("回滚后再 gate stable → 退出 2（停）", c == 2, t)
        c, j, t = run(["status", "--out", Vs], os_)
        check("回滚后 status next = 停：stable 已回滚", c == 0 and j["next"].startswith("停：stable"), t)

        # stable 预检不过 → 3 → 回滚
        Vp = os.path.join(tmp, "v-stable-pf"); shutil.copytree(V, Vp); op_ = shutil.copytree(o, os.path.join(tmp, "o-stable-pf"))
        flow_to(op_, Vp, "stable")
        c, j, t = run(["preflight", "stable", "--out", Vp] + logs(os.path.join(tmp, "l-stable-bad"), "beta"), op_)
        check("stable 用 beta 的日志 → 退出 3（文件名 / channel 不对）", c == 3 and j.get("next") == "rollback stable", t)

        # beta 失败回滚（另一套）
        ob = shutil.copytree(base_o, os.path.join(tmp, "o-beta-rb")); Vb = os.path.join(tmp, "v-beta-rb")
        run(["prepare", "--out", Vb, "--published-at", PUB], ob); flow_to(ob, Vb, "beta")
        c, j, t = run(["preflight", "beta", "--out", Vb] + logs(os.path.join(tmp, "l-beta-bad"), "beta", mutate=lambda k, s, r: r.update(outcome="failed") if k == "catalog" and s == "1.0.3" else None), ob)
        check("beta 预检不过 → 退出 3", c == 3, t)
        put(ob, "pack/channels/beta.json", open(os.path.join(Vb, "rollback", "beta.json"), "rb").read())
        c, j, t = run(["rollback-verify", "beta", "--out", Vb], ob)
        check("回滚 beta → 0、stillOnNew []", c == 0 and j.get("stillOnNew") == [], t)
        c, j, t = run(["gate", "stable", "--out", Vb], ob)
        check("beta 回滚后 gate stable → 退出 2", c == 2, t)

        # 正常 stable
        c1, j1, c2, j2 = flow_to(o, V, "stable")
        check("gate stable 0 → 写 → readback 0", c1 == 0 and j1["objectKey"] == "pack/channels/stable.json" and c2 == 0, (j1, j2))
        c, j, t = run(["preflight", "stable", "--out", V] + logs(os.path.join(tmp, "l-stable"), "stable"), o)
        check("preflight stable 退出 0、next report", c == 0 and j.get("next") == "report", t)
        c, j, t = run(["report", "--out", V], o)
        ch_ = (j or {}).get("channels") or {}
        check("report 退出 0、ok：beta / stable = 新指针 r2-v40 + r5、dev / af-dev 未动、af beta/stable 404",
              c == 0 and j.get("ok") and ch_["beta"]["sha256"] == ch_["stable"]["sha256"] == sha(want_new) and ch_["beta"]["pack"] == "r2-v40"
              and ch_["dev"]["untouched"] and ch_["af-dev"]["untouched"] and ch_["afPlansBetaStable404"], t)
        c, j, t = run(["status", "--out", V], o)
        check("status next report", c == 0 and j["next"] == "report", t)
        o_af = shutil.copytree(o, os.path.join(tmp, "o-report-af")); put(o_af, "pack/channels/af-plans/stable.json", b"{}")
        c, j, t = run(["report", "--out", V], o_af)
        check("report 时 af-plans/stable 出现 → 退出 1", c == 1, t)
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    failed = [n for n, ok, _ in RESULTS if not ok]
    print(json.dumps({"passed": len(RESULTS) - len(failed), "total": len(RESULTS), "failed": failed}, ensure_ascii=False))
    sys.exit(1 if failed else 0)


if __name__ == "__main__": main()
