#!/usr/bin/env python3
"""vision-fix-r1 正式发布：r2-v24 → r2-v25（hark-sk 2026-11-24 17:29 派单：只做准备；正式出片、上传、发 pack、切 dev 都等开哥批准、hark-sk 派卡）。
照抄 tools/legacy-fix-r2/publish/build_r2_v24.py（codex/legacy-fix-r2-publish c3ca6145，r2-v23 → r2-v24）的做法与核对，换成 vision-fix-r1 名单。

r2-v25 = 线上 r2-v24（285 个动作；2026-11-24 dev 指向它、beta/stable 仍 r2-v23）原样，只换 tools/vision-fix-r1/publish/actions-vfx.json 的 replaceOrder 20 个动作
（renderOrder 21 个都渲染 / 收包 / 导出过；其中 unchanged 1 个 h-good-morning 新渲染与 r2-v24 逐字节相同，改判沿用，见下）：
  - 20 个：files.video/cover/thumbnail 换成本次成片（成片包 = 名单里每个动作自己的渲染源 + 渲染器 + 参数，toon-r6 = d5df52f），
    新对象键 media/<id>/r2-v25/<id>.{rgb-alpha.mp4,cover.alpha.webp,thumbnail.alpha.webp}（只追加，不覆盖旧片）；随之改媒体出处字段 source / mediaRevision / revision / repairReason。
  - fixed 9 个另改：recipe（指向 catalog/production/vision-fix-r1/recipes）、sourceRevision、latestOverrides、rhythm（fps/帧数/时长取新母帧；
    coverFrame 只在 r2-v24 本来有这个键时更新为新成片包 peak）、trainingSemantics.evidence 里的配方条目。
  - toonOnly 12 个配方不变（= r2-v24 同一配方），rhythm 必须与 r2-v24 相同（只换 toon-r6 描边，不改动作）。
  - 没有文字改动：目录文字、voiceGuide、语音一律原样（voice_vfx.py 核对）。
  - 其余 265 个动作（含 unchanged 的 h-good-morning）、voiceCommon、taxonomy、状态标志逐字节不变（脚本逐个核对）。
  - unchanged（沿用）：目录条目 = r2-v24 原样，不进 plan.json、不上传。定稿时仍核：$R 里它的母帧是名单渲染器 / 配方 / d5df52f toon-r6（= 已审样片那次运行），
    导出目录 r2-v25 键下若有它的三个文件，必须与 r2-v24 旧片逐字节相同（不同 = 这片其实变了，拒绝）；没有就记一条备注。
  - 首帧（cover / thumbnail）与旧片逐字节相同：只对 toonOnly、且成片包 peak = r2-v24 rhythm.coverFrame（同一帧）时放行并记备注
    （依据：只换 toon-r6 描边、配方与动作不变，cover/thumbnail 只取 peak 这一帧，08-library.csv 显示该帧不在命中区间或命中但不改像素）；
    视频与旧片相同、fixed 的任何文件与旧片相同，一律拒绝。
  - 只生成 channels/dev.json（= 线上 dev 指针原样，只换 pack/catalog/catalog_sha256/catalog_bytes/published_at；min_sdk、plans 原样）
    和 channels/dev.rollback.json（= 线上 dev 指针原字节 = r2-v24，回滚用）。不生成 beta/stable。plan.json 里没有任何 pack/channels/ 键。

  # 干跑（沙箱/渲染机都可以，没有成片）：
  python tools/vision-fix-r1/publish/build_r2_v25.py --dry-run --out <dir> --source-commit <40 位>
  # 定稿（渲染机；D′ 停顿点：hark-sk 在话题里回复放行后才跑，--release 必填）：
  python tools/vision-fix-r1/publish/build_r2_v25.py --out F:/PoseHub-v3/app-pack/r2-v25 --source-commit <40 位> \
      --render-root <成片包目录 $R> --media-root F:/PoseHub-v3/app-pack/r2-v25 --release "<hark-sk 放行回复的时间与原文>"
定稿写 catalog.json、catalog/catalog.json、report.json、media-receipts.json、plan.json（上传清单：60 个成片 + 最后 4 个目录文件）、
channels/dev.json、channels/dev.rollback.json。有问题列出并拒绝写目录（退出码 1）。最后一行打印 JSON（ok、problemCount 等）。
"""
import argparse, copy, hashlib, json, os, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "tools", "app-pack"))
sys.path.insert(0, os.path.join(ROOT, "tools", "action-package-v3"))
from catalog_pointer import default_published_at, published_at, validate_catalog_pointer  # noqa: E402
sys.path.insert(0, HERE)
import gitbytes  # noqa: E402  仓库文件按 HEAD blob 原字节算 SHA（Windows CRLF 检出与 LF 检出同值）

PACK, PREV = "r2-v25", "r2-v24"
CAT_BASE = f"https://media.uuugk.win/pack/{PACK}/"
SRC = os.path.join(HERE, "base-r2-v24")
SRC_CATALOG_SHA = "71d0ba0ce429ee90dcbdc329758da3bf1345b012637b84f2f3bc07adbf4a8f4f"   # 线上 pack/r2-v24/catalog.json（5,936,416 B；2026-11-24 17:3x 只读：dev 指向它，beta/stable 仍 r2-v23）
SRC_SEMANTIC_SHA = "16f28ec156dd8500b3525747441f54ef85efaa2aab14fd9d5c3b61f6a118903c"  # 线上 pack/r2-v24/catalog/catalog.json（368,631 B）
SRC_DEV_SHA = "90a040015243337096e11e985c3f1a54848baf853dc567bd94b2715a4f0a24c2"       # 线上 pack/channels/dev.json 原字节（2026-11-24 17:3x 读，551 B，pack r2-v24）
RENDER_BRANCH = "codex/vision-fix-r1-publish"
ACTIONS = "actions-vfx.json"
TOON = "tools/v5/runtime/toon-r6.js"
SKIN = "v5-toon"
N_ACTIONS, N_PLAN = 285, 21
KINDS = {"video": "rgb-alpha.mp4", "cover": "cover.alpha.webp", "thumbnail": "thumbnail.alpha.webp"}
CTYPE = {"video": "video/mp4", "cover": "image/webp", "thumbnail": "image/webp"}
FLAGS = ("reviewed", "userAccepted", "releaseEligible", "state", "status", "availableForTraining", "availableForApp", "trainingDefinitionComplete")
# 与 SDK _definitionFields 同一张表（同 build_r2_v14/v18/v22）
DEFINITION_FIELDS = ["purpose", "category", "muscles", "muscleGroups", "equipment", "position", "unilateral", "level", "scenes",
                     "defaultDose", "doseRange", "cues", "primaryCue", "cautions", "contraindications", "alternative"]
MEDIA_FIELDS = {"files", "source", "mediaRevision", "revision", "repairReason"}
FIXED_FIELDS = MEDIA_FIELDS | {"recipe", "sourceRevision", "rhythm", "trainingSemantics"}
_UNUSED_TEXT_FIELDS = FIXED_FIELDS | {"nameZh", "nameEn", "purpose", "purposeEn", "cues", "cuesEn", "primaryCue", "cautions", "cautionsEn", "commonErrors",
                              "phases", "training", "defaultDose", "unilateral", "reviewStatus", "level", "activeMuscles", "synergistMuscles",
                              "startingSide", "poseHubText", "doseRange", "voiceGuide", "voice"}
FILE_KEYS_CHANGED = ("path", "assetName", "downloadUrl", "bytes", "sha256", "width", "height", "codec", "pixelFormat", "status")
TOP_CHANGED = ("pack", "id", "sourceCommit", "previousPack", "mediaDistribution", "sourceRuns", "semanticCatalog", "actions", "latestOverrides")
MD_CHANGED = ("version", "note", "mediaFiles", "mediaBytes", "voiceFiles", "voiceBytes")
REPAIR = "vision-fix-r1 视觉修复（新配方 {spec}；V5 v5-toon 重渲，toon-r6 伸膝描边修订，{cf}；渲染内容 {rs}；r2-v25 发布）"
REPAIR_TOON = "vision-fix-r1 伸膝描边修订（同一配方 V5 v5-toon 重渲，只换 toon-r6 描边；渲染源 {src}（r2-v24 母版归档）+ toon-r6 @ {rs}，{cf}；r2-v25 发布）"


def sha(b): return hashlib.sha256(b).hexdigest()
def rd(p):
    with open(p, "rb") as f: return f.read()
def jl(p):
    b = rd(p)
    for enc in ("utf-8-sig", "gbk"):   # Windows 上 compose.py 按本机编码写 package.json（同 build_r2_v22）
        try: return json.loads(b.decode(enc))
        except UnicodeDecodeError: continue
    raise SystemExit(f"无法解码 {p}")
def dump(o): return (json.dumps(o, ensure_ascii=False, indent=1) + "\n").encode()
def sha_lf(p): return sha(rd(p).replace(b"\r\n", b"\n"))   # spec 的 specSha256Lf 本来就按去 \r 定义，与检出行尾无关


def blob(p, rev="HEAD"):
    """仓库文件的 blob 原字节（配方、base-r2-v24 夹具、发布名单）：不读工作区字节，Windows CRLF 检出也是同一个 SHA；HEAD 的工作区有未提交改动就退出。
    名单动作的配方 / spec 按名单里该动作的渲染源提交取（toonOnly 的 r2 配方不在本分支里，在 db7454d / 81e8ce3）。"""
    try: return gitbytes.blob(p, rev)
    except gitbytes.BlobError as e: raise SystemExit(str(e))
def blob_sha(p, rev="HEAD"): return sha(blob(p, rev))
def spec_lf(p, rev): return sha(blob(p, rev).replace(b"\r\n", b"\n"))


def sha_file(p):
    h = hashlib.sha256(); n = 0
    with open(p, "rb") as f:
        for b in iter(lambda: f.read(1 << 20), b""): h.update(b); n += len(b)
    return h.hexdigest(), n


def probe(p):
    o = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height,codec_name,pix_fmt",
                        "-of", "json", p], capture_output=True, text=True)
    return (json.loads(o.stdout or "{}").get("streams") or [{}])[0]


def exec_phases(phases):
    if not phases: return ""
    return "; ".join(f"{p['id']}={p['seconds']:g}s" + (f"@{p['cue']}" if p.get("cue") else "") for p in phases)


def cf_text(cf):
    return f"裆部补丁 crotchfix-v5-{cf['version']}" if cf.get("version") else "无裆部补丁（与 r2-v24 同）"


def cf_ok(got, want):
    """母帧 manifest v5.crotchFix 与名单预期一致：absent = 没有这个键或 false；有版本 = 版本 + 权重 SHA 都相同。"""
    if not want.get("version"):
        return got is None or got is False or (isinstance(got, dict) and not got.get("version"))
    return isinstance(got, dict) and got.get("version") == want["version"] and got.get("patchSha256") == want["patchSha256"]


def same_as_prev(kind, is_fixed, peak, cover_frame):
    """新成片与 r2-v24 旧片逐字节相同时的判定：返回 None = 放行（记备注），否则返回问题原因。
    只放行 toonOnly 的 cover / thumbnail，且成片包 peak（cover/thumbnail 取帧）= r2-v24 rhythm.coverFrame：同一配方同一帧，
    只换 toon-r6 描边而这一帧像素不受影响时，导出器对同一帧像素出同样字节。视频必须变（toonOnly 渲染本来就是为了改描边）。"""
    if kind == "video": return "视频"
    if is_fixed: return "fixed 动作（新配方）"
    if cover_frame is None or peak is None: return "没有 coverFrame / peak，无法确认是同一帧"
    if peak != cover_frame: return f"成片包 peak {peak} ≠ {PREV} coverFrame {cover_frame}（不是同一帧）"
    return None


def check_unchanged(i, u, old, a, ent_a, TOON_OK):
    """改判沿用的动作：目录条目不动；核 $R 母帧 = 已审样片那次运行，导出目录里若有 r2-v25 文件必须与 r2-v24 逐字节相同。返回 (problems, notes)。"""
    pr, nt = [], []
    for k, f in old["files"].items():
        w = u["r2v24"]["files"].get(k) or {}
        if (f["path"], f["bytes"], f["sha256"]) != (w.get("path"), w.get("bytes"), w.get("sha256")): pr.append(f"{i}: 名单 unchanged 记录的 {PREV} {k} 与基线目录不同")
    if old["source"].get("renderCommit") != u["r2v24"]["renderCommit"] or old.get("mediaRevision") != u["r2v24"]["mediaRevision"]:
        pr.append(f"{i}: 名单 unchanged 记录的 {PREV} 出处与基线目录不同")
    if a.render_root:
        mp = os.path.join(a.render_root, "masters", i, "layer-manifest.json")
        if not os.path.isfile(mp): pr.append(f"{i}（沿用）: 缺 $R 母帧 masters/{i}/layer-manifest.json（应是 D 步收进的已审样片）")
        else:
            m = jl(mp)
            if (m.get("rendererSha256") or {}).get(TOON) not in TOON_OK: pr.append(f"{i}（沿用）: 母帧 toon-r6 不是 d5df52f 版本")
            if (m.get("recipe") or {}).get("sha256") != ent_a["recipeSha256"] or (m.get("recipe") or {}).get("path") != ent_a["recipe"]: pr.append(f"{i}（沿用）: 母帧配方不是名单配方")
            if (m.get("v5") or {}).get("entry") != ent_a["renderer"]: pr.append(f"{i}（沿用）: 母帧渲染器不是名单渲染器")
            if m.get("complete") is not True or m.get("loopFrames") != ent_a["frames"]: pr.append(f"{i}（沿用）: 母帧不完整或帧数不符")
            if not cf_ok((m.get("v5") or {}).get("crotchFix"), ent_a["crotchFix"]): pr.append(f"{i}（沿用）: 母帧裆部补丁与名单不同")
    if a.media_root:
        seen = []
        for kind, suffix in KINDS.items():
            fp = os.path.join(a.media_root, f"media/{i}/{PACK}/{i}.{suffix}")
            if not os.path.isfile(fp): continue
            h, n = sha_file(fp); o = old["files"][kind]
            if (h, n) != (o["sha256"], o["bytes"]): pr.append(f"{i}（沿用）: 导出的 {PACK} {kind} 与 {PREV} 旧片不同（{h[:12]} ≠ {o['sha256'][:12]}），这片其实变了，不能沿用")
            else: seen.append(kind)
        nt.append(f"{i}: 沿用 {PREV}（不换片、不上传）；导出目录里 {PACK} 键 {len(seen)}/3 个文件存在且与 {PREV} 逐字节相同" +
                  ("" if len(seen) == 3 else "（其余没导出，不影响）") + "；这些文件不进 plan.json")
    return pr, nt


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--out", required=True); ap.add_argument("--source-commit", required=True)
    ap.add_argument("--render-root"); ap.add_argument("--media-root")
    ap.add_argument("--published-at", type=published_at, default=default_published_at())
    ap.add_argument("--dry-run", "--draft", dest="draft", action="store_true")
    ap.add_argument("--release", help="定稿必填：hark-sk 看过 D 步总览后在话题里放行的回复（时间 + 原文）。写进 report.json 的 release")
    a = ap.parse_args()
    if not a.draft and not (a.render_root and a.media_root): raise SystemExit("定稿需要 --render-root --media-root")
    if not a.draft and not (a.release or "").strip():
        print(json.dumps({"ok": False, "error": "D′ 停顿点：没有 --release（hark-sk 看过总览、在话题里回复放行后，把放行回复的时间与原文填进 --release 再跑）；未写任何文件",
                          "awaitingRelease": True}, ensure_ascii=False)); sys.exit(2)
    if len(a.source_commit) != 40: raise SystemExit("--source-commit 要 40 位完整提交号")
    os.chdir(ROOT)
    raw, sraw, devraw = blob(os.path.join(SRC, "catalog.json")), blob(os.path.join(SRC, "catalog", "catalog.json")), blob(os.path.join(SRC, "dev-pointer.json"))
    if sha(raw) != SRC_CATALOG_SHA: raise SystemExit(f"{PREV} catalog.json SHA 不符（base-r2-v24 不是线上 r2-v24）")
    if sha(sraw) != SRC_SEMANTIC_SHA: raise SystemExit(f"{PREV} catalog/catalog.json SHA 不符")
    if sha(devraw) != SRC_DEV_SHA: raise SystemExit("base-r2-v24/dev-pointer.json SHA 不符")
    plan_a = json.loads(blob(os.path.join(HERE, ACTIONS)))
    RENDER_COMMIT = plan_a["render"]; RS = RENDER_COMMIT[:7]; TOON_SHA = plan_a["toonSha256"]
    if blob_sha(TOON, RENDER_COMMIT) != TOON_SHA: raise SystemExit("名单 toonSha256 与 d5df52f 的 toon-r6 不同")
    TOON_OK = gitbytes.eol_shas(gitbytes.blob(TOON, RENDER_COMMIT))   # 母帧记的是工作区字节 SHA：同一 blob 的 LF / CRLF 检出都算 d5df52f 版
    cat, sem, dev0 = json.loads(raw), json.loads(sraw), json.loads(devraw)
    before, sem_before = copy.deepcopy(cat), copy.deepcopy(sem)
    md = cat["mediaDistribution"]; base, prefix = md["baseUrl"], md["objectKeyPrefix"]
    allp = {x["id"]: x for x in plan_a["actions"]}
    unchanged = {u["id"]: u for u in plan_a.get("unchanged", [])}
    fixed = {x["id"]: x for x in plan_a["actions"] if x["kind"] == "fixed" and x["id"] not in unchanged}
    cfo = {x["id"]: x for x in plan_a["actions"] if x["kind"] == "toonOnly" and x["id"] not in unchanged}
    problems, notes, receipts, plan = [], [], [], []
    stat = {"actions": 0, "fixed": 0, "toonOnly": 0, "mediaFiles": 0, "mediaBytes": 0, "pendingExport": 0, "untouched": 0, "unchanged": 0, "sameAsPrevFrames": 0}
    ids = [x["id"] for x in cat["actions"]]
    if len(ids) != N_ACTIONS or len(set(ids)) != N_ACTIONS: problems.append(f"{PREV} 动作数 {len(ids)} ≠ {N_ACTIONS}")
    pids = set(fixed) | set(cfo)
    if len(allp) != N_PLAN or sorted(plan_a["renderOrder"]) != sorted(allp): problems.append(f"渲染名单 {len(allp)} 个 / renderOrder 与 actions 不同（应 {N_PLAN}）")
    if set(unchanged) - set(allp): problems.append(f"unchanged 里有不在名单的动作 {sorted(set(unchanged) - set(allp))}")
    for i in unchanged:
        if allp.get(i, {}).get("kind") != "toonOnly": problems.append(f"{i}: 只有 toonOnly 能改判沿用")
    if len(pids) + len(unchanged) != N_PLAN: problems.append(f"换片 {len(pids)} + 沿用 {len(unchanged)} ≠ {N_PLAN}")
    if plan_a.get("replaceOrder") != [i for i in plan_a["renderOrder"] if i not in unchanged]: problems.append("replaceOrder ≠ renderOrder 去掉 unchanged")
    if pids - set(ids): problems.append(f"名单里有 {PREV} 没有的动作 {sorted(pids - set(ids))}")
    drills = {d["id"]: d for d in sem["drills"]}
    old_paths = {f["path"] for x in before["actions"] for f in list(x["files"].values()) + (x.get("voice") or {}).get("files", [])}
    old_paths |= {f["path"] for f in before["voiceCommon"]["files"]}

    for act in cat["actions"]:
        i = act["id"]
        if i not in pids:
            stat["untouched"] += 1
            if i in unchanged:
                pr, nt = check_unchanged(i, unchanged[i], before["actions"][ids.index(i)], a, allp[i], TOON_OK)
                problems += pr; notes += nt; stat["unchanged"] += 1
            continue
        old = before["actions"][ids.index(i)]
        is_fixed = i in fixed
        ent_a = fixed.get(i) or cfo.get(i)
        # ---- 配方（按该动作的渲染源提交取 blob）
        src = ent_a["source"]
        rp = ent_a["recipe"]; rsha = blob_sha(rp, src); rec = json.loads(blob(rp, src))
        if rsha != ent_a["recipeSha256"]: problems.append(f"{i}: 配方 SHA 与名单记录不同")
        if rec.get("spec") != ent_a["spec"]: problems.append(f"{i}: 配方 spec {rec.get('spec')} ≠ 名单 {ent_a['spec']}")
        if spec_lf(ent_a["spec"], src) != ent_a["specSha256Lf"]: problems.append(f"{i}: spec 与名单记录的 specSha256Lf 不同")
        if rec.get("specSha256Lf") not in (None, ent_a["specSha256Lf"]): problems.append(f"{i}: 配方 specSha256Lf 与 spec 文件不符")
        if is_fixed:
            if src != RENDER_COMMIT: problems.append(f"{i}: 修复配方渲染源 {src[:7]} ≠ {RS}")
            if rsha == old["recipe"]["sha256"]: problems.append(f"{i}: 修复动作配方与 {PREV} 相同")
            if blob_sha(rp) != rsha: problems.append(f"{i}: 本分支 {rp} 与渲染源 {src[:7]} 的配方不同")
        else:
            if rp != old["recipe"]["path"] or rsha != old["recipe"]["sha256"]: problems.append(f"{i}: toonOnly 配方与 {PREV} 目录配方不同")
            if old["source"]["spec"]["path"] != ent_a["spec"]: problems.append(f"{i}: 名单 spec {ent_a['spec']} ≠ {PREV} 目录 {old['source']['spec']['path']}")
            if old["source"].get("renderCommit") != src: problems.append(f"{i}: 渲染源 {src[:7]} ≠ {PREV} 母版 {old['source'].get('renderCommit')}")
        # ---- 正式母帧 / 成片包
        model, pk = None, None
        if a.render_root:
            mp = os.path.join(a.render_root, "masters", i, "layer-manifest.json")
            pp = os.path.join(a.render_root, "packages", i, "package.json")
            if not os.path.isfile(mp): problems.append(f"{i}: 缺正式母帧 masters/{i}/layer-manifest.json"); continue
            if not os.path.isfile(pp): problems.append(f"{i}: 缺正式成片包 packages/{i}/package.json"); continue
            m, pk = jl(mp), jl(pp)
            if m.get("complete") is not True: problems.append(f"{i}: 母帧不完整（complete={m.get('complete')}）")
            if [s.get("id") for s in m.get("skins", [])] != [SKIN]: problems.append(f"{i}: 母帧皮肤 ≠ [{SKIN}]")
            if (m.get("profile") or {}).get("id") != "v5": problems.append(f"{i}: 母帧 profile ≠ v5")
            if (m.get("recipe") or {}).get("sha256") != rsha or (m.get("recipe") or {}).get("path") != rp: problems.append(f"{i}: 母帧配方与名单配方不同（不是这次的成片？）")
            if (m.get("v5") or {}).get("entry") != ent_a["renderer"]: problems.append(f"{i}: 母帧渲染器 {(m.get('v5') or {}).get('entry')} ≠ 名单 {ent_a['renderer']}")
            if (m.get("rendererSha256") or {}).get(TOON) not in TOON_OK: problems.append(f"{i}: 母帧 toon-r6 SHA ≠ d5df52f 的 toon-r6（描边没换？）")
            if m.get("size") != 1080 or m.get("fps") != 30: problems.append(f"{i}: 母帧 size/fps {m.get('size')}/{m.get('fps')} ≠ 1080/30")
            if m.get("loopFrames") != ent_a["frames"] or pk.get("loopFrames", pk.get("framesUsed")) != ent_a["frames"]:
                problems.append(f"{i}: 循环帧数 {m.get('loopFrames')} ≠ 名单 {ent_a['frames']}")
            cf = (m.get("v5") or {}).get("crotchFix")
            want = ent_a["crotchFix"]
            if not cf_ok(cf, want):
                problems.append(f"{i}: 母帧裆部补丁 {cf.get('version') if isinstance(cf, dict) else cf} ≠ 名单 {want['version'] or 'absent'}（权重 SHA 也要相同）")
            if (pk.get("flags") or {}).get("sampledOnly"): problems.append(f"{i}: 成片包 sampledOnly")
            model = m.get("productionModel")
            rh = act["rhythm"]
            if is_fixed:
                rh.update({"fps": m["fps"], "frames": m["loopFrames"], "durationSeconds": m["durationSeconds"]})
                if "coverFrame" in rh: rh["coverFrame"] = pk["keyframes"]["peak"]   # 只更新 r2-v24 里本来就有的键，不新增
            else:
                if m.get("fps") != rh.get("fps"): problems.append(f"{i}: 母帧 fps {m.get('fps')} ≠ {PREV} {rh.get('fps')}")
                if abs(float(m.get("durationSeconds") or 0) - float(rh.get("durationSeconds") or 0)) > 1e-6:
                    problems.append(f"{i}: 母帧时长 {m.get('durationSeconds')} ≠ {PREV} {rh.get('durationSeconds')}（只换描边不该变）")
                if m.get("loopFrames") != rh.get("frames"): problems.append(f"{i}: 循环帧数 {m.get('loopFrames')} ≠ {PREV} {rh.get('frames')}")
        if isinstance(model, dict): model = f"{model.get('profile')}@{model.get('version')}"
        cfv = ent_a["crotchFix"]["version"]; cfname = f"crotchfix-v5-{cfv}" if cfv else "no crotchfix"
        model_s = model if isinstance(model, str) and model.startswith("coach-") else \
            f"coach-v3r3-wristfix@v5-toon (pose solved on {model or 'training-human-v3-armfix@0.1.0-r2'}; {cfname})"
        # ---- 媒体
        for kind, suffix in KINDS.items():
            o = old["files"][kind]
            rel = f"media/{i}/{PACK}/{i}.{suffix}"
            f = dict(o); f.update({"path": rel, "assetName": f"{i}.{suffix}", "downloadUrl": base + rel})
            if not a.media_root:
                f.update({"bytes": None, "sha256": None, "status": "pending-export"}); act["files"][kind] = f; stat["pendingExport"] += 1; continue
            fp = os.path.join(a.media_root, rel)
            if not os.path.isfile(fp) or os.path.getsize(fp) == 0: problems.append(f"缺文件或空文件 {rel}"); continue
            h, n = sha_file(fp)
            pr = probe(fp); w, hh = int(pr.get("width") or 0), int(pr.get("height") or 0)
            f.update({"bytes": n, "sha256": h, "width": w, "height": hh, "status": "ready"})
            if (w, hh) != (o["width"], o["height"]): problems.append(f"{rel}: 尺寸 {w}x{hh} ≠ {PREV} {o['width']}x{o['height']}")
            if kind == "video":
                f.update({"codec": pr.get("codec_name"), "pixelFormat": pr.get("pix_fmt")})
                if (f["codec"], f["pixelFormat"]) != (o["codec"], o["pixelFormat"]): problems.append(f"{rel}: 编码 {f['codec']}/{f['pixelFormat']} ≠ {PREV}")
            if h == o.get("sha256"):
                why = same_as_prev(kind, is_fixed, ((pk or {}).get("keyframes") or {}).get("peak"), old["rhythm"].get("coverFrame"))
                if why: problems.append(f"{rel}: 与 {PREV} 旧片字节完全相同（没换成新渲染？{why}不允许相同）")
                else:
                    stat["sameAsPrevFrames"] += 1
                    notes.append(f"{rel}: 与 {PREV} 旧片字节相同（toonOnly，取帧 peak = coverFrame {old['rhythm'].get('coverFrame')}，该帧像素不受 toon-r6 改动影响；视频已换新），仍写 {PACK} 新键")
            act["files"][kind] = f
            pe = {"id": i, "kind": kind, "path": rel, "objectKey": prefix + rel, "source": fp, "contentType": CTYPE[kind], "bytes": n, "sha256": h, "inCatalog": True}
            plan.append(pe); receipts.append({k: pe[k] for k in pe if k != "source"})
            stat["mediaFiles"] += 1; stat["mediaBytes"] += n
        # ---- 出处
        spec = ent_a["spec"] if is_fixed else old["source"]["spec"]["path"]
        act["source"] = {"branch": RENDER_BRANCH, "commit": a.source_commit, "renderCommit": src,
                         "spec": {"path": spec, "sha256": ent_a["specSha256Lf"]} if is_fixed else old["source"]["spec"],
                         "toon": {"path": TOON, "sha256": TOON_SHA, "commit": RENDER_COMMIT},
                         "mediaSet": os.path.basename(os.path.normpath(a.render_root)) if a.render_root else "pending-render", "model": model_s}
        act["mediaRevision"] = PACK; act["revision"] = f"{i}-{PACK}"
        act["repairReason"] = (REPAIR if is_fixed else REPAIR_TOON).format(rs=RS, src=src[:7], spec=os.path.basename(spec)[:-3], cf=cf_text(ent_a["crotchFix"]))
        if is_fixed:
            stat["fixed"] += 1
            old_rp = old["recipe"]["path"]
            act["recipe"] = {"path": rp, "sha256": rsha, "fingerprint": "sha256:" + rsha}
            act["sourceRevision"] = os.path.basename(spec)[:-3]
            cat["latestOverrides"][i] = act["sourceRevision"]
            hit = 0
            for ev in act.get("trainingSemantics", {}).get("evidence", []):
                if ev.get("path") == old_rp: ev["path"], ev["sha256"] = rp, rsha; hit += 1
            if hit != 1: problems.append(f"{i}: trainingSemantics.evidence 里旧配方 {old_rp} 出现 {hit} 次（应 1）")
        else:
            stat["toonOnly"] += 1
        stat["actions"] += 1

    # ---- 逐个核对：264 个不动；21 个只改允许的字段
    for x, y in zip(cat["actions"], before["actions"]):
        i = y["id"]
        if x["id"] != i: problems.append(f"动作顺序变了 {x['id']} ≠ {i}"); continue
        if i not in pids:
            if dump(x) != dump(y): problems.append(f"{i}: 不在名单却被改动")
            continue
        allowed = FIXED_FIELDS if i in fixed else MEDIA_FIELDS
        ks = set(x) ^ set(y)
        if ks: problems.append(f"{i}: 字段集合变了 {sorted(ks)}")
        for k in set(x) | set(y):
            if k not in allowed and x.get(k) != y.get(k): problems.append(f"{i}: 不允许改的字段 {k} 被改动")
        for f in FLAGS:
            if x.get(f) != y.get(f): problems.append(f"{i}: 状态标志 {f} 被改动")
        if i not in fixed and x["rhythm"] != y["rhythm"]: problems.append(f"{i}: toonOnly 的 rhythm 被改动")
        if i in fixed and set(x["rhythm"]) != set(y["rhythm"]): problems.append(f"{i}: rhythm 键集合变了")
        if i in fixed:
            for k in ("execution", "executionStatus", "executionSource", "videoLoopIsTrainingDose", "policy"):
                if x["rhythm"].get(k) != y["rhythm"].get(k): problems.append(f"{i}: rhythm.{k} 被改动")
        for k in KINDS:
            if set(x["files"][k]) != set(y["files"][k]): problems.append(f"{i}: files.{k} 字段集合变了")
            for fk, fv in y["files"][k].items():
                if fk not in FILE_KEYS_CHANGED and x["files"][k].get(fk) != fv: problems.append(f"{i}: files.{k}.{fk} 被改动")
            if not x["files"][k]["path"].startswith(f"media/{i}/{PACK}/"): problems.append(f"{i}.{k} 不是 {PACK} 新键")
        if x.get("voice") != y.get("voice") or x.get("voiceGuide") != y.get("voiceGuide"): problems.append(f"{i}: 语音被改动（本次没有文字改动）")
    # semantic catalog：drills 一律不改（没有文字改动）
    if dump(sem["drills"]) != dump(sem_before["drills"]): problems.append("semantic catalog drills 被改动")
    for act in cat["actions"]:
        d = drills.get(act["id"])
        if d is None: problems.append(f"{act['id']}: semantic catalog 没有这个 drill"); continue
        if act["nameZh"] != d["name"]["zh"]: problems.append(f"{act['id']}: nameZh 与 semantic catalog 不一致")
        for f in DEFINITION_FIELDS:
            if f in act and act[f] != d.get(f): problems.append(f"{act['id']}: {f} 与 semantic catalog 不一致")
    # 路径
    seen = set()
    for act in cat["actions"]:
        for f in list(act["files"].values()) + ((act.get("voice") or {}).get("files") or []):
            if f["path"] in seen: problems.append(f"重复路径 {f['path']}")
            seen.add(f["path"])
            if f["downloadUrl"] != base + f["path"]: problems.append(f"downloadUrl 不符 {f['path']}")
    for e in plan:
        if e["path"] in old_paths: problems.append(f"上传对象与 {PREV} 已有对象重名 {e['path']}（只追加，不覆盖）")
        if not e["path"].startswith(f"media/{e['id']}/{PACK}/"): problems.append(f"{e['path']} 不是 {PACK} 新成片键")
    if a.media_root and stat["mediaFiles"] != 3 * len(pids): problems.append(f"成片 {stat['mediaFiles']} ≠ {3 * len(pids)}")

    # ---- 顶层
    allv = cat["voiceCommon"]["files"] + [f for x in cat["actions"] for f in (x.get("voice") or {}).get("files", [])]
    md.update({"mediaFiles": sum(len(x["files"]) for x in cat["actions"]),
               "mediaBytes": sum(f["bytes"] or 0 for x in cat["actions"] for f in x["files"].values()),
               "voiceFiles": len(allv), "voiceBytes": sum(f["bytes"] or 0 for f in allv), "version": f"posehub-app-pack-{PACK}",
               "note": f"{PACK}：{PREV} 为基线，vision-fix-r1 换 {len(pids)} 个动作的成片（新配方 {len(fixed)} + 只换 toon-r6 伸膝描边 {len(cfo)}；成片 media/<id>/{PACK}/），"
                       f"文字、语音不变；其余 {N_ACTIONS - len(pids)} 个动作、共用词原样沿用 {PREV}。只切 dev 渠道"})
    rsrc = {}
    for i in plan_a["renderOrder"]:
        if i in pids: rsrc[allp[i]["source"][:7]] = rsrc.get(allp[i]["source"][:7], 0) + 1
    cat["sourceRuns"] = cat["sourceRuns"] + [{"batch": os.path.basename(os.path.normpath(a.render_root)) if a.render_root else "pending-render",
                                              "commit": RENDER_COMMIT, "selectedActions": stat["actions"],
                                              "renderSources": rsrc,
                                              "replaces": f"{PREV} media of {len(pids)} vision-fix-r1 actions (V5 toon, toon-r6 knee outline revision @ {RS}; {len(fixed)} vision-fix-r1 recipes + {len(cfo)} toon-only re-renders from their r2-v24 archive sources)"}]
    cat["pack"], cat["id"], cat["sourceCommit"], cat["previousPack"] = PACK, f"app-pack-{PACK}", a.source_commit, PREV
    sem["source"].update({"pack": PACK, "previousPack": PREV, "commit": a.source_commit})
    sem["generatedAt"] = a.published_at
    sem_bytes = dump(sem); cat["semanticCatalog"].update({"bytes": len(sem_bytes), "sha256": sha(sem_bytes)})
    for k in set(cat) | set(before):
        if k not in TOP_CHANGED and cat.get(k) != before.get(k): problems.append(f"顶层字段 {k} 被改动")
    for k in set(md) | set(before["mediaDistribution"]):
        if k not in MD_CHANGED and md.get(k) != before["mediaDistribution"].get(k): problems.append(f"mediaDistribution.{k} 被改动")
    if {k: v for k, v in cat["semanticCatalog"].items() if k not in ("bytes", "sha256")} != \
       {k: v for k, v in before["semanticCatalog"].items() if k not in ("bytes", "sha256")}: problems.append("semanticCatalog 除 bytes/sha256 外被改动")
    for k in set(sem) | set(sem_before):
        if k in ("source", "generatedAt", "drills"): continue
        if sem.get(k) != sem_before.get(k): problems.append(f"semantic catalog {k} 被改动")
    for k, vv in before["latestOverrides"].items():
        if k not in fixed and cat["latestOverrides"].get(k) != vv: problems.append(f"latestOverrides.{k} 被改动")
    if cat["voiceCommon"] != before["voiceCommon"]: problems.append("voiceCommon 被改动")

    report = {"pack": PACK, "from": PREV, "fromCatalogSha256": SRC_CATALOG_SHA, "renderBranch": RENDER_BRANCH, "renderCommit": RENDER_COMMIT,
              "renderSources": rsrc, "toonSha256": TOON_SHA, "sampleQa": plan_a["sampleQa"],
              "skin": SKIN, "crotchfix": plan_a["counts"]["crotchFix"], "mediaPrefix": prefix, "catalogPrefix": f"pack/{PACK}/", "sourceCommit": a.source_commit,
              "actions": len(cat["actions"]), "replaced": [i for i in plan_a["renderOrder"] if i in pids], "untouched": stat["untouched"],
              "unchanged": [{"id": i, "from": u["from"], "reason": u["reason"]} for i, u in unchanged.items()], "stats": stat,
              "minSdk": dev0.get("min_sdk"), "notes": notes, "problems": problems,
              "channelsGenerated": ["channels/dev.json"], "betaStableUntouched": True,
              "release": None if a.draft else {"by": "hark-sk", "text": a.release.strip(), "gate": "D′ 停顿点（总览 qa/vision-fix-r1-publish）"}}
    os.makedirs(os.path.join(a.out, "catalog"), exist_ok=True)
    if a.draft:
        cb = dump(cat); open(os.path.join(a.out, "catalog.draft.json"), "wb").write(cb)
        open(os.path.join(a.out, "catalog", "catalog.json"), "wb").write(sem_bytes)
        report.update({"draft": True, "problemCount": len(problems), "catalogDraft": {"bytes": len(cb), "sha256": sha(cb)}})
        open(os.path.join(a.out, "report.json"), "wb").write(dump(report))
        print(json.dumps({"ok": not problems, "dryRun": True, "actions": len(cat["actions"]), "replaced": stat["actions"], "untouched": stat["untouched"],
                          "unchanged": sorted(unchanged),
                          "fixed": stat["fixed"], "toonOnly": stat["toonOnly"], "stats": stat, "notes": notes, "problems": problems[:30], "problemCount": len(problems)}, ensure_ascii=False))
        sys.exit(1 if problems else 0)
    report["problemCount"] = len(problems)
    if problems:
        open(os.path.join(a.out, "report.json"), "wb").write(dump(report))
        print("\n".join(problems[:100])); print(json.dumps({"ok": False, "error": f"{len(problems)} 个问题，未写目录", "problemCount": len(problems)}, ensure_ascii=False)); sys.exit(1)
    cb = dump(cat)
    ptr = dict(dev0)   # 线上 dev 指针原样（min_sdk、plans…），只换这 5 个键
    ptr.update({"pack": PACK, "catalog": CAT_BASE + "catalog.json", "catalog_sha256": sha(cb), "catalog_bytes": len(cb), "published_at": a.published_at})
    validate_catalog_pointer(ptr)
    if {k: v for k, v in ptr.items() if k not in ("pack", "catalog", "catalog_sha256", "catalog_bytes", "published_at")} != \
       {k: v for k, v in dev0.items() if k not in ("pack", "catalog", "catalog_sha256", "catalog_bytes", "published_at")}: raise SystemExit("dev 指针其他键被改动")
    ptr_b = (json.dumps(ptr, ensure_ascii=False, indent=2) + "\n").encode()
    open(os.path.join(a.out, "catalog.json"), "wb").write(cb); open(os.path.join(a.out, "catalog", "catalog.json"), "wb").write(sem_bytes)
    os.makedirs(os.path.join(a.out, "channels"), exist_ok=True)
    open(os.path.join(a.out, "channels", "dev.json"), "wb").write(ptr_b)
    open(os.path.join(a.out, "channels", "dev.rollback.json"), "wb").write(devraw)
    open(os.path.join(a.out, "media-receipts.json"), "wb").write(dump(receipts))
    report.update({"catalog": {"bytes": len(cb), "sha256": sha(cb)}, "semantic": {"bytes": len(sem_bytes), "sha256": sha(sem_bytes)},
                   "receipts": {"files": len(receipts), "totalBytes": sum(r["bytes"] for r in receipts)}, "pointer": ptr,
                   "pointerFile": {"bytes": len(ptr_b), "sha256": sha(ptr_b)}, "rollback": {"bytes": len(devraw), "sha256": sha(devraw), "pack": dev0.get("pack")}})
    open(os.path.join(a.out, "report.json"), "wb").write(dump(report))
    for nme in ("catalog.json", "catalog/catalog.json", "report.json", "media-receipts.json"):
        b = rd(os.path.join(a.out, nme))
        plan.append({"id": None, "kind": "catalog", "path": nme, "objectKey": f"pack/{PACK}/{nme}", "source": os.path.join(a.out, nme),
                     "contentType": "application/json", "bytes": len(b), "sha256": sha(b)})
    for e in plan:
        if e["objectKey"].startswith("pack/channels/"): raise SystemExit("plan.json 里出现了渠道指针（不允许；dev 指针在 G 步单独写）")
    open(os.path.join(a.out, "plan.json"), "wb").write(dump(plan))
    print(json.dumps({"ok": True, "problemCount": 0, "release": report["release"], "catalog": report["catalog"], "semantic": report["semantic"], "uploadFiles": len(plan),
                      "mediaFiles": stat["mediaFiles"], "voiceFiles": 0, "replaced": stat["actions"], "untouched": stat["untouched"],
                      "unchanged": sorted(unchanged), "sameAsPrevFrames": stat["sameAsPrevFrames"], "notes": notes,
                      "pointer": ptr}, ensure_ascii=False))


if __name__ == "__main__": main()
