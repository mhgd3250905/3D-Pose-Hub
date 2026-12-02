#!/usr/bin/env python3
"""Air Flare（breaking-airflare）r9g：pack r2-v38 → r2-v39（**目录只换 AF motionTrack 三个描述的值 + 追加上传 38 个新对象**；不渲染、不导出）。
依据：hark-mhgd 2026-11-30 派给 hark-sk（AF 相关由 hark-mhgd 派的要求视同开哥授权，开哥 2026-11-27 23:42）。本批只到 dev（beta / stable 仍 r2-v32）。
做法照抄 tools/airflare-r2-v38/publish/build_r2_v38.py（基线 / 指针预览 / plans 核对 / 逐字段核对 / 去掉改动 = 上一版原字节）。

三个描述（breaking-airflare → motionTrack；字段清单写死在 airflare-r2v39-fields.json 的 fieldChanges，键与顺序一律不变）：
  1) 主轨道 r9f（r2-v33 对象 5cdead11，686,997 B）→ r9g（hark-mhgd 飞书交付原字节 2d2a4011，687,330 B，本分支 tools/airflare-r2-v39/track/breaking-airflare-r9g.json，
     新对象 media/breaking-airflare/r2-v39/breaking-airflare.track.json）：path / downloadUrl / bytes / sha256 / revision / source.{revision,path,branch,commit,md5,previewUrl→null,replaces}；
  2) motionTrack.loop：r9f-loop-r1（r2-v35 对象 a9226989）→ r9g-loop-r1（tools/airflare-loop/make_loop.py 同一算法 / 参数从 r9g 派生，31441f4b，262,903 B，
     本分支 tools/airflare-r2-v39/loop/breaking-airflare-r9g-loop.json，新对象 media/breaking-airflare/r2-v39/breaking-airflare.loop-track.json）：
     path / downloadUrl / bytes / sha256 / revision / source.{revision,path,repoPath,sha256} / frameMap.rule·exactOutside / closure.plantedHandDrift（文字里的 r9f → r9g）/
     seamQuality 里随轨道变的 6 个普通帧统计 / generator.{repoPath,branch,commit,version}；segments、videoMapping、phases、closure 数值、approval 不改；
  3) motionTrack.deformation：af-dev-r6-r1（r2-v38）→ af-dev-r6-r2（PoseHub codex/af-dev-r6-r2 @ 98a97b50，tools/body-deform-r1/af-dev-r6-r2/，36 个文件 8,359,166 B；
     对象前缀 pack/r2-v1/media/breaking-airflare/r2-v39/af-dev-r6-r2/ = manifest.publication.proposedObjectKeyPrefix；描述 = manifest.catalogExample 原值）。
     形变包按 `git cat-file blob 98a97b50:<路径>` 取原字节，四方互核：git = manifest.files = SHA256SUMS = 字段文件清单；描述引用的 29 个不同文件都在清单里；
     full.source 字节 = r9g 主轨道、loop.source 字节 = 本分支 r9g-loop-r1（辅助骨轨的 sourceSha256 也对上）→ 发布的轨道与形变包辅助骨轨一一对应。
其余：299 个动作逐字节不变；AF 的 files（r2-v35 循环成片，未重渲）/ rhythm / revision / packRevision / source 等、motionTrack 其余键逐字节不变；semantic catalog（562bdf67…）沿用；
顶层只改 pack / id / previousPack / sourceCommit / mediaDistribution.version / mediaDistribution.note。强核：fieldChanges 换回旧值、顶层换回 → 字节 = 线上 r2-v38 catalog.json。
plans：共享指针仍 flare-plans-r5；AF 计划包 af-plans-r1 原字节沿用（min_catalog_pack r2-v34 ≤ r2-v39），都不重传。不生成任何渠道指针（只写预览给 SDK 本地预检）。

  python tools/airflare-r2-v39/publish/build_r2_v39.py --out F:/PoseHub-v3/app-pack/r2-v39 --source-commit <40 位> [--published-at <ISO>]
写 media/breaking-airflare/r2-v39/（主轨道 + 循环轨道 + af-dev-r6-r2/ 36 个文件）、catalog.json、catalog/catalog.json、report.json、media-receipts.json（38 条）、
plan.json（上传清单：主轨道、循环轨道、形变包 35 个、af-r6-deformation.json，最后 4 个 pack/r2-v39/ 目录文件 = 42）、pointer-preview.json、pointer-preview-af.json、
af-plans/af-plans-r1/af-plans.json（只给本地 SDK 预检路由用，不在 plan.json 里）。有问题列出并拒绝写目录（退出码 1）。最后一行打印 JSON。
"""
import argparse, copy, hashlib, json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "tools", "app-pack"))
from catalog_pointer import default_published_at, published_at, validate_catalog_pointer  # noqa: E402
sys.path.insert(0, HERE)
import gitbytes  # noqa: E402

PACK, PREV = "r2-v39", "r2-v38"
CAT_BASE = f"https://media.uuugk.win/pack/{PACK}/"
MEDIA_BASE = "https://media.uuugk.win/pack/r2-v1/"
SRC = os.path.join(HERE, "base-r2-v38")
SRC_CATALOG_SHA = "2a913e33e92f286b3fe30820819a351ceb1894d2cb9c1d8e4336bca7f191e21b"   # 线上 pack/r2-v38/catalog.json（6,319,357 B）
SRC_CATALOG_BYTES = 6319357
SRC_SEMANTIC_SHA = "562bdf67747c37f0f3c77ee3c7d8974e542b417838f7bab1d8d012e11add975a"  # 线上 pack/r2-v38/catalog/catalog.json（389,838 B）
SRC_DEV_SHA = "9e7906bf249871c2789f6507e2ff153e1d45c41e29fec5594cf674299fce42cd"       # 线上 pack/channels/dev.json（2026-11-30 07:5x CST 读：r2-v38 + plans r5）
SRC_AFDEV_SHA = "6b82099c716b6e25eb2cac5fe71d667dab10c9f07d44b028455c51cd55709ebc"     # 线上 pack/channels/af-plans/dev.json（同时读：r2-v38 + af-plans-r1）
AFDEV_PACK = "r2-v38"
SRC_BETA_SHA = "ed8e644378593185718e94602f70bcff128fb9785070358bb013711eccd6bfbd"      # 线上 beta = stable（r2-v32 + plans r5）
DEV_PTR = os.path.join(HERE, "live-before", "dev-pointer.json")
AFDEV_PTR = os.path.join(HERE, "live-before", "af-dev-pointer.json")
PLANS_DIR = os.path.join(ROOT, "tools", "airflare-r2-v35", "publish", "base-plans-r5")   # 沿用 r2-v35 分支已提交的 plans r5 原字节（不复制）
PLANS_SRC = os.path.join(PLANS_DIR, "flare-plans.json")
PLANS_SHA = "319e497a0a2c7202a8a456e0a1c48cf8b2b22b51c5efaa69a7365e33c8714a0e"
PV_MANIFEST = os.path.join(PLANS_DIR, "flare-plan-voice-r4.manifest.json")
PV_SHA = "4d237b258566e01bb66f5fd86c35bc2191a0898e27c20fc8e42398326d68529e"
PLANS_VERSION, PLANS_MIN_PACK = "flare-plans-r5", "r2-v31"
FIELDS = os.path.join(HERE, "airflare-r2v39-fields.json")
PUBLISH_BRANCH = "codex/airflare-r2-v39-publish"
N_ACTIONS = 300
AF = "breaking-airflare"
AF_PLANS = {"version": "af-plans-r1", "objectKey": "pack/r2-v1/plans/af-plans-r1/af-plans.json", "url": "https://media.uuugk.win/pack/r2-v1/plans/af-plans-r1/af-plans.json",
            "repoPath": "tools/airflare-r2-v34/publish/af-plans-r1/af-plans.json", "bytes": 111351,
            "sha256": "650c5621c9764f7848498d1da85298b17d870801b05398d4bdaee3081928e4ae", "minCatalogPack": "r2-v34", "app": "af-plans", "minSdk": "1.0.2"}
# ---- 轨道（写死；与字段文件、仓库原字节互核）
TRACK_COMMIT = "e79b4ff45244be521d3dd5576b1710993c28378c"   # 本分支提交 r9g 原字节 + r9g-loop-r1 的提交
TRACK_REPO = "tools/airflare-r2-v39/track/breaking-airflare-r9g.json"
TRACK_SHA, TRACK_BYTES, TRACK_MD5 = "2d2a4011ce3766860af98edf652ffd0cbaa0b496e5624d4a3afc7951bb75939a", 687330, "c38ee12d13caf82b13477f81696b965f"
TRACK_PATH = "media/breaking-airflare/r2-v39/breaking-airflare.track.json"
LOOP_REPO = "tools/airflare-r2-v39/loop/breaking-airflare-r9g-loop.json"
LOOP_SHA, LOOP_BYTES = "31441f4b7a2d48a1e0e252801f449e60e02dad0eadf4eec199803b7f79ae80a2", 262903
LOOP_PATH = "media/breaking-airflare/r2-v39/breaking-airflare.loop-track.json"
PREV_TRACK = {"path": "media/breaking-airflare/r2-v33/breaking-airflare.track.json", "bytes": 686997, "sha256": "5cdead11b0a3d8614b885350292c6cef121994399c758a322e6bdebd785c1351"}
PREV_LOOP = {"path": "media/breaking-airflare/r2-v35/breaking-airflare.loop-track.json", "bytes": 262571, "sha256": "a92269893eee861232a5e2a2f36248b990e05318c1c620e6cd0f532f6b4735b1"}
R9F_REPO = "tools/v5/breaking/release/breaking-airflare-r9f.json"
R9F_LOOP_REPO = "tools/airflare-loop/breaking-airflare-r9f-loop.json"
SRC_WINDOWS = [(270, 314), (394, 438), (518, 562)]
LOOP_WINDOWS = [(24, 68), (148, 192)]
# ---- 形变包（写死；与字段文件、98a97b50 的 manifest 三方互核）
DEFORM_BRANCH = "codex/af-dev-r6-r2"
DEFORM_COMMIT = "98a97b50a9d7adef74fabad79be85beff3f44766"
DEFORM_DIR = "tools/body-deform-r1/af-dev-r6-r2/"
DEFORM_MANIFEST_SHA, DEFORM_MANIFEST_BYTES = "38ca3ba89bd494108eef797a80064fba8740a93dcdebddd9046e94bd7dae6254", 15533
DEFORM_SUMS_SHA = "f1b06f542f9c27e2aec6e35bebf54307cf903a192c98fdfc46877b1f4a83958d"
DEFORM_FILES, DEFORM_BYTES = 36, 8359166
DEFORM_REFS = 29   # af-r6-deformation.json 引用的不同文件数
DEFORM_LICENSES = ["runtime/vendor/MESHOPTIMIZER-LICENSE.md", "runtime/vendor/NOTICE.md", "runtime/vendor/THREE-LICENSE.txt", "runtime/vendor/ZSTANDARD-LICENSE.txt", "runtime/vendor/ZSTDDEC-LICENSE.txt"]
R6R1_COMMIT, R6R1_DIR = "be1f8fa4660c8c44156dbbe66f711f6bf7ab14b6", "tools/body-deform-r1/af-dev-r6-r1/"   # r2-v38 上传的 r6-r1 包（只用来列同字节文件）
OBJ_PREFIX = "pack/r2-v1/media/breaking-airflare/r2-v39/af-dev-r6-r2/"
CAT_PREFIX = "media/breaking-airflare/r2-v39/af-dev-r6-r2/"
DEFORMATION = {"path": CAT_PREFIX + "af-r6-deformation.json", "bytes": 9718, "sha256": "dce720575d30422b6b68f5511c2b1d117d67af9abdb2a4f1617d2000e4af55c6",
               "assetName": "af-r6-deformation.json", "contentType": "application/json", "downloadUrl": MEDIA_BASE + CAT_PREFIX + "af-r6-deformation.json", "status": "ready"}
DEF_KEYS = ["path", "bytes", "sha256", "assetName", "contentType", "downloadUrl", "status"]
PREV_CAT_PREFIX = "media/breaking-airflare/r2-v38/af-dev-r6-r1/"
PREV_DEFORMATION = {"path": PREV_CAT_PREFIX + "af-r6-deformation.json", "bytes": 9718, "sha256": "4d9d281e1d9de22e49605a2a98af16876308cc4da038c358b7dafb0845fabe3b",
                    "assetName": "af-r6-deformation.json", "contentType": "application/json", "downloadUrl": MEDIA_BASE + PREV_CAT_PREFIX + "af-r6-deformation.json", "status": "ready"}
TOP_CHANGED = ("pack", "id", "sourceCommit", "previousPack", "mediaDistribution", "actions")   # actions 另行逐个核（只 AF 的 fieldChanges）
MD_CHANGED = ("version", "note")
PTR_CHANGED = ("pack", "catalog", "catalog_sha256", "catalog_bytes", "published_at")
MT_KEYS = ["format", "skeleton", "path", "downloadUrl", "bytes", "sha256", "contentType", "fps", "frames", "durationSeconds", "laps", "revision", "camera", "source",
           "markers", "segments", "phaseCovers", "onboardingFigure", "phases", "videoMapping", "loop", "deformation"]
# 本批允许改的 AF 字段（点路径；对象值整体替换的：source.replaces、deformation）
CHANGED_PATHS = ["motionTrack.path", "motionTrack.downloadUrl", "motionTrack.bytes", "motionTrack.sha256", "motionTrack.revision",
                 "motionTrack.source.revision", "motionTrack.source.path", "motionTrack.source.branch", "motionTrack.source.commit", "motionTrack.source.md5",
                 "motionTrack.source.previewUrl", "motionTrack.source.replaces",
                 "motionTrack.loop.path", "motionTrack.loop.downloadUrl", "motionTrack.loop.bytes", "motionTrack.loop.sha256", "motionTrack.loop.revision",
                 "motionTrack.loop.source.revision", "motionTrack.loop.source.path", "motionTrack.loop.source.repoPath", "motionTrack.loop.source.sha256",
                 "motionTrack.loop.frameMap.rule", "motionTrack.loop.frameMap.exactOutside", "motionTrack.loop.closure.plantedHandDrift",
                 "motionTrack.loop.seamQuality.typRotMeanDeg", "motionTrack.loop.seamQuality.typRotP95Deg", "motionTrack.loop.seamQuality.typAccP95Deg",
                 "motionTrack.loop.seamQuality.typAccMaxDeg", "motionTrack.loop.seamQuality.typRootStepMedianM", "motionTrack.loop.seamQuality.typRootAccP95M",
                 "motionTrack.loop.generator.repoPath", "motionTrack.loop.generator.branch", "motionTrack.loop.generator.commit", "motionTrack.loop.generator.version",
                 "motionTrack.deformation"]
_PACK_ORDER = re.compile(r"^r(\d+)-v(\d+)$")


def sha(b): return hashlib.sha256(b).hexdigest()
def rd(p):
    with open(p, "rb") as f: return f.read()
def dump(o): return (json.dumps(o, ensure_ascii=False, indent=1) + "\n").encode()
def blob(p, rev="HEAD"):
    try: return gitbytes.blob(p, rev)
    except gitbytes.BlobError as e: raise SystemExit(str(e) + ("（形变包：先 git fetch origin codex/af-dev-r6-r2）" if rev != "HEAD" else ""))


def compare_packs(a, b):
    x, y = _PACK_ORDER.match(a), _PACK_ORDER.match(b)
    if not x or not y: return None
    s = (int(x.group(1)) > int(y.group(1))) - (int(x.group(1)) < int(y.group(1)))
    return s if s else (int(x.group(2)) > int(y.group(2))) - (int(x.group(2)) < int(y.group(2)))


def get_path(o, path):
    for k in path.split("."): o = o[k]
    return o


def set_path(o, path, v):
    ks = path.split(".")
    for k in ks[:-1]: o = o[k]
    if ks[-1] not in o: raise KeyError(path)
    o[ks[-1]] = v   # 原位：键位置不变


def diff_paths(a, b, stop, p=""):
    """a、b 逐层比：stop 里的路径整体比；dict 键集合 / 顺序相同才往下走，否则整条记为差异。"""
    if p in stop: return [p] if a != b or type(a) is not type(b) else []
    if isinstance(a, dict) and isinstance(b, dict) and list(a) == list(b):
        out = []
        for k in a: out += diff_paths(a[k], b[k], stop, f"{p}.{k}" if p else k)
        return out
    return [] if dump(a) == dump(b) else [p or "<root>"]


def deform_refs(d):
    out = []
    def walk(o, p):
        if isinstance(o, dict):
            if "path" in o and "sha256" in o: out.append((p, o)); return
            for k, v in o.items(): walk(v, f"{p}.{k}" if p else k)
        elif isinstance(o, list):
            for i, v in enumerate(o): walk(v, f"{p}[{i}]")
    walk(d, "")
    return out


def load_tracks(F, problems):
    """r9g 主轨道 + r9g-loop-r1 循环轨道：仓库原字节 = 字段文件 = 写死值；r9g vs r9f 只在 3 个窗口；循环 vs r9f 循环只在循环帧 24–68 / 148–192。返回 (track_bytes, loop_bytes, info)。"""
    T, L = F["tracks"]["track"], F["tracks"]["loop"]
    tb, lb = blob(TRACK_REPO), blob(LOOP_REPO)
    if (len(tb), sha(tb)) != (TRACK_BYTES, TRACK_SHA) or (T["bytes"], T["sha256"], T["repoPath"], T["path"]) != (TRACK_BYTES, TRACK_SHA, TRACK_REPO, TRACK_PATH):
        raise SystemExit(f"{TRACK_REPO} 不是 r9g 原字节 2d2a4011（{len(tb)} B {sha(tb)[:12]}）或字段文件不一致")
    if (len(lb), sha(lb)) != (LOOP_BYTES, LOOP_SHA) or (L["bytes"], L["sha256"], L["repoPath"], L["path"]) != (LOOP_BYTES, LOOP_SHA, LOOP_REPO, LOOP_PATH):
        raise SystemExit(f"{LOOP_REPO} 不是 r9g-loop-r1 原字节 31441f4b（{len(lb)} B {sha(lb)[:12]}）或字段文件不一致")
    if hashlib.md5(tb).hexdigest() != TRACK_MD5: problems.append("r9g md5 不对")
    for k, b in ((TRACK_REPO, tb), (LOOP_REPO, lb)):
        try: c = blob(k, TRACK_COMMIT)
        except SystemExit: c = None
        if c != b: problems.append(f"{k} 与提交 {TRACK_COMMIT[:8]} 里的字节不同（source.commit / generator.commit 会指错）")
    r9f, r9fl = blob(R9F_REPO), blob(R9F_LOOP_REPO)
    if (sha(r9f), sha(r9fl)) != (PREV_TRACK["sha256"], PREV_LOOP["sha256"]): problems.append("仓库 r9f / r9f 循环轨道不是线上原字节")
    G, Fj, Lg, Lf = json.loads(tb), json.loads(r9f), json.loads(lb), json.loads(r9fl)
    if sorted(k for k in set(G) | set(Fj) if G.get(k) != Fj.get(k)) != ["frames", "name", "source"]: problems.append("r9g vs r9f 除 name / source / frames 外还有别的键不同")
    fd = [i for i, (a, b) in enumerate(zip(G["frames"], Fj["frames"])) if a != b]
    if len(G["frames"]) != 661 or not fd or any(not any(a <= i <= b for a, b in SRC_WINDOWS) for i in fd): problems.append("r9g 帧差不在 f270–314 / f394–438 / f518–562 内")
    if [x["lock"] for x in G["frames"]] != [x["lock"] for x in Fj["frames"]]: problems.append("r9g 锁地标记与 r9f 不同")
    if (G.get("id"), G.get("fps"), G.get("count")) != (AF, 120, 661): problems.append("r9g id / fps / count 不对")
    ld = [i for i, (a, b) in enumerate(zip(Lg["frames"], Lf["frames"])) if a != b]
    if len(Lg["frames"]) != 248 or ld != [i for a, b in LOOP_WINDOWS for i in range(a, b + 1)]: problems.append(f"r9g 循环 vs r9f 循环帧差 ≠ 循环帧 24–68 / 148–192（{len(ld)} 帧）")
    if [x["lock"] for x in Lg["frames"]] != [x["lock"] for x in Lf["frames"]]: problems.append("r9g 循环锁地标记与 r9f 循环不同")
    lm = Lg.get("loop") or {}
    if (lm.get("version"), lm.get("srcSha256"), lm.get("srcRange"), lm.get("period")) != ("airflare-r9g-loop-r1", TRACK_SHA, [246, 493], 248): problems.append("r9g 循环 loop 元数据不对")
    if lm.get("seam", {}).get("rigid") != Lf["loop"]["seam"]["rigid"]: problems.append("r9g 循环刚体闭合（α / 枢轴 / 腾空段）与 r9f 循环不同")
    return tb, lb, {"r9gFrameDiffs": len(fd), "r9gDiffRange": [fd[0], fd[-1]] if fd else None, "loopFrameDiffs": len(ld), "loopDiffWindows": LOOP_WINDOWS, "loopDoc": Lg}


def load_deformation(F, problems, tb, lb):
    """按 git blob 取形变包 36 个文件原字节并四方互核（git = manifest = SHA256SUMS = 字段文件）；full / loop 源轨 = 本批发布的两条轨道。"""
    fd = F["deformation"]
    if (fd["sourceCommit"], fd["sourceBranch"], fd["packageDir"], fd["objectKeyPrefix"], fd["catalogPathPrefix"]) != (DEFORM_COMMIT, DEFORM_BRANCH, DEFORM_DIR, OBJ_PREFIX, CAT_PREFIX):
        problems.append("字段文件 deformation 来源 / 前缀与脚本常量不一致")
    if fd["descriptor"] != DEFORMATION or list(fd["descriptor"]) != DEF_KEYS: problems.append("字段文件 deformation.descriptor ≠ 脚本写死值（含键顺序）")
    if fd.get("previousDescriptor") != PREV_DEFORMATION: problems.append("字段文件 deformation.previousDescriptor ≠ r2-v38 的 r6-r1 描述")
    mb = blob(DEFORM_DIR + "manifest.json", DEFORM_COMMIT)
    if (sha(mb), len(mb)) != (DEFORM_MANIFEST_SHA, DEFORM_MANIFEST_BYTES) or (fd["manifest"]["sha256"], fd["manifest"]["bytes"]) != (DEFORM_MANIFEST_SHA, DEFORM_MANIFEST_BYTES):
        raise SystemExit(f"{DEFORM_COMMIT[:8]}:{DEFORM_DIR}manifest.json 不是 38ca3ba8 原字节（{len(mb)} B {sha(mb)[:12]}）")
    sb = blob(DEFORM_DIR + "SHA256SUMS", DEFORM_COMMIT)
    if sha(sb) != DEFORM_SUMS_SHA: problems.append("形变包 SHA256SUMS 不是 f1b06f54 原字节")
    m = json.loads(mb)
    if (m.get("format"), m.get("id"), m.get("actionId"), m.get("payloadBytes")) != ("posehub.af-dev-deformation-package/1", "af-dev-r6-r2", AF, DEFORM_BYTES):
        problems.append("manifest format / id / actionId / payloadBytes 不对")
    if (m.get("publication") or {}).get("proposedObjectKeyPrefix") != OBJ_PREFIX: problems.append("manifest 建议的对象键前缀 ≠ " + OBJ_PREFIX)
    ex = ((m.get("catalogExample") or {}).get("addition") or {}).get("motionTrack") or {}
    if list(ex) != ["deformation"] or ex.get("deformation") != DEFORMATION or list(ex.get("deformation") or {}) != DEF_KEYS:
        problems.append("manifest catalogExample.addition ≠ 只有 motionTrack.deformation = 写死描述")
    if m.get("deformation") != {k: (v if k != "path" else "af-r6-deformation.json") for k, v in DEFORMATION.items() if k in ("path", "bytes", "sha256", "assetName", "contentType")}:
        problems.append("manifest.deformation ≠ 写死描述（包内路径）")
    sf = m.get("sourceFrames") or {}
    if (sf.get("full"), sf.get("loop"), sf.get("fps"), sf.get("sourceRangeInclusive")) != (661, 248, 120, [246, 493]): problems.append("manifest.sourceFrames 不对")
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
    if sums.get("manifest.json") != DEFORM_MANIFEST_SHA: problems.append("SHA256SUMS 里 manifest.json ≠ 38ca3ba8")
    if set(sums) != {f["path"] for f, _ in files} | {"manifest.json"}: problems.append("SHA256SUMS 条目 ≠ manifest.files + manifest.json")
    by = {f["path"]: (f, b) for f, b in files}
    if "af-r6-deformation.json" not in by: raise SystemExit("形变包缺 af-r6-deformation.json")
    db = by["af-r6-deformation.json"][1]
    if (len(db), sha(db)) != (DEFORMATION["bytes"], DEFORMATION["sha256"]): problems.append("af-r6-deformation.json 字节 ≠ 目录描述")
    d = json.loads(db)
    if (d.get("format"), d.get("version"), d.get("actionId"), d.get("pathBase")) != ("posehub.motion-deformation/1", "af-dev-r6-r2", AF, "packageRoot"):
        problems.append("af-r6-deformation.json format / version / actionId / pathBase 不对")
    if re.search(rb"https?://|pack/r2-v|/media/|r2-v3", db): problems.append("af-r6-deformation.json 里出现 URL / pack 前缀（发布前缀会失效）")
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
        if r["path"].startswith("/") or ".." in r["path"].split("/") or "://" in r["path"]: problems.append(f"af-r6-deformation.json {where} 不是包内相对路径 {r['path']}")
    if len({r["path"] for _, r in refs}) != DEFORM_REFS: problems.append(f"af-r6-deformation.json 引用的不同文件数 {len({r['path'] for _, r in refs})} ≠ {DEFORM_REFS}")
    need = {r["path"] for _, r in refs} | {"af-r6-deformation.json", "integration.md"} | set(DEFORM_LICENSES)
    if need != set(by): problems.append(f"manifest.files 与引用集合不一致：多 {sorted(set(by) - need)} 缺 {sorted(need - set(by))}")
    full, loop = d.get("full") or {}, d.get("loop") or {}
    # 轨道一一对应：形变包 full / loop 源轨原字节 = 本批发布的 r9g / r9g-loop-r1；辅助骨轨记的 sourceSha256 也是它们
    fsrc, lsrc = by.get((full.get("source") or {}).get("path")), by.get((loop.get("source") or {}).get("path"))
    if (full.get("source") or {}).get("sha256") != TRACK_SHA or (full.get("revision"), full.get("frames"), full.get("fps")) != ("r9g", 661, 120) or fsrc is None or fsrc[1] != tb:
        problems.append("形变包 full.source 不是本批 r9g 主轨道原字节（2d2a4011，661 帧 @120）")
    if (loop.get("source") or {}).get("sha256") != LOOP_SHA or (loop.get("revision"), loop.get("frames"), loop.get("fps")) != ("r9g-loop-r1", 248, 120) \
            or loop.get("sourceRangeInclusive") != [246, 493] or lsrc is None or lsrc[1] != lb:
        problems.append("形变包 loop.source 不是本批 r9g-loop-r1 原字节（31441f4b，248 帧 @120，r9g 246–493）")
    if loop.get("blendLocalRangesInclusive") != [[236, 247], [0, 11]] or loop.get("seamLocal") != [247, 0]: problems.append("形变包 loop 融合窗口 / 接缝与循环轨道不符")
    helper = {}
    for nm, part, src_sha in (("full", full, TRACK_SHA), ("loop", loop, LOOP_SHA)):
        hj = by.get((part.get("helperTrack") or {}).get("path"))
        if hj is None: problems.append(f"形变包 {nm}.helperTrack 不在清单"); continue
        h = json.loads(hj[1]); helper[nm] = {"trackContentSha256": h.get("trackContentSha256"), "sourceSha256": h.get("sourceSha256")}
        exp = fd["tracksMatchCatalog"]["helperTrackContentSha256"][nm]
        if h.get("sourceSha256") != src_sha or h.get("frames") != part.get("frames") or h.get("trackContentSha256") != exp \
                or (h.get("file") or {}).get("sha256") != (part.get("helperData") or {}).get("sha256"):
            problems.append(f"形变包 {nm} 辅助骨轨（sourceSha256 / frames / trackContentSha256 / 数据文件）与本批轨道不符")
    if sum(f["bytes"] for f, _ in files) != DEFORM_BYTES: problems.append(f"形变包总字节 ≠ {DEFORM_BYTES}")
    try:
        r1m = {f["path"]: f for f in json.loads(blob(R6R1_DIR + "manifest.json", R6R1_COMMIT))["files"]}
    except SystemExit:
        r1m = None
    vs = None
    if r1m is not None:
        vs = {"identical": [], "changed": [], "added": [], "r6r1Only": sorted(set(r1m) - set(by))}
        for f, _ in files:
            o = r1m.get(f["path"])
            vs["added" if o is None else ("identical" if (o["bytes"], o["sha256"]) == (f["bytes"], f["sha256"]) else "changed")].append(f["path"])
    info = {"vsR6R1": vs, "commit": DEFORM_COMMIT, "branch": DEFORM_BRANCH, "dir": DEFORM_DIR, "manifestSha256": DEFORM_MANIFEST_SHA, "files": len(files),
            "totalBytes": sum(f["bytes"] for f, _ in files), "deformationRefs": len(refs), "distinctRefs": len({r["path"] for _, r in refs}),
            "format": d.get("format"), "version": d.get("version"), "capability": (m.get("reader") or {}).get("capability"), "helperTracks": helper,
            "fullSourceIsTrack": fsrc is not None and fsrc[1] == tb, "loopSourceIsLoop": lsrc is not None and lsrc[1] == lb}
    return files, info


def check_new_values(F, old_af, problems, loop_doc):
    """fieldChanges：路径集合 = CHANGED_PATHS，旧值 = r2-v38 基线，新值与轨道 / 形变包 / 写死值一致。返回 {path: new}。"""
    ch = F["fieldChanges"]
    if [c["path"] for c in ch] != CHANGED_PATHS: problems.append(f"字段文件 fieldChanges 路径 ≠ 写死的 {len(CHANGED_PATHS)} 个（{[c['path'] for c in ch][:5]}…）")
    new = {}
    for c in ch:
        try: o = get_path(old_af, c["path"])
        except (KeyError, TypeError): problems.append(f"{PREV} 里没有 {c['path']}"); continue
        if dump(o) != dump(c["old"]): problems.append(f"fieldChanges {c['path']} 的 old ≠ {PREV} 线上值")
        if dump(o) == dump(c["new"]): problems.append(f"fieldChanges {c['path']} 新旧相同（不该列）")
        new[c["path"]] = c["new"]
    T = F["tracks"]["track"]
    want = {"motionTrack.path": TRACK_PATH, "motionTrack.downloadUrl": MEDIA_BASE + TRACK_PATH, "motionTrack.bytes": TRACK_BYTES, "motionTrack.sha256": TRACK_SHA,
            "motionTrack.revision": "r9g", "motionTrack.source.revision": "r9g", "motionTrack.source.path": TRACK_REPO, "motionTrack.source.branch": PUBLISH_BRANCH,
            "motionTrack.source.commit": TRACK_COMMIT, "motionTrack.source.md5": TRACK_MD5, "motionTrack.source.previewUrl": None,
            "motionTrack.source.replaces": {"revision": "r9f", "path": PREV_TRACK["path"], "sha256": PREV_TRACK["sha256"], "bytes": PREV_TRACK["bytes"]},
            "motionTrack.loop.path": LOOP_PATH, "motionTrack.loop.downloadUrl": MEDIA_BASE + LOOP_PATH, "motionTrack.loop.bytes": LOOP_BYTES, "motionTrack.loop.sha256": LOOP_SHA,
            "motionTrack.loop.revision": "r9g-loop-r1", "motionTrack.loop.source.revision": "r9g", "motionTrack.loop.source.path": TRACK_PATH,
            "motionTrack.loop.source.repoPath": TRACK_REPO, "motionTrack.loop.source.sha256": TRACK_SHA,
            "motionTrack.loop.generator.repoPath": LOOP_REPO, "motionTrack.loop.generator.branch": PUBLISH_BRANCH, "motionTrack.loop.generator.commit": TRACK_COMMIT,
            "motionTrack.loop.generator.version": "airflare-r9g-loop-r1", "motionTrack.deformation": DEFORMATION}
    for k, v in want.items():
        if dump(new.get(k)) != dump(v): problems.append(f"{k} 新值 {json.dumps(new.get(k), ensure_ascii=False)[:120]} ≠ 期望 {json.dumps(v, ensure_ascii=False)[:120]}")
    for k in ("motionTrack.loop.frameMap.rule", "motionTrack.loop.frameMap.exactOutside", "motionTrack.loop.closure.plantedHandDrift"):
        if k in new and new[k] != get_path(old_af, k).replace("r9f", "r9g"): problems.append(f"{k} 新值不是旧文字把 r9f 换成 r9g")
    sq = loop_doc["loop"]["seamQuality"]["loop"]
    for c in ch:
        if c["path"].startswith("motionTrack.loop.seamQuality."):
            if c["new"] != sq[c["path"].rsplit(".", 1)[1]]: problems.append(f"{c['path']} 新值 ≠ 循环轨道 loop.seamQuality.loop")
    if T["replaces"] != PREV_TRACK | {"revision": "r9f"} or F["tracks"]["loop"]["replaces"] != PREV_LOOP | {"revision": "r9f-loop-r1"}: problems.append("字段文件 tracks.*.replaces 不对")
    return new


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--out", required=True); ap.add_argument("--source-commit", required=True)
    ap.add_argument("--published-at", type=published_at, default=default_published_at())
    a = ap.parse_args()
    if not re.fullmatch(r"[0-9a-f]{40}", a.source_commit): raise SystemExit("--source-commit 要 40 位完整提交号（小写）")
    os.chdir(ROOT)
    raw, sraw, devraw, afraw = blob(os.path.join(SRC, "catalog.json")), blob(os.path.join(SRC, "catalog", "catalog.json")), blob(DEV_PTR), blob(AFDEV_PTR)
    if (sha(raw), len(raw)) != (SRC_CATALOG_SHA, SRC_CATALOG_BYTES): raise SystemExit(f"{PREV} catalog.json SHA 不符（base-r2-v38 不是线上 r2-v38）")
    if sha(sraw) != SRC_SEMANTIC_SHA: raise SystemExit(f"{PREV} catalog/catalog.json SHA 不符")
    if sha(devraw) != SRC_DEV_SHA: raise SystemExit("live-before/dev-pointer.json SHA 不符")
    if sha(afraw) != SRC_AFDEV_SHA: raise SystemExit("live-before/af-dev-pointer.json SHA 不符")
    for ch in ("beta", "stable"):
        if sha(blob(os.path.join(HERE, "live-before", f"{ch}-pointer.json"))) != SRC_BETA_SHA: raise SystemExit(f"live-before/{ch}-pointer.json SHA 不符")
    F = json.loads(blob(FIELDS))
    cat, dev0, af0 = json.loads(raw), json.loads(devraw), json.loads(afraw)
    if dump(cat) != raw: raise SystemExit("r2-v38 catalog.json 不是 indent=1 + ensure_ascii=False 序列化（无法做逐字节核对）")
    before = copy.deepcopy(cat)
    md = cat["mediaDistribution"]; prefix = md["objectKeyPrefix"]
    problems, notes = [], []
    if prefix != "pack/r2-v1/" or md.get("baseUrl") != MEDIA_BASE: problems.append(f"{PREV} mediaDistribution 前缀 {prefix} / {md.get('baseUrl')}")
    ids = [x["id"] for x in cat["actions"]]
    if len(ids) != N_ACTIONS or len(set(ids)) != N_ACTIONS: problems.append(f"{PREV} 动作数 {len(ids)} ≠ {N_ACTIONS}")
    if (F["id"], F["pack"], F["previousPack"], F["kind"]) != (AF, PACK, PREV, "track-loop-deformation-replace"): problems.append("airflare-r2v39-fields.json id / pack / previousPack / kind 不对")
    tb, lb, tinfo = load_tracks(F, problems)
    dfiles, dinfo = load_deformation(F, problems, tb, lb)
    pos = ids.index(AF)
    old = before["actions"][pos]
    omt = old["motionTrack"]
    if list(omt) != MT_KEYS: problems.append(f"{PREV} 里 {AF} 的 motionTrack 键不是那 22 个（{list(omt)}）")
    if omt.get("deformation") != PREV_DEFORMATION: problems.append(f"{PREV} 里 {AF} 的 motionTrack.deformation 不是 r6-r1 描述 4d9d281e")
    if (omt.get("path"), omt.get("bytes"), omt.get("sha256")) != (PREV_TRACK["path"], PREV_TRACK["bytes"], PREV_TRACK["sha256"]): problems.append(f"{PREV} 里 {AF} 的 motionTrack 不是 r9f 轨道")
    olp = omt.get("loop") or {}
    if (olp.get("path"), olp.get("bytes"), olp.get("sha256")) != (PREV_LOOP["path"], PREV_LOOP["bytes"], PREV_LOOP["sha256"]) or "segments" not in olp:
        problems.append(f"{PREV} 里 {AF} 的 motionTrack.loop 不是 r2-v35 循环轨道（或缺 segments）")
    if old.get("mediaRevision") != "r2-v35" or old.get("packRevision") != "r2-v35": problems.append(f"{PREV} 里 {AF} 的 mediaRevision / packRevision 不是 r2-v35")
    carriers = [x["id"] for x in cat["actions"] if isinstance(x.get("motionTrack"), dict)]
    if carriers != [AF]: problems.append(f"带 motionTrack 的动作 {carriers} ≠ [{AF}]")
    if b"motionTrack" in sraw or b"deformation" in sraw: problems.append("semantic catalog 里出现 motionTrack / deformation（本批假定它不带）")
    if raw.count(b'"deformation"') != 1 or b"af-dev-r6-r2" in raw or b"r9g" in raw: problems.append(f"{PREV} catalog.json 里已出现 af-dev-r6-r2 / r9g，或 deformation 不止一处")

    new = check_new_values(F, old, problems, tinfo["loopDoc"])
    act = copy.deepcopy(old)
    for p_, v in new.items(): set_path(act, p_, copy.deepcopy(v))
    cat["actions"][pos] = act
    # ---- 新描述与轨道文件一致（不改的键也核：帧数 / fps / 范围 / 闭合 / phases / 融合 / 腾空段）
    mt, lp, Lg = act["motionTrack"], act["motionTrack"]["loop"], tinfo["loopDoc"]
    G = json.loads(tb)
    if (mt["frames"], mt["fps"], mt["contentType"]) != (G["count"], G["fps"], "application/json") or mt["phases"] != [{"name": x["n"], "frame": x["f"]} for x in G["phases"]]: problems.append("主轨道描述帧数 / fps / phases 与 r9g 文件不符")
    rig = Lg["loop"]["seam"]["rigid"]
    if (lp["frames"], lp["fps"], lp["source"]["range"], lp["closure"]["alphaDeg"], lp["closure"]["pivotXZ"], lp["closure"]["blendHalfWindow"]) != \
            (Lg["count"], Lg["fps"], Lg["loop"]["srcRange"], rig["alphaDeg"], rig["pivotXZ"], Lg["loop"]["seam"]["blendHalfWindow"]):
        problems.append("loop 描述帧数 / fps / 范围 / 闭合参数与 r9g-loop-r1 文件不符")
    if lp["phases"] != Lg["phases"]: problems.append("loop.phases 与 r9g-loop-r1 文件不符")
    if lp["frameMap"]["flightLoopFrames"] != [[r["fromLoopFrame"], r["toLoopFrame"]] for r in rig["flightRuns"]]: problems.append("loop.frameMap.flightLoopFrames 与腾空段不符")
    if lp["seamQuality"] != Lg["loop"]["seamQuality"]["loop"]: problems.append("loop.seamQuality ≠ r9g-loop-r1 文件 loop.seamQuality.loop")
    # loop.segments 边界两侧锁地标记新旧相同
    Lf = json.loads(blob(R9F_LOOP_REPO))
    lk_new, lk_old = [tuple(x["lock"]) for x in Lg["frames"]], [tuple(x["lock"]) for x in Lf["frames"]]
    for s in lp["segments"]["segments"]:
        for fr in (s["startFrame"], s["endFrame"]):
            if (lk_new[(fr - 1) % 248], lk_new[fr % 248]) != (lk_old[(fr - 1) % 248], lk_old[fr % 248]): problems.append(f"loop.segments 边界 {fr} 的锁地标记变了")

    # ---- 逐个核对：299 个逐字节不变；AF 只差 CHANGED_PATHS
    stat = {"untouched": 0, "changed": 0}
    for x, y in zip(cat["actions"], before["actions"]):
        if x["id"] != y["id"]: problems.append(f"动作顺序变了 {x['id']} ≠ {y['id']}"); continue
        if x["id"] != AF:
            if dump(x) != dump(y): problems.append(f"{y['id']}: {PREV} 旧动作被改动")
            else: stat["untouched"] += 1
            continue
        stat["changed"] += 1
        dp = diff_paths(x, y, set(CHANGED_PATHS))
        if dp != CHANGED_PATHS: problems.append(f"{AF}: 实际差异路径 ≠ fieldChanges（多 {sorted(set(dp) - set(CHANGED_PATHS))[:5]} 缺 {sorted(set(CHANGED_PATHS) - set(dp))[:5]}）")
        if list(x["motionTrack"]) != MT_KEYS or list(x) != list(y): problems.append(f"{AF}: 键 / 顺序变了")
        if list(x["motionTrack"]["deformation"]) != DEF_KEYS: problems.append(f"{AF}: deformation 键顺序不对")
    # ---- 新路径不与任何已有对象重名
    old_paths = set()
    for x in before["actions"]:
        for f in list(x["files"].values()) + ((x.get("voice") or {}).get("files") or []): old_paths.add(f["path"])
    old_paths |= {f["path"] for f in before["voiceCommon"]["files"]}
    old_paths |= {omt["path"], omt["loop"]["path"], omt["deformation"]["path"]} | {f["path"] for f in list(omt["phaseCovers"].values()) + [omt["onboardingFigure"]]}
    for p_ in [TRACK_PATH, LOOP_PATH] + [CAT_PREFIX + f["path"] for f, _ in dfiles]:
        if p_ in old_paths: problems.append(f"新对象 {p_} 与 {PREV} 已有对象重名")
    if not CAT_PREFIX.startswith(f"media/{AF}/{PACK}/") or not TRACK_PATH.startswith(f"media/{AF}/{PACK}/") or not LOOP_PATH.startswith(f"media/{AF}/{PACK}/"):
        problems.append("新对象不在 r2-v39 前缀下（会覆盖旧对象）")
    # ---- 顶层
    md.update({"version": f"posehub-app-pack-{PACK}",
               "note": f"{PACK}：{PREV} 为基线、不渲染：空中托马斯 Air Flare {AF} 的 motionTrack 三个描述换值 —— 主轨道 r9f → r9g（{TRACK_PATH}，左手接撑直线落地；帧差只在 f270–314 / f394–438 / f518–562，锁地 / 帧数不变）、"
                       f"motionTrack.loop r9f-loop-r1 → r9g-loop-r1（{LOOP_PATH}，同一循环工具与参数从 r9g 246–493 重派生；与旧循环只差循环帧 24–68 / 148–192，接缝不变）、"
                       f"motionTrack.deformation af-dev-r6-r1 → af-dev-r6-r2（{CAT_PREFIX}af-r6-deformation.json，辅助骨轨按 r9g 重烘；包内 36 个文件新上传到 {OBJ_PREFIX}，"
                       f"来源 Pose-Hub {DEFORM_BRANCH} @ {DEFORM_COMMIT[:8]}）；r9f / r9f-loop-r1 / r6-r1 旧对象留着不动；"
                       f"成片 / 封面 / 缩略图 / 阶段封面 / 首启图未重渲（仍 r2-v35 / r2-v34 对象），markers / segments / loop.segments 帧号不变；"
                       f"其余 299 个动作、语音、semantic catalog、mediaDistribution 计数都 = {PREV}；共享计划仍 {PLANS_VERSION}；AF 计划包仍 {AF_PLANS['version']}。—— {PREV} 说明：" + before["mediaDistribution"]["note"]})
    cat["pack"], cat["id"], cat["sourceCommit"], cat["previousPack"] = PACK, f"app-pack-{PACK}", a.source_commit, PREV
    for k in set(cat) | set(before):
        if k not in TOP_CHANGED and dump(cat.get(k)) != dump(before.get(k)): problems.append(f"顶层字段 {k} 被改动")
    for k in set(md) | set(before["mediaDistribution"]):
        if k not in MD_CHANGED and dump(md.get(k)) != dump(before["mediaDistribution"].get(k)): problems.append(f"mediaDistribution.{k} 被改动")
    if list(cat) != list(before) or list(md) != list(before["mediaDistribution"]): problems.append("顶层 / mediaDistribution 键顺序变了")
    # ---- 强核：fieldChanges 换回旧值、顶层几项换回 r2-v38 → 字节 = 线上 r2-v38 原字节
    back = copy.deepcopy(cat)
    for c in F["fieldChanges"]: set_path(back["actions"][pos], c["path"], copy.deepcopy(c["old"]))
    for k in ("pack", "id", "sourceCommit", "previousPack"): back[k] = before[k]
    for k in MD_CHANGED: back["mediaDistribution"][k] = before["mediaDistribution"][k]
    revert_ok = dump(back) == raw
    if not revert_ok: problems.append(f"fieldChanges 换回旧值、pack 标识换回后 ≠ {PREV} 原字节（有别的改动）")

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
    if list(af0) != list(dev0) or {k: v for k, v in af0.items() if k != "plans"} != {k: v for k, v in dev0.items() if k != "plans"}:
        problems.append("线上 AF dev 指针除 plans 外与共享 dev 指针不同（r2-v38 切换后有人动过？）")
    if (dev0.get("pack"), dev0.get("catalog_sha256"), dev0.get("catalog_bytes")) != (PREV, SRC_CATALOG_SHA, SRC_CATALOG_BYTES): problems.append("线上 dev 指针不是 r2-v38")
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

    tinfo_out = {k: v for k, v in tinfo.items() if k != "loopDoc"}
    report = {"pack": PACK, "from": PREV, "fromCatalogSha256": SRC_CATALOG_SHA, "fromCatalogBytes": SRC_CATALOG_BYTES, "kind": "track-loop-deformation-replace",
              "publishBranch": PUBLISH_BRANCH, "sourceCommit": a.source_commit, "mediaPrefix": prefix, "catalogPrefix": f"pack/{PACK}/",
              "actions": len(cat["actions"]), "changed": [AF], "changedKeys": [f"{AF}.{p_}" for p_ in CHANGED_PATHS], "newActions": [], "untouched": stat["untouched"],
              "topLevelChanged": ["pack", "id", "previousPack", "sourceCommit", "mediaDistribution.version", "mediaDistribution.note"],
              "revertEqualsPrev": revert_ok, "authority": F["authority"],
              "track": {"path": TRACK_PATH, "bytes": TRACK_BYTES, "sha256": TRACK_SHA, "revision": "r9g", "replaced": PREV_TRACK},
              "loop": {"path": LOOP_PATH, "bytes": LOOP_BYTES, "sha256": LOOP_SHA, "revision": "r9g-loop-r1", "replaced": PREV_LOOP},
              "trackChecks": tinfo_out, "deformation": DEFORMATION, "deformationReplaced": PREV_DEFORMATION, "deformationPackage": dinfo,
              "notRerendered": ["files.video", "files.cover", "files.thumbnail", "motionTrack.phaseCovers", "motionTrack.onboardingFigure"],
              "newMediaObjects": 2 + len(dfiles), "newMediaPrefix": f"pack/r2-v1/media/{AF}/{PACK}/", "minSdk": dev0.get("min_sdk"), "plans": plans_sum, "afPlans": af_sum, "notes": notes,
              "problems": problems, "channelsGenerated": [], "pointersUntouched": True, "semanticUnchanged": True, "voiceFilesAdded": 0,
              "mediaDistributionCountsUnchanged": True}
    report["problemCount"] = len(problems)
    os.makedirs(os.path.join(a.out, "catalog"), exist_ok=True)
    if problems:
        open(os.path.join(a.out, "report.json"), "wb").write(dump(report))
        print("\n".join(problems[:100])); print(json.dumps({"ok": False, "error": f"{len(problems)} 个问题，未写目录", "problemCount": len(problems)}, ensure_ascii=False)); sys.exit(1)
    for d_ in ("channels", "plans"):
        if os.path.isdir(os.path.join(a.out, d_)): raise SystemExit(f"{a.out}/{d_} 目录存在（本发布不生成指针、不发 plans），停下")
    # ---- 新媒体：git 原字节写到 <out>/<catalog path>；已存在且不同就停（不覆盖）
    media = [({"path": TRACK_PATH, "objectKey": prefix + TRACK_PATH, "contentType": "application/json", "bytes": TRACK_BYTES, "sha256": TRACK_SHA, "kind": "track",
               "inCatalog": True, "sourceGit": f"{TRACK_COMMIT}:{TRACK_REPO}"}, tb),
             ({"path": LOOP_PATH, "objectKey": prefix + LOOP_PATH, "contentType": "application/json", "bytes": LOOP_BYTES, "sha256": LOOP_SHA, "kind": "loop-track",
               "inCatalog": True, "sourceGit": f"{TRACK_COMMIT}:{LOOP_REPO}"}, lb)]
    ordered = [x for x in dfiles if x[0]["path"] != "af-r6-deformation.json"] + [x for x in dfiles if x[0]["path"] == "af-r6-deformation.json"]
    for f, b in ordered:
        media.append(({"path": CAT_PREFIX + f["path"], "objectKey": OBJ_PREFIX + f["path"], "contentType": f["contentType"], "bytes": f["bytes"], "sha256": f["sha256"],
                       "kind": "deformation", "inCatalog": f["path"] == "af-r6-deformation.json", "package": "af-dev-r6-r2", "packagePath": f["path"],
                       "sourceGit": f"{DEFORM_COMMIT}:{DEFORM_DIR}{f['path']}"}, b))
    allowed = {os.path.normcase(os.path.normpath(os.path.join(a.out, *e["path"].split("/")))) for e, _ in media}
    if os.path.isdir(os.path.join(a.out, "media")):
        for r_, _, fs in os.walk(os.path.join(a.out, "media")):
            for n in fs:
                if os.path.normcase(os.path.normpath(os.path.join(r_, n))) not in allowed: raise SystemExit(f"{os.path.join(r_, n)} 不是本批新对象，停下（不覆盖、不删除）")
    plan, receipts = [], []
    for e, b in media:
        dst = os.path.join(a.out, *e["path"].split("/"))
        if os.path.exists(dst):
            if rd(dst) != b: raise SystemExit(f"{dst} 已存在且不同，停下（不覆盖）")
        else:
            os.makedirs(os.path.dirname(dst), exist_ok=True)
            with open(dst, "wb") as fh: fh.write(b)
        ent = {"id": AF, "kind": e["kind"], "path": e["path"], "objectKey": e["objectKey"], "source": dst, "contentType": e["contentType"], "bytes": e["bytes"], "sha256": e["sha256"],
               "inCatalog": e["inCatalog"]}
        for k in ("package", "packagePath"):
            if k in e: ent[k] = e[k]
        ent["sourceGit"] = e["sourceGit"]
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
        if not (e["objectKey"].startswith(f"pack/r2-v1/media/{AF}/{PACK}/") or e["objectKey"].startswith(f"pack/{PACK}/")): raise SystemExit(f"plan.json 里出现了不该上传的键 {e['objectKey']}")
    if len(plan) != 2 + DEFORM_FILES + 4 or len({e["objectKey"] for e in plan}) != len(plan): raise SystemExit("plan.json 条数 / 键重复不对")
    open(os.path.join(a.out, "plan.json"), "wb").write(dump(plan))
    print(json.dumps({"ok": True, "problemCount": 0, "catalog": report["catalog"], "semantic": report["semantic"], "uploadFiles": len(plan), "mediaFiles": len(receipts),
                      "mediaBytes": report["receipts"]["totalBytes"], "changed": stat["changed"], "untouched": stat["untouched"], "revertEqualsPrev": revert_ok,
                      "changedFields": len(CHANGED_PATHS),
                      "track": {"path": TRACK_PATH, "sha256": TRACK_SHA[:12]}, "loop": {"path": LOOP_PATH, "sha256": LOOP_SHA[:12]},
                      "deformation": {"path": DEFORMATION["path"], "bytes": DEFORMATION["bytes"], "sha256": DEFORMATION["sha256"][:12]},
                      "package": {"commit": DEFORM_COMMIT[:8], "files": dinfo["files"], "distinctRefs": dinfo["distinctRefs"], "vsR6R1": {k: len(v) for k, v in (dinfo["vsR6R1"] or {}).items()}},
                      "afPlans": {k: af_sum[k] for k in ("version", "bytes", "sha256", "minCatalogPack", "kept")},
                      "plans": {k: plans_sum[k] for k in ("version", "kept", "bytes", "sha256")},
                      "pointerPreview": {"pack": ptr["pack"], "catalog_sha256": ptr["catalog_sha256"], "catalog_bytes": ptr["catalog_bytes"], "sha256": sha(pb_)[:12]},
                      "pointerPreviewAf": {"plans": ptr_af["plans"]["version"], "sha256": sha(pab)[:12]}}, ensure_ascii=False))


if __name__ == "__main__": main()
