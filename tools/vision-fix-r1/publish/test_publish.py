#!/usr/bin/env python3
"""build_r2_v25.py / verify_vfx_media.py / produce_final.py（收包）的沙箱端到端自测（小样数据，不联网，不上传，不碰线上指针）。
照抄 tools/legacy-fix-r2/publish/test_publish.py（r2-v24）。

    python3 tools/vision-fix-r1/publish/test_publish.py [--keep <dir>]

生成名单 21 个动作的小样「样片运行」（_attempts/<id>/<尝试>/ 下母帧 manifest + 成片包 + light 预览，外加一个 SHA 不同的干扰尝试），
用 produce_final.adopt 收进 render 目录，再造 63 个成片（ffmpeg 1 帧 720×1440 h264 + 640/192 webp），然后：
  0. 收包：21 个都收进（渲染源 = d5df52f 的 9 片母帧记 CRLF 检出的 toon-r6 SHA，同渲染机实况）、干扰尝试不被选中、续跑跳过；
     反例：toon-r6 SHA 不对 / 是 db7454d 旧 toon-r6（LF 与 CRLF 检出都算）/ 裆部补丁不对 → 收不进；
  1. 定稿构建 problemCount 0：285 个动作、不在名单的 264 个与 r2-v24 逐字节相同、63 成片 + 4 目录 = 上传清单（没有新语音）、
     plan.json 没有 pack/channels/ 键、channels/ 只有 dev.json + dev.rollback.json（回滚 = 线上 dev 原字节 r2-v24）、dev 指针除 5 个键外与线上相同（plans、min_sdk 原样）；
     21 个的语音 / voiceGuide 与 r2-v24 相同；fixed 9 个配方指向 vision-fix-r1、toonOnly 12 个配方与 rhythm 不变；
  2. verify local 全部通过；verify --dry-run 通过；
  3. 反例必须被拦下：缺一个成片 → 构建拒绝；母帧 toon-r6 不是 d5df52f 版本 → 构建拒绝；裆部补丁与名单不同（有→无、无→有、权重 SHA 不对）→ 构建拒绝；
     渲染器不是名单渲染器 → 构建拒绝；定稿不带 --release → 构建拒绝且不写文件；report.json 没有放行记录 → verify absent 拒绝（不联网）；
     toonOnly 母帧时长变了 → 构建拒绝；母帧配方 SHA 不是名单配方 → 构建拒绝；导出文件改一个字节 → verify local 失败；
     目录里一个未改动作被改 → verify 失败；一个名单动作的语音被改 → verify 失败。
最后一行打印 JSON {"ok", "passed", "failed": [...]}；全部通过退出码 0。
"""
import argparse, hashlib, json, math, os, shutil, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
sys.path.insert(0, HERE)
import build_r2_v25 as B
import produce_final as PF  # noqa: E402
import gitbytes  # noqa: E402
PY = sys.executable


def sha(p): return hashlib.sha256(open(p, "rb").read()).hexdigest()
def ff(*a): subprocess.run(["ffmpeg", "-v", "error", "-y", *a], check=True)


def run(*a):
    p = subprocess.run([PY, *a], cwd=ROOT, capture_output=True, text=True)
    last = (p.stdout.strip().splitlines() or [""])[-1]
    try: j = json.loads(last)
    except Exception: j = {"raw": last, "stderr": p.stderr[-800:]}
    return p.returncode, j


def manifest(x, rh, toon_sha, cf=None):
    N, fps, dur = x["frames"], rh["fps"], rh["durationSeconds"]
    cfw = x["crotchFix"] if cf is None else cf
    v5 = {"entry": x["renderer"]}
    if cfw.get("version"): v5["crotchFix"] = {"version": cfw["version"], "patch": cfw.get("patch"), "patchSha256": cfw["patchSha256"]}
    elif x["source"].startswith("db7454d"): v5["crotchFix"] = {"version": False, "by": "default"}
    return {"format": "fixture-layer-manifest", "actionId": x["id"], "fps": fps, "size": 1080, "durationSeconds": dur, "loopFrames": N,
            "qaEndpointFrame": N, "complete": True, "profile": {"id": "v5"}, "skins": [{"id": "v5-toon"}],
            "recipe": {"path": x["recipe"], "sha256": x["recipeSha256"]}, "rendererSha256": {"tools/v5/runtime/toon-r6.js": toon_sha},
            "productionModel": "coach-v3r3-wristfix@v5-toon (pose solved on training-human-v3-armfix@0.1.0-r2)",
            "v5": v5, "frames": [{"frame": f, "endpoint": f == N} for f in range(N + 1)], "fixture": True}


TOON = "tools/v5/runtime/toon-r6.js"


def toon_variants(acts):
    """(LF SHA, CRLF SHA) of d5df52f toon-r6, and the two SHAs of the old db7454d toon-r6 (must be rejected)."""
    b = gitbytes.blob(TOON, acts["render"]); old = gitbytes.blob(TOON, "db7454de2825ddf849d9cf768fe0d673c0aa0374")
    assert hashlib.sha256(b).hexdigest() == acts["toonSha256"] and b"\r" not in b and old != b
    crlf = hashlib.sha256(b.replace(b"\n", b"\r\n")).hexdigest()
    return acts["toonSha256"], crlf, sorted(gitbytes.eol_shas(old))


def fixture(r):
    """小样样片运行 r/sample/_attempts/<id>/<尝试>/，返回 want（light 预览 SHA）。
    渲染源 = 渲染内容提交（d5df52f）的片：produce.py 不改写 toon-r6，Windows text=auto 检出是 CRLF → 母帧记 CRLF SHA；其余片写入 LF 原字节 → LF SHA。"""
    acts = json.load(open(os.path.join(HERE, "actions-vfx.json"), encoding="utf-8"))
    lf, crlf, _ = toon_variants(acts)
    base = {x["id"]: x for x in json.load(open(os.path.join(HERE, "base-r2-v24", "catalog.json"), encoding="utf-8"))["actions"]}
    want = {}
    for n, x in enumerate(acts["actions"]):
        i = x["id"]; rh = base[i]["rhythm"]
        for att, tag in (("a1good", b"good"), ("a0decoy", b"decoy")):
            d = os.path.join(r, "sample", "_attempts", i, att)
            os.makedirs(os.path.join(d, "masters", i), exist_ok=True); os.makedirs(os.path.join(d, "packages", i, "v5-toon", "light"), exist_ok=True)
            json.dump(manifest(x, rh, crlf if x["source"] == acts["render"] else lf), open(os.path.join(d, "masters", i, "layer-manifest.json"), "w"), indent=1)
            json.dump({"actionId": i, "framesUsed": x["frames"], "loopFrames": x["frames"], "keyframes": {"start": 0, "peak": (rh.get("coverFrame") or 100) + 1, "end": x["frames"] - 1},
                       "flags": {"sampledOnly": False}, "fixture": True}, open(os.path.join(d, "packages", i, "package.json"), "w"), indent=1)
            lp = os.path.join(d, "packages", i, "v5-toon", "light", "loop.720.mp4")
            open(lp, "wb").write(b"fixture-light-" + tag + i.encode())
            if tag == b"good": want[i] = sha(lp)
        od = os.path.join(r, "media", "media", i, B.PACK); os.makedirs(od, exist_ok=True)
        col = f"0x{(37 * n + 40) % 256:02x}{(91 * n + 80) % 256:02x}{(13 * n + 121) % 256:02x}"
        ff("-f", "lavfi", "-i", f"color=c={col}:s=720x1440:d=0.1:r=30", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-frames:v", "2", os.path.join(od, f"{i}.rgb-alpha.mp4"))
        for kind, s_ in (("cover", 640), ("thumbnail", 192)):
            ff("-f", "lavfi", "-i", f"color=c={col}:s={s_}x{s_}", "-frames:v", "1", "-c:v", "libwebp", "-quality", "80", os.path.join(od, f"{i}.{kind}.alpha.webp"))
    return acts, want


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--keep")
    a = ap.parse_args()
    r = os.path.abspath(a.keep) if a.keep else tempfile.mkdtemp(prefix="vfx-pub-")
    os.makedirs(r, exist_ok=True)
    passed, failed = 0, []

    def check(name, cond, info=None):
        nonlocal passed
        if cond: passed += 1
        else: failed.append(f"{name}: {json.dumps(info, ensure_ascii=False)[:600] if info is not None else ''}")

    acts, want = fixture(r)
    from pathlib import Path
    rend = os.path.join(r, "render")
    done, pr = PF.adopt(Path(r, "sample"), want, acts, Path(rend))
    check("0 收包 21 个", len(done) == 21 and not pr, pr[:5])
    adopted = json.load(open(os.path.join(rend, "adopted.json"), encoding="utf-8"))["actions"]
    nb = sum(x["source"] == acts["render"] for x in acts["actions"])
    check("0 d5df52f 渲染源 9 片按 CRLF 检出收进、其余 12 片 LF", nb == 9 and all(adopted[x["id"]]["toonEol"] == ("crlf" if x["source"] == acts["render"] else "lf")
                                                         for x in acts["actions"]), {k: v.get("toonEol") for k, v in adopted.items()})
    check("0 干扰尝试没被选中", all(v["attempt"].endswith("a1good") for v in adopted.values()))
    done2, pr2 = PF.adopt(Path(r, "sample"), want, acts, Path(rend))
    check("0 续跑跳过", len(done2) == 21 and not pr2, pr2[:5])
    x0 = acts["actions"][0]; x9 = next(x for x in acts["actions"] if x["kind"] == "toonOnly")
    xn = next(x for x in acts["actions"] if not x["crotchFix"]["version"])
    xb = next(x for x in acts["actions"] if x["source"] == acts["render"])
    _, _, old_shas = toon_variants(acts)
    for nm, x, mut in (("toon-r6 SHA 不对", x9, lambda m: m["rendererSha256"].update({"tools/v5/runtime/toon-r6.js": "0" * 64})),
                       ("d5df52f 源片用了 db7454d 旧 toon-r6（检出一）", xb, lambda m: m["rendererSha256"].update({TOON: old_shas[0]})),
                       ("d5df52f 源片用了 db7454d 旧 toon-r6（检出二）", xb, lambda m: m["rendererSha256"].update({TOON: old_shas[1]})),
                       ("toonOnly 片用了 db7454d 旧 toon-r6", x9, lambda m: m["rendererSha256"].update({TOON: old_shas[0]})),
                       ("裆部补丁不对", xn, lambda m: m["v5"].update({"crotchFix": {"version": "r2", "patchSha256": "x"}}))):
        mp = os.path.join(r, "sample", "_attempts", x["id"], "a1good", "masters", x["id"], "layer-manifest.json")
        bk = open(mp, "rb").read(); m = json.loads(bk); mut(m); json.dump(m, open(mp, "w"))
        try:
            _, prn = PF.adopt(Path(r, "sample"), want, acts, Path(r, "neg-adopt-" + x["id"]))
            check("0 " + nm + " → 收不进", any(x["id"] in p for p in prn), prn[:3])
        finally: open(mp, "wb").write(bk)
    head = subprocess.run(["git", "rev-parse", "HEAD"], cwd=ROOT, capture_output=True, text=True).stdout.strip()
    out = os.path.join(r, "pack")
    args = ["tools/vision-fix-r1/publish/build_r2_v25.py", "--out", out, "--source-commit", head, "--render-root", rend,
            "--media-root", os.path.join(r, "media"), "--release", "test_publish 小样（不是真放行）"]
    rc, j = run(*args)
    check("1 定稿构建", rc == 0 and j.get("ok"), j)
    V = "tools/vision-fix-r1/publish/verify_vfx_media.py"
    if rc == 0:
        cat = json.load(open(os.path.join(out, "catalog.json"), encoding="utf-8"))
        base = json.load(open(os.path.join(HERE, "base-r2-v24", "catalog.json"), encoding="utf-8"))
        same = sum(1 for x, y in zip(cat["actions"], base["actions"]) if x == y)
        check("1 未改 264 个逐字节相同", same == 264 and len(cat["actions"]) == 285, {"same": same})
        plan = json.load(open(os.path.join(out, "plan.json"), encoding="utf-8"))
        nv = j.get("voiceFiles")
        check("1 上传清单 = 63 成片 + 4 目录（无新语音）", len(plan) == 63 + 4 and j.get("mediaFiles") == 63 and nv == 0, {"plan": len(plan), "voice": nv})
        bb = {y["id"]: y for y in base["actions"]}
        check("1 名单 21 个语音 / voiceGuide 不变", all(x.get("voice") == bb[x["id"]].get("voice") and x.get("voiceGuide") == bb[x["id"]].get("voiceGuide")
                                                    for x in cat["actions"] if x["id"] in acts["renderOrder"]))
        fx = {x["id"] for x in acts["actions"] if x["kind"] == "fixed"}
        check("1 fixed 9 个配方指向 vision-fix-r1、toonOnly 12 个配方与 rhythm 不变",
              all((x["recipe"]["path"].startswith("catalog/production/vision-fix-r1/recipes/") if x["id"] in fx
                   else (x["recipe"] == bb[x["id"]]["recipe"] and x["rhythm"] == bb[x["id"]]["rhythm"]))
                  for x in cat["actions"] if x["id"] in acts["renderOrder"]) and len(fx) == 9 and len(acts["renderOrder"]) - len(fx) == 12)
        check("1 fixed 的 rhythm 键集合不变（不新增 coverFrame）", all(set(x["rhythm"]) == set(bb[x["id"]]["rhythm"]) for x in cat["actions"] if x["id"] in fx))
        check("1 plan 无渠道指针", not any(e["objectKey"].startswith("pack/channels/") for e in plan))
        check("1 channels 只有 dev", sorted(os.listdir(os.path.join(out, "channels"))) == ["dev.json", "dev.rollback.json"])
        rb = open(os.path.join(out, "channels", "dev.rollback.json"), "rb").read()
        check("1 回滚 = 线上 dev 原字节（r2-v24）", rb == gitbytes.blob(os.path.join(HERE, "base-r2-v24", "dev-pointer.json")) and json.loads(rb)["pack"] == "r2-v24")
        dv, d0 = json.load(open(os.path.join(out, "channels", "dev.json"))), json.loads(rb)
        rep = json.load(open(os.path.join(out, "report.json"), encoding="utf-8"))
        check("1 dev 指针只换 5 个键", {k: v for k, v in dv.items() if k not in ("pack", "catalog", "catalog_sha256", "catalog_bytes", "published_at")} ==
              {k: v for k, v in d0.items() if k not in ("pack", "catalog", "catalog_sha256", "catalog_bytes", "published_at")} and dv["pack"] == "r2-v25"
              and dv.get("plans") == d0.get("plans") and d0.get("plans") and dv.get("min_sdk") == d0.get("min_sdk")
              and dv["catalog_sha256"] == sha(os.path.join(out, "catalog.json")) and dv["catalog_bytes"] == os.path.getsize(os.path.join(out, "catalog.json")))
        check("1 名单 21 个成片都是 r2-v25 新键", all(f["path"].startswith(f"media/{x['id']}/r2-v25/") for x in cat["actions"] if x["id"] in acts["renderOrder"] for f in x["files"].values()))
        check("1 出处：toonOnly renderCommit = 归档源、toon = d5df52f", all(x["source"]["renderCommit"] == next(y for y in acts["actions"] if y["id"] == x["id"])["source"]
              and x["source"]["toon"]["commit"] == acts["render"] for x in cat["actions"] if x["id"] in acts["renderOrder"]))
        rc2, j2 = run(V, "local", os.path.join(out, "catalog.json"), "--media-root", os.path.join(r, "media"))
        check("2 verify local", rc2 == 0 and j2.get("ok") and j2.get("checked") == 63, j2)
        rc3, j3 = run(V, "--dry-run", os.path.join(out, "catalog.json"))
        check("2 verify --dry-run", rc3 == 0 and j3.get("ok"), j3)
        vid = os.path.join(r, "media", "media", acts["renderOrder"][0], "r2-v25", f"{acts['renderOrder'][0]}.rgb-alpha.mp4")
        bak = open(vid, "rb").read(); open(vid, "ab").write(b"\0")
        rc4, j4 = run(V, "local", os.path.join(out, "catalog.json"), "--media-root", os.path.join(r, "media"))
        check("3 改一个字节 → verify local 失败", rc4 != 0, j4); open(vid, "wb").write(bak)
        bad = os.path.join(r, "bad-catalog.json"); c2 = json.loads(json.dumps(cat))
        k = next(n for n, x in enumerate(c2["actions"]) if x["id"] not in acts["renderOrder"]); c2["actions"][k]["purpose"] += "x"
        json.dump(c2, open(bad, "w", encoding="utf-8"), ensure_ascii=False)
        rc5, j5 = run(V, "--dry-run", bad)
        check("3 未改动作被改 → verify 失败", rc5 != 0, j5)
        c3 = json.loads(json.dumps(cat)); k = next(n for n, x in enumerate(c3["actions"]) if x["id"] in acts["renderOrder"])
        c3["actions"][k]["voice"]["files"][0]["text"] += "x"; bad2 = os.path.join(r, "bad-catalog2.json")
        json.dump(c3, open(bad2, "w", encoding="utf-8"), ensure_ascii=False)
        rc6, j6 = run(V, "--dry-run", bad2)
        check("3 名单动作语音被改 → verify 失败", rc6 != 0, j6)
        check("1 report.json 记下放行", (rep.get("release") or {}).get("text") == "test_publish 小样（不是真放行）", rep.get("release"))
        nr = os.path.join(r, "norel"); shutil.copytree(out, nr)
        rj = json.load(open(os.path.join(nr, "report.json"), encoding="utf-8")); rj.pop("release", None)
        json.dump(rj, open(os.path.join(nr, "report.json"), "w", encoding="utf-8"), ensure_ascii=False)
        rc7, j7 = run(V, "absent", os.path.join(nr, "catalog.json"), "--plan", os.path.join(nr, "plan.json"), "--interval", "0")
        check("3 没有放行记录 → verify absent 拒绝", rc7 != 0 and j7.get("checked") == 0 and any("放行" in x for x in j7.get("problems", [])), j7)
    nro = os.path.join(r, "neg-norelease")
    rc8, j8 = run(*(args[:2] + [nro] + args[3:-2]))
    check("3 定稿不带 --release → 构建拒绝、不写文件", rc8 == 2 and j8.get("awaitingRelease") and not os.path.exists(nro), j8)
    def neg(name, path, mutate):
        b = open(path, "rb").read()
        try:
            mutate(path)
            rc, j = run(*(args[:2] + [os.path.join(r, "neg-" + name)] + args[3:]))
            check("3 " + name + " → 构建拒绝", rc != 0, j)
        finally:
            open(path, "wb").write(b)
    def mf(i): return os.path.join(rend, "masters", i, "layer-manifest.json")
    def edit(fn):
        def go(p):
            m = json.load(open(p)); fn(m); json.dump(m, open(p, "w"))
        return go
    neg("缺成片", os.path.join(r, "media", "media", x0["id"], "r2-v25", f"{x0['id']}.cover.alpha.webp"), lambda p: os.remove(p))
    neg("toon-r6 不是 d5df52f 版本", mf(x9["id"]), edit(lambda m: m["rendererSha256"].update({"tools/v5/runtime/toon-r6.js": "1" * 64})))
    neg("d5df52f 源片母帧是 db7454d 旧 toon-r6", mf(xb["id"]), edit(lambda m: m["rendererSha256"].update({TOON: old_shas[1]})))
    xr = next(x for x in acts["actions"] if x["crotchFix"]["version"])
    neg("应有裆部补丁却没有", mf(xr["id"]), edit(lambda m: m["v5"].pop("crotchFix")))
    neg("不该有裆部补丁却开了", mf(xn["id"]), edit(lambda m: m["v5"].update({"crotchFix": {"version": "r2", "patchSha256": xr["crotchFix"]["patchSha256"]}})))
    neg("裆部权重 SHA 不对", mf(xr["id"]), edit(lambda m: m["v5"]["crotchFix"].update({"patchSha256": "0" * 64})))
    neg("渲染器不是名单渲染器", mf(x0["id"]), edit(lambda m: m["v5"].update({"entry": "tools/v5/render-masters-v5-cf1.mjs"})))
    neg("toonOnly 时长变了", mf(x9["id"]), edit(lambda m: m.update({"durationSeconds": m["durationSeconds"] + 1})))
    neg("母帧配方不是名单配方", mf(x0["id"]), edit(lambda m: m["recipe"].update({"sha256": "0" * 64})))
    res = {"ok": not failed, "passed": passed, "failed": failed, "dir": r}
    if not a.keep: shutil.rmtree(r, ignore_errors=True)
    print(json.dumps(res, ensure_ascii=False))
    sys.exit(0 if not failed else 1)


if __name__ == "__main__": main()
