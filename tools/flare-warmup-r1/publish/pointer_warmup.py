#!/usr/bin/env python3
"""r2-v26（Flare 练前热身 r1）切 dev → beta → stable 的指针工具（卡 POINTER-WARMUP-R1.md 用）。照 tools/vision-fix-r1/publish/pointer_vfx.py（r2-v25 切 beta/stable）改：
三个渠道都从 r2-v25 切到 r2-v26，顺序固定 dev → beta → stable；取数、退避、结构核对复用 verify_warmup_media.py（PUBLISH-WARMUP-R1 同一套），
指针写法 = 该渠道线上原文 dict 原样，只换 5 个键（json indent 2 + 末尾换行；catalog_pointer.validate_catalog_pointer 校验）。

本脚本**不写任何线上对象**：指针由渲染机用与 r2-v25 切 dev/beta/stable 相同的方式写；本脚本只做写前门禁、写后回读、预检判定、回滚核对和状态记录。
状态文件：<out>/state.json（续跑依据）。三个渠道的线上原文（= 回滚内容）与要写的新指针都在 <out> 里（下面 $V）。

  python pointer_warmup.py prepare --out $V --pack-dir $P          # 只读线上；state.json 已存在就拒绝
  python pointer_warmup.py gate dev|beta|stable --out $V            # 写前门禁
  python pointer_warmup.py readback dev|beta|stable --out $V        # 写后回读
  python pointer_warmup.py preflight dev|beta|stable --out $V --log l1 l2 l3 l4
  python pointer_warmup.py rollback-verify dev|beta|stable --out $V
  python pointer_warmup.py status --out $V
  python pointer_warmup.py report --out $V

退出码：0 通过；1 核对不过（停下，不写）；2 拒绝（顺序不对 / 已准备 / 已回滚 / 用法）；
3 必须回滚该渠道（回读或预检不过）；4 gate：该渠道已经是新指针（续跑：跳过写入，直接 readback）。最后一行打印 JSON。
测试与干跑：环境变量 WARMUP_PTR_ORIGIN=<本地目录> 时从该目录读「线上」对象（不联网），见 test_pointer.py。
"""
import argparse, hashlib, json, os, re, sys, time

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.join(ROOT, "tools", "app-pack"))
import gitbytes  # noqa: E402
import verify_warmup_media as V  # noqa: E402  fetch（退避规则）与 structure（r2-v26 目录结构核对）
from catalog_pointer import default_published_at, published_at, validate_catalog_pointer  # noqa: E402

PACK = "r2-v26"
ORIGIN = V.ORIGIN
CHANNELS = ("dev", "beta", "stable")   # 固定顺序
KEYS = ("pack", "catalog", "catalog_sha256", "catalog_bytes", "published_at")   # 只允许改这 5 个键
# 写死的线上原字节 SHA（r2-v25，2026-11-24 18:39 / 18:53 / 18:55 切上；2026-11-25 23:3x 只读核过，= base-r2-v25/<渠道>-pointer.json）
BEFORE_SHA = {"dev": "d10c0432c4a84d362f0abbaa7a6030ef05822cb2ce6be6f74ae8c11cdb073641",
              "beta": "7f45d8d39de1a076ae4cfc05735ab90bcb7eb8ac33850d83e396b203e0d157ab",
              "stable": "7f45d8d39de1a076ae4cfc05735ab90bcb7eb8ac33850d83e396b203e0d157ab"}
SDKS = ("0.8.0", "1.0.1", "1.0.2", "1.0.3")
EXPECT_PF = {"mode": "online", "outcome": "updated", "pack": PACK, "localPack": "r2-v25", "actions": 290, "untouchedFieldDiff": 0,
             "otherFieldDiff": 0, "changedMediaFiles": 3, "newMediaFiles": 15, "badMediaFiles": 0, "missingClips": 0, "textMismatch": 0,
             "guideSentences": 586, "newGuideSentences": 10}
TAG = "WARMUP_PREFLIGHT "


def sha(b): return hashlib.sha256(b).hexdigest()


def out(ok, code, **kw):
    print(json.dumps({"ok": ok, **kw}, ensure_ascii=False)); sys.exit(code)


def get(key, method="GET"):
    loc = os.environ.get("WARMUP_PTR_ORIGIN")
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
    def phase(self, ch): return self.s["channels"][ch]["phase"]

    def set(self, ch, **kw):
        self.s["channels"][ch].update(kw); self.s["channels"][ch]["updatedAt"] = default_published_at()
        tmp = self.p + ".tmp"
        open(tmp, "w", encoding="utf-8", newline="\n").write(json.dumps(self.s, ensure_ascii=False, indent=1) + "\n"); os.replace(tmp, self.p)

    def files_ok(self):
        probs = []
        for ch in CHANNELS:
            c = self.s["channels"][ch]
            if sha(self.new(ch)) != c["afterSha256"]: probs.append(f"channels/{ch}.json 与 prepare 时不同")
            if sha(self.rb(ch)) != c["beforeSha256"] or c["beforeSha256"] != BEFORE_SHA[ch]: probs.append(f"rollback/{ch}.json 不是 r2-v25 原字节")
            probs += [f"{ch}: {x}" for x in key_problems(self.rb(ch), self.new(ch))]
        return probs

    def expected_live(self, ch):
        """按顺序：已 done / 正在切（readback-ok 以后）的渠道应是新指针，其余应是原文。"""
        return self.new(ch) if self.phase(ch) in ("done", "readback-ok") else self.rb(ch)


def cmd_prepare(a):
    sp = os.path.join(a.out, "state.json")
    if os.path.exists(sp): out(False, 2, cmd="prepare", error=f"{sp} 已存在（已 prepare 过）：不覆盖，用 status 看下一步")
    probs = []
    P = a.pack_dir
    try:
        rep = json.load(open(os.path.join(P, "report.json"), encoding="utf-8"))
        catb_local = open(os.path.join(P, "catalog.json"), "rb").read()
        semb_local = open(os.path.join(P, "catalog", "catalog.json"), "rb").read()
    except OSError as e: out(False, 1, cmd="prepare", error=f"缺 PUBLISH-WARMUP-R1 产物：{e}")
    if os.path.isdir(os.path.join(P, "channels")): probs.append("$P/channels 存在（PUBLISH-WARMUP-R1 不该生成渠道指针）")
    cat = rep.get("catalog") or {}
    if not (cat.get("sha256") == sha(catb_local) and cat.get("bytes") == len(catb_local)): probs.append("$P/report.json 与 $P/catalog.json SHA/字节数不一致")
    if (rep.get("semantic") or {}).get("sha256") not in (None, sha(semb_local)): probs.append("$P/report.json semantic SHA 与 $P/catalog/catalog.json 不同")
    st, catb, err = get(f"pack/{PACK}/catalog.json")
    if catb is None: probs.append(f"线上 pack/{PACK}/catalog.json 读不到（{st or err}）")
    else:
        if catb != catb_local: probs.append(f"线上 {PACK} 目录 {len(catb)}/{sha(catb)[:12]} ≠ $P/catalog.json")
        sp_ = []; V.structure(json.loads(catb), sp_); probs += [f"目录结构：{x}" for x in sp_[:20]]
    st, semb, err = get(f"pack/{PACK}/catalog/catalog.json")
    if semb is None: probs.append(f"线上 pack/{PACK}/catalog/catalog.json 读不到（{st or err}）")
    elif semb != semb_local: probs.append("线上 semantic 目录 ≠ $P/catalog/catalog.json")
    raws = {}
    for ch in CHANNELS:
        raws[ch] = live(ch)
        want = gitbytes.blob(os.path.join(HERE, "base-r2-v25", f"{ch}-pointer.json"))
        if sha(raws[ch]) != BEFORE_SHA[ch] or raws[ch] != want:
            probs.append(f"线上 {ch} 不是 r2-v25 原字节（SHA {sha(raws[ch])[:12]}，pack {json.loads(raws[ch]).get('pack')}），有人动过 {ch}")
    if probs: out(False, 1, cmd="prepare", problemCount=len(probs), problems=probs)
    news = {}
    for ch in CHANNELS:
        d = json.loads(raws[ch])
        d.update({"pack": PACK, "catalog": f"{ORIGIN}pack/{PACK}/catalog.json", "catalog_sha256": cat["sha256"], "catalog_bytes": cat["bytes"],
                  "published_at": a.published_at})
        news[ch] = ptr_bytes(d)
        kp = key_problems(raws[ch], news[ch])
        if kp: out(False, 1, cmd="prepare", problems=kp)
    for sub in ("channels", "rollback"): os.makedirs(os.path.join(a.out, sub), exist_ok=True)
    w = lambda rel, b: open(os.path.join(a.out, rel), "wb").write(b)
    for ch in CHANNELS: w(f"channels/{ch}.json", news[ch]); w(f"rollback/{ch}.json", raws[ch])
    s = {"pack": PACK, "preparedAt": default_published_at(), "publishedAt": a.published_at,
         "catalog": {"sha256": cat["sha256"], "bytes": cat["bytes"]},
         "channels": {ch: {"phase": "pending", "beforeSha256": sha(raws[ch]), "beforePack": json.loads(raws[ch])["pack"],
                           "afterSha256": sha(news[ch]), "afterBytes": len(news[ch]), "preflight": None} for ch in CHANNELS}}
    open(sp, "w", encoding="utf-8", newline="\n").write(json.dumps(s, ensure_ascii=False, indent=1) + "\n")
    out(True, 0, cmd="prepare", catalog=s["catalog"],
        channels={ch: {"before": s["channels"][ch]["beforeSha256"], "after": s["channels"][ch]["afterSha256"]} for ch in CHANNELS}, next="gate dev")


def prev_of(ch):
    i = CHANNELS.index(ch); return CHANNELS[i - 1] if i else None


def others_ok(S, ch):
    """除 ch 外的渠道线上 = 按顺序应有的内容。"""
    probs = []
    for o in CHANNELS:
        if o == ch: continue
        if live(o) != S.expected_live(o): probs.append(f"线上 {o} 与预期不同（应为{'新指针' if S.expected_live(o) == S.new(o) else ' r2-v25 原文'}）")
    return probs


def common(S, ch):
    if any(S.phase(c) == "rolled-back" for c in CHANNELS): out(False, 2, channel=ch, error="已有渠道回滚，本卡停止；等 hark-sk")
    return S.files_ok()


def cmd_gate(a):
    S = St(a.out); ch = a.channel; probs = common(S, ch)
    if S.phase(ch) in ("readback-failed", "preflight-failed"): out(False, 3, cmd="gate", channel=ch, error=f"{ch} 处于 {S.phase(ch)}，先回滚", next=f"rollback {ch}")
    pv = prev_of(ch)
    if pv and S.phase(pv) != "done": out(False, 2, cmd="gate", channel=ch, error=f"{pv} 还没切完并通过预检，不能切 {ch}")
    probs += others_ok(S, ch)
    cur = live(ch)
    if probs: out(False, 1, cmd="gate", channel=ch, problems=probs)
    if cur == S.new(ch): out(True, 4, cmd="gate", channel=ch, note=f"{ch} 已是新指针，跳过写入", next=f"readback {ch}")
    if cur != S.rb(ch): out(False, 1, cmd="gate", channel=ch, problems=[f"线上 {ch} 既不是 r2-v25 原文也不是新指针（SHA {sha(cur)[:12]}）"])
    out(True, 0, cmd="gate", channel=ch, write=f"channels/{ch}.json", sha256=S.s["channels"][ch]["afterSha256"], next=f"写 pack/channels/{ch}.json 后 readback {ch}")


def cmd_readback(a):
    S = St(a.out); ch = a.channel; probs = common(S, ch)
    if S.phase(ch) in ("readback-failed", "preflight-failed"): out(False, 3, cmd="readback", channel=ch, next=f"rollback {ch}")
    pv = prev_of(ch)
    if pv and S.phase(pv) != "done": out(False, 2, cmd="readback", channel=ch, error=f"{pv} 还没通过，不该切 {ch}")
    if probs: out(False, 1, cmd="readback", channel=ch, problems=probs)
    cur = live(ch); bad = []
    if cur == S.rb(ch): out(False, 1, cmd="readback", channel=ch, problems=[f"线上 {ch} 仍是 r2-v25 原文（还没写或没生效）"])
    if cur != S.new(ch): bad.append(f"线上 {ch} 不是新指针原字节（SHA {sha(cur)[:12]}，应 {S.s['channels'][ch]['afterSha256'][:12]}）")
    bad += others_ok(S, ch)
    st, catb, err = get(f"pack/{PACK}/catalog.json")
    if catb is None or sha(catb) != S.s["catalog"]["sha256"]: bad.append(f"按新指针读 {PACK} 目录失败或 SHA 不对（{st or err}）")
    if bad:
        S.set(ch, phase="readback-failed", readbackProblems=bad)
        out(False, 3, cmd="readback", channel=ch, problems=bad, next=f"rollback {ch}")
    if S.phase(ch) != "done": S.set(ch, phase="readback-ok", liveSha256=sha(cur))
    out(True, 0, cmd="readback", channel=ch, after=sha(cur), next=(f"preflight {ch}" if S.phase(ch) != "done" else "status"))


def parse_log(path):
    raw = open(path, "rb").read()
    enc = "utf-16" if raw[:2] in (b"\xff\xfe", b"\xfe\xff") else "utf-8-sig"
    t = raw.decode(enc, errors="replace")
    m = [l for l in t.splitlines() if TAG in l]
    j = None
    if m:
        try: j = json.loads(m[-1].split(TAG, 1)[1].strip())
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
        if j is None: probs.append(f"{sdk}: 日志里没有 WARMUP_PREFLIGHT 行")
        else:
            r.update({k: j.get(k) for k in ("channel", "outcome", "pack", "catalogSha256", "problems")})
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
    i = CHANNELS.index(ch)
    out(True, 0, cmd="preflight", channel=ch, sdks=[r["sdk"] for r in rows], next=(f"gate {CHANNELS[i + 1]}" if i + 1 < len(CHANNELS) else "report"))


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
    S = St(a.out); cur = {ch: live(ch) for ch in CHANNELS}
    lab = lambda ch, b: (f"{PACK}(新)" if b == S.new(ch) else "r2-v25 原文" if b == S.rb(ch) else f"未知 {sha(b)[:12]}")
    out(True, 0, cmd="status", prepared=True, live={ch: lab(ch, cur[ch]) for ch in cur},
        phases={ch: S.phase(ch) for ch in CHANNELS}, next=nxt(S, cur))


def cmd_report(a):
    S = St(a.out); rep = {}
    for ch in CHANNELS:
        b = live(ch); c = S.s["channels"][ch]
        rep[ch] = {"pack": json.loads(b).get("pack"), "sha256": sha(b), "phase": c["phase"], "before": c["beforeSha256"], "after": c["afterSha256"],
                   "preflight": ({r["sdk"]: (r.get("outcome"), r.get("pack"), r.get("channel")) for r in c["preflight"]["rows"]} if c.get("preflight") else None),
                   "preflightOk": (c.get("preflight") or {}).get("ok"),
                   "rollback": os.path.abspath(os.path.join(a.out, "rollback", f"{ch}.json"))}
    want = tuple(a.channels.split(",")) if a.channels else CHANNELS
    allok = all(S.phase(ch) == "done" and rep[ch]["sha256"] == rep[ch]["after"] for ch in want) and \
        all(rep[ch]["sha256"] == rep[ch]["before"] for ch in CHANNELS if ch not in want)
    out(allok, 0 if allok else 1, cmd="report", expectSwitched=list(want), channels=rep)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    p = sub.add_parser("prepare"); p.add_argument("--out", required=True); p.add_argument("--pack-dir", required=True)
    p.add_argument("--published-at", type=published_at, default=default_published_at())
    for c in ("gate", "readback", "rollback-verify"):
        p = sub.add_parser(c); p.add_argument("channel", choices=CHANNELS); p.add_argument("--out", required=True)
    p = sub.add_parser("preflight"); p.add_argument("channel", choices=CHANNELS); p.add_argument("--out", required=True); p.add_argument("--log", nargs="+", required=True)
    p = sub.add_parser("status"); p.add_argument("--out", required=True)
    p = sub.add_parser("report"); p.add_argument("--out", required=True)
    p.add_argument("--channels", help="应已切好的渠道，逗号分隔（默认三个都切）；其余必须仍是 r2-v25 原文")
    a = ap.parse_args()
    {"prepare": cmd_prepare, "gate": cmd_gate, "readback": cmd_readback, "preflight": cmd_preflight,
     "rollback-verify": cmd_rollback_verify, "status": cmd_status, "report": cmd_report}[a.cmd](a)


if __name__ == "__main__": main()
