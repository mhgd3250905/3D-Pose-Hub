#!/usr/bin/env python3
"""05 跪姿穿针 h-kneeling-thread-needle 退回旧版：r2-v27 → r2-v28（只换目录，不重渲、不传成片 / 语音）。

依据：开哥 2026-11-26 17:27 定 B 方案 —— vfix3（vision-fix-r1，r2-v25 起的成片）不好，Pose-Hub 整体退回 vc2105 用的那版，
即线上 pack r2-v24 里的该动作（配方 remaining219-r1，sourceRevision h-kneeling-thread-needle-r2-gc1-hp2，
成片 media/h-kneeling-thread-needle/r2-v24/…，视频 sha a6c259c6…）。下次 pack 所有 App 跟进。
授权（本工具这一步）：沙箱写代码、推分支；渲染机按 PUBLISH-R2-V28.md 生成目录并上传 pack/r2-v28/ 目录对象。
**不切 dev / beta / stable 任何指针、不合并、不打 tag。**

r2-v28 = 线上 r2-v27（293 个动作；2026-11-26 17:3x 读：dev / beta → r2-v26，stable → r2-v25；catalog sha 699e832e…）
  - 292 个动作逐字节不变（含顺序；语音、voiceGuide、共用词、taxonomy 全部原样）；
  - h-kneeling-thread-needle 原位置换成线上 r2-v24 的条目（逐字段原样），只改 repairReason（写明这次退回）；
    差异字段（r2-v27 → r2-v24）：rhythm.coverFrame、source、revision、trainingSemantics.evidence、files、mediaRevision、
    sourceRevision、repairReason、recipe；voice / voiceGuide / 文字 / 剂量两版相同（脚本核对，不同就拒绝）；
  - latestOverrides[h-kneeling-thread-needle] 改回 r2-v24 的值（键位置不变）；
  - semantic catalog（catalog/catalog.json）的 drill 两版相同，只改 source.pack/previousPack/commit 与 generatedAt；
  - 顶层：pack、id、previousPack、sourceCommit、semanticCatalog.bytes/sha256、mediaDistribution（version、note、mediaBytes）、
    sourceRuns（追加一条说明退回）。其余顶层字段原样。
媒体对象全部复用线上已有对象（r2-v24 的 3 个成片键仍在线；渲染机 F 步 verify online 回读核 SHA），**plan.json 只有 4 个目录文件**：
pack/r2-v28/catalog.json、catalog/catalog.json、report.json、media-receipts.json（[]，本版没有新媒体，保持与 r2-v27 同一组 4 个目录文件）。

**不生成任何渠道指针**（没有 channels/ 目录）。只写 pointer-preview.json（= 线上 dev 指针原样只换 pack/catalog/catalog_sha256/catalog_bytes/published_at，
给 SDK 本地预检当作 dev 渠道用），它不上传、不在 plan.json 里。
基线一律按 HEAD 的 git blob 原字节取（gitbytes.py；*.json 在 .gitattributes 是 -text，Windows 检出同字节），工作区有未提交改动就退出。

  python3 tools/needle-revert-r2-v28/build_r2_v28.py --out <dir> --source-commit <40 位> [--published-at 2026-11-26T18:00:00+08:00]
写 catalog.json、catalog/catalog.json、report.json、media-receipts.json、plan.json、pointer-preview.json。
有问题列出并拒绝写目录（退出码 1）。最后一行打印 JSON（ok、problemCount、catalog、uploadFiles 等）。
"""
import argparse, copy, hashlib, json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "tools", "app-pack"))
from catalog_pointer import default_published_at, published_at, validate_catalog_pointer  # noqa: E402
sys.path.insert(0, HERE)
import gitbytes  # noqa: E402

PACK, PREV, OLD = "r2-v28", "r2-v27", "r2-v24"
CAT_BASE = f"https://media.uuugk.win/pack/{PACK}/"
SRC = os.path.join(HERE, "base-r2-v27")
OLD_DIR = os.path.join(HERE, "base-r2-v24")
SRC_CATALOG_SHA = "699e832e0f3ce46d5ec9310053e3711e388d0be735cdbf6a870610f925b59dfa"   # 线上 pack/r2-v27/catalog.json（6,143,803 B）
SRC_SEMANTIC_SHA = "9300a335ae2be4647531c3ca63ddf7c7b01455d3628c6c65cfe394bc94a86261"  # 线上 pack/r2-v27/catalog/catalog.json（380,286 B）
SRC_DEV_SHA = "524fec5dc94fc15dedc88e6fa4fa9ea48ef8e7f472af10925e25566ecc3518ef"       # 线上 pack/channels/dev.json 原字节（2026-11-26 17:3x 读，551 B，pack r2-v26）
OLD_CATALOG_SHA = "71d0ba0ce429ee90dcbdc329758da3bf1345b012637b84f2f3bc07adbf4a8f4f"   # 线上 pack/r2-v24/catalog.json（5,936,416 B）
OLD_SEMANTIC_SHA = "16f28ec156dd8500b3525747441f54ef85efaa2aab14fd9d5c3b61f6a118903c"  # 线上 pack/r2-v24/catalog/catalog.json（368,631 B）
NEEDLE = "h-kneeling-thread-needle"
N_ACTIONS = 293
OLD_SOURCE_REVISION = "h-kneeling-thread-needle-r2-gc1-hp2"
OLD_RECIPE = "catalog/production/remaining219-r1/recipes/h-kneeling-thread-needle.json"
OLD_RENDER = "db7454de2825ddf849d9cf768fe0d673c0aa0374"   # r2-v24 该动作 source.renderCommit（legacy-fix-r2 正式渲染）
OLD_MEDIA = {   # r2-v24 该动作 3 个成片（线上 pack/r2-v1/<path>；2026-11-26 17:3x curl 回读字节数 / SHA 与此一致）
    "video": ("media/h-kneeling-thread-needle/r2-v24/h-kneeling-thread-needle.rgb-alpha.mp4", 131609,
              "a6c259c649667d08539ee71adf045867b7f46a30cff0087f7b9b3a788f01a7b4"),
    "cover": ("media/h-kneeling-thread-needle/r2-v24/h-kneeling-thread-needle.cover.alpha.webp", 14854,
              "c0fddbfe287ce868eedcce8f8c23cd60f30d826567c3973cc9df9c01d690929d"),
    "thumbnail": ("media/h-kneeling-thread-needle/r2-v24/h-kneeling-thread-needle.thumbnail.alpha.webp", 3908,
                  "23c1e2de0ffb1bd984b384879f875c68ae529d773b5dd144cc99fb09cf7b47a6"),
}
# r2-v27 → r2-v24 允许不同的动作字段（其余字段两版必须相同，否则说明 r2-v24 之后改过文字 / 语音 / 剂量，不能整条照搬，停下）
SWAP_FIELDS = {"rhythm", "source", "revision", "trainingSemantics", "files", "mediaRevision", "sourceRevision", "repairReason", "recipe"}
REPAIR = (f"开哥 2026-11-26 17:27 判 vfix3（vision-fix-r1，r2-v25 起的成片）不好，退回 r2-v24 版（{OLD_SOURCE_REVISION}，配方 remaining219-r1，"
          f"渲染内容 {OLD_RENDER[:7]}；成片复用线上 media/{NEEDLE}/r2-v24/，不重渲、不上传），r2-v28 发布")
TOP_CHANGED = ("pack", "id", "sourceCommit", "previousPack", "mediaDistribution", "sourceRuns", "semanticCatalog", "actions", "latestOverrides")
MD_CHANGED = ("version", "note", "mediaBytes")
PTR_CHANGED = ("pack", "catalog", "catalog_sha256", "catalog_bytes", "published_at")
CATALOG_FILES = ("catalog.json", "catalog/catalog.json", "report.json", "media-receipts.json")


def sha(b): return hashlib.sha256(b).hexdigest()
def dump(o): return (json.dumps(o, ensure_ascii=False, indent=1) + "\n").encode()
def blob(p):
    try: return gitbytes.blob(p)
    except gitbytes.BlobError as e: raise SystemExit(str(e))


def all_files(act):
    return list(act["files"].values()) + list(((act.get("voice") or {}).get("files") or []))


def build(source_commit, at):
    """返回 (cat, sem, report, problems, dev0)。纯内存，不写文件。"""
    raw, sraw = blob(os.path.join(SRC, "catalog.json")), blob(os.path.join(SRC, "catalog", "catalog.json"))
    devraw = blob(os.path.join(SRC, "dev-pointer.json"))
    oraw, osraw = blob(os.path.join(OLD_DIR, "catalog.json")), blob(os.path.join(OLD_DIR, "catalog", "catalog.json"))
    for b, want, what in ((raw, SRC_CATALOG_SHA, f"base-r2-v27/catalog.json（不是线上 {PREV}）"),
                          (sraw, SRC_SEMANTIC_SHA, "base-r2-v27/catalog/catalog.json"),
                          (devraw, SRC_DEV_SHA, "base-r2-v27/dev-pointer.json"),
                          (oraw, OLD_CATALOG_SHA, f"base-r2-v24/catalog.json（不是线上 {OLD}）"),
                          (osraw, OLD_SEMANTIC_SHA, "base-r2-v24/catalog/catalog.json")):
        if sha(b) != want: raise SystemExit(f"{what} SHA 不符")
    cat, sem, dev0 = json.loads(raw), json.loads(sraw), json.loads(devraw)
    old, osem = json.loads(oraw), json.loads(osraw)
    before, sem_before = copy.deepcopy(cat), copy.deepcopy(sem)
    problems = []
    md = cat["mediaDistribution"]
    ids = [x["id"] for x in cat["actions"]]
    if cat.get("pack") != PREV: problems.append(f"基线 pack {cat.get('pack')} ≠ {PREV}")
    if old.get("pack") != OLD: problems.append(f"旧版 pack {old.get('pack')} ≠ {OLD}")
    if len(ids) != N_ACTIONS or len(set(ids)) != N_ACTIONS: problems.append(f"{PREV} 动作数 {len(ids)} ≠ {N_ACTIONS}")
    if ids.count(NEEDLE) != 1: raise SystemExit(f"{PREV} 里 {NEEDLE} 出现 {ids.count(NEEDLE)} 次")
    k = ids.index(NEEDLE)
    cur = cat["actions"][k]
    olds = [x for x in old["actions"] if x["id"] == NEEDLE]
    if len(olds) != 1: raise SystemExit(f"{OLD} 里 {NEEDLE} 出现 {len(olds)} 次")
    o = copy.deepcopy(olds[0])
    # ---- 旧条目核对：确实是 vc2105 那版（r2-gc1-hp2 / remaining219-r1 / r2-v24 成片）
    if o.get("sourceRevision") != OLD_SOURCE_REVISION: problems.append(f"{OLD} 条目 sourceRevision {o.get('sourceRevision')} ≠ {OLD_SOURCE_REVISION}")
    if (o.get("recipe") or {}).get("path") != OLD_RECIPE: problems.append(f"{OLD} 条目配方 {(o.get('recipe') or {}).get('path')} ≠ {OLD_RECIPE}")
    if (o.get("source") or {}).get("renderCommit") != OLD_RENDER: problems.append(f"{OLD} 条目 renderCommit ≠ {OLD_RENDER[:7]}")
    if o.get("mediaRevision") != OLD: problems.append(f"{OLD} 条目 mediaRevision {o.get('mediaRevision')} ≠ {OLD}")
    if old["latestOverrides"].get(NEEDLE) != OLD_SOURCE_REVISION: problems.append(f"{OLD} latestOverrides 该动作 ≠ {OLD_SOURCE_REVISION}")
    for kind, (p, n, h) in OLD_MEDIA.items():
        f = o["files"].get(kind) or {}
        if (f.get("path"), f.get("bytes"), f.get("sha256")) != (p, n, h): problems.append(f"{OLD} 条目 {kind} 与预期旧成片不同：{f.get('path')} {f.get('bytes')} {(f.get('sha256') or '')[:12]}")
        if f.get("downloadUrl") != md["baseUrl"] + p: problems.append(f"{OLD} 条目 {kind} downloadUrl 不在 {md['baseUrl']} 下")
        if f.get("status") != "ready": problems.append(f"{OLD} 条目 {kind} status {f.get('status')}")
    if set(o["files"]) != set(OLD_MEDIA): problems.append(f"{OLD} 条目 files 键 {sorted(o['files'])}")
    # ---- 两版只允许 SWAP_FIELDS 不同（文字 / 语音 / 剂量 / voiceGuide 必须相同）
    if list(o) != list(cur): problems.append(f"{NEEDLE}: {OLD} 与 {PREV} 字段集合 / 顺序不同 {sorted(set(o) ^ set(cur))}")
    for f in sorted(set(o) | set(cur)):
        if f not in SWAP_FIELDS and o.get(f) != cur.get(f): problems.append(f"{NEEDLE}: 字段 {f} 在 {OLD} 与 {PREV} 不同（不只是媒体 / 配方，不能整条照搬）")
    # ---- 换条目（原位置），只改 repairReason
    o["repairReason"] = REPAIR
    cat["actions"][k] = o
    cat["latestOverrides"][NEEDLE] = olds[0]["sourceRevision"]   # dict 赋值保持键位置
    # semantic drill：两版必须相同（否则这次也要退回 drill，脚本不猜，停下）
    d27 = [x for x in sem["drills"] if x["id"] == NEEDLE]; d24 = [x for x in osem["drills"] if x["id"] == NEEDLE]
    if len(d27) != 1 or len(d24) != 1 or d27[0] != d24[0]: problems.append(f"{NEEDLE}: semantic drill 在 {OLD} 与 {PREV} 不同或缺失")

    # ---- 其余 292 个逐字节不变
    untouched = 0
    for x, y in zip(cat["actions"], before["actions"]):
        if x["id"] != y["id"]: problems.append(f"动作顺序变了 {x['id']} ≠ {y['id']}"); continue
        if x["id"] == NEEDLE: continue
        if dump(x) != dump(y): problems.append(f"{y['id']}: {PREV} 动作被改动")
        else: untouched += 1
    if untouched != N_ACTIONS - 1: problems.append(f"未改动作 {untouched} ≠ {N_ACTIONS - 1}")
    if sem["drills"] != sem_before["drills"]: problems.append("semantic drills 被改动")
    drills = {d["id"]: d for d in sem["drills"]}
    for f in ("purpose", "category", "muscles", "muscleGroups", "equipment", "position", "unilateral", "level", "scenes",
              "defaultDose", "doseRange", "cues", "primaryCue", "cautions", "contraindications", "alternative"):
        if f in o and o[f] != drills[NEEDLE].get(f): problems.append(f"{NEEDLE}: {f} 与 semantic catalog 不一致")
    if o["nameZh"] != drills[NEEDLE]["name"]["zh"]: problems.append(f"{NEEDLE}: nameZh 与 semantic catalog 不一致")

    # ---- 路径：唯一、downloadUrl 对、全部是线上已有对象（r2-v27 的路径 ∪ r2-v24 该动作 3 个），没有任何新媒体键
    seen = set()
    known = {f["path"] for x in before["actions"] for f in all_files(x)} | {p for p, _, _ in OLD_MEDIA.values()}
    for act in cat["actions"]:
        for f in all_files(act):
            if f["path"] in seen: problems.append(f"重复路径 {f['path']}")
            seen.add(f["path"])
            if f["downloadUrl"] != md["baseUrl"] + f["path"]: problems.append(f"downloadUrl 不符 {f['path']}")
            if f["path"] not in known: problems.append(f"出现新媒体键 {f['path']}（本版不传媒体）")
    for kind, (p, _, _) in OLD_MEDIA.items():
        others = [x["id"] for x in cat["actions"] if x["id"] != NEEDLE and any(f["path"] == p for f in all_files(x))]
        if others: problems.append(f"{p} 被其他动作引用 {others}")

    # ---- 顶层
    allv = cat["voiceCommon"]["files"] + [f for x in cat["actions"] for f in (x.get("voice") or {}).get("files", [])]
    n_media = sum(len(x["files"]) for x in cat["actions"])
    if n_media != md["mediaFiles"]: problems.append(f"mediaFiles {n_media} ≠ {PREV} {md['mediaFiles']}")
    if len(allv) != md["voiceFiles"] or sum(f["bytes"] or 0 for f in allv) != md["voiceBytes"]: problems.append("语音计数与 r2-v27 不同")
    md.update({"mediaBytes": sum(f["bytes"] or 0 for x in cat["actions"] for f in x["files"].values()), "version": f"posehub-app-pack-{PACK}",
               "note": f"{PACK}：{PREV} 为基线（{N_ACTIONS - 1} 个动作不变）；05 跪姿穿针 {NEEDLE} 退回 {OLD} 版（{OLD_SOURCE_REVISION}，"
                       f"成片复用 media/{NEEDLE}/{OLD}/，开哥 2026-11-26 17:27 判 vfix3 不好）。本版没有新成片 / 语音对象；本目录发布时不切任何渠道指针"})
    cat["sourceRuns"] = cat["sourceRuns"] + [{"batch": olds[0]["source"].get("mediaSet"), "commit": OLD_RENDER, "selectedActions": 1,
                                              "replaces": f"{PREV} media of {NEEDLE} (vision-fix-r1 vfix3, r2-v25 objects) reverted to its {OLD} media "
                                                          f"({OLD_SOURCE_REVISION}); no re-render, no new objects"}]
    cat["pack"], cat["id"], cat["sourceCommit"], cat["previousPack"] = PACK, f"app-pack-{PACK}", source_commit, PREV
    sem["source"].update({"pack": PACK, "previousPack": PREV, "commit": source_commit})
    sem["generatedAt"] = at
    sem_bytes = dump(sem)
    cat["semanticCatalog"].update({"bytes": len(sem_bytes), "sha256": sha(sem_bytes)})
    for kk in set(cat) | set(before):
        if kk not in TOP_CHANGED and cat.get(kk) != before.get(kk): problems.append(f"顶层字段 {kk} 被改动")
    for kk in set(md) | set(before["mediaDistribution"]):
        if kk not in MD_CHANGED and md.get(kk) != before["mediaDistribution"].get(kk): problems.append(f"mediaDistribution.{kk} 被改动")
    if {a: b for a, b in cat["semanticCatalog"].items() if a not in ("bytes", "sha256")} != \
       {a: b for a, b in before["semanticCatalog"].items() if a not in ("bytes", "sha256")}: problems.append("semanticCatalog 除 bytes/sha256 外被改动")
    for kk in set(sem) | set(sem_before):
        if kk not in ("source", "generatedAt") and sem.get(kk) != sem_before.get(kk): problems.append(f"semantic catalog {kk} 被改动")
    if list(cat["latestOverrides"]) != list(before["latestOverrides"]): problems.append("latestOverrides 键集合 / 顺序被改动")
    for kk, v in before["latestOverrides"].items():
        if kk != NEEDLE and cat["latestOverrides"].get(kk) != v: problems.append(f"latestOverrides.{kk} 被改动")
    if cat["voiceCommon"] != before["voiceCommon"]: problems.append("voiceCommon 被改动")
    changed = sorted(f for f in set(o) | set(cur) if o.get(f) != cur.get(f))
    report = {"pack": PACK, "from": PREV, "fromCatalogSha256": SRC_CATALOG_SHA, "revertFrom": OLD, "revertFromCatalogSha256": OLD_CATALOG_SHA,
              "sourceCommit": source_commit, "actions": len(cat["actions"]), "untouched": untouched,
              "reverted": [{"id": NEEDLE, "index": k, "from": {"sourceRevision": cur.get("sourceRevision"), "mediaRevision": cur.get("mediaRevision")},
                            "to": {"sourceRevision": o["sourceRevision"], "mediaRevision": o["mediaRevision"]}, "changedFields": changed,
                            "media": {kind: {"path": p, "bytes": n, "sha256": h} for kind, (p, n, h) in OLD_MEDIA.items()}}],
              "newActions": [], "newMediaObjects": 0, "newVoiceObjects": 0, "minSdk": dev0.get("min_sdk"),
              "problems": problems, "channelsGenerated": [], "pointersUntouched": True}
    return cat, sem_bytes, report, problems, dev0


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--out", required=True); ap.add_argument("--source-commit", required=True)
    ap.add_argument("--published-at", type=published_at, default=default_published_at())
    a = ap.parse_args()
    if len(a.source_commit) != 40: raise SystemExit("--source-commit 要 40 位完整提交号")
    os.chdir(ROOT)
    cat, sem_bytes, report, problems, dev0 = build(a.source_commit, a.published_at)
    report["problemCount"] = len(problems)
    os.makedirs(a.out, exist_ok=True)
    if problems:
        open(os.path.join(a.out, "report.json"), "wb").write(dump(report))
        print("\n".join(problems[:100]))
        print(json.dumps({"ok": False, "error": f"{len(problems)} 个问题，未写目录", "problemCount": len(problems)}, ensure_ascii=False)); sys.exit(1)
    if os.path.isdir(os.path.join(a.out, "channels")): raise SystemExit(f"{a.out}/channels 目录存在（本发布不生成任何指针），停下")
    cb = dump(cat)
    ptr = dict(dev0)   # 线上 dev 指针原样（min_sdk、plans…），只换 5 个键；只给 SDK 本地预检用，不上传
    ptr.update({"pack": PACK, "catalog": CAT_BASE + "catalog.json", "catalog_sha256": sha(cb), "catalog_bytes": len(cb), "published_at": a.published_at})
    validate_catalog_pointer(ptr)
    if {k: v for k, v in ptr.items() if k not in PTR_CHANGED} != {k: v for k, v in dev0.items() if k not in PTR_CHANGED}: raise SystemExit("预览指针其他键被改动")
    os.makedirs(os.path.join(a.out, "catalog"), exist_ok=True)
    open(os.path.join(a.out, "catalog.json"), "wb").write(cb)
    open(os.path.join(a.out, "catalog", "catalog.json"), "wb").write(sem_bytes)
    open(os.path.join(a.out, "media-receipts.json"), "wb").write(dump([]))
    open(os.path.join(a.out, "pointer-preview.json"), "wb").write((json.dumps(ptr, ensure_ascii=False, indent=2) + "\n").encode())
    report.update({"catalog": {"bytes": len(cb), "sha256": sha(cb)}, "semantic": {"bytes": len(sem_bytes), "sha256": sha(sem_bytes)},
                   "receipts": {"files": 0, "totalBytes": 0}, "pointerPreview": ptr})
    open(os.path.join(a.out, "report.json"), "wb").write(dump(report))
    plan = []
    for nme in CATALOG_FILES:
        b = open(os.path.join(a.out, nme), "rb").read()
        plan.append({"id": None, "kind": "catalog", "path": nme, "objectKey": f"pack/{PACK}/{nme}", "source": os.path.join(a.out, nme),
                     "contentType": "application/json", "bytes": len(b), "sha256": sha(b)})
    for e in plan:
        if not e["objectKey"].startswith(f"pack/{PACK}/"): raise SystemExit(f"plan.json 出现 pack/{PACK}/ 以外的键 {e['objectKey']}（不允许）")
    open(os.path.join(a.out, "plan.json"), "wb").write(dump(plan))
    print(json.dumps({"ok": True, "problemCount": 0, "pack": PACK, "actions": len(cat["actions"]), "untouched": report["untouched"],
                      "reverted": NEEDLE, "catalog": report["catalog"], "semantic": report["semantic"], "uploadFiles": len(plan),
                      "mediaFiles": 0, "voiceFiles": 0, "pointerPreview": {k: ptr[k] for k in ("pack", "catalog_sha256", "catalog_bytes")}},
                     ensure_ascii=False))


if __name__ == "__main__": main()
