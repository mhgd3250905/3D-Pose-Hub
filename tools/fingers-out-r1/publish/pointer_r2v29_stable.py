#!/usr/bin/env python3
"""r2-v29（手指朝外变体）**只切 stable** 的指针工具（卡 POINTER-R2-V29-STABLE.md 用）。由 pointer_r2v29.py（只切 dev，2026-11-26 23:33 已切成、
五版线上预检通过）改：本卡只允许切 stable（r2-v25 → r2-v29）；dev（已是 r2-v29，9ff19508…）、beta（已是 r2-v29，6a97a3f8…）每一步都核对仍是原字节，
命令行也不接受 dev / beta。取数、退避、结构核对复用 verify_r2_v29.py；新指针 = stable 线上原文 dict 原样，只换 5 个键
（json indent 2 + 末尾换行；catalog_pointer.validate_catalog_pointer 校验）。

本脚本**不写任何线上对象**：stable 指针由渲染机用与 r2-v29 切 dev D2 相同的方式写；本脚本只做写前门禁、写后回读、
预检判定、回滚核对和状态记录。状态文件：<out>/state.json；<out>/channels/stable.json = 要写的新指针，<out>/rollback/stable.json = stable 线上原文（回滚内容）。

  python pointer_r2v29_stable.py prepare --out $V --pack-dir $P
  python pointer_r2v29_stable.py gate stable --out $V
  python pointer_r2v29_stable.py readback stable --out $V
  python pointer_r2v29_stable.py preflight stable --out $V --log l1 l2 l3 l4 l5
  python pointer_r2v29_stable.py rollback-verify stable --out $V
  python pointer_r2v29_stable.py status --out $V
  python pointer_r2v29_stable.py report --out $V

退出码：0 通过；1 核对不过（停下，不写）；2 拒绝（顺序不对 / 已准备 / 已回滚 / 用法，含 dev、beta 参数）；
3 必须回滚 stable（回读或预检不过）；4 gate：stable 已经是新指针（续跑：跳过写入，直接 readback）。最后一行打印 JSON。
测试与干跑：环境变量 PTR29S_ORIGIN=<本地目录> 时从该目录读「线上」对象（不联网），见 test_pointer_r2v29_stable.py。
"""
import argparse, hashlib, json, os, re, sys, time

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.join(ROOT, "tools", "app-pack"))
import gitbytes  # noqa: E402
import verify_r2_v29 as V  # noqa: E402  fetch（退避规则）与 structure（r2-v29 目录结构核对）
from catalog_pointer import default_published_at, published_at, validate_catalog_pointer  # noqa: E402

PACK = "r2-v29"
ORIGIN = V.ORIGIN
SWITCH = "stable"                         # 本卡唯一允许切的渠道
WATCH = ("dev", "beta")             # 本卡全程必须保持原字节
ALL = (SWITCH,) + WATCH
KEYS = ("pack", "catalog", "catalog_sha256", "catalog_bytes", "published_at")   # 只允许改这 5 个键
# 写死：线上 pack/r2-v29（PUBLISH-R2-V29 F 步上传，2026-11-26 23:1x hark-sk 只读核过）
CAT_SHA, CAT_BYTES = "a35c13e2b22ad7251c75b4c0f8491615c8d396dbdc5ecaec30388db7af86cd9b", 6193373
SEM_SHA, SEM_BYTES = "4b363a72fe2608932ff204e3510f182be98262f17acf0b553cc9c3151f0772bb", 383237
# 写死：线上指针原字节（2026-11-27 00:1x hark-sk 只读核过，= live-before-stable/<渠道>-pointer.json）：stable → r2-v25；dev → r2-v29（11-26 23:33 切）；beta → r2-v29（11-26 23:54 切）
BEFORE = {"stable": ("7f45d8d39de1a076ae4cfc05735ab90bcb7eb8ac33850d83e396b203e0d157ab", "r2-v25"),
          "dev": ("9ff195081a5fcdd2ba4fe5652c76c7820ebc5587ee862b335ecda7eb7bd8479b", "r2-v29"),
          "beta": ("6a97a3f897551c32254ad6006d4c6396cc378488b1f5a9fa95bf0db46453b68c", "r2-v29")}
# 五版 SDK（= PUBLISH-R2-V29 E 步）：日志顺序固定；FINGERS_PREFLIGHT 行里的 sdk 字段（临时锁 e43d383 也报 1.0.3）
SDKS = ("0.8.0", "1.0.1", "1.0.2", "1.0.3", "1.0.3-detail")
SDK_FIELD = {"0.8.0": "0.8.0", "1.0.1": "1.0.1", "1.0.2": "1.0.2", "1.0.3": "1.0.3", "1.0.3-detail": "1.0.3"}
# 线上预检期望：本地基准注入 base-r2-v28（localPack r2-v28），线上 stable 切到 r2-v29 → 与 E 步本地预检同一组数字
EXPECT_PF = {"mode": "online", "channel": SWITCH, "outcome": "updated", "localPack": "r2-v28", "pack": PACK,
             "catalogSha256": CAT_SHA, "catalogBytes": CAT_BYTES, "actions": 295, "missingNew": [], "untouchedFieldDiff": 0,
             "newMediaFiles": 6, "badMediaFiles": 0, "voiceGuideActions": 295, "noVoiceGuide": [], "guideSentences": 608,
             "newGuideSentences": 5, "missingClips": 0, "textMismatch": 0, "aiCatalogProblems": 0, "problems": []}
TAG = "FINGERS_PREFLIGHT "


def sha(b): return hashlib.sha256(b).hexdigest()


def out(ok, code, **kw):
    print(json.dumps({"ok": ok, **kw}, ensure_ascii=False)); sys.exit(code)


def get(key, method="GET"):
    loc = os.environ.get("PTR29S_ORIGIN")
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


def base_ptr(ch): return gitbytes.blob(os.path.join(HERE, "live-before-stable", f"{ch}-pointer.json"))


def ptr_bytes(d): return (json.dumps(d, ensure_ascii=False, indent=2) + "\n").encode()


def key_problems(before_b, after_b):
    a, b = json.loads(before_b), json.loads(after_b)
    probs = [f"不允许改的键 {k}" for k in sorted(set(a) | set(b)) if k not in KEYS and a.get(k, "<缺>") != b.get(k, "<缺>")]
    probs += [f"缺键 {k}" for k in KEYS if k not in b]
    if b.get("pack") != PACK or b.get("catalog") != f"{ORIGIN}pack/{PACK}/catalog.json" or b.get("catalog_sha256") != CAT_SHA \
            or b.get("catalog_bytes") != CAT_BYTES:
        probs.append("新指针 pack / catalog / catalog_sha256 / catalog_bytes 不是 r2-v29 写死值")
    try: validate_catalog_pointer(b)
    except Exception as e: probs.append(f"指针不合法：{e}")
    return probs


def watch_problems():
    """dev / beta 线上必须仍是原字节。"""
    probs = []
    for ch in WATCH:
        b = live(ch)
        if sha(b) != BEFORE[ch][0] or b != base_ptr(ch):
            try: pk = json.loads(b).get("pack")
            except Exception: pk = "?"
            probs.append(f"线上 {ch} 不是原字节（SHA {sha(b)[:12]}，pack {pk}；应 {BEFORE[ch][0][:12]} {BEFORE[ch][1]}），有人动过 {ch}")
    return probs


class St:
    def __init__(self, d):
        self.d = d; self.p = os.path.join(d, "state.json")
        if not os.path.isfile(self.p): out(False, 2, error=f"{self.p} 不存在：先 prepare")
        self.s = json.load(open(self.p, encoding="utf-8"))

    def f(self, rel): return open(os.path.join(self.d, rel), "rb").read()
    def new(self): return self.f(f"channels/{SWITCH}.json")
    def rb(self): return self.f(f"rollback/{SWITCH}.json")
    @property
    def phase(self): return self.s["channels"][SWITCH]["phase"]

    def set(self, **kw):
        c = self.s["channels"][SWITCH]; c.update(kw); c["updatedAt"] = default_published_at()
        tmp = self.p + ".tmp"
        open(tmp, "w", encoding="utf-8", newline="\n").write(json.dumps(self.s, ensure_ascii=False, indent=1) + "\n"); os.replace(tmp, self.p)

    def files_ok(self):
        c = self.s["channels"][SWITCH]; probs = []
        if sha(self.new()) != c["afterSha256"]: probs.append(f"channels/{SWITCH}.json 与 prepare 时不同")
        if sha(self.rb()) != c["beforeSha256"] or c["beforeSha256"] != BEFORE[SWITCH][0] or self.rb() != base_ptr(SWITCH):
            probs.append(f"rollback/{SWITCH}.json 不是 stable 原字节（{BEFORE[SWITCH][1]}）")
        for ch in WATCH:
            if os.path.exists(os.path.join(self.d, "channels", f"{ch}.json")): probs.append(f"$V/channels/{ch}.json 不该存在（本卡只切 stable）")
        probs += [f"{SWITCH}: {x}" for x in key_problems(self.rb(), self.new())]
        return probs


def cmd_prepare(a):
    sp = os.path.join(a.out, "state.json")
    if os.path.exists(sp): out(False, 2, cmd="prepare", error=f"{sp} 已存在（已 prepare 过）：不覆盖，用 status 看下一步")
    probs = []
    P = a.pack_dir
    try:
        rep = json.load(open(os.path.join(P, "report.json"), encoding="utf-8"))
        catb_local = open(os.path.join(P, "catalog.json"), "rb").read()
        semb_local = open(os.path.join(P, "catalog", "catalog.json"), "rb").read()
    except OSError as e: out(False, 1, cmd="prepare", error=f"缺 PUBLISH-R2-V29 产物：{e}")
    if os.path.isdir(os.path.join(P, "channels")): probs.append("$P/channels 存在（PUBLISH-R2-V29 不该生成渠道指针）")
    cat = rep.get("catalog") or {}
    if not (cat.get("sha256") == sha(catb_local) == CAT_SHA and cat.get("bytes") == len(catb_local) == CAT_BYTES):
        probs.append(f"$P/catalog.json / report.json 不是 r2-v29 写死值（{len(catb_local)} B {sha(catb_local)[:12]}，应 {CAT_BYTES} B {CAT_SHA[:12]}）")
    if sha(semb_local) != SEM_SHA or len(semb_local) != SEM_BYTES or (rep.get("semantic") or {}).get("sha256") not in (None, SEM_SHA):
        probs.append(f"$P/catalog/catalog.json 不是 r2-v29 写死值（{len(semb_local)} B {sha(semb_local)[:12]}）")
    st, catb, err = get(f"pack/{PACK}/catalog.json")
    if catb is None: probs.append(f"线上 pack/{PACK}/catalog.json 读不到（{st or err}）")
    else:
        if catb != catb_local or sha(catb) != CAT_SHA: probs.append(f"线上 {PACK} 目录 {len(catb)}/{sha(catb)[:12]} ≠ $P/catalog.json / 写死值")
        sp_ = []
        try: V.structure(json.loads(catb), sp_)
        except Exception as e: sp_.append(f"{type(e).__name__}: {e}")
        probs += [f"目录结构：{x}" for x in sp_[:20]]
    st, semb, err = get(f"pack/{PACK}/catalog/catalog.json")
    if semb is None: probs.append(f"线上 pack/{PACK}/catalog/catalog.json 读不到（{st or err}）")
    elif semb != semb_local or sha(semb) != SEM_SHA: probs.append("线上 semantic 目录 ≠ $P/catalog/catalog.json / 写死值")
    raw = live(SWITCH)
    if sha(raw) != BEFORE[SWITCH][0] or raw != base_ptr(SWITCH):
        try: pk = json.loads(raw).get("pack")
        except Exception: pk = "?"
        probs.append(f"线上 stable 不是原字节（SHA {sha(raw)[:12]}，pack {pk}；应 {BEFORE[SWITCH][0][:12]} {BEFORE[SWITCH][1]}），有人动过 stable")
    probs += watch_problems()
    if probs: out(False, 1, cmd="prepare", problemCount=len(probs), problems=probs)
    d = json.loads(raw)
    d.update({"pack": PACK, "catalog": f"{ORIGIN}pack/{PACK}/catalog.json", "catalog_sha256": CAT_SHA, "catalog_bytes": CAT_BYTES,
              "published_at": a.published_at})
    new = ptr_bytes(d)
    kp = key_problems(raw, new)
    if kp: out(False, 1, cmd="prepare", problems=kp)
    if a.check_only:
        out(True, 0, cmd="prepare", checkOnly=True, wrote=False, catalog={"sha256": CAT_SHA, "bytes": CAT_BYTES},
            semantic={"sha256": SEM_SHA, "bytes": SEM_BYTES},
            live={ch: {"pack": BEFORE[ch][1], "sha256": BEFORE[ch][0]} for ch in ALL},
            devAfterPreview={"sha256": sha(new), "bytes": len(new), "published_at": a.published_at})
    for sub in ("channels", "rollback"): os.makedirs(os.path.join(a.out, sub), exist_ok=True)
    open(os.path.join(a.out, "channels", f"{SWITCH}.json"), "wb").write(new)
    open(os.path.join(a.out, "rollback", f"{SWITCH}.json"), "wb").write(raw)
    s = {"pack": PACK, "preparedAt": default_published_at(), "publishedAt": a.published_at,
         "catalog": {"sha256": CAT_SHA, "bytes": CAT_BYTES}, "watch": {ch: BEFORE[ch][0] for ch in WATCH},
         "channels": {SWITCH: {"phase": "pending", "beforeSha256": sha(raw), "beforePack": BEFORE[SWITCH][1],
                               "afterSha256": sha(new), "afterBytes": len(new), "preflight": None}}}
    open(sp, "w", encoding="utf-8", newline="\n").write(json.dumps(s, ensure_ascii=False, indent=1) + "\n")
    out(True, 0, cmd="prepare", catalog=s["catalog"], stable={"before": sha(raw), "after": sha(new), "afterBytes": len(new)},
        watch={ch: BEFORE[ch][1] for ch in WATCH}, next="gate stable")


def common(S):
    if S.phase == "rolled-back": out(False, 2, error="stable 已回滚，本卡停止；等 hark-sk")
    return S.files_ok()


def cmd_gate(a):
    S = St(a.out); probs = common(S)
    if S.phase in ("readback-failed", "preflight-failed"): out(False, 3, cmd="gate", channel=SWITCH, error=f"stable 处于 {S.phase}，先回滚", next="rollback stable")
    if S.phase == "done": out(False, 2, cmd="gate", channel=SWITCH, error="stable 已切完并通过预检，不要再写", next="report")
    probs += watch_problems()
    cur = live(SWITCH)
    if probs: out(False, 1, cmd="gate", channel=SWITCH, problems=probs)
    if cur == S.new(): out(True, 4, cmd="gate", channel=SWITCH, note="stable 已是新指针，跳过写入", next="readback stable")
    if cur != S.rb(): out(False, 1, cmd="gate", channel=SWITCH, problems=[f"线上 stable 既不是原文也不是新指针（SHA {sha(cur)[:12]}）"])
    out(True, 0, cmd="gate", channel=SWITCH, write="channels/stable.json", objectKey="pack/channels/stable.json",
        sha256=S.s["channels"][SWITCH]["afterSha256"], bytes=S.s["channels"][SWITCH]["afterBytes"], next="写 pack/channels/stable.json 后 readback stable")


def cmd_readback(a):
    S = St(a.out); probs = common(S)
    if S.phase in ("readback-failed", "preflight-failed"): out(False, 3, cmd="readback", channel=SWITCH, next="rollback stable")
    if probs: out(False, 1, cmd="readback", channel=SWITCH, problems=probs)
    cur = live(SWITCH); bad = []
    if cur == S.rb(): out(False, 1, cmd="readback", channel=SWITCH, problems=["线上 stable 仍是 r2-v25 原文（还没写或没生效）"])
    if cur != S.new(): bad.append(f"线上 stable 不是新指针原字节（SHA {sha(cur)[:12]}，应 {S.s['channels'][SWITCH]['afterSha256'][:12]}）")
    bad += watch_problems()
    st, catb, err = get(f"pack/{PACK}/catalog.json")
    if catb is None or sha(catb) != CAT_SHA: bad.append(f"按新指针读 {PACK} 目录失败或 SHA 不对（{st or err}）")
    if bad:
        S.set(phase="readback-failed", readbackProblems=bad)
        out(False, 3, cmd="readback", channel=SWITCH, problems=bad, next="rollback stable")
    if S.phase != "done": S.set(phase="readback-ok", liveSha256=sha(cur))
    out(True, 0, cmd="readback", channel=SWITCH, after=sha(cur), watch={ch: BEFORE[ch][1] for ch in WATCH},
        next=("preflight stable" if S.phase != "done" else "report"))


def parse_log(path):
    raw = open(path, "rb").read()
    enc = "utf-16" if raw[:2] in (b"\xff\xfe", b"\xfe\xff") else "utf-8-sig"
    t = raw.decode(enc, errors="replace")
    m = [l.split(TAG, 1)[1].strip() for l in t.splitlines() if TAG in l]
    j = None
    if m:
        try: j = json.loads(m[-1])
        except Exception: j = None
    ex = re.findall(r"FLUTTER_EXIT\s+(-?\d+)", t)
    return j, ("All tests passed" in t), (int(ex[-1]) if ex else None), len(set(m))   # flutter test 会把 print 打两遍：内容必须相同


def cmd_preflight(a):
    S = St(a.out)
    if S.phase == "done": out(True, 0, cmd="preflight", channel=SWITCH, note="stable 已通过，跳过", next="report")
    if S.phase != "readback-ok": out(False, 2, cmd="preflight", channel=SWITCH, error=f"stable 阶段 {S.phase}，要先 readback 通过")
    if len(a.log) != len(SDKS): out(False, 2, cmd="preflight", error=f"要 {len(SDKS)} 个日志（{' '.join(SDKS)}）")
    rows, probs = [], []
    for sdk, lp in zip(SDKS, a.log):
        try: j, passed, ex, nrow = parse_log(lp)
        except OSError as e: j, passed, ex, nrow = None, False, None, 0; probs.append(f"{sdk}: 读不到日志 {e}")
        r = {"sdk": sdk, "log": lp, "exit": ex, "allPassed": passed}
        if not os.path.basename(lp).startswith(f"stable-{sdk}."): probs.append(f"{sdk}: 日志文件名 {os.path.basename(lp)} 不是 stable-{sdk}.log（顺序不对）")
        if j is None: probs.append(f"{sdk}: 日志里没有 FINGERS_PREFLIGHT 行")
        else:
            if nrow != 1: probs.append(f"{sdk}: 日志里有 {nrow} 种不同的 FINGERS_PREFLIGHT 行（应只有 1 种；日志被追加过？）")
            r.update({k: j.get(k) for k in ("sdk", "mode", "channel", "outcome", "localPack", "pack", "catalogSha256", "actions", "problems")})
            r["sdk"] = sdk; r["sdkField"] = j.get("sdk")
            if j.get("sdk") != SDK_FIELD[sdk]: probs.append(f"{sdk}: 日志 sdk = {j.get('sdk')}（应 {SDK_FIELD[sdk]}；日志顺序或 worktree 不对）")
            for k, v in EXPECT_PF.items():
                if j.get(k) != v: probs.append(f"{sdk}: {k} = {json.dumps(j.get(k), ensure_ascii=False)[:200]} ≠ {json.dumps(v, ensure_ascii=False)}")
        if not passed: probs.append(f"{sdk}: 没有 All tests passed")
        if ex != 0: probs.append(f"{sdk}: FLUTTER_EXIT = {ex}")
        rows.append(r)
    if probs:
        S.set(phase="preflight-failed", preflight={"ok": False, "rows": rows, "problems": probs})
        out(False, 3, cmd="preflight", channel=SWITCH, problems=probs[:30], next="rollback stable")
    S.set(phase="done", preflight={"ok": True, "rows": rows})
    out(True, 0, cmd="preflight", channel=SWITCH, sdks=list(SDKS), next="report")


def cmd_rollback_verify(a):
    S = St(a.out)
    if S.phase not in ("readback-failed", "preflight-failed", "rolled-back"): out(False, 2, cmd="rollback-verify", channel=SWITCH, error=f"stable 阶段 {S.phase}，不需要回滚")
    cur = live(SWITCH)
    if cur != S.rb(): out(False, 1, cmd="rollback-verify", channel=SWITCH, problems=[f"线上 stable 不是回滚原文（SHA {sha(cur)[:12]}，应 {S.s['channels'][SWITCH]['beforeSha256'][:12]}）"])
    wp = watch_problems()
    S.set(phase="rolled-back")
    if wp: out(False, 1, cmd="rollback-verify", channel=SWITCH, live=sha(cur), note="stable 已回到原文", problems=wp)
    out(True, 0, cmd="rollback-verify", channel=SWITCH, live=sha(cur), watch={ch: BEFORE[ch][1] for ch in WATCH}, next="停：回报 hark-sk")


def nxt(S, cur):
    ph = S.phase
    if ph == "done": return "report"
    if ph == "rolled-back": return "停：stable 已回滚"
    if ph in ("readback-failed", "preflight-failed"): return "rollback stable"
    if ph == "readback-ok": return "preflight stable"
    if cur == S.new(): return "readback stable"
    if cur == S.rb(): return "gate stable"
    return "停：线上 stable 是未知内容"


def cmd_status(a):
    if not os.path.isfile(os.path.join(a.out, "state.json")): out(True, 0, cmd="status", prepared=False, next="prepare")
    S = St(a.out); cur = live(SWITCH)
    lab = {SWITCH: (f"{PACK}(新)" if cur == S.new() else f"{BEFORE[SWITCH][1]} 原文" if cur == S.rb() else f"未知 {sha(cur)[:12]}")}
    for ch in WATCH:
        b = live(ch); lab[ch] = f"{BEFORE[ch][1]} 原文" if sha(b) == BEFORE[ch][0] else f"变了！{sha(b)[:12]}"
    n = nxt(S, cur)
    if any(lab[ch].startswith("变了") for ch in WATCH): n = "停：dev / beta 被动过"
    out(True, 0, cmd="status", prepared=True, live=lab, phase=S.phase, next=n)


def cmd_report(a):
    S = St(a.out); rep = {}
    for ch in ALL:
        b = live(ch)
        rep[ch] = {"pack": json.loads(b).get("pack"), "sha256": sha(b)}
    c = S.s["channels"][SWITCH]
    rep[SWITCH].update({"phase": c["phase"], "before": c["beforeSha256"], "after": c["afterSha256"],
                        "preflight": ({r["sdk"]: (r.get("outcome"), r.get("pack"), r.get("channel")) for r in c["preflight"]["rows"]} if c.get("preflight") else None),
                        "preflightOk": (c.get("preflight") or {}).get("ok"),
                        "rollback": os.path.abspath(os.path.join(a.out, "rollback", f"{SWITCH}.json"))})
    for ch in WATCH: rep[ch]["unchanged"] = rep[ch]["sha256"] == BEFORE[ch][0]
    allok = c["phase"] == "done" and rep[SWITCH]["sha256"] == c["afterSha256"] and rep[SWITCH]["pack"] == PACK and \
        all(rep[ch]["unchanged"] for ch in WATCH)
    out(allok, 0 if allok else 1, cmd="report", channels=rep)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    p = sub.add_parser("prepare"); p.add_argument("--out", required=True); p.add_argument("--pack-dir", required=True)
    p.add_argument("--published-at", type=published_at, default=default_published_at())
    p.add_argument("--check-only", action="store_true", help="只做只读核对，不写 $V（hark-sk 沙箱用）")
    for c in ("gate", "readback", "rollback-verify"):
        p = sub.add_parser(c); p.add_argument("channel", choices=(SWITCH,)); p.add_argument("--out", required=True)
    p = sub.add_parser("preflight"); p.add_argument("channel", choices=(SWITCH,)); p.add_argument("--out", required=True); p.add_argument("--log", nargs="+", required=True)
    p = sub.add_parser("status"); p.add_argument("--out", required=True)
    p = sub.add_parser("report"); p.add_argument("--out", required=True)
    a = ap.parse_args()
    {"prepare": cmd_prepare, "gate": cmd_gate, "readback": cmd_readback, "preflight": cmd_preflight,
     "rollback-verify": cmd_rollback_verify, "status": cmd_status, "report": cmd_report}[a.cmd](a)


if __name__ == "__main__": main()
