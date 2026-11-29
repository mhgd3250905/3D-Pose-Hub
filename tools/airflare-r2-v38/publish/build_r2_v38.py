#!/usr/bin/env python3
"""Air Flare（breaking-airflare）形变包升级 af-dev-r5-r1 → af-dev-r6-r1：pack r2-v37 → r2-v38（**目录只换一个键的值 + 追加上传形变包 36 个文件**；不渲染、不导出）。
依据：hark-mhgd 2026-11-29 派给 hark-sk（AF 相关由 hark-mhgd 派的要求视同开哥授权，开哥 2026-11-27 23:42）。本批只到 dev（beta / stable 仍 r2-v32）。
做法照抄 tools/airflare-r2-v37/publish/build_r2_v37.py（基线 / 指针预览 / plans 核对 / 逐字段核对 / 去掉改动 = 上一版原字节）。

形变包来源：Codex-3D-PoseHub 交付的分支 codex/body-deform-r1 @ be1f8fa4660c8c44156dbbe66f711f6bf7ab14b6，目录 tools/body-deform-r1/af-dev-r6-r1/。
  一律用 `git cat-file blob be1f8fa4:<路径>` 取原字节（与检出方式 / CRLF 无关；渲染机先 git fetch origin codex/body-deform-r1）。
  manifest.json（blob 14,503 B，eb0b0e4c…）的 files 列出 36 个文件（8,377,640 B）；每个文件的 bytes / sha256 必须同时 = manifest = SHA256SUMS = 本分支字段文件
  airflare-r2v38-fields.json 里写死的清单；af-r6-deformation.json 里引用的每个文件（model / hair / outline / entrypoint / runtimeModules / solver / topology / full / loop /
  appearance.surface / layout / shader / installer / decoder）都必须在清单里且 bytes / sha256 / contentType 一致；
  清单 = 这些引用（29 个不同文件）+ af-r6-deformation.json + integration.md + runtime/vendor/ 下 5 个许可 / NOTICE 文件，不多不少。
  对象前缀按 hark-mhgd 指示用 pack/r2-v1/media/breaking-airflare/r2-v38/af-dev-r6-r1/：manifest 建议的是 r2-v37 前缀（publication / catalogExample），
  这里核 catalogExample 把 /r2-v37/af-dev-r6-r1/ 换成 /r2-v38/af-dev-r6-r1/ 后 = 写死描述；包内字节不改（af-r6-deformation.json 的 pathBase = packageRoot，只含包内相对路径，没有 URL）。
  与 r2-v37 的 r5 包（be1f8fa4 之前的 cdee0a13:tools/body-deform-r1/af-dev-r5-r1/）同路径同字节的 20 个文件也在新前缀下各传一份（只追加；r5 的 26 个对象留着不动）。

r2-v38 = 线上 r2-v37（300 个动作；catalog sha ae022a91…，6,318,323 B；2026-11-29 23:48 起 dev 指向它，beta / stable 仍 r2-v32）
  - 唯一改动：breaking-airflare 的 motionTrack.deformation（r2-v37 = r5 描述 af-r5-deformation.json，7306 B，a254e2a4…）整个换成 r6 描述
    （path media/breaking-airflare/r2-v38/af-dev-r6-r1/af-r6-deformation.json，9718 B，4d9d281e…；字段 / 键顺序同 r5：path / bytes / sha256 / assetName / contentType / downloadUrl / status；
    仍是 motionTrack 最后一个键）。
  - 其余：299 个动作逐字节不变；AF 其他所有字段（files / rhythm / revision / packRevision / motionTrack 其余键 / motionTrack.loop 含 segments）逐字节不变；
    semantic catalog 逐字节沿用（562bdf67…；不带 motionTrack）；voiceCommon、sourceRuns、latestOverrides、mediaDistribution 计数（mediaFiles / motionTrackFiles 等）不变。
    顶层只改 pack / id / previousPack / sourceCommit / mediaDistribution.version / mediaDistribution.note。
    强核：新目录把 motionTrack.deformation 换回 r5 描述、顶层这几项换回 r2-v37 的值后，序列化字节 = 线上 r2-v37 catalog.json 原字节。
plans：共享指针仍 flare-plans-r5；AF 计划包 af-plans-r1 原字节沿用（min_catalog_pack r2-v34 ≤ r2-v38），都不重传。
不生成任何渠道指针。只写 pointer-preview.json / pointer-preview-af.json 给 SDK 本地预检用，不上传。

  python tools/airflare-r2-v38/publish/build_r2_v38.py --out F:/PoseHub-v3/app-pack/r2-v38 --source-commit <40 位> [--published-at <ISO>]
写 media/breaking-airflare/r2-v38/af-dev-r6-r1/（36 个形变包文件，git 原字节）、catalog.json、catalog/catalog.json、report.json、media-receipts.json（36 条）、
plan.json（上传清单：先 35 个资源 / 运行时 / 文档，再 af-r6-deformation.json，最后 4 个 pack/r2-v38/ 目录文件 = 40）、pointer-preview.json、pointer-preview-af.json、
af-plans/af-plans-r1/af-plans.json（只给本地 SDK 预检路由用，不在 plan.json 里）。有问题列出并拒绝写目录（退出码 1）。最后一行打印 JSON。
"""
import argparse, copy, hashlib, json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "tools", "app-pack"))
from catalog_pointer import default_published_at, published_at, validate_catalog_pointer  # noqa: E402
sys.path.insert(0, HERE)
import gitbytes  # noqa: E402

PACK, PREV = "r2-v38", "r2-v37"
CAT_BASE = f"https://media.uuugk.win/pack/{PACK}/"
MEDIA_BASE = "https://media.uuugk.win/pack/r2-v1/"
SRC = os.path.join(HERE, "base-r2-v37")
SRC_CATALOG_SHA = "ae022a91f31e040eeb8bba2c6fc623a9bcedeef3caaf34ad2bc9d2f9078e16a5"   # 线上 pack/r2-v37/catalog.json（6,318,323 B）
SRC_CATALOG_BYTES = 6318323
MANIFEST_CATALOG_SHA = "35ac636c110d8ab8fb5e333120cbedc36429820c360b6204481c4bd7876e7eb5"   # manifest.catalogSource（写包时看的 r2-v36）
SRC_SEMANTIC_SHA = "562bdf67747c37f0f3c77ee3c7d8974e542b417838f7bab1d8d012e11add975a"  # 线上 pack/r2-v37/catalog/catalog.json（389,838 B）
SRC_DEV_SHA = "a086ba84bbe8ce652dc6ddc7556d8bf076e43f450c6f016fa42951e64e53ab07"       # 线上 pack/channels/dev.json（2026-11-30 00:11 CST 读：r2-v37 + plans r5）
SRC_AFDEV_SHA = "dad9b4e19b2eff2b759b03830b870ba4267c36a35ba65b41bd76652043de6569"     # 线上 pack/channels/af-plans/dev.json（同时读：r2-v37 + af-plans-r1）
AFDEV_PACK = "r2-v37"
SRC_BETA_SHA = "ed8e644378593185718e94602f70bcff128fb9785070358bb013711eccd6bfbd"      # 线上 beta = stable（r2-v32 + plans r5）
DEV_PTR = os.path.join(HERE, "live-before", "dev-pointer.json")
AFDEV_PTR = os.path.join(HERE, "live-before", "af-dev-pointer.json")
PLANS_DIR = os.path.join(ROOT, "tools", "airflare-r2-v35", "publish", "base-plans-r5")   # 沿用 r2-v35 分支已提交的 plans r5 原字节（不复制）
PLANS_SRC = os.path.join(PLANS_DIR, "flare-plans.json")
PLANS_SHA = "319e497a0a2c7202a8a456e0a1c48cf8b2b22b51c5efaa69a7365e33c8714a0e"
PV_MANIFEST = os.path.join(PLANS_DIR, "flare-plan-voice-r4.manifest.json")
PV_SHA = "4d237b258566e01bb66f5fd86c35bc2191a0898e27c20fc8e42398326d68529e"
PLANS_VERSION, PLANS_MIN_PACK = "flare-plans-r5", "r2-v31"
FIELDS = os.path.join(HERE, "airflare-r2v38-fields.json")
PUBLISH_BRANCH = "codex/airflare-r2-v38-publish"
N_ACTIONS = 300
AF = "breaking-airflare"
LOOP_SHA = "a92269893eee861232a5e2a2f36248b990e05318c1c620e6cd0f532f6b4735b1"
TRACK_SHA = "5cdead11b0a3d8614b885350292c6cef121994399c758a322e6bdebd785c1351"
AF_PLANS = {"version": "af-plans-r1", "objectKey": "pack/r2-v1/plans/af-plans-r1/af-plans.json", "url": "https://media.uuugk.win/pack/r2-v1/plans/af-plans-r1/af-plans.json",
            "repoPath": "tools/airflare-r2-v34/publish/af-plans-r1/af-plans.json", "bytes": 111351,
            "sha256": "650c5621c9764f7848498d1da85298b17d870801b05398d4bdaee3081928e4ae", "minCatalogPack": "r2-v34", "app": "af-plans", "minSdk": "1.0.2"}
# ---- 形变包（写死；与字段文件、be1f8fa4 的 manifest 三方互核）
DEFORM_BRANCH = "codex/body-deform-r1"
DEFORM_COMMIT = "be1f8fa4660c8c44156dbbe66f711f6bf7ab14b6"
DEFORM_DIR = "tools/body-deform-r1/af-dev-r6-r1/"
DEFORM_MANIFEST_SHA, DEFORM_MANIFEST_BYTES = "eb0b0e4ca3cd2acea73cb6959c74b7289ddd6bf767440b4b47ed4e57fe77c8b1", 14503
DEFORM_SUMS_SHA = "c47aed76aa6d4bdadf63f783991f3711e1c1debe666dd244e51ddf8a07582c00"
DEFORM_FILES, DEFORM_BYTES = 36, 8377640
DEFORM_REFS = 29   # af-r6-deformation.json 引用的不同文件数
DEFORM_LICENSES = ["runtime/vendor/MESHOPTIMIZER-LICENSE.md", "runtime/vendor/NOTICE.md", "runtime/vendor/THREE-LICENSE.txt", "runtime/vendor/ZSTANDARD-LICENSE.txt", "runtime/vendor/ZSTDDEC-LICENSE.txt"]
R5_COMMIT, R5_DIR = "cdee0a13d0a9979ae779ed90cd4619441328e6fb", "tools/body-deform-r1/af-dev-r5-r1/"   # r2-v37 上传的 r5 包（只用来列同字节文件）
MANIFEST_PROPOSED_PREFIX = "pack/r2-v1/media/breaking-airflare/r2-v37/af-dev-r6-r1/"   # manifest 建议的（不用）
OBJ_PREFIX = "pack/r2-v1/media/breaking-airflare/r2-v38/af-dev-r6-r1/"
CAT_PREFIX = "media/breaking-airflare/r2-v38/af-dev-r6-r1/"
DEFORMATION = {"path": CAT_PREFIX + "af-r6-deformation.json", "bytes": 9718, "sha256": "4d9d281e1d9de22e49605a2a98af16876308cc4da038c358b7dafb0845fabe3b",
               "assetName": "af-r6-deformation.json", "contentType": "application/json", "downloadUrl": MEDIA_BASE + CAT_PREFIX + "af-r6-deformation.json", "status": "ready"}
DEF_KEYS = ["path", "bytes", "sha256", "assetName", "contentType", "downloadUrl", "status"]
# r2-v37 线上的 r5 描述（被替换的旧值）
PREV_DEFORMATION = {"path": "media/breaking-airflare/r2-v37/af-dev-r5-r1/af-r5-deformation.json", "bytes": 7306,
                    "sha256": "a254e2a43bfd7c5dc1a5cbc5feb305190f85662c44b6f488de0347d9ea457ac3", "assetName": "af-r5-deformation.json", "contentType": "application/json",
                    "downloadUrl": MEDIA_BASE + "media/breaking-airflare/r2-v37/af-dev-r5-r1/af-r5-deformation.json", "status": "ready"}
PREV_CAT_PREFIX = "media/breaking-airflare/r2-v37/af-dev-r5-r1/"
TOP_CHANGED = ("pack", "id", "sourceCommit", "previousPack", "mediaDistribution", "actions")   # actions 另行逐个核（只 AF 换 deformation）
MD_CHANGED = ("version", "note")
PTR_CHANGED = ("pack", "catalog", "catalog_sha256", "catalog_bytes", "published_at")
# r2-v37 的 motionTrack 键（顺序，deformation 已是最后一个），r2-v38 键与顺序不变，只换 deformation 的值
MT_KEYS_PREV = ["format", "skeleton", "path", "downloadUrl", "bytes", "sha256", "contentType", "fps", "frames", "durationSeconds", "laps", "revision", "camera", "source",
                "markers", "segments", "phaseCovers", "onboardingFigure", "phases", "videoMapping", "loop", "deformation"]
MT_KEYS = list(MT_KEYS_PREV)
_PACK_ORDER = re.compile(r"^r(\d+)-v(\d+)$")


def sha(b): return hashlib.sha256(b).hexdigest()
def rd(p):
    with open(p, "rb") as f: return f.read()
def dump(o): return (json.dumps(o, ensure_ascii=False, indent=1) + "\n").encode()
def blob(p, rev="HEAD"):
    try: return gitbytes.blob(p, rev)
    except gitbytes.BlobError as e: raise SystemExit(str(e) + ("（形变包：先 git fetch origin codex/body-deform-r1）" if rev != "HEAD" else ""))


def compare_packs(a, b):
    x, y = _PACK_ORDER.match(a), _PACK_ORDER.match(b)
    if not x or not y: return None
    s = (int(x.group(1)) > int(y.group(1))) - (int(x.group(1)) < int(y.group(1)))
    return s if s else (int(x.group(2)) > int(y.group(2))) - (int(x.group(2)) < int(y.group(2)))


def deform_refs(d):
    """af-r6-deformation.json 里所有文件引用（带 path + sha256 的对象），返回 [(json 路径, 描述)]。"""
    out = []
    def walk(o, p):
        if isinstance(o, dict):
            if "path" in o and "sha256" in o: out.append((p, o)); return
            for k, v in o.items(): walk(v, f"{p}.{k}" if p else k)
        elif isinstance(o, list):
            for i, v in enumerate(o): walk(v, f"{p}[{i}]")
    walk(d, "")
    return out


def load_deformation(F, problems):
    """按 git blob 取形变包 36 个文件原字节并三方互核（git = manifest = SHA256SUMS = 字段文件）。返回 (files[(entry, bytes)], info)。"""
    fd = F["deformation"]
    if (fd["sourceCommit"], fd["sourceBranch"], fd["packageDir"], fd["objectKeyPrefix"], fd["catalogPathPrefix"]) != (DEFORM_COMMIT, DEFORM_BRANCH, DEFORM_DIR, OBJ_PREFIX, CAT_PREFIX):
        problems.append("字段文件 deformation 来源 / 前缀与脚本常量不一致")
    if fd["descriptor"] != DEFORMATION or list(fd["descriptor"]) != DEF_KEYS: problems.append("字段文件 deformation.descriptor ≠ 脚本写死值（含键顺序）")
    mb = blob(DEFORM_DIR + "manifest.json", DEFORM_COMMIT)
    if (sha(mb), len(mb)) != (DEFORM_MANIFEST_SHA, DEFORM_MANIFEST_BYTES) or (fd["manifest"]["sha256"], fd["manifest"]["bytes"]) != (DEFORM_MANIFEST_SHA, DEFORM_MANIFEST_BYTES):
        raise SystemExit(f"{DEFORM_COMMIT[:8]}:{DEFORM_DIR}manifest.json 不是 eb0b0e4c 原字节（{len(mb)} B {sha(mb)[:12]}）")
    sb = blob(DEFORM_DIR + "SHA256SUMS", DEFORM_COMMIT)
    if sha(sb) != DEFORM_SUMS_SHA: problems.append("形变包 SHA256SUMS 不是 c47aed76 原字节")
    m = json.loads(mb)
    if (m.get("format"), m.get("id"), m.get("actionId"), m.get("payloadBytes")) != ("posehub.af-dev-deformation-package/1", "af-dev-r6-r1", AF, DEFORM_BYTES):
        problems.append("manifest format / id / actionId / payloadBytes 不对")
    if m.get("catalogSource", {}).get("sha256") != MANIFEST_CATALOG_SHA: problems.append("manifest.catalogSource 不是 r2-v36 目录 35ac636c（交付时记的值变了）")
    # 前缀：manifest 建议 r2-v37，hark-mhgd 指定 r2-v38；只认这一种差别
    if m.get("publication", {}).get("proposedObjectKeyPrefix") != MANIFEST_PROPOSED_PREFIX or fd.get("manifestProposedPrefix", {}).get("objectKeyPrefix") != MANIFEST_PROPOSED_PREFIX:
        problems.append("manifest 建议的对象键前缀 ≠ " + MANIFEST_PROPOSED_PREFIX + "（交付变了，重新核）")
    ex = ((m.get("catalogExample") or {}).get("addition") or {}).get("motionTrack") or {}
    exd = {k: (v.replace("/r2-v37/af-dev-r6-r1/", "/r2-v38/af-dev-r6-r1/") if isinstance(v, str) else v) for k, v in (ex.get("deformation") or {}).items()}
    if list(ex) != ["deformation"] or exd != DEFORMATION or list(exd) != DEF_KEYS:
        problems.append("manifest catalogExample.addition（r2-v37 前缀换成 r2-v38 后）≠ 只有 motionTrack.deformation = 写死描述")
    if m.get("deformation") != {k: (v if k != "path" else "af-r6-deformation.json") for k, v in DEFORMATION.items() if k in ("path", "bytes", "sha256", "assetName", "contentType")}:
        problems.append("manifest.deformation ≠ 写死描述（包内路径）")
    mf = [{k: f[k] for k in ("path", "bytes", "sha256", "contentType")} for f in m["files"]]
    if mf != fd["files"] or len(mf) != DEFORM_FILES: problems.append("manifest.files ≠ 字段文件清单（或不是 36 个）")
    sums = {ln.split("  ", 1)[1]: ln.split("  ", 1)[0] for ln in sb.decode().splitlines() if "  " in ln}
    files, seen = [], set()
    for f in m["files"]:
        p = f["path"]
        if p in seen or p.startswith("/") or ".." in p.split("/") or "\\" in p: problems.append(f"形变包路径非法或重复 {p}"); continue
        seen.add(p)
        b = blob(DEFORM_DIR + p, DEFORM_COMMIT)
        if (len(b), sha(b)) != (f["bytes"], f["sha256"]): problems.append(f"形变包 {p}：git {len(b)}/{sha(b)[:12]} ≠ manifest {f['bytes']}/{f['sha256'][:12]}")
        if sums.get(p) != f["sha256"]: problems.append(f"形变包 {p}：SHA256SUMS ≠ manifest")
        if f.get("assetName") != p.rsplit("/", 1)[-1]: problems.append(f"形变包 {p}：assetName {f.get('assetName')}")
        files.append((f, b))
    if sums.get("manifest.json") != DEFORM_MANIFEST_SHA: problems.append("SHA256SUMS 里 manifest.json ≠ eb0b0e4c")
    if set(sums) != {f["path"] for f, _ in files} | {"manifest.json"}: problems.append("SHA256SUMS 条目 ≠ manifest.files + manifest.json")
    by = {f["path"]: (f, b) for f, b in files}
    if "af-r6-deformation.json" not in by: raise SystemExit("形变包缺 af-r6-deformation.json")
    db = by["af-r6-deformation.json"][1]
    if (len(db), sha(db)) != (DEFORMATION["bytes"], DEFORMATION["sha256"]): problems.append("af-r6-deformation.json 字节 ≠ 目录描述")
    d = json.loads(db)
    if (d.get("format"), d.get("version"), d.get("actionId"), d.get("pathBase")) != ("posehub.motion-deformation/1", "af-dev-r6-r1", AF, "packageRoot"):
        problems.append("af-r6-deformation.json format / version / actionId / pathBase 不对")
    # 描述里不许有 URL / 绝对路径 / 旧 pack 前缀（发布前缀改成 r2-v38，包内引用必须全是包内相对路径）
    if re.search(rb"https?://|pack/r2-v|/media/|r2-v3", db): problems.append("af-r6-deformation.json 里出现 URL / pack 前缀（发布前缀改了会失效）")
    ap_ = d.get("appearance") or {}
    if (ap_.get("format"), ap_.get("id"), ap_.get("installExport")) != ("posehub.optional-appearance/1", "candidate-r6", "installR6") or \
            sorted(k for k in ap_ if isinstance(ap_[k], dict)) != ["decoder", "installer", "layout", "shader", "surface"]:
        problems.append("af-r6-deformation.json appearance 不是 candidate-r6（surface / layout / shader / installer / decoder）")
    refs = deform_refs(d)
    for where, r in refs:
        e = by.get(r["path"])
        if e is None: problems.append(f"af-r6-deformation.json {where} 引用 {r['path']} 不在 manifest.files"); continue
        if (r.get("bytes"), r.get("sha256"), r.get("contentType")) != (e[0]["bytes"], e[0]["sha256"], e[0]["contentType"]):
            problems.append(f"af-r6-deformation.json {where} 描述与 manifest 不一致 {r['path']}")
    for where, r in refs:
        if r["path"].startswith("/") or ".." in r["path"].split("/") or "://" in r["path"]: problems.append(f"af-r6-deformation.json {where} 不是包内相对路径 {r['path']}")
    if len({r["path"] for _, r in refs}) != DEFORM_REFS: problems.append(f"af-r6-deformation.json 引用的不同文件数 {len({r['path'] for _, r in refs})} ≠ {DEFORM_REFS}")
    need = {r["path"] for _, r in refs} | {"af-r6-deformation.json", "integration.md"} | set(DEFORM_LICENSES)
    if need != set(by): problems.append(f"manifest.files 与引用集合不一致：多 {sorted(set(by) - need)} 缺 {sorted(need - set(by))}")
    full, loop = d.get("full") or {}, d.get("loop") or {}
    if (full.get("source") or {}).get("sha256") != TRACK_SHA or (full.get("revision"), full.get("frames"), full.get("fps")) != ("r9f", 661, 120):
        problems.append("形变包 full.source 不是线上 r9f 轨道（5cdead11，661 帧 @120）")
    if (loop.get("source") or {}).get("sha256") != LOOP_SHA or (loop.get("revision"), loop.get("frames"), loop.get("fps")) != ("r9f-loop-r1", 248, 120) \
            or loop.get("sourceRangeInclusive") != [246, 493]:
        problems.append("形变包 loop.source 不是线上 r2-v35 循环轨道（a9226989，248 帧 @120，r9f 246–493）")
    if sum(f["bytes"] for f, _ in files) != DEFORM_BYTES: problems.append(f"形变包总字节 ≠ {DEFORM_BYTES}")
    # 与 r5 包（r2-v37 已上传）逐文件比：同路径同字节 / 改了 / 新增（只记录，不影响上传：新前缀下全传）
    try:
        r5m = {f["path"]: f for f in json.loads(blob(R5_DIR + "manifest.json", R5_COMMIT))["files"]}
    except SystemExit:
        r5m = None
    vs_r5 = None
    if r5m is not None:
        vs_r5 = {"identical": [], "changed": [], "added": [], "r5Only": sorted(set(r5m) - set(by))}
        for f, _ in files:
            o = r5m.get(f["path"])
            vs_r5["added" if o is None else ("identical" if (o["bytes"], o["sha256"]) == (f["bytes"], f["sha256"]) else "changed")].append(f["path"])
    info = {"vsR5": vs_r5, "commit": DEFORM_COMMIT, "branch": DEFORM_BRANCH, "dir": DEFORM_DIR, "manifestSha256": DEFORM_MANIFEST_SHA, "files": len(files),
            "totalBytes": sum(f["bytes"] for f, _ in files), "deformationRefs": len(refs), "distinctRefs": len({r["path"] for _, r in refs}),
            "format": d.get("format"), "capability": (m.get("reader") or {}).get("capability")}
    return files, info


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--out", required=True); ap.add_argument("--source-commit", required=True)
    ap.add_argument("--published-at", type=published_at, default=default_published_at())
    a = ap.parse_args()
    if not re.fullmatch(r"[0-9a-f]{40}", a.source_commit): raise SystemExit("--source-commit 要 40 位完整提交号（小写）")
    os.chdir(ROOT)
    raw, sraw, devraw, afraw = blob(os.path.join(SRC, "catalog.json")), blob(os.path.join(SRC, "catalog", "catalog.json")), blob(DEV_PTR), blob(AFDEV_PTR)
    if (sha(raw), len(raw)) != (SRC_CATALOG_SHA, SRC_CATALOG_BYTES): raise SystemExit(f"{PREV} catalog.json SHA 不符（base-r2-v37 不是线上 r2-v37）")
    if sha(sraw) != SRC_SEMANTIC_SHA: raise SystemExit(f"{PREV} catalog/catalog.json SHA 不符")
    if sha(devraw) != SRC_DEV_SHA: raise SystemExit("live-before/dev-pointer.json SHA 不符")
    if sha(afraw) != SRC_AFDEV_SHA: raise SystemExit("live-before/af-dev-pointer.json SHA 不符")
    for ch in ("beta", "stable"):
        if sha(blob(os.path.join(HERE, "live-before", f"{ch}-pointer.json"))) != SRC_BETA_SHA: raise SystemExit(f"live-before/{ch}-pointer.json SHA 不符")
    F = json.loads(blob(FIELDS))
    cat, dev0, af0 = json.loads(raw), json.loads(devraw), json.loads(afraw)
    if dump(cat) != raw: raise SystemExit("r2-v37 catalog.json 不是 indent=1 + ensure_ascii=False 序列化（无法做逐字节核对）")
    before = copy.deepcopy(cat)
    md = cat["mediaDistribution"]; prefix = md["objectKeyPrefix"]
    problems, notes = [], []
    if prefix != "pack/r2-v1/" or md.get("baseUrl") != MEDIA_BASE: problems.append(f"{PREV} mediaDistribution 前缀 {prefix} / {md.get('baseUrl')}")
    ids = [x["id"] for x in cat["actions"]]
    if len(ids) != N_ACTIONS or len(set(ids)) != N_ACTIONS: problems.append(f"{PREV} 动作数 {len(ids)} ≠ {N_ACTIONS}")
    if (F["id"], F["pack"], F["previousPack"], F["kind"]) != (AF, PACK, PREV, "deformation-replace"): problems.append("airflare-r2v38-fields.json id / pack / previousPack / kind 不对")
    dfiles, dinfo = load_deformation(F, problems)
    pos = ids.index(AF)
    old = before["actions"][pos]
    omt = old["motionTrack"]
    if list(omt) != MT_KEYS_PREV: problems.append(f"{PREV} 里 {AF} 的 motionTrack 键不是 r2-v37 那 22 个（deformation 最后）（{list(omt)}）")
    if omt.get("deformation") != PREV_DEFORMATION or list(omt.get("deformation") or {}) != DEF_KEYS:
        problems.append(f"{PREV} 里 {AF} 的 motionTrack.deformation 不是 r5 描述 a254e2a4（{json.dumps(omt.get('deformation'), ensure_ascii=False)[:200]}）")
    if "segments" not in (omt.get("loop") or {}) or (omt.get("loop") or {}).get("sha256") != LOOP_SHA: problems.append(f"{PREV} 里 {AF} 的 motionTrack.loop 不是 r2-v37（缺 segments 或收据不对）")
    if omt.get("sha256") != TRACK_SHA: problems.append(f"{PREV} 里 {AF} 的 motionTrack 不是 r9f 轨道")
    if old.get("mediaRevision") != "r2-v35" or old.get("packRevision") != "r2-v35": problems.append(f"{PREV} 里 {AF} 的 mediaRevision / packRevision 不是 r2-v35")
    carriers = [x["id"] for x in cat["actions"] if isinstance(x.get("motionTrack"), dict)]
    if carriers != [AF]: problems.append(f"带 motionTrack 的动作 {carriers} ≠ [{AF}]")
    if b"motionTrack" in sraw or b"deformation" in sraw: problems.append("semantic catalog 里出现 motionTrack / deformation（本批假定它不带，要另行处理）")
    if raw.count(b'"deformation"') != 1 or b"af-dev-r6-r1" in raw:
        problems.append(f"{PREV} catalog.json 里 deformation 不是只有 r5 描述一处（或已出现 af-dev-r6-r1）")
    # 描述形状对照 files.cover（PoseHubPackFile 读的键）与 motionTrack.loop（contentType）
    cover = old["files"]["cover"]
    shape = {"coverKeysCommon": [k for k in cover if k in DEFORMATION], "coverOnly": [k for k in cover if k not in DEFORMATION],
             "deformationOnly": [k for k in DEFORMATION if k not in cover], "loopHasContentType": "contentType" in omt["loop"]}
    if shape["coverKeysCommon"] != ["path", "bytes", "sha256", "assetName", "downloadUrl", "status"] or shape["coverOnly"] != ["width", "height", "alpha"] \
            or shape["deformationOnly"] != ["contentType"] or not shape["loopHasContentType"]:
        problems.append(f"deformation 描述形状与 files.cover / motionTrack.loop 对不上 {shape}")
    if DEFORMATION["downloadUrl"] != md["baseUrl"] + DEFORMATION["path"] or omt["loop"]["downloadUrl"] != md["baseUrl"] + omt["loop"]["path"]:
        problems.append("deformation downloadUrl ≠ baseUrl + path（与 loop 的引用方式不同）")

    act = copy.deepcopy(old)
    act["motionTrack"]["deformation"] = dict(DEFORMATION)   # 原位替换：键位置不变（仍是最后一个）
    cat["actions"][pos] = act

    # ---- 逐个核对：299 个逐字节不变；AF 只换 motionTrack.deformation 的值（键位置不变，仍最后）
    stat = {"untouched": 0, "changed": 0}
    for x, y in zip(cat["actions"], before["actions"]):
        if x["id"] != y["id"]: problems.append(f"动作顺序变了 {x['id']} ≠ {y['id']}"); continue
        if x["id"] != AF:
            if dump(x) != dump(y): problems.append(f"{y['id']}: {PREV} 旧动作被改动")
            else: stat["untouched"] += 1
            continue
        stat["changed"] += 1
        if list(x) != list(y): problems.append(f"{AF}: 字段集合 / 顺序变了")
        for k in set(x) | set(y):
            if k != "motionTrack" and dump(x.get(k)) != dump(y.get(k)): problems.append(f"{AF}: 字段 {k} 被改动（本批只换 motionTrack.deformation）")
        mx, my = x["motionTrack"], y["motionTrack"]
        if list(mx) != MT_KEYS or list(mx) != list(my): problems.append(f"{AF}: motionTrack 键 / 顺序与 r2-v37 不同")
        for k in my:
            if k != "deformation" and dump(mx.get(k)) != dump(my.get(k)): problems.append(f"{AF}: motionTrack.{k} 被改动")
        if mx["deformation"] != DEFORMATION or my["deformation"] != PREV_DEFORMATION: problems.append(f"{AF}: deformation 不是 r5 → r6 的替换")
        if list(mx["deformation"]) != DEF_KEYS: problems.append(f"{AF}: deformation 键顺序不对")
    # ---- 新路径不与任何已有对象重名
    old_paths = set()
    for x in before["actions"]:
        for f in list(x["files"].values()) + ((x.get("voice") or {}).get("files") or []): old_paths.add(f["path"])
    old_paths |= {f["path"] for f in before["voiceCommon"]["files"]}
    old_paths |= {omt["path"], omt["loop"]["path"], omt["deformation"]["path"]} | {f["path"] for f in list(omt["phaseCovers"].values()) + [omt["onboardingFigure"]]}
    for f, _ in dfiles:
        if CAT_PREFIX + f["path"] in old_paths: problems.append(f"形变包 {f['path']} 与 {PREV} 已有对象重名")
    if CAT_PREFIX == PREV_CAT_PREFIX or not CAT_PREFIX.startswith(f"media/{AF}/{PACK}/"): problems.append("新形变包前缀与 r2-v37 的 r5 前缀相同或不在 r2-v38 下（会覆盖 r5 对象）")
    # ---- 顶层
    md.update({"version": f"posehub-app-pack-{PACK}",
               "note": f"{PACK}：{PREV} 为基线、不渲染：空中托马斯 Air Flare {AF} 的 motionTrack.deformation 从 r5 描述（{PREV_CAT_PREFIX}af-r5-deformation.json）换成 AF dev 形变包 af-dev-r6-r1 的运行时描述 "
                       f"{CAT_PREFIX}af-r6-deformation.json（format posehub.motion-deformation/1，新增 appearance candidate-r6：surface 表 + 包内 zstd 解码器；模型 / 辅助骨轨与 r5 同字节）；"
                       f"包内 36 个文件新上传到 {OBJ_PREFIX}（r5 的对象留着不动），"
                       f"来源 Pose-Hub {DEFORM_BRANCH} @ {DEFORM_COMMIT[:8]}；旧 SDK 不认识该键、按原始 JSON 保留，min_sdk 不变）；"
                       f"其余 299 个动作与 {AF} 的其他所有字段（含 motionTrack.loop.segments）、成片 / 轨道 / 循环轨道 / 阶段封面 / 首启图对象、语音、semantic catalog、mediaDistribution 计数都 = {PREV}；"
                       f"共享计划仍 {PLANS_VERSION}；AF 计划包仍 {AF_PLANS['version']}。—— {PREV} 说明：" + before["mediaDistribution"]["note"]})
    cat["pack"], cat["id"], cat["sourceCommit"], cat["previousPack"] = PACK, f"app-pack-{PACK}", a.source_commit, PREV
    for k in set(cat) | set(before):
        if k not in TOP_CHANGED and dump(cat.get(k)) != dump(before.get(k)): problems.append(f"顶层字段 {k} 被改动")
    for k in set(md) | set(before["mediaDistribution"]):
        if k not in MD_CHANGED and dump(md.get(k)) != dump(before["mediaDistribution"].get(k)): problems.append(f"mediaDistribution.{k} 被改动")
    if list(cat) != list(before) or list(md) != list(before["mediaDistribution"]): problems.append("顶层 / mediaDistribution 键顺序变了")
    # ---- 强核：deformation 换回 r5 描述、顶层几项换回 r2-v37 → 字节 = 线上 r2-v37 原字节
    back = copy.deepcopy(cat)
    back["actions"][pos]["motionTrack"]["deformation"] = dict(PREV_DEFORMATION)
    for k in ("pack", "id", "sourceCommit", "previousPack"): back[k] = before[k]
    for k in MD_CHANGED: back["mediaDistribution"][k] = before["mediaDistribution"][k]
    revert_ok = dump(back) == raw
    if not revert_ok: problems.append(f"deformation 换回 r5 描述、pack 标识换回后 ≠ {PREV} 原字节（有别的改动）")

    # ---- plans：沿用 flare-plans-r5（不发新 plans）
    pb, pvb = blob(PLANS_SRC), blob(PV_MANIFEST)
    if sha(pb) != PLANS_SHA: raise SystemExit("tools/airflare-r2-v35/publish/base-plans-r5/flare-plans.json 不是线上 flare-plans-r5 原字节")
    if sha(pvb) != PV_SHA: raise SystemExit("tools/airflare-r2-v35/publish/base-plans-r5/flare-plan-voice-r4.manifest.json 不是线上原字节")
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
    # ---- AF 计划包 af-plans-r1：原字节沿用
    afb = blob(AF_PLANS["repoPath"])
    if (sha(afb), len(afb)) != (AF_PLANS["sha256"], AF_PLANS["bytes"]): raise SystemExit("tools/airflare-r2-v34/publish/af-plans-r1/af-plans.json 不是线上 af-plans-r1 原字节")
    afj = json.loads(afb)
    af_desc = {"version": AF_PLANS["version"], "url": AF_PLANS["url"], "bytes": len(afb), "sha256": sha(afb), "min_sdk": AF_PLANS["minSdk"]}
    if af0.get("plans") != af_desc: problems.append(f"线上 AF dev 指针 plans {af0.get('plans')} ≠ af-plans-r1 描述")
    if af0.get("pack") != AFDEV_PACK: problems.append(f"线上 AF dev 指针 pack {af0.get('pack')} ≠ live-before 记的 {AFDEV_PACK}")
    if list(af0) != list(dev0) or {k: v for k, v in af0.items() if k not in PTR_CHANGED and k != "plans"} != {k: v for k, v in dev0.items() if k not in PTR_CHANGED and k != "plans"}:
        problems.append("线上 AF dev 指针除 plans / 5 个切换键外与共享 dev 指针不同")
    if AFDEV_PACK == PREV and {k: v for k, v in af0.items() if k != "plans"} != {k: v for k, v in dev0.items() if k != "plans"}:
        problems.append("线上 AF dev 指针除 plans 外与共享 dev 指针不同（r2-v37 切换后有人动过？）")
    if AFDEV_PACK != PREV: notes.append(f"live-before 时 af-plans/dev 仍是 {AFDEV_PACK}（r2-v37 尚未切到 AF 渠道）；r2-v38 的 AF 指针预览 = 新 dev 指针 + af-plans-r1")
    if (dev0.get("pack"), dev0.get("catalog_sha256"), dev0.get("catalog_bytes")) != (PREV, SRC_CATALOG_SHA, SRC_CATALOG_BYTES): problems.append("线上 dev 指针不是 r2-v37")
    if (afj.get("schema"), afj.get("app"), afj.get("version"), afj.get("min_catalog_pack")) != (1, AF_PLANS["app"], AF_PLANS["version"], AF_PLANS["minCatalogPack"]):
        problems.append("af-plans schema / app / version / min_catalog_pack 不对")
    af_order = compare_packs(PACK, afj.get("min_catalog_pack", ""))
    if af_order is None or af_order < 0: problems.append(f"{PACK} 不满足 af-plans-r1 的 min_catalog_pack {afj.get('min_catalog_pack')}（SDK 会拦）")
    af_refs = set()
    for p in afj["plans"]:
        for it in p.get("items", []) + p.get("strengtheningItems", []):
            for k in ("drill", "trainingDrill", "secondaryStretchDrill"):
                if it.get(k) is not None: af_refs.add(it[k])
    af_bad = sorted(d for d in af_refs if d not in ai_ids)
    if af_bad: problems.append(f"af-plans 引用的 drill 不在 {PACK} AI catalog：{af_bad[:10]}")
    af_sum = {"version": AF_PLANS["version"], "app": AF_PLANS["app"], "objectKey": AF_PLANS["objectKey"], "url": AF_PLANS["url"], "bytes": len(afb), "sha256": sha(afb),
              "minCatalogPack": afj.get("min_catalog_pack"), "compare": {f"{PACK} vs {afj.get('min_catalog_pack')}": af_order}, "minSdk": AF_PLANS["minSdk"],
              "plans": len(afj["plans"]), "drills": len(af_refs), "kept": True, "uploaded": False, "pointer": "pack/channels/af-plans/dev.json"}
    plans_sum = {"version": PLANS_VERSION, "kept": True, "bytes": len(pb), "sha256": PLANS_SHA, "minCatalogPack": pj.get("min_catalog_pack"),
                 "compare": {"rule": "SDK comparePoseHubPacks r(\\d+)-v(\\d+) 数字比较", f"{PACK} vs {pj.get('min_catalog_pack')}": order},
                 "voiceManifest": {"version": "flare-plan-voice-r4", "bytes": len(pvb), "sha256": PV_SHA},
                 "url": dp.get("url"), "objectKey": "pack/r2-v1/plans/flare-plans-r5/flare-plans.json", "uploaded": False}

    report = {"pack": PACK, "from": PREV, "fromCatalogSha256": SRC_CATALOG_SHA, "fromCatalogBytes": SRC_CATALOG_BYTES, "kind": "deformation-replace",
              "publishBranch": PUBLISH_BRANCH, "sourceCommit": a.source_commit, "mediaPrefix": prefix, "catalogPrefix": f"pack/{PACK}/",
              "actions": len(cat["actions"]), "changed": [AF], "changedKeys": [f"{AF}.motionTrack.deformation"], "newActions": [], "untouched": stat["untouched"],
              "topLevelChanged": ["pack", "id", "previousPack", "sourceCommit", "mediaDistribution.version", "mediaDistribution.note"],
              "revertEqualsPrev": revert_ok, "authority": F["authority"], "deformation": DEFORMATION, "deformationReplaced": PREV_DEFORMATION, "deformationPackage": dinfo, "descriptorShape": shape,
              "newMediaObjects": len(dfiles), "newMediaPrefix": OBJ_PREFIX, "minSdk": dev0.get("min_sdk"), "plans": plans_sum, "afPlans": af_sum, "notes": notes,
              "problems": problems, "channelsGenerated": [], "pointersUntouched": True, "semanticUnchanged": True, "voiceFilesAdded": 0,
              "mediaDistributionCountsUnchanged": True}
    report["problemCount"] = len(problems)
    os.makedirs(os.path.join(a.out, "catalog"), exist_ok=True)
    if problems:
        open(os.path.join(a.out, "report.json"), "wb").write(dump(report))
        print("\n".join(problems[:100])); print(json.dumps({"ok": False, "error": f"{len(problems)} 个问题，未写目录", "problemCount": len(problems)}, ensure_ascii=False)); sys.exit(1)
    for d_ in ("channels", "plans"):
        if os.path.isdir(os.path.join(a.out, d_)): raise SystemExit(f"{a.out}/{d_} 目录存在（本发布不生成指针、不发 plans），停下")
    # ---- 形变包文件：git 原字节写到 <out>/<catalog path>；已存在且不同就停（不覆盖）
    md_root = os.path.join(a.out, *CAT_PREFIX.rstrip("/").split("/"))
    if os.path.isdir(os.path.join(a.out, "media")):
        allowed = {os.path.normcase(os.path.normpath(os.path.join(md_root, *f["path"].split("/")))) for f, _ in dfiles}
        for r_, _, fs in os.walk(os.path.join(a.out, "media")):
            for n in fs:
                if os.path.normcase(os.path.normpath(os.path.join(r_, n))) not in allowed: raise SystemExit(f"{os.path.join(r_, n)} 不是本批形变包文件，停下（不覆盖、不删除）")
    plan, receipts = [], []
    ordered = [x for x in dfiles if x[0]["path"] != "af-r6-deformation.json"] + [x for x in dfiles if x[0]["path"] == "af-r6-deformation.json"]
    for f, b in ordered:
        dst = os.path.join(md_root, *f["path"].split("/"))
        if os.path.exists(dst):
            if rd(dst) != b: raise SystemExit(f"{dst} 已存在且不同，停下（不覆盖）")
        else:
            os.makedirs(os.path.dirname(dst), exist_ok=True)
            with open(dst, "wb") as fh: fh.write(b)
        ent = {"id": AF, "kind": "deformation", "path": CAT_PREFIX + f["path"], "objectKey": OBJ_PREFIX + f["path"], "source": dst, "contentType": f["contentType"],
               "bytes": f["bytes"], "sha256": f["sha256"], "inCatalog": f["path"] == "af-r6-deformation.json", "package": "af-dev-r6-r1", "packagePath": f["path"],
               "sourceGit": f"{DEFORM_COMMIT}:{DEFORM_DIR}{f['path']}"}
        plan.append(ent); receipts.append({k: v for k, v in ent.items() if k != "source"})
    cb = dump(cat)
    ptr = dict(dev0)
    ptr.update({"pack": PACK, "catalog": CAT_BASE + "catalog.json", "catalog_sha256": sha(cb), "catalog_bytes": len(cb), "published_at": a.published_at})
    validate_catalog_pointer(ptr)
    if {k: v for k, v in ptr.items() if k not in PTR_CHANGED} != {k: v for k, v in dev0.items() if k not in PTR_CHANGED}: raise SystemExit("预览指针其他键（含 plans）被改动")
    open(os.path.join(a.out, "catalog.json"), "wb").write(cb); open(os.path.join(a.out, "catalog", "catalog.json"), "wb").write(sraw)
    pb_ = (json.dumps(ptr, ensure_ascii=False, indent=2) + "\n").encode()
    open(os.path.join(a.out, "pointer-preview.json"), "wb").write(pb_)
    ptr_af = dict(ptr); ptr_af["plans"] = dict(af0["plans"])
    validate_catalog_pointer(ptr_af)
    if list(ptr_af) != list(ptr) or list(ptr_af["plans"]) != list(ptr["plans"]): raise SystemExit("AF 指针键 / plans 键与共享指针不同")
    pab = (json.dumps(ptr_af, ensure_ascii=False, indent=2) + "\n").encode()
    open(os.path.join(a.out, "pointer-preview-af.json"), "wb").write(pab)
    afp = os.path.join(a.out, "af-plans", AF_PLANS["version"], "af-plans.json"); os.makedirs(os.path.dirname(afp), exist_ok=True)
    if os.path.exists(afp) and rd(afp) != afb: raise SystemExit(f"{afp} 已存在且不同，停下（不覆盖）")
    open(afp, "wb").write(afb)   # 只给本地 AF 预检路由用；不在 plan.json 里（线上已有，不重传）
    open(os.path.join(a.out, "media-receipts.json"), "wb").write(dump(receipts))
    report.update({"catalog": {"bytes": len(cb), "sha256": sha(cb)}, "semantic": {"bytes": len(sraw), "sha256": sha(sraw)},
                   "receipts": {"files": len(receipts), "totalBytes": sum(r["bytes"] for r in receipts)}, "pointerPreview": ptr, "pointerPreviewAf": ptr_af,
                   "pointerPreviewBytes": {"dev": [len(pb_), sha(pb_)], "af-dev": [len(pab), sha(pab)]}})
    open(os.path.join(a.out, "report.json"), "wb").write(dump(report))
    for nme in ("catalog.json", "catalog/catalog.json", "report.json", "media-receipts.json"):
        b = rd(os.path.join(a.out, nme))
        plan.append({"id": None, "kind": "catalog", "path": nme, "objectKey": f"pack/{PACK}/{nme}", "source": os.path.join(a.out, nme),
                     "contentType": "application/json", "bytes": len(b), "sha256": sha(b)})
    for e in plan:
        if not (e["objectKey"].startswith(OBJ_PREFIX) or e["objectKey"].startswith(f"pack/{PACK}/")): raise SystemExit(f"plan.json 里出现了不该上传的键 {e['objectKey']}")
    if len(plan) != DEFORM_FILES + 4 or len({e["objectKey"] for e in plan}) != len(plan): raise SystemExit("plan.json 条数 / 键重复不对")
    open(os.path.join(a.out, "plan.json"), "wb").write(dump(plan))
    print(json.dumps({"ok": True, "problemCount": 0, "catalog": report["catalog"], "semantic": report["semantic"], "uploadFiles": len(plan), "mediaFiles": len(receipts),
                      "mediaBytes": report["receipts"]["totalBytes"], "changed": stat["changed"], "untouched": stat["untouched"], "revertEqualsPrev": revert_ok,
                      "deformation": {"path": DEFORMATION["path"], "bytes": DEFORMATION["bytes"], "sha256": DEFORMATION["sha256"][:12]},
                      "package": {"commit": DEFORM_COMMIT[:8], "files": dinfo["files"], "distinctRefs": dinfo["distinctRefs"]},
                      "afPlans": {k: af_sum[k] for k in ("version", "bytes", "sha256", "minCatalogPack", "kept")},
                      "plans": {k: plans_sum[k] for k in ("version", "kept", "bytes", "sha256")},
                      "pointerPreview": {"pack": ptr["pack"], "catalog_sha256": ptr["catalog_sha256"], "catalog_bytes": ptr["catalog_bytes"], "sha256": sha(pb_)[:12]},
                      "pointerPreviewAf": {"plans": ptr_af["plans"]["version"], "sha256": sha(pab)[:12]}}, ensure_ascii=False))


if __name__ == "__main__": main()
