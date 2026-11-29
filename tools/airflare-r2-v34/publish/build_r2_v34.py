#!/usr/bin/env python3
"""Air Flare（breaking-airflare）定稿身体重渲 + 阶段封面 / 首启图：pack r2-v33 → r2-v34（只改 breaking-airflare 1 个动作）。
依据：hark-mhgd 2026-11-29 16:00（开哥 15:26 把 AF 统筹交给 Hark；AF 相关由 mhgd 派的要求视同开哥授权，开哥本人 2026-11-27 23:42）；本次只到 dev。
做法照抄 tools/airflare-r2-v33/publish/build_r2_v33.py（基线 / 指针预览 / plans 核对 / 逐字段核对），只换版本、基线和「改了什么」。

r2-v34 = 线上 r2-v33（300 个动作；catalog sha 7e494348…，6,303,427 B；2026-11-29 14:08 起 dev 指向它，beta / stable 仍 r2-v32；plans flare-plans-r5）
  - 299 个动作逐字节不变；semantic catalog（catalog/catalog.json）逐字节沿用 r2-v33（= r2-v32，562bdf67…）；voiceCommon、顶层 trainingSemantics、
    semanticCatalog 引用、latestOverrides（AF 仍 breaking-airflare-r9f：轨道没换）都不变。
  - breaking-airflare：
      成片（render-airflare-r2v34.mjs：定稿身体 coach-v3r3 + toon-r5 + 刺猬头 hair-v3r5 + 裆部两层 + fx，无 wristfix；0.5x 330 帧，封面视频帧 184）→ files 换 media/breaking-airflare/r2-v34/ 新键；
      静帧（同一脚本，?fx=0，相机 cams.v0）→ 6 个新对象 media/breaking-airflare/r2-v34/：
         breaking-airflare.phase-<phaseKey>.cover.alpha.webp（900×1000）× 5（start1 f122 / start2 f178 / loop1 f348 / loop2 f368 / loop3 f426）
         breaking-airflare.onboarding.alpha.webp（900×1000，f368）
      目录（hark-mhgd 16:18，字段名由 AirFlare-App 定死）：motionTrack.phaseCovers = {"122": 文件描述, "178": …, "348": …, "368": …, "426": …}
      （键 = coverFrame 字符串；值 = 与 files.cover 同一套收据键），motionTrack.onboardingFigure（同一套收据键 + trackFrame），两者紧跟 segments；
      motionTrack 其余键（含 segments）一个字节都不改（轨道仍是 r2-v33 上传的 r9f 对象 media/breaking-airflare/r2-v33/breaking-airflare.track.json，不重传）；
      rhythm 的 frames / durationSeconds / coverFrame、source（branch / commit / renderScript / model / mediaSet / window）、revision、mediaRevision、packRevision、
      repairReason、trainingSemantics（batchId / evidence）换新；sourceRevision（r9f）、名称、状态标志（训练说明待补、App 可见、不可训练…）不变。
plans：共享指针仍是 flare-plans-r5（min_catalog_pack r2-v31）与 flare-plan-voice-r4，不发新 Flare plans；计划里没有 breaking-airflare。
AF 计划包（hark-mhgd 16:18）：af-plans-r1（make_af_plans.py 由 AirFlare-App PR #5 @42bc4596 的 af-local-plans.json 原样生成，已提交在 af-plans-r1/af-plans.json）
  → 新对象 pack/r2-v1/plans/af-plans-r1/af-plans.json；build 核：重新生成 = 提交的字节、188 个 drill 都在 r2-v34 AI catalog。
不生成任何渠道指针。只写 pointer-preview.json（= 线上 dev 指针原样，只换 5 个键；plans 原样）与 pointer-preview-af.json（同上，plans 换成 AF 描述，
= 将来的 pack/channels/af-plans/dev.json），给 SDK 本地预检用，不上传。

  # 草稿（沙箱，没有成片）：
  python3 tools/airflare-r2-v34/publish/build_r2_v34.py --out <dir> --source-commit <40 位> --draft [--render-root <只有静帧的目录>]
  # 定稿（渲染机）：
  python tools/airflare-r2-v34/publish/build_r2_v34.py --out F:/PoseHub-v3/app-pack/r2-v34 --source-commit <40 位> --render-root <正式渲染目录> --media-root F:/PoseHub-v3/app-pack/r2-v34
定稿把 6 个静帧从 <render-root>/stills/breaking-airflare/ 拷到 <media-root>/media/breaking-airflare/r2-v34/（已存在且字节相同就不动，不同就停），
写 catalog.json、catalog/catalog.json、report.json、media-receipts.json、plan.json（上传清单：3 成片 + 6 静帧 + 1 AF 计划包 + 最后 4 个目录文件 = 14）、
pointer-preview.json、pointer-preview-af.json；AF 计划包写到 <out>/af-plans/af-plans-r1/af-plans.json。
有问题列出并拒绝写目录（退出码 1）。最后一行打印 JSON。
"""
import argparse, copy, hashlib, json, os, re, shutil, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "tools", "app-pack"))
from catalog_pointer import default_published_at, published_at, validate_catalog_pointer  # noqa: E402
sys.path.insert(0, HERE)
import gitbytes  # noqa: E402
import make_af_plans as AFP  # noqa: E402

PACK, PREV = "r2-v34", "r2-v33"
CAT_BASE = f"https://media.uuugk.win/pack/{PACK}/"
SRC = os.path.join(HERE, "base-r2-v33")
SRC_CATALOG_SHA = "7e494348e4137f2a61f895bf4fa63c74ed0ffc12ede54b3ec41c49025192609f"   # 线上 pack/r2-v33/catalog.json（6,303,427 B）
SRC_SEMANTIC_SHA = "562bdf67747c37f0f3c77ee3c7d8974e542b417838f7bab1d8d012e11add975a"  # 线上 pack/r2-v33/catalog/catalog.json（389,838 B，= r2-v32）
SRC_DEV_SHA = "96391b177fd946073d25071780aa719d72813dd52393068a31af3f63ba3e091e"       # 线上 pack/channels/dev.json（2026-11-29 16:02 读：r2-v33 + plans r5）
DEV_PTR = os.path.join(HERE, "live-before", "dev-pointer.json")
PLANS_SRC = os.path.join(HERE, "base-plans-r5", "flare-plans.json")
PLANS_SHA = "319e497a0a2c7202a8a456e0a1c48cf8b2b22b51c5efaa69a7365e33c8714a0e"
PV_MANIFEST = os.path.join(HERE, "base-plans-r5", "flare-plan-voice-r4.manifest.json")
PV_SHA = "4d237b258566e01bb66f5fd86c35bc2191a0898e27c20fc8e42398326d68529e"
PLANS_VERSION, PLANS_MIN_PACK = "flare-plans-r5", "r2-v31"
FIELDS = os.path.join(HERE, "airflare-r2v34-fields.json")
RENDER_SCRIPT = "tools/airflare-r2-v34/render-airflare-r2v34.mjs"
RENDER_BRANCH = "codex/airflare-r2-v34-publish"
RENDER_PAGE = "tools/airflare-r2-v34/page/move-airflare.html"
SKIN = "v5-toon"
N_ACTIONS = 300
AF = "breaking-airflare"
STEP = 2
TRACK_FRAMES = 661
VIDEO_FRAMES = (TRACK_FRAMES - 1) // STEP          # 330
COVER_VIDEO = 184                                  # = 轨道帧 368
TRACK = {"path": f"media/{AF}/r2-v33/{AF}.track.json", "sha256": "5cdead11b0a3d8614b885350292c6cef121994399c758a322e6bdebd785c1351", "bytes": 686997,
         "repoPath": "tools/v5/breaking/release/breaking-airflare-r9f.json"}
KINDS = {"video": "rgb-alpha.mp4", "cover": "cover.alpha.webp", "thumbnail": "thumbnail.alpha.webp"}
CTYPE = {"video": "video/mp4", "cover": "image/webp", "thumbnail": "image/webp", "webp": "image/webp", "png": "image/png"}
SPEC = {"video": (720, 1440, "h264", "yuv420p"), "cover": (640, 640), "thumbnail": (192, 192)}
PHASE_KEYS = ["start1", "start2", "loop1", "loop2", "loop3"]
RECEIPT_KEYS = ["path", "bytes", "sha256", "width", "height", "alpha", "assetName", "downloadUrl", "status"]   # = r2-v33 files.cover 的键与顺序
AF_PLANS_FILE = os.path.join(HERE, "af-plans-r1", "af-plans.json")
AF_PLANS_MIN_SDK = "1.0.2"
AF_CHANGED = {"rhythm", "source", "revision", "trainingSemantics", "mediaRevision", "packRevision", "repairReason", "files", "motionTrack"}
RHYTHM_CHANGED = ("frames", "durationSeconds", "coverFrame")
FLAGS = ("reviewed", "releaseEligible", "state", "status", "availableForTraining", "availableForApp", "trainingDefinitionComplete", "reviewStatus",
         "assetStatus", "qa", "nameZh", "nameEn", "family", "sourceRevision")
TOP_CHANGED = ("pack", "id", "sourceCommit", "previousPack", "mediaDistribution", "sourceRuns", "actions")
MD_CHANGED = ("version", "note", "mediaBytes")
PTR_CHANGED = ("pack", "catalog", "catalog_sha256", "catalog_bytes", "published_at")
N_STILLS = 6
REPAIR = ("空中托马斯 Air Flare（breaking-airflare）r2-v34：成片改用开哥看过的定稿身体（= af-crotch-preview ?model=v3r3&skin=toon&hair=spiky：coach-v3r3 + toon-r5 + 刺猬头 hair-v3r5 + 裆部两层 r7 crotchfix + crotchfix-v3.1，无 wristfix；"
          "r2-v30 / r2-v33 用的是 coach-v3r3-wristfix + toon-r6）重渲，r9f 轨道与 13 个标记、分段不变（render-airflare-r2v34.mjs，0.5x：330 帧，封面 = 轨道帧 368）；"
          "新增 5 张阶段透明封面（起步1 f122 / 起步2 f178 / 循环1 f348 / 循环2 f368 / 循环3 f426，规格同 Flare 角度封面 900×1000 webp）与 1 张首启透明人物图（f368，规格同 Flare 首启图 900×1000），"
          "写进 motionTrack.phaseCovers（键 = coverFrame）与 motionTrack.onboardingFigure；训练说明待补。hark-mhgd 2026-11-29 16:00（开哥 15:26 交 Hark 统筹 AF）；只切 dev")
_PACK_ORDER = re.compile(r"^r(\d+)-v(\d+)$")


def sha(b): return hashlib.sha256(b).hexdigest()
def rd(p):
    with open(p, "rb") as f: return f.read()
def jl(p):
    b = rd(p)
    for enc in ("utf-8-sig", "gbk"):   # Windows 上 compose.py 按本机编码写 package.json（同 build_r2_v33）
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


def img_info(p):
    """(宽, 高, 有透明通道) —— 不依赖 PIL：PNG 读 IHDR，WebP 读 VP8X。"""
    b = rd(p)
    if b[:8] == b"\x89PNG\r\n\x1a\n":
        w, h = int.from_bytes(b[16:20], "big"), int.from_bytes(b[20:24], "big"); ct = b[25]
        return w, h, ct in (4, 6)
    if b[:4] == b"RIFF" and b[8:12] == b"WEBP" and b[12:16] == b"VP8X":
        flags = b[20]; w = int.from_bytes(b[24:27], "little") + 1; h = int.from_bytes(b[27:30], "little") + 1
        return w, h, bool(flags & 0x10)
    return None, None, False


def body_checks(F, rec, where, problems):
    """母帧 / 静帧清单里记的定稿身体 = 字段文件（coach-v3r3 / toon-r5 / hair-v3r5 / r7 / v3.1 / fx 的 SHA）+ AF r2-v34 渲染页。"""
    got = [(x.get("name"), x.get("file"), x.get("sha256")) for x in (rec or {}).get("files") or []]
    want = [(x["name"], x["file"], x["sha256"]) for x in F["body"]["files"]]
    if (rec or {}).get("page") != RENDER_PAGE or got != want:
        problems.append(f"{where} 身体记录不是定稿身体（page={(rec or {}).get('page')}，files={[(n, str(h)[:8]) for n, _, h in got]}；不是 render-airflare-r2v34.mjs 渲的？）")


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
    if rec.get("path") != TRACK["repoPath"] or rec.get("sha256") != TRACK["sha256"]: problems.append(f"母帧 recipe {rec.get('path')} / {str(rec.get('sha256'))[:12]} 不是 r9f 轨道")
    if m.get("size") != 1080 or m.get("fps") != 30: problems.append(f"母帧 size/fps {m.get('size')}/{m.get('fps')} ≠ 1080/30")
    if m.get("loopFrames") != VIDEO_FRAMES: problems.append(f"母帧 loopFrames {m.get('loopFrames')} ≠ {VIDEO_FRAMES}")
    v5 = m.get("v5") or {}
    an = v5.get("anim") or {}
    if (an.get("fps"), an.get("count"), an.get("step"), an.get("videoFrames")) != (120, TRACK_FRAMES, STEP, VIDEO_FRAMES): problems.append(f"母帧 v5.anim {an}")
    cv = v5.get("cover") or {}
    if (cv.get("videoFrame"), cv.get("trackFrame")) != (COVER_VIDEO, COVER_VIDEO * STEP): problems.append(f"母帧 v5.cover {cv.get('videoFrame')}/{cv.get('trackFrame')} ≠ {COVER_VIDEO}/{COVER_VIDEO * STEP}")
    if pk.get("loopFrames", pk.get("framesUsed")) != m.get("loopFrames"): problems.append("成片包帧数 ≠ 母帧帧数")
    if (pk.get("keyframes") or {}).get("peak") != COVER_VIDEO: problems.append(f"成片包 keyframes.peak {(pk.get('keyframes') or {}).get('peak')} ≠ 封面帧 {COVER_VIDEO}")
    if (pk.get("flags") or {}).get("sampledOnly"): problems.append("成片包 sampledOnly")
    if not os.path.isdir(os.path.join(a.render_root, "packages", AF, SKIN)): problems.append(f"缺成片包皮肤目录 packages/{AF}/{SKIN}/（导出器输入）")
    body_checks(F, v5.get("body"), "母帧 v5.body", problems)
    cf = v5.get("crotchfix") or {}
    lay = [(x.get("name"), x.get("sha256")) for x in cf.get("layers") or []]
    want = [(x["name"], x["sha256"]) for x in F["body"]["files"] if x["name"] in ("r7", "v3.1")]
    if cf.get("page") != RENDER_PAGE or lay != want: problems.append(f"母帧 v5.crotchfix 不是 AF r2-v34 页 + r7 / v3.1 两层（{cf.get('page')}）")
    ap_ = cf.get("applied") or {}
    if not (ap_.get("frames") == VIDEO_FRAMES and (ap_.get("r7Frames") or 0) > 0 and (ap_.get("v31Frames") or 0) > 0): problems.append(f"母帧 v5.crotchfix.applied {ap_}：两层没有逐帧生效记录")
    return m, pk


def stills_expected(F):
    """[(key, kind, variant, 文件名, 宽, 高, trackFrame, lap)]：5 阶段封面 webp + 首启 webp = 6。"""
    S = F["stills"]["spec"]; out = []
    for p in F["stills"]["phaseCovers"]:
        base = f"{AF}.phase-{p['phaseKey']}.cover.alpha"
        out.append((p["phaseKey"], "phase-cover", "webp", base + ".webp", S["phaseCover"]["webp"]["width"], S["phaseCover"]["webp"]["height"], p["trackFrame"], p["lap"]))
    o = F["stills"]["onboarding"]
    out.append(("onboarding", "onboarding", "webp", f"{AF}.onboarding.alpha.webp", S["onboarding"]["webp"]["width"], S["onboarding"]["webp"]["height"], o["trackFrame"], None))
    return out


def stills_checks(a, F, segs, problems):
    """静帧清单 + 文件：6 个、文件名 / 尺寸 / 透明 / SHA 与清单一致、帧号 = 字段文件 = 分段 coverFrame、相机 cams.v0、fx 关、身体 = 定稿。返回 {文件名: (sha, bytes, w, h)}。"""
    sdir = os.path.join(a.render_root, "stills", AF)
    mp = os.path.join(sdir, "stills-manifest.json")
    if not os.path.isfile(mp): problems.append(f"缺静帧清单 stills/{AF}/stills-manifest.json"); return None
    m = jl(mp)
    if m.get("format") != "airflare-stills@1" or m.get("complete") is not True or m.get("problems"): problems.append(f"静帧清单 format/complete/problems {m.get('format')}/{m.get('complete')}/{m.get('problems')}")
    if m.get("fx") is not False or "cams.v0" not in str(m.get("camera")): problems.append(f"静帧 fx / 相机不对（fx={m.get('fx')}，camera={m.get('camera')}）")
    body_checks(F, m.get("body"), "静帧清单 body", problems)
    for r in m.get("raw") or []:
        cf = r.get("crotchfix") or {}
        if (cf.get("r7") or {}).get("err") or (cf.get("v31") or {}).get("err"): problems.append(f"静帧 f{r.get('trackFrame')} 裆部层报错")
    exp = stills_expected(F)
    byname = {x.get("file"): x for x in m.get("files") or []}
    if sorted(byname) != sorted(e[3] for e in exp): problems.append(f"静帧文件名 {sorted(byname)} ≠ 规格 6 个")
    cover_of = {k: {lap: c for lap, _, _, c in v} for k, v in segs.items()}
    got = {}
    for key, kind, variant, name, w, h, tf, lap in exp:
        x = byname.get(name) or {}
        fp = os.path.join(sdir, name)
        if not os.path.isfile(fp): problems.append(f"缺静帧文件 {name}"); continue
        hh, n = sha_file(fp); iw, ih, alpha = img_info(fp)
        if (hh, n) != (x.get("sha256"), x.get("bytes")): problems.append(f"{name} 与静帧清单 SHA / 字节数不一致")
        if (iw, ih) != (w, h) or not alpha: problems.append(f"{name} 尺寸 / 透明 {iw}x{ih} alpha={alpha} ≠ {w}x{h} 透明")
        if (x.get("key"), x.get("kind"), x.get("variant"), x.get("trackFrame")) != (key, kind, variant, tf): problems.append(f"{name} 清单 key/kind/variant/trackFrame {x.get('key')}/{x.get('kind')}/{x.get('variant')}/{x.get('trackFrame')}")
        if kind == "phase-cover" and cover_of.get(key, {}).get(lap) != tf: problems.append(f"{name} 帧号 {tf} ≠ 分段 {key} 第 {lap} 圈 coverFrame {cover_of.get(key, {}).get(lap)}")
        got[name] = (hh, n, iw, ih)
    return got


def segments_of(mt):
    return {p["phaseKey"]: [(s["lap"], s["startFrame"], s["endFrame"], s["coverFrame"]) for s in p["segments"]] for p in (mt.get("segments") or {}).get("phases") or []}


def receipt(name, base, got, status):
    rel = f"media/{AF}/{PACK}/{name}"
    if got: hh, n, w, h = got
    else: hh, n, w, h = None, None, None, None
    return {"path": rel, "bytes": n, "sha256": hh, "width": w, "height": h, "alpha": True, "assetName": name, "downloadUrl": base + rel, "status": status}


def build_motion_track(omt, F, base, sgot):
    """motionTrack = r2-v33 原样，只在 segments 后面加 phaseCovers（键 = coverFrame 字符串）与 onboardingFigure。"""
    mt = copy.deepcopy(omt)
    st = "ready" if sgot is not None else "pending-render"
    exp = {(e[0], e[2]): e for e in stills_expected(F)}

    def rec(e):
        r = receipt(e[3], base, (sgot or {}).get(e[3]), st)
        if not sgot: r.update(width=e[4], height=e[5])
        return r
    pc = {str(p["trackFrame"]): rec(exp[(p["phaseKey"], "webp")]) for p in F["stills"]["phaseCovers"]}
    ob = {**rec(exp[("onboarding", "webp")]), "trackFrame": exp[("onboarding", "webp")][6]}
    out = {}
    for k, v in mt.items():
        out[k] = v
        if k == "segments": out["phaseCovers"] = pc; out["onboardingFigure"] = ob
    return out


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
    if h == o.get("sha256"): problems.append(f"{rel}: 与 {PREV} 成片字节完全相同（没换成定稿身体新渲染？）")
    if set(f) != set(o): problems.append(f"{AF}.{kind}: 字段集合与 {PREV} 不同 {sorted(set(f) ^ set(o))}")
    ent = {"id": AF, "kind": kind, "path": rel, "objectKey": None, "source": fp, "contentType": CTYPE[kind], "bytes": n, "sha256": h, "inCatalog": True}
    return f, ent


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
    if sha(raw) != SRC_CATALOG_SHA: raise SystemExit(f"{PREV} catalog.json SHA 不符（base-r2-v33 不是线上 r2-v33）")
    if sha(sraw) != SRC_SEMANTIC_SHA: raise SystemExit(f"{PREV} catalog/catalog.json SHA 不符")
    if sha(devraw) != SRC_DEV_SHA: raise SystemExit("live-before/dev-pointer.json SHA 不符")
    F = json.loads(blob(FIELDS))
    tb = blob(TRACK["repoPath"])
    if sha(tb) != TRACK["sha256"] or len(tb) != TRACK["bytes"]: raise SystemExit("仓库 r9f 轨道不是原字节")
    cat, dev0 = json.loads(raw), json.loads(devraw)
    before = copy.deepcopy(cat)
    md = cat["mediaDistribution"]; base, prefix = md["baseUrl"], md["objectKeyPrefix"]
    problems, notes, receipts, plan = [], [], [], []
    ids = [x["id"] for x in cat["actions"]]
    if len(ids) != N_ACTIONS or len(set(ids)) != N_ACTIONS: problems.append(f"{PREV} 动作数 {len(ids)} ≠ {N_ACTIONS}")
    if F["id"] != AF or F["pack"] != PACK: problems.append("airflare-r2v34-fields.json id / pack 不对")
    pos = ids.index(AF)
    old = before["actions"][pos]
    omt = old["motionTrack"]
    if (omt["path"], omt["sha256"], omt["bytes"], omt["revision"]) != (TRACK["path"], TRACK["sha256"], TRACK["bytes"], "r9f"):
        problems.append(f"{PREV} 里 {AF} 的 motionTrack 不是 r2-v33 的 r9f 轨道对象（{omt.get('path')} {str(omt.get('sha256'))[:12]}）")
    if old.get("sourceRevision") != f"{AF}-r9f" or old.get("mediaRevision") != PREV: problems.append(f"{PREV} 里 {AF} 的 sourceRevision / mediaRevision 不是 r9f / {PREV}")
    if old.get("trainingDefinitionComplete") is not False or old.get("availableForTraining") is not False or old.get("availableForApp") is not True:
        problems.append(f"{PREV} 里 {AF} 的状态标志不是「训练说明待补、App 可见」")
    segs = segments_of(omt)
    if list(segs) != PHASE_KEYS: problems.append(f"{PREV} 分段 phaseKey {list(segs)} ≠ {PHASE_KEYS}")
    for p in F["stills"]["phaseCovers"]:
        cov = {lap: c for lap, _, _, c in segs.get(p["phaseKey"], [])}
        if cov.get(p["lap"]) != p["trackFrame"]: problems.append(f"字段文件 {p['phaseKey']} 第 {p['lap']} 圈封面帧 {p['trackFrame']} ≠ {PREV} 分段 coverFrame {cov.get(p['lap'])}")
    if [p["phaseKey"] for p in F["stills"]["phaseCovers"]] != PHASE_KEYS or [p["trackFrame"] for p in F["stills"]["phaseCovers"]] != [122, 178, 348, 368, 426]:
        problems.append("字段文件阶段封面帧号不是 mhgd 指定的 f122 / f178 / f348 / f368 / f426")
    for x in F["body"]["files"]:
        b = rd(os.path.join(ROOT, x["file"]))
        if x["file"].endswith(".js"): b = b.replace(b"\r\n", b"\n")
        if (sha(b), len(b)) != (x["sha256"], x["bytes"]): problems.append(f"仓库定稿身体文件 {x['file']} 不是原字节（{len(b)} B {sha(b)[:12]}）")

    frames, dur, cover_frame, window, mediaset, sgot = VIDEO_FRAMES, round(VIDEO_FRAMES / 30, 4), COVER_VIDEO, None, "pending-render", None
    if a.render_root:
        sgot = stills_checks(a, F, segs, problems)
        if os.path.isfile(os.path.join(a.render_root, "masters", AF, "layer-manifest.json")) or not a.draft:
            m, pk = master_checks(a, F, problems)
            if m is not None:
                frames, cover_frame, window = pk["loopFrames"], pk["keyframes"]["peak"], (m.get("v5") or {}).get("window")
                dur = round(frames / 30, 4); mediaset = os.path.basename(os.path.normpath(a.render_root))
                ap_ = ((m.get("v5") or {}).get("cover") or {}).get("autoPeak")
                if ap_: notes.append(f"自动（最大张开度）峰值帧 = 视频帧 {ap_.get('videoFrame')}（轨道帧 {ap_.get('trackFrame')}）；封面按开哥分段固定为视频帧 {COVER_VIDEO}")
        else: notes.append("草稿：只有静帧、无母帧，rhythm 按 r9f 推算")
    else:
        notes.append(f"草稿：无渲染，rhythm 按 r9f 推算（{VIDEO_FRAMES} 帧、封面 {COVER_VIDEO}），静帧收据待填")

    act = copy.deepcopy(old)
    act["rhythm"].update({"frames": frames, "durationSeconds": dur, "coverFrame": cover_frame})
    act["source"] = {**old["source"], "branch": RENDER_BRANCH, "commit": a.source_commit, "renderScript": RENDER_SCRIPT,
                     "model": "coach-v3r3 (ce9b7f1f) @v5-toon toon-r5 (49e49946) + hair spiky hair-v3r5 (4ddb1edf) + fx.js + AF 裆部两层 r7 crotchfix.js (6236b03d) + crotchfix-v3.1 (0eabfa49)，无 wristfix"
                              f"（{RENDER_PAGE} = tools/v5/breaking/move.html + 6 段 AF-R2V34 标记块；= af-crotch-preview ?model=v3r3&skin=toon&hair=spiky）",
                     "mediaSet": mediaset, "window": window}
    act["revision"] = f"{AF}-{PACK}"; act["mediaRevision"] = PACK; act["packRevision"] = PACK; act["repairReason"] = REPAIR
    ts = act["trainingSemantics"]; ts["batchId"] = "airflare-r2-v34"
    ts["evidence"] = [{"path": "tools/airflare-r2-v34/publish/airflare-r2v34-fields.json", "sha256": sha(blob(FIELDS))}, {"path": TRACK["repoPath"], "sha256": TRACK["sha256"]}]
    for kind in KINDS:
        f, ent = media_file(kind, a, base, old["files"][kind], problems)
        act["files"][kind] = f
        if ent:
            ent["objectKey"] = prefix + ent["path"]; plan.append(ent); receipts.append({k: ent[k] for k in ent if k != "source"})
    act["motionTrack"] = build_motion_track(omt, F, base, sgot)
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
        if list(mx) != [k for k in my for k in ([k, "phaseCovers", "onboardingFigure"] if k == "segments" else [k])]: problems.append(f"{AF}: motionTrack 键 / 顺序不是 {PREV} + phaseCovers + onboardingFigure")
        for k in my:
            if mx.get(k) != my.get(k): problems.append(f"{AF}: motionTrack.{k} 被改动（本批只加 phaseCovers / onboardingFigure）")
        want_keys = [str(c) for c in (122, 178, 348, 368, 426)]
        if list(mx["phaseCovers"]) != want_keys: problems.append(f"{AF}: phaseCovers 键 {list(mx['phaseCovers'])} ≠ {want_keys}")
        seg_cov = {str(c) for v in segments_of(my).values() for _, _, _, c in v}
        if not set(mx["phaseCovers"]) <= seg_cov: problems.append(f"{AF}: phaseCovers 键不全是 segments 的 coverFrame")
        for ck, v in mx["phaseCovers"].items():
            if list(v) != RECEIPT_KEYS or not v["path"].startswith(f"media/{AF}/{PACK}/") or (v["width"], v["height"]) != (900, 1000): problems.append(f"{AF}: phaseCovers[{ck}] {list(v)} / {v.get('path')}")
        if list(mx["onboardingFigure"]) != RECEIPT_KEYS + ["trackFrame"]: problems.append(f"{AF}: onboardingFigure 键 {list(mx['onboardingFigure'])}")
        if RECEIPT_KEYS != [k for k in y["files"]["cover"] if k in RECEIPT_KEYS] or set(y["files"]["cover"]) != set(RECEIPT_KEYS):
            problems.append(f"{PREV} files.cover 的键 {list(y['files']['cover'])} 与封面收据键不同（命名约定变了？）")
        for k in KINDS:
            if not x["files"][k]["path"].startswith(f"media/{AF}/{PACK}/"): problems.append(f"{AF}.{k} 不是 {PACK} 新键")
        ts_x = {k: v for k, v in x["trainingSemantics"].items() if k not in ("batchId", "evidence")}
        ts_y = {k: v for k, v in y["trainingSemantics"].items() if k not in ("batchId", "evidence")}
        if ts_x != ts_y: problems.append(f"{AF}: trainingSemantics 除 batchId / evidence 外被改动")
        if "voice" in x or "voiceGuide" in x: problems.append(f"{AF}: 不应有语音")
    # 路径唯一、上传对象全是 r2-v34 新键、不与已有对象重名
    stills = list(act["motionTrack"]["phaseCovers"].values()) + [act["motionTrack"]["onboardingFigure"]]
    seen = set()
    for x in cat["actions"]:
        for f in list(x["files"].values()) + ((x.get("voice") or {}).get("files") or []):
            if f["path"] in seen: problems.append(f"重复路径 {f['path']}")
            seen.add(f["path"])
            if f["downloadUrl"] != base + f["path"]: problems.append(f"downloadUrl 不符 {f['path']}")
    for f in stills:
        if f["path"] in seen: problems.append(f"重复路径 {f['path']}")
        seen.add(f["path"])
        if f["downloadUrl"] != base + f["path"]: problems.append(f"downloadUrl 不符 {f['path']}")
    old_paths = {f["path"] for x in before["actions"] for f in list(x["files"].values()) + (x.get("voice") or {}).get("files", [])}
    old_paths |= {f["path"] for f in before["voiceCommon"]["files"]} | {x["motionTrack"]["path"] for x in before["actions"] if x.get("motionTrack")}
    if a.media_root and sgot is not None:
        sdir = os.path.join(a.render_root, "stills", AF)
        for f in stills:
            name = f["assetName"]; dst = os.path.join(a.media_root, f["path"])
            ent = {"id": AF, "kind": "still", "path": f["path"], "objectKey": prefix + f["path"], "source": dst,
                   "contentType": CTYPE["png" if name.endswith(".png") else "webp"], "bytes": f["bytes"], "sha256": f["sha256"], "inCatalog": True}
            plan.append(ent); receipts.append({k: ent[k] for k in ent if k != "source"})
    for e in [e for e in plan if e["kind"] != "af-plans"]:
        if e["path"] in old_paths: problems.append(f"上传对象与 {PREV} 已有对象重名 {e['path']}（只追加，不覆盖）")
        if not e["path"].startswith(f"media/{AF}/{PACK}/"): problems.append(f"{e['path']} 不是 {AF} 的 {PACK} 新键")
    if a.media_root:
        if len([e for e in plan if e["kind"] != "still"]) != 3: problems.append(f"成片 {len([e for e in plan if e['kind'] != 'still'])} ≠ 3")
        if sgot is not None and len([e for e in plan if e["kind"] == "still"]) != N_STILLS: problems.append(f"静帧 ≠ {N_STILLS}")
        allowed = {f"media/{AF}/{PACK}/{AF}.{s}" for s in KINDS.values()} | {f["path"] for f in stills}
        extra = sorted(os.path.relpath(os.path.join(dp, fn), a.media_root).replace(os.sep, "/") for dp, _, fs in os.walk(os.path.join(a.media_root, "media")) for fn in fs)
        bad = [e for e in extra if e not in allowed]
        if bad: problems.append(f"导出目录 media/ 下应只有 {AF} 的 3 个成片（+ build 拷的 6 个静帧），多出 {bad[:8]}")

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
    # ---- AF 计划包 af-plans-r1（hark-mhgd 16:18 / 17:00）：提交的字节 = 由 AirFlare-App cad2a39 源文件重新生成；drill 都在 r2-v34 AI catalog；SDK 必需字段
    afb = blob(AF_PLANS_FILE)
    afgen, afsrc = AFP.build()
    if afb != afgen: problems.append("af-plans-r1/af-plans.json ≠ make_af_plans.py 由 cad2a39 源文件生成的字节（被手改过？）")
    afj = json.loads(afb)
    if (afj.get("schema"), afj.get("app"), afj.get("version"), afj.get("min_catalog_pack")) != (1, AFP.APP, AFP.VERSION, PACK): problems.append("af-plans schema / app / version / min_catalog_pack 不对")
    if afj.get("voice_manifest") != {"url": f"https://media.uuugk.win/pack/r2-v1/plan-voice/flare-plan-voice-r4/manifest.json", "bytes": len(pvb), "sha256": PV_SHA}: problems.append("af-plans voice_manifest 不是 flare-plan-voice-r4")
    if afj.get("plans") != afsrc["plans"] or afj.get("note") != afsrc["note"] or "pendingWarmupTiers" in afj: problems.append("af-plans 内容不是 cad2a39 原样（或还带 pendingWarmupTiers）")
    af_refs = set()
    for p in afj["plans"]:
        for it in p.get("items", []) + p.get("strengtheningItems", []):
            for k in ("drill", "trainingDrill", "secondaryStretchDrill"):
                if it.get(k) is not None: af_refs.add(it[k])
    af_bad = sorted(d for d in af_refs if d not in ai_ids)
    if af_bad: problems.append(f"af-plans 引用的 drill 不在 {PACK} AI catalog：{af_bad[:10]}")
    kinds = {}
    for p in afj["plans"]: kinds[p["kind"]] = kinds.get(p["kind"], 0) + 1
    af_ids = [p["id"] for p in afj["plans"]]
    if len(af_ids) != len(set(af_ids)): problems.append("af-plans 计划 id 重复")
    need = {"af-warmup-t1", "af-warmup", "af-warmup-t3", "af-cooldown-t1", "af-cooldown-t2", "af-cooldown-t3"} | {f"af-muscle-{g}-t{t}" for g in ("rotator-cuff", "chest", "lats", "quadriceps", "hamstrings") for t in (1, 2, 3)}
    if not need <= set(af_ids): problems.append(f"af-plans 缺 {sorted(need - set(af_ids))}")
    warm = [f"{p['id']}:{p.get('tier')}" for p in afj["plans"] if p["kind"] == "warmup"]
    if warm != ["af-warmup-t1:1", "af-warmup:2", "af-warmup-t3:3"]: problems.append(f"af-plans 热身三档 {warm} ≠ af-warmup-t1:1 / af-warmup:2 / af-warmup-t3:3")
    af_sum = {"version": AFP.VERSION, "app": AFP.APP, "objectKey": AFP.OBJECT_KEY, "url": AFP.URL, "bytes": len(afb), "sha256": sha(afb), "minCatalogPack": PACK,
              "minSdk": AF_PLANS_MIN_SDK, "plans": len(af_ids), "kinds": kinds, "drills": len(af_refs), "warmupTiers": warm,
              "source": afj["source"], "pointer": "pack/channels/af-plans/dev.json"}
    plans_sum = {"version": PLANS_VERSION, "kept": True, "bytes": len(pb), "sha256": PLANS_SHA, "minCatalogPack": pj.get("min_catalog_pack"),
                 "compare": {"rule": "SDK comparePoseHubPacks r(\\d+)-v(\\d+) 数字比较", f"{PACK} vs {pj.get('min_catalog_pack')}": order},
                 "voiceManifest": {"version": "flare-plan-voice-r4", "bytes": len(pvb), "sha256": PV_SHA},
                 "url": dp.get("url"), "objectKey": "pack/r2-v1/plans/flare-plans-r5/flare-plans.json", "uploaded": False}

    # ---- 顶层
    md.update({"mediaBytes": sum(f["bytes"] or 0 for x in cat["actions"] for f in x["files"].values()), "version": f"posehub-app-pack-{PACK}",
               "note": f"{PACK}：{PREV} 为基线（其余 299 个动作、语音、共用词、semantic catalog、AF 轨道 / 标记 / 分段帧号不变）+ 空中托马斯 Air Flare {AF} 定稿身体重渲"
                       f"（coach-v3r3 + toon-r5 + 刺猬头 + 裆部两层，media/{AF}/{PACK}/，330 帧 0.5x）+ 5 张阶段透明封面（webp 900×1000 + png 459×510）+ 1 张首启透明人物图"
                       f"（motionTrack.phaseCovers、motionTrack.onboardingFigure）；训练说明待补、无语音；共享计划仍 {PLANS_VERSION}；AF 计划包 {AFP.VERSION}（AF 自己的指针 pack/channels/af-plans/）"})
    if md["mediaFiles"] != sum(len(x["files"]) for x in cat["actions"]) or md.get("motionTrackFiles") != 1 or md.get("motionTrackBytes") != TRACK["bytes"]:
        problems.append("mediaFiles / motionTrackFiles / motionTrackBytes 计数不对")
    cat["sourceRuns"] = cat["sourceRuns"] + [{"batch": mediaset, "commit": a.source_commit, "selectedActions": 1,
                                              "replaces": f"{PREV} media of {AF} (approved body re-render; r9f track kept) + 5 phase covers + onboarding figure"}]
    cat["pack"], cat["id"], cat["sourceCommit"], cat["previousPack"] = PACK, f"app-pack-{PACK}", a.source_commit, PREV
    sem_bytes = sraw
    for k in set(cat) | set(before):
        if k not in TOP_CHANGED and cat.get(k) != before.get(k): problems.append(f"顶层字段 {k} 被改动")
    for k in set(md) | set(before["mediaDistribution"]):
        if k not in MD_CHANGED and md.get(k) != before["mediaDistribution"].get(k): problems.append(f"mediaDistribution.{k} 被改动")

    report = {"pack": PACK, "from": PREV, "fromCatalogSha256": SRC_CATALOG_SHA, "renderBranch": RENDER_BRANCH, "renderScript": RENDER_SCRIPT,
              "skin": SKIN, "mediaPrefix": prefix, "catalogPrefix": f"pack/{PACK}/", "sourceCommit": a.source_commit,
              "actions": len(cat["actions"]), "replaced": [AF], "newActions": [], "untouched": stat["untouched"],
              "body": F["body"], "track": {**TRACK, "kept": True, "uploaded": False},
              "phaseCovers": {k: {kk: v[kk] for kk in ("path", "bytes", "sha256", "width", "height")} for k, v in act["motionTrack"]["phaseCovers"].items()},
              "onboardingFigure": {k: act["motionTrack"]["onboardingFigure"][k] for k in ("path", "bytes", "sha256", "width", "height", "trackFrame")},
              "rhythm": {"before": {k: old["rhythm"].get(k) for k in RHYTHM_CHANGED}, "after": {k: act["rhythm"].get(k) for k in RHYTHM_CHANGED}},
              "window": window, "minSdk": dev0.get("min_sdk"), "plans": plans_sum, "afPlans": af_sum, "notes": notes, "problems": problems,
              "channelsGenerated": [], "pointersUntouched": True, "semanticUnchanged": True, "voiceFilesAdded": 0}
    os.makedirs(os.path.join(a.out, "catalog"), exist_ok=True)
    if a.draft:
        cb = dump(cat); open(os.path.join(a.out, "catalog.draft.json"), "wb").write(cb)
        open(os.path.join(a.out, "catalog", "catalog.json"), "wb").write(sem_bytes)
        report.update({"draft": True, "problemCount": len(problems), "catalogDraft": {"bytes": len(cb), "sha256": sha(cb)}})
        open(os.path.join(a.out, "report.json"), "wb").write(dump(report))
        print(json.dumps({"ok": not problems, "draft": True, "actions": len(cat["actions"]), "replaced": stat["replaced"], "untouched": stat["untouched"],
                          "catalogDraftBytes": len(cb), "stills": "ready" if sgot else "pending", "plans": {k: plans_sum[k] for k in ("version", "kept", "sha256")},
                          "afPlans": {k: af_sum[k] for k in ("version", "bytes", "sha256", "plans", "drills", "warmupTiers")},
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
    # 静帧：从渲染目录拷到导出目录（只追加；已存在且相同不动，不同停）
    sdir = os.path.join(a.render_root, "stills", AF)
    for f in stills:
        src, dst = os.path.join(sdir, f["assetName"]), os.path.join(a.media_root, f["path"])
        if os.path.exists(dst):
            if sha_file(dst)[0] != f["sha256"]: raise SystemExit(f"{dst} 已存在且与静帧不同，停下（不覆盖）")
            continue
        os.makedirs(os.path.dirname(dst), exist_ok=True); shutil.copyfile(src, dst + ".tmp"); os.replace(dst + ".tmp", dst)
        if sha_file(dst)[0] != f["sha256"]: raise SystemExit(f"{dst} 拷贝后 SHA 不对，停下")
    open(os.path.join(a.out, "catalog.json"), "wb").write(cb); open(os.path.join(a.out, "catalog", "catalog.json"), "wb").write(sem_bytes)
    open(os.path.join(a.out, "pointer-preview.json"), "wb").write((json.dumps(ptr, ensure_ascii=False, indent=2) + "\n").encode())
    ptr_af = dict(ptr); ptr_af["plans"] = {"version": AFP.VERSION, "url": AFP.URL, "bytes": len(afb), "sha256": sha(afb), "min_sdk": AF_PLANS_MIN_SDK}
    validate_catalog_pointer(ptr_af)
    if list(ptr_af) != list(ptr) or list(ptr_af["plans"]) != list(ptr["plans"]): raise SystemExit("AF 指针键 / plans 键与共享指针不同")
    open(os.path.join(a.out, "pointer-preview-af.json"), "wb").write((json.dumps(ptr_af, ensure_ascii=False, indent=2) + "\n").encode())
    afp = os.path.join(a.out, "af-plans", AFP.VERSION, "af-plans.json"); os.makedirs(os.path.dirname(afp), exist_ok=True)
    if os.path.exists(afp) and rd(afp) != afb: raise SystemExit(f"{afp} 已存在且不同，停下（不覆盖）")
    open(afp, "wb").write(afb)
    plan.append({"id": None, "kind": "af-plans", "path": f"af-plans/{AFP.VERSION}/af-plans.json", "objectKey": AFP.OBJECT_KEY, "source": afp,
                 "contentType": "application/json", "bytes": len(afb), "sha256": sha(afb)})
    open(os.path.join(a.out, "media-receipts.json"), "wb").write(dump(receipts))
    report.update({"catalog": {"bytes": len(cb), "sha256": sha(cb)}, "semantic": {"bytes": len(sem_bytes), "sha256": sha(sem_bytes)},
                   "receipts": {"files": len(receipts), "totalBytes": sum(r["bytes"] for r in receipts)}, "pointerPreview": ptr, "pointerPreviewAf": ptr_af})
    open(os.path.join(a.out, "report.json"), "wb").write(dump(report))
    for nme in ("catalog.json", "catalog/catalog.json", "report.json", "media-receipts.json"):
        b = rd(os.path.join(a.out, nme))
        plan.append({"id": None, "kind": "catalog", "path": nme, "objectKey": f"pack/{PACK}/{nme}", "source": os.path.join(a.out, nme),
                     "contentType": "application/json", "bytes": len(b), "sha256": sha(b)})
    for e in plan:
        if not (e["objectKey"].startswith(f"{prefix}media/{AF}/{PACK}/") or e["objectKey"].startswith(f"pack/{PACK}/") or e["objectKey"] == AFP.OBJECT_KEY):
            raise SystemExit(f"plan.json 里出现了不该上传的键 {e['objectKey']}")
    open(os.path.join(a.out, "plan.json"), "wb").write(dump(plan))
    print(json.dumps({"ok": True, "problemCount": 0, "catalog": report["catalog"], "semantic": report["semantic"], "uploadFiles": len(plan),
                      "mediaFiles": 3, "stillFiles": N_STILLS, "afPlansFiles": 1, "trackFiles": 0, "replaced": stat["replaced"], "untouched": stat["untouched"], "rhythm": report["rhythm"]["after"],
                      "track": {"path": TRACK["path"], "sha256": TRACK["sha256"][:12], "kept": True}, "window": window,
                      "phaseCovers": {k: v["sha256"][:12] for k, v in report["phaseCovers"].items()}, "onboarding": report["onboardingFigure"]["sha256"][:12],
                      "afPlans": {k: af_sum[k] for k in ("objectKey", "bytes", "sha256", "plans")}, "pointerPreviewAf": {"plans": ptr_af["plans"]["version"], "sha256": sha((json.dumps(ptr_af, ensure_ascii=False, indent=2) + "\n").encode())[:12]},
                      "plans": {k: plans_sum[k] for k in ("version", "kept", "bytes", "sha256")}, "notes": notes,
                      "pointerPreview": {k: ptr[k] for k in ("pack", "catalog_sha256", "catalog_bytes")}}, ensure_ascii=False))


if __name__ == "__main__": main()
