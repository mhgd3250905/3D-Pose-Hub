#!/usr/bin/env python3
"""r2-v35（r2-v34 + Air Flare 首页永续循环成片 + 循环轨道 motionTrack.loop；共享 plans 仍 flare-plans-r5；AF 计划包仍 af-plans-r1，不重传）核对。照抄
tools/airflare-r2-v34/publish/verify_r2_v34.py 的取数与退避规则，只换版本、基线、数字，以及「改了的那个动作」的核法（AF：成片 3 + 循环轨道 1）。
只读：不上传、不改任何对象、不写任何指针（结果另存 <catalog 目录>/verify-<mode>.json；snapshot 只写本机文件）。

  # A 步，上传前只读快照：四个指针原文存进 <file>。dev / beta / stable / af-plans/dev 必须 = live-before/<渠道>-pointer.json 原字节（2026-11-29 19:20 读：
  # dev = r2-v34 + plans r5，beta / stable = r2-v32 + plans r5，af-plans/dev = r2-v34 + af-plans-r1）；af-plans/beta、stable 必须 404；
  # pack/r2-v35、pack/r2-v36 还不存在；r2-v34 目录 = 本分支基线；plans r5、口播清单 r4、AF 计划包 af-plans-r1、r9f 轨道对象可读且 = 基线：
  python tools/airflare-r2-v34/publish/verify_r2_v34.py snapshot <file>
  python tools/airflare-r2-v34/publish/verify_r2_v34.py --dry-run <out>/catalog.draft.json
  # 上传前，本地 3 个新成片 + 1 个循环轨道 + AF 计划包（只给本地预检路由用）字节数与 SHA-256 对目录 / 仓库：
  python tools/airflare-r2-v34/publish/verify_r2_v34.py local  <out>/catalog.json --media-root <导出目录>
  # 上传前，确认 8 个要上传的对象键在线上都还不存在（只追加，不覆盖）：
  python tools/airflare-r2-v34/publish/verify_r2_v34.py absent <out>/catalog.json --plan <out>/plan.json
  # 上传后，公网 CDN 回读：新对象 8 + 沿用的 plans r5 / 口播清单 r4 / r9f 轨道 / af-plans-r1 各 1 + r2-v34 的 5 张阶段封面与首启图 6 + 抽查 6 个未改动作 18 个旧成片 = 36（--spot 改抽查数）：
  python tools/airflare-r2-v34/publish/verify_r2_v34.py online <out>/catalog.json --plan <out>/plan.json
  # 收尾，指针回读（只读）：四个与 snapshot 存下的原文逐字相同（发布卡不切任何指针）；af-plans/beta、stable 仍 404：
  python tools/airflare-r2-v34/publish/verify_r2_v34.py channels <out>/catalog.json --before <snapshot 存的文件>
串行、每个间隔 0.2 秒；HTTP 429/5xx、网络错误、IncompleteRead / 连接被重置 / 超时 / 字节数与 Content-Length 不符，按 2/4/8/16/32/60 秒退避重试。
最后一行打印 JSON：{"ok","mode","checked","failed","problemCount","problems":[前 30 条]}。全部通过退出码 0，否则 1。
测试与干跑：环境变量 AF35_ORIGIN=<本地目录> 时从该目录读「线上」对象（不联网），见 test_publish.py。
"""
import argparse, hashlib, http.client, json, os, sys, time, urllib.error, urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import gitbytes  # noqa: E402

PACK, PREV, NEXT = "r2-v35", "r2-v34", "r2-v36"
N_ACTIONS = 300
FIX_ID = "breaking-airflare"
TRACK_SHA, TRACK_BYTES, TRACK_FRAMES = "5cdead11b0a3d8614b885350292c6cef121994399c758a322e6bdebd785c1351", 686997, 661
TRACK_KEY = "pack/r2-v1/media/breaking-airflare/r2-v33/breaking-airflare.track.json"   # r2-v33 上传的 r9f 轨道对象（本批沿用，不重传）
LOOP_PATH = "media/breaking-airflare/r2-v35/breaking-airflare.loop-track.json"
LOOP_SHA, LOOP_BYTES, LOOP_FRAMES = "a92269893eee861232a5e2a2f36248b990e05318c1c620e6cd0f532f6b4735b1", 262571, 248
LOOP_REPO = "tools/airflare-loop/breaking-airflare-r9f-loop.json"
PREV_SHA = "2d3a2b2aabb3bf8b7258f276a6d17c25888a40dba52178ed91c917a3cd38608a"   # 线上 pack/r2-v34/catalog.json（6,307,246 B）
PLANS_KEY = "pack/r2-v1/plans/flare-plans-r5/flare-plans.json"
PLANS_SHA, PLANS_BYTES = "319e497a0a2c7202a8a456e0a1c48cf8b2b22b51c5efaa69a7365e33c8714a0e", 40530
PV_KEY = "pack/r2-v1/plan-voice/flare-plan-voice-r4/manifest.json"
PV_SHA, PV_BYTES = "4d237b258566e01bb66f5fd86c35bc2191a0898e27c20fc8e42398326d68529e", 191599
BASE_DIR = os.path.join(HERE, "base-r2-v34")
AFP_KEY = "pack/r2-v1/plans/af-plans-r1/af-plans.json"
AFP_FILE = os.path.join(HERE, "..", "..", "airflare-r2-v34", "publish", "af-plans-r1", "af-plans.json")   # af-plans-r1 原字节（r2-v34 发布的对象）
AFP_SHA, AFP_BYTES = "650c5621c9764f7848498d1da85298b17d870801b05398d4bdaee3081928e4ae", 111351
AF_PTR_KEY = "pack/channels/af-plans/dev.json"
AF_OTHER_KEYS = ("pack/channels/af-plans/beta.json", "pack/channels/af-plans/stable.json")   # 本批不建，必须保持 404
PTR_FILES = {"dev": "dev-pointer.json", "beta": "beta-pointer.json", "stable": "stable-pointer.json", "af-dev": "af-dev-pointer.json"}
PTR_KEYS = {"dev": "pack/channels/dev.json", "beta": "pack/channels/beta.json", "stable": "pack/channels/stable.json", "af-dev": AF_PTR_KEY}
BASE = os.path.join(BASE_DIR, "catalog.json")
LIVE_DIR = os.path.join(HERE, "live-before")
ORIGIN = "https://media.uuugk.win/"
BACKOFF = (2, 4, 8, 16, 32, 60)
SPOT_UNTOUCHED = 6
N_CATALOG_FILES = 4
N_MEDIA = 3
N_LOOP = 1
FIX_CHANGED = {"rhythm", "source", "revision", "trainingSemantics", "mediaRevision", "packRevision", "repairReason", "files", "motionTrack"}
COVER_KEYS = ["122", "178", "348", "368", "426"]


def sha_file(p):
    h = hashlib.sha256(); n = 0
    with open(p, "rb") as f:
        for b in iter(lambda: f.read(1 << 20), b""): h.update(b); n += len(b)
    return h.hexdigest(), n


def fetch(url, method="GET"):
    """(状态码, 正文, 错误)。429/5xx、网络错误、IncompleteRead / 连接被重置 / 超时 / 字节数不符 → 退避重试；其他 4xx（如 404）立即返回。"""
    loc = os.environ.get("AF35_ORIGIN")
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
        if k not in FIX_CHANGED and x.get(k) != y.get(k): problems.append(f"{FIX_ID}: {k} 与 {PREV} 不同（只允许成片 / 循环轨道相关字段）")
    if set(x.get("files", {})) != {"video", "cover", "thumbnail"}: problems.append(f"{FIX_ID}.files 键 {sorted(x.get('files', {}))} ≠ video/cover/thumbnail")
    for k, f in x.get("files", {}).items():
        if not f["path"].startswith(f"media/{FIX_ID}/{PACK}/"): problems.append(f"{FIX_ID}.{k} 不是 {PACK} 新键：{f['path']}")
    if x.get("mediaRevision") != PACK or x.get("revision") != f"{FIX_ID}-{PACK}" or x.get("sourceRevision") != f"{FIX_ID}-r9f":
        problems.append(f"{FIX_ID}: mediaRevision / revision 没换成 {PACK}，或 sourceRevision 不是 r9f")
    rx, ry = x.get("rhythm") or {}, y.get("rhythm") or {}
    if (rx.get("frames"), rx.get("coverFrame")) != (124, 61) or {k: v for k, v in rx.items() if k not in ("frames", "durationSeconds", "coverFrame")} != \
            {k: v for k, v in ry.items() if k not in ("frames", "durationSeconds", "coverFrame")}:
        problems.append(f"{FIX_ID}: rhythm 不是循环成片 124 帧 / 封面 61（或改了别的键）")
    mt, my = x.get("motionTrack") or {}, y.get("motionTrack") or {}
    if (mt.get("path"), mt.get("bytes"), mt.get("sha256"), mt.get("frames"), mt.get("fps"), mt.get("revision")) != \
            (f"media/{FIX_ID}/r2-v33/{FIX_ID}.track.json", TRACK_BYTES, TRACK_SHA, TRACK_FRAMES, 120, "r9f"):
        problems.append(f"{FIX_ID}: motionTrack 不是 r2-v33 的 r9f 轨道对象（{mt.get('path')} {mt.get('bytes')} {str(mt.get('sha256'))[:12]}）")
    if list(mt) != list(my) + ["loop"] or {k: v for k, v in mt.items() if k != "loop"} != my:
        problems.append(f"{FIX_ID}: motionTrack 除最后加的 loop 外与 {PREV} 不同（r9f 轨道 / 标记 / 分段 / 阶段封面 / 首启图都不许改）")
    lp = mt.get("loop") or {}
    if (lp.get("path"), lp.get("bytes"), lp.get("sha256"), lp.get("frames"), lp.get("fps"), lp.get("format"), (lp.get("source") or {}).get("range")) != \
            (LOOP_PATH, LOOP_BYTES, LOOP_SHA, LOOP_FRAMES, 120, "pose-studio-anim@v3", [246, 493]) or lp.get("downloadUrl") != c["mediaDistribution"]["baseUrl"] + LOOP_PATH:
        problems.append(f"{FIX_ID}: motionTrack.loop 收据不对（{lp.get('path')} {lp.get('bytes')} {str(lp.get('sha256'))[:12]}）")
    if list(mt.get("phaseCovers") or {}) != COVER_KEYS: problems.append(f"{FIX_ID}: phaseCovers 键 {list(mt.get('phaseCovers') or {})} ≠ {COVER_KEYS}")
    for k in ("trainingDefinitionComplete", "availableForTraining", "availableForApp", "nameZh", "nameEn", "reviewed", "releaseEligible", "status"):
        if x.get(k) != y.get(k): problems.append(f"{FIX_ID}: {k} 被改动")
    if "voice" in x: problems.append(f"{FIX_ID}: 不应有语音")
    if c.get("latestOverrides") != base["latestOverrides"]: problems.append(f"latestOverrides 与 {PREV} 不同（本批 r9f 来源没换）")
    if c.get("voiceCommon") != base["voiceCommon"]: problems.append(f"voiceCommon 与 {PREV} 不同")
    if (c.get("semanticCatalog") or {}) != base["semanticCatalog"]: problems.append(f"semanticCatalog 引用与 {PREV} 不同（本批 semantic catalog 逐字节沿用）")
    if c.get("trainingSemantics") != base["trainingSemantics"]: problems.append(f"顶层 trainingSemantics 与 {PREV} 不同")
    md = c.get("mediaDistribution") or {}
    if (md.get("motionTrackFiles"), md.get("motionTrackBytes")) != (2, TRACK_BYTES + LOOP_BYTES): problems.append("mediaDistribution.motionTrackFiles / Bytes 不是 r9f + 循环轨道")
    return base, x


def reused_objects(base, fix_old, kept_stills=True):
    """沿用、不重传、但新目录要引用的线上对象：plans r5 / 口播清单 r4 / r9f 轨道 / af-plans-r1 + r2-v34 的 5 张阶段封面与首启图。"""
    afb = gitbytes.blob(AFP_FILE)
    rows = [(PLANS_KEY, PLANS_BYTES, PLANS_SHA), (PV_KEY, PV_BYTES, PV_SHA), (TRACK_KEY, TRACK_BYTES, TRACK_SHA), (AFP_KEY, len(afb), hashlib.sha256(afb).hexdigest())]
    pref = base["mediaDistribution"]["objectKeyPrefix"]
    mt = fix_old["motionTrack"]
    if kept_stills:
        for f in list(mt["phaseCovers"].values()) + [mt["onboardingFigure"]]: rows.append((pref + f["path"], f["bytes"], f["sha256"]))
    return rows


def snapshot(a):
    problems, snap = [], {}
    for ch in ("dev", "beta", "stable", "af-dev"):
        st, b, err = fetch(ORIGIN + PTR_KEYS[ch]); time.sleep(a.interval)
        if b is None: problems.append(f"读不到 {PTR_KEYS[ch]} {st or err}"); continue
        snap[ch] = b.decode("utf-8")
        want = gitbytes.blob(os.path.join(LIVE_DIR, PTR_FILES[ch])).decode("utf-8")
        if snap[ch] != want: problems.append(f"线上 {PTR_KEYS[ch]} 与 live-before/{PTR_FILES[ch]} 不同（2026-11-29 19:20 核过之后有人动过）")
    other = {}
    for k in AF_OTHER_KEYS:
        st_, _, err_ = fetch(ORIGIN + k, "HEAD"); time.sleep(a.interval); other[k] = st_
        if st_ != 404: problems.append(f"{k} 不是 404（{st_ or err_}），本批不该有 AF beta / stable 指针")
    st, _, err = fetch(ORIGIN + f"pack/{PACK}/catalog.json", "HEAD"); time.sleep(a.interval)
    if st != 404: problems.append(f"pack/{PACK}/catalog.json 不是 404（{st or err}），这个包名已被占用")
    st2, _, err2 = fetch(ORIGIN + f"pack/{NEXT}/catalog.json", "HEAD"); time.sleep(a.interval)
    if st2 != 404: problems.append(f"pack/{NEXT}/catalog.json 不是 404（{st2 or err2}），有人在 {PREV} 之后发过包")
    st3, b3, err3 = fetch(ORIGIN + f"pack/{PREV}/catalog.json"); time.sleep(a.interval)
    prev = {"status": st3, "bytes": len(b3) if b3 else None, "sha256": hashlib.sha256(b3).hexdigest() if b3 else None}
    if prev["sha256"] != PREV_SHA: problems.append(f"pack/{PREV}/catalog.json 与本分支基线不同（{st3 or err3} {prev['sha256']}）")
    base = json.loads(gitbytes.blob(BASE).decode("utf-8"))
    reused = {}
    for key, nb, hs in reused_objects(base, next(x for x in base["actions"] if x["id"] == FIX_ID), not a.no_kept_stills):
        st4, b4, err4 = fetch(ORIGIN + key); time.sleep(a.interval)
        ok_ = b4 is not None and (len(b4), hashlib.sha256(b4).hexdigest()) == (nb, hs)
        reused[key.rsplit("/", 1)[-1]] = st4 if ok_ else f"BAD {st4 or err4}"
        if not ok_: problems.append(f"沿用对象 {key} 读不到或不是原字节（{st4 or err4}）")
    stl, _, errl = fetch(ORIGIN + "pack/r2-v1/" + LOOP_PATH, "HEAD"); time.sleep(a.interval)
    if stl != 404: problems.append(f"循环轨道对象键 {LOOP_PATH} 不是 404（{stl or errl}），已被占用")
    if a.check_only: pass
    elif os.path.exists(a.catalog): problems.append(f"{a.catalog} 已存在，不覆盖（收尾核对要用第一次读到的原文）")
    elif len(snap) == 4 and not problems:
        with open(a.catalog, "w", encoding="utf-8", newline="\n") as f: json.dump(snap, f, ensure_ascii=False, indent=1)
    out = {"ok": not problems, "mode": "snapshot", "checkOnly": bool(a.check_only), "file": None if a.check_only else a.catalog,
           "packs": {k: json.loads(v).get("pack") for k, v in snap.items()},
           "plans": {k: (json.loads(v).get("plans") or {}).get("version") for k, v in snap.items()},
           "pointerSha256": {k: hashlib.sha256(v.encode()).hexdigest()[:12] for k, v in snap.items()},
           "afOtherStatus": {k.rsplit("/", 1)[-1]: v for k, v in other.items()}, "r2v35Status": st, "r2v36Status": st2, "loopKeyStatus": stl,
           "r2v34Catalog": {"status": st3, "bytes": prev["bytes"], "sha256": (prev["sha256"] or "")[:12]},
           "reused": reused, "problemCount": len(problems), "problems": problems}
    print(json.dumps(out, ensure_ascii=False)); sys.exit(0 if out["ok"] else 1)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("mode", nargs="?", choices=("local", "absent", "online", "channels", "snapshot")); ap.add_argument("catalog")
    ap.add_argument("--media-root"); ap.add_argument("--plan"); ap.add_argument("--before")
    ap.add_argument("--interval", type=float, default=0.2); ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--spot", type=int, default=SPOT_UNTOUCHED, help="online 抽查未改动作个数（默认 6；自测用 0）")
    ap.add_argument("--check-only", action="store_true", help="snapshot 只读核对，不写文件（hark-sk 沙箱用）")
    ap.add_argument("--no-reused", action="store_true", help="online 不回读沿用的对象（只给 test_publish.py 假线上用，正式卡不用）")
    ap.add_argument("--no-kept-stills", action="store_true", help="snapshot / online 不回读 r2-v34 的 6 张阶段封面 / 首启图（只给 test_publish.py 假线上用：夹具里没有它们的原字节；正式卡不用）")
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
        for ch in ("dev", "beta", "stable", "af-dev"):
            st, b, err = fetch(ORIGIN + PTR_KEYS[ch]); time.sleep(a.interval)
            if b is None: problems.append(f"读不到 {PTR_KEYS[ch]} {err}"); rows.append({"channel": ch, "ok": False}); continue
            ok = b.decode("utf-8") == before.get(ch)
            if not ok: problems.append(f"{PTR_KEYS[ch]} 与上传前不同：{b.decode('utf-8', 'replace')[:200]}")
            rows.append({"channel": ch, "ok": ok, "pack": json.loads(b).get("pack") if ok else None})
        for k in AF_OTHER_KEYS:
            st_, _, err_ = fetch(ORIGIN + k, "HEAD"); time.sleep(a.interval)
            if st_ != 404: problems.append(f"{k} 不是 404（{st_ or err_}）")
            rows.append({"channel": k.split("pack/channels/")[1][:-5], "ok": st_ == 404, "pack": None})
        out = {"ok": not problems and len(rows) == 6, "mode": mode, "checked": len(rows), "failed": sum(not r["ok"] for r in rows),
               "packs": {r["channel"]: r.get("pack") for r in rows}, "problemCount": len(problems), "problems": problems[:30]}
        print(json.dumps(out, ensure_ascii=False)); sys.exit(0 if out["ok"] else 1)
    c = json.load(open(a.catalog, encoding="utf-8"))
    base, fix = structure(c, problems)
    files = list((fix or {}).get("files", {}).values())
    if fix and (fix.get("motionTrack") or {}).get("loop"): files.append(fix["motionTrack"]["loop"])
    afb = gitbytes.blob(AFP_FILE)
    afp = {"path": "af-plans/af-plans-r1/af-plans.json", "bytes": len(afb), "sha256": hashlib.sha256(afb).hexdigest()}
    if (afp["bytes"], afp["sha256"]) != (AFP_BYTES, AFP_SHA): problems.append("仓库 af-plans-r1/af-plans.json 不是线上原字节")
    if mode == "dry-run":
        rows = [{"path": f["path"], "ok": True} for f in files]
    elif mode == "local":
        for f in files:
            fp = os.path.join(a.media_root, f["path"])
            if not os.path.isfile(fp): problems.append(f"缺文件 {f['path']}"); rows.append({"path": f["path"], "ok": False}); continue
            h, n = sha_file(fp); ok = (n == f["bytes"] and h == f["sha256"])
            if not ok: problems.append(f"不一致 {f['path']}：{n}/{h[:12]} ≠ 目录 {f['bytes']}/{(f['sha256'] or '')[:12]}")
            rows.append({"path": f["path"], "ok": ok})
        lb = gitbytes.blob(LOOP_REPO)
        lfp = os.path.join(a.media_root, LOOP_PATH)
        if not (os.path.isfile(lfp) and open(lfp, "rb").read() == lb): problems.append(f"本地循环轨道 {LOOP_PATH} 不是仓库 {LOOP_REPO} 原字节")
        fp = os.path.join(a.media_root, afp["path"])
        okp = os.path.isfile(fp) and sha_file(fp) == (afp["sha256"], afp["bytes"])
        if not okp: problems.append(f"本地 AF 计划包 {afp['path']} 缺失或与仓库 af-plans-r1/af-plans.json 不同（E 步本地预检要用）")
        rows.append({"path": afp["path"], "ok": okp})
        extra = []
        for dp, _, fs in os.walk(os.path.join(a.media_root, "media")):
            for fn in fs:
                r = os.path.relpath(os.path.join(dp, fn), a.media_root).replace(os.sep, "/")
                if r not in {f["path"] for f in files}: extra.append(r)
        if extra: problems.append(f"导出目录 media/ 下多出 {sorted(extra)[:5]}（本批只有 {FIX_ID} 的 3 个成片 + 1 个循环轨道）")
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
        if AFP_KEY in want: problems.append("plan.json 含 AF 计划包（本批沿用，不重传）")
        if len(plan) != N_MEDIA + N_LOOP + N_CATALOG_FILES: problems.append(f"plan.json {len(plan)} 条 ≠ 成片 {N_MEDIA} + 循环轨道 {N_LOOP} + 目录 {N_CATALOG_FILES}")
        if mode == "absent":
            for e in plan:
                st, _, err = fetch(ORIGIN + e["objectKey"], "HEAD"); time.sleep(a.interval)
                ok = st == 404
                if not ok: problems.append(f"已存在或读不到 {e['objectKey']}（{st or err}）")
                rows.append({"objectKey": e["objectKey"], "ok": ok, "status": st})
        else:
            checks = [(e["objectKey"], e["bytes"], e["sha256"]) for e in plan]
            if not a.no_reused:
                checks += reused_objects(base, next(x for x in base["actions"] if x["id"] == FIX_ID), not a.no_kept_stills)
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
