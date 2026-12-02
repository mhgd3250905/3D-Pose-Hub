"""r2-v40 发布共用常量与小工具（build / verify / pointer / test 共用）。

r2-v40 = 线上 r2-v39 原样，只换 actions-r2v40.json 里 39 个动作的媒体 / 封面帧（视觉审核修复，交接 codex/r2-v39-visual-audit @ c88477c2）：
  - render 32 个：files.video / cover / thumbnail 换成 r2-v40 新对象（media/<id>/r2-v40/<id>.{rgb-alpha.mp4,cover.alpha.webp,thumbnail.alpha.webp}），
    随之改出处 source.branch / commit / renderCommit / mediaSet、mediaRevision、revision、repairReason；
  - render-video 4 个（h-kneeling-pushup、abs-B、h-chair-sit-to-stand、h-band-face-pull）：只换 files.video + 同上出处字段；
    新封面 / 缩略图与 r2-v39 现行逐字节相同（渲染机 B 步 scan 实测），沿用现行描述符；
  - cover 2 个（h-forward-lunge、t-lsit-open-close）：只换 files.cover / thumbnail + rhythm.coverFrame（成片不动）；
  - metadata 1 个（h-bulgarian）：只改 rhythm.coverFrame 6 → 180（沿用现有封面 / 缩略图，不传任何对象）。
其余 261 个动作（含 breaking-airflare）、语音、semantic catalog、plans 逐字节不变。只切 dev 与 af-plans/dev；beta / stable 不动。
"""
import hashlib, json, os

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))

PACK, PREV = "r2-v40", "r2-v39"
ORIGIN = "https://media.uuugk.win/"
CAT_BASE = f"{ORIGIN}pack/{PACK}/"
MEDIA_BASE = f"{ORIGIN}pack/r2-v1/"
OBJ_MEDIA_PREFIX = "pack/r2-v1/"
PUBLISH_BRANCH = "codex/r2-v40-publish"
HANDOFF_BRANCH = "codex/r2-v39-visual-audit"
HANDOFF_COMMIT = "c88477c24e45d3e23b191005fe3a6c4a1ca82616"
MEDIA_SET = "2026-11-30_r2-v40-candidates"

BASE_DIR = os.path.join(HERE, "base-r2-v39")
SRC_CATALOG_SHA = "9623cbfb7a639c65654f340b1011c88ae73670c234859f4247ac5cf6a77715be"   # 线上 pack/r2-v39/catalog.json（2026-11-30 15:5x CST 读）
SRC_CATALOG_BYTES = 6320519
SRC_SEMANTIC_SHA = "562bdf67747c37f0f3c77ee3c7d8974e542b417838f7bab1d8d012e11add975a"  # 线上 pack/r2-v39/catalog/catalog.json（389,838 B）
SRC_SEMANTIC_BYTES = 389838
LIVE_BEFORE = os.path.join(HERE, "live-before")
# 切换前线上指针原字节（2026-11-30 15:5x CST hark-sk 只读核过，= live-before/*）
SRC_DEV_SHA = "d8dcc7d3324d633e2c97a233981baf15534240f7c03a18bd5b6274ef5122b4e2"       # pack/channels/dev.json：r2-v39 + flare-plans-r5
SRC_AFDEV_SHA = "3fbc3fa0bee782a5ebff7f3a52ba9ed551a860bc7815007678860274fb582d3c"     # pack/channels/af-plans/dev.json：r2-v39 + af-plans-r1
SRC_BETA_SHA = "ed8e644378593185718e94602f70bcff128fb9785070358bb013711eccd6bfbd"      # beta = stable：r2-v32 + flare-plans-r5（本批不动）
BETA_PACK = "r2-v32"

PLANS_DIR = os.path.join(ROOT, "tools", "airflare-r2-v35", "publish", "base-plans-r5")   # 沿用（不复制）
PLANS_SRC = os.path.join(PLANS_DIR, "flare-plans.json")
PLANS_SHA, PLANS_BYTES = "319e497a0a2c7202a8a456e0a1c48cf8b2b22b51c5efaa69a7365e33c8714a0e", 40530
PLANS_KEY = "pack/r2-v1/plans/flare-plans-r5/flare-plans.json"
PV_MANIFEST = os.path.join(PLANS_DIR, "flare-plan-voice-r4.manifest.json")
PV_SHA, PV_BYTES = "4d237b258566e01bb66f5fd86c35bc2191a0898e27c20fc8e42398326d68529e", 191599
PLANS_VERSION, PLANS_MIN_PACK = "flare-plans-r5", "r2-v31"
AF = "breaking-airflare"
AF_PLANS = {"version": "af-plans-r1", "objectKey": "pack/r2-v1/plans/af-plans-r1/af-plans.json", "url": f"{ORIGIN}pack/r2-v1/plans/af-plans-r1/af-plans.json",
            "repoPath": "tools/airflare-r2-v34/publish/af-plans-r1/af-plans.json", "bytes": 111351,
            "sha256": "650c5621c9764f7848498d1da85298b17d870801b05398d4bdaee3081928e4ae", "minCatalogPack": "r2-v34", "app": "af-plans", "minSdk": "1.0.2"}
N_ACTIONS = 300
ACTIONS_FILE = os.path.join(HERE, "actions-r2v40.json")

KINDS = {"video": "rgb-alpha.mp4", "cover": "cover.alpha.webp", "thumbnail": "thumbnail.alpha.webp"}
CTYPE = {"video": "video/mp4", "cover": "image/webp", "thumbnail": "image/webp"}
SIZE = {"video": (720, 1440), "cover": (640, 640), "thumbnail": (192, 192)}
# 描述符键与顺序（= r2-v39 里这 39 个动作的现有描述，build 核对）
VIDEO_KEYS = ["path", "bytes", "sha256", "width", "height", "codec", "pixelFormat", "assetName", "downloadUrl", "status"]
STILL_KEYS = ["path", "bytes", "sha256", "width", "height", "alpha", "assetName", "downloadUrl", "status"]
SOURCE_KEYS = ["branch", "commit", "renderCommit", "spec", "mediaSet", "model"]
TOP_CHANGED = ("pack", "id", "sourceCommit", "previousPack", "mediaDistribution", "actions")
MD_CHANGED = ("version", "note", "mediaBytes")
PTR_CHANGED = ("pack", "catalog", "catalog_sha256", "catalog_bytes", "published_at")


def sha(b): return hashlib.sha256(b).hexdigest()


def sha_file(p):
    h, n = hashlib.sha256(), 0
    with open(p, "rb") as f:
        for c in iter(lambda: f.read(1 << 20), b""):
            h.update(c); n += len(c)
    return h.hexdigest(), n


def rd(p):
    with open(p, "rb") as f: return f.read()


def dump(o): return (json.dumps(o, ensure_ascii=False, indent=1) + "\n").encode()


def ptr_bytes(d): return (json.dumps(d, ensure_ascii=False, indent=2) + "\n").encode()


def media_path(i, kind): return f"media/{i}/{PACK}/{i}.{KINDS[kind]}"


def changed_paths(e):
    """该动作在目录里允许 / 必须变化的字段路径（与 actions-r2v40.json 的 changes 相同，做核对用）。"""
    return list(e["changes"])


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
    if p in stop: return [p] if dump(a) != dump(b) else []
    if isinstance(a, dict) and isinstance(b, dict) and list(a) == list(b):
        out = []
        for k in a: out += diff_paths(a[k], b[k], stop, f"{p}.{k}" if p else k)
        return out
    return [] if dump(a) == dump(b) else [p or "<root>"]
