#!/usr/bin/env python3
"""build_r2_v24.py / verify_lfx2_media.py 的沙箱端到端自测（小样数据，不联网，不上传，不碰线上指针）。照抄 tools/legacy-fix-publish/test_publish.py（r2-v23）。

    python3 tools/legacy-fix-r2/publish/test_publish.py [--keep <dir>]

生成名单 139 个动作的小样母帧清单 / 成片包 / 成片（ffmpeg 1 帧 720×1440 h264 + 640/192 webp，每个动作颜色不同；母帧的裆部补丁按名单 crotchFix），然后：
  1. 定稿构建 problemCount 0：285 个动作、不在名单的 146 个与 r2-v23 逐字节相同、417 成片 + 4 目录 = 上传清单（没有新语音）、
     plan.json 没有 pack/channels/ 键、channels/ 只有 dev.json + dev.rollback.json（回滚 = 线上 dev 原字节）、dev 指针除 5 个键外与线上相同（plans、min_sdk 原样）；
     139 个的语音 / voiceGuide 与 r2-v23 相同；
  2. verify local 全部通过；verify --dry-run 通过；
  3. 反例必须被拦下：缺一个成片 → 构建拒绝；母帧没开裆部补丁 → 构建拒绝；n-seated-squeeze 母帧用了普通 r2（应 r2s-squeeze）→ 构建拒绝；
     erectors-B 母帧开了 r2（应关）→ 构建拒绝；t-seated-straddle-lift-1leg 母帧用了普通 r2 或 r2s-squeeze（应 r2s-straddle1）→ 构建拒绝；
     定稿不带 --release（D 步后停顿点）→ 构建拒绝且不写文件；report.json 没有放行记录 → verify absent 拒绝（不联网）；
     裆部动作母帧时长变了 → 构建拒绝；母帧配方 SHA 不是名单配方 → 构建拒绝；导出文件改一个字节 → verify local 失败；
     目录里一个未改动作被改 → verify 失败；一个名单动作的语音被改 → verify 失败。
最后一行打印 JSON {"ok", "passed", "failed": [...]}；全部通过退出码 0。
"""
import argparse, hashlib, json, math, os, shutil, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
sys.path.insert(0, HERE)
import build_r2_v24 as B  # noqa: E402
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


def fixture(r):
    acts = json.load(open(os.path.join(HERE, "actions-r2.json"), encoding="utf-8"))
    base = {x["id"]: x for x in json.load(open(os.path.join(HERE, "base-r2-v23", "catalog.json"), encoding="utf-8"))["actions"]}
    by = {x["id"]: x for x in acts["actions"]}
    for n, i in enumerate(acts["renderOrder"]):
        x = by[i]; rh = base[i]["rhythm"]; fps, dur, N = rh["fps"], rh["durationSeconds"], rh["frames"]
        frames = [{"frame": f, "time": f / fps, "endpoint": False, "pulse": round(0.5 - 0.5 * math.cos(f / N * 6.283), 4)} for f in range(N)]
        cf = x["crotchFix"]
        m = {"format": "fixture-layer-manifest", "id": i, "fps": fps, "durationSeconds": dur, "loopFrames": N, "complete": True,
             "profile": {"id": "v5"}, "skins": [{"id": "v5-toon"}], "recipe": {"path": x["recipe"], "sha256": gitbytes.blob_sha(x["recipe"])},
             "productionModel": {"profile": "training-human-v3-armfix", "version": "0.1.0-r2"},
             "v5": {"crotchFix": {"version": cf["version"], "by": cf["by"], "patch": cf["patch"], "patchSha256": cf["patchSha256"]} if cf["version"]
                    else {"version": False, "by": cf["by"]}}, "frames": frames, "fixture": True}
        for sub, name, obj in (("masters", "layer-manifest.json", m),
                               ("packages", "package.json", {"actionId": i, "loopFrames": N, "keyframes": {"start": 0, "peak": rh["coverFrame"], "end": N - 1},
                                                             "flags": {"sampledOnly": False}, "fixture": True})):
            d = os.path.join(r, "render", sub, i); os.makedirs(d, exist_ok=True)
            json.dump(obj, open(os.path.join(d, name), "w"), indent=1)
        od = os.path.join(r, "media", "media", i, B.PACK); os.makedirs(od, exist_ok=True)
        col = f"0x{(37 * n + 40) % 256:02x}{(91 * n + 80) % 256:02x}{(13 * n + 121) % 256:02x}"
        ff("-f", "lavfi", "-i", f"color=c={col}:s=720x1440:d=0.1:r=30", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-frames:v", "2", os.path.join(od, f"{i}.rgb-alpha.mp4"))
        for kind, s in (("cover", 640), ("thumbnail", 192)):
            ff("-f", "lavfi", "-i", f"color=c={col}:s={s}x{s}", "-frames:v", "1", "-c:v", "libwebp", "-quality", "80", os.path.join(od, f"{i}.{kind}.alpha.webp"))


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--keep")
    a = ap.parse_args()
    r = os.path.abspath(a.keep) if a.keep else tempfile.mkdtemp(prefix="lfx-pub-")
    os.makedirs(r, exist_ok=True)
    passed, failed = 0, []

    def check(name, cond, info=None):
        nonlocal passed
        if cond: passed += 1
        else: failed.append(f"{name}: {json.dumps(info, ensure_ascii=False)[:600] if info is not None else ''}")

    fixture(r)
    head = subprocess.run(["git", "rev-parse", "HEAD"], cwd=ROOT, capture_output=True, text=True).stdout.strip()
    out = os.path.join(r, "pack")
    args = ["tools/legacy-fix-r2/publish/build_r2_v24.py", "--out", out, "--source-commit", head, "--render-root", os.path.join(r, "render"),
            "--media-root", os.path.join(r, "media"), "--release", "test_publish 小样（不是真放行）"]
    rc, j = run(*args)
    check("1 定稿构建", rc == 0 and j.get("ok"), j)
    if rc == 0:
        cat = json.load(open(os.path.join(out, "catalog.json"), encoding="utf-8"))
        base = json.load(open(os.path.join(HERE, "base-r2-v23", "catalog.json"), encoding="utf-8"))
        acts = json.load(open(os.path.join(HERE, "actions-r2.json"), encoding="utf-8"))
        same = sum(1 for x, y in zip(cat["actions"], base["actions"]) if x == y)
        check("1 未改 146 个逐字节相同", same == 146 and len(cat["actions"]) == 285, {"same": same})
        plan = json.load(open(os.path.join(out, "plan.json"), encoding="utf-8"))
        nv = j.get("voiceFiles")
        check("1 上传清单 = 417 成片 + 4 目录（无新语音）", len(plan) == 417 + 4 and j.get("mediaFiles") == 417 and nv == 0, {"plan": len(plan), "voice": nv})
        bb = {y["id"]: y for y in base["actions"]}
        check("1 名单 139 个语音 / voiceGuide 不变", all(x.get("voice") == bb[x["id"]].get("voice") and x.get("voiceGuide") == bb[x["id"]].get("voiceGuide")
                                                     for x in cat["actions"] if x["id"] in acts["renderOrder"]))
        fx = {x["id"] for x in acts["actions"] if x["kind"] == "fixed"}
        check("1 fixed 89 个配方指向 r2 目录配方、crotchOnly 50 个配方不变",
              all((x["recipe"]["path"].startswith("catalog/production/legacy-fix-r2/recipes/") if x["id"] in fx else x["recipe"] == bb[x["id"]]["recipe"])
                  for x in cat["actions"] if x["id"] in acts["renderOrder"]) and len(fx) == 89 and len(acts["renderOrder"]) - len(fx) == 50)
        check("1 plan 无渠道指针", not any(e["objectKey"].startswith("pack/channels/") for e in plan))
        check("1 channels 只有 dev", sorted(os.listdir(os.path.join(out, "channels"))) == ["dev.json", "dev.rollback.json"])
        rb = open(os.path.join(out, "channels", "dev.rollback.json"), "rb").read()
        check("1 回滚 = 线上 dev 原字节", rb == gitbytes.blob(os.path.join(HERE, "base-r2-v23", "dev-pointer.json")))
        dv, d0 = json.load(open(os.path.join(out, "channels", "dev.json"))), json.loads(rb)
        rep = json.load(open(os.path.join(out, "report.json"), encoding="utf-8"))
        check("1 dev 指针只换 5 个键", {k: v for k, v in dv.items() if k not in ("pack", "catalog", "catalog_sha256", "catalog_bytes", "published_at")} ==
              {k: v for k, v in d0.items() if k not in ("pack", "catalog", "catalog_sha256", "catalog_bytes", "published_at")} and dv["pack"] == "r2-v24"
              and dv.get("plans") == d0.get("plans") and d0.get("plans") and dv.get("min_sdk") == d0.get("min_sdk")
              and dv["catalog_sha256"] == sha(os.path.join(out, "catalog.json")) and dv["catalog_bytes"] == os.path.getsize(os.path.join(out, "catalog.json")))
        check("1 名单 139 个成片都是 r2-v24 新键", all(f["path"].startswith(f"media/{x['id']}/r2-v24/") for x in cat["actions"] if x["id"] in acts["renderOrder"] for f in x["files"].values()))
        rc2, j2 = run("tools/legacy-fix-r2/publish/verify_lfx2_media.py", "local", os.path.join(out, "catalog.json"), "--media-root", os.path.join(r, "media"))
        check("2 verify local", rc2 == 0 and j2.get("ok") and j2.get("checked") == 417, j2)
        rc3, j3 = run("tools/legacy-fix-r2/publish/verify_lfx2_media.py", "--dry-run", os.path.join(out, "catalog.json"))
        check("2 verify --dry-run", rc3 == 0 and j3.get("ok"), j3)
        # 反例：导出文件改一个字节
        vid = os.path.join(r, "media", "media", acts["renderOrder"][0], "r2-v24", f"{acts['renderOrder'][0]}.rgb-alpha.mp4")
        bak = open(vid, "rb").read(); open(vid, "ab").write(b"\0")
        rc4, j4 = run("tools/legacy-fix-r2/publish/verify_lfx2_media.py", "local", os.path.join(out, "catalog.json"), "--media-root", os.path.join(r, "media"))
        check("3 改一个字节 → verify local 失败", rc4 != 0, j4); open(vid, "wb").write(bak)
        # 反例：目录里未改动作被改
        bad = os.path.join(r, "bad-catalog.json"); c2 = json.loads(json.dumps(cat))
        k = next(n for n, x in enumerate(c2["actions"]) if x["id"] not in acts["renderOrder"]); c2["actions"][k]["purpose"] += "x"
        json.dump(c2, open(bad, "w", encoding="utf-8"), ensure_ascii=False)
        rc5, j5 = run("tools/legacy-fix-r2/publish/verify_lfx2_media.py", "--dry-run", bad)
        check("3 未改动作被改 → verify 失败", rc5 != 0, j5)
        c3 = json.loads(json.dumps(cat)); k = next(n for n, x in enumerate(c3["actions"]) if x["id"] in acts["renderOrder"])
        c3["actions"][k]["voice"]["files"][0]["text"] += "x"; bad2 = os.path.join(r, "bad-catalog2.json")
        json.dump(c3, open(bad2, "w", encoding="utf-8"), ensure_ascii=False)
        rc6, j6 = run("tools/legacy-fix-r2/publish/verify_lfx2_media.py", "--dry-run", bad2)
        check("3 名单动作语音被改 → verify 失败", rc6 != 0, j6)
        check("1 report.json 记下放行", (rep.get("release") or {}).get("text") == "test_publish 小样（不是真放行）", rep.get("release"))
        check("1 加单两个动作在目录里换片、裆部原因对", all(x["mediaRevision"] == "r2-v24" for x in cat["actions"] if x["id"] in ("erectors-B", "t-seated-straddle-lift-1leg"))
              and "按动作关" in next(x for x in cat["actions"] if x["id"] == "erectors-B")["repairReason"]
              and "crotchfix-v5-r2s-straddle1" in next(x for x in cat["actions"] if x["id"] == "t-seated-straddle-lift-1leg")["repairReason"])
        # 反例：没有放行记录 → verify absent 拒绝（plan 清空，不发任何请求）
        nr = os.path.join(r, "norel"); shutil.copytree(out, nr)
        rj = json.load(open(os.path.join(nr, "report.json"), encoding="utf-8")); rj.pop("release", None)
        json.dump(rj, open(os.path.join(nr, "report.json"), "w", encoding="utf-8"), ensure_ascii=False)
        rc7, j7 = run("tools/legacy-fix-r2/publish/verify_lfx2_media.py", "absent", os.path.join(nr, "catalog.json"), "--plan", os.path.join(nr, "plan.json"), "--interval", "0")
        check("3 没有放行记录 → verify absent 拒绝", rc7 != 0 and j7.get("checked") == 0 and any("放行" in x for x in j7.get("problems", [])), j7)
    # 反例：定稿不带 --release → 退出码 2、不写文件
    nro = os.path.join(r, "neg-norelease")
    rc8, j8 = run(*(args[:2] + [nro] + args[3:-2]))
    check("3 定稿不带 --release → 构建拒绝、不写文件", rc8 == 2 and j8.get("awaitingRelease") and not os.path.exists(nro), j8)
    # 反例（每个都用新 out 目录，改完复原）
    def neg(name, path, mutate):
        b = open(path, "rb").read()
        try:
            mutate(path)
            rc, j = run(*(args[:2] + [os.path.join(r, "neg-" + name)] + args[3:]))
            check("3 " + name + " → 构建拒绝", rc != 0, j)
        finally:
            open(path, "wb").write(b)
    acts = json.load(open(os.path.join(HERE, "actions-r2.json"), encoding="utf-8"))
    i0 = acts["renderOrder"][0]; ic = next(x["id"] for x in acts["actions"] if x["kind"] == "crotchOnly")
    neg("缺成片", os.path.join(r, "media", "media", i0, "r2-v24", f"{i0}.cover.alpha.webp"), lambda p: os.remove(p))
    def no_cf(p):
        m = json.load(open(p)); m["v5"]["crotchFix"] = {"version": False, "by": "cli"}; json.dump(m, open(p, "w"))
    neg("母帧没开裆部补丁", os.path.join(r, "render", "masters", i0, "layer-manifest.json"), no_cf)
    r2 = next(x for x in acts["actions"] if x["crotchFix"]["version"] == "r2")["crotchFix"]
    def plain_r2(p):
        m = json.load(open(p)); m["v5"]["crotchFix"] = {"version": "r2", "by": "default", "patch": r2["patch"], "patchSha256": r2["patchSha256"]}; json.dump(m, open(p, "w"))
    neg("n-seated-squeeze 用了普通 r2", os.path.join(r, "render", "masters", "n-seated-squeeze", "layer-manifest.json"), plain_r2)
    neg("erectors-B 母帧开了 r2（应关补丁）", os.path.join(r, "render", "masters", "erectors-B", "layer-manifest.json"), plain_r2)
    neg("t-seated-straddle-lift-1leg 用了普通 r2（应 r2s-straddle1）", os.path.join(r, "render", "masters", "t-seated-straddle-lift-1leg", "layer-manifest.json"), plain_r2)
    sq = next(x for x in acts["actions"] if x["id"] == "n-seated-squeeze")["crotchFix"]
    def squeeze(p):
        m = json.load(open(p)); m["v5"]["crotchFix"] = {"version": "r2s-squeeze", "by": "variant-list", "patch": sq["patch"], "patchSha256": sq["patchSha256"]}; json.dump(m, open(p, "w"))
    neg("t-seated-straddle-lift-1leg 用了 r2s-squeeze（应 r2s-straddle1）", os.path.join(r, "render", "masters", "t-seated-straddle-lift-1leg", "layer-manifest.json"), squeeze)
    st1 = next(x for x in acts["actions"] if x["id"] == "t-seated-straddle-lift-1leg")["crotchFix"]
    def straddle_wrong_sha(p):
        m = json.load(open(p)); m["v5"]["crotchFix"] = {"version": "r2s-straddle1", "by": "variant-list", "patch": st1["patch"], "patchSha256": "0" * 64}; json.dump(m, open(p, "w"))
    neg("t-seated-straddle-lift-1leg 权重 SHA 不对", os.path.join(r, "render", "masters", "t-seated-straddle-lift-1leg", "layer-manifest.json"), straddle_wrong_sha)
    def longer(p):
        m = json.load(open(p)); m["durationSeconds"] = m["durationSeconds"] + 1; json.dump(m, open(p, "w"))
    neg("裆部动作时长变了", os.path.join(r, "render", "masters", ic, "layer-manifest.json"), longer)
    def wrong_recipe(p):
        m = json.load(open(p)); m["recipe"]["sha256"] = "0" * 64; json.dump(m, open(p, "w"))
    neg("母帧配方不是名单配方", os.path.join(r, "render", "masters", i0, "layer-manifest.json"), wrong_recipe)
    res = {"ok": not failed, "passed": passed, "failed": failed, "dir": r}
    if not a.keep: shutil.rmtree(r, ignore_errors=True)
    print(json.dumps(res, ensure_ascii=False))
    sys.exit(0 if not failed else 1)


if __name__ == "__main__": main()
