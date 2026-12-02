#!/usr/bin/env python3
"""Air Flare（breaking-airflare）首页永续循环成片：pack r2-v34 → r2-v35（只改 breaking-airflare 1 个动作）。
依据：开哥本人 2026-11-29 19:13 看过高清循环样片 airflare-loop-sample-r1：「我觉得很棒，很不错，可以直接替换过去」。本批只到 dev（beta / stable 仍 r2-v32）。
做法照抄 tools/airflare-r2-v34/publish/build_r2_v34.py（基线 / 指针预览 / plans 核对 / 逐字段核对），只换版本、基线和「改了什么」。

r2-v35 = 线上 r2-v34（300 个动作；catalog sha 2d3a2b2a…，6,307,246 B；2026-11-29 17:21 起 dev 指向它，beta / stable 仍 r2-v32；plans flare-plans-r5）
  - 299 个动作逐字节不变；semantic catalog（catalog/catalog.json）逐字节沿用（562bdf67…）；voiceCommon、顶层 trainingSemantics、semanticCatalog 引用、
    latestOverrides（AF 仍 breaking-airflare-r9f）都不变。
  - breaking-airflare：
      成片 = 开哥批准的循环样片那次渲染（渲染机 runs\\2026-11-29_airflare-loop-sample；render-airflare-loop.mjs @8dc6163f，定稿身体 = r2-v34；
      循环轨道 tools/airflare-loop/breaking-airflare-r9f-loop.json a9226989…，r9f 轨道帧 246–493 两圈；0.5x：124 帧 4.13 s，封面视频帧 61 = 循环帧 122 = r9f f368）
      → files.video / cover / thumbnail 换 media/breaking-airflare/r2-v35/ 新键（同一个生产导出器从成片包 v5-toon 导出）；
      build 核成片包两个底色的 loop mp4 SHA = 开哥看过的 QA 文件（qa/airflare-loop-sample @8e152d75），即导出的是批准的那批母帧，不重渲；
      循环轨道 → 新对象 media/breaking-airflare/r2-v35/breaking-airflare.loop-track.json（仓库 blob 原字节），目录加 motionTrack.loop（放在 motionTrack 最后）；
      motionTrack 其余键（r9f 全长轨道收据、markers、segments、phaseCovers、onboardingFigure、phases、videoMapping）一个字节都不改；
      rhythm 的 frames / durationSeconds / coverFrame、source（branch / commit / renderScript / track / mediaSet / model / window）、revision、mediaRevision、
      packRevision、repairReason、trainingSemantics（batchId / evidence）换新；sourceRevision（r9f）、名称、状态标志不变。
plans：共享指针仍是 flare-plans-r5 与 flare-plan-voice-r4；AF 计划包 af-plans-r1 原字节沿用（不重传），AF 指针只把 pack / catalog 换到 r2-v35
（af-plans-r1 的 min_catalog_pack r2-v34 ≤ r2-v35，SDK 放行）。
不生成任何渠道指针。只写 pointer-preview.json（= 线上共享 dev 原文只换 5 个键）与 pointer-preview-af.json（同上，plans = 线上 AF dev 指针的 af-plans-r1 描述
= 将来的 pack/channels/af-plans/dev.json），给 SDK 本地预检用，不上传。

  # 草稿（沙箱，没有成片）：
  python3 tools/airflare-r2-v35/publish/build_r2_v35.py --out <dir> --source-commit <40 位> --draft
  # 定稿（渲染机）：
  python tools/airflare-r2-v35/publish/build_r2_v35.py --out F:/PoseHub-v3/app-pack/r2-v35 --source-commit <40 位> --render-root <样片渲染目录> --media-root F:/PoseHub-v3/app-pack/r2-v35
定稿把循环轨道（仓库 blob 原字节）写到 <media-root>/media/breaking-airflare/r2-v35/breaking-airflare.loop-track.json（已存在且相同不动，不同就停），
写 catalog.json、catalog/catalog.json、report.json、media-receipts.json、plan.json（上传清单：3 成片 + 1 循环轨道 + 最后 4 个目录文件 = 8）、
pointer-preview.json、pointer-preview-af.json，以及 af-plans/af-plans-r1/af-plans.json（只给本地 SDK 预检路由用，不在 plan.json 里）。
有问题列出并拒绝写目录（退出码 1）。最后一行打印 JSON。
--allow-rerender：只给备用卡（样片渲染目录不能用、按同一脚本重渲时）用：不要求成片包 SHA = 开哥看过的 QA 文件，其余核对照旧。
"""
import argparse, copy, hashlib, json, os, re, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "tools", "app-pack"))
from catalog_pointer import default_published_at, published_at, validate_catalog_pointer  # noqa: E402
sys.path.insert(0, HERE)
import gitbytes  # noqa: E402

PACK, PREV = "r2-v35", "r2-v34"
CAT_BASE = f"https://media.uuugk.win/pack/{PACK}/"
SRC = os.path.join(HERE, "base-r2-v34")
SRC_CATALOG_SHA = "2d3a2b2aabb3bf8b7258f276a6d17c25888a40dba52178ed91c917a3cd38608a"   # 线上 pack/r2-v34/catalog.json（6,307,246 B）
SRC_SEMANTIC_SHA = "562bdf67747c37f0f3c77ee3c7d8974e542b417838f7bab1d8d012e11add975a"  # 线上 pack/r2-v34/catalog/catalog.json（389,838 B）
SRC_DEV_SHA = "31448a11cea6a26c4b2e163b398a744435a82412289b02c1f2a5de722f724586"       # 线上 pack/channels/dev.json（2026-11-29 19:20 读：r2-v34 + plans r5）
SRC_AFDEV_SHA = "1b0e8d089c02ed67dd9dc412c7024fb5e00f034ede75e8c77632c09c82bcc87b"     # 线上 pack/channels/af-plans/dev.json（同时读：r2-v34 + af-plans-r1）
DEV_PTR = os.path.join(HERE, "live-before", "dev-pointer.json")
AFDEV_PTR = os.path.join(HERE, "live-before", "af-dev-pointer.json")
PLANS_SRC = os.path.join(HERE, "base-plans-r5", "flare-plans.json")
PLANS_SHA = "319e497a0a2c7202a8a456e0a1c48cf8b2b22b51c5efaa69a7365e33c8714a0e"
PV_MANIFEST = os.path.join(HERE, "base-plans-r5", "flare-plan-voice-r4.manifest.json")
PV_SHA = "4d237b258566e01bb66f5fd86c35bc2191a0898e27c20fc8e42398326d68529e"
PLANS_VERSION, PLANS_MIN_PACK = "flare-plans-r5", "r2-v31"
FIELDS = os.path.join(HERE, "airflare-r2v35-fields.json")
RENDER_SCRIPT = "tools/airflare-loop/render-airflare-loop.mjs"
RENDER_PAGE = "tools/airflare-loop/page/move-airflare-loop.html"
RENDER_COMMIT = "8dc6163f066e731e367713e5991b62a9ee1a8425"
PUBLISH_BRANCH = "codex/airflare-r2-v35-publish"
SKIN = "v5-toon"
N_ACTIONS = 300
AF = "breaking-airflare"
STEP = 2
LOOP_FRAMES = 248
VIDEO_FRAMES = LOOP_FRAMES // STEP                 # 124（循环无端点）
COVER_VIDEO = 61                                   # = 循环帧 122 = r9f f368
SRC_RANGE = [246, 493]
SRC_COUNT = 661
TRACK = {"path": f"media/{AF}/r2-v33/{AF}.track.json", "sha256": "5cdead11b0a3d8614b885350292c6cef121994399c758a322e6bdebd785c1351", "bytes": 686997,
         "repoPath": "tools/v5/breaking/release/breaking-airflare-r9f.json"}
LOOP = {"repoPath": "tools/airflare-loop/breaking-airflare-r9f-loop.json", "sha256": "a92269893eee861232a5e2a2f36248b990e05318c1c620e6cd0f532f6b4735b1", "bytes": 262571,
        "path": f"media/{AF}/{PACK}/{AF}.loop-track.json"}
KINDS = {"video": "rgb-alpha.mp4", "cover": "cover.alpha.webp", "thumbnail": "thumbnail.alpha.webp"}
CTYPE = {"video": "video/mp4", "cover": "image/webp", "thumbnail": "image/webp", "loop-track": "application/json"}
SPEC = {"video": (720, 1440, "h264", "yuv420p"), "cover": (640, 640), "thumbnail": (192, 192)}
AF_PLANS = {"version": "af-plans-r1", "objectKey": "pack/r2-v1/plans/af-plans-r1/af-plans.json", "url": "https://media.uuugk.win/pack/r2-v1/plans/af-plans-r1/af-plans.json",
            "repoPath": "tools/airflare-r2-v34/publish/af-plans-r1/af-plans.json", "bytes": 111351,
            "sha256": "650c5621c9764f7848498d1da85298b17d870801b05398d4bdaee3081928e4ae", "minCatalogPack": "r2-v34", "app": "af-plans", "minSdk": "1.0.2"}
AF_CHANGED = {"rhythm", "source", "revision", "trainingSemantics", "mediaRevision", "packRevision", "repairReason", "files", "motionTrack"}
RHYTHM_CHANGED = ("frames", "durationSeconds", "coverFrame")
FLAGS = ("reviewed", "releaseEligible", "state", "status", "availableForTraining", "availableForApp", "trainingDefinitionComplete", "reviewStatus",
         "assetStatus", "qa", "nameZh", "nameEn", "family", "sourceRevision")
TOP_CHANGED = ("pack", "id", "sourceCommit", "previousPack", "mediaDistribution", "sourceRuns", "actions")
MD_CHANGED = ("version", "note", "mediaBytes", "motionTrackFiles", "motionTrackBytes")
PTR_CHANGED = ("pack", "catalog", "catalog_sha256", "catalog_bytes", "published_at")
LOOP_KEYS = ["format", "path", "downloadUrl", "bytes", "sha256", "contentType", "fps", "frames", "durationSeconds", "laps", "revision", "seamless", "endpoint",
             "skeleton", "source", "frameMap", "closure", "seamQuality", "phases", "videoMapping", "generator", "approval"]
MODEL = ("coach-v3r3 (ce9b7f1f) @v5-toon toon-r5 (49e49946) + hair spiky hair-v3r5 (4ddb1edf) + fx.js + AF 裆部两层 r7 crotchfix.js (6236b03d) + crotchfix-v3.1 (0eabfa49)，无 wristfix"
         f"（{RENDER_PAGE} = r2-v34 AF 页 tools/airflare-r2-v34/page/move-airflare.html + 1 段 AF-LOOP fx-duration 块（?fxref=661：拖尾 / 撑地圈时长 = r2-v34 成片）；定稿身体同 r2-v34）")
REPAIR = ("空中托马斯 Air Flare（breaking-airflare）r2-v35：成片换成首页永续循环版 —— 开哥 2026-11-29 18:40「把起势去掉，用中间的几个循环…永不停止的循环」，19:13 看过高清样片"
          "「我觉得很棒，很不错，可以直接替换过去」。循环轨道 = r9f 轨道帧 246–493 两圈（圈1 后半 + 圈2 + 圈3 前半，去起势 / 收势），腾空段内绕竖直轴刚体闭合朝向 + 接缝 ±12 帧 slerp 融合，"
          "首尾无缝（tools/airflare-loop/make_loop.py）；成片 = 样片那次渲染（render-airflare-loop.mjs，定稿身体同 r2-v34，0.5x：124 帧 4.13 s，封面 = 循环帧 122 = r9f f368）。"
          "循环轨道作为新对象写进 motionTrack.loop；motionTrack 其余（r9f 全长轨道、13 个教学标记、5 阶段分段、阶段封面、首启图）不变，AF App 的阶段播放照旧；训练说明待补。只切 dev")
_PACK_ORDER = re.compile(r"^r(\d+)-v(\d+)$")


def sha(b): return hashlib.sha256(b).hexdigest()
def rd(p):
    with open(p, "rb") as f: return f.read()
def jl(p):
    b = rd(p)
    for enc in ("utf-8-sig", "gbk"):   # Windows 上 compose.py 按本机编码写 package.json（同 build_r2_v34）
        try: return json.loads(b.decode(enc))
        except UnicodeDecodeError: continue
    raise SystemExit(f"无法解码 {p}")
def dump(o): return (json.dumps(o, ensure_ascii=False, indent=1) + "\n").encode()
def blob(p, rev="HEAD"):
    try: return gitbytes.blob(p, rev)
    except gitbytes.BlobError as e: raise SystemExit(str(e))


def compare_packs(a, b):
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


def loop_track_bytes():
    b = blob(LOOP["repoPath"])
    if (sha(b), len(b)) != (LOOP["sha256"], LOOP["bytes"]): raise SystemExit(f"仓库循环轨道 {LOOP['repoPath']} 不是 a9226989 原字节（{len(b)} B {sha(b)[:12]}）")
    return b


def master_checks(a, F, problems):
    """样片渲染目录（render-airflare-loop.mjs 输出）：母帧清单 + 成片包 + 渲染页状态 + 逐帧裆部层 + 成片包 = 开哥看过的 QA 文件。返回 (manifest, package, info)。"""
    R = a.render_root
    mp = os.path.join(R, "masters", AF, "layer-manifest.json")
    pp = os.path.join(R, "packages", AF, "package.json")
    ip = os.path.join(R, "_airflare-work", "info.json")
    sp = os.path.join(R, "_airflare-work", "pose.json")
    for p_, lab in ((mp, f"masters/{AF}/layer-manifest.json"), (pp, f"packages/{AF}/package.json"), (ip, "_airflare-work/info.json"), (sp, "_airflare-work/pose.json")):
        if not os.path.isfile(p_): problems.append(f"渲染目录缺 {lab}（不是 render-airflare-loop.mjs 的完整输出？）"); return None, None, None
    m, pk, info, pose = jl(mp), jl(pp), jl(ip), jl(sp)
    if m.get("complete") is not True: problems.append(f"母帧不完整（complete={m.get('complete')}）")
    if [s.get("id") for s in m.get("skins", [])] != [SKIN]: problems.append(f"母帧皮肤 ≠ [{SKIN}]")
    if (m.get("profile") or {}).get("id") != "v5": problems.append("母帧 profile ≠ v5")
    rec = m.get("recipe") or {}
    if rec.get("path") != LOOP["repoPath"] or rec.get("sha256") != LOOP["sha256"]: problems.append(f"母帧 recipe {rec.get('path')} / {str(rec.get('sha256'))[:12]} 不是循环轨道 a9226989")
    if m.get("size") != 1080 or m.get("fps") != 30: problems.append(f"母帧 size/fps {m.get('size')}/{m.get('fps')} ≠ 1080/30（样片用了 --size？）")
    if m.get("loopFrames") != VIDEO_FRAMES: problems.append(f"母帧 loopFrames {m.get('loopFrames')} ≠ {VIDEO_FRAMES}")
    v5 = m.get("v5") or {}
    an = v5.get("anim") or {}
    src = an.get("src") or {}
    if (an.get("fps"), an.get("count"), an.get("step"), an.get("videoFrames")) != (120, LOOP_FRAMES, STEP, VIDEO_FRAMES) or \
            (src.get("path"), src.get("sha256"), src.get("range")) != (TRACK["repoPath"], TRACK["sha256"], SRC_RANGE):
        problems.append(f"母帧 v5.anim {an}")
    cv = v5.get("cover") or {}
    if (cv.get("videoFrame"), cv.get("trackFrame")) != (COVER_VIDEO, COVER_VIDEO * STEP): problems.append(f"母帧 v5.cover {cv.get('videoFrame')}/{cv.get('trackFrame')} ≠ {COVER_VIDEO}/{COVER_VIDEO * STEP}")
    if not str(v5.get("look", "")).startswith("AF approved body = r2-v34"): problems.append(f"母帧 v5.look 不是循环样片脚本写的（{str(v5.get('look'))[:60]}）")
    w = v5.get("window") or {}
    if not all(isinstance(w.get(k), (int, float)) for k in ("x", "y", "w")): problems.append(f"母帧 v5.window {w}")
    if pk.get("loopFrames", pk.get("framesUsed")) != m.get("loopFrames") or pk.get("framesUsed") != VIDEO_FRAMES: problems.append("成片包帧数 ≠ 母帧帧数 / 124")
    if (pk.get("keyframes") or {}).get("peak") != COVER_VIDEO: problems.append(f"成片包 keyframes.peak {(pk.get('keyframes') or {}).get('peak')} ≠ 封面帧 {COVER_VIDEO}")
    if (pk.get("flags") or {}).get("sampledOnly"): problems.append("成片包 sampledOnly")
    if (pk.get("masters") or {}).get("sha256") != sha_file(mp)[0]: problems.append("成片包记的母帧清单 SHA ≠ 现在的 layer-manifest.json（母帧被重渲 / 改过？）")
    if (pk.get("recipe") or {}).get("sha256") != LOOP["sha256"]: problems.append("成片包 recipe 不是循环轨道")
    if not os.path.isdir(os.path.join(R, "packages", AF, SKIN)): problems.append(f"缺成片包皮肤目录 packages/{AF}/{SKIN}/（导出器输入）")
    # 渲染页状态（脚本开渲前已逐个核定稿身体 SHA；这里核页面实际加载的文件与裆部两层）
    cf = info.get("crotchfix") or {}
    if not (cf.get("pants") and cf.get("r7") and cf.get("v31") and cf.get("v31version") == "v3.1" and not cf.get("err")): problems.append(f"渲染页裆部两层没生效 {cf}")
    if (info.get("count"), info.get("fps"), info.get("hair"), info.get("shadow")) != (LOOP_FRAMES, 120, "spiky", True) or info.get("wrist") != [] or (info.get("afloop") or {}).get("fxref") != SRC_COUNT:
        problems.append(f"渲染页状态 count/fps/hair/shadow/wrist/fxref 不对 {[info.get(k) for k in ('count', 'fps', 'hair', 'shadow', 'wrist', 'afloop')]}")
    want_loaded = {"/tools/airflare-r2-v34/page/model/coach-v3r3.glb", "/tools/airflare-loop/page/toon-r5.js", "/tools/airflare-loop/page/crotchfix.js",
                   "/tools/airflare-loop/page/crotchfix-v31.js", "/tools/airflare-loop/page/model/hair-v3r5.glb", "/tools/v5/runtime/fx.js"}
    got = set(info.get("loaded") or [])
    glbs = {u for u in got if u.endswith(".glb")}
    if not want_loaded <= got or glbs - {"/tools/airflare-r2-v34/page/model/coach-v3r3.glb", "/tools/airflare-loop/page/model/hair-v3r5.glb"}: problems.append(f"渲染页加载的身体文件不对 {sorted(got)}")
    fr = pose.get("frames") or []
    if [x.get("frame") for x in fr] != list(range(VIDEO_FRAMES + 1)) or any(x.get("anim") != (x["frame"] * STEP) % LOOP_FRAMES for x in fr):
        problems.append("pose.json 帧号 / 轨道帧映射不是 k → 2k mod 248（0…124）")
    live = [x for x in fr if x.get("frame", 999) < VIDEO_FRAMES]
    errs = [x.get("frame") for x in live if ((x.get("crotchfix") or {}).get("r7") or {}).get("err") or ((x.get("crotchfix") or {}).get("v31") or {}).get("err")]
    applied = {"frames": len(live), "r7Frames": sum(1 for x in live if (((x.get("crotchfix") or {}).get("r7") or {}).get("s") or 0) > 0),
               "v31Frames": sum(1 for x in live if (((x.get("crotchfix") or {}).get("v31") or {}).get("s") or 0) > 0)}
    if errs: problems.append(f"裆部层逐帧报错 {errs[:5]}")
    if not (applied["frames"] == VIDEO_FRAMES and applied["r7Frames"] > 0 and applied["v31Frames"] > 0): problems.append(f"裆部两层没有逐帧生效记录 {applied}")
    # 成片包 = 开哥看过的 QA 文件
    sk = (pk.get("skins") or {}).get(SKIN) or {}
    vids = {t: (v.get("video") or {}) for t, v in (sk.get("themes") or {}).items()}
    match = {t: (vids.get(t, {}).get("bytes"), vids.get(t, {}).get("sha256")) == (q["bytes"], q["sha256"]) for t, q in F["approvedSample"]["qaVideos"].items()}
    for t, v in vids.items():
        fp = os.path.join(R, v.get("path", ""))
        if not os.path.isfile(fp) or sha_file(fp) != (v.get("sha256"), v.get("bytes")): problems.append(f"成片包 {t} 底色视频文件与 package.json 不符 {v.get('path')}")
    info_out = {"applied": applied, "approvedSampleMatch": all(match.values()) and set(vids) == set(match), "themeVideos": {t: str(v.get("sha256"))[:12] for t, v in vids.items()}}
    if not info_out["approvedSampleMatch"] and not a.allow_rerender:
        problems.append(f"成片包两个底色视频 SHA ≠ 开哥看过的 QA 样片（qa/airflare-loop-sample @8e152d75）{info_out['themeVideos']}：不是批准的那次渲染（重渲要走备用卡 + --allow-rerender）")
    return m, pk, info_out


def loop_receipt(base, LJ, F):
    L = LJ["loop"]; seam = L["seam"]; h = seam["blendHalfWindow"]; n = LJ["count"]
    return {
        "format": "pose-studio-anim@v3", "path": LOOP["path"], "downloadUrl": base + LOOP["path"], "bytes": LOOP["bytes"], "sha256": LOOP["sha256"],
        "contentType": "application/json", "fps": LJ["fps"], "frames": n, "durationSeconds": round(n / LJ["fps"], 4), "laps": 2, "revision": F["loopTrack"]["revision"],
        "seamless": True, "endpoint": f"无端点：第 {n} 帧 ≡ 第 0 帧（播 0…{n - 1} 后直接接 0）",
        "skeleton": "= motionTrack.skeleton（同一 V5 20 关节、同一读法；frames[].q 局部四元数、frames[].p 骨盆位置、frames[].lock 锁地标记；cams.v0 = 成片相机）",
        "source": {"revision": "r9f", "path": TRACK["path"], "repoPath": TRACK["repoPath"], "sha256": TRACK["sha256"], "range": SRC_RANGE,
                   "laps": "圈1 后半（腾空展开后段起）+ 圈2 + 圈3 前半；去掉起步 start1 / start2、圈1 入圈段与收势"},
        "frameMap": {"rule": f"循环帧 i ↔ r9f 帧 {SRC_RANGE[0]}+i（i = 0…{n - 1}）",
                     "exactOutside": f"融合窗口（循环帧 {n - h}…{n - 1} 与 0…{h - 1}）外，骨盆以外关节局部旋转 = r9f；骨盆朝向 / 根水平位置在腾空段有闭合修正",
                     "blendLoopFrames": [[n - h, n - 1], [0, h - 1]],
                     "flightLoopFrames": [[r["fromLoopFrame"], r["toLoopFrame"]] for r in seam["rigid"]["flightRuns"]]},
        "closure": {"method": seam["method"], "alphaDeg": seam["rigid"]["alphaDeg"], "pivotXZ": seam["rigid"]["pivotXZ"], "blendHalfWindow": h,
                    "blendWeight": seam["blendWeight"], "untouched": L["untouched"], "plantedHandDrift": "任一手撑地时修正冻结 → 撑地手不滑（漂移 = r9f 原值）"},
        "seamQuality": L["seamQuality"]["loop"],
        "phases": LJ["phases"],
        "videoMapping": {"videoFps": 30, "trackFramesPerVideoFrame": STEP, "videoFrames": VIDEO_FRAMES, "coverVideoFrame": COVER_VIDEO, "coverLoopFrame": COVER_VIDEO * STEP,
                         "note": f"r2-v35 起 files.video = 本循环轨道 0.5x 成片：视频帧 k = 循环帧 2k（= r9f 帧 {SRC_RANGE[0]}+2k），{VIDEO_FRAMES} 帧首尾无缝；"
                                 "motionTrack.videoMapping 仍描述 r9f 全长 0.5x（r2-v33 / r2-v34 成片），按阶段播放请读 r9f 全长轨道"},
        "generator": {"script": "tools/airflare-loop/make_loop.py", "repoPath": LOOP["repoPath"], "branch": F["approvedSample"]["branch"], "commit": RENDER_COMMIT, "version": L["version"]},
        "approval": "开哥 2026-11-29 19:13 看过高清循环样片：「我觉得很棒，很不错，可以直接替换过去」（AF 首页 3D 永续循环用）"}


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
    if h == o.get("sha256"): problems.append(f"{rel}: 与 {PREV} 成片字节完全相同（没换成循环成片？）")
    if set(f) != set(o): problems.append(f"{AF}.{kind}: 字段集合与 {PREV} 不同 {sorted(set(f) ^ set(o))}")
    ent = {"id": AF, "kind": kind, "path": rel, "objectKey": None, "source": fp, "contentType": CTYPE[kind], "bytes": n, "sha256": h, "inCatalog": True}
    return f, ent


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--out", required=True); ap.add_argument("--source-commit", required=True)
    ap.add_argument("--render-root"); ap.add_argument("--media-root")
    ap.add_argument("--published-at", type=published_at, default=default_published_at())
    ap.add_argument("--allow-rerender", action="store_true", help="备用卡专用：成片包不要求 = 开哥看过的 QA 样片 SHA")
    ap.add_argument("--draft", "--dry-run", dest="draft", action="store_true")
    a = ap.parse_args()
    if not a.draft and not (a.render_root and a.media_root): raise SystemExit("定稿需要 --render-root --media-root")
    if len(a.source_commit) != 40: raise SystemExit("--source-commit 要 40 位完整提交号")
    os.chdir(ROOT)
    raw, sraw, devraw, afraw = blob(os.path.join(SRC, "catalog.json")), blob(os.path.join(SRC, "catalog", "catalog.json")), blob(DEV_PTR), blob(AFDEV_PTR)
    if sha(raw) != SRC_CATALOG_SHA: raise SystemExit(f"{PREV} catalog.json SHA 不符（base-r2-v34 不是线上 r2-v34）")
    if sha(sraw) != SRC_SEMANTIC_SHA: raise SystemExit(f"{PREV} catalog/catalog.json SHA 不符")
    if sha(devraw) != SRC_DEV_SHA: raise SystemExit("live-before/dev-pointer.json SHA 不符")
    if sha(afraw) != SRC_AFDEV_SHA: raise SystemExit("live-before/af-dev-pointer.json SHA 不符")
    F = json.loads(blob(FIELDS))
    tb = blob(TRACK["repoPath"])
    if sha(tb) != TRACK["sha256"] or len(tb) != TRACK["bytes"]: raise SystemExit("仓库 r9f 轨道不是原字节")
    lb = loop_track_bytes(); LJ = json.loads(lb)
    cat, dev0, af0 = json.loads(raw), json.loads(devraw), json.loads(afraw)
    before = copy.deepcopy(cat)
    md = cat["mediaDistribution"]; base, prefix = md["baseUrl"], md["objectKeyPrefix"]
    problems, notes, receipts, plan = [], [], [], []
    ids = [x["id"] for x in cat["actions"]]
    if len(ids) != N_ACTIONS or len(set(ids)) != N_ACTIONS: problems.append(f"{PREV} 动作数 {len(ids)} ≠ {N_ACTIONS}")
    if F["id"] != AF or F["pack"] != PACK: problems.append("airflare-r2v35-fields.json id / pack 不对")
    lt = F["loopTrack"]
    if (lt["repoPath"], lt["sha256"], lt["bytes"], lt["objectPath"], lt["frames"], lt["sourceRange"]) != (LOOP["repoPath"], LOOP["sha256"], LOOP["bytes"], LOOP["path"], LOOP_FRAMES, SRC_RANGE):
        problems.append("字段文件 loopTrack 与脚本常量不一致")
    L = LJ.get("loop") or {}
    if (LJ.get("id"), LJ.get("fps"), LJ.get("count"), len(LJ.get("frames") or []), L.get("srcSha256"), L.get("srcRange"), L.get("period"), L.get("srcCount")) != \
            (AF, 120, LOOP_FRAMES, LOOP_FRAMES, TRACK["sha256"], SRC_RANGE, LOOP_FRAMES, SRC_COUNT):
        problems.append("循环轨道元数据 id / fps / count / loop.srcSha256 / srcRange / period 不对")
    if (LJ.get("cams") or {}).get("v0") != (json.loads(tb).get("cams") or {}).get("v0"): problems.append("循环轨道相机 cams.v0 ≠ r9f（成片取景会变）")
    pos = ids.index(AF)
    old = before["actions"][pos]
    omt = old["motionTrack"]
    if (omt["path"], omt["sha256"], omt["bytes"], omt["revision"]) != (TRACK["path"], TRACK["sha256"], TRACK["bytes"], "r9f"):
        problems.append(f"{PREV} 里 {AF} 的 motionTrack 不是 r2-v33 的 r9f 轨道对象（{omt.get('path')} {str(omt.get('sha256'))[:12]}）")
    if "loop" in omt: problems.append(f"{PREV} 里 {AF} 的 motionTrack 已有 loop 键")
    if old.get("sourceRevision") != f"{AF}-r9f" or old.get("mediaRevision") != PREV: problems.append(f"{PREV} 里 {AF} 的 sourceRevision / mediaRevision 不是 r9f / {PREV}")
    if old.get("trainingDefinitionComplete") is not False or old.get("availableForTraining") is not False or old.get("availableForApp") is not True:
        problems.append(f"{PREV} 里 {AF} 的状态标志不是「训练说明待补、App 可见」")
    if list(omt.get("phaseCovers") or {}) != ["122", "178", "348", "368", "426"] or (omt.get("onboardingFigure") or {}).get("trackFrame") != 368:
        problems.append(f"{PREV} 里 {AF} 的 phaseCovers / onboardingFigure 不是 r2-v34 那 5 + 1 张")
    for x in F["body"]["files"]:
        b = rd(os.path.join(ROOT, x["file"]))
        if x["file"].endswith(".js"): b = b.replace(b"\r\n", b"\n")
        if (sha(b), len(b)) != (x["sha256"], x["bytes"]): problems.append(f"仓库定稿身体文件 {x['file']} 不是原字节（{len(b)} B {sha(b)[:12]}）")
    if F["body"]["files"] != json.loads(blob("tools/airflare-r2-v34/publish/airflare-r2v34-fields.json"))["body"]["files"]: problems.append("字段文件 body ≠ r2-v34 定稿身体")
    if not F["approvedSample"]["commit"] == RENDER_COMMIT: problems.append("字段文件 approvedSample.commit ≠ 8dc6163f")
    anc = subprocess.run(["git", "merge-base", "--is-ancestor", RENDER_COMMIT, "HEAD"], cwd=ROOT)
    if anc.returncode != 0: problems.append(f"HEAD 不含样片渲染提交 {RENDER_COMMIT[:8]}")
    rdiff = subprocess.run(["git", "diff", "--quiet", RENDER_COMMIT, "HEAD", "--", "tools/airflare-loop", "tools/airflare-r2-v34/page", "tools/v5", "drill-anim/lib", "tools/action-package-v3"], cwd=ROOT)
    if rdiff.returncode != 0: problems.append(f"渲染相关文件（tools/airflare-loop、AF 页、runtime、合成 / 打包）在 {RENDER_COMMIT[:8]} 之后被改过")

    frames, dur, cover_frame, window, mediaset, minfo = VIDEO_FRAMES, round(VIDEO_FRAMES / 30, 4), COVER_VIDEO, None, "pending-render", None
    if a.render_root:
        m, pk, minfo = master_checks(a, F, problems)
        if m is not None:
            frames, cover_frame, window = pk["loopFrames"], pk["keyframes"]["peak"], (m.get("v5") or {}).get("window")
            dur = round(frames / 30, 4); mediaset = os.path.basename(os.path.normpath(a.render_root))
            if not minfo["approvedSampleMatch"]: notes.append("--allow-rerender：成片包不是开哥看过的 QA 样片字节（备用卡重渲）")
    else:
        notes.append(f"草稿：无渲染，rhythm 按循环轨道推算（{VIDEO_FRAMES} 帧、封面 {COVER_VIDEO}）")

    act = copy.deepcopy(old)
    act["rhythm"].update({"frames": frames, "durationSeconds": dur, "coverFrame": cover_frame})
    act["source"] = {**old["source"], "branch": PUBLISH_BRANCH, "commit": a.source_commit, "renderScript": RENDER_SCRIPT,
                     "track": {"path": LOOP["repoPath"], "sha256": LOOP["sha256"], "commit": RENDER_COMMIT},
                     "mediaSet": mediaset, "model": MODEL, "window": window}
    if list(act["source"]) != list(old["source"]): problems.append(f"{AF}.source 键变了 {list(act['source'])}")
    act["revision"] = f"{AF}-{PACK}"; act["mediaRevision"] = PACK; act["packRevision"] = PACK; act["repairReason"] = REPAIR
    ts = act["trainingSemantics"]; ts["batchId"] = "airflare-r2-v35"
    ts["evidence"] = [{"path": "tools/airflare-r2-v35/publish/airflare-r2v35-fields.json", "sha256": sha(blob(FIELDS))}, {"path": TRACK["repoPath"], "sha256": TRACK["sha256"]},
                      {"path": LOOP["repoPath"], "sha256": LOOP["sha256"]}]
    for kind in KINDS:
        f, ent = media_file(kind, a, base, old["files"][kind], problems)
        act["files"][kind] = f
        if ent:
            ent["objectKey"] = prefix + ent["path"]; plan.append(ent); receipts.append({k: ent[k] for k in ent if k != "source"})
    mt = copy.deepcopy(omt); mt["loop"] = loop_receipt(base, LJ, F)
    act["motionTrack"] = mt
    cat["actions"][pos] = act

    # ---- 逐个核对：299 个逐字节不变；breaking-airflare 只改允许的字段
    stat = {"untouched": 0, "replaced": 0}
    for x, y in zip(cat["actions"], before["actions"]):
        if x["id"] != y["id"]: problems.append(f"动作顺序变了 {x['id']} ≠ {y['id']}"); continue
        if x["id"] != AF:
            if dump(x) != dump(y): problems.append(f"{y['id']}: {PREV} 旧动作被改动")
            else: stat["untouched"] += 1
            continue
        stat["replaced"] += 1
        if list(x) != list(y): problems.append(f"{AF}: 字段集合 / 顺序变了")
        for k in set(x) | set(y):
            if k not in AF_CHANGED and x.get(k) != y.get(k): problems.append(f"{AF}: 不允许改的字段 {k} 被改动")
        for k in FLAGS:
            if x.get(k) != y.get(k): problems.append(f"{AF}: 状态 / 名称字段 {k} 被改动")
        for k in set(x["rhythm"]) | set(y["rhythm"]):
            if k not in RHYTHM_CHANGED and x["rhythm"].get(k) != y["rhythm"].get(k): problems.append(f"{AF}: rhythm.{k} 被改动")
        mx, my = x["motionTrack"], y["motionTrack"]
        if list(mx) != list(my) + ["loop"]: problems.append(f"{AF}: motionTrack 键 / 顺序不是 {PREV} + loop（最后）")
        for k in my:
            if dump(mx.get(k)) != dump(my.get(k)): problems.append(f"{AF}: motionTrack.{k} 被改动（本批只加 loop）")
        lp = mx["loop"]
        if list(lp) != LOOP_KEYS: problems.append(f"{AF}: motionTrack.loop 键 {list(lp)}")
        if (lp["path"], lp["bytes"], lp["sha256"], lp["frames"], lp["fps"], lp["downloadUrl"], lp["source"]["range"]) != \
                (LOOP["path"], LOOP["bytes"], LOOP["sha256"], LOOP_FRAMES, 120, base + LOOP["path"], SRC_RANGE):
            problems.append(f"{AF}: motionTrack.loop 收据不对")
        for k in KINDS:
            if not x["files"][k]["path"].startswith(f"media/{AF}/{PACK}/"): problems.append(f"{AF}.{k} 不是 {PACK} 新键")
        ts_x = {k: v for k, v in x["trainingSemantics"].items() if k not in ("batchId", "evidence")}
        ts_y = {k: v for k, v in y["trainingSemantics"].items() if k not in ("batchId", "evidence")}
        if ts_x != ts_y: problems.append(f"{AF}: trainingSemantics 除 batchId / evidence 外被改动")
        if "voice" in x or "voiceGuide" in x: problems.append(f"{AF}: 不应有语音")
    # 路径唯一、上传对象全是 r2-v35 新键、不与已有对象重名
    seen = set()
    extra_files = list(act["motionTrack"]["phaseCovers"].values()) + [act["motionTrack"]["onboardingFigure"], act["motionTrack"]["loop"]]
    for x in cat["actions"]:
        for f in list(x["files"].values()) + ((x.get("voice") or {}).get("files") or []):
            if f["path"] in seen: problems.append(f"重复路径 {f['path']}")
            seen.add(f["path"])
            if f["downloadUrl"] != base + f["path"]: problems.append(f"downloadUrl 不符 {f['path']}")
    for f in extra_files:
        if f["path"] in seen: problems.append(f"重复路径 {f['path']}")
        seen.add(f["path"])
        if f["downloadUrl"] != base + f["path"]: problems.append(f"downloadUrl 不符 {f['path']}")
    old_paths = {f["path"] for x in before["actions"] for f in list(x["files"].values()) + (x.get("voice") or {}).get("files", [])}
    old_paths |= {f["path"] for f in before["voiceCommon"]["files"]} | {x["motionTrack"]["path"] for x in before["actions"] if x.get("motionTrack")}
    old_paths |= {f["path"] for f in list(omt["phaseCovers"].values()) + [omt["onboardingFigure"]]}
    if a.media_root:
        dst = os.path.join(a.media_root, LOOP["path"])
        plan.append({"id": AF, "kind": "loop-track", "path": LOOP["path"], "objectKey": prefix + LOOP["path"], "source": dst, "contentType": CTYPE["loop-track"],
                     "bytes": LOOP["bytes"], "sha256": LOOP["sha256"], "inCatalog": True})
        receipts.append({k: plan[-1][k] for k in plan[-1] if k != "source"})
    for e in plan:
        if e["path"] in old_paths: problems.append(f"上传对象与 {PREV} 已有对象重名 {e['path']}（只追加，不覆盖）")
        if not e["path"].startswith(f"media/{AF}/{PACK}/"): problems.append(f"{e['path']} 不是 {AF} 的 {PACK} 新键")
    if a.media_root:
        if len([e for e in plan if e["kind"] in KINDS]) != 3: problems.append(f"成片 {len([e for e in plan if e['kind'] in KINDS])} ≠ 3")
        allowed = {f"media/{AF}/{PACK}/{AF}.{s}" for s in KINDS.values()} | {LOOP["path"]}
        extra = sorted(os.path.relpath(os.path.join(dp, fn), a.media_root).replace(os.sep, "/") for dp, _, fs in os.walk(os.path.join(a.media_root, "media")) for fn in fs)
        bad = [e for e in extra if e not in allowed]
        if bad: problems.append(f"导出目录 media/ 下应只有 {AF} 的 3 个成片（+ build 写的循环轨道），多出 {bad[:8]}")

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
                elif d not in ai_ids: problems.append(f"plans {p['id']} 的 {k} {d} 在 {PACK} 里不是训练说明完整")
    # ---- AF 计划包 af-plans-r1：原字节沿用（不重传）；线上 AF dev 指针的描述 = 它；min_catalog_pack r2-v34 ≤ r2-v35；drill 都在 r2-v35 AI catalog
    afb = blob(AF_PLANS["repoPath"])
    if (sha(afb), len(afb)) != (AF_PLANS["sha256"], AF_PLANS["bytes"]): raise SystemExit("tools/airflare-r2-v34/publish/af-plans-r1/af-plans.json 不是线上 af-plans-r1 原字节")
    afj = json.loads(afb)
    af_desc = {"version": AF_PLANS["version"], "url": AF_PLANS["url"], "bytes": len(afb), "sha256": sha(afb), "min_sdk": AF_PLANS["minSdk"]}
    if af0.get("plans") != af_desc: problems.append(f"线上 AF dev 指针 plans {af0.get('plans')} ≠ af-plans-r1 描述")
    if list(af0) != list(dev0) or {k: v for k, v in af0.items() if k != "plans"} != {k: v for k, v in dev0.items() if k != "plans"}:
        problems.append("线上 AF dev 指针除 plans 外与共享 dev 指针不同（r2-v34 切换后有人动过？）")
    if (afj.get("schema"), afj.get("app"), afj.get("version"), afj.get("min_catalog_pack")) != (1, AF_PLANS["app"], AF_PLANS["version"], AF_PLANS["minCatalogPack"]):
        problems.append("af-plans schema / app / version / min_catalog_pack 不对")
    af_order = compare_packs(PACK, afj.get("min_catalog_pack", ""))
    if af_order is None or af_order < 0: problems.append(f"{PACK} 不满足 af-plans-r1 的 min_catalog_pack {afj.get('min_catalog_pack')}（SDK 会拦）")
    if afj.get("voice_manifest") != {"url": "https://media.uuugk.win/pack/r2-v1/plan-voice/flare-plan-voice-r4/manifest.json", "bytes": len(pvb), "sha256": PV_SHA}:
        problems.append("af-plans voice_manifest 不是 flare-plan-voice-r4")
    af_refs = set()
    for p in afj["plans"]:
        for it in p.get("items", []) + p.get("strengtheningItems", []):
            for k in ("drill", "trainingDrill", "secondaryStretchDrill"):
                if it.get(k) is not None: af_refs.add(it[k])
    af_bad = sorted(d for d in af_refs if d not in ai_ids)
    if af_bad: problems.append(f"af-plans 引用的 drill 不在 {PACK} AI catalog：{af_bad[:10]}")
    warm = [f"{p['id']}:{p.get('tier')}" for p in afj["plans"] if p["kind"] == "warmup"]
    af_sum = {"version": AF_PLANS["version"], "app": AF_PLANS["app"], "objectKey": AF_PLANS["objectKey"], "url": AF_PLANS["url"], "bytes": len(afb), "sha256": sha(afb),
              "minCatalogPack": afj.get("min_catalog_pack"), "compare": {f"{PACK} vs {afj.get('min_catalog_pack')}": af_order}, "minSdk": AF_PLANS["minSdk"],
              "plans": len(afj["plans"]), "drills": len(af_refs), "warmupTiers": warm, "kept": True, "uploaded": False, "pointer": "pack/channels/af-plans/dev.json"}
    plans_sum = {"version": PLANS_VERSION, "kept": True, "bytes": len(pb), "sha256": PLANS_SHA, "minCatalogPack": pj.get("min_catalog_pack"),
                 "compare": {"rule": "SDK comparePoseHubPacks r(\\d+)-v(\\d+) 数字比较", f"{PACK} vs {pj.get('min_catalog_pack')}": order},
                 "voiceManifest": {"version": "flare-plan-voice-r4", "bytes": len(pvb), "sha256": PV_SHA},
                 "url": dp.get("url"), "objectKey": "pack/r2-v1/plans/flare-plans-r5/flare-plans.json", "uploaded": False}

    # ---- 顶层
    md.update({"mediaBytes": sum(f["bytes"] or 0 for x in cat["actions"] for f in x["files"].values()), "version": f"posehub-app-pack-{PACK}",
               "motionTrackFiles": 2, "motionTrackBytes": TRACK["bytes"] + LOOP["bytes"],
               "note": f"{PACK}：{PREV} 为基线（其余 299 个动作、语音、共用词、semantic catalog、AF r9f 轨道 / 标记 / 分段 / 阶段封面 / 首启图不变）+ 空中托马斯 Air Flare {AF} "
                       f"成片换首页永续循环版（r9f 轨道帧 246–493 两圈循环，定稿身体同 r2-v34，media/{AF}/{PACK}/，124 帧 0.5x 首尾无缝）+ 循环轨道新对象 "
                       f"media/{AF}/{PACK}/{AF}.loop-track.json（motionTrack.loop；motionTrackFiles 2 = r9f 全长 + 循环）；训练说明待补、无语音；共享计划仍 {PLANS_VERSION}；"
                       f"AF 计划包仍 {AF_PLANS['version']}（AF 自己的指针 pack/channels/af-plans/）"})
    if md["mediaFiles"] != sum(len(x["files"]) for x in cat["actions"]) or before["mediaDistribution"].get("motionTrackFiles") != 1 or before["mediaDistribution"].get("motionTrackBytes") != TRACK["bytes"]:
        problems.append("mediaFiles / motionTrackFiles / motionTrackBytes 基线计数不对")
    cat["sourceRuns"] = cat["sourceRuns"] + [{"batch": mediaset, "commit": RENDER_COMMIT, "selectedActions": 1,
                                              "replaces": f"{PREV} media of {AF} (endless-loop render of r9f track frames 246-493, approved by 开哥 2026-11-29 19:13; "
                                                          "r9f track / markers / segments / phase covers kept) + loop track object (motionTrack.loop)"}]
    cat["pack"], cat["id"], cat["sourceCommit"], cat["previousPack"] = PACK, f"app-pack-{PACK}", a.source_commit, PREV
    sem_bytes = sraw
    for k in set(cat) | set(before):
        if k not in TOP_CHANGED and cat.get(k) != before.get(k): problems.append(f"顶层字段 {k} 被改动")
    for k in set(md) | set(before["mediaDistribution"]):
        if k not in MD_CHANGED and md.get(k) != before["mediaDistribution"].get(k): problems.append(f"mediaDistribution.{k} 被改动")

    report = {"pack": PACK, "from": PREV, "fromCatalogSha256": SRC_CATALOG_SHA, "renderBranch": F["approvedSample"]["branch"], "renderCommit": RENDER_COMMIT,
              "renderScript": RENDER_SCRIPT, "publishBranch": PUBLISH_BRANCH, "skin": SKIN, "mediaPrefix": prefix, "catalogPrefix": f"pack/{PACK}/",
              "sourceCommit": a.source_commit, "actions": len(cat["actions"]), "replaced": [AF], "newActions": [], "untouched": stat["untouched"],
              "body": F["body"], "approvedSample": F["approvedSample"], "render": minfo,
              "track": {**TRACK, "kept": True, "uploaded": False}, "loopTrack": {**LOOP, "objectKey": prefix + LOOP["path"], "uploaded": "in plan.json"},
              "rhythm": {"before": {k: old["rhythm"].get(k) for k in RHYTHM_CHANGED}, "after": {k: act["rhythm"].get(k) for k in RHYTHM_CHANGED}},
              "cover": F["video"]["coverChoice"], "window": window, "minSdk": dev0.get("min_sdk"), "plans": plans_sum, "afPlans": af_sum, "notes": notes, "problems": problems,
              "channelsGenerated": [], "pointersUntouched": True, "semanticUnchanged": True, "voiceFilesAdded": 0}
    os.makedirs(os.path.join(a.out, "catalog"), exist_ok=True)
    if a.draft:
        cb = dump(cat); open(os.path.join(a.out, "catalog.draft.json"), "wb").write(cb)
        open(os.path.join(a.out, "catalog", "catalog.json"), "wb").write(sem_bytes)
        report.update({"draft": True, "problemCount": len(problems), "catalogDraft": {"bytes": len(cb), "sha256": sha(cb)}})
        open(os.path.join(a.out, "report.json"), "wb").write(dump(report))
        print(json.dumps({"ok": not problems, "draft": True, "actions": len(cat["actions"]), "replaced": stat["replaced"], "untouched": stat["untouched"],
                          "catalogDraftBytes": len(cb), "rhythm": report["rhythm"]["after"], "plans": {k: plans_sum[k] for k in ("version", "kept", "sha256")},
                          "afPlans": {k: af_sum[k] for k in ("version", "bytes", "sha256", "plans", "minCatalogPack", "kept")},
                          "problems": problems[:30], "problemCount": len(problems)}, ensure_ascii=False))
        sys.exit(1 if problems else 0)
    report["problemCount"] = len(problems)
    if problems:
        open(os.path.join(a.out, "report.json"), "wb").write(dump(report))
        print("\n".join(problems[:100])); print(json.dumps({"ok": False, "error": f"{len(problems)} 个问题，未写目录", "problemCount": len(problems)}, ensure_ascii=False)); sys.exit(1)
    cb = dump(cat)
    ptr = dict(dev0)
    ptr.update({"pack": PACK, "catalog": CAT_BASE + "catalog.json", "catalog_sha256": sha(cb), "catalog_bytes": len(cb), "published_at": a.published_at})
    validate_catalog_pointer(ptr)
    if {k: v for k, v in ptr.items() if k not in PTR_CHANGED} != {k: v for k, v in dev0.items() if k not in PTR_CHANGED}: raise SystemExit("预览指针其他键（含 plans）被改动")
    for d_ in ("channels", "plans"):
        if os.path.isdir(os.path.join(a.out, d_)): raise SystemExit(f"{a.out}/{d_} 目录存在（本发布不生成指针、不发 plans），停下")
    # 循环轨道：仓库 blob 原字节写到导出目录（只追加；已存在且相同不动，不同停）
    dst = os.path.join(a.media_root, LOOP["path"])
    if os.path.exists(dst):
        if rd(dst) != lb: raise SystemExit(f"{dst} 已存在且与仓库循环轨道不同，停下（不覆盖）")
    else:
        os.makedirs(os.path.dirname(dst), exist_ok=True); open(dst + ".tmp", "wb").write(lb); os.replace(dst + ".tmp", dst)
        if sha_file(dst) != (LOOP["sha256"], LOOP["bytes"]): raise SystemExit(f"{dst} 写入后 SHA 不对，停下")
    open(os.path.join(a.out, "catalog.json"), "wb").write(cb); open(os.path.join(a.out, "catalog", "catalog.json"), "wb").write(sem_bytes)
    open(os.path.join(a.out, "pointer-preview.json"), "wb").write((json.dumps(ptr, ensure_ascii=False, indent=2) + "\n").encode())
    ptr_af = dict(ptr); ptr_af["plans"] = dict(af0["plans"])
    validate_catalog_pointer(ptr_af)
    if list(ptr_af) != list(ptr) or list(ptr_af["plans"]) != list(ptr["plans"]): raise SystemExit("AF 指针键 / plans 键与共享指针不同")
    open(os.path.join(a.out, "pointer-preview-af.json"), "wb").write((json.dumps(ptr_af, ensure_ascii=False, indent=2) + "\n").encode())
    afp = os.path.join(a.out, "af-plans", AF_PLANS["version"], "af-plans.json"); os.makedirs(os.path.dirname(afp), exist_ok=True)
    if os.path.exists(afp) and rd(afp) != afb: raise SystemExit(f"{afp} 已存在且不同，停下（不覆盖）")
    open(afp, "wb").write(afb)   # 只给 E 步本地 AF 预检路由用；不在 plan.json 里（线上已有，不重传）
    open(os.path.join(a.out, "media-receipts.json"), "wb").write(dump(receipts))
    report.update({"catalog": {"bytes": len(cb), "sha256": sha(cb)}, "semantic": {"bytes": len(sem_bytes), "sha256": sha(sem_bytes)},
                   "receipts": {"files": len(receipts), "totalBytes": sum(r["bytes"] for r in receipts)}, "pointerPreview": ptr, "pointerPreviewAf": ptr_af})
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
                      "mediaFiles": 3, "loopTrackFiles": 1, "replaced": stat["replaced"], "untouched": stat["untouched"], "rhythm": report["rhythm"]["after"],
                      "track": {"path": TRACK["path"], "sha256": TRACK["sha256"][:12], "kept": True},
                      "loopTrack": {"objectKey": prefix + LOOP["path"], "bytes": LOOP["bytes"], "sha256": LOOP["sha256"][:12]}, "window": window,
                      "approvedSampleMatch": (minfo or {}).get("approvedSampleMatch"), "crotchfixApplied": (minfo or {}).get("applied"),
                      "afPlans": {k: af_sum[k] for k in ("version", "bytes", "sha256", "minCatalogPack", "kept")},
                      "pointerPreviewAf": {"plans": ptr_af["plans"]["version"], "sha256": sha((json.dumps(ptr_af, ensure_ascii=False, indent=2) + "\n").encode())[:12]},
                      "plans": {k: plans_sum[k] for k in ("version", "kept", "bytes", "sha256")}, "notes": notes,
                      "pointerPreview": {k: ptr[k] for k in ("pack", "catalog_sha256", "catalog_bytes")}}, ensure_ascii=False))


if __name__ == "__main__": main()
