#!/usr/bin/env python3
"""Shared constants and helpers for the fitness-1207 voice pack r2-v46 (= r2-v45 with the 248 new actions' voice filled).

r2-v45 = r2-v44's 340 actions byte-for-byte + 248 new actions (voice pending-voice). r2-v46 only adds voice:
3488 clips (248 x (5 base + own voiceGuide lines) x zh/en) + their catalog descriptors; every other byte is r2-v45's.
Channels: dev r2-v45 -> r2-v46 first, then beta r2-v44 -> r2-v46 directly; stable is never written.

Never touches the network by itself; fetch() honours P46_ORIGIN=<local dir> (tests read "online" objects from a dir).
"""
from __future__ import annotations

from hashlib import sha256
import json
import os
from pathlib import Path
import subprocess
import time
import urllib.error
import urllib.request

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]

PACK = "r2-v46"
PREV = "r2-v45"
ORIG = "r2-v44"
SOURCE_COMMIT = "96263447b0246667080fce9082ba4aace132822f"   # r2-v45's source (main after release/fitness-1207)
OLD_MAIN = "9f22b132"
ORIG_DIR = ROOT / "release" / f"app-pack-{ORIG}"
ORIG_SHA = "aebb8ff664054fe9e0247d76cdb070ab7dcfa9866be0f8be6b1bb843284a8317"
ORIG_BYTES = 7233960
BASE_ACTIONS = 340
NEW_COUNT = 248
TOTAL = BASE_ACTIONS + NEW_COUNT
CLIPS = 3488                                    # 248 x 2 languages x (5 base + own voiceGuide lines), voice_fill plan
VOICE_ROOT = ROOT / "release" / f"app-pack-{PACK}" / "voice-fitness-1207"
V3 = "catalog/production/v3-text"
# voiceGuide drafted on this branch (r2-v45 shipped them without one); mhgd approved 2026-12-07 16:35
GUIDE_ADDED = ("h-chair-side-sit-hip-flexor-stretch", "h-table-assisted-cossack-squat", "h-table-heel-loaded-hinge",
               "h-towel-isometric-lateral-raise", "h-wall-dead-bug", "h-wall-rear-foot-split-squat",
               "h-wall-slide-squat-overhead")

PUBLIC = "https://media.uuugk.win/"
MEDIA_PREFIX = "pack/r2-v1/"
MEDIA_BASE = PUBLIC + MEDIA_PREFIX
CATALOG_KEY_PREFIX = f"pack/{PACK}/"
CHANNEL_KEY = "pack/channels/{}.json"
ALL_CHANNELS = ("dev", "beta", "stable")
MOVE = ("dev", "beta")                          # order; stable is never written
EXPECT_BEFORE = {"dev": PREV, "beta": ORIG}     # pack each moved channel must hold before the switch
UNTOUCHED = ("stable", "af-plans/dev")
MUST_404 = ("af-plans/beta", "af-plans/stable")
SNAP = ("dev", "beta", "stable", "af-plans/dev")
LIVE_FILE = {"dev": "dev.json", "beta": "beta.json", "stable": "stable.json", "af-plans/dev": "af-plans-dev.json"}
# pointer bytes read 2026-12-07 15:04 CST (r2-v45 卡 live-before): beta / stable / af-plans/dev must still be these
FIXED_BEFORE_DIR = ROOT / "tools" / "pack-fitness-1207" / "live-before"
FIXED_BEFORE = ("beta", "stable", "af-plans/dev")
POINTER_KEYS = ("pack", "catalog", "catalog_sha256", "catalog_bytes", "published_at")
CATALOG_FILES = ("catalog/catalog.json", "report.json", "voice-receipts.json", "catalog.json")   # catalog.json last
LANGS = ("zh", "en")
SDKS = ("0.8.0", "1.0.1", "1.0.2", "1.0.3", "1.0.3-detail", "1.0.4", "1.0.5", "1776c55")

UA = {"User-Agent": "curl/8.5.0", "Cache-Control": "no-cache", "Accept-Encoding": "identity"}
BACKOFF = (2, 4, 8, 16, 32, 60)


def require(cond, msg):
    if not cond:
        raise ValueError(msg)


def rc(data: bytes):
    return {"bytes": len(data), "sha256": sha256(data).hexdigest()}


def frc(path):
    h, n = sha256(), 0
    with open(path, "rb") as f:
        for block in iter(lambda: f.read(1 << 20), b""):
            h.update(block)
            n += len(block)
    return {"bytes": n, "sha256": h.hexdigest()}


def load(path):
    return json.loads(Path(path).read_bytes())


def dump(value) -> bytes:
    return (json.dumps(value, ensure_ascii=False, indent=1) + "\n").encode("utf-8")


def write_identical(path: Path, data: bytes):
    path = Path(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    if path.exists():
        require(path.read_bytes() == data, f"拒绝覆盖已有且内容不同的文件：{path}")
        return
    tmp = path.with_name(path.name + ".tmp")
    with open(tmp, "wb") as f:
        f.write(data)
    os.replace(tmp, path)


def git_blob(commit, rel):
    return subprocess.check_output(["git", "show", f"{commit}:{rel}"], cwd=ROOT, stderr=subprocess.DEVNULL)


def git_ls(commit, rel_dir):
    out = subprocess.check_output(["git", "ls-tree", "--name-only", commit, rel_dir.rstrip("/") + "/"], cwd=ROOT)
    return sorted(Path(p).stem for p in out.decode().split())


def new_action_ids():
    new = set(git_ls(SOURCE_COMMIT, "catalog/ai-tags/actions"))
    old = set(git_ls(OLD_MAIN, "catalog/ai-tags/actions"))
    require(old <= new, "old main has actions that main dropped")
    return sorted(new - old)


def fixed_before(channel) -> bytes:
    return (FIXED_BEFORE_DIR / LIVE_FILE[channel]).read_bytes()


def live_before(vdir, channel) -> bytes:
    """Pointer bytes captured by `verify_voice.py snapshot` into <work>/live-before/ (dev = r2-v45 as published)."""
    return (Path(vdir) / "live-before" / LIVE_FILE[channel]).read_bytes()


def voice_key(aid, lang, clip):
    return f"voice/{aid}/{PACK}/{lang}/{clip}.m4a"


def origin():
    return os.environ.get("P46_ORIGIN")


def fetch(key, method="GET", tries=BACKOFF):
    """Anonymous public read (or P46_ORIGIN dir in tests). Returns (status, bytes|None, content_type|None, error|None)."""
    o = origin()
    if o:
        p = Path(o) / key
        if p.is_file():
            ct = "application/json" if key.endswith(".json") else ("audio/mp4" if key.endswith(".m4a") else
                                                                     "application/octet-stream")
            meta = p.with_name(p.name + ".ctype")
            if meta.is_file():
                ct = meta.read_text().strip()
            return 200, (p.read_bytes() if method == "GET" else b""), ct, None
        return 404, None, None, None
    url = PUBLIC + key
    err = None
    for wait in (0, *tries):
        if wait:
            time.sleep(wait)
        try:
            req = urllib.request.Request(url, method=method, headers=UA)
            with urllib.request.urlopen(req, timeout=60) as r:
                body = r.read() if method == "GET" else b""
                return r.status, body, r.headers.get_content_type(), None
        except urllib.error.HTTPError as e:
            if e.code == 404:
                return 404, None, None, None
            if e.code == 429 or e.code >= 500:
                err = f"HTTP {e.code}"
                continue
            return e.code, None, None, f"HTTP {e.code}"
        except Exception as e:  # noqa: BLE001
            err = f"{type(e).__name__}: {e}"
            continue
    return None, None, None, err
