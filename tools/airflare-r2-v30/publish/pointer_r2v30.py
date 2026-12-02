#!/usr/bin/env python3
"""r2-v30（Air Flare）三渠道**依次**切指针工具（卡 POINTER-R2-V30.md 用）：dev → beta → stable，一次只切一个，每个渠道
「门禁 → 写一个对象 → 回读 → 六版 SDK 线上预检 → 不过就只回滚这个渠道并停下」。由 tools/fingers-out-r1/publish/pointer_r2v29_stable.py 改：
写死值换成 r2-v30（目录 SHA 由 PUBLISH-R2-V30 生成，prepare 用 --expect-sha / --expect-bytes 传入，三处必须一致），渠道从「只一个」改成按顺序三个。

本脚本**不写任何线上对象**：指针由渲染机按卡里「写入方式」写（GET 取 ETag → If-Match PUT 一次）；本脚本只做写前门禁、写后回读、预检判定、
回滚核对和状态记录。状态文件 <out>/state.json；<out>/channels/<渠道>.json = 要写的新指针；<out>/rollback/<渠道>.json = 该渠道线上原文（回滚内容）。

  python pointer_r2v30.py prepare --out $V --pack-dir $P --expect-sha <64 位> --expect-bytes <字节数>
  python pointer_r2v30.py gate <dev|beta|stable> --out $V
  python pointer_r2v30.py readback <渠道> --out $V
  python pointer_r2v30.py preflight <渠道> --out $V --log l1 … l6      # 六版 SDK 线上预检日志（顺序 = SDKS）
  python pointer_r2v30.py rollback-verify <渠道> --out $V
  python pointer_r2v30.py status --out $V
  python pointer_r2v30.py report --out $V
  # 沙箱只读核对（不写 $V；上传前用 --before-upload 跳过 r2-v30 线上对象核对，只核三个指针与 r2-v29 基线）：
  python pointer_r2v30.py prepare --out <任意> --pack-dir $P --expect-sha <64> --expect-bytes <n> --check-only [--before-upload]

顺序门禁：beta 只有在 dev 已 done 时才能 gate；stable 只有在 beta 已 done 时才能 gate。每一步都核：已切完的渠道线上 = 新指针原字节，
还没切的渠道线上 = 切换前原字节（live-before/），不对就停（有人动过）。
退出码：0 通过；1 核对不过（停下，不写）；2 拒绝（顺序不对 / 已准备 / 已回滚 / 用法）；3 必须回滚**当前这个渠道**（回读或预检不过）；
4 gate：该渠道已经是新指针（续跑：跳过写入，直接 readback）。最后一行打印 JSON。
测试：环境变量 AF30_ORIGIN=<本地目录> 时从该目录读「线上」对象（不联网），见 test_pointer_r2v30.py。
"""
import argparse, hashlib, json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.join(ROOT, "tools", "app-pack"))
import gitbytes  # noqa: E402
import verify_r2_v30 as V  # noqa: E402  fetch（退避规则、AF30_ORIGIN）与 structure（r2-v30 目录结构核对）
from catalog_pointer import default_published_at, published_at, validate_catalog_pointer  # noqa: E402

PACK, PREV = "r2-v30", "r2-v29"
ORIGIN = V.ORIGIN
ORDER = ("dev", "beta", "stable")
KEYS = ("pack", "catalog", "catalog_sha256", "catalog_bytes", "published_at")   # 只允许改这 5 个键
SEM_SHA, SEM_BYTES = "4b363a72fe2608932ff204e3510f182be98262f17acf0b553cc9c3151f0772bb", 383237   # = r2-v29 semantic catalog（本发布不变）
TRACK_KEY = "pack/r2-v1/media/breaking-airflare/r2-v30/breaking-airflare.track.json"
TRACK_SHA, TRACK_BYTES = "648c6b10c7c1266a07868195eb0a83574c7fe9fac21b6afed7a825ea767bf505", 635671
# 写死：切换前线上指针原字节（2026-11-27 23:4x hark-sk 只读核过，= live-before/<渠道>-pointer.json；三个都指向 r2-v29，plans flare-plans-r4）
BEFORE = {"dev": ("56ba45dd1221748922ea3dfd95103699bc51d16505001d2f7e2b9a49689ee7f8", PREV),
          "beta": ("9f29536b89f24a89b87c584978e27895c8d4fa922de035bba85261b24d10a3a8", PREV),
          "stable": ("a72350af42c6466513cf4f7290f5de1fd30369d1ed9d7fedf6f0ce3d624a6d99", PREV)}
# 六版 SDK（日志顺序固定）；AIRFLARE_PREFLIGHT 行里的 sdk 字段（临时锁 e43d383 与 1.0.4 = bc1055e8 也报 1.0.3）
SDKS = ("0.8.0", "1.0.1", "1.0.2", "1.0.3", "1.0.3-detail", "1.0.4")
SDK_FIELD = {"0.8.0": "0.8.0", "1.0.1": "1.0.1", "1.0.2": "1.0.2", "1.0.3": "1.0.3", "1.0.3-detail": "1.0.3", "1.0.4": "1.0.3"}
TAG = "AIRFLARE_PREFLIGHT "


def sha(b): return hashlib.sha256(b).hexdigest()


def out(ok, code, **kw):
    print(json.dumps({"ok": ok, **kw}, ensure_ascii=False)); sys.exit(code)


def get(key, method="GET"):
    st, b, err = V.fetch(ORIGIN + key, method)
    return st, b, err


def live(ch):
    st, b, err = get(f"pack/channels/{ch}.json")
    if b is None: out(False, 1, error=f"读不到 {ch} 指针 {st or err}（网络：按退避已重试 6 次；稍后同一条命令重跑）")
    return b


def base_ptr(ch): return gitbytes.blob(os.path.join(HERE, "live-before", f"{ch}-pointer.json"))
def ptr_bytes(d): return (json.dumps(d, ensure_ascii=False, indent=2) + "\n").encode()


def key_problems(before_b, after_b, cat_sha, cat_bytes):
    a, b = json.loads(before_b), json.loads(after_b)
    probs = [f"不允许改的键 {k}" for k in sorted(set(a) | set(b)) if k not in KEYS and a.get(k, "<缺>") != b.get(k, "<缺>")]
    probs += [f"缺键 {k}" for k in KEYS if k not in b]
    if b.get("pack") != PACK or b.get("catalog") != f"{ORIGIN}pack/{PACK}/catalog.json" or b.get("catalog_sha256") != cat_sha \
            or b.get("catalog_bytes") != cat_bytes:
        probs.append("新指针 pack / catalog / catalog_sha256 / catalog_bytes 不是 r2-v30 的值")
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
    @property
    def cat(self): return self.s["catalog"]["sha256"], self.s["catalog"]["bytes"]

    def set(self, ch, **kw):
        c = self.s["channels"][ch]; c.update(kw); c["updatedAt"] = default_published_at()
        tmp = self.p + ".tmp"
        open(tmp, "w", encoding="utf-8", newline="\n").write(json.dumps(self.s, ensure_ascii=False, indent=1) + "\n"); os.replace(tmp, self.p)

    def expected(self, ch):
        """该渠道此刻线上应是什么：done / readback-ok → 新指针；其余 → 切换前原文。"""
        return self.new(ch) if self.phase(ch) in ("done", "readback-ok") else self.rb(ch)

    def files_ok(self):
        probs = []
        for ch in ORDER:
            c = self.s["channels"][ch]
            if sha(self.new(ch)) != c["afterSha256"]: probs.append(f"channels/{ch}.json 与 prepare 时不同")
            if sha(self.rb(ch)) != c["beforeSha256"] or c["beforeSha256"] != BEFORE[ch][0] or self.rb(ch) != base_ptr(ch):
                probs.append(f"rollback/{ch}.json 不是 {ch} 切换前原字节")
            probs += [f"{ch}: {x}" for x in key_problems(self.rb(ch), self.new(ch), *self.cat)]
        return probs

    def others_problems(self, cur):
        """除 cur 外的渠道线上必须 = 应有状态（已切完 = 新指针；没切 = 原文）。"""
        probs = []
        for ch in ORDER:
            if ch == cur: continue
            b = live(ch)
            if b != self.expected(ch):
                try: pk = json.loads(b).get("pack")
                except Exception: pk = "?"
                probs.append(f"线上 {ch} 不是应有内容（SHA {sha(b)[:12]}，pack {pk}；应 {sha(self.expected(ch))[:12]}，阶段 {self.phase(ch)}），有人动过 {ch}")
        return probs


def cmd_prepare(a):
    sp = os.path.join(a.out, "state.json")
    if not a.check_only and os.path.exists(sp): out(False, 2, cmd="prepare", error=f"{sp} 已存在（已 prepare 过）：不覆盖，用 status 看下一步")
    if a.before_upload and not a.check_only: out(False, 2, cmd="prepare", error="--before-upload 只能和 --check-only 一起用")
    if not re.fullmatch(r"[0-9a-f]{64}", a.expect_sha): out(False, 2, cmd="prepare", error="--expect-sha 要 64 位小写十六进制")
    probs, P = [], a.pack_dir
    try:
        rep = json.load(open(os.path.join(P, "report.json"), encoding="utf-8"))
        catb_local = open(os.path.join(P, "catalog.json"), "rb").read()
        semb_local = open(os.path.join(P, "catalog", "catalog.json"), "rb").read()
        trk_local = open(os.path.join(P, "media", "breaking-airflare", PACK, "breaking-airflare.track.json"), "rb").read()
    except OSError as e: out(False, 1, cmd="prepare", error=f"缺 PUBLISH-R2-V30 产物：{e}")
    if os.path.isdir(os.path.join(P, "channels")): probs.append("$P/channels 存在（PUBLISH-R2-V30 不该生成渠道指针）")
    cat = rep.get("catalog") or {}
    if not (cat.get("sha256") == sha(catb_local) == a.expect_sha and cat.get("bytes") == len(catb_local) == a.expect_bytes):
        probs.append(f"$P/catalog.json / report.json 与派卡值不符（{len(catb_local)} B {sha(catb_local)[:12]}，应 {a.expect_bytes} B {a.expect_sha[:12]}）")
    if sha(semb_local) != SEM_SHA or len(semb_local) != SEM_BYTES: probs.append(f"$P/catalog/catalog.json 不是 r2-v29 semantic 原字节（{len(semb_local)} B {sha(semb_local)[:12]}）")
    if sha(trk_local) != TRACK_SHA or len(trk_local) != TRACK_BYTES: probs.append("$P 轨道文件不是 PR #45 定稿原字节")
    sp_ = []
    try: V.structure(json.loads(catb_local), sp_)
    except Exception as e: sp_.append(f"{type(e).__name__}: {e}")
    probs += [f"目录结构：{x}" for x in sp_[:20]]
    online = {}
    if not a.before_upload:
        for key, want in ((f"pack/{PACK}/catalog.json", catb_local), (f"pack/{PACK}/catalog/catalog.json", semb_local), (TRACK_KEY, trk_local)):
            st, b, err = get(key)
            online[key] = st
            if b is None: probs.append(f"线上 {key} 读不到（{st or err}）")
            elif b != want: probs.append(f"线上 {key} {len(b)}/{sha(b)[:12]} ≠ $P 原字节")
    raws = {}
    for ch in ORDER:
        raw = live(ch); raws[ch] = raw
        if sha(raw) != BEFORE[ch][0] or raw != base_ptr(ch):
            try: pk = json.loads(raw).get("pack")
            except Exception: pk = "?"
            probs.append(f"线上 {ch} 不是切换前原字节（SHA {sha(raw)[:12]}，pack {pk}；应 {BEFORE[ch][0][:12]} {BEFORE[ch][1]}），有人动过 {ch}")
    if probs: out(False, 1, cmd="prepare", checkOnly=a.check_only, problemCount=len(probs), problems=probs)
    news = {}
    for ch in ORDER:
        d = json.loads(raws[ch])
        d.update({"pack": PACK, "catalog": f"{ORIGIN}pack/{PACK}/catalog.json", "catalog_sha256": a.expect_sha, "catalog_bytes": a.expect_bytes,
                  "published_at": a.published_at})
        news[ch] = ptr_bytes(d)
        kp = key_problems(raws[ch], news[ch], a.expect_sha, a.expect_bytes)
        if kp: out(False, 1, cmd="prepare", channel=ch, problems=kp)
    summary = {ch: {"before": sha(raws[ch])[:12], "after": sha(news[ch])[:12], "afterBytes": len(news[ch])} for ch in ORDER}
    if a.check_only:
        out(True, 0, cmd="prepare", checkOnly=True, beforeUpload=a.before_upload, wrote=False, catalog={"sha256": a.expect_sha, "bytes": a.expect_bytes},
            online=online, live={ch: {"pack": BEFORE[ch][1], "sha256": BEFORE[ch][0][:12]} for ch in ORDER}, preview=summary)
    for sub in ("channels", "rollback", "preflight"): os.makedirs(os.path.join(a.out, sub), exist_ok=True)
    for ch in ORDER:
        open(os.path.join(a.out, "channels", f"{ch}.json"), "wb").write(news[ch])
        open(os.path.join(a.out, "rollback", f"{ch}.json"), "wb").write(raws[ch])
    s = {"pack": PACK, "preparedAt": default_published_at(), "publishedAt": a.published_at, "catalog": {"sha256": a.expect_sha, "bytes": a.expect_bytes},
         "channels": {ch: {"phase": "pending", "beforeSha256": sha(raws[ch]), "beforePack": BEFORE[ch][1], "afterSha256": sha(news[ch]),
                           "afterBytes": len(news[ch]), "preflight": None} for ch in ORDER}}
    open(sp, "w", encoding="utf-8", newline="\n").write(json.dumps(s, ensure_ascii=False, indent=1) + "\n")
    out(True, 0, cmd="prepare", catalog=s["catalog"], channels=summary, next="gate dev")


def order_problem(S, ch):
    i = ORDER.index(ch)
    for prev in ORDER[:i]:
        if S.phase(prev) != "done": return f"{prev} 还没切完（阶段 {S.phase(prev)}），不能切 {ch}"
    for ph in ORDER:
        if S.phase(ph) == "rolled-back": return f"{ph} 已回滚，本卡停止；等 hark-sk"
    return None


def cmd_gate(a):
    S = St(a.out); ch = a.channel
    op = order_problem(S, ch)
    if op: out(False, 2, cmd="gate", channel=ch, error=op)
    if S.phase(ch) in ("readback-failed", "preflight-failed"): out(False, 3, cmd="gate", channel=ch, error=f"{ch} 处于 {S.phase(ch)}，先回滚", next=f"rollback {ch}")
    if S.phase(ch) == "done": out(False, 2, cmd="gate", channel=ch, error=f"{ch} 已切完并通过预检，不要再写", next=nxt(S))
    probs = S.files_ok() + S.others_problems(ch)
    cur = live(ch)
    if probs: out(False, 1, cmd="gate", channel=ch, problems=probs)
    if cur == S.new(ch): out(True, 4, cmd="gate", channel=ch, note=f"{ch} 已是新指针，跳过写入", next=f"readback {ch}")
    if cur != S.rb(ch): out(False, 1, cmd="gate", channel=ch, problems=[f"线上 {ch} 既不是原文也不是新指针（SHA {sha(cur)[:12]}）"])
    c = S.s["channels"][ch]
    out(True, 0, cmd="gate", channel=ch, write=f"channels/{ch}.json", objectKey=f"pack/channels/{ch}.json", sha256=c["afterSha256"],
        bytes=c["afterBytes"], next=f"写 pack/channels/{ch}.json 后 readback {ch}")


def cmd_readback(a):
    S = St(a.out); ch = a.channel
    op = order_problem(S, ch)
    if op: out(False, 2, cmd="readback", channel=ch, error=op)
    if S.phase(ch) in ("readback-failed", "preflight-failed"): out(False, 3, cmd="readback", channel=ch, next=f"rollback {ch}")
    probs = S.files_ok()
    if probs: out(False, 1, cmd="readback", channel=ch, problems=probs)
    cur = live(ch); bad = []
    if cur == S.rb(ch): out(False, 1, cmd="readback", channel=ch, problems=[f"线上 {ch} 仍是切换前原文（还没写或没生效）"])
    if cur != S.new(ch): bad.append(f"线上 {ch} 不是新指针原字节（SHA {sha(cur)[:12]}，应 {S.s['channels'][ch]['afterSha256'][:12]}）")
    bad += S.others_problems(ch)
    st, catb, err = get(f"pack/{PACK}/catalog.json")
    if catb is None or sha(catb) != S.cat[0] or len(catb) != S.cat[1]: bad.append(f"按新指针读 {PACK} 目录失败或 SHA 不对（{st or err}）")
    if bad:
        S.set(ch, phase="readback-failed", readbackProblems=bad)
        out(False, 3, cmd="readback", channel=ch, problems=bad, next=f"rollback {ch}")
    if S.phase(ch) != "done": S.set(ch, phase="readback-ok", liveSha256=sha(cur))
    out(True, 0, cmd="readback", channel=ch, after=sha(cur), next=(f"preflight {ch}" if S.phase(ch) != "done" else nxt(S)))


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


def expect_pf(S, ch):
    return {"mode": "online", "channel": ch, "outcome": "updated", "localPack": PREV, "pack": PACK, "catalogSha256": S.cat[0], "catalogBytes": S.cat[1],
            "semanticSha256": SEM_SHA, "actions": 296, "newPresent": True, "untouchedFieldDiff": 0, "newMediaFiles": 3, "badMediaFiles": 0,
            "semanticComplete": 295, "pending": ["breaking-airflare"], "voiceGuideActions": 295, "noVoiceGuide": ["breaking-airflare"],
            "newGuideSentences": 0, "missingClips": 0, "textMismatch": 0, "aiCatalogProblems": 0, "aiHasNew": False, "problems": []}


def cmd_preflight(a):
    S = St(a.out); ch = a.channel
    if S.phase(ch) == "done": out(True, 0, cmd="preflight", channel=ch, note=f"{ch} 已通过，跳过", next=nxt(S))
    if S.phase(ch) != "readback-ok": out(False, 2, cmd="preflight", channel=ch, error=f"{ch} 阶段 {S.phase(ch)}，要先 readback 通过")
    if len(a.log) != len(SDKS): out(False, 2, cmd="preflight", error=f"要 {len(SDKS)} 个日志（{' '.join(SDKS)}）")
    rows, probs, want = [], [], expect_pf(S, ch)
    for sdk, lp in zip(SDKS, a.log):
        try: j, passed, ex, nrow = parse_log(lp)
        except OSError as e: j, passed, ex, nrow = None, False, None, 0; probs.append(f"{sdk}: 读不到日志 {e}")
        r = {"sdk": sdk, "log": lp, "exit": ex, "allPassed": passed}
        if not os.path.basename(lp).startswith(f"{ch}-{sdk}."): probs.append(f"{sdk}: 日志文件名 {os.path.basename(lp)} 不是 {ch}-{sdk}.log（顺序不对）")
        if j is None: probs.append(f"{sdk}: 日志里没有 AIRFLARE_PREFLIGHT 行")
        else:
            if nrow != 1: probs.append(f"{sdk}: 日志里有 {nrow} 种不同的 AIRFLARE_PREFLIGHT 行（应只有 1 种；日志被追加过？）")
            r.update({k: j.get(k) for k in ("mode", "channel", "outcome", "localPack", "pack", "catalogSha256", "actions", "problems")})
            r["sdkField"] = j.get("sdk")
            if j.get("sdk") != SDK_FIELD[sdk]: probs.append(f"{sdk}: 日志 sdk = {j.get('sdk')}（应 {SDK_FIELD[sdk]}；日志顺序或 worktree 不对）")
            for k, v in want.items():
                if j.get(k) != v: probs.append(f"{sdk}: {k} = {json.dumps(j.get(k), ensure_ascii=False)[:200]} ≠ {json.dumps(v, ensure_ascii=False)}")
            if j.get("guideSentences") != j.get("baseGuideSentences"): probs.append(f"{sdk}: guideSentences {j.get('guideSentences')} ≠ 基线 {j.get('baseGuideSentences')}")
            t = j.get("track") or {}
            if (t.get("fileOk"), t.get("trackFrames"), t.get("startMarkers"), t.get("loopAngleMarkers")) != (True, 621, 5, 8):
                probs.append(f"{sdk}: track {t}")
        if not passed: probs.append(f"{sdk}: 没有 All tests passed")
        if ex != 0: probs.append(f"{sdk}: FLUTTER_EXIT = {ex}")
        rows.append(r)
    if probs:
        S.set(ch, phase="preflight-failed", preflight={"ok": False, "rows": rows, "problems": probs})
        out(False, 3, cmd="preflight", channel=ch, problems=probs[:30], next=f"rollback {ch}")
    S.set(ch, phase="done", preflight={"ok": True, "rows": rows})
    out(True, 0, cmd="preflight", channel=ch, sdks=list(SDKS), next=nxt(S))


def cmd_rollback_verify(a):
    S = St(a.out); ch = a.channel
    if S.phase(ch) not in ("readback-failed", "preflight-failed", "rolled-back"): out(False, 2, cmd="rollback-verify", channel=ch, error=f"{ch} 阶段 {S.phase(ch)}，不需要回滚")
    cur = live(ch)
    if cur != S.rb(ch): out(False, 1, cmd="rollback-verify", channel=ch, problems=[f"线上 {ch} 不是回滚原文（SHA {sha(cur)[:12]}，应 {S.s['channels'][ch]['beforeSha256'][:12]}）"])
    S.set(ch, phase="rolled-back")
    wp = S.others_problems(ch)
    if wp: out(False, 1, cmd="rollback-verify", channel=ch, live=sha(cur), note=f"{ch} 已回到原文", problems=wp)
    done = [c for c in ORDER if S.phase(c) == "done"]
    out(True, 0, cmd="rollback-verify", channel=ch, live=sha(cur), stillOnNew=done, next="停：回报 hark-sk（已切完的渠道保持新指针，等指示）")


def nxt(S):
    for ch in ORDER:
        ph = S.phase(ch)
        if ph == "done": continue
        if ph == "rolled-back": return f"停：{ch} 已回滚"
        if ph in ("readback-failed", "preflight-failed"): return f"rollback {ch}"
        if ph == "readback-ok": return f"preflight {ch}"
        cur = live(ch)
        if cur == S.new(ch): return f"readback {ch}"
        if cur == S.rb(ch): return f"gate {ch}"
        return f"停：线上 {ch} 是未知内容"
    return "report"


def cmd_status(a):
    if not os.path.isfile(os.path.join(a.out, "state.json")): out(True, 0, cmd="status", prepared=False, next="prepare")
    S = St(a.out); lab = {}
    for ch in ORDER:
        b = live(ch)
        lab[ch] = f"{PACK}(新)" if b == S.new(ch) else f"{BEFORE[ch][1]} 原文" if b == S.rb(ch) else f"未知 {sha(b)[:12]}"
    out(True, 0, cmd="status", prepared=True, live=lab, phases={ch: S.phase(ch) for ch in ORDER}, next=nxt(S))


def cmd_report(a):
    S = St(a.out); rep = {}
    for ch in ORDER:
        b = live(ch); c = S.s["channels"][ch]
        rep[ch] = {"pack": json.loads(b).get("pack"), "sha256": sha(b), "phase": c["phase"], "before": c["beforeSha256"], "after": c["afterSha256"],
                   "preflightOk": (c.get("preflight") or {}).get("ok"),
                   "preflight": ({r["sdk"]: (r.get("outcome"), r.get("pack"), r.get("channel")) for r in c["preflight"]["rows"]} if c.get("preflight") else None),
                   "rollback": os.path.abspath(os.path.join(a.out, "rollback", f"{ch}.json"))}
    allok = all(rep[ch]["phase"] == "done" and rep[ch]["sha256"] == rep[ch]["after"] and rep[ch]["pack"] == PACK for ch in ORDER)
    out(allok, 0 if allok else 1, cmd="report", catalog=S.s["catalog"], channels=rep)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    p = sub.add_parser("prepare"); p.add_argument("--out", required=True); p.add_argument("--pack-dir", required=True)
    p.add_argument("--expect-sha", required=True); p.add_argument("--expect-bytes", type=int, required=True)
    p.add_argument("--published-at", type=published_at, default=default_published_at())
    p.add_argument("--check-only", action="store_true", help="只读核对，不写 $V（hark-sk 沙箱用）")
    p.add_argument("--before-upload", action="store_true", help="与 --check-only 同用：r2-v30 还没上传，跳过线上 r2-v30 对象核对")
    for c in ("gate", "readback", "rollback-verify"):
        p = sub.add_parser(c); p.add_argument("channel", choices=ORDER); p.add_argument("--out", required=True)
    p = sub.add_parser("preflight"); p.add_argument("channel", choices=ORDER); p.add_argument("--out", required=True); p.add_argument("--log", nargs="+", required=True)
    p = sub.add_parser("status"); p.add_argument("--out", required=True)
    p = sub.add_parser("report"); p.add_argument("--out", required=True)
    a = ap.parse_args()
    {"prepare": cmd_prepare, "gate": cmd_gate, "readback": cmd_readback, "preflight": cmd_preflight,
     "rollback-verify": cmd_rollback_verify, "status": cmd_status, "report": cmd_report}[a.cmd](a)


if __name__ == "__main__": main()
