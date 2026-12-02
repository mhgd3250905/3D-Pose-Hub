#!/usr/bin/env python3
"""pointer_r2v29_stable.py 沙箱自测（不联网、不写线上）：PTR29S_ORIGIN 指向本地假「线上」目录，跑 prepare / gate / 写 / readback / preflight / report / status，
以及顺序门禁、dev / beta 被动、写错字节、预检不过 → 回滚 → rollback-verify 等全流程。

  python tools/fingers-out-r1/publish/test_pointer_r2v29_stable.py --pack-dir <含 catalog.json、catalog/catalog.json 的目录（= 线上 r2-v29 原字节）>

pack-dir 缺省时从公网只读下载 pack/r2-v29 两份目录到临时目录（只 GET）。最后一行打印 {"passed","total","failed"}；全过退出码 0。
"""
import argparse, hashlib, json, os, shutil, subprocess, sys, tempfile, urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
TOOL = os.path.join(HERE, "pointer_r2v29_stable.py")
sys.path.insert(0, HERE)
import gitbytes  # noqa: E402

SDKS = ("0.8.0", "1.0.1", "1.0.2", "1.0.3", "1.0.3-detail")
SDKF = {"0.8.0": "0.8.0", "1.0.1": "1.0.1", "1.0.2": "1.0.2", "1.0.3": "1.0.3", "1.0.3-detail": "1.0.3"}
CAT_SHA = "a35c13e2b22ad7251c75b4c0f8491615c8d396dbdc5ecaec30388db7af86cd9b"
results = []


def sha(b): return hashlib.sha256(b).hexdigest()


def run(origin, *args):
    env = dict(os.environ, PTR29S_ORIGIN=origin)
    r = subprocess.run([sys.executable, TOOL, *args], capture_output=True, text=True, env=env, encoding="utf-8")
    last = (r.stdout.strip().splitlines() or [""])[-1]
    try: j = json.loads(last)
    except Exception: j = {"raw": last, "stderr": r.stderr[-400:]}
    return r.returncode, j


def check(name, cond, info=None):
    results.append((name, bool(cond), info))


def expect(name, origin, code, *args, pred=None):
    c, j = run(origin, *args)
    ok = c == code and (pred is None or pred(j))
    check(name, ok, None if ok else {"exit": c, "json": j})
    return j


def pf_row(s_, **over):
    r = {"mode": "online", "channel": "stable", "sdk": SDKF[s_], "localPack": "r2-v28", "outcome": "updated",
         "events": ["pack.updated(pack: r2-v29, reason: null)"], "unrouted": [], "pack": "r2-v29", "catalogSha256": CAT_SHA,
         "catalogBytes": 6193373, "aiCatalogProblems": 0, "actions": 295, "missingNew": [], "untouchedFieldDiff": 0, "newMediaFiles": 6,
         "badMediaFiles": 0, "voiceGuideActions": 295, "noVoiceGuide": [], "guideSentences": 608, "newGuideSentences": 5,
         "missingClips": 0, "textMismatch": 0, "problems": []}
    r.update(over); return r


def write_logs(d, rows=None, passed=True, exit_=0, utf16=None, order=SDKS, twice=True):
    os.makedirs(d, exist_ok=True); paths = []
    for i, sdk in enumerate(SDKS):
        row = (rows or {}).get(sdk) or pf_row(sdk)
        line = "FINGERS_PREFLIGHT " + json.dumps(row, ensure_ascii=False)
        t = "00:00 +0: loading test\n" + line + "\n" + (line + "\n" if twice else "") + ("00:01 +1: All tests passed!\n" if passed else "Some tests failed.\n")
        t += f"\nFLUTTER_EXIT {exit_}\n"
        p = os.path.join(d, f"stable-{sdk}.log")
        open(p, "wb").write(t.encode("utf-16") if utf16 == sdk else t.encode("utf-8-sig"))
    return [os.path.join(d, f"stable-{s}.log") for s in order]


def make_origin(root, pack_dir):
    o = os.path.join(root, "origin"); os.makedirs(os.path.join(o, "pack", "channels"))
    for ch in ("stable", "dev", "beta"):
        open(os.path.join(o, "pack", "channels", f"{ch}.json"), "wb").write(gitbytes.blob(os.path.join(HERE, "live-before-stable", f"{ch}-pointer.json")))
    os.makedirs(os.path.join(o, "pack", "r2-v29", "catalog"))
    shutil.copy(os.path.join(pack_dir, "catalog.json"), os.path.join(o, "pack", "r2-v29", "catalog.json"))
    shutil.copy(os.path.join(pack_dir, "catalog", "catalog.json"), os.path.join(o, "pack", "r2-v29", "catalog", "catalog.json"))
    return o


def make_p(root, pack_dir):
    P = os.path.join(root, "P"); os.makedirs(os.path.join(P, "catalog"))
    cb = open(os.path.join(pack_dir, "catalog.json"), "rb").read(); sb = open(os.path.join(pack_dir, "catalog", "catalog.json"), "rb").read()
    open(os.path.join(P, "catalog.json"), "wb").write(cb); open(os.path.join(P, "catalog", "catalog.json"), "wb").write(sb)
    json.dump({"pack": "r2-v29", "catalog": {"sha256": sha(cb), "bytes": len(cb)}, "semantic": {"sha256": sha(sb), "bytes": len(sb)}},
              open(os.path.join(P, "report.json"), "w"))
    return P


def chan(o, ch): return os.path.join(o, "pack", "channels", f"{ch}.json")


def put(o, ch, b): open(chan(o, ch), "wb").write(b)


def scenario_happy(root, pd):
    o, P, V = make_origin(root, pd), make_p(root, pd), os.path.join(root, "V")
    expect("status 未 prepare → prepared false", o, 0, "status", "--out", V, pred=lambda j: j.get("prepared") is False and j.get("next") == "prepare")
    expect("gate 未 prepare → 2", o, 2, "gate", "stable", "--out", V)
    expect("gate dev 参数被拒（只能 stable）→ 2", o, 2, "gate", "dev", "--out", V)
    expect("gate beta 参数被拒 → 2", o, 2, "gate", "beta", "--out", V)
    expect("prepare --check-only 不写 $V", o, 0, "prepare", "--out", V, "--pack-dir", P, "--check-only", pred=lambda j: j.get("wrote") is False)
    check("check-only 后 $V 不存在", not os.path.exists(V))
    j = expect("prepare → 0", o, 0, "prepare", "--out", V, "--pack-dir", P, "--published-at", "2026-11-26T23:40:00+08:00",
               pred=lambda j: j.get("next") == "gate stable")
    raw = gitbytes.blob(os.path.join(HERE, "live-before-stable", "stable-pointer.json"))
    new = open(os.path.join(V, "channels", "stable.json"), "rb").read()
    check("rollback/stable.json = stable 原字节", open(os.path.join(V, "rollback", "stable.json"), "rb").read() == raw)
    check("只生成 channels/stable.json（无 dev / beta）", sorted(os.listdir(os.path.join(V, "channels"))) == ["stable.json"] and sorted(os.listdir(os.path.join(V, "rollback"))) == ["stable.json"])
    a, b = json.loads(raw), json.loads(new)
    check("新指针只改 5 个键", sorted(k for k in set(a) | set(b) if a.get(k) != b.get(k)) == sorted(["pack", "catalog", "catalog_sha256", "catalog_bytes", "published_at"]))
    check("新指针 schema / min_sdk / plans 原样、值正确", b["schema"] == a["schema"] and b["min_sdk"] == a["min_sdk"] == "0.8.0" and b["plans"] == a["plans"]
          and b["pack"] == "r2-v29" and b["catalog"] == "https://media.uuugk.win/pack/r2-v29/catalog.json" and b["catalog_sha256"] == CAT_SHA
          and b["catalog_bytes"] == 6193373 and new.endswith(b"}\n") and list(b) == list(a))
    check("prepare 回报 after = channels/stable.json SHA", j.get("stable", {}).get("after") == sha(new))
    expect("prepare 再跑 → 2（不覆盖）", o, 2, "prepare", "--out", V, "--pack-dir", P)
    expect("readback 写之前 → 1（仍原文）", o, 1, "readback", "stable", "--out", V)
    expect("preflight 未 readback → 2", o, 2, "preflight", "stable", "--out", V, "--log", *write_logs(os.path.join(root, "L")))
    expect("rollback-verify 无需回滚 → 2", o, 2, "rollback-verify", "stable", "--out", V)
    expect("status → gate stable", o, 0, "status", "--out", V, pred=lambda j: j.get("next") == "gate stable")
    expect("gate stable → 0", o, 0, "gate", "stable", "--out", V, pred=lambda j: j.get("objectKey") == "pack/channels/stable.json" and j.get("sha256") == sha(new))
    put(o, "stable", new)
    expect("gate stable 已写 → 4", o, 4, "gate", "stable", "--out", V)
    expect("status → readback stable", o, 0, "status", "--out", V, pred=lambda j: j.get("next") == "readback stable")
    expect("readback → 0", o, 0, "readback", "stable", "--out", V, pred=lambda j: j.get("next") == "preflight stable")
    expect("status → preflight stable", o, 0, "status", "--out", V, pred=lambda j: j.get("next") == "preflight stable")
    expect("report 预检前 → 1", o, 1, "report", "--out", V)
    expect("preflight 只给 4 个日志 → 2", o, 2, "preflight", "stable", "--out", V, "--log", *write_logs(os.path.join(root, "L"))[:4])
    logs = write_logs(os.path.join(root, "L"), utf16="1.0.2")
    expect("preflight 5 版全过（含 UTF-16 日志、print 打两遍）→ 0", o, 0, "preflight", "stable", "--out", V, "--log", *logs, pred=lambda j: j.get("next") == "report")
    expect("preflight 已 done 再跑 → 0 跳过", o, 0, "preflight", "stable", "--out", V, "--log", *logs)
    expect("gate stable 已 done → 2（不再写）", o, 2, "gate", "stable", "--out", V)
    expect("status → report", o, 0, "status", "--out", V, pred=lambda j: j.get("next") == "report" and j["live"]["dev"] == "r2-v29 原文" and j["live"]["beta"] == "r2-v29 原文")
    expect("report → 0 ok", o, 0, "report", "--out", V, pred=lambda j: j.get("ok") and j["channels"]["stable"]["pack"] == "r2-v29" and j["channels"]["dev"]["unchanged"] and j["channels"]["beta"]["unchanged"])
    # 收尾后有人动 dev
    put(o, "dev", new)
    expect("report：dev 被动过 → 1", o, 1, "report", "--out", V)
    expect("status：dev 被动过 → 停", o, 0, "status", "--out", V, pred=lambda j: j.get("next", "").startswith("停"))
    # 篡改 $V 里的新指针
    put(o, "dev", gitbytes.blob(os.path.join(HERE, "live-before-stable", "dev-pointer.json")))
    open(os.path.join(V, "channels", "stable.json"), "ab").write(b" ")
    expect("$V/channels/stable.json 被改 → readback 1", o, 1, "readback", "stable", "--out", V)


def scenario_prepare_bad(root, pd):
    o, P = make_origin(root, pd), make_p(root, pd)
    put(o, "stable", gitbytes.blob(os.path.join(HERE, "live-before-stable", "beta-pointer.json")))
    expect("prepare：stable 不是原文 → 1", o, 1, "prepare", "--out", os.path.join(root, "V1"), "--pack-dir", P)
    check("prepare 失败不写 state", not os.path.exists(os.path.join(root, "V1", "state.json")))
    put(o, "stable", gitbytes.blob(os.path.join(HERE, "live-before-stable", "stable-pointer.json")))
    put(o, "beta", gitbytes.blob(os.path.join(HERE, "live-before-stable", "stable-pointer.json")))
    expect("prepare：beta 被动过 → 1", o, 1, "prepare", "--out", os.path.join(root, "V2"), "--pack-dir", P)
    put(o, "beta", gitbytes.blob(os.path.join(HERE, "live-before-stable", "beta-pointer.json")))
    os.remove(os.path.join(o, "pack", "r2-v29", "catalog", "catalog.json"))
    expect("prepare：线上 semantic 404 → 1", o, 1, "prepare", "--out", os.path.join(root, "V3"), "--pack-dir", P)
    shutil.copy(os.path.join(pd, "catalog", "catalog.json"), os.path.join(o, "pack", "r2-v29", "catalog", "catalog.json"))
    open(os.path.join(P, "catalog.json"), "ab").write(b"\n")
    expect("prepare：$P/catalog.json 不是写死值 → 1", o, 1, "prepare", "--out", os.path.join(root, "V4"), "--pack-dir", P)
    P2 = make_p(os.path.join(root, "p2"), pd); os.makedirs(os.path.join(P2, "channels"))
    expect("prepare：$P/channels 存在 → 1", o, 1, "prepare", "--out", os.path.join(root, "V5"), "--pack-dir", P2)
    expect("prepare：缺 $P → 1", o, 1, "prepare", "--out", os.path.join(root, "V6"), "--pack-dir", os.path.join(root, "nope"))


def prepared(root, pd):
    o, P, V = make_origin(root, pd), make_p(root, pd), os.path.join(root, "V")
    c, j = run(o, "prepare", "--out", V, "--pack-dir", P)
    assert c == 0, j
    return o, V, open(os.path.join(V, "channels", "stable.json"), "rb").read(), open(os.path.join(V, "rollback", "stable.json"), "rb").read()


def scenario_gate_watch(root, pd):
    o, V, new, rb = prepared(root, pd)
    put(o, "dev", new)
    expect("gate：dev 被动过 → 1（不写）", o, 1, "gate", "stable", "--out", V)
    put(o, "dev", rb)
    put(o, "stable", b'{"pack":"r2-v99"}\n')
    expect("gate：stable 是未知内容 → 1", o, 1, "gate", "stable", "--out", V)
    expect("status：stable 未知 → 停", o, 0, "status", "--out", V, pred=lambda j: j.get("next", "").startswith("停"))


def scenario_readback_bad(root, pd):
    o, V, new, rb = prepared(root, pd)
    put(o, "stable", new.replace(b"11:", b"10:", 1) if b"11:" in new else new + b" ")
    expect("readback：写错字节 → 3", o, 3, "readback", "stable", "--out", V, pred=lambda j: j.get("next") == "rollback stable")
    expect("status → rollback stable", o, 0, "status", "--out", V, pred=lambda j: j.get("next") == "rollback stable")
    expect("gate：readback-failed → 3", o, 3, "gate", "stable", "--out", V)
    expect("rollback-verify 未写回 → 1", o, 1, "rollback-verify", "stable", "--out", V)
    put(o, "stable", rb)
    expect("rollback-verify → 0", o, 0, "rollback-verify", "stable", "--out", V)
    expect("回滚后 gate → 2（本卡停止）", o, 2, "gate", "stable", "--out", V)
    expect("回滚后 status → 停", o, 0, "status", "--out", V, pred=lambda j: j.get("next") == "停：stable 已回滚")
    expect("回滚后 report → 1", o, 1, "report", "--out", V)


def scenario_readback_watch(root, pd):
    o, V, new, rb = prepared(root, pd)
    put(o, "stable", new); put(o, "beta", new)
    expect("readback：beta 同时被动 → 3", o, 3, "readback", "stable", "--out", V)


def scenario_preflight_bad(root, pd):
    cases = {
        "outcome unchanged / pack r2-v26": dict(rows={"1.0.1": pf_row("1.0.1", outcome="unchanged", pack="r2-v26")}),
        "localPack 不对": dict(rows={"1.0.2": pf_row("1.0.2", localPack="r2-v24")}),
        "channel dev": dict(rows={"0.8.0": pf_row("0.8.0", channel="dev")}),
        "mode local": dict(rows={"1.0.3": pf_row("1.0.3", mode="local")}),
        "catalogSha256 不对": dict(rows={"1.0.3-detail": pf_row("1.0.3-detail", catalogSha256="0" * 64)}),
        "guideSentences 607": dict(rows={"1.0.3": pf_row("1.0.3", guideSentences=607)}),
        "problems 非空": dict(rows={"0.8.0": pf_row("0.8.0", problems=["x"])}),
        "没有 All tests passed": dict(passed=False),
        "FLUTTER_EXIT 1": dict(exit_=1),
        "日志顺序反了": dict(order=tuple(reversed(SDKS))),
        "sdk 字段不对": dict(rows={"1.0.1": pf_row("1.0.1", sdk="1.0.2")}),
    }
    for i, (name, kw) in enumerate(cases.items()):
        r = os.path.join(root, f"c{i}"); os.makedirs(r)
        o, V, new, rb = prepared(r, pd)
        put(o, "stable", new)
        c, j = run(o, "readback", "stable", "--out", V); assert c == 0, j
        expect(f"preflight 不过（{name}）→ 3", o, 3, "preflight", "stable", "--out", V, "--log", *write_logs(os.path.join(r, "L"), **kw),
               pred=lambda j: j.get("next") == "rollback stable")
        if i == 0:
            expect("preflight 失败后 status → rollback stable", o, 0, "status", "--out", V, pred=lambda j: j.get("next") == "rollback stable")
            put(o, "stable", rb)
            expect("preflight 失败回滚 → rollback-verify 0", o, 0, "rollback-verify", "stable", "--out", V)
    # 混入两种不同的 FINGERS_PREFLIGHT 行
    r = os.path.join(root, "cmix"); os.makedirs(r)
    o, V, new, rb = prepared(r, pd); put(o, "stable", new); run(o, "readback", "stable", "--out", V)
    logs = write_logs(os.path.join(r, "L"))
    with open(logs[2], "ab") as f: f.write(("FINGERS_PREFLIGHT " + json.dumps(pf_row("1.0.2", outcome="unchanged")) + "\n").encode())
    expect("preflight：日志里两种不同结果 → 3", o, 3, "preflight", "stable", "--out", V, "--log", *logs)


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--pack-dir"); a = ap.parse_args()
    tmp = tempfile.mkdtemp(prefix="ptr29-test-")
    try:
        pd = a.pack_dir
        if not pd:
            pd = os.path.join(tmp, "pack"); os.makedirs(os.path.join(pd, "catalog"))
            for k in ("catalog.json", "catalog/catalog.json"):
                req = urllib.request.Request("https://media.uuugk.win/pack/r2-v29/" + k, headers={"User-Agent": "curl/8.5.0"})
                open(os.path.join(pd, k), "wb").write(urllib.request.urlopen(req, timeout=120).read())
        check("pack-dir = 线上 r2-v29 原字节", sha(open(os.path.join(pd, "catalog.json"), "rb").read()) == CAT_SHA)
        import py_compile
        try: py_compile.compile(TOOL, doraise=True); check("pointer_r2v29_stable.py 语法编译", True)
        except Exception as e: check("pointer_r2v29_stable.py 语法编译", False, str(e))
        c, j = run(os.path.join(tmp, "empty"), "--help"); check("pointer_r2v29_stable.py import / --help", c == 0, j)
        for n, fn in (("happy", scenario_happy), ("prepare_bad", scenario_prepare_bad), ("gate_watch", scenario_gate_watch),
                      ("readback_bad", scenario_readback_bad), ("readback_watch", scenario_readback_watch), ("preflight_bad", scenario_preflight_bad)):
            r = os.path.join(tmp, n); os.makedirs(r)
            try: fn(r, pd)
            except Exception as e: check(f"{n} 场景异常", False, f"{type(e).__name__}: {e}")
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    failed = [{"name": n, "info": i} for n, ok, i in results if not ok]
    print(json.dumps({"passed": len(results) - len(failed), "total": len(results), "failed": failed}, ensure_ascii=False))
    sys.exit(0 if not failed else 1)


if __name__ == "__main__": main()
