#!/usr/bin/env python3
"""pointer_vfx.py（r2-v25 切 beta / stable）的沙箱自测：不联网、不写任何线上对象。照 test_publish.py 的写法。

    python3 tools/vision-fix-r1/publish/test_pointer.py [--keep <dir>] [--seed-live <dir>]

用 build_r2_v25.py --dry-run 生成真实结构的 r2-v25 草稿目录当作「已发布的 r2-v25」，造一个模拟 $P / $W 和一个本地「线上」目录
（VFX_PTR_ORIGIN，pack/channels/{dev,beta,stable}.json + pack/r2-v25/ 目录）；beta/stable 初值 = base-r2-v24 夹具原字节
（--seed-live 给出时改用该目录里只读 GET 下来的线上 beta.json / stable.json，必须仍与夹具同字节）。「写指针」= 把文件复制进本地线上目录。
场景：
  1. 正常：prepare → gate/写/readback/四版预检 beta → stable 同样 → report 全通过；新指针只改 5 个键（plans、min_sdk、schema 原样）。
  2. 反例 dev 还不是 v25：prepare 退出 1，不写 state。
  3. 反例 beta 被改过：prepare 前被改 → 退出 1；prepare 后、写之前被改 → gate 退出 1。
  4. 反例预检失败触发回滚：渠道读成 dev / 缺 VFX_PREFLIGHT 行 / FLUTTER_EXIT 1 / sdk 顺序错 → 退出 3；之后 gate 拒绝（3）、
     写回回滚原文 → rollback-verify 0 → status 停、gate stable 拒绝（2）；stable 预检失败只回滚 stable，beta 保持 v25。回读不对（写错字节）→ 退出 3。
  5. 反例不允许的键被修改：channels/beta.json 改 min_sdk / plans / 加键 → gate 退出 1。
  6. 续跑幂等：再 prepare 退出 2；已写的渠道 gate 退出 4（跳过写）；readback / preflight / report 重跑结果不变；stable 先于 beta → gate 退出 2。
最后一行打印 JSON {"ok", "passed", "failed": [...]}；全部通过退出码 0。
"""
import argparse, hashlib, json, os, shutil, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
sys.path.insert(0, HERE)
import gitbytes  # noqa: E402
import pointer_vfx as PV  # noqa: E402
PY = sys.executable
T = "pointer_vfx.py"


def sha(b): return hashlib.sha256(b).hexdigest()


def rd(p): return open(p, "rb").read()


def wr(p, b):
    os.makedirs(os.path.dirname(p), exist_ok=True); open(p, "wb").write(b)


class Env:
    def __init__(self, root, draft, seed):
        self.root = root
        self.P, self.W, self.O, self.V = (os.path.join(root, x) for x in ("P", "W", "origin", "V"))
        cat = rd(os.path.join(draft, "catalog.draft.json")); sem = rd(os.path.join(draft, "catalog", "catalog.json"))
        self.v24 = gitbytes.blob(os.path.join(HERE, "base-r2-v24", "dev-pointer.json"))
        self.v23 = {ch: gitbytes.blob(os.path.join(HERE, "base-r2-v24", f"{ch}-pointer.json")) for ch in ("beta", "stable")}
        if seed:
            for ch in ("beta", "stable"):
                b = rd(os.path.join(seed, f"{ch}.json"))
                if b != self.v23[ch]: raise SystemExit(f"--seed-live {ch}.json 与 base-r2-v24 夹具不同")
                self.v23[ch] = b
        d = json.loads(self.v24)
        d.update({"pack": "r2-v25", "catalog": "https://media.uuugk.win/pack/r2-v25/catalog.json", "catalog_sha256": sha(cat),
                  "catalog_bytes": len(cat), "published_at": "2026-11-24T20:00:00+08:00"})
        self.dev25 = PV.ptr_bytes(d)
        wr(os.path.join(self.P, "catalog.json"), cat); wr(os.path.join(self.P, "catalog", "catalog.json"), sem)
        wr(os.path.join(self.P, "channels", "dev.json"), self.dev25); wr(os.path.join(self.P, "channels", "dev.rollback.json"), self.v24)
        wr(os.path.join(self.P, "report.json"), json.dumps({"catalog": {"sha256": sha(cat), "bytes": len(cat)},
                                                            "semantic": {"sha256": sha(sem), "bytes": len(sem)},
                                                            "pointerFile": {"sha256": sha(self.dev25), "bytes": len(self.dev25)}}).encode())
        wr(os.path.join(self.W, "pointer-rollback.json"), self.v24)
        wr(os.path.join(self.O, "pack/r2-v25/catalog.json"), cat); wr(os.path.join(self.O, "pack/r2-v25/catalog/catalog.json"), sem)
        self.put("dev", self.dev25)
        for ch in ("beta", "stable"): self.put(ch, self.v23[ch])

    def put(self, ch, b): wr(os.path.join(self.O, f"pack/channels/{ch}.json"), b)
    def live(self, ch): return rd(os.path.join(self.O, f"pack/channels/{ch}.json"))

    def run(self, *a):
        env = dict(os.environ, VFX_PTR_ORIGIN=self.O)
        p = subprocess.run([PY, os.path.join(HERE, T), *a], cwd=ROOT, capture_output=True, text=True, env=env)
        last = (p.stdout.strip().splitlines() or [""])[-1]
        try: j = json.loads(last)
        except Exception: j = {"raw": last, "stderr": p.stderr[-600:]}
        return p.returncode, j

    def prepare(self): return self.run("prepare", "--out", self.V, "--pack-dir", self.P, "--work-dir", self.W, "--published-at", "2026-11-24T21:00:00+08:00")

    def log(self, name, sdk, ch, ok=True, /, **over):
        j = {"mode": "online", "channel": ch, "sdk": sdk, "localPack": "r2-v24", "outcome": "updated", "events": [], "pack": "r2-v25",
             "catalogSha256": json.loads(self.dev25)["catalog_sha256"], "catalogBytes": json.loads(self.dev25)["catalog_bytes"],
             "aiCatalogProblems": 0, "actions": 285, "untouchedFieldDiff": 0, "otherFieldDiff": 0, "changedMediaFiles": 60, "badMediaFiles": 0,
             "voiceGuideActions": 285, "noVoiceGuide": [], "guideSentences": 576, "missingClips": 0, "textMismatch": 0, "problems": []}
        j.update({k: v for k, v in over.items() if not k.startswith("_")})
        body = ("" if over.get("_noline") else f"VFX_PREFLIGHT {json.dumps(j, ensure_ascii=False)}\n") + \
               ("00:09 +1: All tests passed!\nFLUTTER_EXIT 0\n" if ok else "00:09 +0 -1: Some tests failed.\nFLUTTER_EXIT 1\n")
        p = os.path.join(self.root, "logs", f"{name}-{sdk}.log"); wr(p, body.encode("utf-16") if over.get("_utf16") else body.encode())
        return p

    def logs(self, ch, tag="ok", bad=None, **over):
        out = []
        for s in PV.SDKS:
            o = dict(over) if (bad is None or s == bad) else {k: v for k, v in over.items() if k == "_utf16"}
            out.append(self.log(f"{ch}-{tag}", s, ch, o.pop("_ok", True), **o))
        return out

    def switch(self, ch, logs=None):
        r = [self.run("gate", ch, "--out", self.V)]
        if r[-1][0] == 0: self.put(ch, rd(os.path.join(self.V, "channels", f"{ch}.json")))
        r.append(self.run("readback", ch, "--out", self.V))
        r.append(self.run("preflight", ch, "--out", self.V, "--log", *(logs or self.logs(ch))))
        return r


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--keep"); ap.add_argument("--seed-live"); ap.add_argument("--draft")
    a = ap.parse_args()
    tmp = a.keep or tempfile.mkdtemp(prefix="ptr-vfx-")
    if os.path.isdir(tmp): shutil.rmtree(tmp)
    os.makedirs(tmp)
    draft = a.draft or os.path.join(tmp, "draft")
    if not a.draft:
        head = subprocess.run(["git", "rev-parse", "HEAD"], cwd=ROOT, capture_output=True, text=True).stdout.strip()
        p = subprocess.run([PY, os.path.join(HERE, "build_r2_v25.py"), "--dry-run", "--out", draft, "--source-commit", head], cwd=ROOT, capture_output=True, text=True)
        if p.returncode: print(p.stdout[-800:], p.stderr[-800:]); sys.exit(1)
    passed, failed = [], []

    def ck(name, cond, info=None):
        (passed if cond else failed).append(name if cond else f"{name}: {json.dumps(info, ensure_ascii=False)[:400]}")

    n = [0]

    def env():
        n[0] += 1; return Env(os.path.join(tmp, f"e{n[0]}"), draft, a.seed_live)

    # 1 + 6 正常 + 续跑
    e = env(); c, j = e.prepare(); ck("prepare ok", c == 0 and j["ok"], j)
    for ch in ("beta", "stable"):
        nb, ob = json.loads(rd(os.path.join(e.V, "channels", f"{ch}.json"))), json.loads(e.v23[ch])
        ck(f"{ch} 新指针只改 5 个键", {k for k in set(nb) | set(ob) if nb.get(k) != ob.get(k)} == set(PV.KEYS) and nb["plans"] == ob["plans"]
           and nb["min_sdk"] == ob["min_sdk"] and nb["catalog_sha256"] == json.loads(e.dev25)["catalog_sha256"] and nb["pack"] == "r2-v25", nb)
        ck(f"{ch} 回滚原文 = r2-v23 原字节", rd(os.path.join(e.V, "rollback", f"{ch}.json")) == e.v23[ch])
    ck("dev 回滚原文 = r2-v24 原字节", rd(os.path.join(e.V, "rollback", "dev.json")) == e.v24)
    ck("stable 先于 beta 被拒（2）", e.run("gate", "stable", "--out", e.V)[0] == 2)
    c, j = e.prepare(); ck("再 prepare 拒绝（2）", c == 2, j)
    r = e.switch("beta"); ck("beta gate/readback/preflight 0", [x[0] for x in r] == [0, 0, 0], r)
    ck("beta 已切后 status next = gate stable", e.run("status", "--out", e.V)[1].get("next") == "gate stable")
    c, j = e.run("gate", "beta", "--out", e.V); ck("续跑：beta 已写 gate 退出 4", c == 4, j)
    ck("续跑：beta readback 重跑 0、仍 done", e.run("readback", "beta", "--out", e.V)[0] == 0 and json.load(open(os.path.join(e.V, "state.json")))["channels"]["beta"]["phase"] == "done")
    ck("续跑：beta preflight 重跑跳过 0", e.run("preflight", "beta", "--out", e.V, "--log", *e.logs("beta", "x", bad="1.0.1", channel="dev"))[0] == 0)
    c, j = e.run("readback", "stable", "--out", e.V); ck("stable 未写 readback 退出 1", c == 1, j)
    r = e.switch("stable"); ck("stable gate/readback/preflight 0", [x[0] for x in r] == [0, 0, 0], r)
    c, j = e.run("report", "--out", e.V)
    ck("report 全通过", c == 0 and j["channels"]["beta"]["pack"] == "r2-v25" and j["channels"]["stable"]["pack"] == "r2-v25"
       and j["channels"]["dev"]["pack"] == "r2-v25" and j["channels"]["beta"]["before"] == PV.BETA_V23_SHA, j)
    ck("status next = report", e.run("status", "--out", e.V)[1].get("next") == "report")
    e2 = env(); e2.prepare(); r2 = e2.switch("beta", logs=e2.logs("beta", "u16", _utf16=True))
    ck("UTF-16 日志（PowerShell 5 Tee）也能判定通过", [x[0] for x in r2] == [0, 0, 0], r2)
    ck("续跑：stable 已写 gate 退出 4", e.run("gate", "stable", "--out", e.V)[0] == 4)
    ck("report 重跑相同", e.run("report", "--out", e.V) == (c, j))

    # 2 dev 还不是 v25
    e = env(); e.put("dev", e.v24); c, j = e.prepare()
    ck("dev 还不是 v25 → prepare 1", c == 1 and any("dev 还不是" in x for x in j.get("problems", [])) and not os.path.exists(os.path.join(e.V, "state.json")), j)
    e = env(); os.remove(os.path.join(e.O, "pack/r2-v25/catalog.json")); c, j = e.prepare(); ck("r2-v25 目录读不到 → prepare 1", c == 1, j)
    e = env(); wr(os.path.join(e.W, "pointer-rollback.json"), e.dev25); c, j = e.prepare(); ck("dev 回滚原文不是 r2-v24 → prepare 1", c == 1, j)

    # 3 beta 被改过
    e = env(); b = json.loads(e.v23["beta"]); b["published_at"] = "2026-11-24T18:00:00+08:00"; e.put("beta", PV.ptr_bytes(b))
    c, j = e.prepare(); ck("beta 被改过 → prepare 1", c == 1 and any("beta" in x for x in j.get("problems", [])), j)
    e = env(); e.prepare(); e.put("beta", e.v23["beta"].replace(b"r2-v23", b"r2-v22")); c, j = e.run("gate", "beta", "--out", e.V)
    ck("prepare 后 beta 被改 → gate 1", c == 1, j)
    e = env(); e.prepare(); e.put("stable", e.v23["stable"] + b" "); ck("切 beta 前 stable 被改 → gate 1", e.run("gate", "beta", "--out", e.V)[0] == 1)

    # 4 预检失败触发回滚
    for tag, kw in (("channel-dev", {"bad": "1.0.2", "channel": "dev"}), ("noline", {"bad": "0.8.0", "_noline": True}),
                    ("exit1", {"bad": "1.0.3", "_ok": False}), ("pack-v24", {"bad": "1.0.1", "pack": "r2-v24"}),
                    ("diff", {"bad": "1.0.2", "otherFieldDiff": 2}), ("sdk-order", {"bad": "0.8.0", "sdk": "1.0.1"})):
        e = env(); e.prepare()
        r = e.switch("beta", logs=e.logs("beta", tag, **kw))
        ck(f"预检失败[{tag}] → 3", [x[0] for x in r] == [0, 0, 3] and r[2][1].get("next") == "rollback beta", r[2])
        ck(f"预检失败[{tag}] 后 gate beta 拒绝 3", e.run("gate", "beta", "--out", e.V)[0] == 3)
        ck(f"预检失败[{tag}] status = rollback beta", e.run("status", "--out", e.V)[1].get("next") == "rollback beta")
        ck(f"预检失败[{tag}] 未回滚时 rollback-verify 1", e.run("rollback-verify", "beta", "--out", e.V)[0] == 1)
        e.put("beta", rd(os.path.join(e.V, "rollback", "beta.json")))
        c, j = e.run("rollback-verify", "beta", "--out", e.V)
        ck(f"预检失败[{tag}] 回滚后核对 0、线上 = r2-v23 原字节", c == 0 and e.live("beta") == e.v23["beta"], j)
        ck(f"预检失败[{tag}] 回滚后 stable 拒绝 2、status 停", e.run("gate", "stable", "--out", e.V)[0] == 2
           and e.run("status", "--out", e.V)[1].get("next", "").startswith("停"))
    e = env(); e.prepare(); e.switch("beta")
    r = e.switch("stable", logs=e.logs("stable", "bad", bad="1.0.1", outcome="upToDate"))
    ck("stable 预检失败 → 3", [x[0] for x in r] == [0, 0, 3], r)
    e.put("stable", rd(os.path.join(e.V, "rollback", "stable.json")))
    ck("stable 只回滚 stable，beta 保持 v25", e.run("rollback-verify", "stable", "--out", e.V)[0] == 0 and e.live("beta") == rd(os.path.join(e.V, "channels", "beta.json"))
       and e.live("stable") == e.v23["stable"])
    ck("stable 回滚后 report 不通过（1）", e.run("report", "--out", e.V)[0] == 1)
    e = env(); e.prepare(); e.run("gate", "beta", "--out", e.V); e.put("beta", rd(os.path.join(e.V, "channels", "beta.json")).replace(b"\n}", b"}"))
    c, j = e.run("readback", "beta", "--out", e.V); ck("回读字节不对 → 3", c == 3 and j.get("next") == "rollback beta", j)
    ck("回读失败后预检拒绝 2", e.run("preflight", "beta", "--out", e.V, "--log", *e.logs("beta"))[0] == 2)
    e.put("beta", e.v23["beta"]); ck("回读失败 → 回滚核对 0", e.run("rollback-verify", "beta", "--out", e.V)[0] == 0)

    # 5 不允许的键被修改
    for tag, f in (("min_sdk", lambda d: d.update(min_sdk="1.0.2")), ("plans", lambda d: d["plans"].update(version="x")),
                   ("加键", lambda d: d.update(extra=1)), ("删 plans", lambda d: d.pop("plans")), ("schema", lambda d: d.update(schema=2))):
        e = env(); e.prepare(); p = os.path.join(e.V, "channels", "beta.json"); d = json.loads(rd(p)); f(d); wr(p, PV.ptr_bytes(d))
        c, j = e.run("gate", "beta", "--out", e.V); ck(f"不允许的键[{tag}] → gate 1", c == 1 and e.live("beta") == e.v23["beta"], j)
    ck("key_problems: 只改 5 键无问题", PV.key_problems(e.v23["beta"], rd(os.path.join(env().V if False else e.V, "rollback", "beta.json"))) == [])
    d = json.loads(e.v23["beta"]); d["plans"]["sha256"] = "0" * 64
    ck("key_problems: plans 被改报出", any("plans" in x for x in PV.key_problems(e.v23["beta"], PV.ptr_bytes(d))))

    out = {"ok": not failed, "passed": len(passed), "failed": failed, "dir": tmp}
    if not a.keep and not failed: shutil.rmtree(tmp, ignore_errors=True)
    print(json.dumps(out, ensure_ascii=False)); sys.exit(0 if out["ok"] else 1)


if __name__ == "__main__": main()
