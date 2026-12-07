#!/usr/bin/env python3
"""Shared constants and helpers for the fitness-1207 pack (r2-v45 = r2-v44 + 248 new actions from main 96263447).

Used by build_pack.py / verify_pack.py / publish_pack.py / test_pack.py. Never touches the network by itself;
fetch() honours P45_ORIGIN=<local dir> (tests read "online" objects from a directory instead of media.uuugk.win).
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

PACK = "r2-v45"
PREV = "r2-v44"
SOURCE_COMMIT = "96263447b0246667080fce9082ba4aace132822f"   # main after merging release/fitness-1207 (+248, 394 -> 642)
OLD_MAIN = "9f22b132"                                          # main before the merge (library 394)
BASE = ROOT / "release" / f"app-pack-{PREV}"
BASE_SHA = "aebb8ff664054fe9e0247d76cdb070ab7dcfa9866be0f8be6b1bb843284a8317"
BASE_BYTES = 7233960
BASE_SEM_SHA = "54cbb5b6d96a69d0e22cfd87e61aa580a06e38515850961585d2fc51e57d4a94"
BASE_ACTIONS = 340
NEW_COUNT = 248
TOTAL = BASE_ACTIONS + NEW_COUNT

PUBLIC = "https://media.uuugk.win/"
MEDIA_PREFIX = "pack/r2-v1/"
MEDIA_BASE = PUBLIC + MEDIA_PREFIX
CATALOG_KEY_PREFIX = f"pack/{PACK}/"
CHANNEL_KEY = "pack/channels/{}.json"
ALL_CHANNELS = ("dev", "beta", "stable")
# Channels this release moves, in order (r2-v41..r2-v44 convention: dev first, then beta). stable is never written.
MOVE = ("dev", "beta")
UNTOUCHED = ("stable", "af-plans/dev")
MUST_404 = ("af-plans/beta", "af-plans/stable")
LIVE_BEFORE = HERE / "live-before"   # pointer bytes read 2026-12-07 15:04 CST (= r2-v44 *.after.json)
LIVE_BEFORE_FILE = {"dev": "dev.json", "beta": "beta.json", "stable": "stable.json", "af-plans/dev": "af-plans-dev.json"}
POINTER_KEYS = ("pack", "catalog", "catalog_sha256", "catalog_bytes", "published_at")

KINDS = {"video": "rgb-alpha.mp4", "cover": "cover.alpha.webp", "thumbnail": "thumbnail.alpha.webp"}
CTYPE = {"video": "video/mp4", "cover": "image/webp", "thumbnail": "image/webp", "catalog": "application/json"}
SPECS = {"video": (720, 1440), "cover": (640, 640), "thumbnail": (192, 192)}
CATALOG_FILES = ("catalog/catalog.json", "report.json", "media-receipts.json", "catalog.json")   # upload order: catalog.json last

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
    """JSON from disk. Tolerates a UTF-8 BOM and files written by Windows Python without encoding= (cp936 / GBK
    bytes in free-text fields such as a skin label); hashes are always taken from the raw bytes elsewhere."""
    raw = Path(path).read_bytes()
    if raw.startswith(b"\xef\xbb\xbf"):
        raw = raw[3:]
    try:
        text = raw.decode("utf-8")
    except UnicodeDecodeError:
        text = raw.decode("gb18030", errors="replace")
    return json.loads(text)


def dump(value) -> bytes:
    return (json.dumps(value, ensure_ascii=False, indent=1) + "\n").encode("utf-8")


def write_identical(path: Path, data: bytes):
    """Write once; a re-run must produce identical bytes (never overwrite different content)."""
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
    """The 248 actions added to the library by the release/fitness-1207 merge (ai-tags actions at main minus old main)."""
    new = set(git_ls(SOURCE_COMMIT, "catalog/ai-tags/actions"))
    old = set(git_ls(OLD_MAIN, "catalog/ai-tags/actions"))
    require(old <= new, "old main has actions that main dropped")
    return sorted(new - old)


def live_before(channel) -> bytes:
    return (LIVE_BEFORE / LIVE_BEFORE_FILE[channel]).read_bytes()


def origin():
    return os.environ.get("P45_ORIGIN")


def fetch(key, method="GET", tries=BACKOFF):
    """Anonymous public read (or P45_ORIGIN dir in tests). Returns (status, bytes|None, content_type|None, error|None).
    Retries 429 / 5xx / network errors with the backoff above; 404 is returned at once."""
    o = origin()
    if o:
        p = Path(o) / key
        if p.is_file():
            ct = "application/json" if key.endswith(".json") else ("video/mp4" if key.endswith(".mp4") else
                                                                     "image/webp" if key.endswith(".webp") else "application/octet-stream")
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
        except Exception as e:  # noqa: BLE001  network: reset / timeout / IncompleteRead
            err = f"{type(e).__name__}: {e}"
            continue
    return None, None, None, err
