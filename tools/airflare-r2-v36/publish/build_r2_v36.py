#!/usr/bin/env python3
"""Air Flare（breaking-airflare）首页进度条分段：pack r2-v35 → r2-v36（**只改目录**，没有新媒体对象，不渲染、不导出）。
依据：hark-mhgd 2026-11-29 20:40（飞书）定「6 段等宽，标签循环1/2/3 轮转」—— 开哥 20:38 要求 AF 首页进度条跟托马斯一样均匀分段；
AF 相关由 hark-mhgd 派的要求视同开哥授权（开哥 2026-11-27 23:42）。本批只到 dev（beta / stable 仍 r2-v32）。
做法照抄 tools/airflare-r2-v35/publish/build_r2_v35.py（基线 / 指针预览 / plans 核对 / 逐字段核对），去掉渲染 / 导出 / 媒体部分。

r2-v36 = 线上 r2-v35（300 个动作；catalog sha aca34511…，6,312,521 B；2026-11-29 20:00 起 dev 指向它，beta / stable 仍 r2-v32；plans flare-plans-r5，AF 计划包 af-plans-r1）
  - 唯一改动：breaking-airflare 的 motionTrack.loop 最后加一个键 segments（循环轨道 248 帧的 6 段播放顺序分段；format airflare-segments@1，
    unit loopTrackFrame，display equal-width；最后一段跨接缝：startFrame 226 / endFrame 266 / wraps true / parts [[226,248],[0,18]]）。
    分段内容来自 airflare-r2v36-fields.json 的 loopSegments，nameZh / nameEn 从 motionTrack.segments.phases 原样抄，coverFrame 按字段文件 coverRule 规则算；
    边界每次重核：段 0–3 换算 r9f（+246）= motionTrack.segments 同 phaseKey 的那段，段 4 起点 = r9f 426；循环轨道锁地标记（loop2 起点 = 双手离地第一帧、loop3 起点右手撑地、loop1 起点双手撑地）。
  - 其余：299 个动作逐字节不变；AF 其他所有字段（files / rhythm / revision / packRevision / source / trainingSemantics / motionTrack 其余键 / motionTrack.loop 其余键）逐字节不变；
    semantic catalog（catalog/catalog.json）逐字节沿用（562bdf67…）；voiceCommon、sourceRuns、latestOverrides、顶层 trainingSemantics 不变。
    顶层只改 pack / id / previousPack / sourceCommit / mediaDistribution.version / mediaDistribution.note。
    强核：新目录删掉 motionTrack.loop.segments、顶层这几项换回 r2-v35 的值后，序列化字节 = 线上 r2-v35 catalog.json 原字节。
plans：共享指针仍 flare-plans-r5（min_catalog_pack r2-v31）；AF 计划包 af-plans-r1 原字节沿用（min_catalog_pack r2-v34 ≤ r2-v36，SDK 放行），都不重传。
不生成任何渠道指针。只写 pointer-preview.json（= 线上共享 dev 原文只换 5 个键）与 pointer-preview-af.json（同上，plans = 线上 AF dev 指针的 af-plans-r1 描述），给 SDK 本地预检用，不上传。

  python tools/airflare-r2-v36/publish/build_r2_v36.py --out F:/PoseHub-v3/app-pack/r2-v36 --source-commit <40 位> [--published-at <ISO>]
写 catalog.json、catalog/catalog.json、report.json、media-receipts.json（[]：本批没有新媒体对象）、plan.json（上传清单：只有 4 个 pack/r2-v36/ 目录文件）、
pointer-preview.json、pointer-preview-af.json，以及 af-plans/af-plans-r1/af-plans.json（只给本地 SDK 预检路由用，不在 plan.json 里）。
有问题列出并拒绝写目录（退出码 1）。最后一行打印 JSON。
"""
import argparse, copy, hashlib, json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "tools", "app-pack"))
from catalog_pointer import default_published_at, published_at, validate_catalog_pointer  # noqa: E402
sys.path.insert(0, HERE)
import gitbytes  # noqa: E402

PACK, PREV = "r2-v36", "r2-v35"
CAT_BASE = f"https://media.uuugk.win/pack/{PACK}/"
SRC = os.path.join(HERE, "base-r2-v35")
SRC_CATALOG_SHA = "aca3451151744fdf42cfdfc27eaece6270d5877ff2ff235879d6b5df23c1ed69"   # 线上 pack/r2-v35/catalog.json（6,312,521 B）
SRC_CATALOG_BYTES = 6312521
SRC_SEMANTIC_SHA = "562bdf67747c37f0f3c77ee3c7d8974e542b417838f7bab1d8d012e11add975a"  # 线上 pack/r2-v35/catalog/catalog.json（389,838 B）
SRC_DEV_SHA = "a9e987b64b988421cceafd6994b258be7215f1930891e5b047de38d020665dfd"       # 线上 pack/channels/dev.json（2026-11-29 20:45 读：r2-v35 + plans r5）
SRC_AFDEV_SHA = "142e8a5814ce56cd1c1b521cf9b2d639b937edc98790d27ff8d65a06ee2223e3"     # 线上 pack/channels/af-plans/dev.json（同时读：r2-v35 + af-plans-r1）
SRC_BETA_SHA = "ed8e644378593185718e94602f70bcff128fb9785070358bb013711eccd6bfbd"      # 线上 beta = stable（r2-v32 + plans r5）
DEV_PTR = os.path.join(HERE, "live-before", "dev-pointer.json")
AFDEV_PTR = os.path.join(HERE, "live-before", "af-dev-pointer.json")
PLANS_DIR = os.path.join(ROOT, "tools", "airflare-r2-v35", "publish", "base-plans-r5")   # 沿用 r2-v35 分支已提交的 plans r5 原字节（不复制）
PLANS_SRC = os.path.join(PLANS_DIR, "flare-plans.json")
PLANS_SHA = "319e497a0a2c7202a8a456e0a1c48cf8b2b22b51c5efaa69a7365e33c8714a0e"
PV_MANIFEST = os.path.join(PLANS_DIR, "flare-plan-voice-r4.manifest.json")
PV_SHA = "4d237b258566e01bb66f5fd86c35bc2191a0898e27c20fc8e42398326d68529e"
PLANS_VERSION, PLANS_MIN_PACK = "flare-plans-r5", "r2-v31"
FIELDS = os.path.join(HERE, "airflare-r2v36-fields.json")
PUBLISH_BRANCH = "codex/airflare-r2-v36-publish"
N_ACTIONS = 300
AF = "breaking-airflare"
LOOP = {"repoPath": "tools/airflare-loop/breaking-airflare-r9f-loop.json", "sha256": "a92269893eee861232a5e2a2f36248b990e05318c1c620e6cd0f532f6b4735b1", "bytes": 262571,
        "path": f"media/{AF}/r2-v35/{AF}.loop-track.json", "frames": 248, "fps": 120, "offset": 246, "revision": "r9f-loop-r1"}
AF_PLANS = {"version": "af-plans-r1", "objectKey": "pack/r2-v1/plans/af-plans-r1/af-plans.json", "url": "https://media.uuugk.win/pack/r2-v1/plans/af-plans-r1/af-plans.json",
            "repoPath": "tools/airflare-r2-v34/publish/af-plans-r1/af-plans.json", "bytes": 111351,
            "sha256": "650c5621c9764f7848498d1da85298b17d870801b05398d4bdaee3081928e4ae", "minCatalogPack": "r2-v34", "app": "af-plans", "minSdk": "1.0.2"}
TOP_CHANGED = ("pack", "id", "sourceCommit", "previousPack", "mediaDistribution", "actions")   # actions 另行逐个核（只 AF 多 segments）
MD_CHANGED = ("version", "note")
PTR_CHANGED = ("pack", "catalog", "catalog_sha256", "catalog_bytes", "published_at")
# r2-v35 的 motionTrack.loop 键（顺序），r2-v36 = 这些 + segments（最后）
LOOP_KEYS_PREV = ["format", "path", "downloadUrl", "bytes", "sha256", "contentType", "fps", "frames", "durationSeconds", "laps", "revision", "seamless", "endpoint",
                  "skeleton", "source", "frameMap", "closure", "seamQuality", "phases", "videoMapping", "generator", "approval"]
LOOP_KEYS = LOOP_KEYS_PREV + ["segments"]
SEG_KEYS = ["format", "unit", "fps", "frames", "revision", "display", "displayRule", "order", "boundary", "seam", "source", "segments"]
SEG_ITEM_KEYS = ["index", "phaseKey", "nameZh", "nameEn", "startFrame", "endFrame", "coverFrame", "wraps", "parts"]
# 写死的期望（与字段文件互核）：[phaseKey, start, end, cover]
EXPECT = [["loop3", 18, 58, 58], ["loop1", 58, 102, 102], ["loop2", 102, 142, 122], ["loop3", 142, 180, 180], ["loop1", 180, 226, 203], ["loop2", 226, 266, 246]]
SOURCE = "hark-mhgd 2026-11-29 20:40 定：6 段等宽，标签循环1/2/3 轮转（开哥 20:38 要求首页进度条跟托马斯一样均匀分段）"
_PACK_ORDER = re.compile(r"^r(\d+)-v(\d+)$")


def sha(b): return hashlib.sha256(b).hexdigest()
def rd(p):
    with open(p, "rb") as f: return f.read()
def dump(o): return (json.dumps(o, ensure_ascii=False, indent=1) + "\n").encode()
def blob(p, rev="HEAD"):
    try: return gitbytes.blob(p, rev)
    except gitbytes.BlobError as e: raise SystemExit(str(e))


def compare_packs(a, b):
    x, y = _PACK_ORDER.match(a), _PACK_ORDER.match(b)
    if not x or not y: return None
    s = (int(x.group(1)) > int(y.group(1))) - (int(x.group(1)) < int(y.group(1)))
    return s if s else (int(x.group(2)) > int(y.group(2))) - (int(x.group(2)) < int(y.group(2)))


def loop_frame_set(s):
    """一段覆盖的循环帧（含两端；跨接缝段按展开帧号取模）。"""
    return [f % LOOP["frames"] for f in range(s["startFrame"], s["endFrame"] + 1)]


def make_segments(F, omt, LJ, problems):
    """按字段文件 loopSegments 生成 motionTrack.loop.segments，并逐条核边界 / 名称 / 封面。返回 (segments, checks)。"""
    spec = F["loopSegments"]; n = LOOP["frames"]; off = LOOP["offset"]
    phases = {p["phaseKey"]: p for p in omt["segments"]["phases"]}
    out = {k: spec[k] for k in SEG_KEYS if k != "segments"}
    if (out["format"], out["unit"], out["fps"], out["frames"], out["revision"], out["display"], out["source"]) != \
            ("airflare-segments@1", "loopTrackFrame", 120, n, LOOP["revision"], "equal-width", SOURCE):
        problems.append("字段文件 loopSegments 头部（format / unit / fps / frames / revision / display / source）不对")
    if omt["segments"].get("format") != out["format"]: problems.append("motionTrack.segments.format 不是 airflare-segments@1（格式对不上）")
    segs, checks = [], []
    for i, s in enumerate(spec["segments"]):
        ph = phases.get(s["phaseKey"])
        if ph is None: problems.append(f"段 {i} phaseKey {s['phaseKey']} 不在 motionTrack.segments.phases"); continue
        st, en = s["startFrame"], s["endFrame"]
        wraps = bool(s.get("wraps", False))
        parts = s.get("parts", [[st, en]])
        # coverFrame：对应 r9f 分段（同 phaseKey，换算后与本段重合最多的那段）coverFrame − 246 落在段内就照搬，否则中点
        cover, how = None, "midpoint"
        for rs in ph["segments"]:
            a, b = rs["startFrame"] - off, rs["endFrame"] - off
            if a == st and b == en or (a < en and b > st):
                c = rs["coverFrame"] - off
                if st <= c <= en: cover, how = c, f"r9f lap{rs['lap']} coverFrame {rs['coverFrame']} − {off}"
                break
        if cover is None: cover = (st + en) // 2
        seg = {"index": i, "phaseKey": s["phaseKey"], "nameZh": ph["nameZh"], "nameEn": ph["nameEn"], "startFrame": st, "endFrame": en, "coverFrame": cover,
               "wraps": wraps, "parts": parts}
        segs.append(seg)
        checks.append({"index": i, "phaseKey": s["phaseKey"], "cover": how})
    out["segments"] = segs
    # ---- 结构：首尾相接、覆盖整圈一次、顺序 / 期望值
    got = [[x["phaseKey"], x["startFrame"], x["endFrame"], x["coverFrame"]] for x in segs]
    if got != EXPECT: problems.append(f"分段 {got} ≠ 写死期望 {EXPECT}")
    if [x["index"] for x in segs] != list(range(6)) or len(segs) != 6: problems.append("分段 index 不是 0…5")
    if [x["phaseKey"] for x in segs] != ["loop3", "loop1", "loop2"] * 2: problems.append("标签不是 循环3/1/2 轮转")
    for a, b in zip(segs, segs[1:]):
        if a["endFrame"] != b["startFrame"]: problems.append(f"段 {a['index']} endFrame {a['endFrame']} ≠ 段 {b['index']} startFrame {b['startFrame']}")
    if segs and segs[-1]["endFrame"] - n != segs[0]["startFrame"]: problems.append("最后一段 endFrame − 248 ≠ 第一段 startFrame（没闭合整圈）")
    for x in segs:
        st, en = x["startFrame"], x["endFrame"]
        if not (0 <= st < n): problems.append(f"段 {x['index']} startFrame {st} 不在 0…247")
        if not (st <= x["coverFrame"] <= en): problems.append(f"段 {x['index']} coverFrame 不在段内")
        if x["wraps"]:
            if not (en > n and x["parts"] == [[st, n], [0, en - n]]): problems.append(f"段 {x['index']} 跨接缝写法不对 {x['parts']}")
        else:
            if not (en <= n and x["parts"] == [[st, en]]): problems.append(f"段 {x['index']} 不跨接缝但 parts / endFrame 不对 {x['parts']}")
    total = sum(x["endFrame"] - x["startFrame"] for x in segs)
    if total != n: problems.append(f"6 段总长 {total} ≠ {n}")
    interior = [f for x in segs for f in loop_frame_set(x)[1:-1]]
    if sorted(interior) != sorted(set(interior)) or len(interior) != n - 6: problems.append("段内帧有重叠或缺口")
    # ---- 与 r9f 分段对照（段 0–3 精确等于；段 4 起点 = r9f loop3 圈2 终点 426）
    r9 = {(p["phaseKey"], rs["startFrame"], rs["endFrame"]) for p in omt["segments"]["phases"] for rs in p["segments"]}
    for x in segs[:4]:
        if (x["phaseKey"], x["startFrame"] + off, x["endFrame"] + off) not in r9: problems.append(f"段 {x['index']} 换算 r9f {x['startFrame'] + off}–{x['endFrame'] + off} 不是 motionTrack.segments 里的 {x['phaseKey']} 段")
    if (segs[4]["startFrame"] + off) != next(rs["endFrame"] for rs in phases["loop3"]["segments"] if rs["lap"] == 2): problems.append("段 4 起点 ≠ r9f loop3 圈2 终点")
    # ---- 锁地标记（循环轨道 frames[].lock = [左手, 右手]）
    lock = [tuple(f["lock"]) for f in LJ["frames"]]
    sig = []
    for x in segs:
        f = x["startFrame"]; cur, prev = lock[f], lock[(f - 1) % n]
        if x["phaseKey"] == "loop2": good = cur == (False, False) and prev != (False, False)
        elif x["phaseKey"] == "loop3": good = cur == (False, True)
        else: good = cur == (True, True)
        sig.append({"index": x["index"], "startFrame": f, "lock": list(cur), "prevLock": list(prev), "ok": good})
        if not good: problems.append(f"段 {x['index']} 起点 {f} 的锁地标记 {cur}（前一帧 {prev}）与 {x['phaseKey']} 不符")
    return out, {"cover": checks, "lockAtStart": sig, "r9fExact": [0, 1, 2, 3], "totalFrames": total}


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--out", required=True); ap.add_argument("--source-commit", required=True)
    ap.add_argument("--published-at", type=published_at, default=default_published_at())
    a = ap.parse_args()
    if not re.fullmatch(r"[0-9a-f]{40}", a.source_commit): raise SystemExit("--source-commit 要 40 位完整提交号（小写）")
    os.chdir(ROOT)
    raw, sraw, devraw, afraw = blob(os.path.join(SRC, "catalog.json")), blob(os.path.join(SRC, "catalog", "catalog.json")), blob(DEV_PTR), blob(AFDEV_PTR)
    if (sha(raw), len(raw)) != (SRC_CATALOG_SHA, SRC_CATALOG_BYTES): raise SystemExit(f"{PREV} catalog.json SHA 不符（base-r2-v35 不是线上 r2-v35）")
    if sha(sraw) != SRC_SEMANTIC_SHA: raise SystemExit(f"{PREV} catalog/catalog.json SHA 不符")
    if sha(devraw) != SRC_DEV_SHA: raise SystemExit("live-before/dev-pointer.json SHA 不符")
    if sha(afraw) != SRC_AFDEV_SHA: raise SystemExit("live-before/af-dev-pointer.json SHA 不符")
    for ch in ("beta", "stable"):
        if sha(blob(os.path.join(HERE, "live-before", f"{ch}-pointer.json"))) != SRC_BETA_SHA: raise SystemExit(f"live-before/{ch}-pointer.json SHA 不符")
    F = json.loads(blob(FIELDS))
    lb = blob(LOOP["repoPath"])
    if (sha(lb), len(lb)) != (LOOP["sha256"], LOOP["bytes"]): raise SystemExit(f"仓库循环轨道 {LOOP['repoPath']} 不是 a9226989 原字节")
    LJ = json.loads(lb)
    cat, dev0, af0 = json.loads(raw), json.loads(devraw), json.loads(afraw)
    if dump(cat) != raw: raise SystemExit("r2-v35 catalog.json 不是 indent=1 + ensure_ascii=False 序列化（无法做逐字节核对）")
    before = copy.deepcopy(cat)
    md = cat["mediaDistribution"]; prefix = md["objectKeyPrefix"]
    problems, notes = [], []
    ids = [x["id"] for x in cat["actions"]]
    if len(ids) != N_ACTIONS or len(set(ids)) != N_ACTIONS: problems.append(f"{PREV} 动作数 {len(ids)} ≠ {N_ACTIONS}")
    if (F["id"], F["pack"], F["previousPack"], F["kind"]) != (AF, PACK, PREV, "catalog-only"): problems.append("airflare-r2v36-fields.json id / pack / previousPack / kind 不对")
    lt = F["loopTrack"]
    if (lt["repoPath"], lt["sha256"], lt["bytes"], lt["objectPath"], lt["frames"], lt["revision"], lt["sourceOffset"]) != \
            (LOOP["repoPath"], LOOP["sha256"], LOOP["bytes"], LOOP["path"], LOOP["frames"], LOOP["revision"], LOOP["offset"]):
        problems.append("字段文件 loopTrack 与脚本常量不一致")
    if (LJ.get("count"), LJ.get("fps"), len(LJ.get("frames") or []), (LJ.get("loop") or {}).get("srcRange")) != (LOOP["frames"], LOOP["fps"], LOOP["frames"], [LOOP["offset"], LOOP["offset"] + LOOP["frames"] - 1]):
        problems.append("循环轨道 count / fps / 帧数 / srcRange 不对")
    pos = ids.index(AF)
    old = before["actions"][pos]
    omt = old["motionTrack"]; olp = omt.get("loop") or {}
    if list(olp) != LOOP_KEYS_PREV: problems.append(f"{PREV} 里 {AF} 的 motionTrack.loop 键不是 r2-v35 那 22 个（{list(olp)}）")
    if "segments" in olp: problems.append(f"{PREV} 里 {AF} 的 motionTrack.loop 已有 segments")
    if (olp.get("path"), olp.get("sha256"), olp.get("bytes"), olp.get("frames"), olp.get("fps"), olp.get("revision")) != \
            (LOOP["path"], LOOP["sha256"], LOOP["bytes"], LOOP["frames"], LOOP["fps"], LOOP["revision"]):
        problems.append(f"{PREV} 里 {AF} 的 motionTrack.loop 收据不是 r2-v35 循环轨道对象")
    if old.get("mediaRevision") != PREV or old.get("packRevision") != PREV: problems.append(f"{PREV} 里 {AF} 的 mediaRevision / packRevision 不是 {PREV}")
    if [p["phaseKey"] for p in omt["segments"]["phases"]] != ["start1", "start2", "loop1", "loop2", "loop3"]: problems.append("motionTrack.segments.phases 不是 start1/start2/loop1/loop2/loop3")
    # 有 motionTrack.loop 的只有 AF（semantic catalog 里没有 motionTrack）
    carriers = [x["id"] for x in cat["actions"] if isinstance((x.get("motionTrack") or {}).get("loop"), dict)]
    if carriers != [AF]: problems.append(f"带 motionTrack.loop 的动作 {carriers} ≠ [{AF}]")
    if b"motionTrack" in sraw: problems.append("semantic catalog 里出现 motionTrack（本批假定它不带，要另行处理）")

    seg, seg_checks = make_segments(F, omt, LJ, problems)
    act = copy.deepcopy(old)
    act["motionTrack"]["loop"]["segments"] = seg
    cat["actions"][pos] = act

    # ---- 逐个核对：299 个逐字节不变；AF 只多 motionTrack.loop.segments
    stat = {"untouched": 0, "changed": 0}
    for x, y in zip(cat["actions"], before["actions"]):
        if x["id"] != y["id"]: problems.append(f"动作顺序变了 {x['id']} ≠ {y['id']}"); continue
        if x["id"] != AF:
            if dump(x) != dump(y): problems.append(f"{y['id']}: {PREV} 旧动作被改动")
            else: stat["untouched"] += 1
            continue
        stat["changed"] += 1
        if list(x) != list(y): problems.append(f"{AF}: 字段集合 / 顺序变了")
        for k in set(x) | set(y):
            if k != "motionTrack" and dump(x.get(k)) != dump(y.get(k)): problems.append(f"{AF}: 字段 {k} 被改动（本批只加 motionTrack.loop.segments）")
        mx, my = x["motionTrack"], y["motionTrack"]
        if list(mx) != list(my): problems.append(f"{AF}: motionTrack 键 / 顺序变了")
        for k in my:
            if k != "loop" and dump(mx.get(k)) != dump(my.get(k)): problems.append(f"{AF}: motionTrack.{k} 被改动")
        lx, ly = mx["loop"], my["loop"]
        if list(lx) != LOOP_KEYS or list(lx) != list(ly) + ["segments"]: problems.append(f"{AF}: motionTrack.loop 键不是 r2-v35 + segments（最后）")
        for k in ly:
            if dump(lx.get(k)) != dump(ly.get(k)): problems.append(f"{AF}: motionTrack.loop.{k} 被改动")
        if list(lx["segments"]) != SEG_KEYS or any(list(s) != SEG_ITEM_KEYS for s in lx["segments"]["segments"]): problems.append(f"{AF}: segments 键 / 顺序不对")
    # ---- 顶层
    md.update({"version": f"posehub-app-pack-{PACK}",
               "note": f"{PACK}：{PREV} 为基线、只改目录（没有新媒体对象，不渲染）：空中托马斯 Air Flare {AF} 的 motionTrack.loop 加 segments"
                       f"（循环轨道 248 帧按成片播放顺序的 6 段：循环3/1/2 轮转两遍，首页进度条等宽显示；最后一段跨接缝 226→248→0→18）；"
                       f"其余 299 个动作与 {AF} 的其他所有字段、成片 / 循环轨道 / 阶段封面 / 首启图对象（media/{AF}/r2-v35/、r2-v34/、r2-v33/）、语音、semantic catalog 都 = {PREV}；"
                       f"共享计划仍 {PLANS_VERSION}；AF 计划包仍 {AF_PLANS['version']}。—— {PREV} 说明：" + before["mediaDistribution"]["note"]})
    cat["pack"], cat["id"], cat["sourceCommit"], cat["previousPack"] = PACK, f"app-pack-{PACK}", a.source_commit, PREV
    for k in set(cat) | set(before):
        if k not in TOP_CHANGED and dump(cat.get(k)) != dump(before.get(k)): problems.append(f"顶层字段 {k} 被改动")
    for k in set(md) | set(before["mediaDistribution"]):
        if k not in MD_CHANGED and dump(md.get(k)) != dump(before["mediaDistribution"].get(k)): problems.append(f"mediaDistribution.{k} 被改动")
    if list(cat) != list(before) or list(md) != list(before["mediaDistribution"]): problems.append("顶层 / mediaDistribution 键顺序变了")
    # ---- 强核：删掉 segments、顶层几项换回 r2-v35 → 字节 = 线上 r2-v35 原字节
    back = copy.deepcopy(cat)
    del back["actions"][pos]["motionTrack"]["loop"]["segments"]
    for k in ("pack", "id", "sourceCommit", "previousPack"): back[k] = before[k]
    for k in MD_CHANGED: back["mediaDistribution"][k] = before["mediaDistribution"][k]
    revert_ok = dump(back) == raw
    if not revert_ok: problems.append(f"去掉 motionTrack.loop.segments 与 pack 标识后 ≠ {PREV} 原字节（有别的改动）")

    # ---- plans：沿用 flare-plans-r5（不发新 plans）
    pb, pvb = blob(PLANS_SRC), blob(PV_MANIFEST)
    if sha(pb) != PLANS_SHA: raise SystemExit("tools/airflare-r2-v35/publish/base-plans-r5/flare-plans.json 不是线上 flare-plans-r5 原字节")
    if sha(pvb) != PV_SHA: raise SystemExit("tools/airflare-r2-v35/publish/base-plans-r5/flare-plan-voice-r4.manifest.json 不是线上原字节")
    pj = json.loads(pb); dp = dev0.get("plans") or {}
    if (dp.get("version"), dp.get("bytes"), dp.get("sha256")) != (PLANS_VERSION, len(pb), PLANS_SHA): problems.append(f"线上 dev 指针 plans {dp} 不是 flare-plans-r5")
    if (pj.get("version"), pj.get("min_catalog_pack")) != (PLANS_VERSION, PLANS_MIN_PACK): problems.append(f"plans r5 version / min_catalog_pack {pj.get('version')} / {pj.get('min_catalog_pack')}")
    order = compare_packs(PACK, pj.get("min_catalog_pack", ""))
    if order is None or order < 0: problems.append(f"{PACK} 不满足 plans r5 的 min_catalog_pack {pj.get('min_catalog_pack')}（SDK 会拦）")
    vm = pj.get("voice_manifest") or {}
    if (vm.get("bytes"), vm.get("sha256")) != (len(pvb), PV_SHA): problems.append(f"plans r5 voice_manifest {vm} ≠ flare-plan-voice-r4")
    sem = json.loads(sraw)
    drills = {d["id"] for d in sem["drills"]}
    cat_ids = {x["id"] for x in cat["actions"]}
    ai_ids = {x["id"] for x in cat["actions"] if x.get("trainingDefinitionComplete") and x["id"] in drills}
    for p in pj["plans"]:
        for it in p["items"] + p.get("strengtheningItems", []):
            for k in ("drill", "trainingDrill", "secondaryStretchDrill"):
                d = it.get(k)
                if d is None: continue
                if d == AF: problems.append(f"plans {p['id']} 引用了 {AF}（本批不该影响计划）")
                if d not in cat_ids: problems.append(f"plans {p['id']} 的 {k} {d} 不在 {PACK} 目录")
                elif d not in ai_ids: problems.append(f"plans {p['id']} 的 {k} {d} 在 {PACK} 里不是训练说明完整")
    # ---- AF 计划包 af-plans-r1：原字节沿用
    afb = blob(AF_PLANS["repoPath"])
    if (sha(afb), len(afb)) != (AF_PLANS["sha256"], AF_PLANS["bytes"]): raise SystemExit("tools/airflare-r2-v34/publish/af-plans-r1/af-plans.json 不是线上 af-plans-r1 原字节")
    afj = json.loads(afb)
    af_desc = {"version": AF_PLANS["version"], "url": AF_PLANS["url"], "bytes": len(afb), "sha256": sha(afb), "min_sdk": AF_PLANS["minSdk"]}
    if af0.get("plans") != af_desc: problems.append(f"线上 AF dev 指针 plans {af0.get('plans')} ≠ af-plans-r1 描述")
    if list(af0) != list(dev0) or {k: v for k, v in af0.items() if k != "plans"} != {k: v for k, v in dev0.items() if k != "plans"}:
        problems.append("线上 AF dev 指针除 plans 外与共享 dev 指针不同（r2-v35 切换后有人动过？）")
    if (dev0.get("pack"), dev0.get("catalog_sha256"), dev0.get("catalog_bytes")) != (PREV, SRC_CATALOG_SHA, SRC_CATALOG_BYTES): problems.append("线上 dev 指针不是 r2-v35")
    if (afj.get("schema"), afj.get("app"), afj.get("version"), afj.get("min_catalog_pack")) != (1, AF_PLANS["app"], AF_PLANS["version"], AF_PLANS["minCatalogPack"]):
        problems.append("af-plans schema / app / version / min_catalog_pack 不对")
    af_order = compare_packs(PACK, afj.get("min_catalog_pack", ""))
    if af_order is None or af_order < 0: problems.append(f"{PACK} 不满足 af-plans-r1 的 min_catalog_pack {afj.get('min_catalog_pack')}（SDK 会拦）")
    af_refs = set()
    for p in afj["plans"]:
        for it in p.get("items", []) + p.get("strengtheningItems", []):
            for k in ("drill", "trainingDrill", "secondaryStretchDrill"):
                if it.get(k) is not None: af_refs.add(it[k])
    af_bad = sorted(d for d in af_refs if d not in ai_ids)
    if af_bad: problems.append(f"af-plans 引用的 drill 不在 {PACK} AI catalog：{af_bad[:10]}")
    af_sum = {"version": AF_PLANS["version"], "app": AF_PLANS["app"], "objectKey": AF_PLANS["objectKey"], "url": AF_PLANS["url"], "bytes": len(afb), "sha256": sha(afb),
              "minCatalogPack": afj.get("min_catalog_pack"), "compare": {f"{PACK} vs {afj.get('min_catalog_pack')}": af_order}, "minSdk": AF_PLANS["minSdk"],
              "plans": len(afj["plans"]), "drills": len(af_refs), "kept": True, "uploaded": False, "pointer": "pack/channels/af-plans/dev.json"}
    plans_sum = {"version": PLANS_VERSION, "kept": True, "bytes": len(pb), "sha256": PLANS_SHA, "minCatalogPack": pj.get("min_catalog_pack"),
                 "compare": {"rule": "SDK comparePoseHubPacks r(\\d+)-v(\\d+) 数字比较", f"{PACK} vs {pj.get('min_catalog_pack')}": order},
                 "voiceManifest": {"version": "flare-plan-voice-r4", "bytes": len(pvb), "sha256": PV_SHA},
                 "url": dp.get("url"), "objectKey": "pack/r2-v1/plans/flare-plans-r5/flare-plans.json", "uploaded": False}

    report = {"pack": PACK, "from": PREV, "fromCatalogSha256": SRC_CATALOG_SHA, "fromCatalogBytes": SRC_CATALOG_BYTES, "kind": "catalog-only",
              "publishBranch": PUBLISH_BRANCH, "sourceCommit": a.source_commit, "mediaPrefix": prefix, "catalogPrefix": f"pack/{PACK}/",
              "actions": len(cat["actions"]), "changed": [AF], "changedKeys": [f"{AF}.motionTrack.loop.segments"], "newActions": [], "untouched": stat["untouched"],
              "topLevelChanged": ["pack", "id", "previousPack", "sourceCommit", "mediaDistribution.version", "mediaDistribution.note"],
              "revertEqualsPrev": revert_ok, "authority": F["authority"], "loopSegments": seg, "segmentChecks": seg_checks, "coverRule": F["coverRule"],
              "verification": F["loopSegments"]["verification"],
              "loopTrack": {**{k: LOOP[k] for k in ("repoPath", "sha256", "bytes", "path")}, "objectKey": prefix + LOOP["path"], "kept": True, "uploaded": False},
              "newMediaObjects": 0, "minSdk": dev0.get("min_sdk"), "plans": plans_sum, "afPlans": af_sum, "notes": notes, "problems": problems,
              "channelsGenerated": [], "pointersUntouched": True, "semanticUnchanged": True, "voiceFilesAdded": 0}
    report["problemCount"] = len(problems)
    os.makedirs(os.path.join(a.out, "catalog"), exist_ok=True)
    if problems:
        open(os.path.join(a.out, "report.json"), "wb").write(dump(report))
        print("\n".join(problems[:100])); print(json.dumps({"ok": False, "error": f"{len(problems)} 个问题，未写目录", "problemCount": len(problems)}, ensure_ascii=False)); sys.exit(1)
    for d_ in ("channels", "plans", "media"):
        if os.path.isdir(os.path.join(a.out, d_)): raise SystemExit(f"{a.out}/{d_} 目录存在（本发布不生成指针、不发 plans、没有媒体），停下")
    cb = dump(cat)
    ptr = dict(dev0)
    ptr.update({"pack": PACK, "catalog": CAT_BASE + "catalog.json", "catalog_sha256": sha(cb), "catalog_bytes": len(cb), "published_at": a.published_at})
    validate_catalog_pointer(ptr)
    if {k: v for k, v in ptr.items() if k not in PTR_CHANGED} != {k: v for k, v in dev0.items() if k not in PTR_CHANGED}: raise SystemExit("预览指针其他键（含 plans）被改动")
    open(os.path.join(a.out, "catalog.json"), "wb").write(cb); open(os.path.join(a.out, "catalog", "catalog.json"), "wb").write(sraw)
    pb_ = (json.dumps(ptr, ensure_ascii=False, indent=2) + "\n").encode()
    open(os.path.join(a.out, "pointer-preview.json"), "wb").write(pb_)
    ptr_af = dict(ptr); ptr_af["plans"] = dict(af0["plans"])
    validate_catalog_pointer(ptr_af)
    if list(ptr_af) != list(ptr) or list(ptr_af["plans"]) != list(ptr["plans"]): raise SystemExit("AF 指针键 / plans 键与共享指针不同")
    pab = (json.dumps(ptr_af, ensure_ascii=False, indent=2) + "\n").encode()
    open(os.path.join(a.out, "pointer-preview-af.json"), "wb").write(pab)
    afp = os.path.join(a.out, "af-plans", AF_PLANS["version"], "af-plans.json"); os.makedirs(os.path.dirname(afp), exist_ok=True)
    if os.path.exists(afp) and rd(afp) != afb: raise SystemExit(f"{afp} 已存在且不同，停下（不覆盖）")
    open(afp, "wb").write(afb)   # 只给本地 AF 预检路由用；不在 plan.json 里（线上已有，不重传）
    open(os.path.join(a.out, "media-receipts.json"), "wb").write(dump([]))   # 本批没有新媒体对象（r2-v35 语义：本 pack 新传的媒体收据）
    report.update({"catalog": {"bytes": len(cb), "sha256": sha(cb)}, "semantic": {"bytes": len(sraw), "sha256": sha(sraw)},
                   "receipts": {"files": 0, "totalBytes": 0}, "pointerPreview": ptr, "pointerPreviewAf": ptr_af,
                   "pointerPreviewBytes": {"dev": [len(pb_), sha(pb_)], "af-dev": [len(pab), sha(pab)]}})
    open(os.path.join(a.out, "report.json"), "wb").write(dump(report))
    plan = []
    for nme in ("catalog.json", "catalog/catalog.json", "report.json", "media-receipts.json"):
        b = rd(os.path.join(a.out, nme))
        plan.append({"id": None, "kind": "catalog", "path": nme, "objectKey": f"pack/{PACK}/{nme}", "source": os.path.join(a.out, nme),
                     "contentType": "application/json", "bytes": len(b), "sha256": sha(b)})
    for e in plan:
        if not e["objectKey"].startswith(f"pack/{PACK}/"): raise SystemExit(f"plan.json 里出现了不该上传的键 {e['objectKey']}")
    open(os.path.join(a.out, "plan.json"), "wb").write(dump(plan))
    print(json.dumps({"ok": True, "problemCount": 0, "catalog": report["catalog"], "semantic": report["semantic"], "uploadFiles": len(plan), "mediaFiles": 0,
                      "changed": stat["changed"], "untouched": stat["untouched"], "revertEqualsPrev": revert_ok,
                      "loopSegments": [f"{s['phaseKey']}:{s['startFrame']}-{s['endFrame']}@{s['coverFrame']}" + ("~wrap" if s["wraps"] else "") for s in seg["segments"]],
                      "afPlans": {k: af_sum[k] for k in ("version", "bytes", "sha256", "minCatalogPack", "kept")},
                      "plans": {k: plans_sum[k] for k in ("version", "kept", "bytes", "sha256")},
                      "pointerPreview": {"pack": ptr["pack"], "catalog_sha256": ptr["catalog_sha256"], "catalog_bytes": ptr["catalog_bytes"], "sha256": sha(pb_)[:12]},
                      "pointerPreviewAf": {"plans": ptr_af["plans"]["version"], "sha256": sha(pab)[:12]}}, ensure_ascii=False))


if __name__ == "__main__": main()
