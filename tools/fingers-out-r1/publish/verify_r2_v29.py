#!/usr/bin/env python3
"""r2-v29（手指朝外变体：r2-v28 + 2 个新 id）核对。照抄 tools/flare-warmup-r2/publish/verify_warmup_media.py（r2-v27，codex/flare-warmup-r2-publish
b6edf92f）的取数与退避规则，只换版本、基线、数字。只读：不上传、不改任何对象、不写任何指针（结果另存 <catalog 目录>/verify-<mode>.json；snapshot 只写本机文件）。

  # B 步，上传前只读快照：三个指针原文存进 <file>（JSON {dev,beta,stable} 原文字符串）。dev / beta 必须 = base-r2-v28/{dev,beta}-pointer.json 原字节
  # （都指向 r2-v26，2026-11-26 20:0x 读）；stable 必须 = base-r2-v28/stable-pointer.json 原字节（r2-v25），或者是「已切到 r2-v26」的指针
  # （除 published_at 外与 dev 指针逐键相同 —— 开哥真机测完后按 r1 指针卡切 stable 属正常）；pack/r2-v29 与 pack/r2-v30 还不存在、r2-v28 目录 = 本分支基线：
  python tools/fingers-out-r1/publish/verify_r2_v29.py snapshot <file>
  # 干跑：只做目录结构核对（不读成片、不联网），干跑目录用 catalog.draft.json：
  python tools/fingers-out-r1/publish/verify_r2_v29.py --dry-run <out>/catalog.draft.json
  # 上传前，本地文件（6 个成片 + 30 段语音）字节数与 SHA-256 对目录：
  python tools/fingers-out-r1/publish/verify_r2_v29.py local  <out>/catalog.json --media-root <导出目录> --voice-root <语音目录>
  # 上传前，确认要上传的对象键在线上都还不存在（只追加，不覆盖）：
  python tools/fingers-out-r1/publish/verify_r2_v29.py absent <out>/catalog.json --plan <out>/plan.json
  # 上传后，公网 CDN 回读（新对象 40 个全部 + 抽查 6 个未改动作 18 个旧成片 = 58）：
  python tools/fingers-out-r1/publish/verify_r2_v29.py online <out>/catalog.json --plan <out>/plan.json
  # 收尾，三个指针回读（只读）：与 snapshot 存下的原文逐字相同（本发布不切任何指针）：
  python tools/fingers-out-r1/publish/verify_r2_v29.py channels <out>/catalog.json --before <snapshot 存的文件>
串行、每个间隔 0.2 秒；HTTP 429/5xx、网络错误、以及读正文时的 IncompleteRead / 连接被重置 / 超时 / 字节数与 Content-Length 不符，
都按同一规则退避 2/4/8/16/32/60 秒重试。
local / absent / online / dry-run 都先做结构核对：pack = r2-v29、295 个动作、前 293 个与 r2-v28 基线逐字节相同、
新 2 个的成片 / 语音都是 r2-v29 新键、voiceCommon 不变。
最后一行打印 JSON：{"ok","mode","checked","failed","problemCount","problems":[前 30 条]}。全部通过退出码 0，否则 1。
"""
import argparse, hashlib, http.client, json, os, sys, time, urllib.error, urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import gitbytes  # noqa: E402  指针 / 基线夹具按 HEAD blob 原字节取（与检出行尾无关）

PACK, PREV, NEXT = "r2-v29", "r2-v28", "r2-v30"
N_OLD, N_NEW = 293, 2
STABLE_PACK, LIVE_PACK = "r2-v25", "r2-v26"   # 2026-11-26 20:0x：stable → r2-v25，dev / beta → r2-v26
PREV_SHA = "5e472856c7eef40fa9cb5b28dff8bac58df7648b2321a47285bff4551d888ef0"   # 线上 pack/r2-v28/catalog.json（6,144,089 B）
BASE_DIR = os.path.join(HERE, "base-r2-v28")
BASE = os.path.join(BASE_DIR, "catalog.json")
PTR_SWAP = ("published_at",)   # stable 已切到 r2-v26（= dev）时，除这些键外必须与 dev 指针相同
ORIGIN = "https://media.uuugk.win/"
BACKOFF = (2, 4, 8, 16, 32, 60)
SPOT_UNTOUCHED = 6


def sha_file(p):
    h = hashlib.sha256(); n = 0
    with open(p, "rb") as f:
        for b in iter(lambda: f.read(1 << 20), b""): h.update(b); n += len(b)
    return h.hexdigest(), n


def fetch(url, method="GET"):
    """(状态码, 正文, 错误)。429/5xx、网络错误、IncompleteRead / 连接被重置 / 超时 / 字节数不符 → 退避重试；其他 4xx（如 404）立即返回。"""
    last = None
    for wait in (0,) + BACKOFF:
        if wait: time.sleep(wait)
        try:
            req = urllib.request.Request(url, method=method, headers={"User-Agent": "posehub-verify-fingers-out-r2-v29", "Cache-Control": "no-cache"})
            with urllib.request.urlopen(req, timeout=120) as r:
                if method != "GET": return r.status, b"", None
                body = r.read()
                cl = r.headers.get("Content-Length")
                if cl is not None and cl.isdigit() and int(cl) != len(body):
                    raise http.client.IncompleteRead(body, int(cl) - len(body))
                return r.status, body, None
        except urllib.error.HTTPError as e:
            last = f"HTTP {e.code}"
            if e.code != 429 and e.code < 500: return e.code, None, last
        except (http.client.IncompleteRead, http.client.HTTPException, ConnectionError, TimeoutError, OSError) as e:
            last = f"{type(e).__name__}: {e}"[:300]
        except Exception as e:
            last = f"{type(e).__name__}: {e}"[:300]
    return None, None, last


def structure(c, problems):
    base = json.loads(gitbytes.blob(BASE).decode("utf-8"))
    if c.get("pack") != PACK: problems.append(f"catalog pack {c.get('pack')} ≠ {PACK}")
    if c.get("previousPack") != PREV: problems.append(f"previousPack {c.get('previousPack')} ≠ {PREV}")
    acts = c.get("actions") or []
    if len(acts) != N_OLD + N_NEW: problems.append(f"动作数 {len(acts)} ≠ {N_OLD + N_NEW}")
    if len(base["actions"]) != N_OLD: problems.append(f"基线动作数 {len(base['actions'])} ≠ {N_OLD}")
    for x, y in zip(acts, base["actions"]):
        if x.get("id") != y["id"]: problems.append(f"动作顺序变了 {x.get('id')} ≠ {y['id']}"); continue
        if x != y: problems.append(f"{y['id']}: 与 {PREV} 基线不同")
    if c.get("voiceCommon") != base["voiceCommon"]: problems.append(f"voiceCommon 与 {PREV} 不同")
    new = acts[N_OLD:]
    for a in new:
        for k, f in a["files"].items():
            if not f["path"].startswith(f"media/{a['id']}/{PACK}/"): problems.append(f"{a['id']}.{k} 不是 {PACK} 新键：{f['path']}")
        for f in (a.get("voice") or {}).get("files", []):
            if not f["path"].startswith(f"voice/{a['id']}/{PACK}/"): problems.append(f"{a['id']} 语音不是 {PACK} 新键：{f['path']}")
    return base, new


def stable_ok(raw, dev_raw):
    """stable 指针：= base-r2-v28/stable-pointer.json 原字节（r2-v25），或已切到 r2-v26（除 published_at 外与 dev 逐键相同）。返回 (ok, 状态)。"""
    want = gitbytes.blob(os.path.join(BASE_DIR, "stable-pointer.json")).decode("utf-8")
    if raw == want: return True, f"{STABLE_PACK} (unchanged since 2026-11-26)"
    try: s, d = json.loads(raw), json.loads(dev_raw)
    except Exception: return False, "unparsable"
    if s.get("pack") == LIVE_PACK and {k: v for k, v in s.items() if k not in PTR_SWAP} == {k: v for k, v in d.items() if k not in PTR_SWAP}:
        return True, f"{LIVE_PACK} (switched like dev)"
    return False, f"pack {s.get('pack')}"


def snapshot(a):
    problems, snap = [], {}
    for ch in ("dev", "beta", "stable"):
        st, b, err = fetch(ORIGIN + f"pack/channels/{ch}.json"); time.sleep(a.interval)
        if b is None: problems.append(f"读不到 {ch} 指针 {err}"); continue
        snap[ch] = b.decode("utf-8")
    for ch in ("dev", "beta"):
        want = gitbytes.blob(os.path.join(BASE_DIR, f"{ch}-pointer.json")).decode("utf-8")
        if snap.get(ch) != want: problems.append(f"线上 {ch} 指针与 base-r2-v28/{ch}-pointer.json 不同（2026-11-26 20:0x 核过之后有人动过 {ch}）")
    st_ok, st_state = stable_ok(snap.get("stable"), gitbytes.blob(os.path.join(BASE_DIR, "dev-pointer.json")).decode("utf-8")) if "stable" in snap else (False, None)
    if not st_ok: problems.append(f"线上 stable 指针既不是 base-r2-v28/stable-pointer.json（{STABLE_PACK}）也不是切到 {LIVE_PACK} 的 dev 同款指针（{st_state}）")
    st, _, err = fetch(ORIGIN + f"pack/{PACK}/catalog.json", "HEAD"); time.sleep(a.interval)
    if st != 404: problems.append(f"pack/{PACK}/catalog.json 不是 404（{st or err}），这个包名已被占用")
    st2, _, err2 = fetch(ORIGIN + f"pack/{NEXT}/catalog.json", "HEAD"); time.sleep(a.interval)
    if st2 != 404: problems.append(f"pack/{NEXT}/catalog.json 不是 404（{st2 or err2}），有人在 {PREV} 之后发过包")
    st3, b3, err3 = fetch(ORIGIN + f"pack/{PREV}/catalog.json")
    prev = {"status": st3, "bytes": len(b3) if b3 else None, "sha256": hashlib.sha256(b3).hexdigest() if b3 else None}
    if prev["sha256"] != PREV_SHA: problems.append(f"pack/{PREV}/catalog.json 与本分支基线不同（{st3 or err3} {prev['sha256']}）")
    if os.path.exists(a.catalog): problems.append(f"{a.catalog} 已存在，不覆盖（收尾核对要用第一次读到的原文）")
    elif len(snap) == 3:
        with open(a.catalog, "w", encoding="utf-8", newline="\n") as f: json.dump(snap, f, ensure_ascii=False, indent=1)
    out = {"ok": not problems, "mode": "snapshot", "file": a.catalog, "packs": {k: json.loads(v).get("pack") for k, v in snap.items()},
           "stable": st_state, "r2v29Status": st, "r2v30Status": st2, "r2v28Catalog": {"status": st3, "bytes": prev["bytes"], "sha256": (prev["sha256"] or "")[:12]},
           "problemCount": len(problems), "problems": problems}
    print(json.dumps(out, ensure_ascii=False)); sys.exit(0 if out["ok"] else 1)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("mode", nargs="?", choices=("local", "absent", "online", "channels", "snapshot")); ap.add_argument("catalog")
    ap.add_argument("--media-root"); ap.add_argument("--voice-root"); ap.add_argument("--plan"); ap.add_argument("--before")
    ap.add_argument("--interval", type=float, default=0.2); ap.add_argument("--dry-run", action="store_true")
    a = ap.parse_args()
    mode = "dry-run" if a.dry_run else a.mode
    if not mode: raise SystemExit("要写模式 snapshot|local|absent|online|channels，或 --dry-run")
    if mode == "local" and not (a.media_root and a.voice_root): raise SystemExit("local 需要 --media-root 和 --voice-root")
    if mode in ("absent", "online") and not a.plan: raise SystemExit(f"{mode} 需要 --plan")
    if mode == "channels" and not a.before: raise SystemExit("channels 需要 --before")
    if mode == "snapshot": return snapshot(a)
    problems, rows = [], []
    if mode == "channels":
        before = json.load(open(a.before, encoding="utf-8"))
        for ch in ("dev", "beta", "stable"):
            st, b, err = fetch(ORIGIN + f"pack/channels/{ch}.json"); time.sleep(a.interval)
            if b is None: problems.append(f"读不到 {ch} 指针 {err}"); rows.append({"channel": ch, "ok": False}); continue
            ok = b.decode("utf-8") == before.get(ch)
            if not ok: problems.append(f"{ch} 指针与上传前不同：{b.decode('utf-8', 'replace')[:200]}")
            rows.append({"channel": ch, "ok": ok, "pack": json.loads(b).get("pack") if ok else None})
        out = {"ok": not problems and len(rows) == 3, "mode": mode, "checked": len(rows), "failed": sum(not r["ok"] for r in rows),
               "packs": {r["channel"]: r.get("pack") for r in rows}, "problemCount": len(problems), "problems": problems[:30]}
        print(json.dumps(out, ensure_ascii=False)); sys.exit(0 if out["ok"] else 1)
    c = json.load(open(a.catalog, encoding="utf-8"))
    base, new = structure(c, problems)
    files = [(x["id"], f) for x in new for f in list(x["files"].values()) + (x.get("voice") or {}).get("files", [])]
    if mode == "dry-run":
        rows = [{"path": f["path"], "ok": True} for _, f in files]
    elif mode == "local":
        for x in new:
            if (x.get("voice") or {}).get("status") != "ready": problems.append(f"{x['id']}: 语音 {(x.get('voice') or {}).get('status')}")
        for i, f in files:
            fp = os.path.join(a.voice_root, "packages", i, f["sourcePath"].split(f"packages/{i}/", 1)[1]) if f["path"].startswith("voice/") \
                else os.path.join(a.media_root, f["path"])
            if not os.path.isfile(fp): problems.append(f"缺文件 {f['path']}"); rows.append({"path": f["path"], "ok": False}); continue
            h, n = sha_file(fp); ok = (n == f["bytes"] and h == f["sha256"])
            if not ok: problems.append(f"不一致 {f['path']}：{n}/{h[:12]} ≠ 目录 {f['bytes']}/{(f['sha256'] or '')[:12]}")
            rows.append({"path": f["path"], "ok": ok})
    else:
        plan = json.load(open(a.plan, encoding="utf-8"))
        if any(e["objectKey"].startswith("pack/channels/") for e in plan): problems.append("plan.json 含渠道指针（不允许）")
        want = {e["objectKey"]: e for e in plan}
        prefix = c["mediaDistribution"]["objectKeyPrefix"]
        for i, f in files:
            if prefix + f["path"] not in want: problems.append(f"plan.json 缺 {prefix + f['path']}")
        if len(plan) != len(files) + 4: problems.append(f"plan.json {len(plan)} 条 ≠ 新对象 {len(files)} + 目录 4")
        if mode == "absent":
            for e in plan:
                st, _, err = fetch(ORIGIN + e["objectKey"], "HEAD"); time.sleep(a.interval)
                ok = st == 404
                if not ok: problems.append(f"已存在或读不到 {e['objectKey']}（{st or err}）")
                rows.append({"objectKey": e["objectKey"], "ok": ok, "status": st})
        else:
            checks = [(e["objectKey"], e["bytes"], e["sha256"]) for e in plan]
            spot = base["actions"][:SPOT_UNTOUCHED]
            for y in spot:
                for f in y["files"].values(): checks.append((base["mediaDistribution"]["objectKeyPrefix"] + f["path"], f["bytes"], f["sha256"]))
            for key, nb, hs in checks:
                st, b, err = fetch(ORIGIN + key); time.sleep(a.interval)
                if b is None: problems.append(f"下载失败 {key} {err}"); rows.append({"objectKey": key, "ok": False, "err": err}); continue
                h, n = hashlib.sha256(b).hexdigest(), len(b); ok = (n == nb and h == hs)
                if not ok: problems.append(f"不一致 {key}：{n}/{h[:12]} ≠ {nb}/{hs[:12]}")
                rows.append({"objectKey": key, "ok": ok})
    out = {"ok": not problems and len(rows) > 0, "mode": mode, "checked": len(rows), "okCount": sum(r["ok"] for r in rows),
           "failed": sum(not r["ok"] for r in rows), "newObjects": len(files), "problemCount": len(problems), "problems": problems[:30]}
    json.dump({**out, "problems": problems, "rows": rows}, open(os.path.join(os.path.dirname(os.path.abspath(a.catalog)), f"verify-{mode}.json"), "w",
              encoding="utf-8"), ensure_ascii=False, indent=0)
    print(json.dumps(out, ensure_ascii=False))
    sys.exit(0 if out["ok"] else 1)


if __name__ == "__main__": main()
