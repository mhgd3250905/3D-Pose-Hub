#!/usr/bin/env python3
"""r2-v28（r2-v27 + 05 跪姿穿针退回 r2-v24 版）核对。取数与退避规则照抄 tools/flare-warmup-r2/publish/verify_warmup_media.py（r2-v27）。
只读：不上传、不改任何对象、不写任何指针（结果另存 <catalog 目录>/verify-<mode>.json；snapshot 只写本机文件）。

  # B 步，上传前只读快照：三个指针原文存进 <file>（JSON {dev,beta,stable} 原文字符串）。dev / beta 必须 = base-r2-v27/{dev,beta}-pointer.json 原字节
  # （都指向 r2-v26）；stable 必须 = base-r2-v27/stable-pointer.json 原字节（r2-v25），或者是「已切到 r2-v26」的指针（除 published_at 外与 dev 逐键相同，
  # 开哥真机测完后切 stable 属正常）；pack/r2-v28、pack/r2-v29 还不存在；r2-v27 目录 = 本分支基线；r2-v24 那 3 个穿针成片在线且 SHA 对：
  python tools/needle-revert-r2-v28/verify_r2_v28.py snapshot <file>
  # 生成后：本地 4 个目录文件与 plan.json 一致 + 结构核对：
  python tools/needle-revert-r2-v28/verify_r2_v28.py local  <out>/catalog.json --plan <out>/plan.json
  # 上传前，4 个对象键线上都还不存在（只追加，不覆盖）：
  python tools/needle-revert-r2-v28/verify_r2_v28.py absent <out>/catalog.json --plan <out>/plan.json
  # 上传后，公网回读：4 个目录对象 + 穿针 3 个 r2-v24 成片 + 抽查 6 个未改动作 18 个成片 = 25：
  python tools/needle-revert-r2-v28/verify_r2_v28.py online <out>/catalog.json --plan <out>/plan.json
  # 收尾，三个指针回读（只读）：与 snapshot 存下的原文逐字相同（本发布不切任何指针）：
  python tools/needle-revert-r2-v28/verify_r2_v28.py channels <out>/catalog.json --before <snapshot 存的文件>
串行、每个间隔 0.2 秒；HTTP 429/5xx、网络错误、读正文时 IncompleteRead / 连接被重置 / 超时 / 字节数与 Content-Length 不符，都按 2/4/8/16/32/60 秒退避重试。
结构核对（local / absent / online）：pack = r2-v28、previousPack = r2-v27、293 个动作、292 个与 r2-v27 基线逐字节相同、
穿针 = r2-v24 条目（只差 repairReason）、voiceCommon 不变、plan.json 只有 pack/r2-v28/ 下 4 个目录文件。
最后一行打印 JSON：{"ok","mode","checked","failed","problemCount","problems":[前 30 条]}。全部通过退出码 0，否则 1。
"""
import argparse, hashlib, http.client, json, os, sys, time, urllib.error, urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import gitbytes  # noqa: E402

PACK, PREV, OLD, NEXT = "r2-v28", "r2-v27", "r2-v24", "r2-v29"
NEEDLE = "h-kneeling-thread-needle"
N_ACTIONS = 293
PREV_SHA = "699e832e0f3ce46d5ec9310053e3711e388d0be735cdbf6a870610f925b59dfa"   # 线上 pack/r2-v27/catalog.json（6,143,803 B）
BASE_DIR = os.path.join(HERE, "base-r2-v27")
OLD_DIR = os.path.join(HERE, "base-r2-v24")
PTR_SWAP = ("published_at",)
SWITCHED_PACK = "r2-v26"   # stable 若已按 dev 同款切到 r2-v26 也算正常
ORIGIN = "https://media.uuugk.win/"
BACKOFF = (2, 4, 8, 16, 32, 60)
SPOT_UNTOUCHED = 6
CATALOG_FILES = ("catalog.json", "catalog/catalog.json", "report.json", "media-receipts.json")


def fetch(url, method="GET"):
    """(状态码, 正文, 错误)。429/5xx、网络错误、IncompleteRead / 连接被重置 / 超时 / 字节数不符 → 退避重试；其他 4xx（如 404）立即返回。"""
    last = None
    for wait in (0,) + BACKOFF:
        if wait: time.sleep(wait)
        try:
            req = urllib.request.Request(url, method=method, headers={"User-Agent": "posehub-verify-r2-v28", "Cache-Control": "no-cache"})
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


def needle_media(old):
    o = next(x for x in old["actions"] if x["id"] == NEEDLE)
    return [(k, f) for k, f in o["files"].items()]


def structure(c, problems):
    base = json.loads(gitbytes.blob(os.path.join(BASE_DIR, "catalog.json")).decode("utf-8"))
    old = json.loads(gitbytes.blob(os.path.join(OLD_DIR, "catalog.json")).decode("utf-8"))
    if c.get("pack") != PACK: problems.append(f"catalog pack {c.get('pack')} ≠ {PACK}")
    if c.get("previousPack") != PREV: problems.append(f"previousPack {c.get('previousPack')} ≠ {PREV}")
    acts = c.get("actions") or []
    if len(acts) != N_ACTIONS: problems.append(f"动作数 {len(acts)} ≠ {N_ACTIONS}")
    o = next(x for x in old["actions"] if x["id"] == NEEDLE)
    for x, y in zip(acts, base["actions"]):
        if x.get("id") != y["id"]: problems.append(f"动作顺序变了 {x.get('id')} ≠ {y['id']}"); continue
        if x["id"] == NEEDLE:
            diff = sorted(k for k in set(x) | set(o) if x.get(k) != o.get(k))
            if diff != ["repairReason"]: problems.append(f"{NEEDLE} 与 {OLD} 条目差异字段 {diff} ≠ ['repairReason']")
        elif x != y: problems.append(f"{y['id']}: 与 {PREV} 基线不同")
    if (c.get("latestOverrides") or {}).get(NEEDLE) != old["latestOverrides"].get(NEEDLE): problems.append(f"latestOverrides.{NEEDLE} ≠ {OLD} 的值")
    if c.get("voiceCommon") != base["voiceCommon"]: problems.append(f"voiceCommon 与 {PREV} 不同")
    return base, old


def stable_ok(raw, dev_raw):
    """stable：= base-r2-v27/stable-pointer.json 原字节（r2-v25），或已切到 r2-v26（除 published_at 外与 dev 逐键相同）。返回 (ok, 状态)。"""
    want = gitbytes.blob(os.path.join(BASE_DIR, "stable-pointer.json")).decode("utf-8")
    if raw == want: return True, "r2-v25 (unchanged since 2026-11-26)"
    try: s, d = json.loads(raw), json.loads(dev_raw)
    except Exception: return False, "unparsable"
    if s.get("pack") == SWITCHED_PACK and {k: v for k, v in s.items() if k not in PTR_SWAP} == {k: v for k, v in d.items() if k not in PTR_SWAP}:
        return True, f"{SWITCHED_PACK} (switched like dev)"
    return False, f"pack {s.get('pack')}"


def snapshot(a):
    problems, snap = [], {}
    for ch in ("dev", "beta", "stable"):
        st, b, err = fetch(ORIGIN + f"pack/channels/{ch}.json"); time.sleep(a.interval)
        if b is None: problems.append(f"读不到 {ch} 指针 {err}"); continue
        snap[ch] = b.decode("utf-8")
    dev_want = gitbytes.blob(os.path.join(BASE_DIR, "dev-pointer.json")).decode("utf-8")
    for ch in ("dev", "beta"):
        want = gitbytes.blob(os.path.join(BASE_DIR, f"{ch}-pointer.json")).decode("utf-8")
        if snap.get(ch) != want: problems.append(f"线上 {ch} 指针与 base-r2-v27/{ch}-pointer.json 不同（2026-11-26 17:3x 核过之后有人动过 {ch}）")
    st_ok, st_state = stable_ok(snap.get("stable"), dev_want) if "stable" in snap else (False, None)
    if not st_ok: problems.append(f"线上 stable 指针既不是 r2-v25 原字节也不是切到 {SWITCHED_PACK} 的 dev 同款（{st_state}）")
    st, _, err = fetch(ORIGIN + f"pack/{PACK}/catalog.json", "HEAD"); time.sleep(a.interval)
    if st != 404: problems.append(f"pack/{PACK}/catalog.json 不是 404（{st or err}），这个包名已被占用")
    st2, _, err2 = fetch(ORIGIN + f"pack/{NEXT}/catalog.json", "HEAD"); time.sleep(a.interval)
    if st2 != 404: problems.append(f"pack/{NEXT}/catalog.json 不是 404（{st2 or err2}）")
    st3, b3, err3 = fetch(ORIGIN + f"pack/{PREV}/catalog.json"); time.sleep(a.interval)
    prev = {"status": st3, "bytes": len(b3) if b3 else None, "sha256": hashlib.sha256(b3).hexdigest() if b3 else None}
    if prev["sha256"] != PREV_SHA: problems.append(f"pack/{PREV}/catalog.json 与本分支基线不同（{st3 or err3} {prev['sha256']}）")
    old = json.loads(gitbytes.blob(os.path.join(OLD_DIR, "catalog.json")).decode("utf-8"))
    media_ok = 0
    for kind, f in needle_media(old):
        st4, b4, err4 = fetch(ORIGIN + "pack/r2-v1/" + f["path"]); time.sleep(a.interval)
        if b4 is not None and len(b4) == f["bytes"] and hashlib.sha256(b4).hexdigest() == f["sha256"]: media_ok += 1
        else: problems.append(f"穿针 {OLD} 成片 {kind} 线上不对（{st4 or err4}）")
    if os.path.exists(a.catalog): problems.append(f"{a.catalog} 已存在，不覆盖（收尾核对要用第一次读到的原文）")
    elif len(snap) == 3:
        with open(a.catalog, "w", encoding="utf-8", newline="\n") as f: json.dump(snap, f, ensure_ascii=False, indent=1)
    out = {"ok": not problems, "mode": "snapshot", "file": a.catalog, "packs": {k: json.loads(v).get("pack") for k, v in snap.items()},
           "stable": st_state, "r2v28Status": st, "r2v29Status": st2,
           "r2v27Catalog": {"status": st3, "bytes": prev["bytes"], "sha256": (prev["sha256"] or "")[:12]},
           "needleR2v24Media": f"{media_ok}/3", "problemCount": len(problems), "problems": problems}
    print(json.dumps(out, ensure_ascii=False)); sys.exit(0 if out["ok"] else 1)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("mode", choices=("local", "absent", "online", "channels", "snapshot")); ap.add_argument("catalog")
    ap.add_argument("--plan"); ap.add_argument("--before"); ap.add_argument("--interval", type=float, default=0.2)
    a = ap.parse_args()
    if a.mode in ("local", "absent", "online") and not a.plan: raise SystemExit(f"{a.mode} 需要 --plan")
    if a.mode == "channels" and not a.before: raise SystemExit("channels 需要 --before")
    if a.mode == "snapshot": return snapshot(a)
    problems, rows = [], []
    if a.mode == "channels":
        before = json.load(open(a.before, encoding="utf-8"))
        for ch in ("dev", "beta", "stable"):
            st, b, err = fetch(ORIGIN + f"pack/channels/{ch}.json"); time.sleep(a.interval)
            if b is None: problems.append(f"读不到 {ch} 指针 {err}"); rows.append({"channel": ch, "ok": False}); continue
            ok = b.decode("utf-8") == before.get(ch)
            if not ok: problems.append(f"{ch} 指针与上传前不同：{b.decode('utf-8', 'replace')[:200]}")
            rows.append({"channel": ch, "ok": ok, "pack": json.loads(b).get("pack") if ok else None})
        out = {"ok": not problems and len(rows) == 3, "mode": a.mode, "checked": len(rows), "failed": sum(not r["ok"] for r in rows),
               "packs": {r["channel"]: r.get("pack") for r in rows}, "problemCount": len(problems), "problems": problems[:30]}
        print(json.dumps(out, ensure_ascii=False)); sys.exit(0 if out["ok"] else 1)
    c = json.load(open(a.catalog, encoding="utf-8"))
    base, old = structure(c, problems)
    plan = json.load(open(a.plan, encoding="utf-8"))
    keys = sorted(e["objectKey"] for e in plan)
    if keys != sorted(f"pack/{PACK}/{n}" for n in CATALOG_FILES): problems.append(f"plan.json 对象键 {keys} ≠ pack/{PACK}/ 下 4 个目录文件")
    if any(e["objectKey"].startswith("pack/channels/") for e in plan): problems.append("plan.json 含渠道指针（不允许）")
    if a.mode == "local":
        d = os.path.dirname(os.path.abspath(a.catalog))
        for e in plan:
            fp = os.path.join(d, e["path"])
            if not os.path.isfile(fp): problems.append(f"缺文件 {e['path']}"); rows.append({"path": e["path"], "ok": False}); continue
            b = open(fp, "rb").read(); ok = len(b) == e["bytes"] and hashlib.sha256(b).hexdigest() == e["sha256"]
            if not ok: problems.append(f"不一致 {e['path']}")
            rows.append({"path": e["path"], "ok": ok})
        if os.path.isdir(os.path.join(d, "channels")): problems.append("输出目录里有 channels/（不允许）")
    elif a.mode == "absent":
        for e in plan:
            st, _, err = fetch(ORIGIN + e["objectKey"], "HEAD"); time.sleep(a.interval)
            ok = st == 404
            if not ok: problems.append(f"已存在或读不到 {e['objectKey']}（{st or err}）")
            rows.append({"objectKey": e["objectKey"], "ok": ok, "status": st})
    else:
        prefix = base["mediaDistribution"]["objectKeyPrefix"]
        checks = [(e["objectKey"], e["bytes"], e["sha256"]) for e in plan]
        checks += [(prefix + f["path"], f["bytes"], f["sha256"]) for _, f in needle_media(old)]
        for y in [x for x in base["actions"] if x["id"] != NEEDLE][:SPOT_UNTOUCHED]:
            for f in y["files"].values(): checks.append((prefix + f["path"], f["bytes"], f["sha256"]))
        for key, nb, hs in checks:
            st, b, err = fetch(ORIGIN + key); time.sleep(a.interval)
            if b is None: problems.append(f"下载失败 {key} {err}"); rows.append({"objectKey": key, "ok": False, "err": err}); continue
            h, n = hashlib.sha256(b).hexdigest(), len(b); ok = (n == nb and h == hs)
            if not ok: problems.append(f"不一致 {key}：{n}/{h[:12]} ≠ {nb}/{hs[:12]}")
            rows.append({"objectKey": key, "ok": ok})
    out = {"ok": not problems and len(rows) > 0, "mode": a.mode, "checked": len(rows), "okCount": sum(r["ok"] for r in rows),
           "failed": sum(not r["ok"] for r in rows), "problemCount": len(problems), "problems": problems[:30]}
    json.dump({**out, "problems": problems, "rows": rows}, open(os.path.join(os.path.dirname(os.path.abspath(a.catalog)), f"verify-{a.mode}.json"), "w",
              encoding="utf-8"), ensure_ascii=False, indent=0)
    print(json.dumps(out, ensure_ascii=False))
    sys.exit(0 if out["ok"] else 1)


if __name__ == "__main__": main()
