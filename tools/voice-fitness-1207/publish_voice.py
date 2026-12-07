#!/usr/bin/env python3
"""Upload r2-v46 (voice only) to R2 append-only, then move dev (r2-v45 -> r2-v46) and beta (r2-v44 -> r2-v46).
stable is never touched.

R2 access goes through the same R2 client module r2-v41..r2-v45 used (--transport <path>; BUCKET == "posehub-media",
class R2 with request(method, key, data=None, headers=None) -> (status, body, headers)). Only GET and PUT, only for keys
in plan.json or the two moved channel pointers. Never DELETE.

  python publish_voice.py check    --package $P
  python publish_voice.py upload   --package $P --transport $TR [--gap 0.2] [--max-bytes-per-sec 4000000]
  python publish_voice.py readback --package $P                     anonymous public GET of every plan object
  python publish_voice.py prepare  --package $P --out $W            rollback/<ch>.json (= live-before) + channels/<ch>.json
  python publish_voice.py apply    <dev|beta> --out $W --transport $TR   GET ETag -> If-Match PUT once -> auth + public readback
  python publish_voice.py verdict  <dev|beta> --out $W --transport $TR --log <8 logs>   SDK online preflight; fail => rollback
  python publish_voice.py rollback <dev|beta> --out $W --transport $TR   (manual) write rollback/<ch>.json back, If-Match once
  python publish_voice.py local-preflight --package $P --log <8 logs>
  python publish_voice.py status   --out $W
  python publish_voice.py report   --out $W
Exit codes: 0 ok; 1 check failed (stop, nothing written by this step); 2 refused (order / usage / already done);
3 readback or preflight failed and the channel was rolled back automatically (stop); 4 apply: channel already holds
the new bytes (resume: continue with verdict); 5 rollback itself failed (stop, report at once).
$W/live-before/ comes from `verify_voice.py snapshot` (dev = r2-v45 as published, beta = r2-v44).
P46_ORIGIN=<dir> makes public reads come from a directory (tests only).
"""
from __future__ import annotations

import argparse
from datetime import datetime, timedelta, timezone
import importlib.util
import json
import os
from pathlib import Path
import re
import sys
import time

sys.path.insert(0, str(Path(__file__).resolve().parent))
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "app-pack"))
from catalog_pointer import validate_catalog_pointer  # noqa: E402
import common46 as C  # noqa: E402
from common46 import BACKOFF, PACK, PREV, PUBLIC, fetch, frc, load, rc, require  # noqa: E402
import verify_voice as VP  # noqa: E402

TAG = "P46_PREFLIGHT "
SDKS = C.SDKS


def emit(code, **kw):
    print(json.dumps({"ok": code in (0, 4), "exit": code, **kw}, ensure_ascii=False))
    sys.exit(code)


def now():
    return datetime.now(timezone(timedelta(hours=8))).isoformat(timespec="seconds")


def transport(path):
    sys.dont_write_bytecode = True
    spec = importlib.util.spec_from_file_location("posehub_known_r2_client", path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    require(getattr(mod, "BUCKET", None) == "posehub-media", "R2 客户端模块的 BUCKET 不是 posehub-media")
    require(hasattr(mod, "R2"), "R2 客户端模块没有 R2 类")
    return mod.R2()


def hdr(headers, name):
    if headers is None:
        return None
    get = getattr(headers, "get", None)
    if get:
        for k in (name, name.lower(), name.upper()):
            v = get(k)
            if v:
                return v
    return None


class Gate:
    """Only GET / PUT; only allowed keys; PUT of media/catalog must carry If-None-Match: *; pointers If-Match."""

    def __init__(self, client, allowed_put, allowed_get):
        self.c, self.put, self.get = client, allowed_put, allowed_get

    def request(self, method, key, data=None, headers=None):
        require(method in ("GET", "PUT"), f"不允许的方法 {method}")
        require(key in self.get or key in self.put, f"不在本卡范围的对象 {key}")
        if method == "PUT":
            require(key in self.put, f"不允许写 {key}")
            mode = self.put[key]
            require(headers and headers.get("Content-Type") and ((mode == "append" and headers.get("If-None-Match") == "*")
                    or (mode == "pointer" and headers.get("If-Match"))), f"{key} 缺少条件写入头")
        r = self.c.request(method, key, data, headers)
        status, body = r[0], r[1]
        h = r[2] if len(r) > 2 else None
        return status, (body if isinstance(body, (bytes, bytearray)) else (body or b"")), h


def with_retry(fn, label, log):
    last = None
    for wait in (0, *BACKOFF):
        if wait:
            time.sleep(wait)
        try:
            st, body, h = fn()
        except ValueError:
            raise
        except Exception as e:  # noqa: BLE001
            last = f"{type(e).__name__}: {e}"
            log({"retry": label, "error": last})
            continue
        if st == 429 or (isinstance(st, int) and st >= 500):
            last = f"HTTP {st}"
            log({"retry": label, "error": last})
            continue
        return st, body, h
    raise RuntimeError(f"{label}：重试 {len(BACKOFF)} 次仍失败（{last}）")


# ------------------------------------------------------------------------------------------ upload
def check_plan(pack):
    rows, report, catalog, probs = VP.plan_rows(pack)
    require(not probs, f"plan 核对不过：{probs[:5]}")
    for r in rows:
        k = r["objectKey"]
        require((k.startswith(C.MEDIA_PREFIX + "voice/") and f"/{PACK}/" in k and k.endswith(".m4a")) or k.startswith(C.CATALOG_KEY_PREFIX),
                f"对象键越界 {k}")
        require(frc(pack / r["path"]) == {"bytes": r["bytes"], "sha256": r["sha256"]}, f"本地文件与 plan 不同 {r['path']}")
    return rows, report


def cmd_upload(pack, tr, gap, bps):
    rows, report = check_plan(pack)
    client = Gate(transport(tr), {r["objectKey"]: "append" for r in rows}, set())
    logp = pack / "upload.log"
    done = {}
    if logp.exists():
        for line in logp.read_text(encoding="utf-8").splitlines():
            it = json.loads(line)
            if it.get("operation") in ("uploaded", "exists-identical"):
                done[it["key"]] = it

    def log(item):
        with open(logp, "a", encoding="utf-8", newline="\n") as f:
            f.write(json.dumps({"at": now(), **item}, ensure_ascii=False) + "\n")

    uploaded = skipped = resumed = 0
    for i, r in enumerate(rows, 1):
        key = r["objectKey"]
        want = {"bytes": r["bytes"], "sha256": r["sha256"]}
        if key in done and all(done[key][k] == want[k] for k in want):
            resumed += 1
            continue
        data = (pack / r["path"]).read_bytes()
        require(rc(data) == want, f"上传前本地文件变了 {r['path']}")
        st, body, _ = with_retry(lambda: client.request("GET", key), f"GET {key}", log)
        if st == 200:
            require(rc(body) == want, f"R2 上已有 {key} 且内容不同：停下，不覆盖")
            log({"key": key, "operation": "exists-identical", **want})
            skipped += 1
            continue
        require(st == 404, f"GET {key} 返回 {st}")
        t0 = time.time()
        headers = {"Content-Type": r["contentType"], "If-None-Match": "*"}
        for attempt in range(len(BACKOFF) + 1):
            try:
                pst, pbody, _ = client.request("PUT", key, data, headers)
            except ValueError:
                raise
            except Exception as e:  # noqa: BLE001
                pst, pbody = None, str(e).encode()
            if pst in (200, 201):
                break
            # failed / unknown: look before retrying (If-None-Match makes a retry safe)
            gst, gbody, _ = with_retry(lambda: client.request("GET", key), f"GET {key}", log)
            if gst == 200:
                require(rc(gbody) == want, f"{key} PUT 失败后发现内容不同：停下")
                break
            require(pst in (None, 429) or (isinstance(pst, int) and pst >= 500), f"PUT {key} 返回 {pst} {pbody[:200]!r}")
            log({"retry": f"PUT {key}", "status": pst})
            require(attempt < len(BACKOFF), f"PUT {key} 重试后仍失败")
            time.sleep(BACKOFF[attempt])
        st, body, _ = with_retry(lambda: client.request("GET", key), f"GET {key}", log)
        require(st == 200 and rc(body) == want, f"上传后回读 {key} 不一致（{st}）")
        log({"key": key, "operation": "uploaded", **want})
        uploaded += 1
        if i % 50 == 0:
            print(json.dumps({"progress": i, "of": len(rows)}), flush=True)
        spent = time.time() - t0
        time.sleep(max(gap, len(data) / bps - spent if bps else 0))
    # receipts: one per plan object, from the log
    final = {}
    for line in logp.read_text(encoding="utf-8").splitlines():
        it = json.loads(line)
        if it.get("operation") in ("uploaded", "exists-identical"):
            final.setdefault(it["key"], it)
            if it["operation"] == "uploaded":
                final[it["key"]] = it
    require(set(final) == {r["objectKey"] for r in rows}, "上传回执不全")
    receipts = [final[r["objectKey"]] for r in rows]
    (pack / "upload-receipts.json").write_text(json.dumps(receipts, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    emit(0, total=len(rows), uploadedNow=uploaded, existedIdentical=skipped, resumedFromLog=resumed,
         uploadedTotal=sum(1 for x in receipts if x["operation"] == "uploaded"),
         bytes=sum(r["bytes"] for r in rows), voiceObjects=len(rows) - len(C.CATALOG_FILES))


def cmd_readback(pack):
    rows, report = check_plan(pack)
    bad, checked = [], []
    for r in rows:
        st, body, ct, err = fetch(r["objectKey"])
        if st != 200 or rc(body) != {"bytes": r["bytes"], "sha256": r["sha256"]} or ct != r["contentType"]:
            bad.append(f"{r['objectKey']} {st or err} {ct}")
        else:
            checked.append({k: r[k] for k in ("objectKey", "bytes", "sha256")})
    if bad:
        emit(1, checked=len(checked), failed=len(bad), problems=bad[:20])
    (pack / "verify-public.json").write_text(json.dumps(checked, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    emit(0, publicObjects=len(checked), publicBytes=sum(x["bytes"] for x in checked),
         voiceObjects=len(checked) - len(C.CATALOG_FILES))


# ------------------------------------------------------------------------------------------ pointers
class State:
    def __init__(self, d):
        self.d = Path(d)
        self.p = self.d / "state.json"
        self.s = load(self.p) if self.p.exists() else None

    def need(self):
        if self.s is None:
            emit(2, error=f"{self.p} 不存在：先 prepare")
        return self

    def new(self, ch):
        return (self.d / "channels" / f"{ch}.json").read_bytes()

    def rollback(self, ch):
        return (self.d / "rollback" / f"{ch}.json").read_bytes()

    def phase(self, ch):
        return self.s["channels"][ch]["phase"]

    def set(self, ch, **kw):
        self.s["channels"][ch].update(kw, updatedAt=now())
        tmp = self.p.with_suffix(".tmp")
        tmp.write_text(json.dumps(self.s, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
        os.replace(tmp, self.p)

    def next(self):
        for ch in C.MOVE:
            ph = self.phase(ch)
            if ph == "rolled-back":
                return f"停：{ch} 已回滚"
            if ph == "rollback-failed":
                return f"停：{ch} 回滚失败"
            if ph == "pending":
                return f"apply {ch}"
            if ph == "applied":
                return f"preflight {ch}"
        return "report"


def public_is(key, want, tries=6, wait=10):
    for i in range(tries):
        st, body, _, _ = fetch(key)
        if st == 200 and body == want:
            return True
        if i < tries - 1:
            time.sleep(wait)
    return False


def others_untouched(vdir):
    probs = []
    for ch in C.UNTOUCHED:
        st, body, _, err = fetch(C.CHANNEL_KEY.format(ch))
        if st != 200 or body != C.live_before(vdir, ch) or body != C.fixed_before(ch):
            probs.append(f"{ch} 不是切换前原字节（{st or err}）")
    for ch in C.MUST_404:
        st, _, _, err = fetch(C.CHANNEL_KEY.format(ch))
        if st != 404:
            probs.append(f"{ch} 应 404，实际 {st or err}")
    return probs


def cmd_prepare(pack, vdir):
    st = State(vdir)
    if st.s is not None:
        emit(2, error="state.json 已存在（已 prepare 过）：按 status 续跑，不要删", next=st.next())
    rows, report = check_plan(pack)
    keys = {r["objectKey"] for r in rows}
    for name in ("upload-receipts.json", "verify-public.json"):
        f = pack / name
        require(f.is_file(), f"缺 {name}：先做上传与公网回读")
        got = {x.get("key") or x.get("objectKey") for x in load(f)}
        require(got == keys, f"{name} 没覆盖全部 {len(keys)} 个对象")
    probs = others_untouched(vdir)
    for ch in C.MOVE:
        s, body, _, err = fetch(C.CHANNEL_KEY.format(ch))
        if s != 200 or body != C.live_before(vdir, ch):
            probs.append(f"{ch} 线上不是切换前原字节（{s or err}）：停下")
    if probs:
        emit(1, problems=probs)
    stamp = now()
    cat = report["catalog"]
    out = {}
    for ch in C.MOVE:
        before = C.live_before(vdir, ch)
        p = json.loads(before)
        require(p["pack"] == C.EXPECT_BEFORE[ch], f"{ch} 切换前不是 {C.EXPECT_BEFORE[ch]}")
        if ch in C.FIXED_BEFORE:
            require(before == C.fixed_before(ch), f"{ch} 切换前不是 r2-v44 时期原字节")
        p.update(pack=PACK, catalog=f"{PUBLIC}pack/{PACK}/catalog.json", catalog_sha256=cat["sha256"],
                 catalog_bytes=cat["bytes"], published_at=stamp)
        validate_catalog_pointer(p)
        a = json.loads(before)
        require(list(a) == list(p) and all(a[k] == p[k] for k in a if k not in C.POINTER_KEYS), "只许改 5 个键")
        new = (json.dumps(p, ensure_ascii=False, indent=1) + "\n").encode()
        for sub, data in (("rollback", before), ("channels", new)):
            f = Path(vdir) / sub / f"{ch}.json"
            f.parent.mkdir(parents=True, exist_ok=True)
            f.write_bytes(data)
        out[ch] = {"before": rc(before), "after": rc(new), "phase": "pending"}
    (Path(vdir) / "preflight").mkdir(parents=True, exist_ok=True)
    state = {"pack": PACK, "catalog": cat, "publishedAt": stamp, "package": str(pack), "channels": out,
             "untouched": {ch: rc(C.live_before(vdir, ch)) for ch in C.UNTOUCHED}}
    (Path(vdir) / "state.json").write_text(json.dumps(state, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    emit(0, next="apply dev", channels=out, untouched=state["untouched"], rollbackFiles=[str(Path(vdir) / "rollback" / f"{c}.json") for c in C.MOVE])


def write_pointer(client, ch, data, expect_current):
    key = C.CHANNEL_KEY.format(ch)
    s, cur, h = client.request("GET", key)
    require(s == 200, f"GET {key} 返回 {s}")
    etag = hdr(h, "ETag")
    require(bool(etag), f"GET {key} 没有 ETag：不写")
    if cur == data:
        return "already", etag, None
    require(cur == expect_current, f"{key} 当前内容既不是切换前也不是新内容：不写")
    ps, pbody, _ = client.request("PUT", key, data, {"Content-Type": "application/json", "If-Match": etag})
    require(ps in (200, 201), f"PUT {key} 返回 {ps} {pbody[:300]!r}（不重试）")
    return "written", etag, ps


def readback_ok(client, ch, data):
    key = C.CHANNEL_KEY.format(ch)
    s, cur, _ = client.request("GET", key)
    return s == 200 and cur == data and public_is(key, data)


def do_rollback(st, ch, client, reason):
    try:
        res, etag, ps = write_pointer(client, ch, st.rollback(ch), st.new(ch))
        ok = readback_ok(client, ch, st.rollback(ch))
    except (ValueError, RuntimeError, OSError) as e:
        st.set(ch, phase="rollback-failed", reason=reason, error=str(e))
        emit(5, channel=ch, error=f"回滚失败：{e}", reason=reason)
    if not ok:
        st.set(ch, phase="rollback-failed", reason=reason, error="回滚后回读不是原字节")
        emit(5, channel=ch, error="回滚后回读不是切换前原字节", reason=reason)
    st.set(ch, phase="rolled-back", reason=reason)
    emit(3, channel=ch, rolledBack=True, reason=reason, restored=rc(st.rollback(ch)), next=st.next())


def pointer_client(tr, ch):
    key = C.CHANNEL_KEY.format(ch)
    return Gate(transport(tr), {key: "pointer"}, {key})


def cmd_apply(ch, vdir, tr):
    st = State(vdir).need()
    if st.next() != f"apply {ch}":
        emit(2, error=f"顺序不对：现在应 {st.next()}")
    probs = others_untouched(vdir)
    if ch == "beta":
        s, body, _, _ = fetch(C.CHANNEL_KEY.format("dev"))
        if body != st.new("dev"):
            probs.append("dev 不是已切好的新指针")
    if probs:
        emit(1, problems=probs)
    client = pointer_client(tr, ch)
    try:
        res, etag, ps = write_pointer(client, ch, st.new(ch), st.rollback(ch))
    except (ValueError, RuntimeError, OSError) as e:
        emit(1, channel=ch, error=str(e))
    if not readback_ok(client, ch, st.new(ch)):
        do_rollback(st, ch, client, "写入后认证 / 公网回读不是新指针")
    st.set(ch, phase="applied", etagBefore=etag, putStatus=ps, write=res)
    emit(4 if res == "already" else 0, channel=ch, write=res, etagBefore=etag, putStatus=ps,
         before=rc(st.rollback(ch)), after=rc(st.new(ch)), next=st.next())


def parse_log(path):
    raw = Path(path).read_bytes()
    text = raw.decode("utf-8-sig", errors="replace").replace("\x00", "")
    rows = [json.loads(line.split(TAG, 1)[1]) for line in text.splitlines() if TAG in line]
    return text, rows


def preflight_problems(logs, ch, cat, mode):
    probs, lines = [], []
    sdks = []
    for path in logs:
        text, rows = parse_log(path)
        name = Path(path).name
        if "All tests passed" not in text or not re.search(r"FLUTTER_EXIT 0\b", text):
            probs.append(f"{name}: 没有 All tests passed / FLUTTER_EXIT 0")
        if len(rows) != 1:
            probs.append(f"{name}: P45_PREFLIGHT 行数 {len(rows)}")
            continue
        r = rows[0]
        lines.append(r)
        sdks.append(r.get("sdk"))
        want = {"mode": mode, "outcome": "updated", "pack": PACK, "catalogSha256": cat["sha256"],
                "actions": C.TOTAL, "parsedActions": C.TOTAL, "baseParsedActions": C.TOTAL, "newVoiceActions": C.NEW_COUNT,
                "untouchedFieldDiff": 0, "nonVoiceFieldDiff": 0, "badVoiceFiles": 0, "pendingVoice": 0,
                "guideMissingClips": 0, "aiCatalogProblems": 0, "bundledNameRegression": 0, "problems": []}
        want["localPack"] = PREV   # the test installs the r2-v45 catalogue as the device's local pack in every mode
        if ch:
            want["channel"] = ch
        for k, v in want.items():
            if r.get(k) != v:
                probs.append(f"{name}: {k} = {r.get(k)!r}（应 {v!r}）")
        if r.get("newVoiceFilesOk") != r.get("newVoiceFiles") or not r.get("newVoiceFiles"):
            probs.append(f"{name}: 新录音 {r.get('newVoiceFilesOk')}/{r.get('newVoiceFiles')}")
        if r.get("voiceChecked") == "all" and r.get("newVoiceFiles") != C.CLIPS:
            probs.append(f"{name}: 全量核对的录音 {r.get('newVoiceFiles')} ≠ {C.CLIPS}")
    return probs, lines, sdks


def cmd_verdict(ch, vdir, logs, tr):
    st = State(vdir).need()
    if st.next() != f"preflight {ch}":
        emit(2, error=f"顺序不对：现在应 {st.next()}")
    probs, lines, sdks = preflight_problems(logs, ch, st.s["catalog"], "online")
    if len(logs) < len(SDKS):
        probs.append(f"只给了 {len(logs)} 个日志（应 {len(SDKS)} 个 SDK 版本）")
    if probs:
        if not tr:
            emit(1, error="预检不过，需要 --transport 才能自动回滚", problems=probs[:20])
        do_rollback(st, ch, pointer_client(tr, ch), "SDK 线上预检不过：" + "；".join(probs[:5]))
    st.set(ch, phase="done", sdks=sdks)
    emit(0, channel=ch, sdks=sdks, next=st.next())


def cmd_local_preflight(pack, logs):
    report = load(Path(pack) / "report.json")
    probs, lines, sdks = preflight_problems(logs, None, report["catalog"], "local")
    if len(logs) < len(SDKS):
        probs.append(f"只给了 {len(logs)} 个日志（应 {len(SDKS)} 个 SDK 版本）")
    if not any(r.get("bundledNames") for r in lines):
        probs.append("没有一份日志做了离线名字收录检查（应有 1776c55）")
    emit(1 if probs else 0, sdks=sdks, logs=len(logs),
         bundled=[{k: r.get(k) for k in ("sdkLabel", "bundledNames")} for r in lines if r.get("bundledNames")], problems=probs[:20])


def cmd_rollback(ch, vdir, tr):
    st = State(vdir).need()
    if st.phase(ch) not in ("applied", "done"):
        emit(2, error=f"{ch} 现在是 {st.phase(ch)}，不需要回滚")
    do_rollback(st, ch, pointer_client(tr, ch), "手动回滚")


def cmd_status(vdir):
    st = State(vdir)
    if st.s is None:
        emit(0, prepared=False, next="prepare")
    emit(0, prepared=True, next=st.next(), channels={c: st.phase(c) for c in C.MOVE})


def cmd_report(vdir):
    st = State(vdir).need()
    res, probs = {}, others_untouched(vdir)
    for ch in C.MOVE:
        s, body, _, _ = fetch(C.CHANNEL_KEY.format(ch))
        res[ch] = {"phase": st.phase(ch), "before": st.s["channels"][ch]["before"], "after": st.s["channels"][ch]["after"],
                   "live": rc(body) if body else None, "livePack": json.loads(body)["pack"] if body else None}
        if st.phase(ch) != "done" or body != st.new(ch):
            probs.append(f"{ch} 未完成或线上不是新指针")
    s, body, _, _ = fetch(C.CHANNEL_KEY.format("stable"))
    res["stable"] = {"live": rc(body) if body else None, "untouched": body == C.live_before(vdir, "stable"),
                     "pack": json.loads(body)["pack"] if body else None}
    emit(0 if not probs else 1, pack=PACK, catalog=st.s["catalog"], channels=res, problems=probs)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("command", choices=("check", "upload", "readback", "prepare", "apply", "verdict", "rollback", "status",
                                        "report", "local-preflight"))
    ap.add_argument("channel", nargs="?")
    ap.add_argument("--package")
    ap.add_argument("--out")
    ap.add_argument("--transport")
    ap.add_argument("--log", nargs="*", default=[])
    ap.add_argument("--gap", type=float, default=0.2)
    ap.add_argument("--max-bytes-per-sec", type=float, default=4_000_000)
    a = ap.parse_args()
    try:
        if a.command in ("apply", "verdict", "rollback"):
            if a.channel not in C.MOVE:
                emit(2, error=f"只允许 {C.MOVE}（stable 不在本卡）")
        if a.command == "check":
            rows, report = check_plan(Path(a.package).resolve(strict=True))
            emit(0, objects=len(rows), bytes=sum(r["bytes"] for r in rows), catalog=report["catalog"])
        if a.command == "upload":
            require(a.transport, "--transport")
            cmd_upload(Path(a.package).resolve(strict=True), a.transport, a.gap, a.max_bytes_per_sec)
        if a.command == "readback":
            cmd_readback(Path(a.package).resolve(strict=True))
        if a.command == "local-preflight":
            cmd_local_preflight(a.package, a.log)
        if a.command == "prepare":
            cmd_prepare(Path(a.package).resolve(strict=True), a.out)
        if a.command == "apply":
            require(a.transport, "--transport")
            cmd_apply(a.channel, a.out, a.transport)
        if a.command == "verdict":
            cmd_verdict(a.channel, a.out, a.log, a.transport)
        if a.command == "rollback":
            require(a.transport, "--transport")
            cmd_rollback(a.channel, a.out, a.transport)
        if a.command == "status":
            cmd_status(a.out)
        if a.command == "report":
            cmd_report(a.out)
    except (ValueError, RuntimeError, OSError) as e:
        emit(1, error=f"{type(e).__name__}: {e}")


if __name__ == "__main__":
    main()
