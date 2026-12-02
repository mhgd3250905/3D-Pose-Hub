#!/usr/bin/env python3
"""r2-v38（r2-v37 + breaking-airflare 的 motionTrack.deformation 从 r5 换成 r6 描述；新上传 AF dev 形变包 af-dev-r6-r1 的 36 个文件；共享 plans 仍 flare-plans-r5；AF 计划包仍 af-plans-r1）核对。
照抄 tools/airflare-r2-v37/publish/verify_r2_v37.py 的取数与退避规则，只换版本、基线、数字，以及「改了什么」的核法（AF 只换 motionTrack.deformation 的值）与新媒体（形变包 36 个）。
只读：不上传、不改任何对象、不写任何指针（结果另存 <catalog 目录>/verify-<mode>.json；snapshot 只写本机文件）。

  # A 步，上传前只读快照：四个指针原文存进 <file>。dev / beta / stable / af-plans/dev 必须 = live-before/<渠道>-pointer.json 原字节（2026-11-30 00:11 CST 读：
  # dev = r2-v37 + plans r5，beta / stable = r2-v32 + plans r5，af-plans/dev = r2-v37 + af-plans-r1）；af-plans/beta、stable 必须 404；
  # pack/r2-v38、pack/r2-v39 还不存在；形变包 36 个对象键还不存在；r2-v37 目录 = 本分支基线；沿用对象 15 个（plans r5、口播清单 r4、r9f 轨道、af-plans-r1、r2-v35 循环轨道、r2-v37 的 r5 形变描述与 AF 3 个成片、r2-v34 阶段封面 / 首启图 6）可读且 = 基线：
  python tools/airflare-r2-v38/publish/verify_r2_v38.py snapshot <file>
  python tools/airflare-r2-v38/publish/verify_r2_v38.py --dry-run <out>/catalog.json
  # 上传前，本地：目录结构 + semantic = 基线原字节 + plan.json 40 条（形变包 36 + 目录 4）= 本地文件字节且 = 写死清单 + media-receipts = plan 的 36 条 + 本地 AF 计划包副本：
  python tools/airflare-r2-v38/publish/verify_r2_v38.py local  <out>/catalog.json
  # 上传前，确认 40 个要上传的对象键在线上都还不存在（只追加，不覆盖）：
  python tools/airflare-r2-v38/publish/verify_r2_v38.py absent <out>/catalog.json --plan <out>/plan.json
  # 上传后，公网 CDN 回读：新对象 40（形变包 36 另核 Content-Type）+ 沿用 15 + 抽查 6 个未改动作 18 个旧成片 = 73：
  python tools/airflare-r2-v38/publish/verify_r2_v38.py online <out>/catalog.json --plan <out>/plan.json
  # 收尾，指针回读（只读）：四个与 snapshot 存下的原文逐字相同（发布卡不切任何指针）；af-plans/beta、stable 仍 404：
  python tools/airflare-r2-v38/publish/verify_r2_v38.py channels <out>/catalog.json --before <snapshot 存的文件>
串行、每个间隔 0.2 秒；HTTP 429/5xx、网络错误、IncompleteRead / 连接被重置 / 超时 / 字节数与 Content-Length 不符，按 2/4/8/16/32/60 秒退避重试。
最后一行打印 JSON：{"ok","mode","checked","failed","problemCount","problems":[前 30 条]}。全部通过退出码 0，否则 1。
测试与干跑：环境变量 AF38_ORIGIN=<本地目录> 时从该目录读「线上」对象（不联网；不核 Content-Type），见 test_publish.py。
"""
import argparse, copy, hashlib, http.client, json, os, sys, time, urllib.error, urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import gitbytes  # noqa: E402

PACK, PREV, NEXT = "r2-v38", "r2-v37", "r2-v39"
N_ACTIONS = 300
FIX_ID = "breaking-airflare"
TRACK_SHA, TRACK_BYTES = "5cdead11b0a3d8614b885350292c6cef121994399c758a322e6bdebd785c1351", 686997
TRACK_KEY = "pack/r2-v1/media/breaking-airflare/r2-v33/breaking-airflare.track.json"   # r2-v33 上传的 r9f 轨道对象（沿用）
LOOP_PATH = "media/breaking-airflare/r2-v35/breaking-airflare.loop-track.json"           # r2-v35 上传的循环轨道对象（沿用）
LOOP_SHA, LOOP_BYTES, LOOP_FRAMES = "a92269893eee861232a5e2a2f36248b990e05318c1c620e6cd0f532f6b4735b1", 262571, 248
PREV_SHA, PREV_BYTES = "ae022a91f31e040eeb8bba2c6fc623a9bcedeef3caaf34ad2bc9d2f9078e16a5", 6318323   # 线上 pack/r2-v37/catalog.json
SEM_SHA, SEM_BYTES = "562bdf67747c37f0f3c77ee3c7d8974e542b417838f7bab1d8d012e11add975a", 389838
PLANS_KEY = "pack/r2-v1/plans/flare-plans-r5/flare-plans.json"
PLANS_SHA, PLANS_BYTES = "319e497a0a2c7202a8a456e0a1c48cf8b2b22b51c5efaa69a7365e33c8714a0e", 40530
PV_KEY = "pack/r2-v1/plan-voice/flare-plan-voice-r4/manifest.json"
PV_SHA, PV_BYTES = "4d237b258566e01bb66f5fd86c35bc2191a0898e27c20fc8e42398326d68529e", 191599
BASE_DIR = os.path.join(HERE, "base-r2-v37")
AFP_KEY = "pack/r2-v1/plans/af-plans-r1/af-plans.json"
AFP_FILE = os.path.join(HERE, "..", "..", "airflare-r2-v34", "publish", "af-plans-r1", "af-plans.json")   # af-plans-r1 原字节（r2-v34 发布的对象）
AFP_SHA, AFP_BYTES = "650c5621c9764f7848498d1da85298b17d870801b05398d4bdaee3081928e4ae", 111351
AF_PTR_KEY = "pack/channels/af-plans/dev.json"
AF_OTHER_KEYS = ("pack/channels/af-plans/beta.json", "pack/channels/af-plans/stable.json")   # 本批不建，必须保持 404
PTR_FILES = {"dev": "dev-pointer.json", "beta": "beta-pointer.json", "stable": "stable-pointer.json", "af-dev": "af-dev-pointer.json"}
PTR_KEYS = {"dev": "pack/channels/dev.json", "beta": "pack/channels/beta.json", "stable": "pack/channels/stable.json", "af-dev": AF_PTR_KEY}
BASE = os.path.join(BASE_DIR, "catalog.json")
SEMANTIC = os.path.join(BASE_DIR, "catalog", "catalog.json")
LIVE_DIR = os.path.join(HERE, "live-before")
FIELDS = os.path.join(HERE, "airflare-r2v38-fields.json")
ORIGIN = "https://media.uuugk.win/"
BACKOFF = (2, 4, 8, 16, 32, 60)
SPOT_UNTOUCHED = 6
N_CATALOG_FILES = 4
N_MEDIA = 36
TOP_CHANGED = ("pack", "id", "sourceCommit", "previousPack")
MD_CHANGED = ("version", "note")
OBJ_PREFIX = "pack/r2-v1/media/breaking-airflare/r2-v38/af-dev-r6-r1/"
CAT_PREFIX = "media/breaking-airflare/r2-v38/af-dev-r6-r1/"
DEFORMATION = {"path": CAT_PREFIX + "af-r6-deformation.json", "bytes": 9718, "sha256": "4d9d281e1d9de22e49605a2a98af16876308cc4da038c358b7dafb0845fabe3b",
               "assetName": "af-r6-deformation.json", "contentType": "application/json",
               "downloadUrl": "https://media.uuugk.win/pack/r2-v1/" + CAT_PREFIX + "af-r6-deformation.json", "status": "ready"}
DEF_KEYS = ["path", "bytes", "sha256", "assetName", "contentType", "downloadUrl", "status"]
PREV_CAT_PREFIX = "media/breaking-airflare/r2-v37/af-dev-r5-r1/"
PREV_DEFORMATION = {"path": PREV_CAT_PREFIX + "af-r5-deformation.json", "bytes": 7306, "sha256": "a254e2a43bfd7c5dc1a5cbc5feb305190f85662c44b6f488de0347d9ea457ac3",
                    "assetName": "af-r5-deformation.json", "contentType": "application/json",
                    "downloadUrl": "https://media.uuugk.win/pack/r2-v1/" + PREV_CAT_PREFIX + "af-r5-deformation.json", "status": "ready"}   # r2-v37 里被替换的 r5 描述


def deform_files():
    """字段文件里写死的形变包 36 个文件（path / bytes / sha256 / contentType），上传顺序：af-r6-deformation.json 放最后。"""
    fs = json.loads(gitbytes.blob(FIELDS))["deformation"]["files"]
    return [f for f in fs if f["path"] != "af-r6-deformation.json"] + [f for f in fs if f["path"] == "af-r6-deformation.json"]


def sha_file(p):
    h = hashlib.sha256(); n = 0
    with open(p, "rb") as f:
        for b in iter(lambda: f.read(1 << 20), b""): h.update(b); n += len(b)
    return h.hexdigest(), n


def dump(o): return (json.dumps(o, ensure_ascii=False, indent=1) + "\n").encode()


def fetch(url, method="GET"):
    """(状态码, 正文, 错误)。429/5xx、网络错误、IncompleteRead / 连接被重置 / 超时 / 字节数不符 → 退避重试；其他 4xx（如 404）立即返回。"""
    loc = os.environ.get("AF38_ORIGIN")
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


def head_ctype(url):
    """线上对象的 Content-Type（HEAD；退避同 fetch）。读不到返回 None。"""
    for wait in (0,) + BACKOFF:
        if wait: time.sleep(wait)
        try:
            req = urllib.request.Request(url, method="HEAD", headers={"User-Agent": "curl/8.5.0", "Cache-Control": "no-cache"})
            with urllib.request.urlopen(req, timeout=60) as r: return r.headers.get("Content-Type")
        except urllib.error.HTTPError as e:
            if e.code != 429 and e.code < 500: return None
        except Exception:
            pass
    return None


def structure(c, problems):
    raw = gitbytes.blob(BASE)
    base = json.loads(raw.decode("utf-8"))
    if c.get("pack") != PACK: problems.append(f"catalog pack {c.get('pack')} ≠ {PACK}")
    if c.get("previousPack") != PREV: problems.append(f"previousPack {c.get('previousPack')} ≠ {PREV}")
    if c.get("id") != f"app-pack-{PACK}" or (c.get("mediaDistribution") or {}).get("version") != f"posehub-app-pack-{PACK}": problems.append(f"id / mediaDistribution.version 不是 {PACK}")
    acts = c.get("actions") or []
    if len(acts) != N_ACTIONS: problems.append(f"动作数 {len(acts)} ≠ {N_ACTIONS}")
    fix = None
    for x, y in zip(acts, base["actions"]):
        if x.get("id") != y["id"]: problems.append(f"动作顺序变了 {x.get('id')} ≠ {y['id']}"); continue
        if x["id"] != FIX_ID:
            if dump(x) != dump(y): problems.append(f"{y['id']}: 与 {PREV} 基线不同")
            continue
        fix = (x, y)
    if fix is None: problems.append(f"缺 {FIX_ID}"); return base, None
    x, y = fix
    mt = x.get("motionTrack") or {}
    x2 = copy.deepcopy(x)
    dfm = (x.get("motionTrack") or {}).get("deformation")
    if "deformation" in (x2.get("motionTrack") or {}): x2["motionTrack"]["deformation"] = dict(PREV_DEFORMATION)
    if dump(x2) != dump(y): problems.append(f"{FIX_ID}: deformation 换回 r5 描述后与 {PREV} 不同（本批只许换这一个键的值）")
    if (y.get("motionTrack") or {}).get("deformation") != PREV_DEFORMATION: problems.append(f"{FIX_ID}: {PREV} 基线的 deformation 不是 r5 描述 a254e2a4")
    if list(mt)[-1:] != ["deformation"]: problems.append(f"{FIX_ID}: deformation 不是 motionTrack 的最后一个键")
    if dfm != DEFORMATION or list(dfm or {}) != DEF_KEYS: problems.append(f"{FIX_ID}: motionTrack.deformation {json.dumps(dfm, ensure_ascii=False)[:300]} ≠ 写死描述（含键顺序）")
    lp = mt.get("loop") or {}
    if (lp.get("path"), lp.get("bytes"), lp.get("sha256"), lp.get("frames")) != (LOOP_PATH, LOOP_BYTES, LOOP_SHA, LOOP_FRAMES) or "segments" not in lp:
        problems.append(f"{FIX_ID}: motionTrack.loop 不是 r2-v37 原样（r2-v35 循环轨道 + segments）")
    for k, f in (x.get("files") or {}).items():
        if not f["path"].startswith(f"media/{FIX_ID}/r2-v35/"): problems.append(f"{FIX_ID}.{k} 不是 r2-v35 成片（本批不换成片）：{f['path']}")
    for k in set(c) | set(base):
        if k in TOP_CHANGED or k == "actions": continue
        if k == "mediaDistribution":
            for kk in set(c[k]) | set(base[k]):
                if kk not in MD_CHANGED and dump(c[k].get(kk)) != dump(base[k].get(kk)): problems.append(f"mediaDistribution.{kk} 与 {PREV} 不同")
        elif dump(c.get(k)) != dump(base.get(k)): problems.append(f"顶层 {k} 与 {PREV} 不同")
    back = copy.deepcopy(c)
    for a in back.get("actions") or []:
        if a.get("id") == FIX_ID and "deformation" in (a.get("motionTrack") or {}): a["motionTrack"]["deformation"] = dict(PREV_DEFORMATION)
    for k in TOP_CHANGED: back[k] = base.get(k)
    for k in MD_CHANGED: back.setdefault("mediaDistribution", {})[k] = base["mediaDistribution"].get(k)
    if dump(back) != raw: problems.append(f"deformation 换回 r5 描述并换回 pack 标识后 ≠ {PREV} 线上原字节")
    return base, x


def reused_objects(base, kept_stills=True):
    """沿用、不重传的线上对象：plans r5 / 口播清单 r4 / r9f 轨道 / af-plans-r1 / r2-v35 循环轨道 / r2-v37 的 r5 形变描述（仍在 = 没被覆盖）+ （kept_stills）r2-v35 AF 成片 3 + r2-v34 阶段封面与首启图 6。"""
    afb = gitbytes.blob(AFP_FILE)
    pref = base["mediaDistribution"]["objectKeyPrefix"]
    rows = [(PLANS_KEY, PLANS_BYTES, PLANS_SHA), (PV_KEY, PV_BYTES, PV_SHA), (TRACK_KEY, TRACK_BYTES, TRACK_SHA), (AFP_KEY, len(afb), hashlib.sha256(afb).hexdigest()),
            (pref + LOOP_PATH, LOOP_BYTES, LOOP_SHA),
            (pref + PREV_DEFORMATION["path"], PREV_DEFORMATION["bytes"], PREV_DEFORMATION["sha256"])]   # r2-v37 的 r5 描述：新目录不再引用，核它仍在 = 只追加、没覆盖
    if kept_stills:
        af = next(x for x in base["actions"] if x["id"] == FIX_ID)
        mt = af["motionTrack"]
        for f in list(af["files"].values()) + list(mt["phaseCovers"].values()) + [mt["onboardingFigure"]]: rows.append((pref + f["path"], f["bytes"], f["sha256"]))
    return rows


def snapshot(a):
    problems, snap = [], {}
    for ch in ("dev", "beta", "stable", "af-dev"):
        st, b, err = fetch(ORIGIN + PTR_KEYS[ch]); time.sleep(a.interval)
        if b is None: problems.append(f"读不到 {PTR_KEYS[ch]} {st or err}"); continue
        snap[ch] = b.decode("utf-8")
        want = gitbytes.blob(os.path.join(LIVE_DIR, PTR_FILES[ch])).decode("utf-8")
        if snap[ch] != want: problems.append(f"线上 {PTR_KEYS[ch]} 与 live-before/{PTR_FILES[ch]} 不同（2026-11-30 00:11 CST 核过之后有人动过）")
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
    if (prev["sha256"], prev["bytes"]) != (PREV_SHA, PREV_BYTES): problems.append(f"pack/{PREV}/catalog.json 与本分支基线不同（{st3 or err3} {prev['sha256']}）")
    st5, b5, err5 = fetch(ORIGIN + f"pack/{PREV}/catalog/catalog.json"); time.sleep(a.interval)
    if b5 is None or hashlib.sha256(b5).hexdigest() != SEM_SHA: problems.append(f"pack/{PREV}/catalog/catalog.json 不是 562bdf67（{st5 or err5}）")
    base = json.loads(gitbytes.blob(BASE).decode("utf-8"))
    reused = {}
    for key, nb, hs in reused_objects(base, not a.no_kept_stills):
        st4, b4, err4 = fetch(ORIGIN + key); time.sleep(a.interval)
        ok_ = b4 is not None and (len(b4), hashlib.sha256(b4).hexdigest()) == (nb, hs)
        reused[key.rsplit("/", 1)[-1]] = st4 if ok_ else f"BAD {st4 or err4}"
        if not ok_: problems.append(f"沿用对象 {key} 读不到或不是原字节（{st4 or err4}）")
    media_present = []
    for f in deform_files():
        st6, _, err6 = fetch(ORIGIN + OBJ_PREFIX + f["path"], "HEAD"); time.sleep(a.interval)
        if st6 != 404: media_present.append(f["path"]); problems.append(f"形变包对象 {OBJ_PREFIX + f['path']} 不是 404（{st6 or err6}），已被占用")
    if a.check_only: pass
    elif os.path.exists(a.catalog): problems.append(f"{a.catalog} 已存在，不覆盖（收尾核对要用第一次读到的原文）")
    elif len(snap) == 4 and not problems:
        with open(a.catalog, "w", encoding="utf-8", newline="\n") as f: json.dump(snap, f, ensure_ascii=False, indent=1)
    out = {"ok": not problems, "mode": "snapshot", "checkOnly": bool(a.check_only), "file": None if a.check_only else a.catalog,
           "packs": {k: json.loads(v).get("pack") for k, v in snap.items()},
           "plans": {k: (json.loads(v).get("plans") or {}).get("version") for k, v in snap.items()},
           "pointerSha256": {k: hashlib.sha256(v.encode()).hexdigest()[:12] for k, v in snap.items()},
           "afOtherStatus": {k.rsplit("/", 1)[-1]: v for k, v in other.items()}, "r2v38Status": st, "r2v39Status": st2,
           "r2v37Catalog": {"status": st3, "bytes": prev["bytes"], "sha256": (prev["sha256"] or "")[:12]},
           "deformationKeysAbsent": N_MEDIA - len(media_present),
           "reused": reused, "problemCount": len(problems), "problems": problems}
    print(json.dumps(out, ensure_ascii=False)); sys.exit(0 if out["ok"] else 1)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("mode", nargs="?", choices=("local", "absent", "online", "channels", "snapshot")); ap.add_argument("catalog")
    ap.add_argument("--plan"); ap.add_argument("--before")
    ap.add_argument("--interval", type=float, default=0.2); ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--spot", type=int, default=SPOT_UNTOUCHED, help="online 抽查未改动作个数（默认 6；自测用 0）")
    ap.add_argument("--check-only", action="store_true", help="snapshot 只读核对，不写文件（hark-sk 沙箱用）")
    ap.add_argument("--no-reused", action="store_true", help="online 不回读沿用的对象（只给 test_publish.py 假线上用，正式卡不用）")
    ap.add_argument("--no-kept-stills", action="store_true", help="snapshot / online 不回读 r2-v35 AF 成片 3 个与 r2-v34 阶段封面 / 首启图 6 个（只给 test_publish.py 假线上用：仓库里没有它们的原字节；正式卡不用）")
    a = ap.parse_args()
    mode = "dry-run" if a.dry_run else a.mode
    if not mode: raise SystemExit("要写模式 snapshot|local|absent|online|channels，或 --dry-run")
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
    afb = gitbytes.blob(AFP_FILE)
    if (len(afb), hashlib.sha256(afb).hexdigest()) != (AFP_BYTES, AFP_SHA): problems.append("仓库 af-plans-r1/af-plans.json 不是线上原字节")
    d = os.path.dirname(os.path.abspath(a.catalog))
    if mode == "dry-run":
        rows = [{"check": "structure", "ok": not problems}]
    elif mode == "local":
        sp = os.path.join(d, "catalog", "catalog.json")
        oks = os.path.isfile(sp) and sha_file(sp) == (SEM_SHA, SEM_BYTES) and open(sp, "rb").read() == gitbytes.blob(SEMANTIC)
        if not oks: problems.append("本地 catalog/catalog.json 不是 r2-v37 semantic 原字节（562bdf67）")
        rows.append({"path": "catalog/catalog.json", "ok": oks})
        pp = os.path.join(d, "plan.json")
        plan = json.load(open(pp, encoding="utf-8")) if os.path.isfile(pp) else []
        want_keys = [OBJ_PREFIX + f["path"] for f in deform_files()] + [f"pack/{PACK}/{n}" for n in ("catalog.json", "catalog/catalog.json", "report.json", "media-receipts.json")]
        if [e.get("objectKey") for e in plan] != want_keys: problems.append(f"plan.json 不是 形变包 36 + 4 个 pack/{PACK}/ 目录文件（顺序固定）：{[e.get('objectKey') for e in plan][:5]}…")
        wantf = {OBJ_PREFIX + f["path"]: f for f in deform_files()}
        for e in plan:
            fp = os.path.join(d, e["path"]) if e.get("kind") == "catalog" else os.path.join(d, *e["path"].split("/"))
            ok = os.path.isfile(fp) and sha_file(fp) == (e["sha256"], e["bytes"])
            w = wantf.get(e["objectKey"])
            if w is not None and ((e["bytes"], e["sha256"], e["contentType"], e["path"]) != (w["bytes"], w["sha256"], w["contentType"], CAT_PREFIX + w["path"]) or e.get("kind") != "deformation"):
                ok = False; problems.append(f"plan.json 形变包条目与写死清单不符 {e['objectKey']}")
            if not ok: problems.append(f"plan.json 条目与本地文件不符 {e['path']}")
            rows.append({"path": e["path"], "ok": ok})
        mr = os.path.join(d, "media-receipts.json")
        rec = json.load(open(mr, encoding="utf-8")) if os.path.isfile(mr) else None
        if rec != [{k: v for k, v in e.items() if k != "source"} for e in plan if e.get("kind") == "deformation"] or len(rec or []) != N_MEDIA:
            problems.append("media-receipts.json ≠ plan.json 的 36 条形变包（去掉 source）")
        allowed = {os.path.normcase(os.path.normpath(os.path.join(d, *(CAT_PREFIX + f["path"]).split("/")))) for f in deform_files()}
        extra = [os.path.join(r_, n) for r_, _, fs in os.walk(os.path.join(d, "media")) for n in fs if os.path.normcase(os.path.normpath(os.path.join(r_, n))) not in allowed]
        if extra: problems.append(f"本地 media/ 下有不是本批形变包的文件 {extra[:5]}")
        fp = os.path.join(d, "af-plans", "af-plans-r1", "af-plans.json")
        okp = os.path.isfile(fp) and sha_file(fp) == (AFP_SHA, AFP_BYTES)
        if not okp: problems.append("本地 AF 计划包 af-plans/af-plans-r1/af-plans.json 缺失或不是原字节（E 步本地预检要用）")
        rows.append({"path": "af-plans/af-plans-r1/af-plans.json", "ok": okp})
        for dd in ("channels", "plans"):
            if os.path.isdir(os.path.join(d, dd)): problems.append(f"本地目录下有 {dd}/（本批不该有）")
    else:
        plan = json.load(open(a.plan, encoding="utf-8"))
        if any(e["objectKey"].startswith("pack/channels/") for e in plan): problems.append("plan.json 含渠道指针（不允许）")
        for e in plan:
            if not (e["objectKey"].startswith(f"pack/{PACK}/") or e["objectKey"].startswith(OBJ_PREFIX)): problems.append(f"plan.json 含不该上传的键 {e['objectKey']}")
        if len(plan) != N_CATALOG_FILES + N_MEDIA: problems.append(f"plan.json {len(plan)} 条 ≠ 形变包 {N_MEDIA} + 目录 {N_CATALOG_FILES}")
        wantf = {OBJ_PREFIX + f["path"]: f for f in deform_files()}
        if {e["objectKey"] for e in plan if e["objectKey"].startswith(OBJ_PREFIX)} != set(wantf): problems.append("plan.json 的形变包键 ≠ 写死清单 36 个")
        for e in plan:
            w = wantf.get(e["objectKey"])
            if w is not None and (e["bytes"], e["sha256"], e["contentType"]) != (w["bytes"], w["sha256"], w["contentType"]): problems.append(f"plan.json 形变包条目与写死清单不符 {e['objectKey']}")
        cp = next((e for e in plan if e["objectKey"] == f"pack/{PACK}/catalog.json"), None)
        cb = open(a.catalog, "rb").read()
        if cp is None or (cp["bytes"], cp["sha256"]) != (len(cb), hashlib.sha256(cb).hexdigest()): problems.append("plan.json 的 catalog.json 条目与本地目录不符")
        if mode == "absent":
            for e in plan:
                st, _, err = fetch(ORIGIN + e["objectKey"], "HEAD"); time.sleep(a.interval)
                ok = st == 404
                if not ok: problems.append(f"已存在或读不到 {e['objectKey']}（{st or err}）")
                rows.append({"objectKey": e["objectKey"], "ok": ok, "status": st})
        else:
            checks = [(e["objectKey"], e["bytes"], e["sha256"]) for e in plan]
            if not a.no_reused:
                checks += reused_objects(base, not a.no_kept_stills)
            for y in [x for x in base["actions"] if x["id"] != FIX_ID][:a.spot]:
                for f in y["files"].values(): checks.append((base["mediaDistribution"]["objectKeyPrefix"] + f["path"], f["bytes"], f["sha256"]))
            for key, nb, hs in checks:
                st, b, err = fetch(ORIGIN + key); time.sleep(a.interval)
                if b is None: problems.append(f"下载失败 {key} {err}"); rows.append({"objectKey": key, "ok": False, "err": err}); continue
                h, n = hashlib.sha256(b).hexdigest(), len(b); ok = (n == nb and h == hs)
                if not ok: problems.append(f"不一致 {key}：{n}/{h[:12]} ≠ {nb}/{hs[:12]}")
                rows.append({"objectKey": key, "ok": ok})
            if not os.environ.get("AF38_ORIGIN"):
                for e in plan:
                    if not e["objectKey"].startswith(OBJ_PREFIX): continue
                    ct = head_ctype(ORIGIN + e["objectKey"]); time.sleep(a.interval)
                    if (ct or "").split(";")[0].strip().lower() != e["contentType"]: problems.append(f"Content-Type 不对 {e['objectKey']}：{ct} ≠ {e['contentType']}")
    out = {"ok": not problems and len(rows) > 0, "mode": mode, "checked": len(rows), "okCount": sum(r["ok"] for r in rows),
           "failed": sum(not r["ok"] for r in rows), "newMediaObjects": N_MEDIA, "problemCount": len(problems), "problems": problems[:30]}
    json.dump({**out, "problems": problems, "rows": rows}, open(os.path.join(d, f"verify-{mode}.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=0)
    print(json.dumps(out, ensure_ascii=False))
    sys.exit(0 if out["ok"] else 1)


if __name__ == "__main__": main()
