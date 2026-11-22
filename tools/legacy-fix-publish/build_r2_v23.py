#!/usr/bin/env python3
"""旧动作修复 r1 正式发布：r2-v22 → r2-v23（开哥 2026-11-22 11:34 同意：正式出片、上传、发新 pack，只切 dev；beta/stable、合并、tag、reviewed 都不动）。

r2-v23 = 线上 r2-v22（285 个动作；dev 当前指向它）为基线，只换 tools/legacy-fix-publish/actions.json 的 64 个动作：
  - 64 个（fixed 20 + crotchOnly 44）：files.video/cover/thumbnail 换成本次正式渲染（render-masters-v5-cf2 --crotchfix r2）导出的新成片，
    新对象键 media/<id>/r2-v23/<id>.{rgb-alpha.mp4,cover.alpha.webp,thumbnail.alpha.webp}（只追加，不覆盖旧片）；
    随之只改媒体出处字段 source / mediaRevision / revision / repairReason。
  - fixed 20 个另改：recipe（指向 catalog/production/legacy-fix-r1/recipes）、sourceRevision、latestOverrides、rhythm（fps/帧数/时长/封面帧取新母帧）、
    trainingSemantics.evidence 里的配方条目。crotchOnly 44 个配方不变，rhythm 必须与 r2-v22 相同（只换裆部权重，不改动作）。
  - 文字改动 3 个（s-9090、s-butterfly、h-sumo-pry，文字稿 catalog/production/legacy-fix-r1/text，reviewStatus 原样 = 未审）：
    套用与 r2-v14/r2-v16 相同的 apply_text（tools/app-pack/build_r2_v14.py 同一份映射；category/position/器械沿用目录不改；doseRange 只在默认剂量落在
    已有范围外时放宽；文字稿明写 doseRange 时整体替换，s-9090 用此定 reps [4,12]），poseHubText 不带内部字段 decision/proposal/review；voiceGuide 同 r2-v16 起的下发做法（次数类 phaseCues none → first-2-reps）。
    语音：每一句（动作名、开组要领、三句相位、voiceGuide 自写句，中英）文字与 r2-v22 相同就原样沿用旧条目；文字变了的用 voice_lfx.py 新合成的
    voice/<id>/r2-v23/<lang>/<clip>.m4a；r2-v22 有而新文字稿没有的句子从 voice.files 去掉（对象不删）。
  - 其余 221 个动作、voiceCommon、taxonomy、状态标志（reviewed/releaseEligible/state/status…）逐字节不变（脚本逐个核对，任何别的改动都算问题）。
  - 只生成 channels/dev.json（= 线上 dev 指针原样，只换 pack/catalog/catalog_sha256/catalog_bytes/published_at；min_sdk、plans 等其他键原样）
    和 channels/dev.rollback.json（= 线上 dev 指针原字节，回滚用）。不生成 beta/stable。plan.json 里没有任何 pack/channels/ 键。

  # 干跑（沙箱/渲染机都可以，没有成片和语音）：
  python tools/legacy-fix-publish/build_r2_v23.py --dry-run --out <dir> --source-commit <40 位>
  # 定稿（渲染机）：
  python tools/legacy-fix-publish/build_r2_v23.py --out F:/PoseHub-v3/app-pack/r2-v23 --source-commit <40 位> \
      --render-root <正式渲染目录> --media-root F:/PoseHub-v3/app-pack/r2-v23 --voice-root <语音目录>
定稿写 catalog.json、catalog/catalog.json、report.json、media-receipts.json、plan.json（上传清单：192 个成片 + 新语音 + 最后 4 个目录文件）、
channels/dev.json、channels/dev.rollback.json。有问题列出并拒绝写目录（退出码 1）。最后一行打印 JSON（ok、problemCount 等）。
"""
import argparse, copy, hashlib, json, os, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "tools", "app-pack"))
sys.path.insert(0, os.path.join(ROOT, "tools", "action-package-v3"))
from catalog_pointer import default_published_at, published_at, validate_catalog_pointer  # noqa: E402
sys.path.insert(0, HERE)
import gitbytes  # noqa: E402  仓库文件按 HEAD blob 原字节算 SHA（Windows CRLF 检出与 LF 检出同值）

PACK, PREV = "r2-v23", "r2-v22"
CAT_BASE = f"https://media.uuugk.win/pack/{PACK}/"
SRC = os.path.join(HERE, "base-r2-v22")
SRC_CATALOG_SHA = "bcb139236691df601c63b91cf317242fb124f346c3427d30bec71e18715bf647"   # 线上 pack/r2-v22/catalog.json（5,928,849 B；dev 指向它）
SRC_SEMANTIC_SHA = "84605e8e559ce006d1719ad0537ab2080895a055f18e03d66381c85e0d09756c"  # 线上 pack/r2-v22/catalog/catalog.json（368,621 B）
SRC_DEV_SHA = "792699e2717a2f067ae888ca9967edc57ba93bdf90e4e6901419b35252c3de3b"       # 线上 pack/channels/dev.json 原字节（2026-11-22 11:5x 读）
TEXT_DIR = "catalog/production/legacy-fix-r1/text"
V3_TEXT_DIR = "catalog/production/v3-text"
RENDER_BRANCH = "codex/legacy-fix-publish"
RENDER_COMMIT = "81e8ce3294187902845136b7794ef5c863c3b821"   # produce-final.mjs 的 RENDER（= b5v 样片的渲染内容）
SKIN = "v5-toon"
N_ACTIONS, N_PLAN = 285, 64
KINDS = {"video": "rgb-alpha.mp4", "cover": "cover.alpha.webp", "thumbnail": "thumbnail.alpha.webp"}
CTYPE = {"video": "video/mp4", "cover": "image/webp", "thumbnail": "image/webp"}
BASE_CLIPS = ["name", "primaryCue", "phase.start", "phase.peak", "phase.end"]
ROLES = {"name": "intro", "primaryCue": "intro", "phase.start": "phase", "phase.peak": "phase", "phase.end": "phase"}
LANGS = ["zh", "en"]
SECTIONS = (("set", "set"), ("reminders", "rem"), ("steps", "step"))
FLAGS = ("reviewed", "userAccepted", "releaseEligible", "state", "status", "availableForTraining", "availableForApp", "trainingDefinitionComplete")
# 与 SDK _definitionFields 同一张表（同 build_r2_v14/v18/v22）
DEFINITION_FIELDS = ["purpose", "category", "muscles", "muscleGroups", "equipment", "position", "unilateral", "level", "scenes",
                     "defaultDose", "doseRange", "cues", "primaryCue", "cautions", "contraindications", "alternative"]
MEDIA_FIELDS = {"files", "source", "mediaRevision", "revision", "repairReason"}
FIXED_FIELDS = MEDIA_FIELDS | {"recipe", "sourceRevision", "rhythm", "trainingSemantics"}
TEXT_FIELDS = FIXED_FIELDS | {"nameZh", "nameEn", "purpose", "purposeEn", "cues", "cuesEn", "primaryCue", "cautions", "cautionsEn", "commonErrors",
                              "phases", "training", "defaultDose", "unilateral", "reviewStatus", "level", "activeMuscles", "synergistMuscles",
                              "startingSide", "poseHubText", "doseRange", "voiceGuide", "voice"}
FILE_KEYS_CHANGED = ("path", "assetName", "downloadUrl", "bytes", "sha256", "width", "height", "codec", "pixelFormat", "status")
TOP_CHANGED = ("pack", "id", "sourceCommit", "previousPack", "mediaDistribution", "sourceRuns", "semanticCatalog", "actions", "latestOverrides")
MD_CHANGED = ("version", "note", "mediaFiles", "mediaBytes", "voiceFiles", "voiceBytes")
DRILL_TEXT_KEYS = ("name", "purpose", "cues", "primaryCue", "cautions", "defaultDose", "doseRange", "unilateral", "level", "review")
POSEHUB_TEXT_DROP = ("voiceGuide", "review", "decision", "proposal", "doseRange")   # decision/proposal 是内部记录；doseRange 进目录 doseRange，不进 poseHubText
REVIEW_EXTRA = {"unreviewed-legacy-fix-r1", "user-selected-legacy-fix-r1"}   # 旧动作修复文字稿的未审状态（text.py REVIEW 表外，只放过这一项）
REPAIR = ("旧动作修复 r1（V5 v5-toon 正式重渲，裆部补丁 crotchfix-v5-r2；渲染内容 81e8ce3；开哥 2026-11-22 11:34 同意正式出片、上传、发新 pack，只切 dev）")
REPAIR_CF = ("旧动作修复 r1 裆部补丁 crotchfix-v5-r2（同一配方 V5 v5-toon 重渲，只换裆部蒙皮权重；渲染内容 81e8ce3；开哥 2026-11-22 11:34 同意，只切 dev）")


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


def blob(p):
    """仓库文件的 HEAD blob 原字节（配方、文字稿、base-r2-v22 夹具）：不读工作区字节，Windows CRLF 检出也是同一个 SHA；工作区有未提交改动就退出。"""
    try: return gitbytes.blob(p)
    except gitbytes.BlobError as e: raise SystemExit(str(e))
def blob_sha(p): return sha(blob(p))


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


def in_range(v, r): return r is None or (r[0] <= v <= r[1])


def text_problems(t, aid):
    """仓库文字规则（tools/action-package-v3/text.py，语音流程用同一套）；只放过旧动作修复的未审 reviewStatus。"""
    import text as T
    T.REVIEW = set(T.REVIEW) | REVIEW_EXTRA
    return [f"{aid}: 文字稿不过 text.py 规则：{e}" for e in T.validate(t, aid)]


def voice_guide(t):
    """文字稿 voiceGuide → 目录 voiceGuide（同 build_r2_v22.voice_guide：status ready、自写句加 clipId、次数类 phaseCues none → first-2-reps）。"""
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


def wanted_clips(t):
    """{(clipId, lang): text}：动作名、开组要领、三句相位 + voiceGuide 自写句（与 voice_lfx.py 同一规则）。"""
    prim = next(c for c in t["cues"] if c.get("primary"))["text"]
    vs = {"name": t["name"], "primaryCue": prim, **{f"phase.{k}": t["phases"][k] for k in ("start", "peak", "end")}}
    _, gids = voice_guide(t)
    out = {}
    for lang in LANGS:
        for c in BASE_CLIPS: out[(c, lang)] = vs[c][lang]
        for cid, x in gids: out[(cid, lang)] = x[lang]
    return out, [c for c, _ in gids]


def apply_text(act, drill, t, tp, problems, notes):
    """= tools/app-pack/build_r2_v14.py apply_text（r2-v14/r2-v16 同一份映射），文字稿路径换成旧动作修复目录；
    另外：单侧 → 双侧时去掉 startingSide；evidence 里 v3-text 条目换成本文字稿。"""
    i = act["id"]
    cues = t["cues"]; prim = [k for k, c in enumerate(cues) if c.get("primary")]
    if len(prim) != 1: problems.append(f"{i}: primary cue 数量 {len(prim)}"); return
    tags = t.get("tags", {})
    upd = {"nameZh": t["name"]["zh"], "nameEn": t["name"]["en"], "purpose": t["purpose"]["zh"], "purposeEn": t["purpose"]["en"],
           "cues": {"zh": [c["text"]["zh"] for c in cues]}, "cuesEn": [c["text"]["en"] for c in cues], "primaryCue": prim[0],
           "cautions": [c["zh"] for c in t.get("cautions", [])], "cautionsEn": [c["en"] for c in t.get("cautions", [])],
           "commonErrors": t.get("commonErrors", []), "phases": t["phases"], "training": t["training"],
           "defaultDose": t["defaultDose"], "unilateral": t["unilateral"], "reviewStatus": t["reviewStatus"]}
    if "difficulty" in tags: upd["level"] = tags["difficulty"]
    for k in ("activeMuscles", "synergistMuscles"):
        if k in tags: upd[k] = tags[k]
    act.update(upd)
    if t["unilateral"] and t.get("startingSide"): act["startingSide"] = t["startingSide"]
    if not t["unilateral"] and "startingSide" in act:
        del act["startingSide"]; notes.append(f"{i}: 改为双侧（unilateral false），去掉 startingSide")
    act["poseHubText"] = {k: v for k, v in t.items() if k not in POSEHUB_TEXT_DROP}
    dr, dd = act.get("doseRange") or {}, t["defaultDose"]
    if "doseRange" in t:   # 文字稿明写剂量范围（s-9090：hark-sk 2026-11-22 定 reps [4,12]，同 n-squat-shift）→ 整体替换目录 doseRange
        nd = copy.deepcopy(t["doseRange"])
        for k in ("sets", "reps", "seconds", "restSeconds"):
            if k in dd and k not in nd: problems.append(f"{i}: 文字稿 doseRange 缺默认剂量用到的 {k}")
            if k in dd and k in nd and not in_range(dd[k], nd[k]): problems.append(f"{i}: 默认剂量 {k}={dd[k]} 不在文字稿 doseRange {nd[k]} 内")
        if dd.get("mode") == "reps" and "reps" not in nd: problems.append(f"{i}: 次数类默认剂量，文字稿 doseRange 没有 reps")
        if nd != dr: notes.append(f"{i}: doseRange {dr} → {nd}（文字稿明写）")
        act["doseRange"] = dr = nd
    for k in ("sets", "reps", "seconds", "restSeconds"):
        if k in dd and k in dr and not in_range(dd[k], dr[k]):
            old = list(dr[k]); dr[k] = [min(dr[k][0], dd[k]), max(dr[k][1], dd[k])]
            notes.append(f"{i}: doseRange.{k} {old} → {dr[k]}（容纳新默认 {dd[k]}）")
    if dd.get("mode") == "reps" and "reps" not in dr: problems.append(f"{i}: 默认剂量改为次数，doseRange 没有 reps 键（按 apply_text 规则沿用 {dr}，见卡待定项）")
    rh = act["rhythm"]; tr = t["training"]
    ex = {"kind": tr["kind"], "leadSeconds": tr.get("leadSeconds", 1), "phases": exec_phases(tr.get("phases")), "source": tr.get("source")}
    if dd.get("mode") == "reps": ex["reps"] = dd.get("reps")
    for k in ("perSide", "repUnit", "sideSwitchSeconds"):
        if k in tr: ex[k] = tr[k]
    if t.get("startingSide"): ex["startingSide"] = t["startingSide"]
    rh["execution"] = ex; rh["executionStatus"] = t["reviewStatus"]
    tsha = blob_sha(tp)
    rh["executionSource"] = {"path": tp, "actionId": i, "sha256": tsha}
    for ev in act.get("trainingSemantics", {}).get("evidence", []):
        if ev.get("path") in (tp, f"{V3_TEXT_DIR}/{i}.json"): ev["path"], ev["sha256"] = tp, tsha
    if drill is not None:
        drill.update({"name": t["name"], "purpose": t["purpose"]["zh"], "cues": {"zh": [c["text"]["zh"] for c in cues]},
                      "primaryCue": prim[0], "cautions": [c["zh"] for c in t.get("cautions", [])], "defaultDose": dd,
                      "doseRange": act.get("doseRange", drill.get("doseRange")), "unilateral": t["unilateral"],
                      "level": act["level"], "review": {"status": t["reviewStatus"]}})


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--out", required=True); ap.add_argument("--source-commit", required=True)
    ap.add_argument("--render-root"); ap.add_argument("--media-root"); ap.add_argument("--voice-root")
    ap.add_argument("--published-at", type=published_at, default=default_published_at())
    ap.add_argument("--dry-run", "--draft", dest="draft", action="store_true")
    a = ap.parse_args()
    if not a.draft and not (a.render_root and a.media_root and a.voice_root): raise SystemExit("定稿需要 --render-root --media-root --voice-root")
    if len(a.source_commit) != 40: raise SystemExit("--source-commit 要 40 位完整提交号")
    os.chdir(ROOT)
    raw, sraw, devraw = blob(os.path.join(SRC, "catalog.json")), blob(os.path.join(SRC, "catalog", "catalog.json")), blob(os.path.join(SRC, "dev-pointer.json"))
    if sha(raw) != SRC_CATALOG_SHA: raise SystemExit(f"{PREV} catalog.json SHA 不符（base-r2-v22 不是线上 r2-v22）")
    if sha(sraw) != SRC_SEMANTIC_SHA: raise SystemExit(f"{PREV} catalog/catalog.json SHA 不符")
    if sha(devraw) != SRC_DEV_SHA: raise SystemExit("base-r2-v22/dev-pointer.json SHA 不符")
    cat, sem, dev0 = json.loads(raw), json.loads(sraw), json.loads(devraw)
    before, sem_before = copy.deepcopy(cat), copy.deepcopy(sem)
    md = cat["mediaDistribution"]; base, prefix = md["baseUrl"], md["objectKeyPrefix"]
    plan_a = jl(os.path.join(HERE, "actions.json"))
    fixed = {x["id"]: x for x in plan_a["fixed"]}; cfo = {x["id"]: x for x in plan_a["crotchOnly"]}
    text_ids = plan_a["textChanged"]
    problems, notes, receipts, plan = [], [], [], []
    stat = {"actions": 0, "fixed": 0, "crotchOnly": 0, "textChanged": 0, "mediaFiles": 0, "mediaBytes": 0, "voiceFiles": 0, "voiceBytes": 0,
            "voiceKept": 0, "voiceDropped": 0, "pendingExport": 0, "pendingVoice": 0, "untouched": 0}
    ids = [x["id"] for x in cat["actions"]]
    if len(ids) != N_ACTIONS or len(set(ids)) != N_ACTIONS: problems.append(f"{PREV} 动作数 {len(ids)} ≠ {N_ACTIONS}")
    pids = set(fixed) | set(cfo)
    if len(pids) != N_PLAN or set(fixed) & set(cfo): problems.append(f"名单 {len(pids)} 个（应 {N_PLAN}，fixed 与 crotchOnly 不重叠）")
    if pids - set(ids): problems.append(f"名单里有 {PREV} 没有的动作 {sorted(pids - set(ids))}")
    if sorted(plan_a["renderOrder"]) != sorted(pids): problems.append("renderOrder 与 fixed+crotchOnly 不同")
    if not set(text_ids) <= set(fixed): problems.append("textChanged 不在 fixed 里")
    vc_keys = {}
    for f in cat["voiceCommon"]["files"]: vc_keys.setdefault(f["language"], set()).add(f["key"])
    drills = {d["id"]: d for d in sem["drills"]}
    old_paths = {f["path"] for x in before["actions"] for f in list(x["files"].values()) + (x.get("voice") or {}).get("files", [])}
    old_paths |= {f["path"] for f in before["voiceCommon"]["files"]}
    text_report = {}

    for act in cat["actions"]:
        i = act["id"]
        if i not in pids: stat["untouched"] += 1; continue
        old = before["actions"][ids.index(i)]
        is_fixed = i in fixed
        ent_a = fixed.get(i) or cfo.get(i)
        # ---- 配方
        if is_fixed:
            rp = ent_a["recipe"]; rec = jl(rp)
            if rec.get("spec") != ent_a["spec"]: problems.append(f"{i}: 配方 spec {rec.get('spec')} ≠ 名单 {ent_a['spec']}")
            if rec.get("specSha256Lf") != sha_lf(ent_a["spec"]): problems.append(f"{i}: 配方 specSha256Lf 与 spec 文件不符")
            rsha = blob_sha(rp)
        else:
            rp, rsha = old["recipe"]["path"], old["recipe"]["sha256"]
            if rp != ent_a["recipe"] or rsha != ent_a["recipeSha256"]: problems.append(f"{i}: 名单配方与 {PREV} 目录配方不同")
            if not os.path.isfile(rp) or blob_sha(rp) != rsha: problems.append(f"{i}: 本分支配方 {rp} 与 {PREV} 目录记录的 SHA 不同")
            if old["source"]["spec"]["path"] != ent_a["spec"]: problems.append(f"{i}: 名单 spec {ent_a['spec']} ≠ {PREV} 目录 {old['source']['spec']['path']}")
        # ---- 正式母帧 / 成片包
        model = None
        if a.render_root:
            mp = os.path.join(a.render_root, "masters", i, "layer-manifest.json")
            pp = os.path.join(a.render_root, "packages", i, "package.json")
            if not os.path.isfile(mp): problems.append(f"{i}: 缺正式母帧 masters/{i}/layer-manifest.json"); continue
            if not os.path.isfile(pp): problems.append(f"{i}: 缺正式成片包 packages/{i}/package.json"); continue
            m, pk = jl(mp), jl(pp)
            if m.get("complete") is not True: problems.append(f"{i}: 母帧不完整（complete={m.get('complete')}）")
            if [s.get("id") for s in m.get("skins", [])] != [SKIN]: problems.append(f"{i}: 母帧皮肤 ≠ [{SKIN}]")
            if (m.get("profile") or {}).get("id") != "v5": problems.append(f"{i}: 母帧 profile ≠ v5")
            if (m.get("recipe") or {}).get("sha256") != rsha: problems.append(f"{i}: 母帧配方 SHA 与名单配方不同（不是这次的正式渲染？）")
            cf = (m.get("v5") or {}).get("crotchFix") or {}
            if cf.get("version") != "r2" or cf.get("patchSha256") != plan_a["crotchfix"]["weightsSha256"]:
                problems.append(f"{i}: 母帧没有用 crotchfix-v5-r2（{cf.get('version') if cf else cf}）")
            if (pk.get("flags") or {}).get("sampledOnly"): problems.append(f"{i}: 成片包 sampledOnly")
            model = m.get("productionModel")
            rh = act["rhythm"]
            if is_fixed:
                rh.update({"fps": m["fps"], "frames": pk["loopFrames"], "durationSeconds": m["durationSeconds"], "coverFrame": pk["keyframes"]["peak"]})
            else:
                if m.get("fps") != rh.get("fps"): problems.append(f"{i}: 母帧 fps {m.get('fps')} ≠ {PREV} {rh.get('fps')}")
                if abs(float(m.get("durationSeconds") or 0) - float(rh.get("durationSeconds") or 0)) > 1e-6:
                    problems.append(f"{i}: 母帧时长 {m.get('durationSeconds')} ≠ {PREV} {rh.get('durationSeconds')}（只换裆部权重不该变）")
                if pk.get("loopFrames") != rh.get("frames"): problems.append(f"{i}: 循环帧数 {pk.get('loopFrames')} ≠ {PREV} {rh.get('frames')}")
        if isinstance(model, dict): model = f"{model.get('profile')}@{model.get('version')}"
        model_s = model if isinstance(model, str) and model.startswith("coach-") else \
            f"coach-v3r3-wristfix@v5-toon (pose solved on {model or 'training-human-v3-armfix@0.1.0-r2'}; crotchfix-v5-r2)"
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
            if h == o.get("sha256"): problems.append(f"{rel}: 与 {PREV} 旧片字节完全相同（没换成新渲染？）")
            act["files"][kind] = f
            pe = {"id": i, "kind": kind, "path": rel, "objectKey": prefix + rel, "source": fp, "contentType": CTYPE[kind], "bytes": n, "sha256": h, "inCatalog": True}
            plan.append(pe); receipts.append({k: pe[k] for k in pe if k != "source"})
            stat["mediaFiles"] += 1; stat["mediaBytes"] += n
        # ---- 出处
        spec = ent_a["spec"] if is_fixed else old["source"]["spec"]["path"]
        act["source"] = {"branch": RENDER_BRANCH, "commit": a.source_commit, "renderCommit": RENDER_COMMIT,
                         "spec": {"path": spec, "sha256": sha_lf(spec)} if is_fixed else old["source"]["spec"],
                         "mediaSet": os.path.basename(os.path.normpath(a.render_root)) if a.render_root else "pending-render", "model": model_s}
        act["mediaRevision"] = PACK; act["revision"] = f"{i}-{PACK}"
        act["repairReason"] = REPAIR if is_fixed else REPAIR_CF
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
            stat["crotchOnly"] += 1
        # ---- 文字 + 语音（3 个）
        if i in text_ids:
            stat["textChanged"] += 1
            tp = f"{TEXT_DIR}/{i}.json"; t = jl(tp)
            if t.get("id") != i: problems.append(f"{i}: 文字稿 id 不符")
            problems.extend(text_problems(t, i))
            apply_text(act, drills.get(i), t, tp, problems, notes)
            g, gids = voice_guide(t)
            for lang in LANGS:
                miss = common_keys(g) - vc_keys.get(lang, set())
                if miss: problems.append(f"{i}: voiceGuide 用到 {PREV} 共用词没有的 {lang} {sorted(miss)}")
            vg_changed = g != old.get("voiceGuide")
            act["voiceGuide"] = g
            want, gorder = wanted_clips(t)
            v = act["voice"]; have = {(f["clipId"], f["language"]): f for f in v["files"]}
            need = [k for k in want if (have.get(k) or {}).get("text") != want[k]]
            drop = [k for k in have if k not in want]
            man = None
            if need and a.voice_root:
                mp = os.path.join(a.voice_root, "packages", i, "voice-lfx-manifest.json")
                try: mb = rd(mp); man = json.loads(mb)
                except OSError: problems.append(f"{i}: 缺语音清单 {mp}"); man = None
                if man is not None:
                    if man.get("status") != "technical-passed": problems.append(f"{i}: 新语音审核 {man.get('status')} {man.get('summary', {}).get('auditFailed')}")
                    if (man.get("text") or {}).get("sha256") != blob_sha(tp): problems.append(f"{i}: 语音清单的文字稿 SHA 与本分支不同（文字改过要重合成）")
                    v["resynthManifest"] = {"path": f"packages/{i}/voice-lfx-manifest.json", "sha256": sha(mb), "status": man.get("status")}
            files = []
            for lang in LANGS:
                for clip in BASE_CLIPS + gorder:
                    k = (clip, lang)
                    if k not in need: files.append(have[k]); stat["voiceKept"] += 1; continue
                    rel = f"voice/{i}/{PACK}/{lang}/{clip}.m4a"
                    e = {"language": lang, "clipId": clip, "role": ROLES.get(clip, "guide"), "path": rel, "sourcePath": f"packages/{i}/voice/{lang}/{clip}.m4a",
                         "assetName": f"{clip}.m4a", "downloadUrl": base + rel, "contentType": "audio/mp4", "text": want[k]}
                    if man is not None:
                        src = (man.get("lines") or {}).get(lang, {}).get(clip)
                        fp = os.path.join(a.voice_root, "packages", i, "voice", lang, f"{clip}.m4a")
                        if not src or not os.path.isfile(fp): problems.append(f"{i}: 缺新语音 {lang}/{clip}"); continue
                        h, n = sha_file(fp)
                        if h != src["ref"]["sha256"]: problems.append(f"{fp}: 与清单 SHA 不符")
                        if src["text"] != want[k]: problems.append(f"{i}: 新语音 {lang}/{clip} 文字 {src['text']!r} ≠ 文字稿 {want[k]!r}")
                        e.update({"bytes": n, "sha256": h, "durationSeconds": src["ref"]["durationSeconds"]})
                        pe = {"id": i, "kind": "voice", "path": rel, "objectKey": prefix + rel, "source": fp, "contentType": "audio/mp4",
                              "bytes": n, "sha256": h, "language": lang, "clipId": clip, "text": want[k], "inCatalog": True}
                        plan.append(pe); receipts.append({kk: pe[kk] for kk in pe if kk != "source"})
                        stat["voiceFiles"] += 1; stat["voiceBytes"] += n
                    else:
                        e.update({"bytes": None, "sha256": None, "durationSeconds": None, "status": "pending-voice"}); stat["pendingVoice"] += 1
                    files.append(e)
            stat["voiceDropped"] += len(drop)
            v["files"] = files
            if need: v["resynthRevision"] = PACK
            text_report[i] = {"reviewStatus": t["reviewStatus"], "voiceGuideChanged": vg_changed,
                              "newClips": [f"{l}/{c}" for c, l in need], "droppedClips": [f"{l}/{c}" for c, l in drop]}
        stat["actions"] += 1

    # ---- 逐个核对：221 个不动；64 个只改允许的字段
    for x, y in zip(cat["actions"], before["actions"]):
        i = y["id"]
        if x["id"] != i: problems.append(f"动作顺序变了 {x['id']} ≠ {i}"); continue
        if i not in pids:
            if dump(x) != dump(y): problems.append(f"{i}: 不在名单却被改动")
            continue
        allowed = TEXT_FIELDS if i in text_ids else FIXED_FIELDS if i in fixed else MEDIA_FIELDS
        ks = set(x) ^ set(y)
        if ks and not (i in text_ids and ks == {"startingSide"} and not x.get("unilateral")): problems.append(f"{i}: 字段集合变了 {sorted(ks)}")
        for k in set(x) | set(y):
            if k not in allowed and x.get(k) != y.get(k): problems.append(f"{i}: 不允许改的字段 {k} 被改动")
        for f in FLAGS:
            if x.get(f) != y.get(f): problems.append(f"{i}: 状态标志 {f} 被改动")
        if i in fixed and i not in text_ids:
            for k in ("execution", "executionStatus", "executionSource", "videoLoopIsTrainingDose", "policy"):
                if x["rhythm"].get(k) != y["rhythm"].get(k): problems.append(f"{i}: rhythm.{k} 被改动")
        for k in KINDS:
            if set(x["files"][k]) != set(y["files"][k]): problems.append(f"{i}: files.{k} 字段集合变了")
            for fk, fv in y["files"][k].items():
                if fk not in FILE_KEYS_CHANGED and x["files"][k].get(fk) != fv: problems.append(f"{i}: files.{k}.{fk} 被改动")
            if not x["files"][k]["path"].startswith(f"media/{i}/{PACK}/"): problems.append(f"{i}.{k} 不是 {PACK} 新键")
        if i not in text_ids and x.get("voice") != y.get("voice"): problems.append(f"{i}: 语音被改动（不是文字改动动作）")
    # semantic catalog：只允许 3 个文字动作的定义字段跟着文字稿改
    for d in sem["drills"]:
        d0 = next(z for z in sem_before["drills"] if z["id"] == d["id"])
        if d["id"] in text_ids:
            for k in set(d) | set(d0):
                if k not in DRILL_TEXT_KEYS and d.get(k) != d0.get(k): problems.append(f"{d['id']}: drill 字段 {k} 被改动")
        elif dump(d) != dump(d0): problems.append(f"{d['id']}: drill 被改动")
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
        if not (e["path"].startswith(f"media/{e['id']}/{PACK}/") or e["path"].startswith(f"voice/{e['id']}/{PACK}/")): problems.append(f"{e['path']} 不是 {PACK} 新键")
    if a.media_root and stat["mediaFiles"] != 3 * N_PLAN: problems.append(f"成片 {stat['mediaFiles']} ≠ {3 * N_PLAN}")

    # ---- 顶层
    allv = cat["voiceCommon"]["files"] + [f for x in cat["actions"] for f in (x.get("voice") or {}).get("files", [])]
    md.update({"mediaFiles": sum(len(x["files"]) for x in cat["actions"]),
               "mediaBytes": sum(f["bytes"] or 0 for x in cat["actions"] for f in x["files"].values()),
               "voiceFiles": len(allv), "voiceBytes": sum(f["bytes"] or 0 for f in allv), "version": f"posehub-app-pack-{PACK}",
               "note": f"{PACK}：{PREV} 为基线，旧动作修复 r1 重渲 {N_PLAN} 个动作（修复 20 + 裆部补丁 crotchfix-v5-r2 44；成片 media/<id>/{PACK}/），"
                       f"s-9090/s-butterfly/h-sumo-pry 文字按旧动作修复文字稿更新（未审），改了的讲解句新合成 voice/<id>/{PACK}/；其余 {N_ACTIONS - N_PLAN} 个动作、"
                       f"共用词原样沿用 {PREV}。只切 dev 渠道"})
    cat["sourceRuns"] = cat["sourceRuns"] + [{"batch": os.path.basename(os.path.normpath(a.render_root)) if a.render_root else "pending-render",
                                              "commit": RENDER_COMMIT, "selectedActions": stat["actions"],
                                              "replaces": f"{PREV} media of {N_PLAN} legacy-fix-r1 actions (V5 toon, crotchfix-v5-r2) + text of 3"}]
    cat["pack"], cat["id"], cat["sourceCommit"], cat["previousPack"] = PACK, f"app-pack-{PACK}", a.source_commit, PREV
    sem["source"].update({"pack": PACK, "previousPack": PREV, "commit": a.source_commit, "legacyFixText": TEXT_DIR})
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
              "skin": SKIN, "crotchfix": plan_a["crotchfix"], "mediaPrefix": prefix, "catalogPrefix": f"pack/{PACK}/", "sourceCommit": a.source_commit,
              "actions": len(cat["actions"]), "replaced": plan_a["renderOrder"], "untouched": stat["untouched"], "stats": stat, "text": text_report,
              "minSdk": dev0.get("min_sdk"), "notes": notes, "problems": problems,
              "channelsGenerated": ["channels/dev.json"], "betaStableUntouched": True}
    os.makedirs(os.path.join(a.out, "catalog"), exist_ok=True)
    if a.draft:
        cb = dump(cat); open(os.path.join(a.out, "catalog.draft.json"), "wb").write(cb)
        open(os.path.join(a.out, "catalog", "catalog.json"), "wb").write(sem_bytes)
        report.update({"draft": True, "problemCount": len(problems), "catalogDraft": {"bytes": len(cb), "sha256": sha(cb)}})
        open(os.path.join(a.out, "report.json"), "wb").write(dump(report))
        print(json.dumps({"ok": not problems, "dryRun": True, "actions": len(cat["actions"]), "replaced": stat["actions"], "untouched": stat["untouched"],
                          "stats": stat, "text": text_report, "notes": notes, "problems": problems[:30], "problemCount": len(problems)}, ensure_ascii=False))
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
    print(json.dumps({"ok": True, "problemCount": 0, "catalog": report["catalog"], "semantic": report["semantic"], "uploadFiles": len(plan),
                      "mediaFiles": stat["mediaFiles"], "voiceFiles": stat["voiceFiles"], "voiceKept": stat["voiceKept"], "untouched": stat["untouched"],
                      "pointer": ptr}, ensure_ascii=False))


if __name__ == "__main__": main()
