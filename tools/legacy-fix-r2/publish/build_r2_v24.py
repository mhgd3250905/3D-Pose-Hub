#!/usr/bin/env python3
"""旧动作修复 r2 正式发布：r2-v23 → r2-v24（hark-sk 2026-11-23 21:50 派单：只做准备；正式渲染、上传、发 pack、切指针都等开哥批准）。
照抄 tools/legacy-fix-publish/build_r2_v23.py（r1 的 r2-v22 → r2-v23）的做法与核对，换成 r2 名单。

r2-v24 = 线上 r2-v23（285 个动作；dev/beta/stable 当前都指向它）为基线，只换 tools/legacy-fix-r2/publish/actions-r2.json 的 139 个动作：
  - 139 个（fixed 89 + crotchOnly 50；crotchOnly 含 hark-sk 22:15 加的 erectors-B 关补丁、t-seated-straddle-lift-1leg r2s-straddle1）：files.video/cover/thumbnail 换成本次正式渲染（生产渲染器 V5 / V5r2，裆部补丁按渲染器默认解析）导出的新成片，
    新对象键 media/<id>/r2-v24/<id>.{rgb-alpha.mp4,cover.alpha.webp,thumbnail.alpha.webp}（只追加，不覆盖旧片）；
    随之只改媒体出处字段 source / mediaRevision / revision / repairReason。
  - fixed 89 个另改：recipe（指向 catalog/production/legacy-fix-r2/recipes）、sourceRevision、latestOverrides、rhythm（fps/帧数/时长/封面帧取新母帧）、
    trainingSemantics.evidence 里的配方条目。crotchOnly 50 个配方不变，rhythm 必须与 r2-v23 相同（只换裆部权重，不改动作）。
  - 没有文字改动：r2 没有文字稿目录（catalog/production/legacy-fix-r2/text 不存在），目录文字、voiceGuide、语音一律原样；
    配方里的 nameZh（如 h-band-biceps-curl 去掉「（带握柄）」）不进目录（目录文字来自 v3-text，r2-v23 里早已是「站姿踩带弹力带弯举」），见 voice_lfx2.py。
  - 其余 146 个动作、voiceCommon、taxonomy、状态标志（reviewed/releaseEligible/state/status…）逐字节不变（脚本逐个核对，任何别的改动都算问题）。
  - 只生成 channels/dev.json（= 线上 dev 指针原样，只换 pack/catalog/catalog_sha256/catalog_bytes/published_at；min_sdk、plans 等其他键原样）
    和 channels/dev.rollback.json（= 线上 dev 指针原字节，回滚用）。不生成 beta/stable。plan.json 里没有任何 pack/channels/ 键。

  # 干跑（沙箱/渲染机都可以，没有成片）：
  python tools/legacy-fix-r2/publish/build_r2_v24.py --dry-run --out <dir> --source-commit <40 位>
  # 定稿（渲染机；D 步后停顿点：hark-sk 在话题里回复放行后才跑，--release 必填，写进 report.json 的 release，
  #  verify absent 没有它就拒绝 → 没放行就生成不出可上传的清单）：
  python tools/legacy-fix-r2/publish/build_r2_v24.py --out F:/PoseHub-v3/app-pack/r2-v24 --source-commit <40 位> \
      --render-root <正式渲染目录> --media-root F:/PoseHub-v3/app-pack/r2-v24 --release "<hark-sk 放行回复的时间与原文>"
定稿写 catalog.json、catalog/catalog.json、report.json、media-receipts.json、plan.json（上传清单：417 个成片 + 最后 4 个目录文件）、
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

PACK, PREV = "r2-v24", "r2-v23"
CAT_BASE = f"https://media.uuugk.win/pack/{PACK}/"
SRC = os.path.join(HERE, "base-r2-v23")
SRC_CATALOG_SHA = "2d917caf4bdd4db33162ece69aceb238be311eaa27b851afba3b4a2e3db51b6d"   # 线上 pack/r2-v23/catalog.json（5,933,097 B；dev/beta/stable 都指向它）
SRC_SEMANTIC_SHA = "9d7567ec7e95a28c4d613561e31e23f06c3fdb3b4af0986fabc7b4b52eae799f"  # 线上 pack/r2-v23/catalog/catalog.json（368,631 B）
SRC_DEV_SHA = "607fe216c277f5edd1ef349f48ae75c265ae70b85feaa14c03256d955345e5bd"       # 线上 pack/channels/dev.json 原字节（2026-11-23 21:5x 读，551 B）
RENDER_BRANCH = "codex/legacy-fix-r2-publish"
PRODUCE = "tools/legacy-fix-r2/publish/produce-final-r2.mjs"   # RENDER 常量只写在这里，build 从 HEAD blob 读
SKIN = "v5-toon"
N_ACTIONS, N_PLAN = 285, 139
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
REPAIR = ("旧动作修复 r2（V5 v5-toon 正式重渲，r2 目录配方 + 裆部补丁按渲染器默认；渲染内容 {rs}；r2-v24 发布）")
REPAIR_CF = ("旧动作修复 r2 裆部补丁{how}（同一配方 V5 v5-toon 重渲，只换裆部蒙皮权重 {cf}；渲染内容 {rs}；r2-v24 发布）")
CF_HOW = {"default": "默认开", "off-list": "按动作关", "variant-list": "按动作变体", "recipe": "按配方"}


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
    """仓库文件的 HEAD blob 原字节（配方、base-r2-v23 夹具、发布名单）：不读工作区字节，Windows CRLF 检出也是同一个 SHA；工作区有未提交改动就退出。"""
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


def render_commit():
    import re
    m = re.search(r"const RENDER='([0-9a-f]{40})'", blob(PRODUCE).decode("utf-8"))
    if not m: raise SystemExit(f"{PRODUCE} 的 RENDER 还没固定")
    return m.group(1)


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
        print(json.dumps({"ok": False, "error": "D 步后停顿点：没有 --release（hark-sk 看过总览、在话题里回复放行后，把放行回复的时间与原文填进 --release 再跑）；未写任何文件",
                          "awaitingRelease": True}, ensure_ascii=False)); sys.exit(2)
    if len(a.source_commit) != 40: raise SystemExit("--source-commit 要 40 位完整提交号")
    os.chdir(ROOT)
    raw, sraw, devraw = blob(os.path.join(SRC, "catalog.json")), blob(os.path.join(SRC, "catalog", "catalog.json")), blob(os.path.join(SRC, "dev-pointer.json"))
    if sha(raw) != SRC_CATALOG_SHA: raise SystemExit(f"{PREV} catalog.json SHA 不符（base-r2-v23 不是线上 r2-v23）")
    if sha(sraw) != SRC_SEMANTIC_SHA: raise SystemExit(f"{PREV} catalog/catalog.json SHA 不符")
    if sha(devraw) != SRC_DEV_SHA: raise SystemExit("base-r2-v23/dev-pointer.json SHA 不符")
    RENDER_COMMIT = render_commit(); RS = RENDER_COMMIT[:7]
    cat, sem, dev0 = json.loads(raw), json.loads(sraw), json.loads(devraw)
    before, sem_before = copy.deepcopy(cat), copy.deepcopy(sem)
    md = cat["mediaDistribution"]; base, prefix = md["baseUrl"], md["objectKeyPrefix"]
    plan_a = json.loads(blob(os.path.join(HERE, "actions-r2.json")))
    fixed = {x["id"]: x for x in plan_a["actions"] if x["kind"] == "fixed"}; cfo = {x["id"]: x for x in plan_a["actions"] if x["kind"] == "crotchOnly"}
    problems, notes, receipts, plan = [], [], [], []
    stat = {"actions": 0, "fixed": 0, "crotchOnly": 0, "mediaFiles": 0, "mediaBytes": 0, "pendingExport": 0, "untouched": 0}
    ids = [x["id"] for x in cat["actions"]]
    if len(ids) != N_ACTIONS or len(set(ids)) != N_ACTIONS: problems.append(f"{PREV} 动作数 {len(ids)} ≠ {N_ACTIONS}")
    pids = set(fixed) | set(cfo)
    if len(pids) != N_PLAN or len(fixed) + len(cfo) != N_PLAN: problems.append(f"名单 {len(pids)} 个（应 {N_PLAN}，fixed 与 crotchOnly 不重叠）")
    if pids - set(ids): problems.append(f"名单里有 {PREV} 没有的动作 {sorted(pids - set(ids))}")
    if sorted(plan_a["renderOrder"]) != sorted(pids): problems.append("renderOrder 与 fixed+crotchOnly 不同")
    drills = {d["id"]: d for d in sem["drills"]}
    old_paths = {f["path"] for x in before["actions"] for f in list(x["files"].values()) + (x.get("voice") or {}).get("files", [])}
    old_paths |= {f["path"] for f in before["voiceCommon"]["files"]}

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
            if rec.get("specSha256Lf") not in (None, sha_lf(ent_a["spec"])): problems.append(f"{i}: 配方 specSha256Lf 与 spec 文件不符")
            if sha_lf(ent_a["spec"]) != ent_a["specSha256Lf"]: problems.append(f"{i}: spec 与名单记录的 specSha256Lf 不同")
            rsha = blob_sha(rp)
            if rsha != ent_a["recipeSha256"]: problems.append(f"{i}: 配方 SHA 与名单记录不同")
            if rsha == old["recipe"]["sha256"]: problems.append(f"{i}: 修复动作配方与 {PREV} 相同")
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
            cf = (m.get("v5") or {}).get("crotchFix")
            want = ent_a["crotchFix"]
            if not isinstance(cf, dict) or (cf.get("version") or False) != (want["version"] or False) or \
               (want["version"] and cf.get("patchSha256") != want["patchSha256"]):
                problems.append(f"{i}: 母帧裆部补丁 {cf.get('version') if isinstance(cf, dict) else cf} ≠ 名单 {want['version'] or 'off'}（权重 SHA 也要相同）")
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
        cfv = ent_a["crotchFix"]["version"]; cfname = f"crotchfix-v5-{cfv}" if cfv else "crotchfix off"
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
        act["repairReason"] = (REPAIR if is_fixed else REPAIR_CF).format(rs=RS, cf=cfname, how=CF_HOW.get(ent_a["crotchFix"]["by"], ent_a["crotchFix"]["by"]))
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
        stat["actions"] += 1

    # ---- 逐个核对：146 个不动；139 个只改允许的字段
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
    if a.media_root and stat["mediaFiles"] != 3 * N_PLAN: problems.append(f"成片 {stat['mediaFiles']} ≠ {3 * N_PLAN}")

    # ---- 顶层
    allv = cat["voiceCommon"]["files"] + [f for x in cat["actions"] for f in (x.get("voice") or {}).get("files", [])]
    md.update({"mediaFiles": sum(len(x["files"]) for x in cat["actions"]),
               "mediaBytes": sum(f["bytes"] or 0 for x in cat["actions"] for f in x["files"].values()),
               "voiceFiles": len(allv), "voiceBytes": sum(f["bytes"] or 0 for f in allv), "version": f"posehub-app-pack-{PACK}",
               "note": f"{PACK}：{PREV} 为基线，旧动作修复 r2 重渲 {N_PLAN} 个动作（r2 目录配方 {len(fixed)} + 只靠裆部补丁 {len(cfo)}（默认开 / 按动作关 / 变体）；成片 media/<id>/{PACK}/），"
                       f"文字、语音不变；其余 {N_ACTIONS - N_PLAN} 个动作、共用词原样沿用 {PREV}。只切 dev 渠道"})
    cat["sourceRuns"] = cat["sourceRuns"] + [{"batch": os.path.basename(os.path.normpath(a.render_root)) if a.render_root else "pending-render",
                                              "commit": RENDER_COMMIT, "selectedActions": stat["actions"],
                                              "replaces": f"{PREV} media of {N_PLAN} legacy-fix-r2 actions (V5 toon; {len(fixed)} r2 recipes + {len(cfo)} crotch patch only, resolved by the renderer: default / per-action off / variant)"}]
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
              "skin": SKIN, "crotchfix": plan_a["counts"]["crotchFix"], "mediaPrefix": prefix, "catalogPrefix": f"pack/{PACK}/", "sourceCommit": a.source_commit,
              "actions": len(cat["actions"]), "replaced": plan_a["renderOrder"], "untouched": stat["untouched"], "stats": stat,
              "minSdk": dev0.get("min_sdk"), "notes": notes, "problems": problems,
              "channelsGenerated": ["channels/dev.json"], "betaStableUntouched": True,
              "release": None if a.draft else {"by": "hark-sk", "text": a.release.strip(), "gate": "D 步后停顿点（总览 qa/legacy-fix-r2-publish）"}}
    os.makedirs(os.path.join(a.out, "catalog"), exist_ok=True)
    if a.draft:
        cb = dump(cat); open(os.path.join(a.out, "catalog.draft.json"), "wb").write(cb)
        open(os.path.join(a.out, "catalog", "catalog.json"), "wb").write(sem_bytes)
        report.update({"draft": True, "problemCount": len(problems), "catalogDraft": {"bytes": len(cb), "sha256": sha(cb)}})
        open(os.path.join(a.out, "report.json"), "wb").write(dump(report))
        print(json.dumps({"ok": not problems, "dryRun": True, "actions": len(cat["actions"]), "replaced": stat["actions"], "untouched": stat["untouched"],
                          "fixed": stat["fixed"], "crotchOnly": stat["crotchOnly"], "stats": stat, "notes": notes, "problems": problems[:30], "problemCount": len(problems)}, ensure_ascii=False))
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
                      "mediaFiles": stat["mediaFiles"], "voiceFiles": 0, "untouched": stat["untouched"],
                      "pointer": ptr}, ensure_ascii=False))


if __name__ == "__main__": main()
