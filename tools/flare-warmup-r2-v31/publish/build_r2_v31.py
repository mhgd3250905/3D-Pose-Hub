#!/usr/bin/env python3
"""Flare 练前热身 r4 进包 + 热身分段：pack r2-v30 → r2-v31（追加 4 个动作）与 plans flare-plans-r4 → flare-plans-r5（练前拉伸 / 肌群激活分段）。
依据：开哥 2026-11-28 22:50–22:52 主聊天：肌群激活第一版 = r4 第 15/16/17 项 + 4 个热身 r4 新动作，其余 18 项为练前拉伸；正式渲染 4 个新动作、发新包、只切 dev。
做法：动作部分照抄 tools/flare-warmup-r2/publish/build_r2_v27.py（r2-v26 → r2-v27：只追加训练说明完整的新动作），基线 / 指针预览 / 只追加核对照抄
tools/airflare-r2-v30/publish/build_r2_v30.py（本分支的上一个发布）。

r2-v31 = 线上 r2-v30（296 个动作；catalog sha 40eab909…，6,202,228 B；2026-11-28 22:5x 读，dev / beta / stable 都指向 r2-v30）
  - 296 个动作逐字节不变（含 breaking-airflare；动作、语音、voiceGuide、共用词、taxonomy、latestOverrides 全部原样）；
  - 末尾追加 4 个（tools/flare-warmup-r4/actions.json 的顺序）：t-wall-leg-arc-swing、t-high-plank-back-kick、glute-max-A-straight-line、t-prone-straight-leg-raise。
    训练说明完整（trainingDefinitionComplete=true，进 semantic catalog 的 drills，AI catalog 有它们）：Flare 的计划校验（validateTrainingPlan）要求计划里每个 drill
    都在 AI catalog 里，否则 UnknownTrainingDrills、整个热身不能开始，所以不能像 Air Flare 那样登记为「训练说明待补」。
    **没有语音**（本次不合成）：新动作不写 voice / voiceGuide 两个键（同 r2-v30 的 breaking-airflare；SDK 把没有 voice.files 的动作当「语音待补」，六版都能解析）。
    成片 media/<id>/r2-v31/ 3 个（video / cover / thumbnail，SDK 0.8.0 起每个动作必须恰好有这三个，否则整份目录 catalog_invalid）。
  - semantic catalog（catalog/catalog.json）= r2-v30 原样 + 追加 4 个 drill（source / generatedAt 更新），旧 drill 逐字节不变。
新动作的内容来源（都在本分支，脚本只搬运、不编写）：文字 catalog/production/flare-warmup-r4/text/<id>.json（AI 草稿，剂量 = 开哥定）；
目录字段 tools/flare-warmup-r2-v31/publish/pack-fields.json；配方 catalog/production/flare-warmup-r4/recipes/（必须 = 渲染内容 c630af2 里的）；
节奏（fps、帧数、时长、封面帧）取正式渲染母帧 / 成片包 <render-root>/masters|packages/<id>/。

flare-plans-r5 = 线上 flare-plans-r4（38,347 B，sha 99895ef1…）只改 version / min_catalog_pack（r2-v31）/ general-warmup（见 plans-r5-fields.json）；
冷身 3 个计划逐字节不变、voice_manifest 不变（flare-plan-voice-r3，不加口播）。写到 <out>/plans/flare-plans-r5/flare-plans.json，上传键
pack/r2-v1/plans/flare-plans-r5/flare-plans.json（与 r3 / r4 同一规则）。

**不生成任何渠道指针**（没有 channels/ 目录）。只写 pointer-preview.json（= 线上 dev 指针原样，只换 pack / catalog / catalog_sha256 / catalog_bytes / published_at
与 plans 的 version / url / bytes / sha256；给 SDK 本地预检当 dev 渠道用），不上传、不在 plan.json 里。
仓库里的文字 / 配方 / 名单 / 夹具一律按 HEAD 的 git blob 原字节取（gitbytes.py），工作区有未提交改动就退出。

  # 草稿（沙箱，没有成片）：
  python3 tools/flare-warmup-r2-v31/publish/build_r2_v31.py --out <dir> --source-commit <40 位> --draft
  # 定稿（渲染机）：
  python tools/flare-warmup-r2-v31/publish/build_r2_v31.py --out F:/PoseHub-v3/app-pack/r2-v31 --source-commit <40 位> \
      --render-root <正式渲染目录> --media-root F:/PoseHub-v3/app-pack/r2-v31
定稿写 catalog.json、catalog/catalog.json、report.json、media-receipts.json、plans/flare-plans-r5/flare-plans.json、plan.json（上传清单：12 个成片 + 1 个 plans
+ 最后 4 个目录文件 = 17）、pointer-preview.json。有问题列出并拒绝写目录（退出码 1）。最后一行打印 JSON。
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
TEMPLATE_ID = "t-quadruped-straight-leg-raise"   # r2-v27 热身新动作的键集合（单侧多 startingSide）；新动作去掉 voice / voiceGuide
NO_VOICE_KEYS = ("voice", "voiceGuide")
TOP_CHANGED = ("pack", "id", "sourceCommit", "previousPack", "mediaDistribution", "sourceRuns", "semanticCatalog", "actions",
               "latestOverrides", "trainingSemantics", "readyCount", "totalCount")
MD_CHANGED = ("version", "note", "mediaFiles", "mediaBytes")
TS_CHANGED = ("updatedActionIds", "updatedActionCount", "definitionCompleteIds", "definitionCompleteCount")
PTR_CHANGED = ("pack", "catalog", "catalog_sha256", "catalog_bytes", "published_at", "plans")
PLANS_PTR_CHANGED = ("version", "url", "bytes", "sha256")   # plans.min_sdk 不变（1.0.2）
SECTIONS = ("stretch", "activation")
REPAIR_NEW = ("Flare 练前热身 r4 新动作（V5 日漫 v5-toon，crotchfix-v5-r2；渲染内容 c630af2，样片 qa/flare-warmup-r4 30c1299 / b6bfbea；"
              "开哥 2026-11-28 22:50–22:52 定肌群激活第一版并同意正式渲染、发新包、只切 dev）；本包不配语音")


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
                        "-of", "json", p], capture_output=True, text=True)
    return (json.loads(o.stdout or "{}").get("streams") or [{}])[0]


def exec_phases(phases):
    if not phases: return ""
    return "; ".join(f"{p['id']}={p['seconds']:g}s" + (f"@{p['cue']}" if p.get("cue") else "") for p in phases)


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


# ---------------------------------------------------------------- plans r5
def build_plans(texts, cat_ids, ai_ids, problems):
    """flare-plans-r4 原字节 → flare-plans-r5 字节。只改 version / min_catalog_pack / general-warmup。返回 (bytes, summary)。"""
    raw = blob(PLANS_SRC)
    if sha(raw) != PLANS_SRC_SHA: raise SystemExit("base-plans-r4/flare-plans.json 不是线上 flare-plans-r4 原字节")
    if sha(blob(VOICE_MANIFEST)) != VOICE_MANIFEST_SHA: raise SystemExit("base-plans-r4/flare-plan-voice-r3.manifest.json 不是线上原字节")
    r4 = json.loads(raw)
    if dump(r4) != raw: raise SystemExit("flare-plans-r4 按 indent=1 重写不能逐字节还原（格式变了，停下）")
    F = jb(PLANS_FIELDS)
    if r4.get("version") != PLANS_PREV: problems.append(f"plans 基线 version {r4.get('version')} ≠ {PLANS_PREV}")
    vm = r4["voice_manifest"]
    if (vm.get("sha256"), vm.get("bytes")) != (VOICE_MANIFEST_SHA, len(blob(VOICE_MANIFEST))): problems.append("r4 voice_manifest 不是 flare-plan-voice-r3")
    r5 = copy.deepcopy(r4)
    r5["version"] = F["version"]; r5["min_catalog_pack"] = F["minCatalogPack"]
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
    voice_files = {l["file"].split("/")[-1][:-4] for l in json.loads(blob(VOICE_MANIFEST))["lines"]}
    for n in F["newItems"]:
        i = n["drill"]; t = texts.get(i)
        if t is None: problems.append(f"plans 新项 {i} 不是本批新动作"); continue
        it = {"drill": i, "section": "activation"}
        it.update({k: n[k] for k in ("sets", "reps", "perSide", "restSeconds") if k in n})
        it.update({"displayName": t["name"]["zh"], "displayNameEn": t["name"]["en"], "voiceKey": f"supplemental.general-warmup-r3.{i}"})
        dd = t["defaultDose"]
        if (it["sets"], it["reps"]) != (dd["sets"], dd["reps"]): problems.append(f"plans 新项 {i} 剂量 {it['sets']}×{it['reps']} ≠ 文字稿 defaultDose {dd['sets']}×{dd['reps']}")
        if bool(it.get("perSide")) != bool(t["unilateral"]): problems.append(f"plans 新项 {i} perSide 与文字稿 unilateral 不一致")
        if it["voiceKey"] in voice_files or any(v.startswith(it["voiceKey"] + ".") for v in voice_files): problems.append(f"plans 新项 {i} voiceKey 撞上 manifest 里已有口播")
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
        if k not in ("version", "min_catalog_pack", "plans") and r4.get(k) != r5.get(k): problems.append(f"plans 顶层 {k} 被改动")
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
    return b, {"version": r5["version"], "minCatalogPack": r5["min_catalog_pack"], "bytes": len(b), "sha256": sha(b),
               "warmupItems": len(w["items"]), "stretch": [x["drill"] for x in stretch], "activation": [x["drill"] for x in activation],
               "estimatedMinutes": w["estimatedMinutes"], "voiceManifest": r5["voice_manifest"]}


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
    stat = {"actions": 0, "untouched": 0, "mediaFiles": 0, "mediaBytes": 0, "pendingExport": 0}
    if len(old_ids) != N_OLD or len(set(old_ids)) != N_OLD: problems.append(f"{PREV} 动作数 {len(old_ids)} ≠ {N_OLD}")
    new_ids = [x["id"] for x in plan_all]
    if new_ids != NEW_IDS: problems.append(f"热身 r4 新动作名单 {new_ids} ≠ 预期 {NEW_IDS}")
    if set(new_ids) & set(old_ids): problems.append(f"新动作 id 已在 {PREV}：{sorted(set(new_ids) & set(old_ids))}")
    if set(fields["actions"]) != set(new_ids): problems.append("pack-fields.json 动作集合与 actions.json 不同")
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
            "status": "active",
        }
        if t["unilateral"]:
            if t.get("startingSide") not in ("left", "right"): problems.append(f"{i}: 单侧动作缺 startingSide")
            act["startingSide"] = t["startingSide"]
        want = (set(tmpl) - set(NO_VOICE_KEYS) - {"startingSide"}) | ({"startingSide"} if t["unilateral"] else set())
        if set(act) != want: problems.append(f"{i}: 字段集合与 {TEMPLATE_ID}（去掉 voice / voiceGuide）不同 {sorted(set(act) ^ want)}")
        for kind in KINDS:
            f, ent = media_file(i, kind, a, base, tmpl["files"][kind], problems)
            act["files"][kind] = f
            if ent:
                ent["objectKey"] = prefix + ent["path"]; plan.append(ent); receipts.append({k: ent[k] for k in ent if k != "source"})
                stat["mediaFiles"] += 1; stat["mediaBytes"] += ent["bytes"]
            elif not a.media_root: stat["pendingExport"] += 1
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
        if not re.match(rf"^media/{re.escape(e['id'])}/{PACK}/", e["path"]): problems.append(f"{e['path']} 不是 {PACK} 新键")
    if a.media_root and stat["mediaFiles"] != 3 * N_NEW: problems.append(f"成片 {stat['mediaFiles']} ≠ {3 * N_NEW}")

    # ---- plans r5（drill 必须在 r2-v31、训练说明完整）
    cat_ids = {x["id"] for x in cat["actions"]}
    ai_ids = {x["id"] for x in cat["actions"] if x.get("trainingDefinitionComplete") and x["id"] in drills}
    plans_bytes, plans_sum = build_plans(texts, cat_ids, ai_ids, problems)
    plans_url = base + PLANS_REL

    # ---- 顶层
    md.update({"mediaFiles": sum(len(x["files"]) for x in cat["actions"]),
               "mediaBytes": sum(f["bytes"] or 0 for x in cat["actions"] for f in x["files"].values()),
               "version": f"posehub-app-pack-{PACK}",
               "note": f"{PACK}：{PREV} 为基线（{N_OLD} 个动作、语音、共用词不变）+ 追加 Flare 练前热身 r4 新动作 {N_NEW} 个"
                       f"（V5 v5-toon 成片 media/<id>/{PACK}/；训练说明完整、进 semantic catalog；本包不配语音）。新动作文字为 AI 草稿，未经开哥审核；"
                       f"计划 {PLANS_VERSION}（练前拉伸 / 肌群激活分段）另发 {PLANS_REL}"})
    cat["sourceRuns"] = cat["sourceRuns"] + [{"batch": os.path.basename(os.path.normpath(a.render_root)) if a.render_root else "pending-render",
                                              "commit": RENDER_COMMIT, "selectedActions": len(new_actions),
                                              "replaces": f"none ({PREV} unchanged) + {N_NEW} new Flare warm-up r4 actions (V5 toon, crotchfix-v5-r2, no voice)"}]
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
              "voiceFilesAdded": 0, "plans": {**plans_sum, "url": plans_url, "objectKey": prefix + PLANS_REL},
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
                      "mediaFiles": stat["mediaFiles"], "plansFiles": 1, "new": stat["actions"], "untouched": stat["untouched"],
                      "plans": {k: plans_sum[k] for k in ("version", "bytes", "sha256", "warmupItems")}, "notes": notes,
                      "pointerPreview": {k: ptr[k] for k in ("pack", "catalog_sha256", "catalog_bytes")}}, ensure_ascii=False))


if __name__ == "__main__": main()
