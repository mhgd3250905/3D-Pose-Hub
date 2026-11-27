#!/usr/bin/env python3
"""Air Flare（breaking-airflare）进包：r2-v29 → r2-v30（只追加 1 个动作）。
依据：hark-mhgd 2026-11-27 23:40 转述开哥同意 Air Flare 发布（含切三渠道）；开哥本人 23:42 主聊天授权。做法照抄
tools/fingers-out-r1/publish/build_r2_v29.py（r2-v28 → r2-v29），只换版本、名单，以及新动作的登记方式（见下）。

r2-v30 = 线上 r2-v29（295 个动作；catalog sha a35c13e2…，6,193,373 B；2026-11-27 23:4x 读，dev / beta / stable 都指向 r2-v29）
  - 295 个动作逐字节不变（动作、语音、voiceGuide、共用词、taxonomy、latestOverrides 全部原样）；semantic catalog（catalog/catalog.json）逐字节不变；
  - 末尾追加 1 个：breaking-airflare（空中托马斯 Air Flare，PR #45 定稿 r7，621 帧 @120 fps，三圈；动作不改）。
新动作的登记方式（SDK 0.8.0 … 1.0.4 读法核过，见 PUBLISH-R2-V30.md「SDK 兼容」）：
  - 每个动作都必须有 files.video / cover / thumbnail（否则所有 SDK 版本整份目录 catalog_invalid）→ 渲染机用 V5 出成片（render-airflare.mjs），
    导出到 media/breaking-airflare/r2-v30/（与其他动作同名规则）；
  - 训练定义（剂量、要领、肌群…）没有 → trainingDefinitionComplete=false、trainingSemantics.status=partial-…（SDK 的「训练说明待补」）：
    所有 SDK 都能解析，但不进动作库 / AI 教练 / 训练播放器；availableForApp=true、availableForTraining=false；没有语音、没有 voiceGuide；
  - 轨道 + 教学标记放在新键 motionTrack（SDK 不认识的键原样保留在 action.raw，App 读 catalog.tryGet('breaking-airflare').raw['motionTrack']）：
    轨道文件 = 定稿 JSON 原字节，上传到 pack/r2-v1/media/breaking-airflare/r2-v30/breaking-airflare.track.json；markers 帧号单位 = 轨道帧（120 fps）。
仓库里的文字 / 夹具 / 轨道一律按 HEAD 的 git blob 原字节取（gitbytes.py），工作区有未提交改动就退出。

**不生成任何渠道指针**（没有 channels/ 目录）。只写 pointer-preview.json（= 线上 dev 指针原样只换 5 个键，给 SDK 本地预检当 dev 渠道用），不上传、不在 plan.json 里。

  # 草稿（沙箱，没有成片）：
  python3 tools/airflare-r2-v30/publish/build_r2_v30.py --out <dir> --source-commit <40 位> --draft
  # 定稿（渲染机）：
  python tools/airflare-r2-v30/publish/build_r2_v30.py --out F:/PoseHub-v3/app-pack/r2-v30 --source-commit <40 位> \
      --render-root <正式渲染目录> --media-root F:/PoseHub-v3/app-pack/r2-v30
定稿写 media/breaking-airflare/r2-v30/breaking-airflare.track.json（轨道原字节）、catalog.json、catalog/catalog.json、report.json、media-receipts.json、
plan.json（上传清单：3 个成片 + 1 个轨道 + 最后 4 个目录文件 = 8）、pointer-preview.json。有问题列出并拒绝写目录（退出码 1）。最后一行打印 JSON。
"""
import argparse, copy, hashlib, json, os, re, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "tools", "app-pack"))
from catalog_pointer import default_published_at, published_at, validate_catalog_pointer  # noqa: E402
sys.path.insert(0, HERE)
import gitbytes  # noqa: E402

PACK, PREV = "r2-v30", "r2-v29"
CAT_BASE = f"https://media.uuugk.win/pack/{PACK}/"
SRC = os.path.join(HERE, "base-r2-v29")
SRC_CATALOG_SHA = "a35c13e2b22ad7251c75b4c0f8491615c8d396dbdc5ecaec30388db7af86cd9b"   # 线上 pack/r2-v29/catalog.json（6,193,373 B）
SRC_SEMANTIC_SHA = "4b363a72fe2608932ff204e3510f182be98262f17acf0b553cc9c3151f0772bb"  # 线上 pack/r2-v29/catalog/catalog.json（383,237 B）
SRC_DEV_SHA = "56ba45dd1221748922ea3dfd95103699bc51d16505001d2f7e2b9a49689ee7f8"       # 线上 pack/channels/dev.json（2026-11-27 23:4x 读，r2-v29）
DEV_PTR = os.path.join(HERE, "live-before", "dev-pointer.json")
FIELDS = os.path.join(HERE, "airflare-fields.json")
RENDER_SCRIPT = "tools/airflare-r2-v30/render-airflare.mjs"
RENDER_BRANCH = "codex/airflare-r2-v30-publish"
SKIN = "v5-toon"
N_OLD = 295
NEW_ID = "breaking-airflare"
VIDEO_FRAMES, STEP = 310, 2
JOINTS = ["pelvis", "spineLower", "spineUpper", "torso", "neck", "head", "leftScapula", "leftUpperArm", "leftForearm", "leftHand",
          "rightScapula", "rightUpperArm", "rightForearm", "rightHand", "leftThigh", "leftShin", "leftFoot", "rightThigh", "rightShin", "rightFoot"]
KINDS = {"video": "rgb-alpha.mp4", "cover": "cover.alpha.webp", "thumbnail": "thumbnail.alpha.webp"}
CTYPE = {"video": "video/mp4", "cover": "image/webp", "thumbnail": "image/webp"}
SPEC = {"video": (720, 1440, "h264", "yuv420p"), "cover": (640, 640), "thumbnail": (192, 192)}
TEMPLATE_ID = "t-reverse-plank-hold-fingers-out"   # 文件条目字段集合照它（r2-v29 最新的新动作）
TOP_CHANGED = ("pack", "id", "sourceCommit", "previousPack", "mediaDistribution", "sourceRuns", "actions",
               "latestOverrides", "trainingSemantics", "readyCount", "totalCount")
MD_CHANGED = ("version", "note", "mediaFiles", "mediaBytes", "motionTrackFiles", "motionTrackBytes")
TS_CHANGED = ("updatedActionIds", "updatedActionCount", "incompleteActionIds")
PTR_CHANGED = ("pack", "catalog", "catalog_sha256", "catalog_bytes", "published_at")
REPAIR_NEW = ("空中托马斯 Air Flare（breaking-airflare）首次进包：PR #45 codex/breaking-moves-pr @ 091e9057 定稿 r7（视频驱动，三圈，621 帧 @120 fps，动作不改）；"
              "成片 = V5 v5-toon（render-airflare.mjs，0.5x：视频帧 k = 轨道帧 2k）；轨道与教学标记在 motionTrack；训练说明待补。"
              "hark-mhgd 2026-11-27 23:40 转述开哥同意发布，开哥本人 23:42 授权")


def sha(b): return hashlib.sha256(b).hexdigest()
def rd(p):
    with open(p, "rb") as f: return f.read()
def jl(p):
    b = rd(p)
    for enc in ("utf-8-sig", "gbk"):   # Windows 上 compose.py 按本机编码写 package.json（同 build_r2_v29）
        try: return json.loads(b.decode(enc))
        except UnicodeDecodeError: continue
    raise SystemExit(f"无法解码 {p}")
def dump(o): return (json.dumps(o, ensure_ascii=False, indent=1) + "\n").encode()
def blob(p, rev="HEAD"):
    try: return gitbytes.blob(p, rev)
    except gitbytes.BlobError as e: raise SystemExit(str(e))


def sha_file(p):
    h = hashlib.sha256(); n = 0
    with open(p, "rb") as f:
        for b in iter(lambda: f.read(1 << 20), b""): h.update(b); n += len(b)
    return h.hexdigest(), n


def probe(p):
    o = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height,codec_name,pix_fmt",
                        "-of", "json", p], capture_output=True, text=True)
    return (json.loads(o.stdout or "{}").get("streams") or [{}])[0]


def track_checks(tb, F, problems):
    """轨道 = PR #45 定稿原字节；V5 骨架 20 个关节齐全；标记帧号在轨道内、递增，循环角度落在第 2 圈。返回解析后的轨道。"""
    T = F["track"]
    if sha(tb) != T["sha256"] or len(tb) != T["bytes"] or hashlib.md5(tb).hexdigest() != T["md5"]:
        problems.append(f"轨道 {T['repoPath']} 不是 PR #45 定稿 r7（{len(tb)} B {sha(tb)[:12]}）")
    j = json.loads(tb)
    if (j.get("id"), j.get("fps"), j.get("count"), len(j.get("frames") or [])) != (NEW_ID, T["fps"], T["frames"], T["frames"]):
        problems.append(f"轨道 id/fps/count/帧数 {j.get('id')}/{j.get('fps')}/{j.get('count')}/{len(j.get('frames') or [])} ≠ {NEW_ID}/{T['fps']}/{T['frames']}")
    bad = [k for k, f in enumerate(j.get("frames") or []) if set(f.get("q", {})) != set(JOINTS) or len(f.get("p") or []) != 3]
    if bad: problems.append(f"轨道有 {len(bad)} 帧关节集合 ≠ V5 骨架 20 关节或缺根位移 p（首个 {bad[0]}）")
    for k, f in enumerate(j.get("frames") or []):
        for jn, q in f.get("q", {}).items():
            if len(q) != 4 or abs(sum(x * x for x in q) - 1) > 1e-3: problems.append(f"轨道帧 {k} {jn} 四元数不是单位长度"); break
    M = F["markers"]; n = T["frames"]
    st = M["start"]; la = M["loopAngles"]["points"]
    if [m["id"] for m in st] != ["S1", "S2", "S3", "S4", "S5"]: problems.append(f"起步标记 id {[m['id'] for m in st]}")
    if [m["id"] for m in la] != list(range(1, 9)): problems.append(f"循环角度 id {[m['id'] for m in la]}")
    for seq, name in ((st, "起步"), (la, "循环角度")):
        fr = [m["frame"] for m in seq]
        if any(not isinstance(x, int) or not (0 <= x < n) for x in fr): problems.append(f"{name}标记帧号越界 {fr}")
        if fr != sorted(set(fr)): problems.append(f"{name}标记帧号不是严格递增 {fr}")
    ph = {p["n"]: p["f"] for p in j.get("phases") or []}
    lo, hi = ph.get("圈1 右手接撑"), ph.get("圈3 左手单撑")
    if M["loopAngles"]["lap"] != 2 or lo is None or hi is None or not all(lo <= m["frame"] < hi for m in la):
        problems.append(f"循环角度 1–8 不在第 2 圈（轨道相位 圈1 右手接撑 f{lo} … 圈3 左手单撑 f{hi}）：{[m['frame'] for m in la]}")
    if st[-1]["frame"] >= (ph.get("左手接撑（入圈）") or 0) + 40:
        problems.append(f"起步 S5 f{st[-1]['frame']} 离入圈（f{ph.get('左手接撑（入圈）')}）太远，核对标记")
    return j


def master_checks(a, problems):
    mp = os.path.join(a.render_root, "masters", NEW_ID, "layer-manifest.json")
    pp = os.path.join(a.render_root, "packages", NEW_ID, "package.json")
    if not os.path.isfile(mp): problems.append(f"缺正式母帧 masters/{NEW_ID}/layer-manifest.json"); return None, None
    if not os.path.isfile(pp): problems.append(f"缺正式成片包 packages/{NEW_ID}/package.json"); return None, None
    m, pk = jl(mp), jl(pp)
    if m.get("complete") is not True: problems.append(f"母帧不完整（complete={m.get('complete')}）")
    if [s.get("id") for s in m.get("skins", [])] != [SKIN]: problems.append(f"母帧皮肤 ≠ [{SKIN}]")
    if (m.get("profile") or {}).get("id") != "v5": problems.append("母帧 profile ≠ v5")
    F = json.loads(blob(FIELDS))
    rec = m.get("recipe") or {}
    if rec.get("path") != F["track"]["repoPath"] or rec.get("sha256") != F["track"]["sha256"]:
        problems.append(f"母帧 recipe {rec.get('path')} / {str(rec.get('sha256'))[:12]} 不是 Air Flare 定稿轨道（不是 render-airflare.mjs 渲的？）")
    if m.get("size") != 1080 or m.get("fps") != 30: problems.append(f"母帧 size/fps {m.get('size')}/{m.get('fps')} ≠ 1080/30")
    if m.get("loopFrames") != VIDEO_FRAMES: problems.append(f"母帧 loopFrames {m.get('loopFrames')} ≠ {VIDEO_FRAMES}")
    an = (m.get("v5") or {}).get("anim") or {}
    if (an.get("fps"), an.get("count"), an.get("step"), an.get("videoFrames")) != (120, 621, STEP, VIDEO_FRAMES):
        problems.append(f"母帧 v5.anim {an} ≠ 120/621/{STEP}/{VIDEO_FRAMES}")
    if pk.get("loopFrames", pk.get("framesUsed")) != m.get("loopFrames"): problems.append("成片包帧数 ≠ 母帧帧数")
    if (pk.get("flags") or {}).get("sampledOnly"): problems.append("成片包 sampledOnly")
    return m, pk


def media_file(kind, a, base, o, problems):
    i = NEW_ID; suffix = KINDS[kind]; rel = f"media/{i}/{PACK}/{i}.{suffix}"
    f = {k: None for k in o}
    f.update({"path": rel, "assetName": f"{i}.{suffix}", "downloadUrl": base + rel})
    if kind != "video": f["alpha"] = True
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
    if set(f) != set(o): problems.append(f"{i}.{kind}: 字段集合与 {PREV} 不同 {sorted(set(f) ^ set(o))}")
    ent = {"id": i, "kind": kind, "path": rel, "objectKey": None, "source": fp, "contentType": CTYPE[kind], "bytes": n, "sha256": h, "inCatalog": True}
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
    if sha(raw) != SRC_CATALOG_SHA: raise SystemExit(f"{PREV} catalog.json SHA 不符（base-r2-v29 不是线上 r2-v29）")
    if sha(sraw) != SRC_SEMANTIC_SHA: raise SystemExit(f"{PREV} catalog/catalog.json SHA 不符")
    if sha(devraw) != SRC_DEV_SHA: raise SystemExit("live-before/dev-pointer.json SHA 不符")
    F = json.loads(blob(FIELDS))
    tb = blob(F["track"]["repoPath"])
    if blob(F["track"]["repoPath"], F["track"]["sourceCommit"]) != tb: raise SystemExit("本分支轨道与 PR #45 091e9057 的 blob 不同（动作不准改）")
    cat, dev0 = json.loads(raw), json.loads(devraw)
    before = copy.deepcopy(cat)
    md = cat["mediaDistribution"]; base, prefix = md["baseUrl"], md["objectKeyPrefix"]
    tmpl = next(x for x in cat["actions"] if x["id"] == TEMPLATE_ID)
    problems, notes, receipts, plan = [], [], [], []
    old_ids = [x["id"] for x in cat["actions"]]
    if len(old_ids) != N_OLD or len(set(old_ids)) != N_OLD: problems.append(f"{PREV} 动作数 {len(old_ids)} ≠ {N_OLD}")
    if NEW_ID in old_ids: problems.append(f"{NEW_ID} 已在 {PREV}")
    if F["id"] != NEW_ID: problems.append(f"airflare-fields.json id {F['id']} ≠ {NEW_ID}")
    trk = track_checks(tb, F, problems)

    fps, frames, dur, cover_frame, window = 30, VIDEO_FRAMES, round(VIDEO_FRAMES / 30, 4), None, None
    if a.render_root:
        m, pk = master_checks(a, problems)
        if m is not None:
            frames, cover_frame, window = pk["loopFrames"], pk["keyframes"]["peak"], (m.get("v5") or {}).get("window")
            dur = round(frames / 30, 4)
    else:
        notes.append("草稿：无母帧，coverFrame 占位 = 中间帧"); cover_frame = VIDEO_FRAMES // 2

    T, M = F["track"], F["markers"]
    trel = f"media/{NEW_ID}/{PACK}/{NEW_ID}.track.json"
    track = {
        "format": "pose-studio-anim@v3", "skeleton": {"id": "v5", "model": "coach-v3r3-wristfix", "joints": JOINTS,
                                                     "rotation": "frames[].q[joint] = 局部四元数 [x,y,z,w]（与 V5 渲染页 move.js setFrame 相同读法）",
                                                     "rootPosition": "frames[].p = pelvis 位置（米）", "wristTwist": "运行时由 wristfix-r2 推算，轨道不含"},
        "path": trel, "downloadUrl": base + trel, "bytes": len(tb), "sha256": sha(tb), "contentType": "application/json",
        "fps": T["fps"], "frames": T["frames"], "durationSeconds": round(T["frames"] / T["fps"], 4), "laps": T["laps"], "revision": T["revision"] if "revision" in T else F["revision"],
        "camera": "cams.v0（轨道文件内）",
        "source": {"pr": T["sourcePr"], "branch": T["sourceBranch"], "commit": T["sourceCommit"], "path": T["repoPath"], "md5": T["md5"]},
        "markers": {"unit": "trackFrame", "fps": T["fps"],
                    "start": [{"id": x["id"], "frame": x["frame"]} for x in M["start"]],
                    "loopAngles": {"lap": M["loopAngles"]["lap"], "points": [{"id": x["id"], "frame": x["frame"]} for x in M["loopAngles"]["points"]]},
                    "source": M["source"], "reviewStatus": "user-specified-frames"},
        "phases": [{"name": p["n"], "frame": p["f"]} for p in trk.get("phases") or []],
        "videoMapping": {"videoFps": 30, "trackFramesPerVideoFrame": STEP, "videoFrames": frames, "note": "成片 = 轨道 0.5x：视频帧 k = 轨道帧 2k"},
    }
    act = {
        "id": NEW_ID, "nameZh": F["nameZh"], "nameEn": F["nameEn"],
        "rhythm": {"fps": fps, "frames": frames, "durationSeconds": dur, "coverFrame": cover_frame, "policy": "pose-hub-v5-breaking-track-0.5x",
                   "videoLoopIsTrainingDose": False},
        "source": {"branch": RENDER_BRANCH, "commit": a.source_commit, "renderScript": RENDER_SCRIPT,
                   "track": {"path": T["repoPath"], "sha256": T["sha256"], "commit": T["sourceCommit"]},
                   "mediaSet": os.path.basename(os.path.normpath(a.render_root)) if a.render_root else "pending-render",
                   "model": "coach-v3r3-wristfix@v5-toon + hair spiky + fx.js（tools/v5/breaking/move.html，无 crotchfix）", "window": window},
        "revision": f"{NEW_ID}-{PACK}", "state": "ready-test-unreviewed", "reviewed": False, "releaseEligible": False, "family": NEW_ID,
        "trainingDefinitionComplete": False,
        "trainingSemantics": {"status": "partial-track-only-unreviewed", "reviewed": False, "releaseEligible": False, "batchId": "airflare-r2-v30",
                              "definitionComplete": False, "missingRequiredFields": F["missingRequiredFields"], "unknownFields": [],
                              "evidence": [{"path": "tools/airflare-r2-v30/publish/airflare-fields.json", "sha256": sha(blob(FIELDS))},
                                           {"path": T["repoPath"], "sha256": T["sha256"]}],
                              "videoLoopIsTrainingDose": False},
        "sourceRevision": f"{NEW_ID}-{F['revision']}", "mediaRevision": PACK, "packRevision": PACK, "repairReason": REPAIR_NEW,
        "files": {}, "qa": {"report": {"path": f"qa/{NEW_ID}/{PACK}/export-check.json", "bytes": None, "sha256": None}, "metrics": {"status": "pending-export"}},
        "availableForApp": True, "availableForTraining": False,
        "reviewStatus": "ai-draft-name-track-user-markers-needs-user-review", "assetStatus": "pending-export",
        "motionTrack": track, "status": "active",
    }
    for kind in KINDS:
        f, ent = media_file(kind, a, base, tmpl["files"][kind], problems)
        act["files"][kind] = f
        if ent:
            ent["objectKey"] = prefix + ent["path"]; plan.append(ent); receipts.append({k: ent[k] for k in ent if k != "source"})
    # 轨道对象（只在定稿时写入 $P；字节 = 仓库 blob）
    tent = {"id": NEW_ID, "kind": "track", "path": trel, "objectKey": prefix + trel, "source": os.path.join(a.media_root, trel) if a.media_root else None,
            "contentType": "application/json", "bytes": len(tb), "sha256": sha(tb), "inCatalog": True}

    # ---- 追加
    cat["actions"] = cat["actions"] + [act]
    cat["latestOverrides"][NEW_ID] = act["sourceRevision"]
    cat["totalCount"] = cat["readyCount"] = len(cat["actions"])
    if cat["pendingCount"] != 0 or cat["readyCount"] + cat["pendingCount"] != cat["totalCount"]: problems.append("readyCount/pendingCount 不一致")
    ts = cat["trainingSemantics"]
    ts["updatedActionIds"] = ts["updatedActionIds"] + [NEW_ID]; ts["updatedActionCount"] = len(ts["updatedActionIds"])
    ts["incompleteActionIds"] = ts["incompleteActionIds"] + [NEW_ID]
    if ts["definitionCompleteCount"] != N_OLD or len(ts["definitionCompleteIds"]) != N_OLD: problems.append("definitionComplete 计数 ≠ 295")
    # ---- 旧 295 个逐字节不变
    stat = {"untouched": 0}
    for x, y in zip(cat["actions"], before["actions"]):
        if x["id"] != y["id"]: problems.append(f"动作顺序变了 {x['id']} ≠ {y['id']}"); continue
        if dump(x) != dump(y): problems.append(f"{y['id']}: {PREV} 旧动作被改动")
        else: stat["untouched"] += 1
    # 路径唯一、上传对象全是 r2-v30 新键、不与已有对象重名
    seen = set()
    for x in cat["actions"]:
        for f in list(x["files"].values()) + ((x.get("voice") or {}).get("files") or []):
            if f["path"] in seen: problems.append(f"重复路径 {f['path']}")
            seen.add(f["path"])
            if f["downloadUrl"] != base + f["path"]: problems.append(f"downloadUrl 不符 {f['path']}")
    if trel in seen: problems.append(f"轨道路径与已有文件重名 {trel}")
    for e in plan + [tent]:
        if not re.match(rf"^media/{re.escape(NEW_ID)}/{PACK}/", e["path"]): problems.append(f"{e['path']} 不是 {PACK} 新键")
    if a.media_root and len(plan) != 3: problems.append(f"成片 {len(plan)} ≠ 3")

    # ---- 顶层
    md.update({"mediaFiles": sum(len(x["files"]) for x in cat["actions"]),
               "mediaBytes": sum(f["bytes"] or 0 for x in cat["actions"] for f in x["files"].values()),
               "motionTrackFiles": 1, "motionTrackBytes": len(tb), "version": f"posehub-app-pack-{PACK}",
               "note": f"{PACK}：{PREV} 为基线（{N_OLD} 个动作、语音、semantic catalog 全部不变）+ 追加 空中托马斯 Air Flare breaking-airflare 1 个"
                       f"（PR #45 定稿 r7 轨道 + 教学标记在 motionTrack，轨道文件 media/{NEW_ID}/{PACK}/{NEW_ID}.track.json；V5 v5-toon 成片 media/{NEW_ID}/{PACK}/；"
                       f"训练说明待补：不进动作库 / AI 教练 / 训练播放器；无语音）。名称为 AI 草稿未审"})
    cat["sourceRuns"] = cat["sourceRuns"] + [{"batch": os.path.basename(os.path.normpath(a.render_root)) if a.render_root else "pending-render",
                                              "commit": a.source_commit, "selectedActions": 1,
                                              "replaces": f"none ({PREV} unchanged) + 1 new id breaking-airflare (V5 toon track render, PR #45 r7)"}]
    cat["pack"], cat["id"], cat["sourceCommit"], cat["previousPack"] = PACK, f"app-pack-{PACK}", a.source_commit, PREV
    sem_bytes = sraw   # semantic catalog 逐字节沿用 r2-v29（新动作训练说明待补，不进 canonical drills）
    for k in set(cat) | set(before):
        if k not in TOP_CHANGED and cat.get(k) != before.get(k): problems.append(f"顶层字段 {k} 被改动")
    for k in set(md) | set(before["mediaDistribution"]):
        if k not in MD_CHANGED and md.get(k) != before["mediaDistribution"].get(k): problems.append(f"mediaDistribution.{k} 被改动")
    for k in set(ts) | set(before["trainingSemantics"]):
        if k not in TS_CHANGED and ts.get(k) != before["trainingSemantics"].get(k): problems.append(f"trainingSemantics.{k} 被改动")
    if cat["semanticCatalog"] != before["semanticCatalog"]: problems.append("semanticCatalog 引用被改动")
    for k, v in before["latestOverrides"].items():
        if cat["latestOverrides"].get(k) != v: problems.append(f"latestOverrides.{k} 被改动")
    if cat["voiceCommon"] != before["voiceCommon"]: problems.append("voiceCommon 被改动")

    report = {"pack": PACK, "from": PREV, "fromCatalogSha256": SRC_CATALOG_SHA, "renderBranch": RENDER_BRANCH, "renderScript": RENDER_SCRIPT,
              "skin": SKIN, "mediaPrefix": prefix, "catalogPrefix": f"pack/{PACK}/", "sourceCommit": a.source_commit,
              "actions": len(cat["actions"]), "replaced": [], "newActions": [NEW_ID], "untouched": stat["untouched"],
              "track": {k: track[k] for k in ("path", "bytes", "sha256", "fps", "frames")}, "markers": track["markers"],
              "minSdk": dev0.get("min_sdk"), "notes": notes, "problems": problems, "channelsGenerated": [], "pointersUntouched": True,
              "semanticUnchanged": True, "voiceFilesAdded": 0}
    os.makedirs(os.path.join(a.out, "catalog"), exist_ok=True)
    if a.draft:
        cb = dump(cat); open(os.path.join(a.out, "catalog.draft.json"), "wb").write(cb)
        open(os.path.join(a.out, "catalog", "catalog.json"), "wb").write(sem_bytes)
        report.update({"draft": True, "problemCount": len(problems), "catalogDraft": {"bytes": len(cb), "sha256": sha(cb)}})
        open(os.path.join(a.out, "report.json"), "wb").write(dump(report))
        print(json.dumps({"ok": not problems, "draft": True, "actions": len(cat["actions"]), "new": 1, "untouched": stat["untouched"],
                          "catalogDraftBytes": len(cb), "problems": problems[:30], "problemCount": len(problems)}, ensure_ascii=False))
        sys.exit(1 if problems else 0)
    report["problemCount"] = len(problems)
    if problems:
        open(os.path.join(a.out, "report.json"), "wb").write(dump(report))
        print("\n".join(problems[:100])); print(json.dumps({"ok": False, "error": f"{len(problems)} 个问题，未写目录", "problemCount": len(problems)}, ensure_ascii=False)); sys.exit(1)
    tp = tent["source"]; os.makedirs(os.path.dirname(tp), exist_ok=True)
    if os.path.exists(tp) and rd(tp) != tb: raise SystemExit(f"{tp} 已存在且与轨道原字节不同，停下（不覆盖）")
    open(tp, "wb").write(tb)
    plan.append(tent); receipts.append({k: tent[k] for k in tent if k != "source"})
    cb = dump(cat)
    ptr = dict(dev0)
    ptr.update({"pack": PACK, "catalog": CAT_BASE + "catalog.json", "catalog_sha256": sha(cb), "catalog_bytes": len(cb), "published_at": a.published_at})
    validate_catalog_pointer(ptr)
    if {k: v for k, v in ptr.items() if k not in PTR_CHANGED} != {k: v for k, v in dev0.items() if k not in PTR_CHANGED}: raise SystemExit("预览指针其他键被改动")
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
        if e["objectKey"].startswith("pack/channels/"): raise SystemExit("plan.json 里出现了渠道指针（不允许）")
    if os.path.isdir(os.path.join(a.out, "channels")): raise SystemExit(f"{a.out}/channels 目录存在（本发布不生成任何指针），停下")
    open(os.path.join(a.out, "plan.json"), "wb").write(dump(plan))
    print(json.dumps({"ok": True, "problemCount": 0, "catalog": report["catalog"], "semantic": report["semantic"], "uploadFiles": len(plan),
                      "mediaFiles": 3, "trackFiles": 1, "new": 1, "untouched": stat["untouched"], "coverFrame": cover_frame, "window": window,
                      "notes": notes, "pointerPreview": {k: ptr[k] for k in ("pack", "catalog_sha256", "catalog_bytes")}}, ensure_ascii=False))


if __name__ == "__main__": main()
