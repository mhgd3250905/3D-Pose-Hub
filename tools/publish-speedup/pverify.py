#!/usr/bin/env python3
"""Concurrent public verification for Pose-Hub pack publishes (verify absent / online, upload readback).

Drop-in replacement for the serial loops in tools/<release>/verify_*.py (`cmd_absent`, `cmd_online`) and
publish_*.py (`cmd_readback`). Every object gets exactly the same anonymous GET the serial tools make
(same User-Agent / no-cache headers, 60 s socket timeout, 404 = absent, 429 / 5xx / network error = retry with the
same 2-4-8-16-32-60 s backoff, any other status = error), only N objects are in flight at once. Results are put back
in plan order, so the summary, the problem list and the per-object records are identical to a serial run.

  python tools/publish-speedup/pverify.py absent <pack dir> [--workers 16] [--records out.jsonl] [--compare-serial]
  python tools/publish-speedup/pverify.py online <pack dir> [--workers 16] [--records out.jsonl] [--compare-serial]

<pack dir>/plan.json rows need objectKey, bytes, sha256 (and contentType for `online`). The scope checks of the
release's own `plan_rows()` are NOT repeated here: run the release's `verify_*.py local` first, or import this module
from the release tool and pass its already-checked rows (see tools/RELEASE-SPEEDUP.md, "接入方式").

Read-only. Never writes anything online. Last line is JSON; exit 0 ok, 1 problem (same contract as verify_*.py).
  --public <base url>       default https://media.uuugk.win/
  --workers N               default 16 (env PUBLISH_VERIFY_WORKERS); 1 = the serial order, one at a time
  --compare-serial          also run the plain serial loop and fail unless every record is identical (audit / tests)
  PUBLISH_ORIGIN=<dir>      read "public" objects from a directory (tests only; same rule as P46_ORIGIN)
"""
from __future__ import annotations

import argparse
from concurrent.futures import ThreadPoolExecutor
from dataclasses import asdict, dataclass
from hashlib import sha256
import json
import os
from pathlib import Path
import random
import sys
import threading
import time
from typing import Callable, Iterable, Optional
import urllib.error
import urllib.request

PUBLIC = "https://media.uuugk.win/"
UA = {"User-Agent": "curl/8.5.0", "Cache-Control": "no-cache", "Accept-Encoding": "identity"}
BACKOFF = (2, 4, 8, 16, 32, 60)
DEFAULT_WORKERS = 16
SOCKET_TIMEOUT = 60


@dataclass(frozen=True)
class Record:
    """What one public GET saw. Equality of two runs = equality of these records, object by object."""
    key: str
    status: Optional[int]
    bytes: Optional[int]
    sha256: Optional[str]
    contentType: Optional[str]
    error: Optional[str]


class Pacer:
    """Shared back-off: a 429 from any worker makes every worker wait before its next request."""

    def __init__(self):
        self._until = 0.0
        self._lock = threading.Lock()
        self.retries = 0
        self.throttled = 0

    def wait(self):
        while True:
            with self._lock:
                left = self._until - time.monotonic()
            if left <= 0:
                return
            time.sleep(min(left, 1.0))

    def note_retry(self, throttled_for: float = 0.0):
        with self._lock:
            self.retries += 1
            if throttled_for:
                self.throttled += 1
                self._until = max(self._until, time.monotonic() + throttled_for)


def _ctype_for(key: str) -> str:
    if key.endswith(".json"):
        return "application/json"
    if key.endswith(".m4a"):
        return "audio/mp4"
    return "application/octet-stream"


def make_fetch(public: str = PUBLIC, origin: Optional[str] = None, backoff=BACKOFF, sleep=time.sleep,
               opener: Optional[Callable] = None, pacer: Optional[Pacer] = None):
    """fetch(key) -> (status, body|None, content_type|None, error|None), the same contract as common46.fetch.

    `opener(request, timeout)` defaults to urllib.request.urlopen (tests inject a fake). `origin` = a directory
    (tests): an existing file is a 200 (content type from the suffix or a `<file>.ctype` side file), else 404.
    """
    open_ = opener or urllib.request.urlopen

    def fetch(key: str):
        if origin:
            p = Path(origin) / key
            if p.is_file():
                meta = p.with_name(p.name + ".ctype")
                ct = meta.read_text().strip() if meta.is_file() else _ctype_for(key)
                return 200, p.read_bytes(), ct, None
            return 404, None, None, None
        url = public + key
        err = None
        for i, wait in enumerate((0, *backoff)):
            if wait:
                sleep(wait * (1 + random.random() * 0.1) if pacer else wait)
            if pacer:
                pacer.wait()
            try:
                req = urllib.request.Request(url, method="GET", headers=UA)
                with open_(req, timeout=SOCKET_TIMEOUT) as r:
                    body = r.read()
                    return r.status, body, r.headers.get_content_type(), None
            except urllib.error.HTTPError as e:
                if e.code == 404:
                    return 404, None, None, None
                if e.code == 429 or e.code >= 500:
                    err = f"HTTP {e.code}"
                    if pacer:
                        nxt = backoff[i] if i < len(backoff) else 0
                        pacer.note_retry(nxt if e.code == 429 else 0)
                    continue
                return e.code, None, None, f"HTTP {e.code}"
            except Exception as e:  # noqa: BLE001
                err = f"{type(e).__name__}: {e}"
                if pacer:
                    pacer.note_retry()
                continue
        return None, None, None, err

    return fetch


def record_of(key: str, res) -> Record:
    st, body, ct, err = res
    if body is None:
        return Record(key, st, None, None, ct, err)
    return Record(key, st, len(body), sha256(body).hexdigest(), ct, err)


def _transient(r: Record) -> bool:
    return r.status is None or r.status == 429 or (isinstance(r.status, int) and r.status >= 500)


def collect(keys: Iterable[str], fetch, workers: int = DEFAULT_WORKERS, final_retry: bool = True,
            progress: Optional[Callable[[int, int], None]] = None) -> list[Record]:
    """GET every key with `workers` in flight; return records in the order of `keys`.

    final_retry: an object whose every attempt failed on the network / 429 / 5xx is fetched once more (one at a
    time, full backoff again) after the pool drains, so one bad minute does not fail a 3492-object check.
    A definite answer (200, 404, 403 …) is never re-fetched: it is the same answer the serial loop would report.
    """
    keys = list(keys)
    out: list[Optional[Record]] = [None] * len(keys)
    done = 0
    lock = threading.Lock()

    def one(i):
        nonlocal done
        out[i] = record_of(keys[i], fetch(keys[i]))
        if progress:
            with lock:
                done += 1
                n = done
            progress(n, len(keys))

    if workers <= 1:
        for i in range(len(keys)):
            one(i)
    else:
        with ThreadPoolExecutor(max_workers=workers, thread_name_prefix="pverify") as ex:
            for f in [ex.submit(one, i) for i in range(len(keys))]:
                f.result()          # re-raise anything unexpected
    if final_retry:
        for i, r in enumerate(out):
            if _transient(r):
                out[i] = record_of(keys[i], fetch(keys[i]))
    return out  # type: ignore[return-value]


# ------------------------------------------------------------------------------------------- verdicts
# These mirror verify_voice.cmd_absent / cmd_online / publish_voice.cmd_readback line for line.
def want_of(row):
    return {"bytes": row["bytes"], "sha256": row["sha256"]}


def judge_absent(rows, records):
    absent = same = 0
    probs = []
    for row, r in zip(rows, records):
        if r.status == 404:
            absent += 1
        elif r.status == 200 and {"bytes": r.bytes, "sha256": r.sha256} == want_of(row):
            same += 1
        else:
            probs.append(f"{row['objectKey']} 已存在且不同 / 读不到：{r.status or r.error}")
    return {"checked": len(rows), "absent": absent, "alreadyIdentical": same}, probs


def judge_online(rows, records):
    good = 0
    probs = []
    for row, r in zip(rows, records):
        if r.status != 200 or {"bytes": r.bytes, "sha256": r.sha256} != want_of(row) or r.contentType != row["contentType"]:
            probs.append(f"{row['objectKey']} {r.status or r.error} {r.contentType}")
        else:
            good += 1
    return {"checked": len(rows), "passed": good, "failed": len(rows) - good}, probs


JUDGE = {"absent": judge_absent, "online": judge_online}


def run(mode: str, rows, fetch=None, workers: int = DEFAULT_WORKERS, final_retry: bool = True, progress=None,
        pacer: Optional[Pacer] = None):
    """Library entry for release tools: returns (summary, problems, records). `rows` = the release's checked plan.

    Pass the same `pacer` you gave make_fetch() to get its retry counts in the summary.
    """
    pacer = pacer or Pacer()
    fetch = fetch or make_fetch(origin=os.environ.get("PUBLISH_ORIGIN"), pacer=pacer)
    t0 = time.monotonic()
    records = collect([r["objectKey"] for r in rows], fetch, workers, final_retry, progress)
    summary, probs = JUDGE[mode](rows, records)
    summary.update(workers=workers, elapsedSec=round(time.monotonic() - t0, 1), retries=pacer.retries,
                   throttled=pacer.throttled)
    return summary, probs, records


def serial_reference(mode, rows, fetch):
    """The plain loop the serial tools run (one GET per object, in order, no final retry)."""
    records = [record_of(r["objectKey"], fetch(r["objectKey"])) for r in rows]
    return JUDGE[mode](rows, records) + (records,)


def compare(a: list[Record], b: list[Record]):
    """Object-by-object differences between two runs (key, status, bytes, sha256, content type, error)."""
    diffs = []
    for x, y in zip(a, b):
        if x != y:
            diffs.append({"key": x.key, "a": asdict(x), "b": asdict(y)})
    if len(a) != len(b):
        diffs.append({"length": [len(a), len(b)]})
    return diffs


# ------------------------------------------------------------------------------------------- CLI
def out(ok, **kw):
    print(json.dumps({"ok": ok, **kw}, ensure_ascii=False))
    sys.exit(0 if ok else 1)


def load_rows(pack: Path, mode: str):
    rows = json.loads((pack / "plan.json").read_bytes())
    need = ("objectKey", "bytes", "sha256") + (("contentType",) if mode == "online" else ())
    bad = [i for i, r in enumerate(rows) if any(k not in r for k in need)]
    if bad:
        raise ValueError(f"plan.json 第 {bad[:5]} 行缺字段 {need}")
    keys = [r["objectKey"] for r in rows]
    if len(keys) != len(set(keys)):
        raise ValueError("plan.json 有重复对象键")
    return rows


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("mode", choices=("absent", "online"))
    ap.add_argument("pack")
    ap.add_argument("--workers", type=int, default=int(os.environ.get("PUBLISH_VERIFY_WORKERS", DEFAULT_WORKERS)))
    ap.add_argument("--public", default=PUBLIC)
    ap.add_argument("--records")
    ap.add_argument("--no-final-retry", action="store_true")
    ap.add_argument("--compare-serial", action="store_true")
    ap.add_argument("--backoff", default=",".join(str(x) for x in BACKOFF),
                    help="retry waits in seconds (default 2,4,8,16,32,60 = the serial tools; tests use tiny values)")
    a = ap.parse_args(argv)
    try:
        if a.workers < 1 or a.workers > 64:
            raise ValueError("--workers 只能 1–64")
        pack = Path(a.pack).resolve(strict=True)
        rows = load_rows(pack, a.mode)
        backoff = tuple(float(x) for x in a.backoff.split(",") if x.strip())
        pacer = Pacer()
        fetch = make_fetch(public=a.public, origin=os.environ.get("PUBLISH_ORIGIN"), backoff=backoff, pacer=pacer)
        step = max(1, len(rows) // 20)

        def progress(n, total):
            if n % step == 0 or n == total:
                print(json.dumps({"progress": n, "of": total}), file=sys.stderr, flush=True)

        summary, probs, records = run(a.mode, rows, fetch, a.workers, not a.no_final_retry, progress, pacer)
        if a.records:
            with open(a.records, "w", encoding="utf-8", newline="\n") as f:
                for r in records:
                    f.write(json.dumps(asdict(r), ensure_ascii=False) + "\n")
        if a.compare_serial:
            t0 = time.monotonic()
            s_summary, s_probs, s_records = serial_reference(a.mode, rows, make_fetch(public=a.public, backoff=backoff,
                                                                                      origin=os.environ.get("PUBLISH_ORIGIN")))
            diffs = compare(records, s_records)
            summary.update(serialSec=round(time.monotonic() - t0, 1), identicalToSerial=not diffs and s_probs == probs
                           and {k: summary[k] for k in s_summary} == s_summary, serialDiffs=diffs[:10])
            if diffs or s_probs != probs:
                probs = probs + [f"并发结果与串行不一致：{len(diffs)} 个对象"]
        out(not probs, **summary, problems=probs[:30])
    except (ValueError, OSError, KeyError) as e:
        out(False, problems=[f"{type(e).__name__}: {e}"])


if __name__ == "__main__":
    main()
