#!/usr/bin/env python3
"""r2-v40（r2-v39 + 视觉审核修复 39 个动作：32 个换成片 / 封面 / 缩略图、4 个只换成片、2 个换封面 / 缩略图与 coverFrame、h-bulgarian 只改 coverFrame）核对。
（render 32 个换成片 / 封面 / 缩略图；render-video 4 个 h-kneeling-pushup、abs-B、h-chair-sit-to-stand、h-band-face-pull 只换成片，封面 / 缩略图沿用 r2-v39 现行；新媒体共 104 个。）
照抄 tools/airflare-r2-v39/publish/verify_r2_v39.py 的取数与退避规则，只换版本、基线与「改了什么」的核法（名单 actions-r2v40.json；新媒体以 build 生成的 media-receipts 为准）。
只读：不上传、不改任何对象、不写任何指针（结果另存 <catalog 目录>/verify-<mode>.json；snapshot 只写本机文件）。

  # 上传前只读快照：四个指针原文存进 <file>。dev / af-plans/dev / beta / stable 必须 = live-before/ 原字节（2026-11-30 15:5x CST 读：
  # dev = r2-v39 + flare-plans-r5，af-plans/dev = r2-v39 + af-plans-r1，beta / stable = r2-v32 + flare-plans-r5）；af-plans/beta、stable 404；
  # pack/r2-v40、pack/r2-v41 不存在；r2-v39 目录 / semantic = 本分支基线；39 个动作的 r2-v39 现行媒体 117 个对象可读且 = 基线（其中 104 个被替换、也必须仍在；13 个 r2-v40 继续引用）；plans r5 / 口播清单 r4 / af-plans-r1 可读：
  python tools/r2-v40/publish/verify_r2_v40.py snapshot <file>
  # 上传前，本地：目录结构（只名单 39 个动作在允许的路径上变、换回 = r2-v39 原字节、新描述 = media-receipts）+ semantic 原字节 + plan.json（新媒体 + 4 个目录文件）= 本地文件：
  python tools/r2-v40/publish/verify_r2_v40.py local  <P>/catalog.json
  # 上传前，plan.json 的对象键在线上都还不存在：
  python tools/r2-v40/publish/verify_r2_v40.py absent <P>/catalog.json --plan <P>/plan.json
  # 上传后，公网回读：plan 全部（新媒体另核 Content-Type）+ 被替换的旧对象仍在 + 沿用对象 + 抽查 6 个未改动作 18 个旧成片：
  python tools/r2-v40/publish/verify_r2_v40.py online <P>/catalog.json --plan <P>/plan.json
  # 收尾，指针回读（只读）：四个与 snapshot 原文逐字相同；af-plans/beta、stable 仍 404：
  python tools/r2-v40/publish/verify_r2_v40.py channels <P>/catalog.json --before <snapshot 文件>
串行、每个间隔 0.2 秒；HTTP 429/5xx、网络错误、IncompleteRead / 连接被重置 / 超时 / 字节数与 Content-Length 不符，按 2/4/8/16/32/60 秒退避重试。
最后一行打印 JSON：{"ok","mode","checked","failed","problemCount","problems":[前 30 条]}。全部通过退出码 0，否则 1。
测试：环境变量 R40_ORIGIN=<本地目录> 时从该目录读「线上」对象（不联网；不核 Content-Type），见 test_publish.py。
"""
import argparse, copy, hashlib, http.client, json, os, sys, time, urllib.error, urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import gitbytes  # noqa: E402
import common_r2v40 as K  # noqa: E402
from common_r2v40 import PACK, PREV, ORIGIN, AF, dump, diff_paths, sha_file  # noqa: E402

NEXT = "r2-v41"
BACKOFF = (2, 4, 8, 16, 32, 60)
SPOT_UNTOUCHED = 6
N_CATALOG_FILES = 4
BASE = os.path.join(K.BASE_DIR, "catalog.json")
SEMANTIC = os.path.join(K.BASE_DIR, "catalog", "catalog.json")
PV_KEY = "pack/r2-v1/plan-voice/flare-plan-voice-r4/manifest.json"
AF_PTR_KEY = "pack/channels/af-plans/dev.json"
AF_OTHER_KEYS = ("pack/channels/af-plans/beta.json", "pack/channels/af-plans/stable.json")
PTR_FILES = {"dev": "dev-pointer.json", "beta": "beta-pointer.json", "stable": "stable-pointer.json", "af-dev": "af-dev-pointer.json"}
PTR_KEYS = {"dev": "pack/channels/dev.json", "beta": "pack/channels/beta.json", "stable": "pack/channels/stable.json", "af-dev": AF_PTR_KEY}


def actions_doc():
    p = os.environ.get("R40_TEST_ACTIONS") if os.environ.get("R40_TEST") == "1" else None
    return json.load(open(p, encoding="utf-8")) if p else json.loads(gitbytes.blob(K.ACTIONS_FILE))


def fetch(url, method="GET"):
    """(状态码, 正文, 错误)。429/5xx、网络错误、IncompleteRead / 连接被重置 / 超时 / 字节数不符 → 退避重试；其他 4xx（如 404）立即返回。"""
    loc = os.environ.get("R40_ORIGIN")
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


def structure(c, problems, receipts=None):
    """目录结构：顶层只改允许的键；名单外 261 个动作逐字节 = 基线；名单内只在 changes 路径上变；新文件描述 = media-receipts；换回 = 基线原字节。"""
    raw = gitbytes.blob(BASE)
    base = json.loads(raw.decode("utf-8"))
    F = actions_doc()
    E = {e["id"]: e for e in F["actions"]}
    if c.get("pack") != PACK or c.get("previousPack") != PREV or c.get("id") != f"app-pack-{PACK}": problems.append(f"pack / previousPack / id 不是 {PACK} / {PREV}")
    if (c.get("mediaDistribution") or {}).get("version") != f"posehub-app-pack-{PACK}": problems.append("mediaDistribution.version 不对")
    acts = c.get("actions") or []
    if len(acts) != K.N_ACTIONS: problems.append(f"动作数 {len(acts)} ≠ {K.N_ACTIONS}")
    rec = {(r["id"], r["kind"]): r for r in (receipts or [])}
    changed = []
    for x, y in zip(acts, base["actions"]):
        if x.get("id") != y["id"]: problems.append(f"动作顺序变了 {x.get('id')} ≠ {y['id']}"); continue
        if x["id"] not in E:
            if dump(x) != dump(y): problems.append(f"{y['id']}: 与 {PREV} 基线不同（不在名单）")
            continue
        e = E[x["id"]]; changed.append(x["id"])
        dp = sorted(diff_paths(x, y, set(e["changes"])))
        if dp != sorted(e["changes"]): problems.append(f"{x['id']}: 差异路径 {dp} ≠ {sorted(e['changes'])}")
        for k in e["renderFiles"]:
            f = x["files"][k]
            if f["path"] != K.media_path(x["id"], k) or f["downloadUrl"] != K.MEDIA_BASE + f["path"] or f["status"] != "ready": problems.append(f"{x['id']}.{k}: 新描述 path / url / status 不对")
            if receipts is not None:
                r = rec.get((x["id"], k))
                if r is None or (r["path"], r["bytes"], r["sha256"]) != (f["path"], f["bytes"], f["sha256"]): problems.append(f"{x['id']}.{k}: 描述 ≠ media-receipts")
            if (f["width"], f["height"]) != K.SIZE[k]: problems.append(f"{x['id']}.{k}: 宽高 {f['width']}×{f['height']}")
            if k == "video" and (f["codec"], f["pixelFormat"]) != ("h264", "yuv420p"): problems.append(f"{x['id']}.video: codec / pixelFormat")
            if k != "video" and f["alpha"] is not True: problems.append(f"{x['id']}.{k}: alpha 不是 true")
        if "coverFrame" in e and x["rhythm"].get("coverFrame") != e["coverFrame"]["new"]: problems.append(f"{x['id']}: coverFrame ≠ {e['coverFrame']['new']}")
    if sorted(changed) != sorted(E): problems.append(f"名单里的动作没全部出现：{sorted(set(E) - set(changed))}")
    if receipts is not None and len(rec) != sum(len(e["renderFiles"]) for e in F["actions"]): problems.append(f"media-receipts {len(rec)} 条 ≠ 名单应换文件数")
    for k in set(c) | set(base):
        if k in K.TOP_CHANGED: continue
        if dump(c.get(k)) != dump(base.get(k)): problems.append(f"顶层 {k} 与 {PREV} 不同")
    for kk in set(c.get("mediaDistribution") or {}) | set(base["mediaDistribution"]):
        if kk not in K.MD_CHANGED and dump((c.get("mediaDistribution") or {}).get(kk)) != dump(base["mediaDistribution"].get(kk)): problems.append(f"mediaDistribution.{kk} 与 {PREV} 不同")
    if (c.get("mediaDistribution") or {}).get("mediaBytes") != sum(f["bytes"] or 0 for x in acts for f in x["files"].values()): problems.append("mediaBytes ≠ 各动作文件字节之和")
    back = copy.deepcopy(c)
    for e in F["actions"]:
        if e["index"] < len(back.get("actions") or []): back["actions"][e["index"]] = copy.deepcopy(base["actions"][e["index"]])
    for k in ("pack", "id", "sourceCommit", "previousPack"): back[k] = base.get(k)
    for k in K.MD_CHANGED: back.setdefault("mediaDistribution", {})[k] = base["mediaDistribution"].get(k)
    if dump(back) != raw: problems.append(f"名单条目与顶层换回后 ≠ {PREV} 线上原字节")
    if dump(next((x for x in acts if x.get("id") == AF), None)) != dump(next(x for x in base["actions"] if x["id"] == AF)): problems.append(f"{AF} 与 {PREV} 不同")
    return base, F


def old_objects(base, F):
    """必须仍在的 r2-v39 现行对象：名单 39 个动作的成片 / 封面 / 缩略图共 117 个（104 个被 r2-v40 新对象替换；
    13 个 r2-v40 继续引用 = render-video 4 × 封面 / 缩略图 + cover 2 × 成片 + h-bulgarian 3 个）。"""
    pref = base["mediaDistribution"]["objectKeyPrefix"]
    A = {x["id"]: x for x in base["actions"]}
    return [(pref + f["path"], f["bytes"], f["sha256"]) for e in F["actions"] for f in A[e["id"]]["files"].values()]


def reused_objects():
    afb = gitbytes.blob(K.AF_PLANS["repoPath"])
    return [(K.PLANS_KEY, K.PLANS_BYTES, K.PLANS_SHA), (PV_KEY, K.PV_BYTES, K.PV_SHA), (K.AF_PLANS["objectKey"], len(afb), hashlib.sha256(afb).hexdigest())]


def snapshot(a):
    problems, snap = [], {}
    for ch in ("dev", "beta", "stable", "af-dev"):
        st, b, err = fetch(ORIGIN + PTR_KEYS[ch]); time.sleep(a.interval)
        if b is None: problems.append(f"读不到 {PTR_KEYS[ch]} {st or err}"); continue
        snap[ch] = b.decode("utf-8")
        want = gitbytes.blob(os.path.join(K.LIVE_BEFORE, PTR_FILES[ch])).decode("utf-8")
        if snap[ch] != want: problems.append(f"线上 {PTR_KEYS[ch]} 与 live-before/{PTR_FILES[ch]} 不同（2026-11-30 15:5x CST 核过之后有人动过）")
    other = {}
    for k in AF_OTHER_KEYS:
        st_, _, err_ = fetch(ORIGIN + k, "HEAD"); time.sleep(a.interval); other[k] = st_
        if st_ != 404: problems.append(f"{k} 不是 404（{st_ or err_}）")
    st, _, err = fetch(ORIGIN + f"pack/{PACK}/catalog.json", "HEAD"); time.sleep(a.interval)
    if st != 404: problems.append(f"pack/{PACK}/catalog.json 不是 404（{st or err}），包名已被占用")
    st2, _, err2 = fetch(ORIGIN + f"pack/{NEXT}/catalog.json", "HEAD"); time.sleep(a.interval)
    if st2 != 404: problems.append(f"pack/{NEXT}/catalog.json 不是 404（{st2 or err2}）")
    st3, b3, err3 = fetch(ORIGIN + f"pack/{PREV}/catalog.json"); time.sleep(a.interval)
    prev = {"status": st3, "bytes": len(b3) if b3 else None, "sha256": hashlib.sha256(b3).hexdigest() if b3 else None}
    if (prev["sha256"], prev["bytes"]) != (K.SRC_CATALOG_SHA, K.SRC_CATALOG_BYTES): problems.append(f"pack/{PREV}/catalog.json 与本分支基线不同（{st3 or err3}）")
    st5, b5, err5 = fetch(ORIGIN + f"pack/{PREV}/catalog/catalog.json"); time.sleep(a.interval)
    if b5 is None or hashlib.sha256(b5).hexdigest() != K.SRC_SEMANTIC_SHA: problems.append(f"pack/{PREV}/catalog/catalog.json 不是 562bdf67（{st5 or err5}）")
    base = json.loads(gitbytes.blob(BASE).decode("utf-8"))
    F = actions_doc()
    bad_old, n_old = [], 0
    if not a.no_old:
        for key, nb, hs in old_objects(base, F) + reused_objects():
            st4, b4, err4 = fetch(ORIGIN + key); time.sleep(a.interval); n_old += 1
            if b4 is None or (len(b4), hashlib.sha256(b4).hexdigest()) != (nb, hs): bad_old.append(key); problems.append(f"现行 / 沿用对象 {key} 读不到或不是原字节（{st4 or err4}）")
    taken = []
    for e in F["actions"]:
        for k in e["renderFiles"]:
            key = K.OBJ_MEDIA_PREFIX + K.media_path(e["id"], k)
            st6, _, err6 = fetch(ORIGIN + key, "HEAD"); time.sleep(a.interval)
            if st6 != 404: taken.append(key); problems.append(f"新对象键 {key} 不是 404（{st6 or err6}）")
    if a.check_only: pass
    elif os.path.exists(a.catalog): problems.append(f"{a.catalog} 已存在，不覆盖（收尾核对要用第一次读到的原文）")
    elif len(snap) == 4 and not problems:
        with open(a.catalog, "w", encoding="utf-8", newline="\n") as f: json.dump(snap, f, ensure_ascii=False, indent=1)
    n_new = sum(len(e["renderFiles"]) for e in F["actions"])
    out = {"ok": not problems, "mode": "snapshot", "checkOnly": bool(a.check_only), "file": None if a.check_only else a.catalog,
           "packs": {k: json.loads(v).get("pack") for k, v in snap.items()},
           "plans": {k: (json.loads(v).get("plans") or {}).get("version") for k, v in snap.items()},
           "pointerSha256": {k: hashlib.sha256(v.encode()).hexdigest()[:12] for k, v in snap.items()},
           "afOtherStatus": {k.rsplit("/", 1)[-1]: v for k, v in other.items()}, "r2v40Status": st, "r2v41Status": st2,
           "r2v39Catalog": {"status": st3, "bytes": prev["bytes"], "sha256": (prev["sha256"] or "")[:12]},
           "oldAndReusedChecked": n_old, "oldAndReusedBad": len(bad_old), "newMediaKeysAbsent": n_new - len(taken),
           "problemCount": len(problems), "problems": problems[:30]}
    print(json.dumps(out, ensure_ascii=False)); sys.exit(0 if out["ok"] else 1)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("mode", choices=("local", "absent", "online", "channels", "snapshot")); ap.add_argument("catalog")
    ap.add_argument("--plan"); ap.add_argument("--before")
    ap.add_argument("--interval", type=float, default=0.2)
    ap.add_argument("--spot", type=int, default=SPOT_UNTOUCHED, help="online 抽查未改动作个数（默认 6；自测用 0）")
    ap.add_argument("--check-only", action="store_true", help="snapshot 只读核对，不写文件")
    ap.add_argument("--no-old", action="store_true", help="snapshot / online 不回读 r2-v39 现行对象与沿用对象（只给 test_publish.py 假线上用；正式卡不用）")
    a = ap.parse_args()
    mode = a.mode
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
    d = os.path.dirname(os.path.abspath(a.catalog))
    c = json.load(open(a.catalog, encoding="utf-8"))
    mr = os.path.join(d, "media-receipts.json")
    rec = json.load(open(mr, encoding="utf-8")) if os.path.isfile(mr) else None
    if rec is None: problems.append("缺 media-receipts.json")
    base, F = structure(c, problems, rec)
    n_media = sum(len(e["renderFiles"]) for e in F["actions"])
    if mode == "local":
        sp = os.path.join(d, "catalog", "catalog.json")
        oks = os.path.isfile(sp) and sha_file(sp) == (K.SRC_SEMANTIC_SHA, K.SRC_SEMANTIC_BYTES) and open(sp, "rb").read() == gitbytes.blob(SEMANTIC)
        if not oks: problems.append("本地 catalog/catalog.json 不是 r2-v39 semantic 原字节（562bdf67）")
        rows.append({"path": "catalog/catalog.json", "ok": oks})
        pp = os.path.join(d, "plan.json")
        plan = json.load(open(pp, encoding="utf-8")) if os.path.isfile(pp) else []
        want_keys = [K.OBJ_MEDIA_PREFIX + r["path"] for r in (rec or [])] + [f"pack/{PACK}/{n}" for n in ("catalog.json", "catalog/catalog.json", "report.json", "media-receipts.json")]
        if [e.get("objectKey") for e in plan] != want_keys: problems.append("plan.json 不是 media-receipts 的新对象 + 4 个目录文件（顺序固定）")
        for e in plan:
            fp = os.path.join(d, e["path"]) if e.get("kind") == "catalog" else os.path.join(d, *e["path"].split("/"))
            ok = os.path.isfile(fp) and sha_file(fp) == (e["sha256"], e["bytes"])
            if not ok: problems.append(f"plan.json 条目与本地文件不符 {e['path']}")
            rows.append({"path": e["path"], "ok": ok})
        if rec is not None:
            pr = {(e["id"], e["kind"]): e for e in plan if e.get("kind") != "catalog"}
            for r in rec:
                e = pr.get((r["id"], r["kind"]))
                if e is None or (e["objectKey"], e["bytes"], e["sha256"], e["contentType"]) != (r["objectKey"], r["bytes"], r["sha256"], r["contentType"]): problems.append(f"media-receipts 与 plan 不符 {r['id']}.{r['kind']}")
                if r["sha256"] == r["replaces"]["sha256"]: problems.append(f"{r['id']}.{r['kind']} 与被替换的 {PREV} 对象相同")
        if len(rec or []) != n_media: problems.append(f"media-receipts {len(rec or [])} 条 ≠ {n_media}")
        allowed = {os.path.normcase(os.path.normpath(os.path.join(d, *r["path"].split("/")))) for r in (rec or [])}
        extra = [os.path.join(r_, n) for r_, _, fs in os.walk(os.path.join(d, "media")) for n in fs if os.path.normcase(os.path.normpath(os.path.join(r_, n))) not in allowed]
        if extra: problems.append(f"本地 media/ 下有不是本批新对象的文件 {extra[:5]}")
        fp = os.path.join(d, "af-plans", "af-plans-r1", "af-plans.json")
        okp = os.path.isfile(fp) and sha_file(fp) == (K.AF_PLANS["sha256"], K.AF_PLANS["bytes"])
        if not okp: problems.append("本地 AF 计划包副本缺失或不是原字节")
        rows.append({"path": "af-plans/af-plans-r1/af-plans.json", "ok": okp})
        for dd in ("channels", "plans"):
            if os.path.isdir(os.path.join(d, dd)): problems.append(f"本地目录下有 {dd}/（本批不该有）")
    else:
        plan = json.load(open(a.plan, encoding="utf-8"))
        for e in plan:
            k_ = e["objectKey"]
            ok_key = k_.startswith(f"pack/{PACK}/") or (k_.startswith(K.OBJ_MEDIA_PREFIX + "media/") and f"/{PACK}/" in k_)
            if k_.startswith("pack/channels/") or not ok_key: problems.append(f"plan.json 含不该上传的键 {k_}")
        if len(plan) != N_CATALOG_FILES + n_media: problems.append(f"plan.json {len(plan)} 条 ≠ 新对象 {n_media} + 目录 {N_CATALOG_FILES}")
        if rec is not None and [e["objectKey"] for e in plan if e.get("kind") != "catalog"] != [r["objectKey"] for r in rec]: problems.append("plan.json 新对象 ≠ media-receipts")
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
            if not a.no_old: checks += old_objects(base, F) + reused_objects()
            names = {e["id"] for e in F["actions"]} | {AF}
            for y in [x for x in base["actions"] if x["id"] not in names][:a.spot]:
                for f in y["files"].values(): checks.append((base["mediaDistribution"]["objectKeyPrefix"] + f["path"], f["bytes"], f["sha256"]))
            for key, nb, hs in checks:
                st, b, err = fetch(ORIGIN + key); time.sleep(a.interval)
                if b is None: problems.append(f"下载失败 {key} {err}"); rows.append({"objectKey": key, "ok": False, "err": err}); continue
                h, n = hashlib.sha256(b).hexdigest(), len(b); ok = (n == nb and h == hs)
                if not ok: problems.append(f"不一致 {key}：{n}/{h[:12]} ≠ {nb}/{hs[:12]}")
                rows.append({"objectKey": key, "ok": ok})
            if not os.environ.get("R40_ORIGIN"):
                for e in plan:
                    if e.get("kind") == "catalog": continue
                    ct = head_ctype(ORIGIN + e["objectKey"]); time.sleep(a.interval)
                    if (ct or "").split(";")[0].strip().lower() != e["contentType"]: problems.append(f"Content-Type 不对 {e['objectKey']}：{ct} ≠ {e['contentType']}")
    out = {"ok": not problems and len(rows) > 0, "mode": mode, "checked": len(rows), "okCount": sum(r["ok"] for r in rows),
           "failed": sum(not r["ok"] for r in rows), "newMediaObjects": n_media, "problemCount": len(problems), "problems": problems[:30]}
    json.dump({**out, "problems": problems, "rows": rows}, open(os.path.join(d, f"verify-{mode}.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=0)
    print(json.dumps(out, ensure_ascii=False))
    sys.exit(0 if out["ok"] else 1)


if __name__ == "__main__": main()
