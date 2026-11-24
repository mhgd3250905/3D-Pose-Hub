#!/usr/bin/env python3
"""r2-v25（vision-fix-r1 发布）核对。照抄 tools/legacy-fix-r2/publish/verify_lfx2_media.py（r2-v24，c3ca6145）的取数与退避规则。只读：不上传、不改任何对象，
不写任何指针（结果另存 <catalog 目录>/verify-<mode>.json）。

  # 干跑：只做目录结构核对（不读成片、不联网），干跑目录用 catalog.draft.json：
  python tools/vision-fix-r1/publish/verify_vfx_media.py --dry-run <out>/catalog.draft.json
  # 上传前，本地文件（60 个成片）字节数与 SHA-256 对目录：
  python tools/vision-fix-r1/publish/verify_vfx_media.py local  <out>/catalog.json --media-root <导出目录>
  # 上传前，确认要上传的对象键在线上都还不存在（只追加，不覆盖）；同目录 report.json 必须有 build --release 写的放行记录（D′ 停顿点），没有就拒绝：
  python tools/vision-fix-r1/publish/verify_vfx_media.py absent <out>/catalog.json --plan <out>/plan.json
  # 上传后，公网 CDN 回读（新对象全部 + pack/r2-v25 目录 4 个文件 + 抽查 6 个未改动作 18 个旧成片 + 被换掉的 1 个动作在 r2-v24 的 3 个旧片没被动过）：
  python tools/vision-fix-r1/publish/verify_vfx_media.py online <out>/catalog.json --plan <out>/plan.json
  # B 步，切之前只读快照：三个指针原文存进 <file>（JSON {dev,beta,stable} 原文字符串），并核对 dev = base-r2-v24/dev-pointer.json 原字节、
  # beta/stable = base-r2-v24/{beta,stable}-pointer.json 原字节（r2-v23）、pack/r2-v25 与 pack/r2-v26 还不存在：
  python tools/vision-fix-r1/publish/verify_vfx_media.py snapshot <file>
  # 切 dev 之后，dev 指针回读（只读）：= <out>/channels/dev.json 原字节；beta/stable 与切之前的原文相同：
  python tools/vision-fix-r1/publish/verify_vfx_media.py channels <out>/catalog.json --before <切之前存的 channels-before.json>
串行、每个间隔 0.2 秒；HTTP 429/5xx、网络错误、以及读正文时的 IncompleteRead / 连接被重置 / 超时 / 字节数与 Content-Length 不符，
都按同一规则退避 2/4/8/16/32/60 秒重试（同 r2-v24）。
每种模式都先做结构核对：pack = r2-v25、285 个动作、不在换片名单的 265 个（含 unchanged 沿用的 h-good-morning）与 r2-v24 基线逐字节相同、
换片名单（actions-vfx.json replaceOrder = renderOrder 去掉 unchanged）20 个的成片都是 r2-v25 新键、
语音与 voiceGuide 不变（本次没有文字改动）、voiceCommon 不变。
最后一行打印 JSON：{"ok","mode","checked","failed","problemCount","problems":[前 30 条]}。全部通过退出码 0，否则 1。
"""
import argparse, hashlib, http.client, json, os, sys, time, urllib.error, urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import gitbytes  # noqa: E402  dev 指针夹具按 HEAD blob 原字节取（与检出行尾无关）
PACK, PREV, N_ACTIONS = "r2-v25", "r2-v24", 285
NEXT = "r2-v26"
BASE = os.path.join(HERE, "base-r2-v24", "catalog.json")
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
            req = urllib.request.Request(url, method=method, headers={"User-Agent": "posehub-verify-vfx-r1", "Cache-Control": "no-cache"})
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
    base = json.load(open(BASE, encoding="utf-8"))
    acts = json.load(open(os.path.join(HERE, "actions-vfx.json"), encoding="utf-8"))
    unchanged = {u["id"] for u in acts.get("unchanged", [])}
    plan = {i for i in acts["renderOrder"] if i not in unchanged}
    if acts.get("replaceOrder") != [i for i in acts["renderOrder"] if i not in unchanged]: problems.append("actions-vfx.json replaceOrder ≠ renderOrder 去掉 unchanged")
    if c.get("pack") != PACK: problems.append(f"catalog pack {c.get('pack')} ≠ {PACK}")
    if c.get("previousPack") != PREV: problems.append(f"previousPack {c.get('previousPack')} ≠ {PREV}")
    xs = c.get("actions") or []
    if len(xs) != N_ACTIONS: problems.append(f"动作数 {len(xs)} ≠ {N_ACTIONS}")
    changed = []
    for x, y in zip(xs, base["actions"]):
        if x["id"] != y["id"]: problems.append(f"动作顺序变了 {x['id']} ≠ {y['id']}"); continue
        if y["id"] not in plan:
            if x != y: problems.append(f"{y['id']}: 不在名单却与 {PREV} 不同")
            continue
        changed.append((x, y))
        for k, f in x["files"].items():
            if not f["path"].startswith(f"media/{x['id']}/{PACK}/"): problems.append(f"{x['id']}.{k} 不是 {PACK} 新键：{f['path']}")
        if x.get("voice") != y.get("voice") or x.get("voiceGuide") != y.get("voiceGuide"): problems.append(f"{x['id']}: 语音 / voiceGuide 与 {PREV} 不同（本次没有文字改动）")
        for k in ("reviewed", "releaseEligible", "state", "status"):
            if x.get(k) != y.get(k): problems.append(f"{x['id']}: 状态标志 {k} 被改动")
    if len(changed) != len(plan): problems.append(f"名单动作 {len(changed)} ≠ {len(plan)}")
    if c.get("voiceCommon") != base["voiceCommon"]: problems.append(f"voiceCommon 与 {PREV} 不同")
    return base, changed


def new_files(changed):
    out = []
    for x, y in changed:
        oldv = {f["path"] for f in (y.get("voice") or {}).get("files", [])}
        out += [(x["id"], f) for f in x["files"].values()]
        out += [(x["id"], f) for f in (x.get("voice") or {}).get("files", []) if f["path"] not in oldv]
    return out


def snapshot(a):
    problems, snap = [], {}
    for ch in ("dev", "beta", "stable"):
        st, b, err = fetch(ORIGIN + f"pack/channels/{ch}.json"); time.sleep(a.interval)
        if b is None: problems.append(f"读不到 {ch} 指针 {err}"); continue
        snap[ch] = b.decode("utf-8")
    for ch in ("dev", "beta", "stable"):
        want = gitbytes.blob(os.path.join(HERE, "base-r2-v24", f"{ch}-pointer.json")).decode("utf-8")
        if snap.get(ch) != want: problems.append(f"线上 {ch} 指针与 base-r2-v24/{ch}-pointer.json 不同（2026-11-24 核过之后有人动过 {ch}）")
    st, _, err = fetch(ORIGIN + f"pack/{PACK}/catalog.json", "HEAD"); time.sleep(a.interval)
    if st != 404: problems.append(f"pack/{PACK}/catalog.json 不是 404（{st or err}），这个包名已被占用")
    st2, _, err2 = fetch(ORIGIN + f"pack/{NEXT}/catalog.json", "HEAD")
    if st2 != 404: problems.append(f"pack/{NEXT}/catalog.json 不是 404（{st2 or err2}），有人在 r2-v25 之后发过包")
    if os.path.exists(a.catalog): problems.append(f"{a.catalog} 已存在，不覆盖（回滚要用第一次读到的原文）")
    elif len(snap) == 3:
        with open(a.catalog, "w", encoding="utf-8", newline="\n") as f: json.dump(snap, f, ensure_ascii=False, indent=1)
    out = {"ok": not problems, "mode": "snapshot", "file": a.catalog, "packs": {k: json.loads(v).get("pack") for k, v in snap.items()},
           "r2v25Status": st, "r2v26Status": st2, "problemCount": len(problems), "problems": problems}
    print(json.dumps(out, ensure_ascii=False)); sys.exit(0 if out["ok"] else 1)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("mode", nargs="?", choices=("local", "absent", "online", "channels", "snapshot")); ap.add_argument("catalog")
    ap.add_argument("--media-root"); ap.add_argument("--voice-root"); ap.add_argument("--plan"); ap.add_argument("--before")
    ap.add_argument("--interval", type=float, default=0.2); ap.add_argument("--dry-run", action="store_true")
    a = ap.parse_args()
    mode = "dry-run" if a.dry_run else a.mode
    if not mode: raise SystemExit("要写模式 local|absent|online|channels，或 --dry-run")
    if mode == "local" and not a.media_root: raise SystemExit("local 需要 --media-root")
    if mode in ("absent", "online") and not a.plan: raise SystemExit(f"{mode} 需要 --plan")
    if mode == "channels" and not a.before: raise SystemExit("channels 需要 --before")
    if mode == "snapshot": return snapshot(a)
    c = json.load(open(a.catalog, encoding="utf-8"))
    problems, rows = [], []
    base, changed = structure(c, problems)
    files = new_files(changed)
    if mode == "dry-run":
        rows = [{"path": f["path"], "ok": True} for _, f in files]
    elif mode == "local":
        for i, f in files:
            fp = os.path.join(a.media_root, f["path"])
            if not os.path.isfile(fp): problems.append(f"缺文件 {f['path']}"); rows.append({"path": f["path"], "ok": False}); continue
            h, n = sha_file(fp); ok = (n == f["bytes"] and h == f["sha256"])
            if not ok: problems.append(f"不一致 {f['path']}：{n}/{h[:12]} ≠ 目录 {f['bytes']}/{(f['sha256'] or '')[:12]}")
            rows.append({"path": f["path"], "ok": ok})
    elif mode == "channels":
        d = os.path.dirname(os.path.abspath(a.catalog))
        want_dev = open(os.path.join(d, "channels", "dev.json"), "rb").read()
        before = json.load(open(a.before, encoding="utf-8"))
        for ch in ("dev", "beta", "stable"):
            st, b, err = fetch(ORIGIN + f"pack/channels/{ch}.json"); time.sleep(a.interval)
            if b is None: problems.append(f"读不到 {ch} 指针 {err}"); rows.append({"channel": ch, "ok": False}); continue
            ok = (b == want_dev) if ch == "dev" else (b.decode("utf-8") == before[ch])
            if not ok: problems.append(f"{ch} 指针与预期不同：{b.decode('utf-8', 'replace')[:200]}")
            rows.append({"channel": ch, "ok": ok})
    else:
        plan = json.load(open(a.plan, encoding="utf-8"))
        if any(e["objectKey"].startswith("pack/channels/") for e in plan): problems.append("plan.json 含渠道指针（不允许）")
        want = {e["objectKey"]: e for e in plan}
        prefix = c["mediaDistribution"]["objectKeyPrefix"]
        for i, f in files:
            if prefix + f["path"] not in want: problems.append(f"plan.json 缺 {prefix + f['path']}")
        if len(plan) != len(files) + 4: problems.append(f"plan.json {len(plan)} 条 ≠ 新对象 {len(files)} + 目录 4")
        if mode == "absent":
            rp = os.path.join(os.path.dirname(os.path.abspath(a.catalog)), "report.json")
            rel = (json.load(open(rp, encoding="utf-8")).get("release") if os.path.isfile(rp) else None) or {}
            if not (rel.get("text") or "").strip():
                problems.append("report.json 没有放行记录（D′ 停顿点：hark-sk 放行后用 build --release 重新生成），不上传")
                plan = []
            for e in plan:
                st, _, err = fetch(ORIGIN + e["objectKey"], "HEAD"); time.sleep(a.interval)
                ok = st == 404
                if not ok: problems.append(f"已存在或读不到 {e['objectKey']}（{st or err}）")
                rows.append({"objectKey": e["objectKey"], "ok": ok, "status": st})
        else:
            checks = [(e["objectKey"], e["bytes"], e["sha256"]) for e in plan]
            plan_ids = {x["id"] for x, _ in changed}
            spot = [y for y in base["actions"] if y["id"] not in plan_ids][:SPOT_UNTOUCHED] + [y for _, y in changed][:1]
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
