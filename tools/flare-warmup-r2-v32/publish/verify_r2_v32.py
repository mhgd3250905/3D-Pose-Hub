#!/usr/bin/env python3
"""r2-v32（r2-v31 + t-wall-leg-arc-swing r5 圆弧新成片；plans 仍 flare-plans-r5）核对。照抄 tools/flare-warmup-r2-v31/publish/verify_r2_v31.py 的取数与退避规则，
只换版本、基线、数字；没有新语音、没有新 plans / 计划口播。
只读：不上传、不改任何对象、不写任何指针（结果另存 <catalog 目录>/verify-<mode>.json；snapshot 只写本机文件）。

  # A 步，上传前只读快照：三个指针原文存进 <file>。dev / beta / stable 必须 = live-before/<渠道>-pointer.json 原字节（2026-11-29 03:2x 读：
  # dev = r2-v31 + plans r5，beta / stable = r2-v30 + plans r4）；pack/r2-v32、pack/r2-v33 还不存在；r2-v31 目录 = 本分支基线；plans r5 与口播清单 r4 可读且 = 基线：
  python tools/flare-warmup-r2-v32/publish/verify_r2_v32.py snapshot <file>
  # 干跑（不读成片、不联网），干跑目录用 catalog.draft.json：
  python tools/flare-warmup-r2-v32/publish/verify_r2_v32.py --dry-run <out>/catalog.draft.json
  # 上传前，本地 3 个新成片字节数与 SHA-256 对目录：
  python tools/flare-warmup-r2-v32/publish/verify_r2_v32.py local  <out>/catalog.json --media-root <导出目录>
  # 上传前，确认 7 个要上传的对象键在线上都还不存在（只追加，不覆盖）：
  python tools/flare-warmup-r2-v32/publish/verify_r2_v32.py absent <out>/catalog.json --plan <out>/plan.json
  # 上传后，公网 CDN 回读：新对象 7 个 + 沿用的 t-wall-leg-arc-swing r2-v31 语音 14 段 + plans r5 与口播清单 r4 各 1 + 抽查 6 个未改动作 18 个旧成片 = 41（--spot 改抽查数）：
  python tools/flare-warmup-r2-v32/publish/verify_r2_v32.py online <out>/catalog.json --plan <out>/plan.json
  # 收尾，三个指针回读（只读）：与 snapshot 存下的原文逐字相同（发布卡不切任何指针）：
  python tools/flare-warmup-r2-v32/publish/verify_r2_v32.py channels <out>/catalog.json --before <snapshot 存的文件>
串行、每个间隔 0.2 秒；HTTP 429/5xx、网络错误、IncompleteRead / 连接被重置 / 超时 / 字节数与 Content-Length 不符，按 2/4/8/16/32/60 秒退避重试。
local / absent / online / dry-run 都先做结构核对：pack = r2-v32、300 个动作、除 t-wall-leg-arc-swing 外 299 个与 r2-v31 基线逐字节相同；
t-wall-leg-arc-swing 的成片都是 r2-v32 新键、语音 / voiceGuide / 文字与 r2-v31 逐字节相同、状态标志不变；voiceCommon、latestOverrides 不变。
最后一行打印 JSON：{"ok","mode","checked","failed","problemCount","problems":[前 30 条]}。全部通过退出码 0，否则 1。
测试与干跑：环境变量 W32_ORIGIN=<本地目录> 时从该目录读「线上」对象（不联网），见 test_publish.py。
"""
import argparse, hashlib, http.client, json, os, sys, time, urllib.error, urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import gitbytes  # noqa: E402

PACK, PREV, NEXT = "r2-v32", "r2-v31", "r2-v33"
N_ACTIONS = 300
FIX_ID = "t-wall-leg-arc-swing"
PREV_SHA = "b4335b961498db4d909d69dea7e3431c0e0dff4f3f32d1dce4b78d7400f26e62"   # 线上 pack/r2-v31/catalog.json（6,299,808 B）
PLANS_KEY = "pack/r2-v1/plans/flare-plans-r5/flare-plans.json"
PLANS_SHA, PLANS_BYTES = "319e497a0a2c7202a8a456e0a1c48cf8b2b22b51c5efaa69a7365e33c8714a0e", 40530
PV_KEY = "pack/r2-v1/plan-voice/flare-plan-voice-r4/manifest.json"
PV_SHA, PV_BYTES = "4d237b258566e01bb66f5fd86c35bc2191a0898e27c20fc8e42398326d68529e", 191599
BASE_DIR = os.path.join(HERE, "base-r2-v31")
BASE = os.path.join(BASE_DIR, "catalog.json")
LIVE_DIR = os.path.join(HERE, "live-before")
ORIGIN = "https://media.uuugk.win/"
BACKOFF = (2, 4, 8, 16, 32, 60)
SPOT_UNTOUCHED = 6
N_CATALOG_FILES = 4
N_MEDIA = 3
FIX_CHANGED = {"files", "source", "mediaRevision", "revision", "repairReason", "recipe", "rhythm", "trainingSemantics"}


def sha_file(p):
    h = hashlib.sha256(); n = 0
    with open(p, "rb") as f:
        for b in iter(lambda: f.read(1 << 20), b""): h.update(b); n += len(b)
    return h.hexdigest(), n


def fetch(url, method="GET"):
    """(状态码, 正文, 错误)。429/5xx、网络错误、IncompleteRead / 连接被重置 / 超时 / 字节数不符 → 退避重试；其他 4xx（如 404）立即返回。"""
    loc = os.environ.get("W32_ORIGIN")
    if loc:
        p = os.path.join(loc, url[len(ORIGIN):] if url.startswith(ORIGIN) else url)
        if not os.path.isfile(p): return 404, None, "HTTP 404"
        return 200, (open(p, "rb").read() if method == "GET" else b""), None
    last = None
    for wait in (0,) + BACKOFF:
        if wait: time.sleep(wait)
        try:
            req = urllib.request.Request(url, method=method, headers={"User-Agent": "curl/8.5.0", "Cache-Control": "no-cache"})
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
    if len(acts) != N_ACTIONS: problems.append(f"动作数 {len(acts)} ≠ {N_ACTIONS}")
    if len(base["actions"]) != N_ACTIONS: problems.append(f"基线动作数 {len(base['actions'])} ≠ {N_ACTIONS}")
    fix = None
    for x, y in zip(acts, base["actions"]):
        if x.get("id") != y["id"]: problems.append(f"动作顺序变了 {x.get('id')} ≠ {y['id']}"); continue
        if x["id"] != FIX_ID:
            if x != y: problems.append(f"{y['id']}: 与 {PREV} 基线不同")
            continue
        fix = (x, y)
    if fix is None: problems.append(f"缺 {FIX_ID}"); return base, None
    x, y = fix
    for k in set(x) | set(y):
        if k not in FIX_CHANGED and x.get(k) != y.get(k): problems.append(f"{FIX_ID}: {k} 与 {PREV} 不同（只允许换成片相关字段）")
    if set(x.get("files", {})) != {"video", "cover", "thumbnail"}: problems.append(f"{FIX_ID}.files 键 {sorted(x.get('files', {}))} ≠ video/cover/thumbnail")
    for k, f in x.get("files", {}).items():
        if not f["path"].startswith(f"media/{FIX_ID}/{PACK}/"): problems.append(f"{FIX_ID}.{k} 不是 {PACK} 新键：{f['path']}")
    if x.get("mediaRevision") != PACK or x.get("revision") != f"{FIX_ID}-{PACK}": problems.append(f"{FIX_ID}: mediaRevision / revision 没换成 {PACK}")
    if (x.get("source") or {}).get("renderCommit") != "5562c4bef229edc3a290010466c591525e47a782": problems.append(f"{FIX_ID}: renderCommit 不是 5562c4b")
    if (x.get("voice") or {}).get("status") != "ready" or len((x.get("voice") or {}).get("files") or []) != 14: problems.append(f"{FIX_ID}: 语音不是 ready 14 段")
    if c.get("voiceCommon") != base["voiceCommon"]: problems.append(f"voiceCommon 与 {PREV} 不同")
    if c.get("latestOverrides") != base["latestOverrides"]: problems.append(f"latestOverrides 与 {PREV} 不同")
    sc, sb = c.get("semanticCatalog") or {}, base["semanticCatalog"]
    if {k: v for k, v in sc.items() if k not in ("bytes", "sha256")} != {k: v for k, v in sb.items() if k not in ("bytes", "sha256")}:
        problems.append(f"semanticCatalog 引用除 bytes / sha256 外与 {PREV} 不同")
    if c.get("trainingSemantics") != base["trainingSemantics"]: problems.append(f"顶层 trainingSemantics 与 {PREV} 不同")
    return base, x


def snapshot(a):
    problems, snap = [], {}
    for ch in ("dev", "beta", "stable"):
        st, b, err = fetch(ORIGIN + f"pack/channels/{ch}.json"); time.sleep(a.interval)
        if b is None: problems.append(f"读不到 {ch} 指针 {err}"); continue
        snap[ch] = b.decode("utf-8")
        want = gitbytes.blob(os.path.join(LIVE_DIR, f"{ch}-pointer.json")).decode("utf-8")
        if snap[ch] != want: problems.append(f"线上 {ch} 指针与 live-before/{ch}-pointer.json 不同（2026-11-29 03:2x 核过之后有人动过 {ch}）")
    st, _, err = fetch(ORIGIN + f"pack/{PACK}/catalog.json", "HEAD"); time.sleep(a.interval)
    if st != 404: problems.append(f"pack/{PACK}/catalog.json 不是 404（{st or err}），这个包名已被占用")
    st2, _, err2 = fetch(ORIGIN + f"pack/{NEXT}/catalog.json", "HEAD"); time.sleep(a.interval)
    if st2 != 404: problems.append(f"pack/{NEXT}/catalog.json 不是 404（{st2 or err2}），有人在 {PREV} 之后发过包")
    st3, b3, err3 = fetch(ORIGIN + f"pack/{PREV}/catalog.json"); time.sleep(a.interval)
    prev = {"status": st3, "bytes": len(b3) if b3 else None, "sha256": hashlib.sha256(b3).hexdigest() if b3 else None}
    if prev["sha256"] != PREV_SHA: problems.append(f"pack/{PREV}/catalog.json 与本分支基线不同（{st3 or err3} {prev['sha256']}）")
    st4, b4, err4 = fetch(ORIGIN + PLANS_KEY); time.sleep(a.interval)
    if b4 is None or (len(b4), hashlib.sha256(b4).hexdigest()) != (PLANS_BYTES, PLANS_SHA): problems.append(f"{PLANS_KEY} 读不到或不是 flare-plans-r5 原字节（{st4 or err4}）")
    st5, b5, err5 = fetch(ORIGIN + PV_KEY)
    if b5 is None or (len(b5), hashlib.sha256(b5).hexdigest()) != (PV_BYTES, PV_SHA): problems.append(f"{PV_KEY} 读不到或不是 flare-plan-voice-r4 原字节（{st5 or err5}）")
    if a.check_only: pass
    elif os.path.exists(a.catalog): problems.append(f"{a.catalog} 已存在，不覆盖（收尾核对要用第一次读到的原文）")
    elif len(snap) == 3 and not problems:
        with open(a.catalog, "w", encoding="utf-8", newline="\n") as f: json.dump(snap, f, ensure_ascii=False, indent=1)
    out = {"ok": not problems, "mode": "snapshot", "checkOnly": bool(a.check_only), "file": None if a.check_only else a.catalog,
           "packs": {k: json.loads(v).get("pack") for k, v in snap.items()},
           "plans": {k: (json.loads(v).get("plans") or {}).get("version") for k, v in snap.items()},
           "pointerSha256": {k: hashlib.sha256(v.encode()).hexdigest()[:12] for k, v in snap.items()},
           "r2v32Status": st, "r2v33Status": st2,
           "r2v31Catalog": {"status": st3, "bytes": prev["bytes"], "sha256": (prev["sha256"] or "")[:12]},
           "plansR5": st4, "planVoiceR4": st5, "problemCount": len(problems), "problems": problems}
    print(json.dumps(out, ensure_ascii=False)); sys.exit(0 if out["ok"] else 1)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("mode", nargs="?", choices=("local", "absent", "online", "channels", "snapshot")); ap.add_argument("catalog")
    ap.add_argument("--media-root"); ap.add_argument("--plan"); ap.add_argument("--before")
    ap.add_argument("--interval", type=float, default=0.2); ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--spot", type=int, default=SPOT_UNTOUCHED, help="online 抽查未改动作个数（默认 6；自测用 0）")
    ap.add_argument("--check-only", action="store_true", help="snapshot 只读核对，不写文件（hark-sk 沙箱用）")
    ap.add_argument("--no-reused", action="store_true", help="online 不回读沿用的 r2-v31 语音与 plans r5 / 口播清单 r4（只给 test_publish.py 假线上用，正式卡不用）")
    a = ap.parse_args()
    mode = "dry-run" if a.dry_run else a.mode
    if not mode: raise SystemExit("要写模式 snapshot|local|absent|online|channels，或 --dry-run")
    if mode == "local" and not a.media_root: raise SystemExit("local 需要 --media-root")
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
    base, fix = structure(c, problems)
    files = list((fix or {}).get("files", {}).values())
    if mode == "dry-run":
        rows = [{"path": f["path"], "ok": True} for f in files]
    elif mode == "local":
        for f in files:
            fp = os.path.join(a.media_root, f["path"])
            if not os.path.isfile(fp): problems.append(f"缺文件 {f['path']}"); rows.append({"path": f["path"], "ok": False}); continue
            h, n = sha_file(fp); ok = (n == f["bytes"] and h == f["sha256"])
            if not ok: problems.append(f"不一致 {f['path']}：{n}/{h[:12]} ≠ 目录 {f['bytes']}/{(f['sha256'] or '')[:12]}")
            rows.append({"path": f["path"], "ok": ok})
        extra = []
        for dp, _, fs in os.walk(os.path.join(a.media_root, "media")):
            for fn in fs:
                r = os.path.relpath(os.path.join(dp, fn), a.media_root).replace(os.sep, "/")
                if r not in {f["path"] for f in files}: extra.append(r)
        if extra: problems.append(f"导出目录 media/ 下多出 {sorted(extra)[:5]}（本批只导出 {FIX_ID}）")
    else:
        plan = json.load(open(a.plan, encoding="utf-8"))
        prefix = c["mediaDistribution"]["objectKeyPrefix"]
        if any(e["objectKey"].startswith("pack/channels/") for e in plan): problems.append("plan.json 含渠道指针（不允许）")
        for e in plan:
            if not (e["objectKey"].startswith(f"{prefix}media/{FIX_ID}/{PACK}/") or e["objectKey"].startswith(f"pack/{PACK}/")):
                problems.append(f"plan.json 含不该上传的键 {e['objectKey']}")
        want = {e["objectKey"]: e for e in plan}
        for f in files:
            e = want.get(prefix + f["path"])
            if e is None: problems.append(f"plan.json 缺 {prefix + f['path']}")
            elif (e["bytes"], e["sha256"]) != (f["bytes"], f["sha256"]): problems.append(f"plan.json 与目录不符 {f['path']}")
        if len(plan) != N_MEDIA + N_CATALOG_FILES: problems.append(f"plan.json {len(plan)} 条 ≠ 成片 {N_MEDIA} + 目录 {N_CATALOG_FILES}")
        if mode == "absent":
            for e in plan:
                st, _, err = fetch(ORIGIN + e["objectKey"], "HEAD"); time.sleep(a.interval)
                ok = st == 404
                if not ok: problems.append(f"已存在或读不到 {e['objectKey']}（{st or err}）")
                rows.append({"objectKey": e["objectKey"], "ok": ok, "status": st})
        else:
            checks = [(e["objectKey"], e["bytes"], e["sha256"]) for e in plan]
            if not a.no_reused:
                checks += [(prefix + f["path"], f["bytes"], f["sha256"]) for f in ((fix or {}).get("voice") or {}).get("files", [])]   # 沿用的 r2-v31 语音
                checks += [(PLANS_KEY, PLANS_BYTES, PLANS_SHA), (PV_KEY, PV_BYTES, PV_SHA)]
            for y in [x for x in base["actions"] if x["id"] != FIX_ID][:a.spot]:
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
