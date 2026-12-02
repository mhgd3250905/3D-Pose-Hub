#!/usr/bin/env python3
"""r2-v40 共用 pack **切 beta → stable** 的指针工具（卡 POINTER-R2-V40-BETA-STABLE.md 用）。
由 pointer_r2v40.py（dev / af-plans/dev，2026-11-30 渲染机已切成、六版目录 + 四版 plans + AF 预检全过）与
tools/fingers-out-r1/publish/pointer_r2v29_beta.py / _stable.py 的写法改。

依据：开哥本人 2026-11-30 22:59 主聊天「确认！」——共用 pack/channels/beta.json 与 stable.json 切到 r2-v40，先 beta，预检通过再 stable；
af-plans/beta、af-plans/stable 保持 404 不建；dev、af-plans/dev 不动。

两个对象依次切，**都是覆盖已有对象**（If-Match）：
  1) beta   = pack/channels/beta.json   （线上原文 r2-v32 + flare-plans-r5，ed8e6443…）
  2) stable = pack/channels/stable.json （线上原文同上，ed8e6443…）
新内容（两个对象同一份字节，prepare 时生成一次）= 线上 dev 指针（313b0a1e…，r2-v40 + flare-plans-r5）原样，只把 published_at 换成 prepare 时刻；
等价于 beta 原文只换 pack / catalog / catalog_sha256 / catalog_bytes / published_at 5 个键（两种说法工具都核）。指针里没有 channel 字段。
catalog = 线上 pack/r2-v40/catalog.json（与 dev 指针所指同一份，6,331,805 B，46f43086…；不重新打包），plans 原样 flare-plans-r5（319e497a…，40,530 B）。
全程核：dev（313b0a1e…）、af-plans/dev（c6fd815e…）= 原字节；af-plans/beta、af-plans/stable = 404。
每个对象「门禁 → 写一个对象 → 回读 → SDK 线上预检，不过就只回滚这个对象并停下」：
  预检 = 六版 SDK 目录预检（r40_preflight_test.dart，R40_CHANNEL=<渠道>；旧 SDK 照样解析 300/300（含 breaking-airflare r9g 轨道 / 循环 / 形变描述符）；
         名单 39 个只在允许的键上变；104 个新媒体按 downloadUrl 下载核字节）+ 四版 plans 预检（plans40_preflight_test.dart，R40_CHANNEL=<渠道>，flare-plans-r5）。
  另：prepare / readback 在 Python 里直接核线上 r2-v40 目录里 breaking-airflare 原始 JSON = r2-v39 基线、motionTrack revision r9g、
      主轨道 / 循环 / 形变包描述 = 写死值，且这 3 个对象线上字节 / SHA 对。
回滚：写回切换前原文（rollback/beta.json、rollback/stable.json = ed8e6443…，= live-before-bs 原字节；If-Match 覆盖，不删除任何对象）。
stable 失败只回滚 stable（beta 保持 r2-v40）；回滚后停下等 hark-sk。
本脚本不写任何线上对象：指针由渲染机按卡里「写入方式」写；本脚本只做写前门禁、写后回读、预检判定、回滚核对和状态记录。

  python pointer_r2v40_bs.py prepare --out $V [--published-at <ISO>] [--check-only]
  python pointer_r2v40_bs.py gate <beta|stable> --out $V
  python pointer_r2v40_bs.py readback <beta|stable> --out $V
  python pointer_r2v40_bs.py preflight <beta|stable> --out $V --log l1 … l6 --plans-log p1 … p4
  python pointer_r2v40_bs.py rollback-verify <beta|stable> --out $V
  python pointer_r2v40_bs.py status --out $V
  python pointer_r2v40_bs.py report --out $V
退出码：0 通过；1 核对不过（停下，不写）；2 拒绝（顺序不对 / 已准备 / 已回滚 / 用法，含 dev 等其他渠道参数）；3 必须回滚当前这个对象；4 gate：已经是新内容（续跑：跳过写入，直接 readback）。
测试：环境变量 R40_ORIGIN=<本地目录> 时从该目录读「线上」对象（不联网），见 test_pointer_r2v40_bs.py。
"""
import argparse, hashlib, json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.join(ROOT, "tools", "app-pack"))
import gitbytes  # noqa: E402
import verify_r2_v40 as V  # noqa: E402  fetch（退避规则、R40_ORIGIN）
import common_r2v40 as K  # noqa: E402
import pointer_r2v40 as P40  # noqa: E402  预检日志解析 / 期望值常量（与切 dev 同一套）
from catalog_pointer import default_published_at, published_at, validate_catalog_pointer  # noqa: E402

PACK = "r2-v40"
PREV = "r2-v39"
ORIGIN = V.ORIGIN
ORDER = ("beta", "stable")
KEY = {"beta": "pack/channels/beta.json", "stable": "pack/channels/stable.json",
       "dev": "pack/channels/dev.json", "af-dev": "pack/channels/af-plans/dev.json"}
WATCH = ("dev", "af-dev")                        # 本卡全程必须保持原字节
AF_ABSENT = ("pack/channels/af-plans/beta.json", "pack/channels/af-plans/stable.json")   # 必须一直 404
KEYS = K.PTR_CHANGED                             # beta / stable 只允许改这 5 个键
# 写死：线上 r2-v40 目录（PUBLISH-R2-V40 上传，= dev 指针所指；2026-11-30 23:0x CST hark-sk 只读核过）
CAT_SHA, CAT_BYTES = "46f43086451154ce860825a399d2be8aa4f9c90582098de97f1e1f1a7ff85172", 6331805
SEM_SHA, SEM_BYTES = K.SRC_SEMANTIC_SHA, K.SRC_SEMANTIC_BYTES   # r2-v40 semantic catalog = r2-v39 原字节（562bdf67…，389,838 B）
# 写死：切换前线上指针原字节（2026-11-30 23:0x CST hark-sk 只读核过，= live-before-bs/<渠道>-pointer.json）
BEFORE = {"beta": ("ed8e644378593185718e94602f70bcff128fb9785070358bb013711eccd6bfbd", "r2-v32", 551),
          "stable": ("ed8e644378593185718e94602f70bcff128fb9785070358bb013711eccd6bfbd", "r2-v32", 551),
          "dev": ("313b0a1e66b9f2a3c956dd5c16142e27fadbdae43af3ff94abedd104937e702b", "r2-v40", 551),
          "af-dev": ("c6fd815e8732e2380497d2f610188ffc61a85f86d4e294df8d91c8e0b4b783de", "r2-v40", 543)}
PLANS_VERSION, PLANS_KEY, PLANS_SHA, PLANS_BYTES = K.PLANS_VERSION, K.PLANS_KEY, K.PLANS_SHA, K.PLANS_BYTES
PV_KEY, PV_SHA, PV_BYTES = V.PV_KEY, K.PV_SHA, K.PV_BYTES
SDKS, PLAN_SDKS = P40.SDKS, P40.PLAN_SDKS
TAG, PTAG = P40.TAG, P40.PTAG
# breaking-airflare（r2-v40 沿用 r2-v39 对象）：主轨道 r9g / 循环 r9g-loop-r1 / 形变包 af-dev-r6-r2
AF = K.AF
AF_TRACK = {"path": "media/breaking-airflare/r2-v39/breaking-airflare.track.json", "bytes": 687330,
            "sha256": "2d2a4011ce3766860af98edf652ffd0cbaa0b496e5624d4a3afc7951bb75939a", "revision": "r9g"}
AF_LOOP = {"path": "media/breaking-airflare/r2-v39/breaking-airflare.loop-track.json", "bytes": 262903,
           "sha256": "31441f4b7a2d48a1e0e252801f449e60e02dad0eadf4eec199803b7f79ae80a2"}
AF_DEFORMATION = {"path": "media/breaking-airflare/r2-v39/af-dev-r6-r2/af-r6-deformation.json", "bytes": 9718,
                  "sha256": "dce720575d30422b6b68f5511c2b1d117d67af9abdb2a4f1617d2000e4af55c6", "assetName": "af-r6-deformation.json",
                  "contentType": "application/json",
                  "downloadUrl": "https://media.uuugk.win/pack/r2-v1/media/breaking-airflare/r2-v39/af-dev-r6-r2/af-r6-deformation.json", "status": "ready"}


def sha(b): return hashlib.sha256(b).hexdigest()


def out(ok, code, **kw):
    print(json.dumps({"ok": ok, **kw}, ensure_ascii=False)); sys.exit(code)


def get(key, method="GET"):
    return V.fetch(ORIGIN + key, method)


def get_url(url):
    return V.fetch(url, "GET")


def live(ch):
    st, b, err = get(KEY[ch])
    if b is None: out(False, 1, error=f"读不到 {KEY[ch]} {st or err}（网络：按退避已重试 6 次；稍后同一条命令重跑）")
    return b


def base_ptr(ch): return gitbytes.blob(os.path.join(HERE, "live-before-bs", f"{ch}-pointer.json"))
def ptr_bytes(d): return K.ptr_bytes(d)
def r5_plans(): return json.loads(base_ptr("beta"))["plans"]


def r5_ok(p):
    return (p.get("version"), p.get("url"), p.get("bytes"), p.get("sha256"), p.get("min_sdk")) == (PLANS_VERSION, ORIGIN + PLANS_KEY, PLANS_BYTES, PLANS_SHA, "1.0.2")


def key_problems(before_b, after_b, dev_b):
    """before = 该渠道线上原文（只许改 5 个键、plans 原样、键顺序不变）；另核 = 线上 dev 指针只差 published_at（或完全相同）。"""
    probs = []
    a, b, d = json.loads(before_b), json.loads(after_b), json.loads(dev_b)
    if not r5_ok(a.get("plans") or {}): probs.append("切换前 plans 不是 flare-plans-r5")
    if b.get("plans") != a.get("plans"): probs.append("plans 变了（应原样 flare-plans-r5）")
    if b.get("pack") != PACK or b.get("catalog") != f"{ORIGIN}pack/{PACK}/catalog.json" or b.get("catalog_sha256") != CAT_SHA or b.get("catalog_bytes") != CAT_BYTES:
        probs.append(f"新指针 pack / catalog / catalog_sha256 / catalog_bytes 不是 {PACK} 的值")
    probs += [f"不允许改的键 {k}" for k in sorted(set(a) | set(b)) if k not in KEYS and a.get(k, "<缺>") != b.get(k, "<缺>")]
    probs += [f"缺键 {k}" for k in KEYS if k not in b]
    if list(a) != list(b): probs.append("键顺序与切换前不同")
    if list(d) != list(b) or {k: v for k, v in b.items() if k != "published_at"} != {k: v for k, v in d.items() if k != "published_at"}:
        probs.append("新指针除 published_at 外与线上 dev 指针不同")
    if "channel" in b: probs.append("指针里出现了 channel 字段（模板没有）")
    try: validate_catalog_pointer(b)
    except Exception as e: probs.append(f"指针不合法：{e}")
    return probs


def catalog_problems():
    """线上 pack/r2-v40 目录 = 写死值；breaking-airflare 原始 JSON = r2-v39 基线、r9g 描述符写死值、3 个 AF 对象线上字节对。"""
    probs = []
    st, catb, err = get(f"pack/{PACK}/catalog.json")
    if catb is None or (len(catb), sha(catb)) != (CAT_BYTES, CAT_SHA):
        return [f"线上 pack/{PACK}/catalog.json 读不到或不是 {CAT_BYTES} B {CAT_SHA[:12]}（{st or err}{'' if catb is None else f'；{len(catb)} B {sha(catb)[:12]}'}）"]
    st, semb, err = get(f"pack/{PACK}/catalog/catalog.json")
    if semb is None or (len(semb), sha(semb)) != (SEM_BYTES, SEM_SHA): probs.append(f"线上 pack/{PACK}/catalog/catalog.json 读不到或不符（{st or err}）")
    c = json.loads(catb)
    sref = c.get("semanticCatalog") or {}
    if (sref.get("sha256"), sref.get("bytes")) != (SEM_SHA, SEM_BYTES): probs.append(f"目录 semanticCatalog {sref} 不是 562bdf67… / {SEM_BYTES}")
    if c.get("pack") != PACK or c.get("previousPack") != PREV or len(c.get("actions") or []) != K.N_ACTIONS:
        probs.append(f"目录 pack / previousPack / 动作数 = {c.get('pack')} / {c.get('previousPack')} / {len(c.get('actions') or [])}")
    base = json.loads(open(os.path.join(K.BASE_DIR, "catalog.json"), "rb").read())   # r2-v39 基线（JSON 比较与行尾无关）
    af = next((x for x in c.get("actions") or [] if x.get("id") == AF), None)
    afb = next((x for x in base.get("actions") or [] if x.get("id") == AF), None)
    if af is None: return probs + [f"目录里没有 {AF}"]
    if K.dump(af) != K.dump(afb): probs.append(f"{AF} 原始 JSON 与 r2-v39 基线不同")
    mt = af.get("motionTrack") or {}
    if (mt.get("path"), mt.get("bytes"), mt.get("sha256"), mt.get("revision")) != (AF_TRACK["path"], AF_TRACK["bytes"], AF_TRACK["sha256"], AF_TRACK["revision"]):
        probs.append(f"{AF} motionTrack 主轨道描述不是 r9g 写死值")
    lp = mt.get("loop") or {}
    if (lp.get("path"), lp.get("bytes"), lp.get("sha256")) != (AF_LOOP["path"], AF_LOOP["bytes"], AF_LOOP["sha256"]):
        probs.append(f"{AF} motionTrack.loop 描述不是 r9g-loop 写死值")
    if mt.get("deformation") != AF_DEFORMATION: probs.append(f"{AF} motionTrack.deformation 描述不是 af-dev-r6-r2 写死值")
    for lab, desc in (("主轨道 r9g", mt), ("循环轨道", lp), ("形变包", mt.get("deformation") or {})):
        url = desc.get("downloadUrl")
        if not url: probs.append(f"{AF} {lab} 没有 downloadUrl"); continue
        st, b, err = get_url(url)
        if b is None or (len(b), sha(b)) != (desc.get("bytes"), desc.get("sha256")): probs.append(f"线上 {AF} {lab} 读不到或字节 / SHA 不对（{st or err}）")
    return probs


def plans_online_problems():
    probs = []
    for key, nb, hs, lab in ((PLANS_KEY, PLANS_BYTES, PLANS_SHA, PLANS_VERSION), (PV_KEY, PV_BYTES, PV_SHA, "flare-plan-voice-r4 manifest")):
        st, b, err = get(key)
        if b is None or (len(b), sha(b)) != (nb, hs): probs.append(f"线上 {lab} 读不到或不符（{st or err}）")
    return probs


def absent_problems():
    probs = []
    for key in AF_ABSENT:
        st, _, err = get(key, "HEAD")
        if st != 404: probs.append(f"线上 {key} 不是 404（{st or err}），本卡不该有 AF beta / stable 指针")
    return probs


def watch_problems():
    probs = []
    for ch in WATCH:
        b = live(ch)
        if b != base_ptr(ch) or sha(b) != BEFORE[ch][0]: probs.append(f"线上 {KEY[ch]} 不是原字节（{sha(b)[:12]}，应 {BEFORE[ch][0][:12]}），本卡不动 {ch}，有人动过")
    return probs + absent_problems()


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
        c = self.s["channels"][ch]; c.update(kw); c["updatedAt"] = default_published_at()
        tmp = self.p + ".tmp"
        open(tmp, "w", encoding="utf-8", newline="\n").write(json.dumps(self.s, ensure_ascii=False, indent=1) + "\n"); os.replace(tmp, self.p)

    def expected(self, ch):
        if self.phase(ch) in ("done", "readback-ok"): return self.new(ch)
        return self.rb(ch)

    def files_ok(self):
        probs = []
        for ch in ORDER:
            c = self.s["channels"][ch]
            if sha(self.new(ch)) != c["afterSha256"]: probs.append(f"channels/{ch}.json 与 prepare 时不同")
            if sha(self.rb(ch)) != BEFORE[ch][0] or self.rb(ch) != base_ptr(ch): probs.append(f"rollback/{ch}.json 不是 {ch} 切换前原字节")
            probs += [f"{ch}: {x}" for x in key_problems(self.rb(ch), self.new(ch), base_ptr("dev"))]
        if self.new("beta") != self.new("stable"): probs.append("channels/beta.json 与 channels/stable.json 不是同一份字节")
        return probs

    def others_problems(self, cur):
        probs = watch_problems()
        for ch in ORDER:
            if ch == cur: continue
            b = live(ch)
            if b != self.expected(ch): probs.append(f"线上 {KEY[ch]} 不是应有内容（{sha(b)[:12]}；阶段 {self.phase(ch)}），有人动过")
        return probs


def cmd_prepare(a):
    sp = os.path.join(a.out, "state.json")
    if not a.check_only and os.path.exists(sp): out(False, 2, cmd="prepare", error=f"{sp} 已存在（已 prepare 过）：不覆盖，用 status 看下一步")
    probs = []
    raws = {ch: live(ch) for ch in ORDER + WATCH}
    for ch in ORDER + WATCH:
        if sha(raws[ch]) != BEFORE[ch][0] or raws[ch] != base_ptr(ch):
            probs.append(f"线上 {KEY[ch]} 不是切换前原字节（{sha(raws[ch])[:12]} {len(raws[ch])} B；应 {BEFORE[ch][0][:12]} {BEFORE[ch][1]}），有人动过")
    probs += absent_problems()
    probs += catalog_problems()
    probs += plans_online_problems()
    d = json.loads(raws["dev"])
    if (d.get("catalog_sha256"), d.get("catalog_bytes"), d.get("pack")) != (CAT_SHA, CAT_BYTES, PACK): probs.append("线上 dev 指针所指目录不是写死的 r2-v40 目录")
    if probs: out(False, 1, cmd="prepare", checkOnly=a.check_only, problemCount=len(probs), problems=probs)
    d["published_at"] = a.published_at
    new = ptr_bytes(d)
    for ch in ORDER:
        kp = key_problems(raws[ch], new, raws["dev"])
        if kp: out(False, 1, cmd="prepare", channel=ch, problems=kp)
    devdiff = sorted(k for k in set(d) | set(json.loads(raws["dev"])) if d.get(k) != json.loads(raws["dev"]).get(k))
    preview = {"sha256": sha(new), "bytes": len(new), "publishedAt": a.published_at, "diffVsLiveDev": devdiff,
               "diffVsLiveBeta": sorted(k for k in d if d.get(k) != json.loads(raws["beta"]).get(k)), "plans": d["plans"]["version"]}
    if a.check_only: out(True, 0, cmd="prepare", checkOnly=True, wrote=False, catalog={"sha256": CAT_SHA, "bytes": CAT_BYTES}, newPointer=preview)
    for sub in ("channels", "rollback", "preflight"): os.makedirs(os.path.join(a.out, sub), exist_ok=True)
    for ch in ORDER:
        open(os.path.join(a.out, "channels", f"{ch}.json"), "wb").write(new)
        open(os.path.join(a.out, "rollback", f"{ch}.json"), "wb").write(raws[ch])
    s = {"pack": PACK, "preparedAt": default_published_at(), "publishedAt": a.published_at, "catalog": {"sha256": CAT_SHA, "bytes": CAT_BYTES},
         "semantic": {"sha256": SEM_SHA, "bytes": SEM_BYTES}, "plans": {"version": PLANS_VERSION, "sha256": PLANS_SHA, "bytes": PLANS_BYTES, "kept": True},
         "newMediaFiles": 104,
         "channels": {ch: {"phase": "pending", "objectKey": KEY[ch], "beforeSha256": sha(raws[ch]), "beforePack": BEFORE[ch][1],
                           "rollbackSha256": sha(raws[ch]), "afterSha256": sha(new), "afterBytes": len(new), "preflight": None} for ch in ORDER}}
    open(sp, "w", encoding="utf-8", newline="\n").write(json.dumps(s, ensure_ascii=False, indent=1) + "\n")
    out(True, 0, cmd="prepare", catalog=s["catalog"], plans=s["plans"], newPointer=preview,
        channels={ch: {"objectKey": KEY[ch], "before": sha(raws[ch])[:12], "after": sha(new)[:12], "afterBytes": len(new)} for ch in ORDER}, next="gate beta")


def order_problem(S, ch):
    for ph in ORDER:
        if S.phase(ph) == "rolled-back": return f"{ph} 已回滚，本卡停止；等 hark-sk"
    for prev in ORDER[:ORDER.index(ch)]:
        if S.phase(prev) != "done": return f"{prev} 还没切完（阶段 {S.phase(prev)}），不能切 {ch}"
    return None


def cmd_gate(a):
    S = St(a.out); ch = a.channel
    op = order_problem(S, ch)
    if op: out(False, 2, cmd="gate", channel=ch, error=op)
    if S.phase(ch) in ("readback-failed", "preflight-failed"): out(False, 3, cmd="gate", channel=ch, error=f"{ch} 处于 {S.phase(ch)}，先回滚", next=f"rollback {ch}")
    if S.phase(ch) == "done": out(False, 2, cmd="gate", channel=ch, error=f"{ch} 已切完并通过预检，不要再写", next=nxt(S))
    probs = S.files_ok() + S.others_problems(ch)
    if probs: out(False, 1, cmd="gate", channel=ch, problems=probs)
    cur = live(ch)
    if cur == S.new(ch): out(True, 4, cmd="gate", channel=ch, note=f"{ch} 已是新指针，跳过写入", next=f"readback {ch}")
    if cur != S.rb(ch): out(False, 1, cmd="gate", channel=ch, problems=[f"线上 {KEY[ch]} 既不是切换前也不是新指针（{sha(cur)[:12]}）"])
    c = S.s["channels"][ch]
    out(True, 0, cmd="gate", channel=ch, write=f"channels/{ch}.json", objectKey=KEY[ch], mode="If-Match（ETag）覆盖",
        sha256=c["afterSha256"], bytes=c["afterBytes"], next=f"写 {KEY[ch]} 后 readback {ch}")


def cmd_readback(a):
    S = St(a.out); ch = a.channel
    op = order_problem(S, ch)
    if op: out(False, 2, cmd="readback", channel=ch, error=op)
    if S.phase(ch) in ("readback-failed", "preflight-failed"): out(False, 3, cmd="readback", channel=ch, next=f"rollback {ch}")
    probs = S.files_ok()
    if probs: out(False, 1, cmd="readback", channel=ch, problems=probs)
    cur = live(ch)
    if cur == S.rb(ch): out(False, 1, cmd="readback", channel=ch, problems=[f"线上 {KEY[ch]} 仍是切换前（还没写或没生效）"])
    bad = []
    if cur != S.new(ch): bad.append(f"线上 {KEY[ch]} 不是新指针原字节（{sha(cur)[:12]}，应 {S.s['channels'][ch]['afterSha256'][:12]}）")
    bad += S.others_problems(ch)
    bad += catalog_problems()
    bad += plans_online_problems()
    if bad:
        S.set(ch, phase="readback-failed", readbackProblems=bad)
        out(False, 3, cmd="readback", channel=ch, problems=bad, next=f"rollback {ch}")
    if S.phase(ch) != "done": S.set(ch, phase="readback-ok", liveSha256=sha(cur))
    out(True, 0, cmd="readback", channel=ch, after=sha(cur), next=(f"preflight {ch}" if S.phase(ch) != "done" else nxt(S)))


def expect_pf(S, ch):
    return {"mode": "online", "channel": ch, "outcome": "updated", "localPack": PREV, "pack": PACK, "catalogSha256": CAT_SHA, "catalogBytes": CAT_BYTES,
            "semanticSha256": SEM_SHA, "actions": 300, "parsedActions": 300, "baseParsedActions": 300,
            "changedCount": 39, "changedMatchesList": True, "untouchedFieldDiff": 0, "fixFieldsOutsideAllowed": [],
            "topLevelDiff": ["id", "mediaDistribution", "pack", "previousPack", "sourceCommit"],
            "mediaDistributionDiff": ["mediaDistribution.mediaBytes", "mediaDistribution.note", "mediaDistribution.version"],
            "newMediaFiles": 104, "newMediaFilesOk": 104, "badMediaFiles": 0, "typedMismatch": 0, "coverFrames": P40.COVER_FRAMES,
            "afUnchanged": True, "semanticComplete": 299, "pending": [AF], "voiceGuideActions": 299, "noVoiceGuide": [AF],
            "missingClips": 0, "textMismatch": 0, "aiCatalogProblems": 0, "unrouted": [], "problems": []}


def expect_plans_pf(S, ch):
    return {"mode": "online", "channel": ch, "outcome": "updated", "pack": PACK, "pointerPlans": PLANS_VERSION, "plansVersion": PLANS_VERSION,
            "plansSha256": PLANS_SHA, "minCatalogPack": "r2-v31", "warmupItems": 25, "sections": {"stretch": 18, "activation": 7},
            "activation": P40.ACTIVATION, "unknownDrills": [], "voiceFiles": 185,
            "newVoiceClips": [f"{d}:supplemental.general-warmup-r3.{d}" for d in P40.PLAN_NEW_ORDER],
            "newVoiceMissing": [], "fixCueMatchesCatalog": True, "r2v30Snapshot": None, "problems": []}


def cmd_preflight(a):
    S = St(a.out); ch = a.channel
    if S.phase(ch) == "done": out(True, 0, cmd="preflight", channel=ch, note=f"{ch} 已通过，跳过", next=nxt(S))
    if S.phase(ch) != "readback-ok": out(False, 2, cmd="preflight", channel=ch, error=f"{ch} 阶段 {S.phase(ch)}，要先 readback 通过")
    if len(a.log) != len(SDKS): out(False, 2, cmd="preflight", error=f"--log 要 {len(SDKS)} 个日志（{' '.join(SDKS)}）")
    if len(a.plans_log or []) != len(PLAN_SDKS): out(False, 2, cmd="preflight", error=f"--plans-log 要 {len(PLAN_SDKS)} 个日志（{' '.join(PLAN_SDKS)}）")
    rows, probs = [], []

    def cat_extra(sdk, j, pr):
        bg = j.get("baseGuideSentences")
        if not isinstance(bg, int) or j.get("guideSentences") != bg: pr.append(f"catalog {sdk}: guideSentences {j.get('guideSentences')} ≠ 基线 {bg}")
        if j.get("parsedActions") != 300 or j.get("baseParsedActions") != 300: pr.append(f"catalog {sdk}: SDK 解析动作数 {j.get('parsedActions')} / 基线 {j.get('baseParsedActions')} ≠ 300 / 300")

    def plans_extra(sdk, j, pr):
        ev = j.get("events") or []
        if not any(str(e).startswith("plans.updated") for e in ev): pr.append(f"plans {sdk}: events 里没有 plans.updated（{ev[:4]}）")

    P40.check_logs(ch, SDKS, a.log, TAG, expect_pf(S, ch), cat_extra, probs, rows, "catalog")
    P40.check_logs(ch, PLAN_SDKS, a.plans_log, PTAG, expect_plans_pf(S, ch), plans_extra, probs, rows, "plans")
    if probs:
        S.set(ch, phase="preflight-failed", preflight={"ok": False, "rows": rows, "problems": probs})
        out(False, 3, cmd="preflight", channel=ch, problems=probs[:30], next=f"rollback {ch}")
    S.set(ch, phase="done", preflight={"ok": True, "rows": rows})
    out(True, 0, cmd="preflight", channel=ch, next=nxt(S))


def cmd_rollback_verify(a):
    S = St(a.out); ch = a.channel
    if S.phase(ch) not in ("readback-failed", "preflight-failed", "rolled-back"): out(False, 2, cmd="rollback-verify", channel=ch, error=f"{ch} 阶段 {S.phase(ch)}，不需要回滚")
    cur = live(ch)
    if cur != S.rb(ch): out(False, 1, cmd="rollback-verify", channel=ch, problems=[f"线上 {KEY[ch]} 不是回滚内容（{sha(cur)[:12]}，应 {S.s['channels'][ch]['rollbackSha256'][:12]}）"])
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
        return f"停：线上 {KEY[ch]} 是未知内容"
    return "report"


def cmd_status(a):
    if not os.path.isfile(os.path.join(a.out, "state.json")): out(True, 0, cmd="status", prepared=False, next="prepare")
    S = St(a.out); lab = {}
    for ch in ORDER:
        b = live(ch)
        lab[ch] = f"{PACK}(新)" if b == S.new(ch) else f"{BEFORE[ch][1]} 原文（= 回滚内容）" if b == S.rb(ch) else f"未知 {sha(b)[:12]}"
    out(True, 0, cmd="status", prepared=True, live=lab, phases={ch: S.phase(ch) for ch in ORDER}, next=nxt(S))


def cmd_report(a):
    S = St(a.out); rep = {}
    for ch in ORDER:
        b = live(ch); c = S.s["channels"][ch]; j = json.loads(b)
        rep[ch] = {"objectKey": KEY[ch], "pack": j.get("pack"), "plans": (j.get("plans") or {}).get("version"), "sha256": sha(b), "bytes": len(b), "phase": c["phase"],
                   "before": c["beforeSha256"], "after": c["afterSha256"], "preflightOk": (c.get("preflight") or {}).get("ok"),
                   "rollback": os.path.abspath(os.path.join(a.out, "rollback", f"{ch}.json"))}
    for ch in WATCH:
        b = live(ch); rep[ch] = {"objectKey": KEY[ch], "pack": json.loads(b).get("pack"), "sha256": sha(b), "untouched": b == base_ptr(ch)}
    ab = absent_problems()
    rep["afPlansBetaStable404"] = not ab
    allok = all(rep[ch]["phase"] == "done" and rep[ch]["sha256"] == rep[ch]["after"] and rep[ch]["pack"] == PACK and rep[ch]["plans"] == PLANS_VERSION for ch in ORDER) and \
        all(rep[ch]["untouched"] for ch in WATCH) and not ab
    out(allok, 0 if allok else 1, cmd="report", catalog=S.s["catalog"], plans=S.s["plans"], publishedAt=S.s["publishedAt"], channels=rep, problems=ab)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    p = sub.add_parser("prepare"); p.add_argument("--out", required=True)
    p.add_argument("--published-at", type=published_at, default=default_published_at())
    p.add_argument("--check-only", action="store_true", help="只读核对、打印新指针预览，不写 $V（hark-sk 沙箱用）")
    for c in ("gate", "readback", "rollback-verify"):
        p = sub.add_parser(c); p.add_argument("channel", choices=ORDER); p.add_argument("--out", required=True)
    p = sub.add_parser("preflight"); p.add_argument("channel", choices=ORDER); p.add_argument("--out", required=True)
    p.add_argument("--log", nargs="+", required=True); p.add_argument("--plans-log", nargs="+")
    p = sub.add_parser("status"); p.add_argument("--out", required=True)
    p = sub.add_parser("report"); p.add_argument("--out", required=True)
    a = ap.parse_args()
    {"prepare": cmd_prepare, "gate": cmd_gate, "readback": cmd_readback, "preflight": cmd_preflight,
     "rollback-verify": cmd_rollback_verify, "status": cmd_status, "report": cmd_report}[a.cmd](a)


if __name__ == "__main__": main()
