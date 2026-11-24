#!/usr/bin/env python3
"""r2-v25 切 beta / stable 的指针工具（卡 POINTER-VFX-R1-BETA-STABLE.md 用）。取数、退避、结构核对复用 verify_vfx_media.py（同 r2-v24 / r2-v25 发布卡），
指针写法复用 build_r2_v25.py（该渠道线上原文 dict 原样，只换 5 个键；json indent 2 + 末尾换行；catalog_pointer.validate_catalog_pointer 校验）。

本脚本**不写任何线上对象**：指针由渲染机用与 PUBLISH-VFX-R1 J 步写 dev 相同的方式写；本脚本只做写前门禁、写后回读、预检判定、回滚核对和状态记录。
状态文件：<out>/state.json（续跑依据）。线上原文与要写的新指针都在 <out> 里（下面 $V）。

  # 前置检查 + 生成 beta/stable 新指针与三个渠道的回滚原文（只读线上；<out>/state.json 已存在就拒绝，改用 status）：
  python pointer_vfx.py prepare --out $V --pack-dir $P --work-dir $W
  # 写某渠道之前的门禁（顺序、该渠道线上仍是原文、要写的文件没被改、dev 仍是 r2-v25）：
  python pointer_vfx.py gate beta|stable --out $V
  # 写完后回读（该渠道 = 新指针原字节；dev 仍 r2-v25；另一个渠道符合顺序；新目录可读且 SHA 对）：
  python pointer_vfx.py readback beta|stable --out $V
  # 四版 SDK 线上预检结果判定（四个日志按 0.8.0 / 1.0.1 / 1.0.2 / 1.0.3 顺序）：
  python pointer_vfx.py preflight beta|stable --out $V --log l1 l2 l3 l4
  # 写回回滚原文后核对：
  python pointer_vfx.py rollback-verify beta|stable --out $V
  # 续跑：看当前状态与下一步；最终回报：
  python pointer_vfx.py status --out $V
  python pointer_vfx.py report --out $V

退出码：0 通过；1 核对不过（停下，不写）；2 拒绝（顺序不对 / 已准备 / 已回滚 / 用法）；
3 必须回滚该渠道（回读或预检不过）；4 gate：该渠道已经是新指针（续跑：跳过写入，直接 readback）。
最后一行打印 JSON（ok、cmd、channel、next…）。
测试与干跑：环境变量 VFX_PTR_ORIGIN=<本地目录> 时从该目录读「线上」对象（不联网），见 test_pointer.py。
"""
import argparse, hashlib, json, os, re, sys, time

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.join(ROOT, "tools", "app-pack"))
import gitbytes  # noqa: E402
import verify_vfx_media as V  # noqa: E402  fetch（退避规则）与 structure（r2-v25 目录结构核对）
from catalog_pointer import default_published_at, published_at, validate_catalog_pointer  # noqa: E402

PACK = "r2-v25"
ORIGIN = V.ORIGIN
CHANNELS = ("beta", "stable")          # 固定顺序
KEYS = ("pack", "catalog", "catalog_sha256", "catalog_bytes", "published_at")   # 只允许改这 5 个键
# 写死的线上原字节 SHA（2026-11-24 17:3x 与 17:52 两次只读核过）
DEV_V24_SHA = "90a040015243337096e11e985c3f1a54848baf853dc567bd94b2715a4f0a24c2"     # dev → r2-v24，551 B（= base-r2-v24/dev-pointer.json）
BETA_V23_SHA = "607fe216c277f5edd1ef349f48ae75c265ae70b85feaa14c03256d955345e5bd"    # beta → r2-v23，551 B（= base-r2-v24/beta-pointer.json）
STABLE_V23_SHA = BETA_V23_SHA                                                          # stable 与 beta 原字节相同
BEFORE_SHA = {"dev": DEV_V24_SHA, "beta": BETA_V23_SHA, "stable": STABLE_V23_SHA}
SDKS = ("0.8.0", "1.0.1", "1.0.2", "1.0.3")
EXPECT_PF = {"mode": "online", "outcome": "updated", "pack": PACK, "localPack": "r2-v24", "actions": 285, "untouchedFieldDiff": 0,
             "otherFieldDiff": 0, "changedMediaFiles": 63, "badMediaFiles": 0, "missingClips": 0, "textMismatch": 0, "guideSentences": 576}


def sha(b): return hashlib.sha256(b).hexdigest()


def out(ok, code, **kw):
    print(json.dumps({"ok": ok, **kw}, ensure_ascii=False)); sys.exit(code)


def get(key, method="GET"):
    """(状态码, 正文, 错误)。VFX_PTR_ORIGIN 指向本地目录时读本地（测试 / 干跑）。"""
    loc = os.environ.get("VFX_PTR_ORIGIN")
    if loc:
        p = os.path.join(loc, key)
        if not os.path.isfile(p): return 404, None, "HTTP 404"
        return 200, (open(p, "rb").read() if method == "GET" else b""), None
    st, b, err = V.fetch(ORIGIN + key, method); time.sleep(0.2)
    return st, b, err


def live(ch):
    st, b, err = get(f"pack/channels/{ch}.json")
    if b is None: out(False, 1, error=f"读不到 {ch} 指针 {st or err}（网络：按退避已重试 6 次；稍后同一条命令重跑）")
    return b


def ptr_bytes(d): return (json.dumps(d, ensure_ascii=False, indent=2) + "\n").encode()


def key_problems(before_b, after_b):
    """after 相对 before：除 5 个键外必须逐键相同（键集合也相同）。"""
    a, b = json.loads(before_b), json.loads(after_b)
    probs = [f"不允许改的键 {k}" for k in sorted(set(a) | set(b)) if k not in KEYS and a.get(k, "<缺>") != b.get(k, "<缺>")]
    probs += [f"缺键 {k}" for k in KEYS if k not in b]
    try: validate_catalog_pointer(b)
    except Exception as e: probs.append(f"指针不合法：{e}")
    return probs


class St:
    def __init__(self, d):
        self.d = d; self.p = os.path.join(d, "state.json")
        if not os.path.isfile(self.p): out(False, 2, error=f"{self.p} 不存在：先 prepare")
        self.s = json.load(open(self.p, encoding="utf-8"))

    def f(self, rel): return open(os.path.join(self.d, rel), "rb").read()
    def new(self, ch): return self.f(f"channels/{ch}.json")
    def rb(self, ch): return self.f(f"rollback/{ch}.json")
    def dev(self): return self.f("expected/dev.json")
    def phase(self, ch): return self.s["channels"][ch]["phase"]

    def set(self, ch, **kw):
        self.s["channels"][ch].update(kw); self.s["channels"][ch]["updatedAt"] = default_published_at()
        tmp = self.p + ".tmp"
        open(tmp, "w", encoding="utf-8", newline="\n").write(json.dumps(self.s, ensure_ascii=False, indent=1) + "\n"); os.replace(tmp, self.p)

    def files_ok(self, ch):
        """本地文件没被改：新指针 / 回滚 / dev 期望值 SHA = state 里记下的；新指针只改 5 个键。"""
        c = self.s["channels"][ch]; probs = []
        if sha(self.new(ch)) != c["afterSha256"]: probs.append(f"channels/{ch}.json 与 prepare 时不同")
        if sha(self.rb(ch)) != c["beforeSha256"] or c["beforeSha256"] != BEFORE_SHA[ch]: probs.append(f"rollback/{ch}.json 不是 r2-v23 原字节")
        if sha(self.rb("dev")) != DEV_V24_SHA: probs.append("rollback/dev.json 不是 r2-v24 原字节")
        if sha(self.dev()) != self.s["dev"]["sha256"]: probs.append("expected/dev.json 与 prepare 时不同")
        probs += [f"{ch}: {x}" for x in key_problems(self.rb(ch), self.new(ch))]
        return probs


def cmd_prepare(a):
    sp = os.path.join(a.out, "state.json")
    if os.path.exists(sp): out(False, 2, cmd="prepare", error=f"{sp} 已存在（已 prepare 过）：不覆盖，用 status 看下一步")
    probs = []
    P, W = a.pack_dir, a.work_dir
    try:
        devb = open(os.path.join(P, "channels", "dev.json"), "rb").read()
        rep = json.load(open(os.path.join(P, "report.json"), encoding="utf-8"))
        catb_local = open(os.path.join(P, "catalog.json"), "rb").read()
        rbdev = open(os.path.join(W, "pointer-rollback.json"), "rb").read()
    except OSError as e: out(False, 1, cmd="prepare", error=f"缺 PUBLISH-VFX-R1 产物：{e}")
    dev = json.loads(devb)
    if dev.get("pack") != PACK: probs.append(f"$P/channels/dev.json pack {dev.get('pack')} ≠ {PACK}")
    cat = rep.get("catalog") or {}
    if not (dev.get("catalog_sha256") == cat.get("sha256") == sha(catb_local) and dev.get("catalog_bytes") == cat.get("bytes") == len(catb_local)):
        probs.append("$P/channels/dev.json、report.json、catalog.json 三处 SHA/字节数不一致")
    if (rep.get("pointerFile") or {}).get("sha256") not in (None, sha(devb)): probs.append("$P/channels/dev.json 与 report.json pointerFile SHA 不同")
    if sha(rbdev) != DEV_V24_SHA: probs.append(f"$W/pointer-rollback.json SHA {sha(rbdev)[:12]} ≠ r2-v24 原字节 {DEV_V24_SHA[:12]}")
    if gitbytes.blob(os.path.join(HERE, "base-r2-v24", "dev-pointer.json")) != rbdev: probs.append("$W/pointer-rollback.json 与 base-r2-v24/dev-pointer.json 不同")
    # 线上 dev 必须已是 PUBLISH-VFX-R1 产出的 r2-v25 原字节
    ldev = live("dev")
    if ldev != devb:
        p = (json.loads(ldev) or {}).get("pack")
        probs.append(f"线上 dev 还不是 PUBLISH-VFX-R1 的 r2-v25（线上 pack {p}，SHA {sha(ldev)[:12]}，应 {sha(devb)[:12]}）")
    # 线上 r2-v25 目录可读，SHA/字节数 = dev 指针；结构核对（verify_vfx_media.structure）；semantic 目录 = report
    st, catb, err = get(f"pack/{PACK}/catalog.json")
    if catb is None: probs.append(f"线上 pack/{PACK}/catalog.json 读不到（{st or err}）")
    else:
        if sha(catb) != dev.get("catalog_sha256") or len(catb) != dev.get("catalog_bytes"): probs.append(f"线上 {PACK} 目录 {len(catb)}/{sha(catb)[:12]} ≠ dev 指针")
        sp_ = []; V.structure(json.loads(catb), sp_); probs += [f"目录结构：{x}" for x in sp_[:20]]
    st, semb, err = get(f"pack/{PACK}/catalog/catalog.json")
    if semb is None: probs.append(f"线上 pack/{PACK}/catalog/catalog.json 读不到（{st or err}）")
    elif (rep.get("semantic") or {}).get("sha256") not in (None, sha(semb)): probs.append("线上 semantic 目录 SHA ≠ report.json")
    # beta / stable 仍是 r2-v23 原字节
    raws = {}
    for ch in CHANNELS:
        raws[ch] = live(ch)
        want = gitbytes.blob(os.path.join(HERE, "base-r2-v24", f"{ch}-pointer.json"))
        if sha(raws[ch]) != BEFORE_SHA[ch] or raws[ch] != want:
            probs.append(f"线上 {ch} 不是 r2-v23 原字节（SHA {sha(raws[ch])[:12]}，pack {json.loads(raws[ch]).get('pack')}），有人动过 {ch}")
    if probs: out(False, 1, cmd="prepare", problemCount=len(probs), problems=probs)
    news = {}
    for ch in CHANNELS:
        d = json.loads(raws[ch])          # 该渠道线上原文（plans、min_sdk… 原样）
        d.update({k: dev[k] for k in KEYS[:4]}); d["published_at"] = a.published_at
        news[ch] = ptr_bytes(d)
        kp = key_problems(raws[ch], news[ch])
        if kp: out(False, 1, cmd="prepare", problems=kp)
    for sub in ("channels", "rollback", "expected"): os.makedirs(os.path.join(a.out, sub), exist_ok=True)
    w = lambda rel, b: open(os.path.join(a.out, rel), "wb").write(b)
    for ch in CHANNELS: w(f"channels/{ch}.json", news[ch]); w(f"rollback/{ch}.json", raws[ch])
    w("rollback/dev.json", rbdev); w("expected/dev.json", devb)
    s = {"pack": PACK, "preparedAt": default_published_at(), "publishedAt": a.published_at,
         "catalog": {"sha256": dev["catalog_sha256"], "bytes": dev["catalog_bytes"]},
         "dev": {"sha256": sha(devb), "rollbackSha256": DEV_V24_SHA, "rollback": "rollback/dev.json"},
         "channels": {ch: {"phase": "pending", "beforeSha256": sha(raws[ch]), "beforePack": json.loads(raws[ch])["pack"],
                           "afterSha256": sha(news[ch]), "afterBytes": len(news[ch]), "preflight": None} for ch in CHANNELS}}
    open(os.path.join(a.out, "state.json"), "w", encoding="utf-8", newline="\n").write(json.dumps(s, ensure_ascii=False, indent=1) + "\n")
    out(True, 0, cmd="prepare", dev=sha(devb), catalog=s["catalog"],
        channels={ch: {"before": s["channels"][ch]["beforeSha256"], "after": s["channels"][ch]["afterSha256"]} for ch in CHANNELS}, next="gate beta")


def common(S, ch):
    if S.phase(ch) == "rolled-back": out(False, 2, channel=ch, error=f"{ch} 已回滚，本卡停止；等 hark-sk")
    probs = S.files_ok(ch)
    if live("dev") != S.dev(): probs.append("线上 dev 已不是 r2-v25（PUBLISH-VFX-R1 写的那份）")
    return probs


def cmd_gate(a):
    S = St(a.out); ch = a.channel; probs = common(S, ch)
    if S.phase(ch) in ("readback-failed", "preflight-failed"): out(False, 3, cmd="gate", channel=ch, error=f"{ch} 处于 {S.phase(ch)}，先回滚", next=f"rollback {ch}")
    if ch == "stable" and S.phase("beta") != "done": out(False, 2, cmd="gate", channel=ch, error="beta 还没切完并通过预检，不能切 stable")
    if ch == "beta" and live("stable") != S.rb("stable"): probs.append("stable 在切 beta 之前已被改动")
    cur = live(ch)
    if probs: out(False, 1, cmd="gate", channel=ch, problems=probs)
    if cur == S.new(ch): out(True, 4, cmd="gate", channel=ch, note=f"{ch} 已是新指针，跳过写入", next=f"readback {ch}")
    if cur != S.rb(ch): out(False, 1, cmd="gate", channel=ch, problems=[f"线上 {ch} 既不是 r2-v23 原文也不是新指针（SHA {sha(cur)[:12]}）"])
    out(True, 0, cmd="gate", channel=ch, write=f"channels/{ch}.json", sha256=S.s["channels"][ch]["afterSha256"], next=f"写 pack/channels/{ch}.json 后 readback {ch}")


def cmd_readback(a):
    S = St(a.out); ch = a.channel; probs = common(S, ch)
    if S.phase(ch) in ("readback-failed", "preflight-failed"): out(False, 3, cmd="readback", channel=ch, next=f"rollback {ch}")
    if probs: out(False, 1, cmd="readback", channel=ch, problems=probs)
    cur = live(ch); bad = []
    if cur == S.rb(ch): out(False, 1, cmd="readback", channel=ch, problems=[f"线上 {ch} 仍是 r2-v23 原文（还没写或没生效）"])
    if cur != S.new(ch): bad.append(f"线上 {ch} 不是新指针原字节（SHA {sha(cur)[:12]}，应 {S.s['channels'][ch]['afterSha256'][:12]}）")
    other = "stable" if ch == "beta" else "beta"
    want_other = S.rb("stable") if ch == "beta" else S.new("beta")
    if live(other) != want_other: bad.append(f"线上 {other} 与预期不同")
    st, catb, err = get(f"pack/{PACK}/catalog.json")
    if catb is None or sha(catb) != S.s["catalog"]["sha256"]: bad.append(f"按新指针读 {PACK} 目录失败或 SHA 不对（{st or err}）")
    if bad:
        S.set(ch, phase="readback-failed", readbackProblems=bad)
        out(False, 3, cmd="readback", channel=ch, problems=bad, next=f"rollback {ch}")
    if S.phase(ch) != "done": S.set(ch, phase="readback-ok", liveSha256=sha(cur))
    out(True, 0, cmd="readback", channel=ch, after=sha(cur), next=(f"preflight {ch}" if S.phase(ch) != "done" else "status"))


def parse_log(path):
    raw = open(path, "rb").read()   # Windows PowerShell 5 的 Tee-Object / Out-File 写 UTF-16LE（带 BOM）
    enc = "utf-16" if raw[:2] in (b"\xff\xfe", b"\xfe\xff") else "utf-8-sig"
    t = raw.decode(enc, errors="replace")
    m = [l for l in t.splitlines() if "VFX_PREFLIGHT " in l]
    j = None
    if m:
        try: j = json.loads(m[-1].split("VFX_PREFLIGHT ", 1)[1].strip())
        except Exception: j = None
    ex = re.findall(r"FLUTTER_EXIT\s+(-?\d+)", t)
    return j, ("All tests passed" in t), (int(ex[-1]) if ex else None)


def cmd_preflight(a):
    S = St(a.out); ch = a.channel
    if S.phase(ch) == "done": out(True, 0, cmd="preflight", channel=ch, note=f"{ch} 已通过，跳过", next="status")
    if S.phase(ch) != "readback-ok": out(False, 2, cmd="preflight", channel=ch, error=f"{ch} 阶段 {S.phase(ch)}，要先 readback 通过")
    if len(a.log) != 4: out(False, 2, cmd="preflight", error="要 4 个日志（0.8.0 1.0.1 1.0.2 1.0.3）")
    rows, probs = [], []
    for sdk, lp in zip(SDKS, a.log):
        try: j, passed, ex = parse_log(lp)
        except OSError as e: j, passed, ex = None, False, None; probs.append(f"{sdk}: 读不到日志 {e}")
        r = {"sdk": sdk, "log": lp, "exit": ex, "allPassed": passed}
        if j is None: probs.append(f"{sdk}: 日志里没有 VFX_PREFLIGHT 行")
        else:
            r.update({k: j.get(k) for k in ("sdk", "channel", "outcome", "pack", "catalogSha256", "problems")}); r["sdk"] = sdk
            if j.get("sdk") != sdk: probs.append(f"{sdk}: 日志 sdk = {j.get('sdk')}（日志顺序或 worktree 不对）")
            if j.get("channel") != ch: probs.append(f"{sdk}: 预检读的渠道是 {j.get('channel')}，不是 {ch}")
            for k, v in EXPECT_PF.items():
                if j.get(k) != v: probs.append(f"{sdk}: {k} = {j.get(k)} ≠ {v}")
            if j.get("catalogSha256") != S.s["catalog"]["sha256"]: probs.append(f"{sdk}: catalogSha256 ≠ 新目录")
            if j.get("problems"): probs.append(f"{sdk}: problems {j.get('problems')[:3]}")
        if not passed: probs.append(f"{sdk}: 没有 All tests passed")
        if ex != 0: probs.append(f"{sdk}: FLUTTER_EXIT = {ex}")
        rows.append(r)
    if probs:
        S.set(ch, phase="preflight-failed", preflight={"ok": False, "rows": rows, "problems": probs})
        out(False, 3, cmd="preflight", channel=ch, problems=probs[:30], next=f"rollback {ch}")
    S.set(ch, phase="done", preflight={"ok": True, "rows": rows})
    out(True, 0, cmd="preflight", channel=ch, sdks=[r["sdk"] for r in rows], next=("gate stable" if ch == "beta" else "report"))


def cmd_rollback_verify(a):
    S = St(a.out); ch = a.channel
    if S.phase(ch) not in ("readback-failed", "preflight-failed", "rolled-back"): out(False, 2, cmd="rollback-verify", channel=ch, error=f"{ch} 阶段 {S.phase(ch)}，不需要回滚")
    cur = live(ch)
    if cur != S.rb(ch): out(False, 1, cmd="rollback-verify", channel=ch, problems=[f"线上 {ch} 不是回滚原文（SHA {sha(cur)[:12]}，应 {S.s['channels'][ch]['beforeSha256'][:12]}）"])
    S.set(ch, phase="rolled-back")
    out(True, 0, cmd="rollback-verify", channel=ch, live=sha(cur), next="停：回报 hark-sk")


def nxt(S, cur):
    for ch in CHANNELS:
        ph = S.phase(ch)
        if ph == "done": continue
        if ph == "rolled-back": return f"停：{ch} 已回滚"
        if ph in ("readback-failed", "preflight-failed"): return f"rollback {ch}"
        if ph == "readback-ok": return f"preflight {ch}"
        if cur[ch] == S.new(ch): return f"readback {ch}"
        if cur[ch] == S.rb(ch): return f"gate {ch}"
        return f"停：线上 {ch} 是未知内容"
    return "report"


def cmd_status(a):
    if not os.path.isfile(os.path.join(a.out, "state.json")): out(True, 0, cmd="status", prepared=False, next="prepare")
    S = St(a.out); cur = {ch: live(ch) for ch in ("dev",) + CHANNELS}
    lab = lambda ch, b: ("r2-v25(新)" if b == (S.dev() if ch == "dev" else S.new(ch)) else "原文" if b == S.rb(ch) else f"未知 {sha(b)[:12]}")
    out(True, 0, cmd="status", prepared=True, live={ch: lab(ch, cur[ch]) for ch in cur},
        phases={ch: S.phase(ch) for ch in CHANNELS}, next=nxt(S, cur))


def cmd_report(a):
    S = St(a.out); rep = {}
    for ch in ("dev",) + CHANNELS:
        b = live(ch)
        rep[ch] = {"pack": json.loads(b).get("pack"), "sha256": sha(b)}
        if ch == "dev": rep[ch].update({"before": DEV_V24_SHA, "after": S.s["dev"]["sha256"]})
        else:
            c = S.s["channels"][ch]
            rep[ch].update({"phase": c["phase"], "before": c["beforeSha256"], "after": c["afterSha256"],
                            "preflight": ({r["sdk"]: (r.get("outcome"), r.get("pack"), r.get("channel")) for r in c["preflight"]["rows"]}
                                          if c.get("preflight") else None), "preflightOk": (c.get("preflight") or {}).get("ok")})
        rep[ch]["rollback"] = os.path.abspath(os.path.join(a.out, "rollback", f"{ch}.json"))
    allok = all(S.phase(ch) == "done" for ch in CHANNELS) and all(rep[ch]["sha256"] == rep[ch]["after"] for ch in rep)
    out(allok, 0 if allok else 1, cmd="report", channels=rep)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    p = sub.add_parser("prepare"); p.add_argument("--out", required=True); p.add_argument("--pack-dir", required=True); p.add_argument("--work-dir", required=True)
    p.add_argument("--published-at", type=published_at, default=default_published_at())
    for c in ("gate", "readback", "rollback-verify"):
        p = sub.add_parser(c); p.add_argument("channel", choices=CHANNELS); p.add_argument("--out", required=True)
    p = sub.add_parser("preflight"); p.add_argument("channel", choices=CHANNELS); p.add_argument("--out", required=True); p.add_argument("--log", nargs="+", required=True)
    for c in ("status", "report"):
        p = sub.add_parser(c); p.add_argument("--out", required=True)
    a = ap.parse_args()
    {"prepare": cmd_prepare, "gate": cmd_gate, "readback": cmd_readback, "preflight": cmd_preflight,
     "rollback-verify": cmd_rollback_verify, "status": cmd_status, "report": cmd_report}[a.cmd](a)


if __name__ == "__main__": main()
