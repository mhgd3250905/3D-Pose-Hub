#!/usr/bin/env python3
"""Flare 练前热身 r4 进包 + 热身分段：pack r2-v30 → r2-v31（追加 4 个动作）与 plans flare-plans-r4 → flare-plans-r5（练前拉伸 / 肌群激活分段）。
依据：开哥 2026-11-28 22:50–22:52 主聊天：肌群激活第一版 = r4 第 15/16/17 项 + 4 个热身 r4 新动作，其余 18 项为练前拉伸；正式渲染 4 个新动作、发新包、只切 dev。
做法：动作部分（含语音、voiceGuide）照抄 tools/flare-warmup-r2/publish/build_r2_v27.py（r2-v26 → r2-v27：只追加训练说明完整、配好语音的新动作），
基线 / 指针预览 / 只追加核对照抄 tools/airflare-r2-v30/publish/build_r2_v30.py（本分支的上一个发布）。
开哥 2026-11-28 23:37：全部弄好，新动作口播都要做好（渲染机合成已放行）→ 4 个新动作与已有热身动作一样配齐两层口播：
  ① 目录语音（同 r2-v27）：voice_warmup31.py 合成，每个动作 name / primaryCue / 三句相位 + voiceGuide 自写句，中英；
  ② 计划口播：voice_plan_r4.py（调用 tools/flare-plan-voice-r1/voice_plan.py 同一流程）合成 4 条开练要领，flare-plan-voice-r4 = r3 原样 + 4 条。

r2-v31 = 线上 r2-v30（296 个动作；catalog sha 40eab909…，6,202,228 B；2026-11-28 22:5x 读，dev / beta / stable 都指向 r2-v30）
  - 296 个动作逐字节不变（含 breaking-airflare；动作、语音、voiceGuide、共用词、taxonomy、latestOverrides 全部原样）；
  - 末尾追加 4 个（tools/flare-warmup-r4/actions.json 的顺序）：t-wall-leg-arc-swing、t-high-plank-back-kick、glute-max-A-straight-line、t-prone-straight-leg-raise。
    训练说明完整（trainingDefinitionComplete=true，进 semantic catalog 的 drills，AI catalog 有它们）：Flare 的计划校验（validateTrainingPlan）要求计划里每个 drill
    都在 AI catalog 里，否则 UnknownTrainingDrills、整个热身不能开始，所以不能像 Air Flare 那样登记为「训练说明待补」。
    **配语音**（同 r2-v27 的 t-quadruped-straight-leg-raise 等热身新动作）：voice（status ready、files = 中英各 5 句基础 + voiceGuide 自写句，键
    voice/<id>/r2-v31/<lang>/<clip>.m4a）与 voiceGuide（文字稿 voiceGuide，status ready、自写句加 clipId；共用词沿用 r2-v30 的 voiceCommon，不重合成）。
    成片 media/<id>/r2-v31/ 3 个（video / cover / thumbnail，SDK 0.8.0 起每个动作必须恰好有这三个，否则整份目录 catalog_invalid）。
  - semantic catalog（catalog/catalog.json）= r2-v30 原样 + 追加 4 个 drill（source / generatedAt 更新），旧 drill 逐字节不变。
新动作的内容来源（都在本分支，脚本只搬运、不编写）：文字 catalog/production/flare-warmup-r4/text/<id>.json（AI 草稿，剂量 = 开哥定）；
目录字段 tools/flare-warmup-r2-v31/publish/pack-fields.json；配方 catalog/production/flare-warmup-r4/recipes/（必须 = 渲染内容 c630af2 里的）；
节奏（fps、帧数、时长、封面帧）取正式渲染母帧 / 成片包 <render-root>/masters|packages/<id>/；语音取 <voice-root>（voice_warmup31.py 的输出），
计划口播取 <plan-voice>（voice_plan_r4.py 的 --work）。

flare-plans-r5 = 线上 flare-plans-r4（38,347 B，sha 99895ef1…）只改 version / min_catalog_pack（r2-v31）/ general-warmup（见 plans-r5-fields.json）；
冷身 3 个计划逐字节不变；4 个新项带 voiceCue + voiceKey（plans-r5-fields.json）；voice_manifest 换成 flare-plan-voice-r4（url / bytes / sha256 =
<plan-voice>/manifest.json；r3 的 181 条逐条原样在里面，旧 21 项与冷身的口播一条不变）。写到 <out>/plans/flare-plans-r5/flare-plans.json，上传键
pack/r2-v1/plans/flare-plans-r5/flare-plans.json（与 r3 / r4 同一规则）；计划口播上传键 pack/r2-v1/plan-voice/flare-plan-voice-r4/（4 段录音 + manifest.json）。

**不生成任何渠道指针**（没有 channels/ 目录）。只写 pointer-preview.json（= 线上 dev 指针原样，只换 pack / catalog / catalog_sha256 / catalog_bytes / published_at
与 plans 的 version / url / bytes / sha256；给 SDK 本地预检当 dev 渠道用），不上传、不在 plan.json 里。
仓库里的文字 / 配方 / 名单 / 夹具一律按 HEAD 的 git blob 原字节取（gitbytes.py），工作区有未提交改动就退出。

  # 草稿（沙箱，没有成片和语音）：
  python3 tools/flare-warmup-r2-v31/publish/build_r2_v31.py --out <dir> --source-commit <40 位> --draft
  # 定稿（渲染机）：
  python tools/flare-warmup-r2-v31/publish/build_r2_v31.py --out F:/PoseHub-v3/app-pack/r2-v31 --source-commit <40 位> \
      --render-root <正式渲染目录> --media-root F:/PoseHub-v3/app-pack/r2-v31 --voice-root <语音目录> --plan-voice <计划口播目录>
定稿写 catalog.json、catalog/catalog.json、report.json、media-receipts.json、plans/flare-plans-r5/flare-plans.json、plan.json、pointer-preview.json。
上传清单 plan.json 顺序：每个动作 3 个成片 + 14 段语音（共 12 + 56）→ 4 段计划口播 → 计划口播 manifest.json → plans → 最后 4 个目录文件，共 78。
有问题列出并拒绝写目录（退出码 1）。最后一行打印 JSON。
"""
import argparse, copy, hashlib, json, os, re, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "tools", "app-pack"))
from catalog_pointer import default_published_at, published_at, validate_catalog_pointer  # noqa: E402
sys.path.insert(0, HERE)
import gitbytes  # noqa: E402

PACK, PREV = "r2-v31", "r2-v30"
CAT_BASE = f"https://media.uuugk.win/pack/{PACK}/"
SRC = os.path.join(HERE, "base-r2-v30")
SRC_CATALOG_SHA = "40eab90900e730a32e8a2d4f664b835b0763bb476dbd4ae331d3b43b62729db8"   # 线上 pack/r2-v30/catalog.json（6,202,228 B）
SRC_SEMANTIC_SHA = "4b363a72fe2608932ff204e3510f182be98262f17acf0b553cc9c3151f0772bb"  # 线上 pack/r2-v30/catalog/catalog.json（383,237 B）
SRC_DEV_SHA = "de2e266a7cc379d72c6a844e905a111d30d98cffa475ba0f0a2df09911565402"       # 线上 pack/channels/dev.json（2026-11-28 22:5x 读；三渠道同字节，r2-v30 + plans r4）
DEV_PTR = os.path.join(HERE, "live-before", "dev-pointer.json")
PLANS_SRC = os.path.join(HERE, "base-plans-r4", "flare-plans.json")
PLANS_SRC_SHA = "99895ef143159be9d1544718a088015855f0ecaebaa3d88a623a452516c42a4b"     # 线上 pack/r2-v1/plans/flare-plans-r4/flare-plans.json（38,347 B）
VOICE_MANIFEST_SHA = "9c0ede5d98d55a50da426869b0d0eebc38dd9d63340591f1988fd9811c8283a8"  # flare-plan-voice-r3 manifest（187,154 B，r4 / r5 共用）
VOICE_MANIFEST = os.path.join(HERE, "base-plans-r4", "flare-plan-voice-r3.manifest.json")
PLANS_FIELDS = os.path.join(HERE, "plans-r5-fields.json")
PLANS_VERSION, PLANS_PREV = "flare-plans-r5", "flare-plans-r4"
PLANS_REL = f"plans/{PLANS_VERSION}/flare-plans.json"          # 相对 <out>；对象键 = objectKeyPrefix + 这个
TEXT_DIR = "catalog/production/flare-warmup-r4/text"
RECIPE_DIR = "catalog/production/flare-warmup-r4/recipes"
PLAN_PATH = "tools/flare-warmup-r4/actions.json"
PRODUCE = "tools/flare-warmup-r4/produce.mjs"
RENDER_BRANCH = "codex/flare-warmup-r4"
RENDER_COMMIT = "c630af2f1d56392ffcd1dd0e2914dd3873e4fcd9"   # produce.mjs 的 RENDER（--final 渲染的内容）
SKIN = "v5-toon"
CROTCH = {"version": "r2", "patchSha256": "d9cba3010f778c5c499d9ed84242f107198e07ef6e3c4cafe5c4155a71016d5e"}   # render-masters-v5r2 默认 crotchfix-v5-r2
N_OLD = 296
NEW_IDS = ["t-wall-leg-arc-swing", "t-high-plank-back-kick", "glute-max-A-straight-line", "t-prone-straight-leg-raise"]   # 目录追加顺序 = actions.json
PLAN_NEW_ORDER = ["t-wall-leg-arc-swing", "t-high-plank-back-kick", "t-prone-straight-leg-raise", "glute-max-A-straight-line"]   # 计划里的顺序 = 开哥 22:50–22:51 说的顺序
N_NEW = len(NEW_IDS)
PENDING_IDS = ["breaking-airflare"]   # r2-v30 里唯一「训练说明待补」的动作（不变）
KINDS = {"video": "rgb-alpha.mp4", "cover": "cover.alpha.webp", "thumbnail": "thumbnail.alpha.webp"}
CTYPE = {"video": "video/mp4", "cover": "image/webp", "thumbnail": "image/webp"}
SPEC = {"video": (720, 1440, "h264", "yuv420p"), "cover": (640, 640), "thumbnail": (192, 192)}
DEFINITION_FIELDS = ["purpose", "category", "muscles", "muscleGroups", "equipment", "position", "unilateral", "level", "scenes",
                     "defaultDose", "doseRange", "cues", "primaryCue", "cautions", "contraindications", "alternative"]
TEMPLATE_ID = "t-quadruped-straight-leg-raise"   # r2-v27 热身新动作的键集合（含 voice / voiceGuide；单侧多 startingSide）
BASE_CLIPS = ["name", "primaryCue", "phase.start", "phase.peak", "phase.end"]
LANGS = ["zh", "en"]
VG_SECTIONS = (("set", "set"), ("reminders", "rem"), ("steps", "step"))   # voiceGuide 自写句 clipId 规则（同 build_r2_v27 的 SECTIONS）
PV_VERSION, PV_BASE = "flare-plan-voice-r4", "flare-plan-voice-r3"
PV_REL = f"plan-voice/{PV_VERSION}/"                       # 相对 objectKeyPrefix（pack/r2-v1/）
PV_FILE_DIR = "assets/flutter_assets/assets/trainer_voice/_common/voice/zh/"
PV_BASE_LINES = 181
TOP_CHANGED = ("pack", "id", "sourceCommit", "previousPack", "mediaDistribution", "sourceRuns", "semanticCatalog", "actions",
               "latestOverrides", "trainingSemantics", "readyCount", "totalCount")
MD_CHANGED = ("version", "note", "mediaFiles", "mediaBytes", "voiceFiles", "voiceBytes")
TS_CHANGED = ("updatedActionIds", "updatedActionCount", "definitionCompleteIds", "definitionCompleteCount")
PTR_CHANGED = ("pack", "catalog", "catalog_sha256", "catalog_bytes", "published_at", "plans")
PLANS_PTR_CHANGED = ("version", "url", "bytes", "sha256")   # plans.min_sdk 不变（1.0.2）
SECTIONS = ("stretch", "activation")
REPAIR_NEW = ("Flare 练前热身 r4 新动作（V5 日漫 v5-toon，crotchfix-v5-r2；渲染内容 c630af2，样片 qa/flare-warmup-r4 30c1299 / b6bfbea；"
              "开哥 2026-11-28 22:50–22:52 定肌群激活第一版并同意正式渲染、发新包、只切 dev；23:37 要求新动作口播做好）")


def sha(b): return hashlib.sha256(b).hexdigest()
def rd(p):
    with open(p, "rb") as f: return f.read()
def jl(p):
    b = rd(p)
    for enc in ("utf-8-sig", "gbk"):   # Windows 上 compose.py 按本机编码写 package.json（同 build_r2_v27）
        try: return json.loads(b.decode(enc))
        except UnicodeDecodeError: continue
    raise SystemExit(f"无法解码 {p}")
def dump(o): return (json.dumps(o, ensure_ascii=False, indent=1) + "\n").encode()
def blob(p, rev="HEAD"):
    try: return gitbytes.blob(p, rev)
    except gitbytes.BlobError as e: raise SystemExit(str(e))
def jb(p): return json.loads(blob(p).decode("utf-8"))
def spec_lf(p): return sha(blob(p).replace(b"\r\n", b"\n"))


def sha_file(p):
    h = hashlib.sha256(); n = 0
    with open(p, "rb") as f:
        for b in iter(lambda: f.read(1 << 20), b""): h.update(b); n += len(b)
    return h.hexdigest(), n


def probe(p):
    o = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height,codec_name,pix_fmt",
                        "-of", "json", p], capture_output=True, text=True, encoding="utf-8", errors="replace")
    return (json.loads(o.stdout or "{}").get("streams") or [{}])[0]


def exec_phases(phases):
    if not phases: return ""
    return "; ".join(f"{p['id']}={p['seconds']:g}s" + (f"@{p['cue']}" if p.get("cue") else "") for p in phases)


def voice_guide(t):
    """文字稿 voiceGuide → 目录 voiceGuide（同 build_r2_v27 / build_r2_v22）：status ready、自写句加 clipId；phaseCues none 写成 first-2-reps。"""
    g = copy.deepcopy(t["voiceGuide"]); g["status"] = "ready"; ids = []
    if g.get("phaseCues") == "none": g["phaseCues"] = "first-2-reps"
    for sec, short in VG_SECTIONS:
        for k, x in enumerate(g.get(sec) or []):
            if isinstance(x, dict) and "zh" in x and "en" in x and "key" not in x:
                x["clipId"] = f"g.{short}.{k}"; ids.append((x["clipId"], x))
    return g, ids


def common_keys(g):
    ks = set()
    for sec in ("set", "reminders", "steps", "before"):
        for x in g.get(sec) or []:
            if isinstance(x, str): ks.add(x)
            elif isinstance(x, dict) and "key" in x: ks.add(x["key"])
    for v in (g.get("afterSet") or {}).values(): ks.update(v)
    if (g.get("count") or {}).get("key", "").startswith("n."): ks.add("n.1")
    return ks


def scenes_for(equipment, position, tax):
    sc = ["home", "office", "gym"]
    for e in equipment: sc = [s for s in sc if s in tax["equipment"][e]["scenes"]]
    if tax["positions"][position]["floor"]: sc = [s for s in sc if s != "office"]
    return sc


def master_checks(i, rp, rsha, a, problems):
    """正式母帧 / 成片包核对（同 build_r2_v27）。返回 (m, pk) 或 (None, None)。"""
    mp = os.path.join(a.render_root, "masters", i, "layer-manifest.json")
    pp = os.path.join(a.render_root, "packages", i, "package.json")
    if not os.path.isfile(mp): problems.append(f"{i}: 缺正式母帧 masters/{i}/layer-manifest.json"); return None, None
    if not os.path.isfile(pp): problems.append(f"{i}: 缺正式成片包 packages/{i}/package.json"); return None, None
    m, pk = jl(mp), jl(pp)
    if m.get("complete") is not True: problems.append(f"{i}: 母帧不完整（complete={m.get('complete')}）")
    if [s.get("id") for s in m.get("skins", [])] != [SKIN]: problems.append(f"{i}: 母帧皮肤 ≠ [{SKIN}]")
    if (m.get("profile") or {}).get("id") != "v5": problems.append(f"{i}: 母帧 profile ≠ v5")
    if (m.get("recipe") or {}).get("sha256") != rsha or (m.get("recipe") or {}).get("path") != rp:
        problems.append(f"{i}: 母帧配方与本分支配方不同（不是 c630af2 的正式渲染？）")
    if m.get("size") != 1080 or m.get("fps") != 30: problems.append(f"{i}: 母帧 size/fps {m.get('size')}/{m.get('fps')} ≠ 1080/30")
    if pk.get("loopFrames", pk.get("framesUsed")) != m.get("loopFrames"): problems.append(f"{i}: 成片包帧数 ≠ 母帧帧数")
    cf = (m.get("v5") or {}).get("crotchFix")
    if not (isinstance(cf, dict) and cf.get("version") == CROTCH["version"] and cf.get("patchSha256") == CROTCH["patchSha256"]):
        problems.append(f"{i}: 母帧裆部补丁 {cf} ≠ crotchfix-v5-{CROTCH['version']}（权重 SHA {CROTCH['patchSha256'][:8]}…）")
    if (pk.get("flags") or {}).get("sampledOnly"): problems.append(f"{i}: 成片包 sampledOnly（样片，不是 --final）")
    if not os.path.isdir(os.path.join(a.render_root, "packages", i, SKIN)): problems.append(f"{i}: 缺成片包皮肤目录 packages/{i}/{SKIN}/（导出器输入）")
    return m, pk


def media_file(i, kind, a, base, o, problems):
    """新成片文件条目（字段集合 = o）。返回 (f, plan_entry or None)。"""
    suffix = KINDS[kind]; rel = f"media/{i}/{PACK}/{i}.{suffix}"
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


# ---------------------------------------------------------------- 计划口播 flare-plan-voice-r4
def load_plan_voice(pv_dir, base, prefix, problems):
    """<plan-voice>/manifest.json（voice_plan_r4.py 的产物）核对 → (voice_manifest 字典, 上传条目 [4 段录音 + manifest], 摘要)。
    pv_dir 为 None（草稿）时 voice_manifest 只有 url（bytes / sha256 = None，不能上传）。"""
    r3raw = blob(VOICE_MANIFEST)
    if sha(r3raw) != VOICE_MANIFEST_SHA: raise SystemExit("base-plans-r4/flare-plan-voice-r3.manifest.json 不是线上原字节")
    r3 = json.loads(r3raw)
    F = jb(PLANS_FIELDS)
    want = [(n["drill"], n.get("voiceKey"), n.get("voiceCue")) for n in F["newItems"]]
    url = base + PV_REL + "manifest.json"
    if pv_dir is None:
        return {"url": url, "bytes": None, "sha256": None}, [], {"version": PV_VERSION, "draft": True}
    mp = os.path.join(pv_dir, "manifest.json")
    if not os.path.isfile(mp): problems.append(f"缺计划口播清单 {mp}（先跑 voice_plan_r4.py）"); return {"url": url, "bytes": None, "sha256": None}, [], {}
    mb = rd(mp); m = json.loads(mb)
    if dump(m) != mb: problems.append("计划口播 manifest.json 不是 voice_plan_r4.py 的原样输出（格式变了）")
    if (m.get("format"), m.get("version"), m.get("app"), m.get("objectPrefix")) != ("pose-hub-plan-voice@1", PV_VERSION, "flare", prefix + PV_REL):
        problems.append(f"计划口播清单头 {m.get('format')} / {m.get('version')} / {m.get('objectPrefix')} 不对")
    for k in set(r3) | set(m):
        if k in ("version", "objectPrefix", "count", "lines", "sourceManifestSha256", "baseManifest"): continue
        if r3.get(k) != m.get(k): problems.append(f"计划口播清单 {k} 与 {PV_BASE} 不同（合成环境 / 声音不是同一套？）")
    lines = m.get("lines") or []
    if m.get("count") != len(lines) or len(lines) != PV_BASE_LINES + len(want): problems.append(f"计划口播 count {m.get('count')} / lines {len(lines)} ≠ {PV_BASE_LINES + len(want)}")
    if lines[:PV_BASE_LINES] != r3["lines"]: problems.append(f"计划口播前 {PV_BASE_LINES} 条与 {PV_BASE} 不是逐条原样（旧口播不许变）")
    ents, clips = [], []
    for (d, vk, cue), l in zip(want, lines[PV_BASE_LINES:]):
        f = PV_FILE_DIR + f"{vk}.m4a"
        if l.get("file") != f: problems.append(f"计划口播 {d}: file {l.get('file')} ≠ {f}"); continue
        if l.get("text") != cue: problems.append(f"计划口播 {d}: 文字 {l.get('text')!r} ≠ voiceCue {cue!r}")
        if l.get("objectKey") != prefix + PV_REL + f: problems.append(f"计划口播 {d}: objectKey {l.get('objectKey')}")
        if (l.get("audit") or {}).get("status") != "passed": problems.append(f"计划口播 {d}: 审核 {(l.get('audit') or {}).get('fails')}")
        if (l.get("provenance") or {}).get("voice") != r3["voiceProfile"]["voice"] or (l.get("provenance") or {}).get("rate") != r3["voiceProfile"]["rate"]:
            problems.append(f"计划口播 {d}: 声音 {l.get('provenance')} ≠ {r3['voiceProfile']}")
        cp = os.path.join(pv_dir, "synth", "clips", *f.split("/"))
        if not os.path.isfile(cp): problems.append(f"缺计划口播录音 {cp}"); continue
        h, n = sha_file(cp)
        if (h, n) != (l.get("sha256"), l.get("bytes")): problems.append(f"计划口播 {d}: 录音与清单 SHA / 字节数不符")
        ents.append({"id": None, "kind": "plan-voice", "path": PV_REL + f, "objectKey": prefix + PV_REL + f, "source": cp, "contentType": "audio/mp4",
                     "bytes": n, "sha256": h, "inCatalog": False, "voiceKey": vk, "text": l.get("text")})
        clips.append({"drill": d, "voiceKey": vk, "text": l.get("text"), "bytes": n, "sha256": h, "durationSeconds": l.get("durationSeconds")})
    ents.append({"id": None, "kind": "plan-voice-manifest", "path": PV_REL + "manifest.json", "objectKey": prefix + PV_REL + "manifest.json", "source": mp,
                 "contentType": "application/json", "bytes": len(mb), "sha256": sha(mb), "inCatalog": False})
    vm = {"url": url, "bytes": len(mb), "sha256": sha(mb)}
    return vm, ents, {"version": PV_VERSION, "manifest": {**vm, "objectKey": prefix + PV_REL + "manifest.json", "count": len(lines)},
                      "baseLines": PV_BASE_LINES, "newClips": clips,
                      "files": [{k: e[k] for k in ("kind", "path", "objectKey", "bytes", "sha256")} for e in ents]}


def voice_keys_hit(keys, vk):
    """Flare _planVoicePaths 的匹配规则：口播文件名 == voiceKey 或以 voiceKey + '.' 开头。"""
    return sorted(k for k in keys if k == vk or k.startswith(vk + "."))


# ---------------------------------------------------------------- plans r5
def build_plans(texts, cat_ids, ai_ids, vm, problems):
    """flare-plans-r4 原字节 → flare-plans-r5 字节。只改 version / min_catalog_pack / general-warmup。返回 (bytes, summary)。"""
    raw = blob(PLANS_SRC)
    if sha(raw) != PLANS_SRC_SHA: raise SystemExit("base-plans-r4/flare-plans.json 不是线上 flare-plans-r4 原字节")
    if sha(blob(VOICE_MANIFEST)) != VOICE_MANIFEST_SHA: raise SystemExit("base-plans-r4/flare-plan-voice-r3.manifest.json 不是线上原字节")
    r4 = json.loads(raw)
    if dump(r4) != raw: raise SystemExit("flare-plans-r4 按 indent=1 重写不能逐字节还原（格式变了，停下）")
    F = jb(PLANS_FIELDS)
    if r4.get("version") != PLANS_PREV: problems.append(f"plans 基线 version {r4.get('version')} ≠ {PLANS_PREV}")
    vm4 = r4["voice_manifest"]
    if (vm4.get("sha256"), vm4.get("bytes")) != (VOICE_MANIFEST_SHA, len(blob(VOICE_MANIFEST))): problems.append("r4 voice_manifest 不是 flare-plan-voice-r3")
    r5 = copy.deepcopy(r4)
    r5["version"] = F["version"]; r5["min_catalog_pack"] = F["minCatalogPack"]
    if list(vm) != list(vm4): problems.append(f"voice_manifest 键 {list(vm)} ≠ r4 {list(vm4)}")
    r5["voice_manifest"] = dict(vm)
    if F["version"] != PLANS_VERSION or F["minCatalogPack"] != PACK: problems.append("plans-r5-fields.json version / minCatalogPack 不对")
    wi = [k for k, p in enumerate(r5["plans"]) if p.get("id") == "general-warmup"]
    if len(wi) != 1: problems.append("plans 里 general-warmup 不是恰好 1 个"); return dump(r5), {}
    w = r5["plans"][wi[0]]
    old = w["items"]
    if len(old) != 21: problems.append(f"r4 general-warmup {len(old)} 项 ≠ 21")
    if any("section" in it for it in old): problems.append("r4 已有 section 字段")
    act_pos = F["activationR4Positions"]
    want_act = ["t-seated-straddle-lift-1leg", "t-seated-straddle-lifts", "adductors-A"]
    if [old[p - 1]["drill"] for p in act_pos] != want_act: problems.append(f"r4 第 {act_pos} 项不是 {want_act}")
    def tag(it, sec):
        o = {"drill": it["drill"], "section": sec}
        o.update({k: v for k, v in it.items() if k != "drill"}); return o
    stretch = [tag(it, "stretch") for k, it in enumerate(old, 1) if k not in act_pos]
    activation = [tag(old[p - 1], "activation") for p in act_pos]
    voice_files = {l["file"].split("/")[-1][:-4] for l in json.loads(blob(VOICE_MANIFEST))["lines"]}   # r3 的 181 条
    for n in F["newItems"]:
        i = n["drill"]; t = texts.get(i)
        if t is None: problems.append(f"plans 新项 {i} 不是本批新动作"); continue
        it = {"drill": i, "section": "activation"}
        it.update({k: n[k] for k in ("sets", "reps", "perSide", "restSeconds") if k in n})
        it.update({"displayName": t["name"]["zh"], "displayNameEn": t["name"]["en"], "voiceCue": n["voiceCue"], "voiceKey": n["voiceKey"]})
        if n["voiceKey"] != f"supplemental.general-warmup-r3.{i}": problems.append(f"plans 新项 {i} voiceKey {n['voiceKey']} 不是 supplemental.general-warmup-r3.{i}")
        dd = t["defaultDose"]
        if (it["sets"], it["reps"]) != (dd["sets"], dd["reps"]): problems.append(f"plans 新项 {i} 剂量 {it['sets']}×{it['reps']} ≠ 文字稿 defaultDose {dd['sets']}×{dd['reps']}")
        if bool(it.get("perSide")) != bool(t["unilateral"]): problems.append(f"plans 新项 {i} perSide 与文字稿 unilateral 不一致")
        if voice_keys_hit(voice_files, it["voiceKey"]): problems.append(f"plans 新项 {i} voiceKey 撞上 {PV_BASE} 里已有口播")
        activation.append(it)
    if [x["drill"] for x in activation[3:]] != PLAN_NEW_ORDER: problems.append(f"plans 新项顺序 {[x['drill'] for x in activation[3:]]} ≠ {PLAN_NEW_ORDER}")
    w["items"] = stretch + activation
    w["estimatedMinutes"] = F["estimatedMinutes"]
    # 核对：除 general-warmup 外逐字节不变；warmup 其他键不变；旧 21 项除加 section 外逐字段不变
    for p4, p5 in zip(r4["plans"], r5["plans"]):
        if p4["id"] != "general-warmup" and dump(p4) != dump(p5): problems.append(f"plans {p4['id']} 被改动")
    if {k: v for k, v in w.items() if k not in ("items", "estimatedMinutes")} != {k: v for k, v in r4["plans"][wi[0]].items() if k not in ("items", "estimatedMinutes")}:
        problems.append("general-warmup 除 items / estimatedMinutes 外被改动")
    for k in set(r4) | set(r5):
        if k not in ("version", "min_catalog_pack", "plans", "voice_manifest") and r4.get(k) != r5.get(k): problems.append(f"plans 顶层 {k} 被改动")
    if r5["voice_manifest"]["url"] != "https://media.uuugk.win/pack/r2-v1/" + PV_REL + "manifest.json": problems.append(f"voice_manifest url {r5['voice_manifest']['url']}")
    oldmap = {it["drill"]: it for it in old}
    for it in w["items"]:
        if it.get("section") not in SECTIONS: problems.append(f"plans {it['drill']} section {it.get('section')}")
        if it["drill"] in oldmap and {k: v for k, v in it.items() if k != "section"} != oldmap[it["drill"]]: problems.append(f"plans {it['drill']} 旧项内容被改动")
        if (it.get("displayName") is None) != (it.get("displayNameEn") is None): problems.append(f"plans {it['drill']} displayName / displayNameEn 只有一个（Flare 解析报错）")
        if not it.get("voiceKey"): problems.append(f"plans {it['drill']} 没有 voiceKey（Flare 会按序号退回旧口播）")
    if len(w["items"]) != 25 or [x["section"] for x in w["items"]].count("activation") != 7: problems.append("general-warmup 应为 18 stretch + 7 activation")
    if len({x["drill"] for x in w["items"]}) != len(w["items"]): problems.append("general-warmup drill 重复")
    # 计划里所有 drill（含 trainingDrill / secondaryStretchDrill）都在 r2-v31 目录、都训练说明完整（Flare validateTrainingPlan 用 AI catalog）
    for p in r5["plans"]:
        for it in p["items"] + p.get("strengtheningItems", []):
            for k in ("drill", "trainingDrill", "secondaryStretchDrill"):
                d = it.get(k)
                if d is None: continue
                if d not in cat_ids: problems.append(f"plans {p['id']} 的 {k} {d} 不在 {PACK} 目录")
                elif d not in ai_ids: problems.append(f"plans {p['id']} 的 {k} {d} 在 {PACK} 里不是训练说明完整（不在 AI catalog）")
    b = dump(r5)
    voice = {"newItemsVoiceCue": {x["drill"]: x.get("voiceCue") for x in activation[3:]}}
    return b, {**voice, "version": r5["version"], "minCatalogPack": r5["min_catalog_pack"], "bytes": len(b), "sha256": sha(b),
               "warmupItems": len(w["items"]), "stretch": [x["drill"] for x in stretch], "activation": [x["drill"] for x in activation],
               "estimatedMinutes": w["estimatedMinutes"], "voiceManifest": r5["voice_manifest"]}


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--out", required=True); ap.add_argument("--source-commit", required=True)
    ap.add_argument("--render-root"); ap.add_argument("--media-root"); ap.add_argument("--voice-root"); ap.add_argument("--plan-voice")
    ap.add_argument("--published-at", type=published_at, default=default_published_at())
    ap.add_argument("--draft", "--dry-run", dest="draft", action="store_true")
    a = ap.parse_args()
    if not a.draft and not (a.render_root and a.media_root and a.voice_root and a.plan_voice):
        raise SystemExit("定稿需要 --render-root --media-root --voice-root --plan-voice")
    if len(a.source_commit) != 40: raise SystemExit("--source-commit 要 40 位完整提交号")
    os.chdir(ROOT)
    raw, sraw, devraw = blob(os.path.join(SRC, "catalog.json")), blob(os.path.join(SRC, "catalog", "catalog.json")), blob(DEV_PTR)
    if sha(raw) != SRC_CATALOG_SHA: raise SystemExit(f"{PREV} catalog.json SHA 不符（base-r2-v30 不是线上 r2-v30）")
    if sha(sraw) != SRC_SEMANTIC_SHA: raise SystemExit(f"{PREV} catalog/catalog.json SHA 不符")
    if sha(devraw) != SRC_DEV_SHA: raise SystemExit("live-before/dev-pointer.json SHA 不符")
    prod = blob(PRODUCE).decode("utf-8")
    if f"const RENDER='{RENDER_COMMIT}'" not in prod: raise SystemExit(f"produce.mjs 的 RENDER 不是 {RENDER_COMMIT[:7]}（渲染内容与本发布不符）")
    cat, sem, dev0 = json.loads(raw), json.loads(sraw), json.loads(devraw)
    before, sem_before = copy.deepcopy(cat), copy.deepcopy(sem)
    md = cat["mediaDistribution"]; base, prefix = md["baseUrl"], md["objectKeyPrefix"]
    tax = sem["taxonomy"]
    plan_all = jb(PLAN_PATH)["actions"]
    fields = jb(os.path.join(HERE, "pack-fields.json"))
    old_ids = [x["id"] for x in cat["actions"]]
    tmpl = next(x for x in cat["actions"] if x["id"] == TEMPLATE_ID)
    problems, notes, receipts, plan = [], [], [], []
    stat = {"actions": 0, "untouched": 0, "mediaFiles": 0, "mediaBytes": 0, "voiceFiles": 0, "voiceBytes": 0, "pendingExport": 0, "pendingVoice": 0}
    if len(old_ids) != N_OLD or len(set(old_ids)) != N_OLD: problems.append(f"{PREV} 动作数 {len(old_ids)} ≠ {N_OLD}")
    new_ids = [x["id"] for x in plan_all]
    if new_ids != NEW_IDS: problems.append(f"热身 r4 新动作名单 {new_ids} ≠ 预期 {NEW_IDS}")
    if set(new_ids) & set(old_ids): problems.append(f"新动作 id 已在 {PREV}：{sorted(set(new_ids) & set(old_ids))}")
    if set(fields["actions"]) != set(new_ids): problems.append("pack-fields.json 动作集合与 actions.json 不同")
    vc_keys = {}
    for f in cat["voiceCommon"]["files"]: vc_keys.setdefault(f["language"], set()).add(f["key"])
    new_actions, new_drills, texts = [], [], {}

    for p in plan_all:
        i = p["id"]
        tp, rp, spec = f"{TEXT_DIR}/{i}.json", f"{RECIPE_DIR}/{i}.json", p["spec"]
        tb, rb = blob(tp), blob(rp)
        t, rec, pf = json.loads(tb), json.loads(rb), fields["actions"].get(i)
        if pf is None: continue
        texts[i] = t
        tsha, rsha = sha(tb), sha(rb)
        if t.get("id") != i: problems.append(f"{i}: 文字稿 id 不符")
        if t["name"]["zh"] != p["nameZh"]: problems.append(f"{i}: 文字稿名称 {t['name']['zh']} ≠ actions.json {p['nameZh']}")
        if rec.get("spec") != spec: problems.append(f"{i}: 配方 spec {rec.get('spec')} ≠ 名单 {spec}")
        if rec.get("specSha256Lf") != spec_lf(spec): problems.append(f"{i}: 配方 specSha256Lf 与 spec 文件不符")
        if blob(rp, RENDER_COMMIT) != rb: problems.append(f"{i}: 配方与渲染内容 {RENDER_COMMIT[:7]} 里的不同")
        if blob(spec, RENDER_COMMIT) != blob(spec): problems.append(f"{i}: spec 与渲染内容 {RENDER_COMMIT[:7]} 里的不同")
        if not t.get("voiceGuide"): problems.append(f"{i}: 文字稿没有 voiceGuide"); continue
        cues = t["cues"]; prim = [k for k, c in enumerate(cues) if c.get("primary")]
        if len(prim) != 1: problems.append(f"{i}: primary cue 数量 {len(prim)}"); continue
        tags = t["tags"]; dd = t["defaultDose"]; tr = t["training"]; dr = t.get("doseRange")
        for e in pf["equipment"]:
            if e not in tax["equipment"]: problems.append(f"{i}: 器械 {e} 不在目录词表")
        for mg in pf["muscleGroups"]:
            if mg not in tax["muscleGroups"]: problems.append(f"{i}: 肌群 {mg} 不在目录词表")
        if pf["position"] not in tax["positions"]: problems.append(f"{i}: 体位 {pf['position']} 不在目录词表")
        if pf["category"] not in tax["categories"]: problems.append(f"{i}: 类别 {pf['category']} 不在目录词表")
        for c in pf["contraindications"]:
            if c not in tax["cautions"]: problems.append(f"{i}: 禁忌 {c} 不在目录词表")
        if pf["alternative"] is not None and pf["alternative"] not in old_ids + new_ids: problems.append(f"{i}: 替代动作 {pf['alternative']} 不存在")
        if pf.get("variantOf"):
            o = next((x for x in before["actions"] if x["id"] == pf["variantOf"]), None)
            for k in ("muscleGroups", "equipment", "category", "position", "contraindications", "alternative"):
                if o is None or o.get(k) != pf[k]: problems.append(f"{i}: {k} 与原动作 {pf['variantOf']} 不同")
        for k in ("sets", "reps", "seconds", "restSeconds"):
            if k in dd and dr and k in dr and not (dr[k][0] <= dd[k] <= dr[k][1]): problems.append(f"{i}: defaultDose.{k} {dd[k]} 不在 doseRange {dr[k]}")
        if any(e not in tax["equipment"] for e in pf["equipment"]) or pf["position"] not in tax["positions"]: continue
        scenes = scenes_for(pf["equipment"], pf["position"], tax)
        muscles = [tax["muscleGroups"][mg]["zh"] for mg in pf["muscleGroups"]]
        fps, frames, dur, cover_frame, model = 30, None, None, None, None
        if a.render_root:
            m, pk = master_checks(i, rp, rsha, a, problems)
            if m is None: continue
            fps, dur, frames, cover_frame = m["fps"], m["durationSeconds"], pk["loopFrames"], pk["keyframes"]["peak"]
            model = m.get("productionModel")
        else:
            notes.append(f"{i}: 草稿，无母帧，节奏按 actions.json 循环时长 / 30 fps 占位")
            ph = p.get("phases") or {}
            ends = [w[1] for v in ph.values() if isinstance(v, list) for w in v if isinstance(w, list) and len(w) == 2]
            dur = max(ends) if ends else 8; frames = int(round(dur * 30)); cover_frame = frames // 2
        if isinstance(model, dict): model = f"{model.get('profile')}@{model.get('version')}"
        model_s = model if isinstance(model, str) and model.startswith("coach-") else \
            f"coach-v3r3-wristfix@v5-toon (pose solved on {model or 'training-human-v3-armfix@0.1.0-r2'})"
        ex = {"kind": tr["kind"], "leadSeconds": tr.get("leadSeconds", 1), "phases": exec_phases(tr.get("phases")), "source": tr.get("source")}
        if dd.get("mode") == "reps": ex["reps"] = dd.get("reps")
        for k in ("perSide", "repUnit", "sideSwitchSeconds"):
            if k in tr: ex[k] = tr[k]
        if t.get("startingSide"): ex["startingSide"] = t["startingSide"]
        act = {
            "id": i, "nameZh": t["name"]["zh"], "muscleGroups": pf["muscleGroups"], "equipment": pf["equipment"],
            "rhythm": {"fps": fps, "frames": frames, "durationSeconds": dur, "coverFrame": cover_frame, "policy": "pose-hub-v3-source-motion",
                       "execution": ex, "executionStatus": t["reviewStatus"],
                       "executionSource": {"path": tp, "actionId": i, "sha256": tsha}, "videoLoopIsTrainingDose": False},
            "source": {"branch": RENDER_BRANCH, "commit": a.source_commit, "renderCommit": RENDER_COMMIT,
                       "spec": {"path": spec, "sha256": spec_lf(spec)}, "mediaSet": os.path.basename(os.path.normpath(a.render_root)) if a.render_root else "pending-render",
                       "model": model_s},
            "revision": f"{i}-{PACK}", "state": "ready-test-unreviewed", "reviewed": False, "releaseEligible": False, "family": i,
            "muscleGroupsZh": "、".join(muscles), "equipmentZh": "、".join(tax["equipment"][e]["zh"] for e in pf["equipment"]),
            "trainingDefinitionComplete": True,
            "trainingSemantics": {"status": "complete-unreviewed", "reviewed": False, "releaseEligible": False, "batchId": "flare-warmup-r4",
                                  "definitionComplete": True, "missingRequiredFields": [], "unknownFields": [],
                                  "evidence": [{"path": tp, "sha256": tsha}, {"path": rp, "sha256": rsha},
                                               {"path": "tools/flare-warmup-r2-v31/publish/pack-fields.json", "actionId": i},
                                               {"path": "catalog/catalog.json", "actionId": i}],
                                  "videoLoopIsTrainingDose": False},
            "purpose": t["purpose"]["zh"], "category": pf["category"], "muscles": muscles, "position": pf["position"],
            "unilateral": t["unilateral"], "level": tags["difficulty"], "scenes": scenes, "defaultDose": dd, "doseRange": dr,
            "cues": {"zh": [c["text"]["zh"] for c in cues]}, "primaryCue": prim[0],
            "cautions": [c["zh"] for c in t.get("cautions", [])], "contraindications": pf["contraindications"], "alternative": pf["alternative"],
            "sourceRevision": os.path.basename(spec)[:-3], "mediaRevision": PACK, "repairReason": REPAIR_NEW,
            "files": {}, "qa": {"report": {"path": f"qa/{i}/{PACK}/export-check.json", "bytes": None, "sha256": None}, "metrics": {"status": "pending-export"}},
            "availableForApp": True, "availableForTraining": True,
            "nameEn": t["name"]["en"], "purposeEn": t["purpose"]["en"],
            "activeMuscles": tags["activeMuscles"], "synergistMuscles": tags.get("synergistMuscles", []), "equipmentEn": pf["equipment"],
            "cuesEn": [c["text"]["en"] for c in cues], "commonErrors": t.get("commonErrors", []),
            "cautionsEn": [c["en"] for c in t.get("cautions", [])], "phases": t["phases"], "training": tr,
            "reviewStatus": t["reviewStatus"], "packRevision": PACK, "assetStatus": "pending-export",
            "recipe": {"path": rp, "sha256": rsha, "fingerprint": "sha256:" + rsha},
            "doseRangeSource": "flare-warmup-r4-text-draft-2026-11-27", "scenesSource": "inferred-from-equipment-and-position",
            "poseHubText": {k: v for k, v in t.items() if k not in ("voiceGuide", "review")},
            "voice": None, "status": "active",
        }
        if t["unilateral"]:
            if t.get("startingSide") not in ("left", "right"): problems.append(f"{i}: 单侧动作缺 startingSide")
            act["startingSide"] = t["startingSide"]
        g, gids = voice_guide(t)
        act["voiceGuide"] = g
        for lang in LANGS:
            miss = common_keys(g) - vc_keys.get(lang, set())
            if miss: problems.append(f"{i}: voiceGuide 用到 {PREV} 共用词没有的 {lang} {sorted(miss)}")
        want = (set(tmpl) - {"startingSide"}) | ({"startingSide"} if t["unilateral"] else set())
        if set(act) != want: problems.append(f"{i}: 字段集合与 {TEMPLATE_ID} 不同 {sorted(set(act) ^ want)}")
        for kind in KINDS:
            f, ent = media_file(i, kind, a, base, tmpl["files"][kind], problems)
            act["files"][kind] = f
            if ent:
                ent["objectKey"] = prefix + ent["path"]; plan.append(ent); receipts.append({k: ent[k] for k in ent if k != "source"})
                stat["mediaFiles"] += 1; stat["mediaBytes"] += ent["bytes"]
            elif not a.media_root: stat["pendingExport"] += 1
        # ---- 语音（基础 5 句 + 自写引导句，中英；同 build_r2_v27）
        if not a.voice_root:
            act["voice"] = {"status": "pending-voice", "revision": PACK, "files": []}; stat["pendingVoice"] += 1
        else:
            pdir = os.path.join(a.voice_root, "packages", i)
            try:
                mb, gb = rd(os.path.join(pdir, "voice-manifest.json")), rd(os.path.join(pdir, "voice-guide-manifest.json"))
            except OSError as e:
                problems.append(f"{i}: 缺语音清单 {e.filename}"); mb = gb = None
            if mb is not None:
                vm, gm = json.loads(mb), json.loads(gb)
                if vm.get("status") != "technical-passed": problems.append(f"{i}: 基础语音 {vm.get('status')} {vm.get('summary', {}).get('auditFailed')}")
                if gm.get("status") != "technical-passed": problems.append(f"{i}: 引导语音 {gm.get('status')} {gm.get('summary', {}).get('auditFailed')}")
                if gm.get("text", {}).get("sha256") != tsha: problems.append(f"{i}: 引导语音清单的文字稿 SHA 与本分支不同（文字改过要重合成）")
                vs = {"name": t["name"], "primaryCue": cues[prim[0]]["text"], **{f"phase.{k}": t["phases"][k] for k in ("start", "peak", "end")}}
                files = []
                for lang in LANGS:
                    for clip in BASE_CLIPS + [c for c, _ in gids]:
                        src = (vm if clip in BASE_CLIPS else gm)["lines"][lang].get(clip)
                        if not src: problems.append(f"{i}: 缺语音 {lang}/{clip}"); continue
                        want_text = vs[clip][lang] if clip in BASE_CLIPS else dict(gids)[clip][lang]
                        if src["text"] != want_text: problems.append(f"{i}: 语音 {lang}/{clip} 文字 {src['text']!r} ≠ 文字稿 {want_text!r}")
                        fp = os.path.join(pdir, "voice", lang, f"{clip}.m4a")
                        if not os.path.isfile(fp): problems.append(f"{i}: 缺文件 {fp}"); continue
                        h, n = sha_file(fp)
                        if h != src["ref"]["sha256"]: problems.append(f"{fp}: 与清单 SHA 不符")
                        rel = f"voice/{i}/{PACK}/{lang}/{clip}.m4a"
                        ent = {"id": i, "kind": "voice", "path": rel, "objectKey": prefix + rel, "source": fp, "contentType": "audio/mp4",
                               "bytes": n, "sha256": h, "language": lang, "clipId": clip, "text": src["text"], "inCatalog": True}
                        plan.append(ent); receipts.append({k: ent[k] for k in ent if k != "source"})
                        files.append({"language": lang, "clipId": clip, "role": src.get("role", "guide"), "path": rel,
                                      "sourcePath": f"packages/{i}/voice/{lang}/{clip}.m4a", "bytes": n, "sha256": h,
                                      "durationSeconds": src["ref"]["durationSeconds"], "assetName": f"{clip}.m4a",
                                      "downloadUrl": base + rel, "contentType": "audio/mp4", "text": src["text"]})
                        stat["voiceFiles"] += 1; stat["voiceBytes"] += n
                act["voice"] = {"status": "ready", "sourceBatch": os.path.basename(os.path.normpath(a.voice_root)), "revision": PACK,
                                "sourceManifest": {"path": f"packages/{i}/voice-manifest.json", "sha256": sha(mb), "status": vm["status"]},
                                "guideManifest": {"path": f"packages/{i}/voice-guide-manifest.json", "sha256": sha(gb), "status": gm["status"]},
                                "manualListening": "pending", "files": files}
                if list(act["voice"]) != list(tmpl["voice"]): problems.append(f"{i}: voice 键 {list(act['voice'])} ≠ {TEMPLATE_ID} {list(tmpl['voice'])}")
                if files and list(files[0]) != list(tmpl["voice"]["files"][0]): problems.append(f"{i}: voice.files 条目键与 {TEMPLATE_ID} 不同")
        drill = {"id": i, "name": t["name"], "purpose": act["purpose"], "category": act["category"], "muscles": muscles,
                 "muscleGroups": act["muscleGroups"], "equipment": act["equipment"], "position": act["position"], "unilateral": act["unilateral"],
                 "level": act["level"], "scenes": scenes, "defaultDose": dd, "doseRange": dr, "cues": act["cues"], "primaryCue": prim[0],
                 "cautions": act["cautions"], "contraindications": act["contraindications"], "alternative": act["alternative"],
                 "apps": fields["apps"], "tags": fields["tags"], "review": {"status": t["reviewStatus"]}}
        new_actions.append(act); new_drills.append(drill); stat["actions"] += 1

    # ---- 追加
    cat["actions"] = cat["actions"] + new_actions
    sem["drills"] = sem["drills"] + new_drills
    for x in new_actions: cat["latestOverrides"][x["id"]] = x["sourceRevision"]
    cat["totalCount"] = cat["readyCount"] = len(cat["actions"])
    if cat["pendingCount"] != 0 or cat["readyCount"] + cat["pendingCount"] != cat["totalCount"]: problems.append("readyCount/pendingCount 不一致")
    ts = cat["trainingSemantics"]
    for k in ("updatedActionIds", "definitionCompleteIds"): ts[k] = ts[k] + [x["id"] for x in new_actions]
    ts["updatedActionCount"] = len(ts["updatedActionIds"]); ts["definitionCompleteCount"] = len(ts["definitionCompleteIds"])
    if ts["incompleteActionIds"] != PENDING_IDS: problems.append(f"incompleteActionIds {ts['incompleteActionIds']} ≠ {PENDING_IDS}")
    if ts["definitionCompleteCount"] != N_OLD - len(PENDING_IDS) + N_NEW: problems.append(f"definitionCompleteCount {ts['definitionCompleteCount']} ≠ {N_OLD - 1 + N_NEW}")

    # ---- 旧 296 个逐字节不变；旧 drill 逐字节不变
    for x, y in zip(cat["actions"], before["actions"]):
        if x["id"] != y["id"]: problems.append(f"动作顺序变了 {x['id']} ≠ {y['id']}"); continue
        if dump(x) != dump(y): problems.append(f"{y['id']}: {PREV} 旧动作被改动")
        else: stat["untouched"] += 1
    for x, y in zip(sem["drills"], sem_before["drills"]):
        if dump(x) != dump(y): problems.append(f"{y['id']}: {PREV} 旧 drill 被改动")
    if len(sem["drills"]) != len(sem_before["drills"]) + len(new_drills): problems.append("semantic drills 数量不对")
    drills = {d["id"]: d for d in sem["drills"]}
    for act in cat["actions"]:
        if not act.get("trainingDefinitionComplete"): continue
        d = drills.get(act["id"])
        if d is None: problems.append(f"{act['id']}: semantic catalog 没有这个 drill"); continue
        if act["nameZh"] != d["name"]["zh"]: problems.append(f"{act['id']}: nameZh 与 semantic catalog 不一致")
        for f in DEFINITION_FIELDS:
            if f in act and act[f] != d.get(f): problems.append(f"{act['id']}: {f} 与 semantic catalog 不一致")
    seen = set()
    for act in cat["actions"]:
        for f in list(act["files"].values()) + ((act.get("voice") or {}).get("files") or []):
            if f["path"] in seen: problems.append(f"重复路径 {f['path']}")
            seen.add(f["path"])
            if f["downloadUrl"] != base + f["path"]: problems.append(f"downloadUrl 不符 {f['path']}")
    old_paths = {f["path"] for x in before["actions"] for f in list(x["files"].values()) + (x.get("voice") or {}).get("files", [])}
    old_paths |= {f["path"] for f in before["voiceCommon"]["files"]}
    for x in before["actions"]:
        if x.get("motionTrack"): old_paths.add(x["motionTrack"]["path"])
    for e in plan:
        if e["path"] in old_paths: problems.append(f"上传对象与 {PREV} 已有对象重名 {e['path']}（只追加，不覆盖）")
        if not re.match(rf"^(media|voice)/{re.escape(e['id'])}/{PACK}/", e["path"]): problems.append(f"{e['path']} 不是 {PACK} 新键")
    if a.media_root and stat["mediaFiles"] != 3 * N_NEW: problems.append(f"成片 {stat['mediaFiles']} ≠ {3 * N_NEW}")
    want_v = sum(2 * (len(BASE_CLIPS) + len(voice_guide(jb(f'{TEXT_DIR}/{x}.json'))[1])) for x in NEW_IDS)
    if a.voice_root and stat["voiceFiles"] != want_v: problems.append(f"新语音 {stat['voiceFiles']} ≠ {want_v}")

    # ---- plans r5（drill 必须在 r2-v31、训练说明完整）
    cat_ids = {x["id"] for x in cat["actions"]}
    ai_ids = {x["id"] for x in cat["actions"] if x.get("trainingDefinitionComplete") and x["id"] in drills}
    pvm, pv_ents, pv_sum = load_plan_voice(a.plan_voice, base, prefix, problems)
    for e in pv_ents:
        if not e["objectKey"].startswith(prefix + PV_REL) or e["path"] in old_paths: problems.append(f"计划口播对象键 {e['objectKey']} 不是 {PV_VERSION} 新键")
    plans_bytes, plans_sum = build_plans(texts, cat_ids, ai_ids, pvm, problems)
    plans_url = base + PLANS_REL
    if a.plan_voice:   # Flare 选口播的规则（trainer_voice.dart _planVoicePaths / _guideKey）：新加的 4 条只能被它自己那一项选中，旧项选中的口播与 r3 相同
        r5j = json.loads(plans_bytes)
        new_keys = {c["voiceKey"] for c in pv_sum.get("newClips", [])}
        r3_keys = {l["file"].split("/")[-1][:-4] for l in json.loads(blob(VOICE_MANIFEST))["lines"]}
        for p_ in r5j["plans"]:
            its = p_["items"] + p_.get("strengtheningItems", [])
            for k_, it in enumerate(its):
                gk = it.get("voiceKey") or f"supplemental.{p_['id']}.{k_ + 1}"
                hits = voice_keys_hit(new_keys, gk)
                mine = [it["voiceKey"]] if (p_["id"] == "general-warmup" and it.get("drill") in PLAN_NEW_ORDER and it.get("section") == "activation") else []
                if hits != mine: problems.append(f"plans {p_['id']} 第 {k_ + 1} 项（{it.get('drill')}）会选中新口播 {hits}（应 {mine}）")
                if mine and not it.get("voiceCue"): problems.append(f"plans {p_['id']} {it.get('drill')} 有新口播但没有 voiceCue（Flare 不播）")
        if new_keys & r3_keys: problems.append(f"新口播键与 {PV_BASE} 重名 {sorted(new_keys & r3_keys)}")

    # ---- 顶层
    allv = cat["voiceCommon"]["files"] + [f for x in cat["actions"] for f in (x.get("voice") or {}).get("files", [])]
    md.update({"mediaFiles": sum(len(x["files"]) for x in cat["actions"]),
               "mediaBytes": sum(f["bytes"] or 0 for x in cat["actions"] for f in x["files"].values()),
               "voiceFiles": len(allv), "voiceBytes": sum(f["bytes"] or 0 for f in allv),
               "version": f"posehub-app-pack-{PACK}",
               "note": f"{PACK}：{PREV} 为基线（{N_OLD} 个动作、语音、共用词不变）+ 追加 Flare 练前热身 r4 新动作 {N_NEW} 个"
                       f"（V5 v5-toon 成片 media/<id>/{PACK}/、语音 voice/<id>/{PACK}/；训练说明完整、进 semantic catalog；共用词沿用 {PREV}）。新动作文字与语音为 AI 草稿，未经开哥审核；"
                       f"计划 {PLANS_VERSION}（练前拉伸 / 肌群激活分段，计划口播 {PV_VERSION}）另发 {PLANS_REL}"})
    cat["sourceRuns"] = cat["sourceRuns"] + [{"batch": os.path.basename(os.path.normpath(a.render_root)) if a.render_root else "pending-render",
                                              "commit": RENDER_COMMIT, "selectedActions": len(new_actions),
                                              "replaces": f"none ({PREV} unchanged) + {N_NEW} new Flare warm-up r4 actions (V5 toon, crotchfix-v5-r2, voice + voiceGuide)"}]
    cat["pack"], cat["id"], cat["sourceCommit"], cat["previousPack"] = PACK, f"app-pack-{PACK}", a.source_commit, PREV
    sem["source"].update({"pack": PACK, "previousPack": PREV, "commit": a.source_commit})
    sem["generatedAt"] = a.published_at
    sem_bytes = dump(sem); cat["semanticCatalog"].update({"bytes": len(sem_bytes), "sha256": sha(sem_bytes)})
    for k in set(cat) | set(before):
        if k not in TOP_CHANGED and cat.get(k) != before.get(k): problems.append(f"顶层字段 {k} 被改动")
    for k in set(md) | set(before["mediaDistribution"]):
        if k not in MD_CHANGED and md.get(k) != before["mediaDistribution"].get(k): problems.append(f"mediaDistribution.{k} 被改动")
    for k in set(ts) | set(before["trainingSemantics"]):
        if k not in TS_CHANGED and ts.get(k) != before["trainingSemantics"].get(k): problems.append(f"trainingSemantics.{k} 被改动")
    if {k: v for k, v in cat["semanticCatalog"].items() if k not in ("bytes", "sha256")} != \
       {k: v for k, v in before["semanticCatalog"].items() if k not in ("bytes", "sha256")}: problems.append("semanticCatalog 除 bytes/sha256 外被改动")
    for k in set(sem) | set(sem_before):
        if k in ("source", "generatedAt", "drills"): continue
        if sem.get(k) != sem_before.get(k): problems.append(f"semantic catalog {k} 被改动")
    for k, v in before["latestOverrides"].items():
        if cat["latestOverrides"].get(k) != v: problems.append(f"latestOverrides.{k} 被改动")
    if cat["voiceCommon"] != before["voiceCommon"]: problems.append("voiceCommon 被改动")

    report = {"pack": PACK, "from": PREV, "fromCatalogSha256": SRC_CATALOG_SHA, "renderBranch": RENDER_BRANCH, "renderCommit": RENDER_COMMIT,
              "skin": SKIN, "crotchfix": f"crotchfix-v5-{CROTCH['version']}", "mediaPrefix": prefix, "catalogPrefix": f"pack/{PACK}/",
              "sourceCommit": a.source_commit, "actions": len(cat["actions"]), "replaced": [], "newActions": [x["id"] for x in new_actions],
              "stats": stat, "minSdk": dev0.get("min_sdk"), "textReviewStatus": sorted({x["reviewStatus"] for x in new_actions}),
              "voiceFilesAdded": stat["voiceFiles"], "planVoice": pv_sum, "plans": {**plans_sum, "url": plans_url, "objectKey": prefix + PLANS_REL},
              "notes": notes, "problems": problems, "channelsGenerated": [], "pointersUntouched": True}
    os.makedirs(os.path.join(a.out, "catalog"), exist_ok=True)
    pdir = os.path.join(a.out, os.path.dirname(PLANS_REL)); os.makedirs(pdir, exist_ok=True)
    if a.draft:
        cb = dump(cat); open(os.path.join(a.out, "catalog.draft.json"), "wb").write(cb)
        open(os.path.join(a.out, "catalog", "catalog.json"), "wb").write(sem_bytes)
        open(os.path.join(a.out, PLANS_REL), "wb").write(plans_bytes)
        report.update({"draft": True, "problemCount": len(problems), "catalogDraft": {"bytes": len(cb), "sha256": sha(cb)}})
        open(os.path.join(a.out, "report.json"), "wb").write(dump(report))
        print(json.dumps({"ok": not problems, "draft": True, "actions": len(cat["actions"]), "new": stat["actions"],
                          "pendingVoice": stat["pendingVoice"],
                          "untouched": stat["untouched"], "stats": stat, "plans": {k: plans_sum.get(k) for k in ("version", "bytes", "sha256", "warmupItems")},
                          "problems": problems[:30], "problemCount": len(problems)}, ensure_ascii=False))
        sys.exit(1 if problems else 0)
    report["problemCount"] = len(problems)
    if problems:
        open(os.path.join(a.out, "report.json"), "wb").write(dump(report))
        print("\n".join(problems[:100])); print(json.dumps({"ok": False, "error": f"{len(problems)} 个问题，未写目录", "problemCount": len(problems)}, ensure_ascii=False)); sys.exit(1)
    cb = dump(cat)
    ptr = dict(dev0)   # 线上 dev 指针原样（schema、min_sdk…），只换 5 个键 + plans 的 4 个键；只给 SDK 本地预检用，不上传
    ptr.update({"pack": PACK, "catalog": CAT_BASE + "catalog.json", "catalog_sha256": sha(cb), "catalog_bytes": len(cb), "published_at": a.published_at})
    ptr["plans"] = dict(dev0["plans"]); ptr["plans"].update({"version": PLANS_VERSION, "url": plans_url, "bytes": len(plans_bytes), "sha256": sha(plans_bytes)})
    validate_catalog_pointer(ptr)
    if {k: v for k, v in ptr.items() if k not in PTR_CHANGED} != {k: v for k, v in dev0.items() if k not in PTR_CHANGED}: raise SystemExit("预览指针其他键被改动")
    if {k: v for k, v in ptr["plans"].items() if k not in PLANS_PTR_CHANGED} != {k: v for k, v in dev0["plans"].items() if k not in PLANS_PTR_CHANGED}:
        raise SystemExit("预览指针 plans 其他键被改动")
    open(os.path.join(a.out, "catalog.json"), "wb").write(cb); open(os.path.join(a.out, "catalog", "catalog.json"), "wb").write(sem_bytes)
    pp = os.path.join(a.out, PLANS_REL)
    if os.path.exists(pp) and rd(pp) != plans_bytes: raise SystemExit(f"{pp} 已存在且与本次生成不同，停下（不覆盖）")
    open(pp, "wb").write(plans_bytes)
    open(os.path.join(a.out, "pointer-preview.json"), "wb").write((json.dumps(ptr, ensure_ascii=False, indent=2) + "\n").encode())
    open(os.path.join(a.out, "media-receipts.json"), "wb").write(dump(receipts))
    report.update({"catalog": {"bytes": len(cb), "sha256": sha(cb)}, "semantic": {"bytes": len(sem_bytes), "sha256": sha(sem_bytes)},
                   "receipts": {"files": len(receipts), "totalBytes": sum(r["bytes"] for r in receipts)}, "pointerPreview": ptr})
    open(os.path.join(a.out, "report.json"), "wb").write(dump(report))
    plan.extend(pv_ents)
    plan.append({"id": None, "kind": "plans", "path": PLANS_REL, "objectKey": prefix + PLANS_REL, "source": pp,
                 "contentType": "application/json", "bytes": len(plans_bytes), "sha256": sha(plans_bytes), "inCatalog": False})
    for nme in ("catalog.json", "catalog/catalog.json", "report.json", "media-receipts.json"):
        b = rd(os.path.join(a.out, nme))
        plan.append({"id": None, "kind": "catalog", "path": nme, "objectKey": f"pack/{PACK}/{nme}", "source": os.path.join(a.out, nme),
                     "contentType": "application/json", "bytes": len(b), "sha256": sha(b)})
    for e in plan:
        if e["objectKey"].startswith("pack/channels/"): raise SystemExit("plan.json 里出现了渠道指针（不允许）")
    if os.path.isdir(os.path.join(a.out, "channels")): raise SystemExit(f"{a.out}/channels 目录存在（本发布不生成任何指针），停下")
    open(os.path.join(a.out, "plan.json"), "wb").write(dump(plan))
    print(json.dumps({"ok": True, "problemCount": 0, "catalog": report["catalog"], "semantic": report["semantic"], "uploadFiles": len(plan),
                      "mediaFiles": stat["mediaFiles"], "voiceFiles": stat["voiceFiles"], "planVoiceFiles": len(pv_ents), "plansFiles": 1,
                      "planVoiceManifest": {k: pvm[k] for k in ("bytes", "sha256")}, "new": stat["actions"], "untouched": stat["untouched"],
                      "plans": {k: plans_sum[k] for k in ("version", "bytes", "sha256", "warmupItems")}, "notes": notes,
                      "pointerPreview": {k: ptr[k] for k in ("pack", "catalog_sha256", "catalog_bytes")}}, ensure_ascii=False))


if __name__ == "__main__": main()
