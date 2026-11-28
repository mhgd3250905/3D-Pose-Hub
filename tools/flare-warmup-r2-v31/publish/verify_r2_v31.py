#!/usr/bin/env python3
"""r2-v31（r2-v30 + 4 个热身 r4 动作）与 flare-plans-r5 核对。照抄 tools/airflare-r2-v30/publish/verify_r2_v30.py 的取数与退避规则，只换版本、基线、数字，加 plans。
只读：不上传、不改任何对象、不写任何指针（结果另存 <catalog 目录>/verify-<mode>.json；snapshot 只写本机文件）。

  # A 步，上传前只读快照：三个指针原文存进 <file>。dev / beta / stable 必须 = live-before/<渠道>-pointer.json 原字节（2026-11-28 22:5x 读，三个都 r2-v30 + plans r4）；
  # pack/r2-v31、pack/r2-v32、plans/flare-plans-r5 还不存在；r2-v30 目录 = 本分支基线：
  python tools/flare-warmup-r2-v31/publish/verify_r2_v31.py snapshot <file>
  # 干跑（不读成片、不联网），干跑目录用 catalog.draft.json：
  python tools/flare-warmup-r2-v31/publish/verify_r2_v31.py --dry-run <out>/catalog.draft.json
  # 上传前，本地文件（12 个成片 + 56 段语音 + 4 段计划口播 + 口播 manifest + 1 个 plans = 74）字节数与 SHA-256 对目录 / report：
  python tools/flare-warmup-r2-v31/publish/verify_r2_v31.py local  <out>/catalog.json --media-root <导出目录> --voice-root <语音目录> --plan-voice <计划口播目录>
  # 上传前，确认要上传的对象键在线上都还不存在（只追加，不覆盖）：
  python tools/flare-warmup-r2-v31/publish/verify_r2_v31.py absent <out>/catalog.json --plan <out>/plan.json
  # 上传后，公网 CDN 回读（新对象 78 个全部 + 抽查 6 个未改动作 18 个旧成片 = 96；--spot 改抽查数）：
  python tools/flare-warmup-r2-v31/publish/verify_r2_v31.py online <out>/catalog.json --plan <out>/plan.json
  # 收尾，三个指针回读（只读）：与 snapshot 存下的原文逐字相同（发布卡不切任何指针）：
  python tools/flare-warmup-r2-v31/publish/verify_r2_v31.py channels <out>/catalog.json --before <snapshot 存的文件>
串行、每个间隔 0.2 秒；HTTP 429/5xx、网络错误、IncompleteRead / 连接被重置 / 超时 / 字节数与 Content-Length 不符，按 2/4/8/16/32/60 秒退避重试。
local / absent / online / dry-run 都先做结构核对：pack = r2-v31、300 个动作、前 296 个与 r2-v30 基线逐字节相同、新 4 个训练说明完整、成片都是 r2-v31 新键、
新 4 个都有 voiceGuide 与 ready 的 voice（每个 14 段，都是 voice/<id>/r2-v31/ 新键）、voiceCommon 不变；plans = flare-plans-r5（report.json 里的 SHA），
其 voice_manifest = flare-plan-voice-r4（report.json planVoice 的 SHA；manifest 与 4 段录音键都在 pack/r2-v1/plan-voice/flare-plan-voice-r4/）。
最后一行打印 JSON：{"ok","mode","checked","failed","problemCount","problems":[前 30 条]}。全部通过退出码 0，否则 1。
测试与干跑：环境变量 W31_ORIGIN=<本地目录> 时从该目录读「线上」对象（不联网），见 test_publish.py。
"""
import argparse, hashlib, http.client, json, os, sys, time, urllib.error, urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import gitbytes  # noqa: E402

PACK, PREV, NEXT = "r2-v31", "r2-v30", "r2-v32"
N_OLD = 296
NEW_IDS = ["t-wall-leg-arc-swing", "t-high-plank-back-kick", "glute-max-A-straight-line", "t-prone-straight-leg-raise"]
PREV_SHA = "40eab90900e730a32e8a2d4f664b835b0763bb476dbd4ae331d3b43b62729db8"   # 线上 pack/r2-v30/catalog.json（6,202,228 B）
PLANS_VERSION = "flare-plans-r5"
PLANS_KEY = f"pack/r2-v1/plans/{PLANS_VERSION}/flare-plans.json"
PLANS_REL = f"plans/{PLANS_VERSION}/flare-plans.json"
BASE_DIR = os.path.join(HERE, "base-r2-v30")
BASE = os.path.join(BASE_DIR, "catalog.json")
LIVE_DIR = os.path.join(HERE, "live-before")
ORIGIN = "https://media.uuugk.win/"
BACKOFF = (2, 4, 8, 16, 32, 60)
SPOT_UNTOUCHED = 6
N_CATALOG_FILES = 4
N_VOICE_PER_ACTION = 14            # 中英各 5 句基础（name / primaryCue / 三句相位）+ 2 句 voiceGuide 自写句
PV_PREFIX = "pack/r2-v1/plan-voice/flare-plan-voice-r4/"
N_PLAN_VOICE = 5                   # 4 段计划口播 + manifest.json


def sha_file(p):
    h = hashlib.sha256(); n = 0
    with open(p, "rb") as f:
        for b in iter(lambda: f.read(1 << 20), b""): h.update(b); n += len(b)
    return h.hexdigest(), n


def fetch(url, method="GET"):
    """(状态码, 正文, 错误)。429/5xx、网络错误、IncompleteRead / 连接被重置 / 超时 / 字节数不符 → 退避重试；其他 4xx（如 404）立即返回。"""
    loc = os.environ.get("W31_ORIGIN")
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


def structure(c, problems, draft=False):
    base = json.loads(gitbytes.blob(BASE).decode("utf-8"))
    if c.get("pack") != PACK: problems.append(f"catalog pack {c.get('pack')} ≠ {PACK}")
    if c.get("previousPack") != PREV: problems.append(f"previousPack {c.get('previousPack')} ≠ {PREV}")
    acts = c.get("actions") or []
    if len(acts) != N_OLD + len(NEW_IDS): problems.append(f"动作数 {len(acts)} ≠ {N_OLD + len(NEW_IDS)}")
    if len(base["actions"]) != N_OLD: problems.append(f"基线动作数 {len(base['actions'])} ≠ {N_OLD}")
    for x, y in zip(acts, base["actions"]):
        if x.get("id") != y["id"]: problems.append(f"动作顺序变了 {x.get('id')} ≠ {y['id']}"); continue
        if x != y: problems.append(f"{y['id']}: 与 {PREV} 基线不同")
    if c.get("voiceCommon") != base["voiceCommon"]: problems.append(f"voiceCommon 与 {PREV} 不同")
    sc, sb = c.get("semanticCatalog") or {}, base["semanticCatalog"]
    if {k: v for k, v in sc.items() if k not in ("bytes", "sha256")} != {k: v for k, v in sb.items() if k not in ("bytes", "sha256")}:
        problems.append("semanticCatalog 引用除 bytes / sha256 外与 r2-v30 不同")
    new = acts[N_OLD:]
    if [x.get("id") for x in new] != NEW_IDS: problems.append(f"新动作 {[x.get('id') for x in new]} ≠ {NEW_IDS}")
    for a in new:
        if set(a.get("files", {})) != {"video", "cover", "thumbnail"}: problems.append(f"{a['id']}.files 键 {sorted(a.get('files', {}))} ≠ video/cover/thumbnail（SDK 0.8.0 要求恰好这三个）")
        for k, f in a.get("files", {}).items():
            if not f["path"].startswith(f"media/{a['id']}/{PACK}/"): problems.append(f"{a['id']}.{k} 不是 {PACK} 新键：{f['path']}")
        if a.get("trainingDefinitionComplete") is not True or a.get("availableForTraining") is not True or a.get("availableForApp") is not True:
            problems.append(f"{a['id']}: 应为训练说明完整 / 可训练 / App 可见")
        v = a.get("voice") or {}
        if not a.get("voiceGuide") or (a["voiceGuide"].get("status") != "ready"): problems.append(f"{a['id']}: 应有 ready 的 voiceGuide")
        if draft and v.get("status") == "pending-voice" and not v.get("files"): pass   # 草稿没有语音
        elif v.get("status") != "ready" or len(v.get("files") or []) != N_VOICE_PER_ACTION: problems.append(f"{a['id']}: 语音 {v.get('status')} {len(v.get('files') or [])} 段 ≠ ready {N_VOICE_PER_ACTION}")
        for f in v.get("files") or []:
            if not f["path"].startswith(f"voice/{a['id']}/{PACK}/"): problems.append(f"{a['id']} 语音不是 {PACK} 新键：{f['path']}")
    ts = c.get("trainingSemantics") or {}
    if ts.get("incompleteActionIds") != ["breaking-airflare"]: problems.append(f"incompleteActionIds {ts.get('incompleteActionIds')}")
    if ts.get("definitionCompleteIds", [])[-len(NEW_IDS):] != NEW_IDS: problems.append("definitionCompleteIds 末尾不是 4 个新动作")
    return base, new


def plans_entry(catalog_path):
    """report.json（与 catalog.json 同目录）里的 plans 摘要：(path, bytes, sha256)。"""
    rep = json.load(open(os.path.join(os.path.dirname(os.path.abspath(catalog_path)), "report.json"), encoding="utf-8"))
    p = rep.get("plans") or {}
    return {"path": PLANS_REL, "bytes": p.get("bytes"), "sha256": p.get("sha256"), "version": p.get("version"), "objectKey": p.get("objectKey")}


def new_files(new):
    return [(x["id"], f) for x in new for f in list(x["files"].values()) + (x.get("voice") or {}).get("files", [])]


def plan_voice_entries(catalog_path, problems):
    """report.json 的 planVoice.files（4 段录音 + manifest）；并核 plans 文件的 voice_manifest = 这份 manifest。"""
    d = os.path.dirname(os.path.abspath(catalog_path))
    rep = json.load(open(os.path.join(d, "report.json"), encoding="utf-8"))
    pv = rep.get("planVoice") or {}
    files = pv.get("files") or []
    if len(files) != N_PLAN_VOICE or any(not f["objectKey"].startswith(PV_PREFIX) for f in files): problems.append(f"report.json planVoice.files {len(files)} 条 / 键不对")
    try:
        pj = json.load(open(os.path.join(d, PLANS_REL), encoding="utf-8"))
        vm, man = pj.get("voice_manifest") or {}, pv.get("manifest") or {}
        if (vm.get("url"), vm.get("bytes"), vm.get("sha256")) != ("https://media.uuugk.win/" + PV_PREFIX + "manifest.json", man.get("bytes"), man.get("sha256")):
            problems.append(f"plans 的 voice_manifest {vm} 与 report planVoice.manifest 不符")
    except OSError as e: problems.append(f"读不到 plans 文件 {e}")
    return files


def snapshot(a):
    problems, snap = [], {}
    for ch in ("dev", "beta", "stable"):
        st, b, err = fetch(ORIGIN + f"pack/channels/{ch}.json"); time.sleep(a.interval)
        if b is None: problems.append(f"读不到 {ch} 指针 {err}"); continue
        snap[ch] = b.decode("utf-8")
        want = gitbytes.blob(os.path.join(LIVE_DIR, f"{ch}-pointer.json")).decode("utf-8")
        if snap[ch] != want: problems.append(f"线上 {ch} 指针与 live-before/{ch}-pointer.json 不同（2026-11-28 22:5x 核过之后有人动过 {ch}）")
    st, _, err = fetch(ORIGIN + f"pack/{PACK}/catalog.json", "HEAD"); time.sleep(a.interval)
    if st != 404: problems.append(f"pack/{PACK}/catalog.json 不是 404（{st or err}），这个包名已被占用")
    st2, _, err2 = fetch(ORIGIN + f"pack/{NEXT}/catalog.json", "HEAD"); time.sleep(a.interval)
    if st2 != 404: problems.append(f"pack/{NEXT}/catalog.json 不是 404（{st2 or err2}），有人在 {PREV} 之后发过包")
    st4, _, err4 = fetch(ORIGIN + PLANS_KEY, "HEAD"); time.sleep(a.interval)
    if st4 != 404: problems.append(f"{PLANS_KEY} 不是 404（{st4 or err4}），plans r5 已被占用")
    st3, b3, err3 = fetch(ORIGIN + f"pack/{PREV}/catalog.json")
    prev = {"status": st3, "bytes": len(b3) if b3 else None, "sha256": hashlib.sha256(b3).hexdigest() if b3 else None}
    if prev["sha256"] != PREV_SHA: problems.append(f"pack/{PREV}/catalog.json 与本分支基线不同（{st3 or err3} {prev['sha256']}）")
    if a.check_only: pass
    elif os.path.exists(a.catalog): problems.append(f"{a.catalog} 已存在，不覆盖（收尾核对要用第一次读到的原文）")
    elif len(snap) == 3 and not problems:
        with open(a.catalog, "w", encoding="utf-8", newline="\n") as f: json.dump(snap, f, ensure_ascii=False, indent=1)
    out = {"ok": not problems, "mode": "snapshot", "checkOnly": bool(a.check_only), "file": None if a.check_only else a.catalog,
           "packs": {k: json.loads(v).get("pack") for k, v in snap.items()},
           "plans": {k: (json.loads(v).get("plans") or {}).get("version") for k, v in snap.items()},
           "pointerSha256": {k: hashlib.sha256(v.encode()).hexdigest()[:12] for k, v in snap.items()},
           "r2v31Status": st, "r2v32Status": st2, "plansR5Status": st4,
           "r2v30Catalog": {"status": st3, "bytes": prev["bytes"], "sha256": (prev["sha256"] or "")[:12]},
           "problemCount": len(problems), "problems": problems}
    print(json.dumps(out, ensure_ascii=False)); sys.exit(0 if out["ok"] else 1)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("mode", nargs="?", choices=("local", "absent", "online", "channels", "snapshot")); ap.add_argument("catalog")
    ap.add_argument("--media-root"); ap.add_argument("--voice-root"); ap.add_argument("--plan-voice"); ap.add_argument("--plan"); ap.add_argument("--before")
    ap.add_argument("--interval", type=float, default=0.2); ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--spot", type=int, default=SPOT_UNTOUCHED, help="online 抽查未改动作个数（默认 6；自测用 0）")
    ap.add_argument("--check-only", action="store_true", help="snapshot 只读核对，不写文件（hark-sk 沙箱用）")
    a = ap.parse_args()
    mode = "dry-run" if a.dry_run else a.mode
    if not mode: raise SystemExit("要写模式 snapshot|local|absent|online|channels，或 --dry-run")
    if mode == "local" and not (a.media_root and a.voice_root and a.plan_voice): raise SystemExit("local 需要 --media-root --voice-root --plan-voice")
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
    base, new = structure(c, problems, draft=(mode == "dry-run"))
    files = new_files(new)
    pe = None if mode == "dry-run" else plans_entry(a.catalog)
    if pe is not None:
        if pe["version"] != PLANS_VERSION or not pe["sha256"]: problems.append(f"report.json plans {pe}")
        files = files + [(None, f) for f in plan_voice_entries(a.catalog, problems)] + [(None, pe)]
    if mode == "dry-run":
        rows = [{"path": f["path"], "ok": True} for _, f in files]
    elif mode == "local":
        for i, f in files:
            if f["path"].startswith("voice/"): fp = os.path.join(a.voice_root, "packages", i, f["sourcePath"].split(f"packages/{i}/", 1)[1])
            elif f["path"].startswith("plan-voice/"):
                rel = f["path"].split("/", 2)[2]
                fp = os.path.join(a.plan_voice, "manifest.json") if rel == "manifest.json" else os.path.join(a.plan_voice, "synth", "clips", rel)
            else: fp = os.path.join(a.media_root, f["path"])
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
            e = want.get(prefix + f["path"])
            if e is None: problems.append(f"plan.json 缺 {prefix + f['path']}")
            elif (e["bytes"], e["sha256"]) != (f["bytes"], f["sha256"]): problems.append(f"plan.json 与目录 / report 不符 {f['path']}")
        if PLANS_KEY not in want: problems.append(f"plan.json 缺 {PLANS_KEY}")
        if len(plan) != len(files) + N_CATALOG_FILES: problems.append(f"plan.json {len(plan)} 条 ≠ 新对象 {len(files)} + 目录 {N_CATALOG_FILES}")
        if mode == "absent":
            for e in plan:
                st, _, err = fetch(ORIGIN + e["objectKey"], "HEAD"); time.sleep(a.interval)
                ok = st == 404
                if not ok: problems.append(f"已存在或读不到 {e['objectKey']}（{st or err}）")
                rows.append({"objectKey": e["objectKey"], "ok": ok, "status": st})
        else:
            checks = [(e["objectKey"], e["bytes"], e["sha256"]) for e in plan]
            for y in base["actions"][:a.spot]:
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
