#!/usr/bin/env python3
"""Flare 练前热身 r1 进包：r2-v25 → r2-v26（开哥 2026-11-25 22:15「可以」：热身 r1 五个新动作 + s-9090 双脚不动修正 正式出片、上传、做新 pack；
不切 dev/beta/stable 任何指针、不合并、不 tag）。
新动作部分照抄 tools/flare2-moves-r3/publish/build_r2_v22.py（codex/flare2-r3-publish 7f03532a，r2-v21 → r2-v22）；
s-9090 换片部分照抄 tools/vision-fix-r1/publish/build_r2_v25.py（codex/vision-fix-r1-publish 90ae2bf8）的 fixed 换片做法。

r2-v26 = 线上 r2-v25（285 个动作；2026-11-25 dev/beta/stable 三个指针都指向它，catalog sha 0c1529a0…）
  - 284 个动作逐字节不变（动作、语音、voiceGuide、共用词、定义字段、taxonomy 全部原样）；
  - s-9090 只换成片（新配方 catalog/production/flare-warmup-r1/recipes/s-9090.json，spec s-9090-wu1：双脚不动、坐实、上身直立）：
    files.video/cover/thumbnail → media/s-9090/r2-v26/…（只追加新键，不覆盖 r2-v23 旧片）；随之改 source / mediaRevision / revision / repairReason /
    recipe / sourceRevision（s-9090-wu1）/ latestOverrides / rhythm（fps/帧数/时长取新母帧，coverFrame = 新成片包 peak）/ trainingSemantics.evidence 的配方条目。
    文字、voiceGuide、语音、剂量、状态标志一律不变（文案不改，开哥 2026-11-25）；
  - 末尾追加 5 个热身新动作（tools/flare-warmup-r1/actions.json 的 actions 去掉 s-9090，按顺序）：成片 media/<id>/r2-v26/、语音 voice/<id>/r2-v26/<lang>/<clip>.m4a
    （仍在 pack/r2-v1/ 前缀下）；共用词沿用 r2-v25 的 voiceCommon，不重合成。
新动作的内容来源（都在本分支，脚本只搬运、不编写）：
  - 文字与 voiceGuide：catalog/production/flare-warmup-r1/text/<id>.json（AI 草稿，reviewStatus 原样写进目录；剂量 = 开哥口述定稿）；
  - 目录字段（肌群、器械、体位、类别、禁忌、替代）：tools/flare-warmup-r1/publish/pack-fields.json（草稿）；doseRange 取文字稿；
  - 节奏（fps、帧数、时长、封面帧）：正式渲染母帧/成片包 <render-root>/masters|packages/<id>/；
  - 媒体与语音：导出目录 <media-root>、语音目录 <voice-root>（voice_warmup.py 的输出）。
仓库里的文字稿 / 配方 / 名单 / 夹具一律按 HEAD 的 git blob 原字节取（gitbytes.py；Windows CRLF 检出同值），工作区有未提交改动就退出。

**不生成任何渠道指针**（没有 channels/ 目录）。只写 pointer-preview.json（= 线上 dev 指针原样只换 pack/catalog/catalog_sha256/catalog_bytes/published_at，
给 SDK 本地预检当作 dev 渠道用），它不上传、不在 plan.json 里。

  # 草稿（沙箱，没有成片和语音）：
  python3 tools/flare-warmup-r1/publish/build_r2_v26.py --out <dir> --source-commit <40 位> --draft
  # 定稿（渲染机）：
  python tools/flare-warmup-r1/publish/build_r2_v26.py --out F:/PoseHub-v3/app-pack/r2-v26 --source-commit <40 位> \
      --render-root <正式渲染目录> --media-root F:/PoseHub-v3/app-pack/r2-v26 --voice-root <语音目录>
定稿写 catalog.json、catalog/catalog.json、report.json、media-receipts.json、plan.json（上传清单：18 个成片 + 70 段新语音 + 最后 4 个目录文件 = 92）、
pointer-preview.json。有问题列出并拒绝写目录（退出码 1）。最后一行打印 JSON（ok、problemCount 等）。
"""
import argparse, copy, hashlib, json, os, re, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "tools", "app-pack"))
from catalog_pointer import default_published_at, published_at, validate_catalog_pointer  # noqa: E402
sys.path.insert(0, HERE)
import gitbytes  # noqa: E402

PACK, PREV = "r2-v26", "r2-v25"
CAT_BASE = f"https://media.uuugk.win/pack/{PACK}/"
SRC = os.path.join(HERE, "base-r2-v25")
SRC_CATALOG_SHA = "0c1529a07d6ccb3850965776a80b1ec28791094e0768de6a28b5338e8ab9ce05"   # 线上 pack/r2-v25/catalog.json（5,942,022 B；2026-11-25 dev/beta/stable 都指向它）
SRC_SEMANTIC_SHA = "be3161da38d41483c614d79bc89ad79dee0ff5ef840e70417c86366e46607648"  # 线上 pack/r2-v25/catalog/catalog.json（368,631 B）
SRC_DEV_SHA = "d10c0432c4a84d362f0abbaa7a6030ef05822cb2ce6be6f74ae8c11cdb073641"       # 线上 pack/channels/dev.json 原字节（2026-11-25 22:2x 读，551 B，pack r2-v25）
TEXT_DIR = "catalog/production/flare-warmup-r1/text"
RECIPE_DIR = "catalog/production/flare-warmup-r1/recipes"
PLAN_PATH = "tools/flare-warmup-r1/actions.json"
RENDER_BRANCH = "codex/flare-warmup-r1-publish"
RENDER_COMMIT = "6b9d73a04aa4197351bc10fa4d8edd11d014c224"   # tools/flare-warmup-r1/produce.mjs 的 RENDER（5 个热身动作的配方/spec 与样片 bef5157 逐字节相同）
SKIN = "v5-toon"
CROTCH = {"version": "r2", "patchSha256": "d9cba3010f778c5c499d9ed84242f107198e07ef6e3c4cafe5c4155a71016d5e"}   # render-masters-v5r2 默认 crotchfix-v5-r2
N_OLD = 285
REPLACE = "s-9090"
NEW_IDS = ["t-quadruped-wrist-shift", "t-quadruped-wrist-circle", "t-quadruped-backhand-press", "t-9090-back-knee-lift", "t-9090-hip-switch-planted"]
N_NEW = len(NEW_IDS)
KINDS = {"video": "rgb-alpha.mp4", "cover": "cover.alpha.webp", "thumbnail": "thumbnail.alpha.webp"}
CTYPE = {"video": "video/mp4", "cover": "image/webp", "thumbnail": "image/webp"}
SPEC = {"video": (720, 1440, "h264", "yuv420p"), "cover": (640, 640), "thumbnail": (192, 192)}
BASE_CLIPS = ["name", "primaryCue", "phase.start", "phase.peak", "phase.end"]
LANGS = ["zh", "en"]
SECTIONS = (("set", "set"), ("reminders", "rem"), ("steps", "step"))
FLAGS = ("reviewed", "userAccepted", "releaseEligible", "state", "status", "availableForTraining", "availableForApp", "trainingDefinitionComplete")
DEFINITION_FIELDS = ["purpose", "category", "muscles", "muscleGroups", "equipment", "position", "unilateral", "level", "scenes",
                     "defaultDose", "doseRange", "cues", "primaryCue", "cautions", "contraindications", "alternative"]
TEMPLATE_ID = "t-tuck-planche"   # 与 r2-v18…r2-v25 的 t- 新动作同一套键（单侧动作多 startingSide）
FIXED_FIELDS = {"files", "source", "mediaRevision", "revision", "repairReason", "recipe", "sourceRevision", "rhythm", "trainingSemantics"}
FILE_KEYS_CHANGED = ("path", "assetName", "downloadUrl", "bytes", "sha256", "width", "height", "codec", "pixelFormat", "status")
TOP_CHANGED = ("pack", "id", "sourceCommit", "previousPack", "mediaDistribution", "sourceRuns", "semanticCatalog", "actions",
               "latestOverrides", "trainingSemantics", "readyCount", "totalCount")
MD_CHANGED = ("version", "note", "mediaFiles", "mediaBytes", "voiceFiles", "voiceBytes")
TS_CHANGED = ("updatedActionIds", "updatedActionCount", "definitionCompleteIds", "definitionCompleteCount")
PTR_CHANGED = ("pack", "catalog", "catalog_sha256", "catalog_bytes", "published_at")
REPAIR_NEW = ("Flare 练前热身（开哥实战版）r1 新动作（V5 日漫 v5-toon，crotchfix-v5-r2；渲染内容 6b9d73a，样片 bef5157；"
              "开哥 2026-11-25 22:15 同意正式出片、上传、做新 pack，不切指针）")
REPAIR_FIX = ("Flare 练前热身 r1：s-9090 双脚不动修正（新配方 s-9090-wu1：双脚全程不动、坐实、上身直立；V5 v5-toon 重渲，crotchfix-v5-r2；"
              "渲染内容 6b9d73a；文字、语音、剂量不变；开哥 2026-11-25 21:54 同意修、22:15 同意进新 pack 替换旧片）")


def sha(b): return hashlib.sha256(b).hexdigest()
def rd(p):
    with open(p, "rb") as f: return f.read()
def jl(p):
    b = rd(p)
    for enc in ("utf-8-sig", "gbk"):   # Windows 上 compose.py 按本机编码（GBK）写 package.json（同 build_r2_v22）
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


def voice_guide(t):
    """文字稿 voiceGuide → 目录 voiceGuide（同 build_r2_v22）：status ready、自写句加 clipId；phaseCues none 写成 first-2-reps。"""
    g = copy.deepcopy(t["voiceGuide"]); g["status"] = "ready"; ids = []
    if g.get("phaseCues") == "none": g["phaseCues"] = "first-2-reps"
    for sec, short in SECTIONS:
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
    """正式母帧 / 成片包核对（6 个动作同一套）。返回 (m, pk) 或 (None, None)。"""
    mp = os.path.join(a.render_root, "masters", i, "layer-manifest.json")
    pp = os.path.join(a.render_root, "packages", i, "package.json")
    if not os.path.isfile(mp): problems.append(f"{i}: 缺正式母帧 masters/{i}/layer-manifest.json"); return None, None
    if not os.path.isfile(pp): problems.append(f"{i}: 缺正式成片包 packages/{i}/package.json"); return None, None
    m, pk = jl(mp), jl(pp)
    if m.get("complete") is not True: problems.append(f"{i}: 母帧不完整（complete={m.get('complete')}）")
    if [s.get("id") for s in m.get("skins", [])] != [SKIN]: problems.append(f"{i}: 母帧皮肤 ≠ [{SKIN}]")
    if (m.get("profile") or {}).get("id") != "v5": problems.append(f"{i}: 母帧 profile ≠ v5")
    if (m.get("recipe") or {}).get("sha256") != rsha or (m.get("recipe") or {}).get("path") != rp:
        problems.append(f"{i}: 母帧配方与本分支配方不同（不是这次的正式渲染？）")
    if m.get("size") != 1080 or m.get("fps") != 30: problems.append(f"{i}: 母帧 size/fps {m.get('size')}/{m.get('fps')} ≠ 1080/30")
    if pk.get("loopFrames", pk.get("framesUsed")) != m.get("loopFrames"): problems.append(f"{i}: 成片包帧数 ≠ 母帧帧数")
    cf = (m.get("v5") or {}).get("crotchFix")
    if not (isinstance(cf, dict) and cf.get("version") == CROTCH["version"] and cf.get("patchSha256") == CROTCH["patchSha256"]):
        problems.append(f"{i}: 母帧裆部补丁 {cf} ≠ crotchfix-v5-{CROTCH['version']}（权重 SHA {CROTCH['patchSha256'][:8]}…）")
    if (pk.get("flags") or {}).get("sampledOnly"): problems.append(f"{i}: 成片包 sampledOnly")
    return m, pk


def media_file(i, kind, a, base, o, problems):
    """新成片文件条目（字段集合 = o）。返回 (f, plan_entry or None)。"""
    suffix = KINDS[kind]; rel = f"media/{i}/{PACK}/{i}.{suffix}"
    f = {k: None for k in o}; f.update({k: v for k, v in o.items() if k in ("alpha",)})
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
    ap.add_argument("--render-root"); ap.add_argument("--media-root"); ap.add_argument("--voice-root")
    ap.add_argument("--published-at", type=published_at, default=default_published_at())
    ap.add_argument("--draft", "--dry-run", dest="draft", action="store_true")
    a = ap.parse_args()
    if not a.draft and not (a.render_root and a.media_root and a.voice_root): raise SystemExit("定稿需要 --render-root --media-root --voice-root")
    if len(a.source_commit) != 40: raise SystemExit("--source-commit 要 40 位完整提交号")
    os.chdir(ROOT)
    raw, sraw, devraw = blob(os.path.join(SRC, "catalog.json")), blob(os.path.join(SRC, "catalog", "catalog.json")), blob(os.path.join(SRC, "dev-pointer.json"))
    if sha(raw) != SRC_CATALOG_SHA: raise SystemExit(f"{PREV} catalog.json SHA 不符（base-r2-v25 不是线上 r2-v25）")
    if sha(sraw) != SRC_SEMANTIC_SHA: raise SystemExit(f"{PREV} catalog/catalog.json SHA 不符")
    if sha(devraw) != SRC_DEV_SHA: raise SystemExit("base-r2-v25/dev-pointer.json SHA 不符")
    prod = blob("tools/flare-warmup-r1/produce.mjs").decode("utf-8")
    if f"const RENDER='{RENDER_COMMIT}'" not in prod: raise SystemExit("produce.mjs 的 RENDER 不是 6b9d73a（渲染内容与本发布不符）")
    cat, sem, dev0 = json.loads(raw), json.loads(sraw), json.loads(devraw)
    before, sem_before = copy.deepcopy(cat), copy.deepcopy(sem)
    md = cat["mediaDistribution"]; base, prefix = md["baseUrl"], md["objectKeyPrefix"]
    tax = sem["taxonomy"]
    plan_json = jb(PLAN_PATH); plan_all = plan_json["actions"]
    plan_ts = [x for x in plan_all if x["id"] != REPLACE]
    fix_p = next((x for x in plan_all if x["id"] == REPLACE), None)
    fields = jb(os.path.join(HERE, "pack-fields.json"))
    old_ids = [x["id"] for x in cat["actions"]]
    tmpl = next(x for x in cat["actions"] if x["id"] == TEMPLATE_ID)
    problems, notes, receipts, plan = [], [], [], []
    stat = {"actions": 0, "replaced": 0, "untouched": 0, "mediaFiles": 0, "mediaBytes": 0, "voiceFiles": 0, "voiceBytes": 0, "pendingExport": 0, "pendingVoice": 0}
    if len(old_ids) != N_OLD or len(set(old_ids)) != N_OLD: problems.append(f"{PREV} 动作数 {len(old_ids)} ≠ {N_OLD}")
    new_ids = [x["id"] for x in plan_ts]
    if new_ids != NEW_IDS: problems.append(f"热身新动作名单 {new_ids} ≠ 预期 {NEW_IDS}")
    if set(new_ids) & set(old_ids): problems.append(f"新动作 id 已在 {PREV}：{sorted(set(new_ids) & set(old_ids))}")
    if fix_p is None or REPLACE not in old_ids: problems.append(f"{REPLACE} 不在名单或不在 {PREV}")
    if set(fields["actions"]) != set(new_ids): problems.append("pack-fields.json 动作集合与 actions.json（去掉 s-9090）不同")
    if plan_json.get("deferred"): problems.append(f"actions.json deferred 非空 {plan_json['deferred']}")
    vc_keys = {}
    for f in cat["voiceCommon"]["files"]: vc_keys.setdefault(f["language"], set()).add(f["key"])
    new_actions, new_drills = [], []

    # ================= s-9090 换片（vision-fix-r1 fixed 做法）
    if fix_p is not None and REPLACE in old_ids:
        i = REPLACE; idx = old_ids.index(i); act = cat["actions"][idx]; old = before["actions"][idx]
        rp = f"{RECIPE_DIR}/{i}.json"; rb = blob(rp); rsha = sha(rb); rec = json.loads(rb)
        spec = fix_p["spec"]
        if rec.get("spec") != spec: problems.append(f"{i}: 配方 spec {rec.get('spec')} ≠ 名单 {spec}")
        if rec.get("specSha256Lf") != spec_lf(spec): problems.append(f"{i}: 配方 specSha256Lf 与 spec 文件不符")
        if rsha == old["recipe"]["sha256"]: problems.append(f"{i}: 修正配方与 {PREV} 相同")
        if blob(rp, RENDER_COMMIT) != rb: problems.append(f"{i}: 配方与渲染内容 6b9d73a 里的不同")
        model, pk = None, None
        if a.render_root:
            m, pk = master_checks(i, rp, rsha, a, problems)
            if m is not None:
                model = m.get("productionModel")
                rh = act["rhythm"]
                rh.update({"fps": m["fps"], "frames": m["loopFrames"], "durationSeconds": m["durationSeconds"]})
                if "coverFrame" in rh: rh["coverFrame"] = pk["keyframes"]["peak"]
                if m["loopFrames"] != old["rhythm"]["frames"]: notes.append(f"{i}: 循环帧数 {old['rhythm']['frames']} → {m['loopFrames']}")
        if isinstance(model, dict): model = f"{model.get('profile')}@{model.get('version')}"
        model_s = model if isinstance(model, str) and model.startswith("coach-") else \
            f"coach-v3r3-wristfix@v5-toon (pose solved on {model or 'training-human-v3-armfix@0.1.0-r2'}; crotchfix-v5-r2)"
        for kind in KINDS:
            o = old["files"][kind]
            f, ent = media_file(i, kind, a, base, o, problems)
            for fk, fv in o.items():
                if fk not in FILE_KEYS_CHANGED: f[fk] = fv
            if ent:
                if ent["sha256"] == o["sha256"]: problems.append(f"{ent['path']}: 与 {PREV} 旧片字节完全相同（没换成新渲染？）")
                ent["objectKey"] = prefix + ent["path"]; plan.append(ent); receipts.append({k: ent[k] for k in ent if k != "source"})
                stat["mediaFiles"] += 1; stat["mediaBytes"] += ent["bytes"]
            elif not a.media_root: stat["pendingExport"] += 1
            act["files"][kind] = f
        act["source"] = {"branch": RENDER_BRANCH, "commit": a.source_commit, "renderCommit": RENDER_COMMIT,
                         "spec": {"path": spec, "sha256": spec_lf(spec)},
                         "mediaSet": os.path.basename(os.path.normpath(a.render_root)) if a.render_root else "pending-render", "model": model_s}
        act["mediaRevision"] = PACK; act["revision"] = f"{i}-{PACK}"; act["repairReason"] = REPAIR_FIX
        old_rp = old["recipe"]["path"]
        act["recipe"] = {"path": rp, "sha256": rsha, "fingerprint": "sha256:" + rsha}
        act["sourceRevision"] = os.path.basename(spec)[:-3]
        cat["latestOverrides"][i] = act["sourceRevision"]
        hit = 0
        for ev in act.get("trainingSemantics", {}).get("evidence", []):
            if ev.get("path") == old_rp: ev["path"], ev["sha256"] = rp, rsha; hit += 1
        if hit != 1: problems.append(f"{i}: trainingSemantics.evidence 里旧配方 {old_rp} 出现 {hit} 次（应 1）")
        stat["replaced"] += 1

    # ================= 5 个新动作（flare2-r3 做法）
    for p in plan_ts:
        i = p["id"]
        tp, rp, spec = f"{TEXT_DIR}/{i}.json", f"{RECIPE_DIR}/{i}.json", p["spec"]
        tb, rb = blob(tp), blob(rp)
        t, rec, pf = json.loads(tb), json.loads(rb), fields["actions"].get(i)
        if pf is None: continue
        tsha, rsha = sha(tb), sha(rb)
        if t.get("id") != i: problems.append(f"{i}: 文字稿 id 不符")
        if rec.get("spec") != spec: problems.append(f"{i}: 配方 spec {rec.get('spec')} ≠ 名单 {spec}")
        if rec.get("specSha256Lf") != spec_lf(spec): problems.append(f"{i}: 配方 specSha256Lf 与 spec 文件不符")
        if blob(rp, RENDER_COMMIT) != rb: problems.append(f"{i}: 配方与渲染内容 6b9d73a 里的不同")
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
            dur = max(w[1] for w in p["phases"]["all"]); frames = int(round(dur * 30)); cover_frame = frames // 2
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
            "trainingSemantics": {"status": "complete-unreviewed", "reviewed": False, "releaseEligible": False, "batchId": "flare-warmup-r1",
                                  "definitionComplete": True, "missingRequiredFields": [], "unknownFields": [],
                                  "evidence": [{"path": tp, "sha256": tsha}, {"path": rp, "sha256": rsha},
                                               {"path": "tools/flare-warmup-r1/publish/pack-fields.json", "actionId": i},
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
            "doseRangeSource": "flare-warmup-r1-text-draft-2026-11-25", "scenesSource": "inferred-from-equipment-and-position",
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
        want = set(tmpl) | ({"startingSide"} if t["unilateral"] else set())
        if set(act) != want: problems.append(f"{i}: 字段集合与 {TEMPLATE_ID} 不同 {sorted(set(act) ^ want)}")
        for kind in KINDS:
            f, ent = media_file(i, kind, a, base, tmpl["files"][kind], problems)
            act["files"][kind] = f
            if ent:
                ent["objectKey"] = prefix + ent["path"]; plan.append(ent); receipts.append({k: ent[k] for k in ent if k != "source"})
                stat["mediaFiles"] += 1; stat["mediaBytes"] += ent["bytes"]
            elif not a.media_root: stat["pendingExport"] += 1
        # ---- 语音（基础 5 句 + 自写引导句，中英；同 build_r2_v22）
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
    ts = cat["trainingSemantics"]
    for k in ("updatedActionIds", "definitionCompleteIds"): ts[k] = ts[k] + [x["id"] for x in new_actions]
    ts["updatedActionCount"] = len(ts["updatedActionIds"]); ts["definitionCompleteCount"] = len(ts["definitionCompleteIds"])

    # ---- 旧 285 个：284 个逐字节不变；s-9090 只改换片允许的字段
    for x, y in zip(cat["actions"], before["actions"]):
        i = y["id"]
        if x["id"] != i: problems.append(f"动作顺序变了 {x['id']} ≠ {i}"); continue
        if i != REPLACE:
            if dump(x) != dump(y): problems.append(f"{i}: {PREV} 旧动作被改动")
            else: stat["untouched"] += 1
            continue
        if set(x) ^ set(y): problems.append(f"{i}: 字段集合变了 {sorted(set(x) ^ set(y))}")
        for k in set(x) | set(y):
            if k not in FIXED_FIELDS and x.get(k) != y.get(k): problems.append(f"{i}: 不允许改的字段 {k} 被改动")
        for f in FLAGS:
            if x.get(f) != y.get(f): problems.append(f"{i}: 状态标志 {f} 被改动")
        if set(x["rhythm"]) != set(y["rhythm"]): problems.append(f"{i}: rhythm 键集合变了")
        for k in ("execution", "executionStatus", "executionSource", "videoLoopIsTrainingDose", "policy"):
            if x["rhythm"].get(k) != y["rhythm"].get(k): problems.append(f"{i}: rhythm.{k} 被改动")
        ts0, ts1 = dict(y.get("trainingSemantics") or {}), dict(x.get("trainingSemantics") or {})
        ts0.pop("evidence", None); ts1.pop("evidence", None)
        if ts0 != ts1: problems.append(f"{i}: trainingSemantics 除 evidence 外被改动")
        for k in KINDS:
            if set(x["files"][k]) != set(y["files"][k]): problems.append(f"{i}: files.{k} 字段集合变了")
            for fk, fv in y["files"][k].items():
                if fk not in FILE_KEYS_CHANGED and x["files"][k].get(fk) != fv: problems.append(f"{i}: files.{k}.{fk} 被改动")
            if not x["files"][k]["path"].startswith(f"media/{i}/{PACK}/"): problems.append(f"{i}.{k} 不是 {PACK} 新键")
        if x.get("voice") != y.get("voice") or x.get("voiceGuide") != y.get("voiceGuide"): problems.append(f"{i}: 语音被改动（文案不改）")
    for x, y in zip(sem["drills"], sem_before["drills"]):
        if dump(x) != dump(y): problems.append(f"{y['id']}: {PREV} 旧 drill 被改动")
    if len(sem["drills"]) != len(sem_before["drills"]) + len(new_drills): problems.append("semantic drills 数量不对")
    drills = {d["id"]: d for d in sem["drills"]}
    for act in cat["actions"]:
        d = drills.get(act["id"])
        if d is None: problems.append(f"{act['id']}: semantic catalog 没有这个 drill"); continue
        if act["nameZh"] != d["name"]["zh"]: problems.append(f"{act['id']}: nameZh 与 semantic catalog 不一致")
        for f in DEFINITION_FIELDS:
            if f in act and act[f] != d.get(f): problems.append(f"{act['id']}: {f} 与 semantic catalog 不一致")
    # 路径唯一、在前缀内；上传对象全是 r2-v26 新键、不与已有对象重名
    seen = set()
    for act in cat["actions"]:
        for f in list(act["files"].values()) + ((act.get("voice") or {}).get("files") or []):
            if f["path"] in seen: problems.append(f"重复路径 {f['path']}")
            seen.add(f["path"])
            if f["downloadUrl"] != base + f["path"]: problems.append(f"downloadUrl 不符 {f['path']}")
    old_paths = {f["path"] for x in before["actions"] for f in list(x["files"].values()) + (x.get("voice") or {}).get("files", [])}
    old_paths |= {f["path"] for f in before["voiceCommon"]["files"]}
    for e in plan:
        if e["path"] in old_paths: problems.append(f"上传对象与 {PREV} 已有对象重名 {e['path']}（只追加，不覆盖）")
        if not re.match(rf"^(media|voice)/{re.escape(e['id'])}/{PACK}/", e["path"]): problems.append(f"{e['path']} 不是 {PACK} 新键")
    if a.media_root and stat["mediaFiles"] != 3 * (N_NEW + 1): problems.append(f"成片 {stat['mediaFiles']} ≠ {3 * (N_NEW + 1)}")
    want_v = sum(2 * (len(BASE_CLIPS) + len(voice_guide(jb(f'{TEXT_DIR}/{x}.json'))[1])) for x in NEW_IDS)
    if a.voice_root and stat["voiceFiles"] != want_v: problems.append(f"新语音 {stat['voiceFiles']} ≠ {want_v}")

    # ---- 顶层
    allv = cat["voiceCommon"]["files"] + [f for x in cat["actions"] for f in (x.get("voice") or {}).get("files", [])]
    md.update({"mediaFiles": sum(len(x["files"]) for x in cat["actions"]),
               "mediaBytes": sum(f["bytes"] or 0 for x in cat["actions"] for f in x["files"].values()),
               "voiceFiles": len(allv), "voiceBytes": sum(f["bytes"] or 0 for f in allv), "version": f"posehub-app-pack-{PACK}",
               "note": f"{PACK}：{PREV} 为基线，s-9090 换成双脚不动修正版成片（media/s-9090/{PACK}/，文字语音不变）+ 追加 Flare 练前热身 r1 新动作 {N_NEW} 个"
                       f"（V5 v5-toon 成片 media/<id>/{PACK}/、语音 voice/<id>/{PACK}/；共用词沿用 {PREV}）。新动作文字为 AI 草稿，未经开哥审核；本目录发布时不切任何渠道指针"})
    cat["sourceRuns"] = cat["sourceRuns"] + [{"batch": os.path.basename(os.path.normpath(a.render_root)) if a.render_root else "pending-render",
                                              "commit": RENDER_COMMIT, "selectedActions": len(new_actions) + stat["replaced"],
                                              "replaces": f"{PREV} media of s-9090 (planted-feet fix s-9090-wu1) + {N_NEW} new Flare warm-up r1 actions (V5 toon, crotchfix-v5-r2)"}]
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
        if k != REPLACE and cat["latestOverrides"].get(k) != v: problems.append(f"latestOverrides.{k} 被改动")
    if cat["voiceCommon"] != before["voiceCommon"]: problems.append("voiceCommon 被改动")

    report = {"pack": PACK, "from": PREV, "fromCatalogSha256": SRC_CATALOG_SHA, "renderBranch": RENDER_BRANCH, "renderCommit": RENDER_COMMIT,
              "skin": SKIN, "crotchfix": f"crotchfix-v5-{CROTCH['version']}", "mediaPrefix": prefix, "catalogPrefix": f"pack/{PACK}/",
              "sourceCommit": a.source_commit, "actions": len(cat["actions"]), "replaced": [REPLACE], "newActions": [x["id"] for x in new_actions],
              "stats": stat, "minSdk": dev0.get("min_sdk"), "textReviewStatus": sorted({x["reviewStatus"] for x in new_actions}),
              "notes": notes, "problems": problems, "channelsGenerated": [], "pointersUntouched": True}
    os.makedirs(os.path.join(a.out, "catalog"), exist_ok=True)
    if a.draft:
        cb = dump(cat); open(os.path.join(a.out, "catalog.draft.json"), "wb").write(cb)
        open(os.path.join(a.out, "catalog", "catalog.json"), "wb").write(sem_bytes)
        report.update({"draft": True, "problemCount": len(problems), "catalogDraft": {"bytes": len(cb), "sha256": sha(cb)}})
        open(os.path.join(a.out, "report.json"), "wb").write(dump(report))
        print(json.dumps({"ok": not problems, "draft": True, "actions": len(cat["actions"]), "replaced": stat["replaced"], "new": stat["actions"],
                          "untouched": stat["untouched"], "expectVoiceFiles": want_v, "stats": stat, "problems": problems[:30],
                          "problemCount": len(problems)}, ensure_ascii=False))
        sys.exit(1 if problems else 0)
    report["problemCount"] = len(problems)
    if problems:
        open(os.path.join(a.out, "report.json"), "wb").write(dump(report))
        print("\n".join(problems[:100])); print(json.dumps({"ok": False, "error": f"{len(problems)} 个问题，未写目录", "problemCount": len(problems)}, ensure_ascii=False)); sys.exit(1)
    cb = dump(cat)
    ptr = dict(dev0)   # 线上 dev 指针原样（min_sdk、plans…），只换 5 个键；只给 SDK 本地预检用，不上传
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
                      "mediaFiles": stat["mediaFiles"], "voiceFiles": stat["voiceFiles"], "replaced": stat["replaced"], "new": stat["actions"],
                      "untouched": stat["untouched"], "notes": notes, "pointerPreview": {k: ptr[k] for k in ("pack", "catalog_sha256", "catalog_bytes")}},
                     ensure_ascii=False))


if __name__ == "__main__": main()
