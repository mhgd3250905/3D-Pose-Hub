#!/usr/bin/env python3
"""r2-v39 切指针工具（卡 POINTER-R2-V39-DEV.md 用）。由 tools/airflare-r2-v38/publish/pointer_r2v38.py 改（只换版本、切换前原字节、预检期望值，另核 r9g 轨道 / r9g-loop-r1 / 形变包 af-dev-r6-r2 对象）。
本次只授权 dev（hark-mhgd 2026-11-30 派：AF 主轨道 r9f → r9g + 循环轨道 r9g-loop-r1 + 形变包 af-dev-r6-r1 → af-dev-r6-r2 进 r2-v39；AF 相关视同开哥授权；只到 dev，beta / stable 仍 r2-v32），
两个对象依次切，**两个都是覆盖已有对象**（If-Match）：
  1) dev     = pack/channels/dev.json（共享指针，Flare / Hip / AF 都读）：线上原文（r2-v38）只换 pack / catalog / catalog_sha256 / catalog_bytes / published_at 5 个键，
               plans 原样 flare-plans-r5；
  2) af-dev  = pack/channels/af-plans/dev.json（AirFlare-App 自己的渠道指针；现在 = r2-v38 + af-plans-r1）：线上原文同样只换这 5 个键，
               plans 原样 af-plans-r1（min_catalog_pack r2-v34 ≤ r2-v39）；结果 = 第 1 步新 dev 指针原样、只有 plans 是 AF 描述。
beta / stable（共享与 AF）一律不动，也不在本工具里；af-plans/beta、stable 必须保持 404。
每个对象「门禁 → 写一个对象 → 回读 → SDK 线上预检 → 不过就只回滚这个对象并停下」：
  dev 预检 = 六版 SDK 目录预检（AF39_PREFLIGHT：旧 SDK 照样解析 300/300；r9g 轨道 / r9g-loop-r1 按 downloadUrl 下载核字节；motionTrack.deformation 只当原始 JSON 保留 + 形变包按 downloadUrl 下载核字节、
             full / loop 源轨 = 目录轨道）+ 四版 plans 预检（PLANS39_PREFLIGHT，flare-plans-r5）；
  af-dev 预检 = SDK bc1055e8（= AirFlare-App 锁的 1.0.4）读 AF 渠道（AFPLANS39_PREFLIGHT：目录 r2-v39 + plans.updated + af-plans-r1 快照 + 阶段封面 / r9g 轨道 / 循环轨道 / 形变包可下载 + motionTrack.loop.segments 6 段）。
回滚：两个对象都写回切换前线上原文（rollback/dev.json、rollback/af-dev.json = live-before 原字节；If-Match 覆盖，不删除任何对象）；回滚后停下等 hark-sk。
本脚本不写任何线上对象：指针由渲染机按卡里「写入方式」写；本脚本只做写前门禁、写后回读、预检判定、回滚核对和状态记录。

  python pointer_r2v39.py prepare --out $V --pack-dir $P --expect-sha <64> --expect-bytes <n>
  python pointer_r2v39.py gate <dev|af-dev> --out $V
  python pointer_r2v39.py readback <dev|af-dev> --out $V
  python pointer_r2v39.py preflight dev --out $V --log l1 … l6 --plans-log p1 … p4
  python pointer_r2v39.py preflight af-dev --out $V --log a1
  python pointer_r2v39.py rollback-verify <dev|af-dev> --out $V
  python pointer_r2v39.py status --out $V
  python pointer_r2v39.py report --out $V
  python pointer_r2v39.py prepare --out <任意> --pack-dir $P --expect-sha … --expect-bytes … --check-only [--before-upload]
退出码：0 通过；1 核对不过（停下，不写）；2 拒绝（顺序不对 / 已准备 / 已回滚 / 用法）；3 必须回滚当前这个对象；4 gate：已经是新内容（续跑：跳过写入，直接 readback）。
测试：环境变量 AF39_ORIGIN=<本地目录> 时从该目录读「线上」对象（不联网），见 test_publish.py。
"""
import argparse, hashlib, json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.join(ROOT, "tools", "app-pack"))
import gitbytes  # noqa: E402
import verify_r2_v39 as V  # noqa: E402  fetch（退避规则、AF39_ORIGIN）与 structure（r2-v39 目录结构核对）
from catalog_pointer import default_published_at, published_at, validate_catalog_pointer  # noqa: E402

PACK = "r2-v39"
PREV = "r2-v38"
ORIGIN = V.ORIGIN
ORDER = ("dev", "af-dev")
KEY = {"dev": "pack/channels/dev.json", "af-dev": "pack/channels/af-plans/dev.json"}
KEYS = ("pack", "catalog", "catalog_sha256", "catalog_bytes", "published_at")   # 两个指针都只允许改这 5 个键（plans 原样）
PLANS_VERSION = "flare-plans-r5"
PLANS_KEY, PLANS_SHA, PLANS_BYTES = V.PLANS_KEY, V.PLANS_SHA, V.PLANS_BYTES
PV_KEY, PV_SHA, PV_BYTES = V.PV_KEY, V.PV_SHA, V.PV_BYTES
FIX_ID = V.FIX_ID
# 写死：切换前线上指针原字节（2026-11-30 07:5x CST hark-sk 只读核过，= live-before/dev-pointer.json、af-dev-pointer.json）
BEFORE = {"dev": ("9e7906bf249871c2789f6507e2ff153e1d45c41e29fec5594cf674299fce42cd", "r2-v38", "flare-plans-r5"),
          "af-dev": ("6b82099c716b6e25eb2cac5fe71d667dab10c9f07d44b028455c51cd55709ebc", "r2-v38", "af-plans-r1")}
BETA_SHA = "ed8e644378593185718e94602f70bcff128fb9785070358bb013711eccd6bfbd"   # beta = stable（r2-v32 + flare-plans-r5），本卡不动
PTR_FILE = {"dev": "dev-pointer.json", "af-dev": "af-dev-pointer.json"}
LOOP_KEY = "pack/r2-v1/" + V.LOOP_PATH     # r2-v39 新对象 r9g-loop-r1
TRACK_KEY = "pack/r2-v1/" + V.TRACK_PATH   # r2-v39 新对象 r9g
TRACK_SHA, TRACK_BYTES = V.TRACK_SHA, V.TRACK_BYTES
AFP_FILE = V.AFP_FILE
AFP_KEY = V.AFP_KEY
AF_PLANS_VERSION, AF_PLANS_APP, AF_PLANS_MIN_PACK = "af-plans-r1", "af-plans", "r2-v34"
AF_PLANS_URL = ORIGIN + AFP_KEY
AF_PLANS_MIN_SDK = "1.0.2"
# 目录预检六版（日志顺序固定）；AF39_PREFLIGHT 行里的 sdk 字段（临时锁 e43d383 与 1.0.4 = bc1055e8 也报 1.0.3）
SDKS = ("0.8.0", "1.0.1", "1.0.2", "1.0.3", "1.0.3-detail", "1.0.4")
PLAN_SDKS = ("1.0.2", "1.0.3", "1.0.3-detail", "1.0.4")   # plans 扩展从 1.0.2 起
SDK_FIELD = {"0.8.0": "0.8.0", "1.0.1": "1.0.1", "1.0.2": "1.0.2", "1.0.3": "1.0.3", "1.0.3-detail": "1.0.3", "1.0.4": "1.0.3"}
TAG, PTAG, ATAG = "AF39_PREFLIGHT ", "PLANS39_PREFLIGHT ", "AFPLANS39_PREFLIGHT "
DEF_KEY = V.OBJ_PREFIX + "af-r6-deformation.json"
DEF_SHA, DEF_BYTES = V.DEFORMATION["sha256"], V.DEFORMATION["bytes"]
DEF_REFS = 29   # af-r6-deformation.json 里引用的不同文件数（index.mjs、appearance 4 个模块各出现两次）
PLAN_NEW_ORDER = ["t-wall-leg-arc-swing", "t-high-plank-back-kick", "t-prone-straight-leg-raise", "glute-max-A-straight-line"]
ACTIVATION = ["t-seated-straddle-lift-1leg", "t-seated-straddle-lifts", "adductors-A"] + PLAN_NEW_ORDER


def sha(b): return hashlib.sha256(b).hexdigest()


def out(ok, code, **kw):
    print(json.dumps({"ok": ok, **kw}, ensure_ascii=False)); sys.exit(code)


def get(key, method="GET"):
    st, b, err = V.fetch(ORIGIN + key, method)
    return st, b, err


def live(ch):
    """线上对象原字节（两个对象切换前都存在；404 也算读不到）。"""
    st, b, err = get(KEY[ch])
    if b is None: out(False, 1, error=f"读不到 {KEY[ch]} {st or err}（网络：按退避已重试 6 次；稍后同一条命令重跑）")
    return b


def base_ptr(ch): return gitbytes.blob(os.path.join(HERE, "live-before", PTR_FILE.get(ch, f"{ch}-pointer.json")))
def af_plans(): b = gitbytes.blob(AFP_FILE); return {"version": AF_PLANS_VERSION, "url": AF_PLANS_URL, "bytes": len(b), "sha256": sha(b), "min_sdk": AF_PLANS_MIN_SDK}
def ptr_bytes(d): return (json.dumps(d, ensure_ascii=False, indent=2) + "\n").encode()
def r5_plans(): return json.loads(base_ptr("dev"))["plans"]   # 线上三个渠道现在的 plans 对象（flare-plans-r5，min_sdk 1.0.2）


def key_problems(ch, before_b, after_b, cat_sha, cat_bytes, dev_new=None):
    """before = 该对象线上原文（只许改 5 个键、plans 原样）；af-dev 另核：= 第 1 步新共享 dev 指针（dev_new）只差 plans。"""
    b = json.loads(after_b); probs = []
    r5 = r5_plans()
    if (r5.get("version"), r5.get("url"), r5.get("bytes"), r5.get("sha256")) != (PLANS_VERSION, ORIGIN + PLANS_KEY, PLANS_BYTES, PLANS_SHA):
        probs.append("live-before/dev-pointer.json 的 plans 不是 flare-plans-r5")
    if b.get("pack") != PACK or b.get("catalog") != f"{ORIGIN}pack/{PACK}/catalog.json" or b.get("catalog_sha256") != cat_sha or b.get("catalog_bytes") != cat_bytes:
        probs.append(f"新指针 pack / catalog / catalog_sha256 / catalog_bytes 不是 {PACK} 的值")
    a = json.loads(before_b)
    probs += [f"不允许改的键 {k}" for k in sorted(set(a) | set(b)) if k not in KEYS and a.get(k, "<缺>") != b.get(k, "<缺>")]
    probs += [f"缺键 {k}" for k in KEYS if k not in b]
    if list(a) != list(b): probs.append("键顺序变了")
    if ch == "dev":
        if b.get("plans") != r5 or a.get("plans") != r5: probs.append(f"dev 的 plans 应原样 {PLANS_VERSION}")
    else:
        if a.get("plans") != af_plans(): probs.append("af-dev 切换前的 plans 不是 af-plans-r1 描述")
        d = json.loads(dev_new)
        if list(b) != list(d) or {k: v for k, v in b.items() if k != "plans"} != {k: v for k, v in d.items() if k != "plans"}: probs.append("AF 指针除 plans 外与新共享 dev 指针不同")
        if b.get("plans") != af_plans() or list(b["plans"]) != list(r5): probs.append("AF 指针 plans 不是 af-plans-r1 描述（或键与 Flare 描述不同）")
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
        """该对象此刻线上应是什么：done / readback-ok → 新内容；其余 → 切换前原文。"""
        if self.phase(ch) in ("done", "readback-ok"): return self.new(ch)
        return self.rb(ch)

    def files_ok(self):
        probs = []
        for ch in ORDER:
            c = self.s["channels"][ch]
            if sha(self.new(ch)) != c["afterSha256"]: probs.append(f"channels/{ch}.json 与 prepare 时不同")
        for ch in ORDER:
            if sha(self.rb(ch)) != BEFORE[ch][0] or self.rb(ch) != base_ptr(ch): probs.append(f"rollback/{ch}.json 不是 {ch} 切换前原字节")
        probs += [f"dev: {x}" for x in key_problems("dev", self.rb("dev"), self.new("dev"), *self.cat)]
        probs += [f"af-dev: {x}" for x in key_problems("af-dev", self.rb("af-dev"), self.new("af-dev"), *self.cat, dev_new=self.new("dev"))]
        return probs

    def others_problems(self, cur):
        probs = []
        for ch in ORDER:
            if ch == cur: continue
            b = live(ch)
            if b != self.expected(ch):
                probs.append(f"线上 {KEY[ch]} 不是应有内容（{sha(b)[:12]}；阶段 {self.phase(ch)}），有人动过")
        for ch in ("beta", "stable"):
            b = live_shared(ch)
            if b != base_ptr(ch) or sha(b) != BETA_SHA: probs.append(f"线上 {ch} 不是切换前原文（本卡不动 beta / stable），有人动过 {ch}")
            st, _, err = get(f"pack/channels/af-plans/{ch}.json", "HEAD")
            if st != 404: probs.append(f"线上 pack/channels/af-plans/{ch}.json 不是 404（{st or err}），本卡不该有 AF {ch} 指针")
        return probs


def live_shared(ch):
    st, b, err = get(f"pack/channels/{ch}.json")
    if b is None: out(False, 1, error=f"读不到 {ch} 指针 {st or err}")
    return b


def plans_online_problems(new=True):
    """沿用对象（plans r5 / 口播清单 r4 / af-plans-r1）+（new）本批新对象里目录直接引用的三个：r9g 轨道、r9g-loop-r1、af-r6-deformation.json（其余 35 个形变包文件在 prepare 时逐个核）。"""
    probs = []
    afb = gitbytes.blob(AFP_FILE)
    rows = [(PLANS_KEY, PLANS_BYTES, PLANS_SHA, PLANS_VERSION), (PV_KEY, PV_BYTES, PV_SHA, "flare-plan-voice-r4 manifest"), (AFP_KEY, len(afb), sha(afb), "AF 计划包 af-plans-r1")]
    if new:
        rows.append((TRACK_KEY, TRACK_BYTES, TRACK_SHA, "breaking-airflare r9g 轨道（r2-v39 新对象）"))
        rows.append((LOOP_KEY, V.LOOP_BYTES, V.LOOP_SHA, "breaking-airflare 循环轨道 r9g-loop-r1（r2-v39 新对象）"))
        rows.append((DEF_KEY, DEF_BYTES, DEF_SHA, "breaking-airflare 形变包描述 af-r6-deformation.json（r2-v39 新对象）"))
    for key, nb, hs, lab in rows:
        st, b, err = get(key)
        if b is None or (len(b), sha(b)) != (nb, hs): probs.append(f"线上 {lab} 读不到或不符（{st or err}）")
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
    except OSError as e: out(False, 1, cmd="prepare", error=f"缺 PUBLISH-R2-V39 产物：{e}")
    afr = rep.get("afPlans") or {}
    afb = gitbytes.blob(AFP_FILE)
    if (afr.get("sha256"), afr.get("bytes"), afr.get("objectKey"), afr.get("kept")) != (sha(afb), len(afb), AFP_KEY, True): probs.append(f"report.json afPlans {afr} 不是「沿用 af-plans-r1」")
    for d_ in ("channels", "plans"):
        if os.path.isdir(os.path.join(P, d_)): probs.append(f"$P/{d_} 存在（PUBLISH-R2-V39 不该生成指针 / plans）")
    if rep.get("kind") != "track-loop-deformation-replace" or rep.get("newMediaObjects") != V.N_MEDIA or rep.get("revertEqualsPrev") is not True or rep.get("deformation") != V.DEFORMATION \
            or rep.get("deformationReplaced") != V.PREV_DEFORMATION or (rep.get("track") or {}).get("sha256") != V.TRACK_SHA or (rep.get("loop") or {}).get("sha256") != V.LOOP_SHA:
        probs.append("report.json 不是「motionTrack 三个描述换成 r9g / r9g-loop-r1 / af-dev-r6-r2、新媒体 38 个、换回旧值 = r2-v38」")
    cat, sem, pl = rep.get("catalog") or {}, rep.get("semantic") or {}, rep.get("plans") or {}
    if not (cat.get("sha256") == sha(catb_local) == a.expect_sha and cat.get("bytes") == len(catb_local) == a.expect_bytes):
        probs.append(f"$P/catalog.json / report.json 与派卡值不符（{len(catb_local)} B {sha(catb_local)[:12]}，应 {a.expect_bytes} B {a.expect_sha[:12]}）")
    if (pl.get("version"), pl.get("kept"), pl.get("sha256")) != (PLANS_VERSION, True, PLANS_SHA): probs.append(f"report.json plans {pl} 不是「沿用 {PLANS_VERSION}」")
    catj = json.loads(catb_local)
    sref = catj.get("semanticCatalog") or {}
    if not (sem.get("sha256") == sha(semb_local) == sref.get("sha256") and sem.get("bytes") == len(semb_local) == sref.get("bytes")):
        probs.append(f"$P/catalog/catalog.json 与 catalog.json 的 semanticCatalog / report.json 不符（{len(semb_local)} B {sha(semb_local)[:12]}）")
    sp_ = []
    try: V.structure(catj, sp_)
    except Exception as e: sp_.append(f"{type(e).__name__}: {e}")
    probs += [f"目录结构：{x}" for x in sp_[:20]]
    online = {}
    if not a.before_upload:
        for key, want in ((f"pack/{PACK}/catalog.json", catb_local), (f"pack/{PACK}/catalog/catalog.json", semb_local)):
            st, b, err = get(key)
            online[key] = st
            if b is None: probs.append(f"线上 {key} 读不到（{st or err}）")
            elif b != want: probs.append(f"线上 {key} {len(b)}/{sha(b)[:12]} ≠ $P 原字节")
        for f in V.media_files():
            st, b, err = get(f["objectKey"])
            if b is None or (len(b), sha(b)) != (f["bytes"], f["sha256"]): probs.append(f"线上新对象 {f['objectKey']} 读不到或不是原字节（{st or err}）")
        online["newMediaFiles"] = V.N_MEDIA
    probs += plans_online_problems(new=not a.before_upload)
    raws = {"dev": live("dev"), "af-dev": live("af-dev")}
    for ch in ORDER:
        if sha(raws[ch]) != BEFORE[ch][0] or raws[ch] != base_ptr(ch):
            probs.append(f"线上 {KEY[ch]} 不是切换前原字节（SHA {sha(raws[ch])[:12]}；应 {BEFORE[ch][0][:12]} {BEFORE[ch][1]}），有人动过")
    for ch in ("beta", "stable"):
        lb_ = live_shared(ch)
        if lb_ != base_ptr(ch) or sha(lb_) != BETA_SHA: probs.append(f"线上 {ch} 不是切换前原字节（r2-v32 ed8e6443），有人动过 {ch}")
        st_, _, err_ = get(f"pack/channels/af-plans/{ch}.json", "HEAD")
        if st_ != 404: probs.append(f"线上 pack/channels/af-plans/{ch}.json 不是 404（{st_ or err_}）")
    if probs: out(False, 1, cmd="prepare", checkOnly=a.check_only, problemCount=len(probs), problems=probs)
    d = json.loads(raws["dev"])
    d.update({"pack": PACK, "catalog": f"{ORIGIN}pack/{PACK}/catalog.json", "catalog_sha256": a.expect_sha, "catalog_bytes": a.expect_bytes, "published_at": a.published_at})
    news = {"dev": ptr_bytes(d)}
    d2 = json.loads(raws["af-dev"])
    d2.update({k: d[k] for k in KEYS}); news["af-dev"] = ptr_bytes(d2)
    rbs = {"dev": raws["dev"], "af-dev": raws["af-dev"]}
    for ch in ORDER:
        kp = key_problems(ch, raws[ch], news[ch], a.expect_sha, a.expect_bytes, dev_new=news["dev"])
        if kp: out(False, 1, cmd="prepare", channel=ch, problems=kp)
    summary = {ch: {"objectKey": KEY[ch], "before": sha(raws[ch])[:12], "after": sha(news[ch])[:12], "afterBytes": len(news[ch]),
                    "plans": json.loads(news[ch])["plans"]["version"]} for ch in ORDER}
    if a.check_only:
        out(True, 0, cmd="prepare", checkOnly=True, beforeUpload=a.before_upload, wrote=False, catalog={"sha256": a.expect_sha, "bytes": a.expect_bytes},
            plans={"version": PLANS_VERSION, "sha256": PLANS_SHA, "bytes": PLANS_BYTES, "kept": True}, online=online,
            afPlans=af_plans(), preview=summary)
    for sub in ("channels", "rollback", "preflight"): os.makedirs(os.path.join(a.out, sub), exist_ok=True)
    for ch in ORDER:
        open(os.path.join(a.out, "channels", f"{ch}.json"), "wb").write(news[ch])
        open(os.path.join(a.out, "rollback", f"{ch}.json"), "wb").write(rbs[ch])
    s = {"pack": PACK, "preparedAt": default_published_at(), "publishedAt": a.published_at, "catalog": {"sha256": a.expect_sha, "bytes": a.expect_bytes},
         "semantic": {"sha256": sha(semb_local), "bytes": len(semb_local)}, "plans": {"version": PLANS_VERSION, "sha256": PLANS_SHA, "bytes": PLANS_BYTES, "kept": True},
         "afPlans": af_plans(),
         "channels": {ch: {"phase": "pending", "objectKey": KEY[ch], "beforeSha256": sha(raws[ch]), "beforePack": BEFORE[ch][1],
                           "rollbackSha256": sha(rbs[ch]), "afterSha256": sha(news[ch]),
                           "afterBytes": len(news[ch]), "preflight": None} for ch in ORDER}}
    open(sp, "w", encoding="utf-8", newline="\n").write(json.dumps(s, ensure_ascii=False, indent=1) + "\n")
    out(True, 0, cmd="prepare", catalog=s["catalog"], plans=s["plans"], afPlans=s["afPlans"], channels=summary, next="gate dev")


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
    if cur != S.expected(ch): out(False, 1, cmd="gate", channel=ch, problems=[f"线上 {KEY[ch]} 既不是切换前也不是新指针（{sha(cur)[:12]}）"])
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
    cur = live(ch); bad = []
    if cur == S.rb(ch): out(False, 1, cmd="readback", channel=ch, problems=[f"线上 {KEY[ch]} 仍是切换前（还没写或没生效）"])
    if cur != S.new(ch): bad.append(f"线上 {KEY[ch]} 不是新指针原字节（{sha(cur)[:12]}，应 {S.s['channels'][ch]['afterSha256'][:12]}）")
    bad += S.others_problems(ch)
    st, catb, err = get(f"pack/{PACK}/catalog.json")
    if catb is None or sha(catb) != S.cat[0] or len(catb) != S.cat[1]: bad.append(f"按新指针读 {PACK} 目录失败或 SHA 不对（{st or err}）")
    bad += plans_online_problems()
    if bad:
        S.set(ch, phase="readback-failed", readbackProblems=bad)
        out(False, 3, cmd="readback", channel=ch, problems=bad, next=f"rollback {ch}")
    if S.phase(ch) != "done": S.set(ch, phase="readback-ok", liveSha256=sha(cur))
    out(True, 0, cmd="readback", channel=ch, after=sha(cur), next=(f"preflight {ch}" if S.phase(ch) != "done" else nxt(S)))


def parse_log(path, tag):
    raw = open(path, "rb").read()
    enc = "utf-16" if raw[:2] in (b"\xff\xfe", b"\xfe\xff") else "utf-8-sig"
    t = raw.decode(enc, errors="replace")
    m = [l.split(tag, 1)[1].strip() for l in t.splitlines() if tag in l]
    j = None
    if m:
        try: j = json.loads(m[-1])
        except Exception: j = None
    ex = re.findall(r"FLUTTER_EXIT\s+(-?\d+)", t)
    return j, ("All tests passed" in t), (int(ex[-1]) if ex else None), len(set(m))   # flutter test 会把 print 打两遍：内容必须相同


def expect_pf(S, ch):
    return {"mode": "online", "channel": "dev", "outcome": "updated", "localPack": PREV, "pack": PACK, "catalogSha256": S.cat[0], "catalogBytes": S.cat[1],
            "semanticSha256": S.s["semantic"]["sha256"], "actions": 300, "changedActions": [FIX_ID], "untouchedFieldDiff": 0, "fixFieldsOutsideAllowed": [],
            "fixDiffPaths": ["motionTrack.bytes", "motionTrack.deformation", "motionTrack.downloadUrl", "motionTrack.loop", "motionTrack.path", "motionTrack.revision",
                             "motionTrack.sha256", "motionTrack.source"], "topLevelDiff": ["id", "mediaDistribution", "pack", "previousPack", "sourceCommit"],
            "newMediaFiles": 0, "keptMediaFiles": 3, "badMediaFiles": 0, "semanticComplete": 299, "pending": [FIX_ID], "voiceGuideActions": 299, "noVoiceGuide": [FIX_ID],
            "missingClips": 0, "textMismatch": 0, "aiCatalogProblems": 0, "aiHasAf": False, "trackRevision": "r9g", "trackFileOk": True, "trackFrames": 661,
            "startMarkers": 5, "loopAngleMarkers": 8, "markersMatch": True, "segmentPhases": 5, "segmentCount": 8, "segmentsMatch": True,
            "phaseCoverKeys": ["122", "178", "348", "368", "426"], "phaseCoverFilesOk": 5, "onboardingFileOk": True,
            "loopTrackOk": True, "loopFrames": 248, "loopFileOk": True, "loopSourceRange": [246, 493], "videoFrames": 124, "coverFrame": 61,
            "loopSegments": 6, "loopSegmentsMatch": True, "loopSegmentsLockOk": True,
            "deformationDescriptorOk": True, "deformationParsedByPackFile": True, "deformationFileOk": True, "deformationRefs": DEF_REFS, "deformationRefsOk": DEF_REFS,
            "deformationTracksMatchCatalog": True, "problems": []}


def expect_plans_pf(S, ch):
    return {"mode": "online", "channel": "dev", "outcome": "updated", "pack": PACK, "pointerPlans": PLANS_VERSION, "plansVersion": PLANS_VERSION,
            "plansSha256": PLANS_SHA, "minCatalogPack": "r2-v31", "warmupItems": 25, "sections": {"stretch": 18, "activation": 7},
            "activation": ACTIVATION, "unknownDrills": [], "voiceFiles": 185, "newVoiceClips": [f"{d}:supplemental.general-warmup-r3.{d}" for d in PLAN_NEW_ORDER],
            "newVoiceMissing": [], "fixCueMatchesCatalog": True, "r2v30Snapshot": None, "problems": []}


def expect_af_pf(S):
    ap = S.s["afPlans"]
    return {"mode": "online", "channel": "dev", "channelBase": "https://media.uuugk.win/pack/channels/af-plans/",
            "pointerUri": "https://media.uuugk.win/pack/channels/af-plans/dev.json", "sdk": "1.0.3", "outcome": "updated", "pack": PACK,
            "catalogSha256": S.cat[0], "pointerPlans": AF_PLANS_VERSION, "plansApp": AF_PLANS_APP, "plansVersion": AF_PLANS_VERSION, "plansSha256": ap["sha256"],
            "minCatalogPack": AF_PLANS_MIN_PACK, "planCount": 96, "unknownDrills": [], "requiredPlansMissing": [], "pendingWarmupTiers": None, "warmupTiers": ["af-warmup-t1:1", "af-warmup:2", "af-warmup-t3:3"],
            "voiceFiles": 185, "olderCatalogBlocked": True, "phaseCoverFilesOk": 5, "onboardingFileOk": True, "loopFileOk": True, "loopSegments": 6, "loopSegmentsMatch": True,
            "trackFileOk": True, "deformationDescriptorOk": True, "deformationFileOk": True, "deformationRefsOk": DEF_REFS, "deformationTracksMatchCatalog": True, "problems": []}


def check_logs(ch, sdks, logs, tag, want, extra, probs, rows, kind):
    for sdk, lp in zip(sdks, logs):
        try: j, passed, ex, nrow = parse_log(lp, tag)
        except OSError as e: j, passed, ex, nrow = None, False, None, 0; probs.append(f"{kind} {sdk}: 读不到日志 {e}")
        r = {"kind": kind, "sdk": sdk, "log": lp, "exit": ex, "allPassed": passed}
        want_name = {"catalog": f"{ch}-{sdk}.", "plans": f"{ch}-plans-{sdk}.", "af-plans": f"{ch}-{sdk}."}[kind]
        if not os.path.basename(lp).startswith(want_name): probs.append(f"{kind} {sdk}: 日志文件名 {os.path.basename(lp)} 不是 {want_name}log（顺序不对）")
        if j is None: probs.append(f"{kind} {sdk}: 日志里没有 {tag.strip()} 行")
        else:
            if nrow != 1: probs.append(f"{kind} {sdk}: 日志里有 {nrow} 种不同的 {tag.strip()} 行（应只有 1 种；日志被追加过？）")
            r.update({k: j.get(k) for k in ("mode", "channel", "outcome", "pack", "catalogSha256", "plansSha256", "actions", "problems")})
            r["sdkField"] = j.get("sdk")
            if kind != "af-plans" and j.get("sdk") != SDK_FIELD[sdk]: probs.append(f"{kind} {sdk}: 日志 sdk = {j.get('sdk')}（应 {SDK_FIELD[sdk]}；日志顺序或 worktree 不对）")
            for k, v in want.items():
                if j.get(k) != v: probs.append(f"{kind} {sdk}: {k} = {json.dumps(j.get(k), ensure_ascii=False)[:200]} ≠ {json.dumps(v, ensure_ascii=False)}")
            extra(sdk, j, probs)
        if not passed: probs.append(f"{kind} {sdk}: 没有 All tests passed")
        if ex != 0: probs.append(f"{kind} {sdk}: FLUTTER_EXIT = {ex}")
        rows.append(r)


def cmd_preflight(a):
    S = St(a.out); ch = a.channel
    if S.phase(ch) == "done": out(True, 0, cmd="preflight", channel=ch, note=f"{ch} 已通过，跳过", next=nxt(S))
    if S.phase(ch) != "readback-ok": out(False, 2, cmd="preflight", channel=ch, error=f"{ch} 阶段 {S.phase(ch)}，要先 readback 通过")
    rows, probs = [], []
    if ch == "dev":
        if len(a.log) != len(SDKS): out(False, 2, cmd="preflight", error=f"--log 要 {len(SDKS)} 个日志（{' '.join(SDKS)}）")
        if len(a.plans_log or []) != len(PLAN_SDKS): out(False, 2, cmd="preflight", error=f"--plans-log 要 {len(PLAN_SDKS)} 个日志（{' '.join(PLAN_SDKS)}）")

        def cat_extra(sdk, j, pr):
            bg = j.get("baseGuideSentences")
            if not isinstance(bg, int) or j.get("guideSentences") != bg: pr.append(f"catalog {sdk}: guideSentences {j.get('guideSentences')} ≠ 基线 {bg}（本批不加讲解句）")
            if j.get("parsedActions") != 300 or j.get("baseParsedActions") != 300: pr.append(f"catalog {sdk}: SDK 解析动作数 {j.get('parsedActions')} / 基线 {j.get('baseParsedActions')} ≠ 300 / 300")

        def plans_extra(sdk, j, pr):
            ev = j.get("events") or []
            if not any(str(e).startswith("plans.updated") for e in ev): pr.append(f"plans {sdk}: events 里没有 plans.updated（{ev[:4]}）")

        check_logs(ch, SDKS, a.log, TAG, expect_pf(S, ch), cat_extra, probs, rows, "catalog")
        check_logs(ch, PLAN_SDKS, a.plans_log, PTAG, expect_plans_pf(S, ch), plans_extra, probs, rows, "plans")
    else:
        if len(a.log) != 1 or a.plans_log: out(False, 2, cmd="preflight", error="af-dev 只要 --log 1 个日志（SDK 1.0.4 = bc1055e8，AirFlare-App 锁的版本），不要 --plans-log")

        def af_extra(sdk, j, pr):
            ev = j.get("events") or []
            if not any(str(e).startswith("plans.updated") for e in ev): pr.append(f"af-plans {sdk}: events 里没有 plans.updated（{ev[:4]}）")

        check_logs(ch, ("1.0.4",), a.log, ATAG, expect_af_pf(S), af_extra, probs, rows, "af-plans")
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
    S.s["channels"][ch]["phase"] = "rolled-back"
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
        if cur == S.expected(ch): return f"gate {ch}"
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
        b = live(ch); c = S.s["channels"][ch]
        j = json.loads(b) if b else {}
        rep[ch] = {"objectKey": KEY[ch], "pack": j.get("pack"), "plans": (j.get("plans") or {}).get("version"), "sha256": sha(b) if b else None, "phase": c["phase"],
                   "after": c["afterSha256"], "preflightOk": (c.get("preflight") or {}).get("ok"),
                   "rollback": os.path.abspath(os.path.join(a.out, "rollback", f"{ch}.json"))}
    for ch in ("beta", "stable"):
        b = live_shared(ch); rep[ch] = {"objectKey": f"pack/channels/{ch}.json", "pack": json.loads(b).get("pack"), "untouched": b == base_ptr(ch)}
    allok = all(rep[ch]["phase"] == "done" and rep[ch]["sha256"] == rep[ch]["after"] and rep[ch]["pack"] == PACK for ch in ORDER) and \
        rep["dev"]["plans"] == PLANS_VERSION and rep["af-dev"]["plans"] == AF_PLANS_VERSION and rep["beta"]["untouched"] and rep["stable"]["untouched"]
    out(allok, 0 if allok else 1, cmd="report", catalog=S.s["catalog"], plans=S.s["plans"], afPlans=S.s["afPlans"], channels=rep)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    p = sub.add_parser("prepare"); p.add_argument("--out", required=True); p.add_argument("--pack-dir", required=True)
    p.add_argument("--expect-sha", required=True); p.add_argument("--expect-bytes", type=int, required=True)
    p.add_argument("--published-at", type=published_at, default=default_published_at())
    p.add_argument("--check-only", action="store_true", help="只读核对，不写 $V（hark-sk 沙箱用）")
    p.add_argument("--before-upload", action="store_true", help="与 --check-only 同用：r2-v39 还没上传，跳过线上目录与新对象核对")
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
