#!/usr/bin/env python3
"""Flare 练前热身 r5：pack r2-v31 → r2-v32，只换 t-wall-leg-arc-swing（面墙画弧摆腿）的成片（r5 圆弧，RENDER 5562c4b）。
依据：开哥 2026-11-29 02:55 主聊天：「你把这个动作优化以后，然后更新到我们动作库，然后推进…」—— 改动作、出样片、自审、正式渲染、发新 pack、切 dev。
做法：只换成片 = 照抄 tools/vision-fix-r1/publish/build_r2_v25.py 的「fixed」规则（换 files / source / mediaRevision / revision / repairReason，
配方改过所以另换 recipe / rhythm / trainingSemantics.evidence 里的配方 SHA）；基线 / 指针预览 / 只追加核对照抄 tools/flare-warmup-r2-v31/publish/build_r2_v31.py。

r2-v32 = 线上 r2-v31（300 个动作；catalog sha b4335b96…，6,299,808 B；2026-11-29 03:2x 读，dev 指向它、beta / stable 仍 r2-v30）
  - 299 个动作逐字节不变（含热身 r4 另 3 个：t-high-plank-back-kick、glute-max-A-straight-line、t-prone-straight-leg-raise —— 正式渲染
    produce.mjs --final 不接受 --only，4 个都重出了，但那 3 个配方 / spec 与 c630af2 逐字节相同，本脚本只核它们的母帧，**不导出、不上传**，目录条目沿用 r2-v31）；
  - t-wall-leg-arc-swing：files 换成 media/t-wall-leg-arc-swing/r2-v32/ 新成片（只追加，不覆盖 r2-v31 旧片）；source（branch codex/flare-warmup-r5、
    renderCommit 5562c4b、spec SHA、mediaSet）、mediaRevision、revision、repairReason 换新；recipe（同路径，新 SHA）与 trainingSemantics.evidence 里的配方 SHA 换新；
    rhythm 的 fps / frames / durationSeconds / coverFrame 取新母帧 / 成片包（execution 等不变）。
  - **语音不重合成**：文字稿 catalog/production/flare-warmup-r4/text/t-wall-leg-arc-swing.json 自 c630af2 起逐字节没改（r5 只改 spec / 配方 / actions.json 的 item、plans
    说明），目录里所有口播句（name / primaryCue / 三句相位 / voiceGuide 自写句，中英 14 段）与文字稿逐字相同 → voice / voiceGuide 原样沿用 r2-v31 的对象键
    voice/t-wall-leg-arc-swing/r2-v31/…（本脚本逐句核：文字稿改过、或目录语音文字与文字稿不同 → 拒绝，要先重合成）。
  - 目录文字不变（poseHubText / cues / phases / training 全取同一份文字稿）。actions.json 的 plans 说明改了，但它不进目录（r2-v31 也没有用它）。
  - semantic catalog（catalog/catalog.json）drills 逐字节不变，只更新 source.pack / previousPack / commit 与 generatedAt（同 r2-v25 / r2-v31）。
plans：**不发新 plans**。flare-plans-r5（40,530 B，sha 319e497a…）里这一项的 voiceCue「腿伸直、脚背绷直，从左前上方画大弧到右侧高处」= 文字稿主要领原句，没变；
  min_catalog_pack r2-v31 —— SDK（1.0.2 / 1.0.3 / 1.0.3-detail / 1.0.4 同一套）comparePoseHubPacks 按 r<系列>-v<号> 数字比较，r2-v32 ≥ r2-v31 → 兼容；
  计划口播清单仍 flare-plan-voice-r4（191,599 B，sha 4d237b25…）。新指针的 plans 对象与线上 dev 原样相同（只换目录 5 个键）。
  本脚本核：base-plans-r5 = 线上 plans r5 原字节 = dev 指针 plans 的 sha / bytes；计划里每个 drill（含 trainingDrill / secondaryStretchDrill）都在 r2-v32 的 AI catalog。

**不生成任何渠道指针**（没有 channels/ 目录）。只写 pointer-preview.json（= 线上 dev 指针原样，只换 pack / catalog / catalog_sha256 / catalog_bytes / published_at；
plans 原样），给 SDK 本地预检当 dev 渠道用，不上传、不在 plan.json 里。仓库里的文字 / 配方 / 夹具一律按 HEAD 的 git blob 原字节取（gitbytes.py）。

  # 草稿（沙箱，没有成片）：
  python3 tools/flare-warmup-r2-v32/publish/build_r2_v32.py --out <dir> --source-commit <40 位> --draft
  # 定稿（渲染机）：
  python tools/flare-warmup-r2-v32/publish/build_r2_v32.py --out F:/PoseHub-v3/app-pack/r2-v32 --source-commit <40 位> \
      --render-root <正式渲染目录> --media-root F:/PoseHub-v3/app-pack/r2-v32
定稿写 catalog.json、catalog/catalog.json、report.json、media-receipts.json、plan.json、pointer-preview.json。
上传清单 plan.json：t-wall-leg-arc-swing 3 个成片 → 最后 4 个 pack/r2-v32/ 目录文件，共 7。有问题列出并拒绝写目录（退出码 1）。最后一行打印 JSON。
"""
import argparse, copy, hashlib, json, os, re, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "tools", "app-pack"))
from catalog_pointer import default_published_at, published_at, validate_catalog_pointer  # noqa: E402
sys.path.insert(0, HERE)
import gitbytes  # noqa: E402

PACK, PREV = "r2-v32", "r2-v31"
CAT_BASE = f"https://media.uuugk.win/pack/{PACK}/"
SRC = os.path.join(HERE, "base-r2-v31")
SRC_CATALOG_SHA = "b4335b961498db4d909d69dea7e3431c0e0dff4f3f32d1dce4b78d7400f26e62"   # 线上 pack/r2-v31/catalog.json（6,299,808 B）
SRC_SEMANTIC_SHA = "b96c4fc73fde224c7700b32dd18aae77fba69bb65195e43d95e2315dbefab483"  # 线上 pack/r2-v31/catalog/catalog.json（389,838 B）
SRC_DEV_SHA = "dcb48955e8d0b2810f0a8586e0b9cc0f3ac6ebf021ab698d5648920ea0ed812f"       # 线上 pack/channels/dev.json（2026-11-29 03:2x 读；r2-v31 + plans r5）
DEV_PTR = os.path.join(HERE, "live-before", "dev-pointer.json")
PLANS_SRC = os.path.join(HERE, "base-plans-r5", "flare-plans.json")
PLANS_SHA = "319e497a0a2c7202a8a456e0a1c48cf8b2b22b51c5efaa69a7365e33c8714a0e"         # 线上 pack/r2-v1/plans/flare-plans-r5/flare-plans.json（40,530 B）
PV_MANIFEST = os.path.join(HERE, "base-plans-r5", "flare-plan-voice-r4.manifest.json")
PV_SHA = "4d237b258566e01bb66f5fd86c35bc2191a0898e27c20fc8e42398326d68529e"            # 线上 flare-plan-voice-r4 manifest（191,599 B）
PLANS_VERSION, PLANS_MIN_PACK = "flare-plans-r5", "r2-v31"
TEXT_DIR = "catalog/production/flare-warmup-r4/text"
RECIPE_DIR = "catalog/production/flare-warmup-r4/recipes"
PLAN_PATH = "tools/flare-warmup-r4/actions.json"
PRODUCE = "tools/flare-warmup-r4/produce.mjs"
RENDER_BRANCH = "codex/flare-warmup-r5"
RENDER_COMMIT = "5562c4bef229edc3a290010466c591525e47a782"   # produce.mjs 的 RENDER（--final 渲染的内容，r5）
PREV_RENDER = "c630af2f1d56392ffcd1dd0e2914dd3873e4fcd9"     # r2-v31 里 4 个热身 r4 动作的渲染内容
SKIN = "v5-toon"
CROTCH = {"version": "r2", "patchSha256": "d9cba3010f778c5c499d9ed84242f107198e07ef6e3c4cafe5c4155a71016d5e"}
N_ACTIONS = 300
FIX_ID = "t-wall-leg-arc-swing"
WARMUP_IDS = ["t-wall-leg-arc-swing", "t-high-plank-back-kick", "glute-max-A-straight-line", "t-prone-straight-leg-raise"]   # 正式渲染 4 个（actions.json 顺序）
KEEP_IDS = [i for i in WARMUP_IDS if i != FIX_ID]
KINDS = {"video": "rgb-alpha.mp4", "cover": "cover.alpha.webp", "thumbnail": "thumbnail.alpha.webp"}
CTYPE = {"video": "video/mp4", "cover": "image/webp", "thumbnail": "image/webp"}
SPEC = {"video": (720, 1440, "h264", "yuv420p"), "cover": (640, 640), "thumbnail": (192, 192)}
FILE_KEYS_CHANGED = ("path", "assetName", "downloadUrl", "bytes", "sha256", "width", "height", "codec", "pixelFormat", "status")
FIXED_FIELDS = {"files", "source", "mediaRevision", "revision", "repairReason", "recipe", "rhythm", "trainingSemantics"}
RHYTHM_CHANGED = ("fps", "frames", "durationSeconds", "coverFrame")
FLAGS = ("reviewed", "userAccepted", "releaseEligible", "state", "status", "availableForTraining", "availableForApp", "trainingDefinitionComplete")
DEFINITION_FIELDS = ["purpose", "category", "muscles", "muscleGroups", "equipment", "position", "unilateral", "level", "scenes",
                     "defaultDose", "doseRange", "cues", "primaryCue", "cautions", "contraindications", "alternative"]
BASE_CLIPS = ["name", "primaryCue", "phase.start", "phase.peak", "phase.end"]
LANGS = ["zh", "en"]
VG_SECTIONS = (("set", "set"), ("reminders", "rem"), ("steps", "step"))
TOP_CHANGED = ("pack", "id", "sourceCommit", "previousPack", "mediaDistribution", "sourceRuns", "semanticCatalog", "actions")
MD_CHANGED = ("version", "note", "mediaBytes")
PTR_CHANGED = ("pack", "catalog", "catalog_sha256", "catalog_bytes", "published_at")
REPAIR = ("Flare 练前热身 r5：面墙画弧摆腿扫腿改成一条圆弧（钟摆 / 新月弧：左前上方 → 髋下偏前最低点 → 右侧高位，只在两端减速、不拐角）；"
          "V5 日漫 v5-toon，crotchfix-v5-r2；渲染内容 5562c4b（spec t-wall-leg-arc-swing，r2-v31 为 c630af2）；"
          "开哥 2026-11-29 02:55 要求弧线圆润并同意优化后更新动作库、只切 dev；文字与语音沿用 r2-v31")
_PACK_ORDER = re.compile(r"^r(\d+)-v(\d+)$")


def sha(b): return hashlib.sha256(b).hexdigest()
def rd(p):
    with open(p, "rb") as f: return f.read()
def jl(p):
    b = rd(p)
    for enc in ("utf-8-sig", "gbk"):   # Windows 上 compose.py 按本机编码写 package.json（同 build_r2_v27 / v31）
        try: return json.loads(b.decode(enc))
        except UnicodeDecodeError: continue
    raise SystemExit(f"无法解码 {p}")
def dump(o): return (json.dumps(o, ensure_ascii=False, indent=1) + "\n").encode()
def blob(p, rev="HEAD"):
    try: return gitbytes.blob(p, rev)
    except gitbytes.BlobError as e: raise SystemExit(str(e))
def jb(p): return json.loads(blob(p).decode("utf-8"))
def spec_lf(p, rev="HEAD"): return sha(blob(p, rev).replace(b"\r\n", b"\n"))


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


def spoken_lines(t):
    """文字稿 → 目录语音应读的句子 {(lang, clipId): text}（同 build_r2_v31：name / primaryCue / 三句相位 + voiceGuide 自写句 g.<sec>.<k>）。"""
    cues = t["cues"]; prim = [c for c in cues if c.get("primary")]
    if len(prim) != 1: raise SystemExit(f"{t.get('id')}: primary cue 数量 {len(prim)}")
    vs = {"name": t["name"], "primaryCue": prim[0]["text"], **{f"phase.{k}": t["phases"][k] for k in ("start", "peak", "end")}}
    out = {}
    for lang in LANGS:
        for c in BASE_CLIPS: out[(lang, c)] = vs[c][lang]
    g = t.get("voiceGuide") or {}
    for sec, short in VG_SECTIONS:
        for k, x in enumerate(g.get(sec) or []):
            if isinstance(x, dict) and "zh" in x and "en" in x and "key" not in x:
                for lang in LANGS: out[(lang, f"g.{short}.{k}")] = x[lang]
    return out


def master_checks(i, rp, rsha, a, problems):
    """正式母帧 / 成片包核对（同 build_r2_v31）。返回 (m, pk) 或 (None, None)。"""
    mp = os.path.join(a.render_root, "masters", i, "layer-manifest.json")
    pp = os.path.join(a.render_root, "packages", i, "package.json")
    if not os.path.isfile(mp): problems.append(f"{i}: 缺正式母帧 masters/{i}/layer-manifest.json"); return None, None
    if not os.path.isfile(pp): problems.append(f"{i}: 缺正式成片包 packages/{i}/package.json"); return None, None
    m, pk = jl(mp), jl(pp)
    if m.get("complete") is not True: problems.append(f"{i}: 母帧不完整（complete={m.get('complete')}）")
    if [s.get("id") for s in m.get("skins", [])] != [SKIN]: problems.append(f"{i}: 母帧皮肤 ≠ [{SKIN}]")
    if (m.get("profile") or {}).get("id") != "v5": problems.append(f"{i}: 母帧 profile ≠ v5")
    if (m.get("recipe") or {}).get("sha256") != rsha or (m.get("recipe") or {}).get("path") != rp:
        problems.append(f"{i}: 母帧配方与本分支配方不同（不是 {RENDER_COMMIT[:7]} 的正式渲染？）")
    if m.get("size") != 1080 or m.get("fps") != 30: problems.append(f"{i}: 母帧 size/fps {m.get('size')}/{m.get('fps')} ≠ 1080/30")
    if pk.get("loopFrames", pk.get("framesUsed")) != m.get("loopFrames"): problems.append(f"{i}: 成片包帧数 ≠ 母帧帧数")
    cf = (m.get("v5") or {}).get("crotchFix")
    if not (isinstance(cf, dict) and cf.get("version") == CROTCH["version"] and cf.get("patchSha256") == CROTCH["patchSha256"]):
        problems.append(f"{i}: 母帧裆部补丁 {cf} ≠ crotchfix-v5-{CROTCH['version']}（权重 SHA {CROTCH['patchSha256'][:8]}…）")
    if (pk.get("flags") or {}).get("sampledOnly"): problems.append(f"{i}: 成片包 sampledOnly（样片，不是 --final）")
    if not os.path.isdir(os.path.join(a.render_root, "packages", i, SKIN)): problems.append(f"{i}: 缺成片包皮肤目录 packages/{i}/{SKIN}/（导出器输入）")
    return m, pk


def render_json_check(a, problems):
    """<render-root>/_run/render.json：produce.mjs 写的 renderCommit 与 final（同一输出目录只接受同一提交、同一模式）。"""
    fj = os.path.join(a.render_root, "_run", "render.json")
    if not os.path.isfile(fj): problems.append("缺 _run/render.json（不是 produce.mjs 的输出目录？）"); return None
    r = jl(fj)
    if r.get("renderCommit") != RENDER_COMMIT: problems.append(f"render.json renderCommit {r.get('renderCommit')} ≠ {RENDER_COMMIT}")
    if r.get("final") is not True: problems.append(f"render.json final = {r.get('final')}（样片目录，不是 --final）")
    if os.path.exists(os.path.join(a.render_root, "_run", "LOCK")): problems.append("_run/LOCK 还在（渲染没跑完）")
    return r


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
    if sha(raw) != SRC_CATALOG_SHA: raise SystemExit(f"{PREV} catalog.json SHA 不符（base-r2-v31 不是线上 r2-v31）")
    if sha(sraw) != SRC_SEMANTIC_SHA: raise SystemExit(f"{PREV} catalog/catalog.json SHA 不符")
    if sha(devraw) != SRC_DEV_SHA: raise SystemExit("live-before/dev-pointer.json SHA 不符")
    prod = blob(PRODUCE).decode("utf-8")
    if f"const RENDER='{RENDER_COMMIT}'" not in prod: raise SystemExit(f"produce.mjs 的 RENDER 不是 {RENDER_COMMIT[:7]}（渲染内容与本发布不符）")
    cat, sem, dev0 = json.loads(raw), json.loads(sraw), json.loads(devraw)
    before, sem_before = copy.deepcopy(cat), copy.deepcopy(sem)
    md = cat["mediaDistribution"]; base, prefix = md["baseUrl"], md["objectKeyPrefix"]
    problems, notes, receipts, plan = [], [], [], []
    stat = {"replaced": 0, "untouched": 0, "mediaFiles": 0, "mediaBytes": 0, "pendingExport": 0, "sameAsPrevFrames": 0, "voiceReused": 0, "rendersChecked": 0}
    ids = [x["id"] for x in cat["actions"]]
    if len(ids) != N_ACTIONS or len(set(ids)) != N_ACTIONS: problems.append(f"{PREV} 动作数 {len(ids)} ≠ {N_ACTIONS}")
    if [x["id"] for x in jb(PLAN_PATH)["actions"]] != WARMUP_IDS: problems.append("actions.json 名单与热身 r4 四个动作不同")
    if ids[-4:] != WARMUP_IDS: problems.append(f"{PREV} 末尾 4 个不是热身 r4 动作")
    pos = ids.index(FIX_ID)
    old = before["actions"][pos]
    render_info = render_json_check(a, problems) if a.render_root else None

    # ---- 另 3 个热身 r4 动作：正式渲染也重出了，但内容 = c630af2；只核母帧，目录条目沿用 r2-v31，不导出、不上传
    keep_rows = []
    for i in KEEP_IDS:
        rp = f"{RECIPE_DIR}/{i}.json"; rb = blob(rp); rsha = sha(rb)
        o = before["actions"][ids.index(i)]
        spec = o["source"]["spec"]["path"]
        if blob(rp, RENDER_COMMIT) != rb or blob(rp, PREV_RENDER) != rb: problems.append(f"{i}: 配方在 {PREV_RENDER[:7]} / {RENDER_COMMIT[:7]} / HEAD 之间变了（本批只该改 {FIX_ID}）")
        if blob(spec, RENDER_COMMIT) != blob(spec) or blob(spec, PREV_RENDER) != blob(spec): problems.append(f"{i}: spec 在 {PREV_RENDER[:7]} / {RENDER_COMMIT[:7]} / HEAD 之间变了")
        if o["recipe"]["sha256"] != rsha: problems.append(f"{i}: {PREV} 目录记录的配方 SHA ≠ 本分支配方")
        if o["source"].get("renderCommit") != PREV_RENDER: problems.append(f"{i}: {PREV} 目录 renderCommit {o['source'].get('renderCommit')} ≠ {PREV_RENDER}")
        row = {"id": i, "recipeSha256": rsha[:12], "reuse": f"{PREV} 目录条目原样（成片键 media/{i}/{PREV}/）"}
        if a.render_root:
            m, pk = master_checks(i, rp, rsha, a, problems)
            if m is not None:
                rh = o["rhythm"]
                if (m.get("fps"), m.get("loopFrames")) != (rh.get("fps"), rh.get("frames")) or abs(float(m.get("durationSeconds") or 0) - float(rh.get("durationSeconds") or 0)) > 1e-6:
                    problems.append(f"{i}: 新母帧 fps / 帧数 / 时长 {m.get('fps')}/{m.get('loopFrames')}/{m.get('durationSeconds')} ≠ {PREV} {rh.get('fps')}/{rh.get('frames')}/{rh.get('durationSeconds')}（内容不该变）")
                row.update({"masters": "ok", "loopFrames": m.get("loopFrames")}); stat["rendersChecked"] += 1
            if a.media_root and os.path.isdir(os.path.join(a.media_root, "media", i)):
                problems.append(f"{i}: 导出目录里有 media/{i}/（本批只导出 {FIX_ID}；另 3 个不导出、不上传）")
        keep_rows.append(row)

    # ---- t-wall-leg-arc-swing
    i = FIX_ID
    tp, rp = f"{TEXT_DIR}/{i}.json", f"{RECIPE_DIR}/{i}.json"
    tb, rb = blob(tp), blob(rp); t, rec = json.loads(tb), json.loads(rb)
    tsha, rsha = sha(tb), sha(rb)
    spec = old["source"]["spec"]["path"]
    if rec.get("spec") != spec: problems.append(f"{i}: 配方 spec {rec.get('spec')} ≠ {PREV} 目录 {spec}")
    if rec.get("specSha256Lf") != spec_lf(spec): problems.append(f"{i}: 配方 specSha256Lf 与 spec 文件不符")
    if blob(rp, RENDER_COMMIT) != rb: problems.append(f"{i}: 配方与渲染内容 {RENDER_COMMIT[:7]} 里的不同")
    if blob(spec, RENDER_COMMIT) != blob(spec): problems.append(f"{i}: spec 与渲染内容 {RENDER_COMMIT[:7]} 里的不同")
    if rsha == old["recipe"]["sha256"]: problems.append(f"{i}: 配方与 {PREV} 相同（r5 没改？）")
    if spec_lf(spec) == old["source"]["spec"]["sha256"]: problems.append(f"{i}: spec 与 {PREV} 相同（r5 没改？）")
    # 文字 / 语音：文字稿必须 = r2-v31 用的那份；每句口播 = 文字稿 → 语音沿用
    if blob(tp, PREV_RENDER) != tb: problems.append(f"{i}: 文字稿自 {PREV_RENDER[:7]} 起改过（口播可能要重合成；本脚本不支持，停下）")
    if old["rhythm"]["executionSource"]["sha256"] != tsha: problems.append(f"{i}: {PREV} 目录 executionSource 的文字稿 SHA ≠ 本分支文字稿")
    if old.get("poseHubText") != {k: v for k, v in t.items() if k not in ("voiceGuide", "review")}: problems.append(f"{i}: {PREV} 目录 poseHubText ≠ 本分支文字稿")
    want_lines = spoken_lines(t)
    got = {(f["language"], f["clipId"]): f["text"] for f in (old.get("voice") or {}).get("files") or []}
    voice_diff = sorted(f"{l}/{c}" for (l, c) in set(want_lines) | set(got) if want_lines.get((l, c)) != got.get((l, c)))
    if voice_diff: problems.append(f"{i}: 这些口播句与 {PREV} 语音不同，必须重合成（本脚本不重合成，停下）：{voice_diff}")
    if (old.get("voice") or {}).get("status") != "ready" or len(got) != 14: problems.append(f"{i}: {PREV} 语音不是 ready 14 段")
    if any(not f["path"].startswith(f"voice/{i}/{PREV}/") for f in (old.get("voice") or {}).get("files") or []): problems.append(f"{i}: {PREV} 语音键不是 voice/{i}/{PREV}/")
    stat["voiceReused"] = len(got)
    act = copy.deepcopy(old)
    fps, frames, dur, cover = old["rhythm"]["fps"], old["rhythm"]["frames"], old["rhythm"]["durationSeconds"], old["rhythm"].get("coverFrame")
    model, pk = None, None
    if a.render_root:
        m, pk = master_checks(i, rp, rsha, a, problems)
        if m is not None:
            fps, frames, dur, cover = m["fps"], pk.get("loopFrames", pk.get("framesUsed")), m["durationSeconds"], (pk.get("keyframes") or {}).get("peak")
            model = m.get("productionModel"); stat["rendersChecked"] += 1
    else:
        notes.append(f"{i}: 草稿，无母帧，rhythm 暂沿用 {PREV}")
    if isinstance(model, dict): model = f"{model.get('profile')}@{model.get('version')}"
    model_s = model if isinstance(model, str) and model.startswith("coach-") else \
        f"coach-v3r3-wristfix@v5-toon (pose solved on {model or 'training-human-v3-armfix@0.1.0-r2'})"
    rh = act["rhythm"]; rh.update({"fps": fps, "frames": frames, "durationSeconds": dur})
    if "coverFrame" in rh: rh["coverFrame"] = cover
    if cover is None or not isinstance(frames, int) or not (0 <= cover < frames): problems.append(f"{i}: 封面帧 {cover} 不在 0..{frames}")
    for kind, suffix in KINDS.items():
        o = old["files"][kind]; rel = f"media/{i}/{PACK}/{i}.{suffix}"
        f = dict(o); f.update({"path": rel, "assetName": f"{i}.{suffix}", "downloadUrl": base + rel})
        if not a.media_root:
            f.update({"bytes": None, "sha256": None, "status": "pending-export"}); act["files"][kind] = f; stat["pendingExport"] += 1; continue
        fp = os.path.join(a.media_root, rel)
        if not os.path.isfile(fp) or os.path.getsize(fp) == 0: problems.append(f"缺文件或空文件 {rel}"); act["files"][kind] = f; continue
        h, n = sha_file(fp)
        pr = probe(fp); w, hh = int(pr.get("width") or 0), int(pr.get("height") or 0)
        f.update({"bytes": n, "sha256": h, "width": w, "height": hh, "status": "ready"})
        if (w, hh) != SPEC[kind][:2]: problems.append(f"{rel}: 尺寸 {w}x{hh} ≠ {SPEC[kind][0]}x{SPEC[kind][1]}")
        if kind == "video":
            f.update({"codec": pr.get("codec_name"), "pixelFormat": pr.get("pix_fmt")})
            if (f["codec"], f["pixelFormat"]) != SPEC["video"][2:]: problems.append(f"{rel}: 编码 {f['codec']}/{f['pixelFormat']} ≠ h264/yuv420p")
        if h == o.get("sha256"):
            if kind == "video": problems.append(f"{rel}: 与 {PREV} 旧片字节完全相同（没换成 r5 新渲染？）")
            else:
                stat["sameAsPrevFrames"] += 1
                notes.append(f"{rel}: 与 {PREV} 旧图字节相同（封面取帧 {cover}；r5 起点 / 终点沿用 c630af2，取帧那一刻姿势可能没变；视频已换新），仍写 {PACK} 新键")
        act["files"][kind] = f
        ent = {"id": i, "kind": kind, "path": rel, "objectKey": prefix + rel, "source": fp, "contentType": CTYPE[kind], "bytes": n, "sha256": h, "inCatalog": True}
        plan.append(ent); receipts.append({k: ent[k] for k in ent if k != "source"})
        stat["mediaFiles"] += 1; stat["mediaBytes"] += n
    if a.media_root:
        extra = sorted(os.path.relpath(os.path.join(dp, fn), a.media_root).replace(os.sep, "/") for dp, _, fs in os.walk(os.path.join(a.media_root, "media")) for fn in fs)
        want_rel = sorted(f"media/{i}/{PACK}/{i}.{s}" for s in KINDS.values())
        if extra != want_rel: problems.append(f"导出目录 media/ 下应恰好是 {FIX_ID} 的 3 个文件，实际 {extra[:8]}")
    act["source"] = {"branch": RENDER_BRANCH, "commit": a.source_commit, "renderCommit": RENDER_COMMIT,
                     "spec": {"path": spec, "sha256": spec_lf(spec)},
                     "mediaSet": os.path.basename(os.path.normpath(a.render_root)) if a.render_root else "pending-render", "model": model_s}
    if list(act["source"]) != list(old["source"]): problems.append(f"{i}: source 键 {list(act['source'])} ≠ {PREV} {list(old['source'])}")
    act["mediaRevision"] = PACK; act["revision"] = f"{i}-{PACK}"; act["repairReason"] = REPAIR
    act["recipe"] = {"path": rp, "sha256": rsha, "fingerprint": "sha256:" + rsha}
    if old["recipe"]["path"] != rp: problems.append(f"{i}: {PREV} 配方路径 {old['recipe']['path']} ≠ {rp}")
    hit = 0
    for ev in act["trainingSemantics"].get("evidence", []):
        if ev.get("path") == rp: ev["sha256"] = rsha; hit += 1
    if hit != 1: problems.append(f"{i}: trainingSemantics.evidence 里配方 {rp} 出现 {hit} 次（应 1）")
    cat["actions"][pos] = act; stat["replaced"] = 1

    # ---- 逐个核对：299 个逐字节不变；t-wall-leg-arc-swing 只改允许的字段
    for x, y in zip(cat["actions"], before["actions"]):
        if x["id"] != y["id"]: problems.append(f"动作顺序变了 {x['id']} ≠ {y['id']}"); continue
        if x["id"] != FIX_ID:
            if dump(x) != dump(y): problems.append(f"{y['id']}: {PREV} 旧动作被改动")
            else: stat["untouched"] += 1
            continue
        if set(x) != set(y): problems.append(f"{FIX_ID}: 字段集合变了 {sorted(set(x) ^ set(y))}")
        for k in set(x) | set(y):
            if k not in FIXED_FIELDS and x.get(k) != y.get(k): problems.append(f"{FIX_ID}: 不允许改的字段 {k} 被改动")
        for k in FLAGS:
            if x.get(k) != y.get(k): problems.append(f"{FIX_ID}: 状态标志 {k} 被改动")
        if set(x["rhythm"]) != set(y["rhythm"]): problems.append(f"{FIX_ID}: rhythm 键集合变了")
        for k in set(x["rhythm"]) | set(y["rhythm"]):
            if k not in RHYTHM_CHANGED and x["rhythm"].get(k) != y["rhythm"].get(k): problems.append(f"{FIX_ID}: rhythm.{k} 被改动")
        for k in KINDS:
            if set(x["files"][k]) != set(y["files"][k]): problems.append(f"{FIX_ID}: files.{k} 字段集合变了")
            for fk, fv in y["files"][k].items():
                if fk not in FILE_KEYS_CHANGED and x["files"][k].get(fk) != fv: problems.append(f"{FIX_ID}: files.{k}.{fk} 被改动")
            if not x["files"][k]["path"].startswith(f"media/{FIX_ID}/{PACK}/"): problems.append(f"{FIX_ID}.{k} 不是 {PACK} 新键")
        if x.get("voice") != y.get("voice") or x.get("voiceGuide") != y.get("voiceGuide"): problems.append(f"{FIX_ID}: 语音被改动（本次没有文字改动，沿用 {PREV}）")
        ts_x = {k: v for k, v in x["trainingSemantics"].items() if k != "evidence"}; ts_y = {k: v for k, v in y["trainingSemantics"].items() if k != "evidence"}
        if ts_x != ts_y or len(x["trainingSemantics"]["evidence"]) != len(y["trainingSemantics"]["evidence"]): problems.append(f"{FIX_ID}: trainingSemantics 除配方 SHA 外被改动")
    if dump(sem["drills"]) != dump(sem_before["drills"]): problems.append("semantic catalog drills 被改动")
    drills = {d["id"]: d for d in sem["drills"]}
    for x in cat["actions"]:
        if not x.get("trainingDefinitionComplete"): continue
        d = drills.get(x["id"])
        if d is None: problems.append(f"{x['id']}: semantic catalog 没有这个 drill"); continue
        for f in DEFINITION_FIELDS:
            if f in x and x[f] != d.get(f): problems.append(f"{x['id']}: {f} 与 semantic catalog 不一致")
    seen = set()
    for x in cat["actions"]:
        for f in list(x["files"].values()) + ((x.get("voice") or {}).get("files") or []):
            if f["path"] in seen: problems.append(f"重复路径 {f['path']}")
            seen.add(f["path"])
            if f["downloadUrl"] != base + f["path"]: problems.append(f"downloadUrl 不符 {f['path']}")
    old_paths = {f["path"] for x in before["actions"] for f in list(x["files"].values()) + (x.get("voice") or {}).get("files", [])}
    old_paths |= {f["path"] for f in before["voiceCommon"]["files"]}
    for x in before["actions"]:
        if x.get("motionTrack"): old_paths.add(x["motionTrack"]["path"])
    for e in plan:
        if e["path"] in old_paths: problems.append(f"上传对象与 {PREV} 已有对象重名 {e['path']}（只追加，不覆盖）")
        if not e["path"].startswith(f"media/{FIX_ID}/{PACK}/"): problems.append(f"{e['path']} 不是 {FIX_ID} 的 {PACK} 新键")
    if a.media_root and stat["mediaFiles"] != 3: problems.append(f"成片 {stat['mediaFiles']} ≠ 3")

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
    cue_hits = [it for p in pj["plans"] for it in p["items"] if it.get("drill") == FIX_ID]
    want_cue = want_lines[("zh", "primaryCue")]
    if len(cue_hits) != 1 or cue_hits[0].get("voiceCue") != want_cue:
        problems.append(f"plans r5 里 {FIX_ID} 的 voiceCue {[x.get('voiceCue') for x in cue_hits]} ≠ 文字稿主要领 {want_cue!r}（要发 plans r6 + 口播 r5）")
    pv_lines = [l for l in json.loads(pvb)["lines"] if l["file"].endswith(f"supplemental.general-warmup-r3.{FIX_ID}.m4a")]
    if len(pv_lines) != 1 or pv_lines[0].get("text") != want_cue: problems.append(f"flare-plan-voice-r4 里 {FIX_ID} 的口播文字 ≠ voiceCue")
    cat_ids = {x["id"] for x in cat["actions"]}
    ai_ids = {x["id"] for x in cat["actions"] if x.get("trainingDefinitionComplete") and x["id"] in drills}
    for p in pj["plans"]:
        for it in p["items"] + p.get("strengtheningItems", []):
            for k in ("drill", "trainingDrill", "secondaryStretchDrill"):
                d = it.get(k)
                if d is None: continue
                if d not in cat_ids: problems.append(f"plans {p['id']} 的 {k} {d} 不在 {PACK} 目录")
                elif d not in ai_ids: problems.append(f"plans {p['id']} 的 {k} {d} 在 {PACK} 里不是训练说明完整（不在 AI catalog）")
    plans_sum = {"version": PLANS_VERSION, "kept": True, "bytes": len(pb), "sha256": PLANS_SHA, "minCatalogPack": pj.get("min_catalog_pack"),
                 "compare": {"rule": "SDK comparePoseHubPacks r(\\d+)-v(\\d+) 数字比较", f"{PACK} vs {pj.get('min_catalog_pack')}": order},
                 "voiceManifest": {"version": "flare-plan-voice-r4", "bytes": len(pvb), "sha256": PV_SHA}, "cue": {FIX_ID: want_cue},
                 "url": dp.get("url"), "objectKey": "pack/r2-v1/plans/flare-plans-r5/flare-plans.json", "uploaded": False}

    # ---- 顶层
    md.update({"mediaBytes": sum(f["bytes"] or 0 for x in cat["actions"] for f in x["files"].values()),
               "version": f"posehub-app-pack-{PACK}",
               "note": f"{PACK}：{PREV} 为基线（其余 299 个动作、语音、共用词不变）+ Flare 练前热身 r5：{FIX_ID} 换成圆弧版成片（media/{FIX_ID}/{PACK}/，"
                       f"渲染内容 {RENDER_COMMIT[:7]}；文字与语音沿用 {PREV}，未经开哥审核）；计划仍 {PLANS_VERSION}（计划口播 flare-plan-voice-r4）"})
    if md["mediaFiles"] != sum(len(x["files"]) for x in cat["actions"]): problems.append("mediaFiles 计数不对")
    cat["sourceRuns"] = cat["sourceRuns"] + [{"batch": os.path.basename(os.path.normpath(a.render_root)) if a.render_root else "pending-render",
                                              "commit": RENDER_COMMIT, "selectedActions": 1,
                                              "replaces": f"{PREV} media of {FIX_ID} (warm-up r5 round arc, V5 toon, crotchfix-v5-r2; other 3 warm-up r4 renders of the same run not used: content = {PREV_RENDER[:7]})"}]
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
    if cat["voiceCommon"] != before["voiceCommon"]: problems.append("voiceCommon 被改动")
    if cat["latestOverrides"] != before["latestOverrides"]: problems.append("latestOverrides 被改动")

    report = {"pack": PACK, "from": PREV, "fromCatalogSha256": SRC_CATALOG_SHA, "renderBranch": RENDER_BRANCH, "renderCommit": RENDER_COMMIT,
              "render": render_info, "skin": SKIN, "crotchfix": f"crotchfix-v5-{CROTCH['version']}", "mediaPrefix": prefix, "catalogPrefix": f"pack/{PACK}/",
              "sourceCommit": a.source_commit, "actions": len(cat["actions"]), "replaced": [FIX_ID], "newActions": [],
              "renderedNotUsed": keep_rows, "stats": stat, "minSdk": dev0.get("min_sdk"),
              "voice": {"reused": True, "resynthesized": [], "keys": f"voice/{FIX_ID}/{PREV}/", "clips": stat["voiceReused"],
                        "reason": f"文字稿 {tp} 自 {PREV_RENDER[:7]} 起逐字节未改（SHA {tsha[:12]}），14 段口播文字与 {PREV} 逐字相同"},
              "rhythm": {"before": {k: old["rhythm"].get(k) for k in RHYTHM_CHANGED}, "after": {k: act["rhythm"].get(k) for k in RHYTHM_CHANGED}},
              "plans": plans_sum, "notes": notes, "problems": problems, "channelsGenerated": [], "pointersUntouched": True}
    os.makedirs(os.path.join(a.out, "catalog"), exist_ok=True)
    if a.draft:
        cb = dump(cat); open(os.path.join(a.out, "catalog.draft.json"), "wb").write(cb)
        open(os.path.join(a.out, "catalog", "catalog.json"), "wb").write(sem_bytes)
        report.update({"draft": True, "problemCount": len(problems), "catalogDraft": {"bytes": len(cb), "sha256": sha(cb)}})
        open(os.path.join(a.out, "report.json"), "wb").write(dump(report))
        print(json.dumps({"ok": not problems, "draft": True, "actions": len(cat["actions"]), "replaced": stat["replaced"], "untouched": stat["untouched"],
                          "voiceReused": stat["voiceReused"], "plans": {k: plans_sum[k] for k in ("version", "kept", "sha256")},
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
        if not (e["objectKey"].startswith(f"{prefix}media/{FIX_ID}/{PACK}/") or e["objectKey"].startswith(f"pack/{PACK}/")):
            raise SystemExit(f"plan.json 里出现了不该上传的键 {e['objectKey']}")
    open(os.path.join(a.out, "plan.json"), "wb").write(dump(plan))
    print(json.dumps({"ok": True, "problemCount": 0, "catalog": report["catalog"], "semantic": report["semantic"], "uploadFiles": len(plan),
                      "mediaFiles": stat["mediaFiles"], "replaced": stat["replaced"], "untouched": stat["untouched"], "voiceReused": stat["voiceReused"],
                      "rendersChecked": stat["rendersChecked"], "sameAsPrevFrames": stat["sameAsPrevFrames"], "rhythm": report["rhythm"]["after"],
                      "plans": {k: plans_sum[k] for k in ("version", "kept", "bytes", "sha256")}, "notes": notes,
                      "pointerPreview": {k: ptr[k] for k in ("pack", "catalog_sha256", "catalog_bytes")}}, ensure_ascii=False))


if __name__ == "__main__": main()
