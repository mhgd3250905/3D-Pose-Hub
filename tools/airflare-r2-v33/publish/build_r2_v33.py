#!/usr/bin/env python3
"""Air Flare（breaking-airflare）换轨 r9f + 分段：pack r2-v32 → r2-v33（只改 breaking-airflare 1 个动作）。
依据：hark-mhgd 转述开哥 2026-11-29 12:26 锁定 AF 角度（教学标记 / 分段帧号）、12:28 把 AF 交给 Hark；AF 相关由 mhgd 派的要求视同开哥授权（开哥 2026-11-27 23:42），
本次只到 dev（beta / stable 仍 r2-v32）。做法：基线 / 指针预览 / plans 沿用核对照抄 tools/flare-warmup-r2-v32/publish/build_r2_v32.py；
AF 条目的登记方式照抄 tools/airflare-r2-v30/publish/build_r2_v30.py（同一套 motionTrack 键，只换值，另加 segments）。

r2-v33 = 线上 r2-v32（300 个动作；catalog sha 1d992334…，6,300,131 B；2026-11-29 10:45 起 dev / beta / stable 都指向它，plans flare-plans-r5）
  - 299 个动作逐字节不变；semantic catalog（catalog/catalog.json）**逐字节沿用 r2-v32**（AF 训练说明待补，不进 drills；同 r2-v30 的做法）；
    voiceCommon、顶层 trainingSemantics、semanticCatalog 引用不变；latestOverrides 只改 breaking-airflare（r7 → r9f）。
  - breaking-airflare：
      轨道 = r9f（tools/v5/breaking/release/breaking-airflare-r9f.json，686,997 B，sha 5cdead11…，661 帧 @120 fps）**原字节**作为新对象
      media/breaking-airflare/r2-v33/breaking-airflare.track.json 上传（不改姿势、不改字节；r2-v30 的 r7 轨道对象留在原地不动）；
      目录 motionTrack（App 读 catalog.tryGet('breaking-airflare').raw['motionTrack']）键与 r2-v30 相同，只换值（path / downloadUrl / bytes / sha256 / frames /
      durationSeconds / revision r9f / source / markers 13 个新帧号 / phases（轨道文件自带）/ videoMapping），**另加 segments**（airflare-segments@1：5 个 phaseKey、
      中英名、每段 {lap, startFrame, endFrame, coverFrame}）。标记与分段只在目录里，轨道文件本身一个字节都不加；
      成片（render-airflare-r9f.mjs，V5 v5-toon，0.5x：视频帧 k = 轨道帧 2k，330 帧 = 11 s，封面 = 视频帧 184 = 轨道帧 368）→ files 换 media/breaking-airflare/r2-v33/ 新键；
      rhythm 的 frames / durationSeconds / coverFrame、source、revision、sourceRevision、mediaRevision、packRevision、repairReason、trainingSemantics（batchId / evidence）换新；
      名称、状态标志（trainingDefinitionComplete=false、availableForApp=true、availableForTraining=false、reviewed=false…）、qa、reviewStatus、assetStatus、status 不变。
plans：**不发新 plans**，沿用 flare-plans-r5（min_catalog_pack r2-v31，SDK 按数字比较，r2-v33 满足）与 flare-plan-voice-r4；计划里没有 breaking-airflare。
**不生成任何渠道指针**（没有 channels/ 目录）。只写 pointer-preview.json（= 线上 dev 指针原样，只换 5 个键；plans 原样），给 SDK 本地预检当 dev 渠道用，不上传。
仓库里的字段文件 / 轨道 / 夹具一律按 HEAD 的 git blob 原字节取（gitbytes.py；*.json 在 .gitattributes 里是 -text，Windows 检出也不改字节）。

  # 草稿（沙箱，没有成片）：
  python3 tools/airflare-r2-v33/publish/build_r2_v33.py --out <dir> --source-commit <40 位> --draft
  # 定稿（渲染机）：
  python tools/airflare-r2-v33/publish/build_r2_v33.py --out F:/PoseHub-v3/app-pack/r2-v33 --source-commit <40 位> \
      --render-root <正式渲染目录> --media-root F:/PoseHub-v3/app-pack/r2-v33
定稿写 media/breaking-airflare/r2-v33/breaking-airflare.track.json（轨道原字节）、catalog.json、catalog/catalog.json、report.json、media-receipts.json、
plan.json（上传清单：3 个成片 + 1 个轨道 + 最后 4 个目录文件 = 8）、pointer-preview.json。有问题列出并拒绝写目录（退出码 1）。最后一行打印 JSON。
"""
import argparse, copy, hashlib, json, os, re, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "tools", "app-pack"))
from catalog_pointer import default_published_at, published_at, validate_catalog_pointer  # noqa: E402
sys.path.insert(0, HERE)
import gitbytes  # noqa: E402

PACK, PREV = "r2-v33", "r2-v32"
CAT_BASE = f"https://media.uuugk.win/pack/{PACK}/"
SRC = os.path.join(HERE, "base-r2-v32")
SRC_CATALOG_SHA = "1d992334622b6803ed86f8ac1e9e05ae6c4e4150024d8d1685320470beb4f083"   # 线上 pack/r2-v32/catalog.json（6,300,131 B）
SRC_SEMANTIC_SHA = "562bdf67747c37f0f3c77ee3c7d8974e542b417838f7bab1d8d012e11add975a"  # 线上 pack/r2-v32/catalog/catalog.json（389,838 B）
SRC_DEV_SHA = "ed8e644378593185718e94602f70bcff128fb9785070358bb013711eccd6bfbd"       # 线上 pack/channels/dev.json（= beta = stable；2026-11-29 12:3x 读：r2-v32 + plans r5）
DEV_PTR = os.path.join(HERE, "live-before", "dev-pointer.json")
PLANS_SRC = os.path.join(HERE, "base-plans-r5", "flare-plans.json")
PLANS_SHA = "319e497a0a2c7202a8a456e0a1c48cf8b2b22b51c5efaa69a7365e33c8714a0e"         # 线上 pack/r2-v1/plans/flare-plans-r5/flare-plans.json（40,530 B）
PV_MANIFEST = os.path.join(HERE, "base-plans-r5", "flare-plan-voice-r4.manifest.json")
PV_SHA = "4d237b258566e01bb66f5fd86c35bc2191a0898e27c20fc8e42398326d68529e"            # 线上 flare-plan-voice-r4 manifest（191,599 B）
PLANS_VERSION, PLANS_MIN_PACK = "flare-plans-r5", "r2-v31"
FIELDS = os.path.join(HERE, "airflare-r9f-fields.json")
RENDER_SCRIPT = "tools/airflare-r2-v33/render-airflare-r9f.mjs"
RENDER_BRANCH = "codex/airflare-r2-v33-publish"
# AF 裆部两层（hark-mhgd 2026-11-29 13:04：成片 = 开哥看过的 af-crotch-preview；原字节拷在 tools/airflare-r2-v33/page/，见 SOURCE.md）
RENDER_PAGE = "tools/airflare-r2-v33/page/move-airflare.html"
CF_LAYERS = (("r7", "tools/airflare-r2-v33/page/crotchfix.js", "6236b03de42e760fd2c5700129707521d28eb9f014a88254fca420c70716f434"),
             ("v3.1", "tools/airflare-r2-v33/page/crotchfix-v31.js", "0eabfa49d0ad98c24b7e3bb4826eb7321b4cda08ce1f52aa6750a6f06091359c"))
SKIN = "v5-toon"
N_ACTIONS = 300
AF = "breaking-airflare"
STEP = 2
TRACK_FRAMES = 661
VIDEO_FRAMES = (TRACK_FRAMES - 1) // STEP          # 330
COVER_VIDEO = 184                                  # = 轨道帧 368（开哥 loop2 第 2 圈 coverFrame）
JOINTS = ["pelvis", "spineLower", "spineUpper", "torso", "neck", "head", "leftScapula", "leftUpperArm", "leftForearm", "leftHand",
          "rightScapula", "rightUpperArm", "rightForearm", "rightHand", "leftThigh", "leftShin", "leftFoot", "rightThigh", "rightShin", "rightFoot"]
KINDS = {"video": "rgb-alpha.mp4", "cover": "cover.alpha.webp", "thumbnail": "thumbnail.alpha.webp"}
CTYPE = {"video": "video/mp4", "cover": "image/webp", "thumbnail": "image/webp"}
SPEC = {"video": (720, 1440, "h264", "yuv420p"), "cover": (640, 640), "thumbnail": (192, 192)}
PHASE_KEYS = ["start1", "start2", "loop1", "loop2", "loop3"]
PHASE_NAMES = {"start1": ("起步1", "Start 1"), "start2": ("起步2", "Start 2"), "loop1": ("循环1 左手单撑", "Loop 1 · Left-hand support"),
               "loop2": ("循环2 推地腾空", "Loop 2 · Push off & airborne"), "loop3": ("循环3 右手单撑接回", "Loop 3 · Right-hand support & return")}
AF_CHANGED = {"rhythm", "source", "revision", "trainingSemantics", "sourceRevision", "mediaRevision", "packRevision", "repairReason", "files", "motionTrack"}
RHYTHM_CHANGED = ("frames", "durationSeconds", "coverFrame")
MT_CHANGED = {"path", "downloadUrl", "bytes", "sha256", "frames", "durationSeconds", "revision", "source", "markers", "phases", "videoMapping", "segments"}
FLAGS = ("reviewed", "releaseEligible", "state", "status", "availableForTraining", "availableForApp", "trainingDefinitionComplete", "reviewStatus", "assetStatus", "qa", "nameZh", "nameEn", "family")
TOP_CHANGED = ("pack", "id", "sourceCommit", "previousPack", "mediaDistribution", "sourceRuns", "actions", "latestOverrides")
MD_CHANGED = ("version", "note", "mediaBytes", "motionTrackBytes")
PTR_CHANGED = ("pack", "catalog", "catalog_sha256", "catalog_bytes", "published_at")
REPAIR = ("空中托马斯 Air Flare（breaking-airflare）换轨 r9f：661 帧 @120 fps（起步 + 三圈 + 收势，7 段视频多机位拟合融合；= 预览 af-crotch-preview 的 r9f 原字节，姿势不改）；"
          "成片 = V5 v5-toon + 裆部两层 r7 crotchfix + crotchfix-v3.1（= 开哥看过的 af-crotch-preview，AF 专用渲染页；render-airflare-r9f.mjs，0.5x：视频帧 k = 轨道帧 2k，330 帧，封面 = 轨道帧 368）；motionTrack 换 r9f 轨道、13 个教学标记新帧号，另加 segments（起步1/2、循环1–3 各两圈）；"
          "训练说明待补。hark-mhgd 转述开哥 2026-11-29 12:26 锁定 AF 角度、12:28 交 Hark；只切 dev")
_PACK_ORDER = re.compile(r"^r(\d+)-v(\d+)$")


def sha(b): return hashlib.sha256(b).hexdigest()
def rd(p):
    with open(p, "rb") as f: return f.read()
def jl(p):
    b = rd(p)
    for enc in ("utf-8-sig", "gbk"):   # Windows 上 compose.py 按本机编码写 package.json（同 build_r2_v27 / v31 / v32）
        try: return json.loads(b.decode(enc))
        except UnicodeDecodeError: continue
    raise SystemExit(f"无法解码 {p}")
def dump(o): return (json.dumps(o, ensure_ascii=False, indent=1) + "\n").encode()
def blob(p, rev="HEAD"):
    try: return gitbytes.blob(p, rev)
    except gitbytes.BlobError as e: raise SystemExit(str(e))


def compare_packs(a, b):
    """SDK pose_hub_catalog_channel.dart comparePoseHubPacks 的同一规则（1.0.2 起四版逐字相同）：r<系列>-v<号> 按数字比；不合格式返回 None。"""
    x, y = _PACK_ORDER.match(a), _PACK_ORDER.match(b)
    if not x or not y: return None
    s = (int(x.group(1)) > int(y.group(1))) - (int(x.group(1)) < int(y.group(1)))
    return s if s else (int(x.group(2)) > int(y.group(2))) - (int(x.group(2)) < int(y.group(2)))


def sha_file(p):
    h = hashlib.sha256(); n = 0
    with open(p, "rb") as f:
        for b in iter(lambda: f.read(1 << 20), b""): h.update(b); n += len(b)
    return h.hexdigest(), n


def probe(p):
    o = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height,codec_name,pix_fmt",
                        "-of", "json", p], capture_output=True, text=True, encoding="utf-8", errors="replace")
    return (json.loads(o.stdout or "{}").get("streams") or [{}])[0]


def track_checks(tb, F, problems):
    """轨道 = r9f 原字节；V5 骨架 20 关节、根位移 p、单位四元数；返回解析后的轨道。"""
    T = F["track"]
    if sha(tb) != T["sha256"] or len(tb) != T["bytes"] or hashlib.md5(tb).hexdigest() != T["md5"]:
        problems.append(f"轨道 {T['repoPath']} 不是 r9f（{len(tb)} B {sha(tb)[:12]}）")
    j = json.loads(tb)
    if (j.get("id"), j.get("fps"), j.get("count"), len(j.get("frames") or [])) != (AF, T["fps"], T["frames"], T["frames"]) or T["frames"] != TRACK_FRAMES:
        problems.append(f"轨道 id/fps/count/帧数 {j.get('id')}/{j.get('fps')}/{j.get('count')}/{len(j.get('frames') or [])} ≠ {AF}/{T['fps']}/{TRACK_FRAMES}")
    if not isinstance((j.get("cams") or {}).get("v0"), dict): problems.append("轨道缺 cams.v0（渲染页相机）")
    bad = [k for k, f in enumerate(j.get("frames") or []) if set(f.get("q", {})) != set(JOINTS) or len(f.get("p") or []) != 3]
    if bad: problems.append(f"轨道有 {len(bad)} 帧关节集合 ≠ V5 骨架 20 关节或缺根位移 p（首个 {bad[0]}）")
    for k, f in enumerate(j.get("frames") or []):
        bq = [jn for jn, q in f.get("q", {}).items() if len(q) != 4 or abs(sum(x * x for x in q) - 1) > 1e-3]
        if bq: problems.append(f"轨道帧 {k} {bq[0]} 四元数不是单位长度"); break
    return j


def marker_checks(F, trk, problems):
    """13 个教学标记：S1–S5、循环角度 1–8（第 2 圈）；帧号合法、严格递增、角度落在第 2 圈（轨道相位 圈1 右手接撑 … 圈3 左手单撑）。"""
    M = F["markers"]; n = F["track"]["frames"]
    st, la = M["start"], M["loopAngles"]["points"]
    if [m["id"] for m in st] != ["S1", "S2", "S3", "S4", "S5"]: problems.append(f"起步标记 id {[m['id'] for m in st]}")
    if [m["id"] for m in la] != list(range(1, 9)): problems.append(f"循环角度 id {[m['id'] for m in la]}")
    for seq, name in ((st, "起步"), (la, "循环角度")):
        fr = [m["frame"] for m in seq]
        if any(not isinstance(x, int) or not (0 <= x < n) for x in fr): problems.append(f"{name}标记帧号越界 {fr}")
        if fr != sorted(set(fr)): problems.append(f"{name}标记帧号不是严格递增 {fr}")
    ph = {p["n"]: p["f"] for p in trk.get("phases") or []}
    lo, hi = ph.get("圈1 右手接撑"), ph.get("圈3 左手单撑")
    if M["loopAngles"]["lap"] != 2 or lo is None or hi is None or not all(lo <= m["frame"] < hi for m in la):
        problems.append(f"循环角度 1–8 不在第 2 圈（轨道相位 圈1 右手接撑 f{lo} … 圈3 左手单撑 f{hi}）：{[m['frame'] for m in la]}")
    if len(st) + len(la) != 13: problems.append("教学标记不是 13 个")


def segment_checks(F, problems):
    """分段：格式、5 个 phaseKey 顺序、中英名、每段 {lap, startFrame, endFrame, coverFrame}、start < end、cover ∈ [start, end]、
    起步 1 段 + 循环每 phase 两圈；整条时间线 start1→start2→(loop1→loop2→loop3)×2 首尾相接无空隙（endFrame = 下一段 startFrame）。"""
    S = F["segments"]; n = F["track"]["frames"]
    if (S.get("format"), S.get("unit"), S.get("fps")) != ("airflare-segments@1", "trackFrame", F["track"]["fps"]):
        problems.append(f"segments format/unit/fps {S.get('format')}/{S.get('unit')}/{S.get('fps')}")
    phs = S.get("phases") or []
    if [p.get("phaseKey") for p in phs] != PHASE_KEYS: problems.append(f"segments phaseKey 顺序 {[p.get('phaseKey') for p in phs]} ≠ {PHASE_KEYS}")
    timeline = []
    for p in phs:
        k = p.get("phaseKey")
        if (p.get("nameZh"), p.get("nameEn")) != PHASE_NAMES.get(k): problems.append(f"segments {k} 名称 {p.get('nameZh')}/{p.get('nameEn')}")
        if set(p) != {"phaseKey", "nameZh", "nameEn", "segments"}: problems.append(f"segments {k} 键 {sorted(p)}")
        segs = p.get("segments") or []
        want_laps = [1] if k.startswith("start") else [1, 2]
        if [s.get("lap") for s in segs] != want_laps: problems.append(f"segments {k} lap {[s.get('lap') for s in segs]} ≠ {want_laps}")
        for s in segs:
            if list(s) != ["lap", "startFrame", "endFrame", "coverFrame"]: problems.append(f"segments {k} 段键 {list(s)}")
            a, b, c = s.get("startFrame"), s.get("endFrame"), s.get("coverFrame")
            if not all(isinstance(x, int) and 0 <= x < n for x in (a, b, c)) or not (a < b) or not (a <= c <= b):
                problems.append(f"segments {k} lap {s.get('lap')} 帧号不合法 {a}–{b} cover {c}")
            timeline.append((a, b, k, s.get("lap")))
    timeline.sort()
    order = [(k, lap) for _, _, k, lap in timeline]
    want = [("start1", 1), ("start2", 1)] + [(k, lap) for lap in (1, 2) for k in ("loop1", "loop2", "loop3")]
    if order != want: problems.append(f"segments 时间顺序 {order} ≠ {want}")
    for (a1, b1, k1, l1), (a2, b2, k2, l2) in zip(timeline, timeline[1:]):
        if b1 != a2: problems.append(f"segments {k1}#{l1} 结束 {b1} ≠ {k2}#{l2} 开始 {a2}（应首尾相接）")
    return timeline


def master_checks(a, F, problems):
    mp = os.path.join(a.render_root, "masters", AF, "layer-manifest.json")
    pp = os.path.join(a.render_root, "packages", AF, "package.json")
    if not os.path.isfile(mp): problems.append(f"缺正式母帧 masters/{AF}/layer-manifest.json"); return None, None
    if not os.path.isfile(pp): problems.append(f"缺正式成片包 packages/{AF}/package.json"); return None, None
    m, pk = jl(mp), jl(pp)
    if m.get("complete") is not True: problems.append(f"母帧不完整（complete={m.get('complete')}）")
    if [s.get("id") for s in m.get("skins", [])] != [SKIN]: problems.append(f"母帧皮肤 ≠ [{SKIN}]")
    if (m.get("profile") or {}).get("id") != "v5": problems.append("母帧 profile ≠ v5")
    rec = m.get("recipe") or {}
    if rec.get("path") != F["track"]["repoPath"] or rec.get("sha256") != F["track"]["sha256"]:
        problems.append(f"母帧 recipe {rec.get('path')} / {str(rec.get('sha256'))[:12]} 不是 r9f 轨道（不是 render-airflare-r9f.mjs 渲的？）")
    if m.get("size") != 1080 or m.get("fps") != 30: problems.append(f"母帧 size/fps {m.get('size')}/{m.get('fps')} ≠ 1080/30")
    if m.get("loopFrames") != VIDEO_FRAMES: problems.append(f"母帧 loopFrames {m.get('loopFrames')} ≠ {VIDEO_FRAMES}")
    an = (m.get("v5") or {}).get("anim") or {}
    if (an.get("fps"), an.get("count"), an.get("step"), an.get("videoFrames")) != (120, TRACK_FRAMES, STEP, VIDEO_FRAMES):
        problems.append(f"母帧 v5.anim {an} ≠ 120/{TRACK_FRAMES}/{STEP}/{VIDEO_FRAMES}")
    cv = (m.get("v5") or {}).get("cover") or {}
    if (cv.get("videoFrame"), cv.get("trackFrame")) != (COVER_VIDEO, COVER_VIDEO * STEP) or F["cover"]["videoFrame"] != COVER_VIDEO:
        problems.append(f"母帧 v5.cover {cv.get('videoFrame')}/{cv.get('trackFrame')} ≠ {COVER_VIDEO}/{COVER_VIDEO * STEP}")
    if pk.get("loopFrames", pk.get("framesUsed")) != m.get("loopFrames"): problems.append("成片包帧数 ≠ 母帧帧数")
    if (pk.get("keyframes") or {}).get("peak") != COVER_VIDEO: problems.append(f"成片包 keyframes.peak {(pk.get('keyframes') or {}).get('peak')} ≠ 封面帧 {COVER_VIDEO}")
    if (pk.get("flags") or {}).get("sampledOnly"): problems.append("成片包 sampledOnly")
    if not os.path.isdir(os.path.join(a.render_root, "packages", AF, SKIN)): problems.append(f"缺成片包皮肤目录 packages/{AF}/{SKIN}/（导出器输入）")
    cf = (m.get("v5") or {}).get("crotchfix") or {}
    got = [(x.get("name"), x.get("file"), x.get("sha256")) for x in cf.get("layers") or []]
    if cf.get("page") != RENDER_PAGE or got != [tuple(x) for x in CF_LAYERS]:
        problems.append(f"母帧 v5.crotchfix 不是 AF 页 + r7/v3.1 两层（page={cf.get('page')}，layers={[(n, str(h)[:12]) for n, _, h in got]}；不是本版 render-airflare-r9f.mjs 渲的？）")
    ap_ = cf.get("applied") or {}
    if not (ap_.get("frames") == VIDEO_FRAMES and (ap_.get("r7Frames") or 0) > 0 and (ap_.get("v31Frames") or 0) > 0):
        problems.append(f"母帧 v5.crotchfix.applied {ap_} ：两层没有逐帧生效记录")
    return m, pk


def media_file(kind, a, base, o, problems):
    suffix = KINDS[kind]; rel = f"media/{AF}/{PACK}/{AF}.{suffix}"
    f = {k: None for k in o}
    f.update({"path": rel, "assetName": f"{AF}.{suffix}", "downloadUrl": base + rel})
    if "alpha" in o: f["alpha"] = o["alpha"]
    if not a.media_root:
        sp = SPEC[kind]; f.update({"width": sp[0], "height": sp[1], "bytes": None, "sha256": None, "status": "pending-export"})
        if kind == "video": f.update({"codec": sp[2], "pixelFormat": sp[3]})
        return f, None
    fp = os.path.join(a.media_root, rel)
    if not os.path.isfile(fp) or os.path.getsize(fp) == 0: problems.append(f"缺文件或空文件 {rel}"); return f, None
    h, n = sha_file(fp)
    pr = probe(fp); w, hh = int(pr.get("width") or 0), int(pr.get("height") or 0)
    f.update({"bytes": n, "sha256": h, "width": w, "height": hh, "status": "ready"})
    if (w, hh) != SPEC[kind][:2]: problems.append(f"{rel}: 尺寸 {w}x{hh} ≠ {SPEC[kind][0]}x{SPEC[kind][1]}")
    if kind == "video":
        f.update({"codec": pr.get("codec_name"), "pixelFormat": pr.get("pix_fmt")})
        if (f["codec"], f["pixelFormat"]) != SPEC["video"][2:]: problems.append(f"{rel}: 编码 {f['codec']}/{f['pixelFormat']} ≠ h264/yuv420p")
    if h == o.get("sha256"): problems.append(f"{rel}: 与 {PREV}（r2-v30 r7 成片）字节完全相同（没换成 r9f 新渲染？）")
    if set(f) != set(o): problems.append(f"{AF}.{kind}: 字段集合与 {PREV} 不同 {sorted(set(f) ^ set(o))}")
    ent = {"id": AF, "kind": kind, "path": rel, "objectKey": None, "source": fp, "contentType": CTYPE[kind], "bytes": n, "sha256": h, "inCatalog": True}
    return f, ent


def build_motion_track(old_mt, F, trk, tb, base, frames, a):
    T, M, S = F["track"], F["markers"], F["segments"]
    trel = f"media/{AF}/{PACK}/{AF}.track.json"
    vals = {
        "path": trel, "downloadUrl": base + trel, "bytes": len(tb), "sha256": sha(tb),
        "frames": T["frames"], "durationSeconds": round(T["frames"] / T["fps"], 4), "revision": F["revision"],
        "source": {"revision": F["revision"], "path": T["repoPath"], "branch": RENDER_BRANCH, "commit": a.source_commit, "md5": T["md5"],
                   "previewUrl": T["previewUrl"], "replaces": T["replaces"]},
        "markers": {"unit": "trackFrame", "fps": T["fps"],
                    "start": [{"id": x["id"], "frame": x["frame"]} for x in M["start"]],
                    "loopAngles": {"lap": M["loopAngles"]["lap"], "points": [{"id": x["id"], "frame": x["frame"]} for x in M["loopAngles"]["points"]]},
                    "source": M["source"], "reviewStatus": "user-specified-frames"},
        "segments": {"format": S["format"], "unit": S["unit"], "fps": S["fps"], "revision": F["revision"], "boundary": S["boundary"], "source": S["source"],
                     "phases": [{"phaseKey": p["phaseKey"], "nameZh": p["nameZh"], "nameEn": p["nameEn"],
                                 "segments": [{"lap": s["lap"], "startFrame": s["startFrame"], "endFrame": s["endFrame"], "coverFrame": s["coverFrame"]} for s in p["segments"]]}
                                for p in S["phases"]]},
        "phases": [{"name": p["n"], "frame": p["f"]} for p in trk.get("phases") or []],
        "videoMapping": {**old_mt["videoMapping"], "videoFrames": frames},
    }
    mt = {}
    for k, v in old_mt.items():           # 与 r2-v30 / r2-v32 同一键序；segments 紧跟 markers
        mt[k] = vals.get(k, v)
        if k == "markers": mt["segments"] = vals["segments"]
    return mt, trel


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--out", required=True); ap.add_argument("--source-commit", required=True)
    ap.add_argument("--render-root"); ap.add_argument("--media-root")
    ap.add_argument("--published-at", type=published_at, default=default_published_at())
    ap.add_argument("--draft", "--dry-run", dest="draft", action="store_true")
    a = ap.parse_args()
    if not a.draft and not (a.render_root and a.media_root): raise SystemExit("定稿需要 --render-root --media-root")
    if len(a.source_commit) != 40: raise SystemExit("--source-commit 要 40 位完整提交号")
    os.chdir(ROOT)
    raw, sraw, devraw = blob(os.path.join(SRC, "catalog.json")), blob(os.path.join(SRC, "catalog", "catalog.json")), blob(DEV_PTR)
    if sha(raw) != SRC_CATALOG_SHA: raise SystemExit(f"{PREV} catalog.json SHA 不符（base-r2-v32 不是线上 r2-v32）")
    if sha(sraw) != SRC_SEMANTIC_SHA: raise SystemExit(f"{PREV} catalog/catalog.json SHA 不符")
    if sha(devraw) != SRC_DEV_SHA: raise SystemExit("live-before/dev-pointer.json SHA 不符")
    F = json.loads(blob(FIELDS))
    tb = blob(F["track"]["repoPath"])
    cat, dev0 = json.loads(raw), json.loads(devraw)
    before = copy.deepcopy(cat)
    md = cat["mediaDistribution"]; base, prefix = md["baseUrl"], md["objectKeyPrefix"]
    problems, notes, receipts, plan = [], [], [], []
    ids = [x["id"] for x in cat["actions"]]
    if len(ids) != N_ACTIONS or len(set(ids)) != N_ACTIONS: problems.append(f"{PREV} 动作数 {len(ids)} ≠ {N_ACTIONS}")
    if F["id"] != AF: problems.append(f"airflare-r9f-fields.json id {F['id']} ≠ {AF}")
    pos = ids.index(AF)
    old = before["actions"][pos]
    omt = old["motionTrack"]; R7 = F["track"]["replaces"]
    if (omt["sha256"], omt["bytes"], omt["path"], omt["revision"]) != (R7["sha256"], R7["bytes"], R7["path"], R7["revision"]):
        problems.append(f"{PREV} 里 {AF} 的 motionTrack 不是 r2-v30 的 r7 轨道（{omt.get('revision')} {str(omt.get('sha256'))[:12]}）")
    if (old["nameZh"], old["nameEn"]) != (F["nameZh"], F["nameEn"]): problems.append(f"{AF} 名称与 {PREV} 不同（本次不改名）")
    if old.get("trainingDefinitionComplete") is not False or old.get("availableForTraining") is not False or old.get("availableForApp") is not True:
        problems.append(f"{PREV} 里 {AF} 的状态标志不是「训练说明待补、App 可见」")
    trk = track_checks(tb, F, problems)
    marker_checks(F, trk, problems)
    timeline = segment_checks(F, problems)
    if F["cover"]["trackFrame"] != COVER_VIDEO * STEP or not any(s["coverFrame"] == F["cover"]["trackFrame"] and k == "loop2" and lap == 2
                                                                 for p in F["segments"]["phases"] for s in p["segments"] for k, lap in [(p["phaseKey"], s["lap"])]):
        problems.append(f"封面帧 {F['cover']} 不是 loop2 第 2 圈的 coverFrame")

    frames, dur, cover_frame, window, mediaset = VIDEO_FRAMES, round(VIDEO_FRAMES / 30, 4), COVER_VIDEO, None, "pending-render"
    if a.render_root:
        m, pk = master_checks(a, F, problems)
        if m is not None:
            frames, cover_frame, window = pk["loopFrames"], pk["keyframes"]["peak"], (m.get("v5") or {}).get("window")
            dur = round(frames / 30, 4); mediaset = os.path.basename(os.path.normpath(a.render_root))
            ap_ = ((m.get("v5") or {}).get("cover") or {}).get("autoPeak")
            if ap_: notes.append(f"自动（最大张开度）峰值帧 = 视频帧 {ap_.get('videoFrame')}（轨道帧 {ap_.get('trackFrame')}）；封面按开哥分段固定为视频帧 {COVER_VIDEO}")
    else:
        notes.append(f"草稿：无母帧，rhythm 按 r9f 推算（{VIDEO_FRAMES} 帧、封面 {COVER_VIDEO}）")

    act = copy.deepcopy(old)
    rh = act["rhythm"]; rh.update({"frames": frames, "durationSeconds": dur, "coverFrame": cover_frame})
    T = F["track"]
    act["source"] = {**old["source"], "branch": RENDER_BRANCH, "commit": a.source_commit, "renderScript": RENDER_SCRIPT,
                     "model": "coach-v3r3-wristfix@v5-toon + hair spiky + fx.js + AF 裆部两层 r7 crotchfix.js (6236b03d) + crotchfix-v3.1 (0eabfa49)"
                              f"（{RENDER_PAGE} = tools/v5/breaking/move.html + AF 标记块；= af-crotch-preview）",
                     "track": {"path": T["repoPath"], "sha256": T["sha256"], "commit": a.source_commit},
                     "mediaSet": mediaset, "window": window}
    act["revision"] = f"{AF}-{PACK}"; act["sourceRevision"] = f"{AF}-{F['revision']}"
    act["mediaRevision"] = PACK; act["packRevision"] = PACK; act["repairReason"] = REPAIR
    ts = act["trainingSemantics"]; ts["batchId"] = "airflare-r2-v33"
    ts["evidence"] = [{"path": "tools/airflare-r2-v33/publish/airflare-r9f-fields.json", "sha256": sha(blob(FIELDS))}, {"path": T["repoPath"], "sha256": T["sha256"]}]
    if ts.get("missingRequiredFields") != F["missingRequiredFields"]: problems.append(f"{AF}: missingRequiredFields 与 {PREV} 不同")
    for kind in KINDS:
        f, ent = media_file(kind, a, base, old["files"][kind], problems)
        act["files"][kind] = f
        if ent:
            ent["objectKey"] = prefix + ent["path"]; plan.append(ent); receipts.append({k: ent[k] for k in ent if k != "source"})
    act["motionTrack"], trel = build_motion_track(omt, F, trk, tb, base, frames, a)
    tent = {"id": AF, "kind": "track", "path": trel, "objectKey": prefix + trel, "source": os.path.join(a.media_root, trel) if a.media_root else None,
            "contentType": "application/json", "bytes": len(tb), "sha256": sha(tb), "inCatalog": True}
    cat["actions"][pos] = act
    cat["latestOverrides"][AF] = act["sourceRevision"]

    # ---- 逐个核对：299 个逐字节不变；breaking-airflare 只改允许的字段
    stat = {"untouched": 0, "replaced": 0}
    for x, y in zip(cat["actions"], before["actions"]):
        if x["id"] != y["id"]: problems.append(f"动作顺序变了 {x['id']} ≠ {y['id']}"); continue
        if x["id"] != AF:
            if dump(x) != dump(y): problems.append(f"{y['id']}: {PREV} 旧动作被改动")
            else: stat["untouched"] += 1
            continue
        stat["replaced"] += 1
        if list(x) != list(y): problems.append(f"{AF}: 字段集合 / 顺序变了 {sorted(set(x) ^ set(y))}")
        for k in set(x) | set(y):
            if k not in AF_CHANGED and x.get(k) != y.get(k): problems.append(f"{AF}: 不允许改的字段 {k} 被改动")
        for k in FLAGS:
            if x.get(k) != y.get(k): problems.append(f"{AF}: 状态 / 名称字段 {k} 被改动")
        if list(x["rhythm"]) != list(y["rhythm"]): problems.append(f"{AF}: rhythm 键变了")
        for k in set(x["rhythm"]) | set(y["rhythm"]):
            if k not in RHYTHM_CHANGED and x["rhythm"].get(k) != y["rhythm"].get(k): problems.append(f"{AF}: rhythm.{k} 被改动")
        mx, my = x["motionTrack"], y["motionTrack"]
        if set(mx) != set(my) | {"segments"}: problems.append(f"{AF}: motionTrack 键 {sorted(set(mx) ^ set(my))}（只允许多 segments）")
        for k in set(mx) | set(my):
            if k not in MT_CHANGED and mx.get(k) != my.get(k): problems.append(f"{AF}: motionTrack.{k} 被改动")
        if mx["fps"] != 120 or mx["skeleton"]["joints"] != JOINTS: problems.append(f"{AF}: motionTrack fps / 骨架不对")
        for k in KINDS:
            if not x["files"][k]["path"].startswith(f"media/{AF}/{PACK}/"): problems.append(f"{AF}.{k} 不是 {PACK} 新键")
        ts_x = {k: v for k, v in x["trainingSemantics"].items() if k not in ("batchId", "evidence")}
        ts_y = {k: v for k, v in y["trainingSemantics"].items() if k not in ("batchId", "evidence")}
        if ts_x != ts_y: problems.append(f"{AF}: trainingSemantics 除 batchId / evidence 外被改动")
        if "voice" in x or "voiceGuide" in x: problems.append(f"{AF}: 不应有语音")
    # 路径唯一、上传对象全是 r2-v33 新键、不与已有对象重名
    seen = set()
    for x in cat["actions"]:
        for f in list(x["files"].values()) + ((x.get("voice") or {}).get("files") or []):
            if f["path"] in seen: problems.append(f"重复路径 {f['path']}")
            seen.add(f["path"])
            if f["downloadUrl"] != base + f["path"]: problems.append(f"downloadUrl 不符 {f['path']}")
    old_paths = {f["path"] for x in before["actions"] for f in list(x["files"].values()) + (x.get("voice") or {}).get("files", [])}
    old_paths |= {f["path"] for f in before["voiceCommon"]["files"]} | {x["motionTrack"]["path"] for x in before["actions"] if x.get("motionTrack")}
    for e in plan + [tent]:
        if e["path"] in old_paths: problems.append(f"上传对象与 {PREV} 已有对象重名 {e['path']}（只追加，不覆盖）")
        if not e["path"].startswith(f"media/{AF}/{PACK}/"): problems.append(f"{e['path']} 不是 {AF} 的 {PACK} 新键")
    if a.media_root:
        if len(plan) != 3: problems.append(f"成片 {len(plan)} ≠ 3")
        extra = sorted(os.path.relpath(os.path.join(dp, fn), a.media_root).replace(os.sep, "/") for dp, _, fs in os.walk(os.path.join(a.media_root, "media")) for fn in fs)
        want_rel = sorted([f"media/{AF}/{PACK}/{AF}.{s}" for s in KINDS.values()] + [trel])
        if [e for e in extra if e != trel] != [e for e in want_rel if e != trel]: problems.append(f"导出目录 media/ 下应恰好是 {AF} 的 3 个成片（+ build 写的轨道），实际 {extra[:8]}")

    # ---- plans：沿用 flare-plans-r5（不发新 plans）
    pb, pvb = blob(PLANS_SRC), blob(PV_MANIFEST)
    if sha(pb) != PLANS_SHA: raise SystemExit("base-plans-r5/flare-plans.json 不是线上 flare-plans-r5 原字节")
    if sha(pvb) != PV_SHA: raise SystemExit("base-plans-r5/flare-plan-voice-r4.manifest.json 不是线上原字节")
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
                elif d not in ai_ids: problems.append(f"plans {p['id']} 的 {k} {d} 在 {PACK} 里不是训练说明完整（不在 AI catalog）")
    plans_sum = {"version": PLANS_VERSION, "kept": True, "bytes": len(pb), "sha256": PLANS_SHA, "minCatalogPack": pj.get("min_catalog_pack"),
                 "compare": {"rule": "SDK comparePoseHubPacks r(\\d+)-v(\\d+) 数字比较", f"{PACK} vs {pj.get('min_catalog_pack')}": order},
                 "voiceManifest": {"version": "flare-plan-voice-r4", "bytes": len(pvb), "sha256": PV_SHA},
                 "url": dp.get("url"), "objectKey": "pack/r2-v1/plans/flare-plans-r5/flare-plans.json", "uploaded": False}

    # ---- 顶层
    md.update({"mediaBytes": sum(f["bytes"] or 0 for x in cat["actions"] for f in x["files"].values()),
               "motionTrackBytes": len(tb), "version": f"posehub-app-pack-{PACK}",
               "note": f"{PACK}：{PREV} 为基线（其余 299 个动作、语音、共用词、semantic catalog 不变）+ 空中托马斯 Air Flare {AF} 换轨 r9f（661 帧 @120 fps，"
                       f"轨道文件 media/{AF}/{PACK}/{AF}.track.json）+ 13 个教学标记新帧号 + motionTrack.segments（起步1/2、循环1–3 各两圈），"
                       f"V5 v5-toon 新成片 media/{AF}/{PACK}/（330 帧 0.5x）；训练说明待补、无语音；计划仍 {PLANS_VERSION}"})
    if md["mediaFiles"] != sum(len(x["files"]) for x in cat["actions"]) or md.get("motionTrackFiles") != 1: problems.append("mediaFiles / motionTrackFiles 计数不对")
    cat["sourceRuns"] = cat["sourceRuns"] + [{"batch": mediaset, "commit": a.source_commit, "selectedActions": 1,
                                              "replaces": f"{PREV} media + motionTrack of {AF} (r7 → r9f track, V5 toon 0.5x re-render, segments added)"}]
    cat["pack"], cat["id"], cat["sourceCommit"], cat["previousPack"] = PACK, f"app-pack-{PACK}", a.source_commit, PREV
    sem_bytes = sraw   # semantic catalog 逐字节沿用 r2-v32
    for k in set(cat) | set(before):
        if k not in TOP_CHANGED and cat.get(k) != before.get(k): problems.append(f"顶层字段 {k} 被改动")
    for k in set(md) | set(before["mediaDistribution"]):
        if k not in MD_CHANGED and md.get(k) != before["mediaDistribution"].get(k): problems.append(f"mediaDistribution.{k} 被改动")
    if cat["semanticCatalog"] != before["semanticCatalog"]: problems.append("semanticCatalog 引用被改动")
    lo = {k: v for k, v in cat["latestOverrides"].items() if k != AF}; lo0 = {k: v for k, v in before["latestOverrides"].items() if k != AF}
    if lo != lo0 or list(cat["latestOverrides"]) != list(before["latestOverrides"]): problems.append("latestOverrides 除 breaking-airflare 外被改动")
    if cat["voiceCommon"] != before["voiceCommon"]: problems.append("voiceCommon 被改动")
    if cat["trainingSemantics"] != before["trainingSemantics"]: problems.append("顶层 trainingSemantics 被改动")

    report = {"pack": PACK, "from": PREV, "fromCatalogSha256": SRC_CATALOG_SHA, "renderBranch": RENDER_BRANCH, "renderScript": RENDER_SCRIPT,
              "skin": SKIN, "mediaPrefix": prefix, "catalogPrefix": f"pack/{PACK}/", "sourceCommit": a.source_commit,
              "actions": len(cat["actions"]), "replaced": [AF], "newActions": [], "untouched": stat["untouched"],
              "track": {"path": trel, "bytes": len(tb), "sha256": sha(tb), "fps": T["fps"], "frames": T["frames"], "revision": F["revision"], "replaces": R7},
              "markers": act["motionTrack"]["markers"], "segments": act["motionTrack"]["segments"],
              "rhythm": {"before": {k: old["rhythm"].get(k) for k in RHYTHM_CHANGED}, "after": {k: act["rhythm"].get(k) for k in RHYTHM_CHANGED}},
              "cover": F["cover"], "window": window, "minSdk": dev0.get("min_sdk"), "plans": plans_sum, "notes": notes, "problems": problems,
              "channelsGenerated": [], "pointersUntouched": True, "semanticUnchanged": True, "voiceFilesAdded": 0}
    os.makedirs(os.path.join(a.out, "catalog"), exist_ok=True)
    if a.draft:
        cb = dump(cat); open(os.path.join(a.out, "catalog.draft.json"), "wb").write(cb)
        open(os.path.join(a.out, "catalog", "catalog.json"), "wb").write(sem_bytes)
        report.update({"draft": True, "problemCount": len(problems), "catalogDraft": {"bytes": len(cb), "sha256": sha(cb)}})
        open(os.path.join(a.out, "report.json"), "wb").write(dump(report))
        print(json.dumps({"ok": not problems, "draft": True, "actions": len(cat["actions"]), "replaced": stat["replaced"], "untouched": stat["untouched"],
                          "catalogDraftBytes": len(cb), "plans": {k: plans_sum[k] for k in ("version", "kept", "sha256")},
                          "problems": problems[:30], "problemCount": len(problems)}, ensure_ascii=False))
        sys.exit(1 if problems else 0)
    report["problemCount"] = len(problems)
    if problems:
        open(os.path.join(a.out, "report.json"), "wb").write(dump(report))
        print("\n".join(problems[:100])); print(json.dumps({"ok": False, "error": f"{len(problems)} 个问题，未写目录", "problemCount": len(problems)}, ensure_ascii=False)); sys.exit(1)
    cb = dump(cat)
    ptr = dict(dev0)   # 线上 dev 指针原样（schema、min_sdk、plans…），只换 5 个键；只给 SDK 本地预检用，不上传
    ptr.update({"pack": PACK, "catalog": CAT_BASE + "catalog.json", "catalog_sha256": sha(cb), "catalog_bytes": len(cb), "published_at": a.published_at})
    validate_catalog_pointer(ptr)
    if {k: v for k, v in ptr.items() if k not in PTR_CHANGED} != {k: v for k, v in dev0.items() if k not in PTR_CHANGED}: raise SystemExit("预览指针其他键（含 plans）被改动")
    for d_ in ("channels", "plans"):
        if os.path.isdir(os.path.join(a.out, d_)): raise SystemExit(f"{a.out}/{d_} 目录存在（本发布不生成指针、不发 plans），停下")
    tp = tent["source"]; os.makedirs(os.path.dirname(tp), exist_ok=True)
    if os.path.exists(tp) and rd(tp) != tb: raise SystemExit(f"{tp} 已存在且与 r9f 轨道原字节不同，停下（不覆盖）")
    open(tp, "wb").write(tb)
    plan.append(tent); receipts.append({k: tent[k] for k in tent if k != "source"})
    open(os.path.join(a.out, "catalog.json"), "wb").write(cb); open(os.path.join(a.out, "catalog", "catalog.json"), "wb").write(sem_bytes)
    open(os.path.join(a.out, "pointer-preview.json"), "wb").write((json.dumps(ptr, ensure_ascii=False, indent=2) + "\n").encode())
    open(os.path.join(a.out, "media-receipts.json"), "wb").write(dump(receipts))
    report.update({"catalog": {"bytes": len(cb), "sha256": sha(cb)}, "semantic": {"bytes": len(sem_bytes), "sha256": sha(sem_bytes)},
                   "receipts": {"files": len(receipts), "totalBytes": sum(r["bytes"] for r in receipts)}, "pointerPreview": ptr})
    open(os.path.join(a.out, "report.json"), "wb").write(dump(report))
    for nme in ("catalog.json", "catalog/catalog.json", "report.json", "media-receipts.json"):
        b = rd(os.path.join(a.out, nme))
        plan.append({"id": None, "kind": "catalog", "path": nme, "objectKey": f"pack/{PACK}/{nme}", "source": os.path.join(a.out, nme),
                     "contentType": "application/json", "bytes": len(b), "sha256": sha(b)})
    for e in plan:
        if not (e["objectKey"].startswith(f"{prefix}media/{AF}/{PACK}/") or e["objectKey"].startswith(f"pack/{PACK}/")):
            raise SystemExit(f"plan.json 里出现了不该上传的键 {e['objectKey']}")
    open(os.path.join(a.out, "plan.json"), "wb").write(dump(plan))
    print(json.dumps({"ok": True, "problemCount": 0, "catalog": report["catalog"], "semantic": report["semantic"], "uploadFiles": len(plan),
                      "mediaFiles": 3, "trackFiles": 1, "replaced": stat["replaced"], "untouched": stat["untouched"], "rhythm": report["rhythm"]["after"],
                      "track": {k: report["track"][k] for k in ("bytes", "sha256", "frames")}, "window": window,
                      "plans": {k: plans_sum[k] for k in ("version", "kept", "bytes", "sha256")}, "notes": notes,
                      "pointerPreview": {k: ptr[k] for k in ("pack", "catalog_sha256", "catalog_bytes")}}, ensure_ascii=False))


if __name__ == "__main__": main()
