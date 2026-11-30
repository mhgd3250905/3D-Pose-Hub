#!/usr/bin/env python3
"""r2-v40 发布工具自测（沙箱 / 渲染机都可跑；要 ffmpeg / ffprobe、Pillow；不联网、不写任何线上东西）。
用 r2-v39 真目录 + 伪造的候选成片目录（ffmpeg 生成 720×1440 h264 yuv420p 30 fps 240 帧视频、Pillow 生成 640 / 192 带 alpha webp）跑一遍：
  scan（s-pigeon 两版 → 歧义退出码 3）→ build --pick → verify local / absent / online（假线上目录 R40_ORIGIN）→ pointer prepare / gate / readback / rollback-verify / report；
  并逐个证明：名单外 261 个动作（含 breaking-airflare）逐字节 = r2-v39；名单内只在允许的路径上变；39 个条目换回 = r2-v39 原字节；semantic 原字节；
  负例：缺关墙边光成片、清单 SHA 不符、帧数不对、--pick 指错、输出目录有别的文件、视频 = 旧片、指针多改键。
  render-video（h-kneeling-pushup、abs-B、h-chair-sit-to-stand、h-band-face-pull 只换成片）：端到端里封面 / 缩略图沿用 r2-v39 描述符、不进 plan；
  另用 select() 直接复现渲染机 B 步实况（成片目录里的新封面 / 缩略图 = 现行 SHA）：render-video 通过；同样文件按 render 仍报「找不到完整的一组 … 已排除 2 个」；
  render-video 但封面与现行不同 → 报错；名单 mode / renderFiles / changes 与规则不符 → 报错。
测试模式用 R40_TEST=1 + R40_TEST_ACTIONS（把名单里的 pin / 清单 SHA 换成假文件的值；其余与正式名单逐字相同，本测试核对这一点）。
  python tools/r2-v40/publish/test_publish.py      → 最后一行 {"passed": N, "total": N, "failed": []}
"""
import copy, hashlib, json, os, shutil, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import common_r2v40 as K  # noqa: E402
import gitbytes  # noqa: E402

PY = sys.executable
FFMPEG = os.environ.get("FFMPEG", "ffmpeg")
RESULTS = []


def check(name, cond, detail=""):
    RESULTS.append((name, bool(cond), detail))
    print(("PASS " if cond else "FAIL ") + name + ("" if cond else f"  {str(detail)[:600]}"))


def run(args, env=None, cwd=None):
    e = dict(os.environ); e.update(env or {})
    e["PYTHONUTF8"] = "1"; e["PYTHONIOENCODING"] = "utf-8"
    r = subprocess.run([PY] + args, capture_output=True, text=True, encoding="utf-8", errors="replace", env=e, cwd=cwd or K.ROOT)
    last = r.stdout.strip().splitlines()[-1] if r.stdout.strip() else ""
    try: j = json.loads(last)
    except Exception: j = None
    return r.returncode, j, r.stdout + r.stderr


def sha(b): return hashlib.sha256(b).hexdigest()


def make_video(path, idx, frames=240):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    c = f"0x{(idx * 2654435761) % 0xFFFFFF:06x}"
    subprocess.run([FFMPEG, "-v", "error", "-y", "-f", "lavfi", "-i", f"color=c={c}:s=720x1440:r=30", "-frames:v", str(frames),
                    "-c:v", "libx264", "-preset", "ultrafast", "-pix_fmt", "yuv420p", "-threads", "1", path], check=True)


def make_webp(path, size, idx):
    from PIL import Image
    os.makedirs(os.path.dirname(path), exist_ok=True)
    im = Image.new("RGBA", (size, size), ((idx * 37) % 256, (idx * 91) % 256, (idx * 53) % 256, 200))
    im.putpixel((idx % size, (idx * 7) % size), (1, 2, 3, 0))
    im.save(path, "WEBP", quality=80)


def build_fixture(root, F):
    """伪造候选目录：首批在根下 <id>/，第二批 batch2/<id>/，重渲 batch2-rerender/<id>-wall-no-rim/；
    s-pigeon 两版（s-pigeon 原机位、s-pigeon-camera）；render-video 4 个只放成片；过头臂屈伸原版（被拒）+ 重渲子目录；封面提案两项在 batch2/candidate-media/<id>/；
    首批 manifest.json、第二批 SHA256SUMS.txt（重渲两项不在任何清单里，只靠 pin）。返回测试用名单（pin / 清单 SHA 换成假文件值）。"""
    T = copy.deepcopy(F)
    sums1, sums2 = [], []
    n = 0
    for e in T["actions"]:
        i = e["id"]
        if not e["renderFiles"]: continue
        dirs = []
        if e["batch"] == "batch1": dirs = [i]
        elif e["batch"] == "batch2": dirs = [f"batch2/candidate-media/{i}" if e["mode"] == "cover" else f"batch2/{i}"]
        else: dirs = [f"batch2-rerender/{i}-wall-no-rim"]
        if i == "s-pigeon": dirs = ["s-pigeon", "s-pigeon-camera"]   # = 渲染机实况：原机位 / 32.6° 低前斜
        if i == "h-db-overhead-triceps-extension": dirs = [i, f"{i}/rerender-head-clearance"]
        for d in dirs:
            for k in e["renderFiles"]:
                n += 1
                p = os.path.join(root, *d.split("/"), f"{i}.{K.KINDS[k]}")
                if k == "video": make_video(p, n)
                else: make_webp(p, K.SIZE[k][0], n)
                rel = f"{d}/{i}.{K.KINDS[k]}"
                h = sha(open(p, "rb").read())
                if rel.startswith("batch2/"): sums2.append(f"{h}  {rel[len('batch2/'):]}")
                elif not rel.startswith("batch2-rerender/"): sums1.append({"path": rel, "sha256": h})
        pin = e.get("pin")
        if pin:
            for k, pf in pin.get("files", {}).items():
                d = dirs[-1]
                b = open(os.path.join(root, *d.split("/"), f"{i}.{K.KINDS[k]}"), "rb").read()
                pf["sha256"] = sha(b)
                if "bytes" in pf: pf["bytes"] = len(b)
    # 一份「现行媒体对照」副本：同名但 SHA = r2-v39 旧值的文件要被排除（这里用名单把某项旧 SHA 换成假文件值来模拟）
    open(os.path.join(root, "manifest.json"), "w", encoding="utf-8").write(json.dumps({"outputs": sums1}, indent=1))
    open(os.path.join(root, "batch2", "SHA256SUMS.txt"), "w", encoding="utf-8").write("\n".join(sums2) + "\n")
    T["listings"] = [{"path": "manifest.json", "sha256": sha(open(os.path.join(root, "manifest.json"), "rb").read()), "what": "fixture"},
                     {"path": "batch2/SHA256SUMS.txt", "sha256": sha(open(os.path.join(root, "batch2", "SHA256SUMS.txt"), "rb").read()), "what": "fixture"}]
    return T


RV = ("h-kneeling-pushup", "abs-B", "h-chair-sit-to-stand", "h-band-face-pull")


def rv_select_tests(tmp, T2):
    """渲染机 B 步实况：batch1/<id>/ 里有新成片（≠ 现行）+ 新封面 / 缩略图（= r2-v39 现行 SHA）。
    这里把 4 个动作的 old.cover / old.thumbnail SHA 设成候选目录里那两张图的 SHA（只喂给 select()，不经 load_actions），逐项证明规则。"""
    import build_r2_v40 as BM
    root = os.path.join(tmp, "cand-rv"); os.makedirs(root)
    G = copy.deepcopy(T2); G["actions"] = [copy.deepcopy(e) for e in T2["actions"] if e["id"] in RV]
    outs = []
    for n, e in enumerate(G["actions"]):
        i = e["id"]
        for k in ("video", "cover", "thumbnail"):
            p = os.path.join(root, i, f"{i}.{K.KINDS[k]}")
            if k == "video": make_video(p, 7000 + n)
            else: make_webp(p, K.SIZE[k][0], 7000 + n * 3 + len(k))
            h = sha(open(p, "rb").read())
            if k != "video": e["old"][k]["sha256"] = h          # 「新封面 / 缩略图 = 现行」
            outs.append({"path": f"{i}/{i}.{K.KINDS[k]}", "sha256": h})
    open(os.path.join(root, "manifest.json"), "w", encoding="utf-8").write(json.dumps({"outputs": outs}, indent=1))
    G["listings"] = [{"path": "manifest.json", "sha256": sha(open(os.path.join(root, "manifest.json"), "rb").read()), "what": "fixture"}]
    G["optionalListingShas"] = {}
    # a) render-video：通过，只选成片，stillsKept 1 / 1
    pr, no = [], []
    ch, sc, amb = BM.select(root, copy.deepcopy(G), {}, pr, no, probe=False)
    check("select：render-video 4 个、成片目录里封面 / 缩略图 = 现行 SHA → 通过，只选 video",
          not pr and not amb and sorted(ch) == sorted(RV) and all(sorted(ch[i]) == ["video"] for i in RV)
          and all(sc[i]["stillsKept"] == {"cover": {"inVideoDir": 1, "sameAsCurrent": 1}, "thumbnail": {"inVideoDir": 1, "sameAsCurrent": 1}} for i in RV), (pr, amb, {i: sc[i].get("stillsKept") for i in sc}))
    # b) 同样的文件按 render（三样都换）→ 仍报「找不到完整的一组 … 已排除 2 个」（通用规则没放宽）
    H = copy.deepcopy(G)
    for e in H["actions"]: e["mode"] = "render"; e["renderFiles"] = ["video", "cover", "thumbnail"]
    pr, no = [], []
    ch, sc, amb = BM.select(root, H, {}, pr, no, probe=False)
    check("select：同样文件按 render → 4 个都报找不到完整的一组、已排除与现行同 SHA 的 2 个",
          not ch and len(pr) == 4 and all("找不到完整的一组" in x and "已排除与 r2-v39 现行同 SHA 的 2 个" in x for x in pr), pr)
    # c) render-video 但成片目录里的封面与现行不同 → 报错
    J = copy.deepcopy(G); J["actions"][0]["old"]["cover"]["sha256"] = "0" * 64
    pr, no = [], []
    ch, sc, amb = BM.select(root, J, {}, pr, no, probe=False)
    check("select：render-video 但成片目录里的封面 ≠ 现行 → 报错（只换成片的前提不成立）",
          len(pr) == 1 and J["actions"][0]["id"] + ".cover：mode render-video" in pr[0], pr)
    # d) render-video、成片目录里没有封面 / 缩略图 → 通过并记 note
    os.remove(os.path.join(root, "abs-B", "abs-B.cover.alpha.webp"))
    pr, no = [], []
    ch, sc, amb = BM.select(root, copy.deepcopy(G), {}, pr, no, probe=False)
    check("select：render-video 成片目录里没有封面 → 通过并记 note", not pr and "abs-B" in ch and any(x.startswith("abs-B.cover：成片目录") for x in no), (pr, no))


def strip_test(F):
    """名单去掉测试会替换的部分（pin 的 sha / bytes、listings），用来证明测试名单与正式名单其余逐字相同。"""
    G = copy.deepcopy(F); G.pop("listings", None)
    for e in G["actions"]:
        for pf in (e.get("pin") or {}).get("files", {}).values(): pf.pop("sha256", None); pf.pop("bytes", None)
    return G


def main():
    F = json.loads(gitbytes.blob(K.ACTIONS_FILE))
    base_raw = gitbytes.blob(os.path.join(K.BASE_DIR, "catalog.json"))
    base = json.loads(base_raw)
    tmp = tempfile.mkdtemp(prefix="r2v40-test-")
    try:
        root = os.path.join(tmp, "cand"); os.makedirs(os.path.join(root, "batch2"))
        T = build_fixture(root, F)
        check("测试名单除 pin / 清单外 = 正式名单", strip_test(T) == strip_test(F))
        # 再放一份「现行」副本：h-wall-straddle 的旧对象同名文件（SHA 改成名单旧值的方式模拟：把名单 old.sha 改成这个文件的 SHA）
        cur = os.path.join(root, "_current", "h-wall-straddle", "h-wall-straddle.rgb-alpha.mp4"); make_video(cur, 9999)
        for e in T["actions"]:
            if e["id"] == "h-wall-straddle": e["old"]["video"]["sha256"] = sha(open(cur, "rb").read())
        ta = os.path.join(tmp, "actions-test.json"); open(ta, "w", encoding="utf-8").write(json.dumps(T, ensure_ascii=False, indent=1))
        env = {"R40_TEST": "1", "R40_TEST_ACTIONS": ta}
        # 名单旧值被改的那项会在 build 里报「名单旧值 ≠ r2-v39」→ 用另一份名单只测排除逻辑；主流程用未改旧值的名单
        T2 = copy.deepcopy(T)
        for e in T2["actions"]:
            if e["id"] == "h-wall-straddle": e["old"]["video"]["sha256"] = next(x for x in F["actions"] if x["id"] == "h-wall-straddle")["old"]["video"]["sha256"]
        ta2 = os.path.join(tmp, "actions-main.json"); open(ta2, "w", encoding="utf-8").write(json.dumps(T2, ensure_ascii=False, indent=1))
        envm = {"R40_TEST": "1", "R40_TEST_ACTIONS": ta2}
        B = os.path.join(HERE, "build_r2_v40.py"); V = os.path.join(HERE, "verify_r2_v40.py"); P_ = os.path.join(HERE, "pointer_r2v40.py")
        commit = subprocess.run(["git", "rev-parse", "HEAD"], capture_output=True, text=True, encoding="utf-8", errors="replace", cwd=K.ROOT).stdout.strip()

        # 1) scan：s-pigeon 歧义
        rc, j, o = run([B, "scan", "--candidates", root], envm)
        check("scan 退出码 3（歧义）", rc == 3, o[-800:])
        check("scan 歧义只有 s-pigeon", j and j.get("ambiguous") == ["s-pigeon"], j)
        check("scan 已解析 37 个（要文件的 38 个 - s-pigeon）", j and j.get("resolvedCount") == 37, j)
        # 1b) 发布卡 B 步：带 --pick s-pigeon=s-pigeon-camera → 退出码 0、resolvedCount 38
        rc, j, o = run([B, "scan", "--candidates", root, "--pick", "s-pigeon=s-pigeon-camera"], envm)
        check("scan --pick s-pigeon=s-pigeon-camera 退出码 0、resolvedCount 38、无歧义", rc == 0 and j and j.get("resolvedCount") == 38 and j.get("ambiguous") == [] and j.get("problemCount") == 0, o[-800:])
        # 2) build 不带 pick → 3
        out = os.path.join(tmp, "P")
        rc, j, o = run([B, "build", "--candidates", root, "--out", out, "--source-commit", commit], envm)
        check("build 无 --pick 退出码 3、不写目录", rc == 3 and not os.path.exists(os.path.join(out, "catalog.json")), o[-500:])
        # 3) --pick 指错 → 1
        rc, j, o = run([B, "build", "--candidates", root, "--out", out, "--source-commit", commit, "--check-only", "--pick", "s-pigeon=nope"], envm)
        check("--pick 指错目录 → 退出码 1（找不到）", rc == 1 and "s-pigeon：在 batch1 下找不到" in o, o[-500:])
        # 4) check-only 通过
        pick = ["--pick", "s-pigeon=s-pigeon-camera"]
        rc, j, o = run([B, "build", "--candidates", root, "--out", out, "--source-commit", commit, "--check-only"] + pick, envm)
        check("build --check-only 通过且不写", rc == 0 and j and j["ok"] and not os.path.exists(out), o[-1500:])
        # 5) build
        rc, j, o = run([B, "build", "--candidates", root, "--out", out, "--source-commit", commit, "--published-at", "2026-11-30T16:00:00+08:00"] + pick, envm)
        check("build 通过", rc == 0 and j and j["ok"], o[-2500:])
        if not (j and j.get("ok")): raise SystemExit(1)
        check("build 数字：uploadFiles 108 / mediaFiles 104 / changed 39 / untouched 261 / revertEqualsPrev / modes",
              (j["uploadFiles"], j["mediaFiles"], j["changed"], j["untouched"], j["revertEqualsPrev"], j["modes"]) ==
              (108, 104, 39, 261, True, {"render": 32, "render-video": 4, "cover": 2, "metadata": 1}), j)
        check("build 报 testMode true（正式卡要求 false）", j.get("testMode") is True, j)
        cb = open(os.path.join(out, "catalog.json"), "rb").read(); cat = json.loads(cb)
        E = {e["id"]: e for e in F["actions"]}
        same = sum(1 for x, y in zip(cat["actions"], base["actions"]) if x["id"] not in E and K.dump(x) == K.dump(y))
        check("名单外 261 个动作逐字节 = r2-v39（独立重算）", same == 261, same)
        af = [x for x in cat["actions"] if x["id"] == K.AF][0]; afb = [x for x in base["actions"] if x["id"] == K.AF][0]
        check("breaking-airflare 逐字节不变（含 motionTrack）", K.dump(af) == K.dump(afb))
        bad = []
        for e in F["actions"]:
            x, y = cat["actions"][e["index"]], base["actions"][e["index"]]
            dp = sorted(K.diff_paths(x, y, set(e["changes"])))
            if dp != sorted(e["changes"]): bad.append((e["id"], dp))
        check("名单 39 个只在各自 changes 路径上变", not bad, bad[:5])
        check("h-bulgarian 只改 coverFrame 6→180、文件不变",
              cat["actions"][E["h-bulgarian"]["index"]]["rhythm"]["coverFrame"] == 180 and cat["actions"][E["h-bulgarian"]["index"]]["files"] == base["actions"][E["h-bulgarian"]["index"]]["files"])
        hf = cat["actions"][E["h-forward-lunge"]["index"]]; hfb = base["actions"][E["h-forward-lunge"]["index"]]
        check("h-forward-lunge 成片不变、封面 / 缩略图换 r2-v40、coverFrame 75",
              hf["files"]["video"] == hfb["files"]["video"] and hf["files"]["cover"]["path"] == "media/h-forward-lunge/r2-v40/h-forward-lunge.cover.alpha.webp" and hf["rhythm"]["coverFrame"] == 75
              and hf["source"] == hfb["source"] and hf["mediaRevision"] == hfb["mediaRevision"])
        badrv = []
        for i in RV:
            x, y = cat["actions"][E[i]["index"]], base["actions"][E[i]["index"]]
            ok = (x["files"]["cover"] == y["files"]["cover"] and x["files"]["thumbnail"] == y["files"]["thumbnail"]
                  and x["files"]["video"]["path"] == f"media/{i}/r2-v40/{i}.rgb-alpha.mp4" and x["files"]["video"]["sha256"] != y["files"]["video"]["sha256"]
                  and x["rhythm"] == y["rhythm"] and x["source"]["commit"] == K.HANDOFF_COMMIT and x["mediaRevision"] == "r2-v40" and x["revision"] == f"{i}-r2-v40"
                  and "封面 / 缩略图沿用 r2-v39 现行" in x["repairReason"])
            if not ok: badrv.append(i)
        check("render-video 4 个：只换成片 + 出处字段，封面 / 缩略图 = r2-v39 描述符原样、coverFrame 不变", not badrv, badrv)
        rec_ = json.load(open(os.path.join(out, "media-receipts.json"), encoding="utf-8"))
        check("media-receipts：render-video 4 个只有 video 一条（共 104 条）",
              len(rec_) == 104 and all(sorted(r["kind"] for r in rec_ if r["id"] == i) == ["video"] for i in RV), [(r["id"], r["kind"]) for r in rec_ if r["id"] in RV])
        sp = cat["actions"][E["s-pigeon"]["index"]]
        check("s-pigeon 取 --pick 那一版（s-pigeon-camera）", json.load(open(os.path.join(out, "report.json"), encoding="utf-8"))["scan"]["s-pigeon"]["chosen"]["video"]["rel"].startswith("s-pigeon-camera/"))
        check("render 项出处：source.commit = c88477c2、mediaRevision r2-v40、revision <id>-r2-v40",
              sp["source"]["commit"] == K.HANDOFF_COMMIT and sp["mediaRevision"] == "r2-v40" and sp["revision"] == "s-pigeon-r2-v40" and sp["source"]["spec"] == base["actions"][E["s-pigeon"]["index"]]["source"]["spec"])
        tr = json.load(open(os.path.join(out, "report.json"), encoding="utf-8"))["scan"]["h-db-overhead-triceps-extension"]["chosen"]
        check("过头臂屈伸取重渲子目录（按视频 SHA pin，封面同目录）", all(v["rel"].startswith("h-db-overhead-triceps-extension/rerender-head-clearance/") for v in tr.values()), tr)
        back = copy.deepcopy(cat)
        for e in F["actions"]: back["actions"][e["index"]] = base["actions"][e["index"]]
        for k in ("pack", "id", "sourceCommit", "previousPack"): back[k] = base[k]
        for k in K.MD_CHANGED: back["mediaDistribution"][k] = base["mediaDistribution"][k]
        check("39 个条目与顶层换回 = r2-v39 原字节（独立重算）", K.dump(back) == base_raw)
        check("semantic = r2-v39 原字节", open(os.path.join(out, "catalog", "catalog.json"), "rb").read() == gitbytes.blob(os.path.join(K.BASE_DIR, "catalog", "catalog.json")))
        plan = json.load(open(os.path.join(out, "plan.json"), encoding="utf-8"))
        check("plan.json：104 个 pack/r2-v1/media/<id>/r2-v40/ + 最后 4 个 pack/r2-v40/，无渠道键",
              len(plan) == 108 and all(e["objectKey"].startswith("pack/r2-v1/media/") and "/r2-v40/" in e["objectKey"] for e in plan[:104])
              and [e["objectKey"] for e in plan[104:]] == [f"pack/r2-v40/{n}" for n in ("catalog.json", "catalog/catalog.json", "report.json", "media-receipts.json")]
              and not any("channels" in e["objectKey"] for e in plan))
        pv = json.load(open(os.path.join(out, "pointer-preview.json"), encoding="utf-8")); d0 = json.loads(gitbytes.blob(os.path.join(K.LIVE_BEFORE, "dev-pointer.json")))
        check("指针预览只换 5 个键", sorted(k for k in pv if pv[k] != d0.get(k)) == sorted(K.PTR_CHANGED) and pv["catalog_sha256"] == sha(cb))
        # 6) verify local / absent / online
        rc, j, o = run([V, "local", os.path.join(out, "catalog.json")], envm)
        check("verify local 通过", rc == 0 and j and j["ok"], o[-1500:])
        jl = j
        origin = os.path.join(tmp, "origin")
        for ch, f in (("pack/channels/dev.json", "dev-pointer.json"), ("pack/channels/beta.json", "beta-pointer.json"), ("pack/channels/stable.json", "stable-pointer.json"),
                      ("pack/channels/af-plans/dev.json", "af-dev-pointer.json")):
            os.makedirs(os.path.dirname(os.path.join(origin, ch)), exist_ok=True)
            open(os.path.join(origin, ch), "wb").write(gitbytes.blob(os.path.join(K.LIVE_BEFORE, f)))
        os.makedirs(os.path.join(origin, "pack", "r2-v39", "catalog"))
        open(os.path.join(origin, "pack", "r2-v39", "catalog.json"), "wb").write(base_raw)
        open(os.path.join(origin, "pack", "r2-v39", "catalog", "catalog.json"), "wb").write(gitbytes.blob(os.path.join(K.BASE_DIR, "catalog", "catalog.json")))
        for key, src in ((K.PLANS_KEY, K.PLANS_SRC), ("pack/r2-v1/plan-voice/flare-plan-voice-r4/manifest.json", K.PV_MANIFEST), (K.AF_PLANS["objectKey"], K.AF_PLANS["repoPath"])):
            os.makedirs(os.path.dirname(os.path.join(origin, key)), exist_ok=True); open(os.path.join(origin, key), "wb").write(gitbytes.blob(src))
        envo = dict(envm, R40_ORIGIN=origin)
        snapf = os.path.join(tmp, "channels-before.json")
        rc, j, o = run([V, "snapshot", snapf, "--interval", "0", "--no-old"], envo)
        check("verify snapshot（假线上）通过并写文件", rc == 0 and j and j["ok"] and os.path.isfile(snapf), o[-800:])
        rc, j, o = run([V, "absent", os.path.join(out, "catalog.json"), "--plan", os.path.join(out, "plan.json"), "--interval", "0"], envo)
        check("verify local checked 110（semantic + plan 108 + AF 计划包）", jl and jl.get("checked") == 110, jl)
        check("verify absent 通过（108 个都不存在）", rc == 0 and j and j["checked"] == 108, o[-800:])
        for e in plan:   # 「上传」
            dst = os.path.join(origin, *e["objectKey"].split("/")); os.makedirs(os.path.dirname(dst), exist_ok=True); shutil.copyfile(e["source"], dst)
        rc, j, o = run([V, "absent", os.path.join(out, "catalog.json"), "--plan", os.path.join(out, "plan.json"), "--interval", "0"], envo)
        check("上传后 verify absent 拒绝", rc == 1, o[-300:])
        rc, j, o = run([V, "online", os.path.join(out, "catalog.json"), "--plan", os.path.join(out, "plan.json"), "--interval", "0", "--spot", "0", "--no-old"], envo)
        check("verify online 通过（108）", rc == 0 and j and j["checked"] == 108, o[-800:])
        # online 不带 --no-old：被替换 / 继续引用的 r2-v39 现行 117 个 + 沿用 3 + 抽查 6 动作 18 个 → 108 + 117 + 3 + 18 = 246（假线上放进这些对象的假字节，按基线描述的 SHA 核不过 → 只核计数与失败项都是旧对象）
        rc, j, o = run([V, "online", os.path.join(out, "catalog.json"), "--plan", os.path.join(out, "plan.json"), "--interval", "0"], envo)
        vo = json.load(open(os.path.join(out, "verify-online.json"), encoding="utf-8"))
        oldkeys = {k for k, _, _ in __import__("verify_r2_v40").old_objects(base, F)}
        spot = [x for x in base["actions"] if x["id"] not in set(E) | {K.AF}][:6]
        spotkeys = {base["mediaDistribution"]["objectKeyPrefix"] + f["path"] for y in spot for f in y["files"].values()}
        failed_keys = {r["objectKey"] for r in vo["rows"] if not r["ok"]}
        check("verify online 正式口径 checked 246 = 108 + 117 + 3 + 18（假线上没有旧对象，失败的只有 117 个现行 + 18 个抽查）",
              vo["checked"] == 246 and len(oldkeys) == 117 and failed_keys == oldkeys | spotkeys, (vo["checked"], len(oldkeys), len(failed_keys)))
        rc, j, o = run([V, "channels", os.path.join(out, "catalog.json"), "--before", snapf, "--interval", "0"], envo)
        check("verify channels 通过（指针未动）", rc == 0 and j and j["checked"] == 6, o[-800:])
        # 7) pointer：prepare / gate / 写 / readback / （模拟预检失败）rollback-verify / 再走一遍到 report
        V_ = os.path.join(tmp, "ptr")
        rc, j, o = run([P_, "prepare", "--out", V_, "--pack-dir", out, "--expect-sha", sha(cb), "--expect-bytes", str(len(cb)), "--published-at", "2026-11-30T16:30:00+08:00"], envo)
        check("pointer prepare 通过", rc == 0 and j and j["ok"], o[-1500:])
        newdev = open(os.path.join(V_, "channels", "dev.json"), "rb").read(); newaf = open(os.path.join(V_, "channels", "af-dev.json"), "rb").read()
        nd, na = json.loads(newdev), json.loads(newaf)
        check("新 dev / af-dev 只差 plans；pack r2-v40；beta/stable 不在产物里",
              {k: v for k, v in nd.items() if k != "plans"} == {k: v for k, v in na.items() if k != "plans"} and nd["pack"] == "r2-v40"
              and sorted(os.listdir(os.path.join(V_, "channels"))) == ["af-dev.json", "dev.json"])
        check("回滚文件 = r2-v39 原字节（d8dcc7d3 / 3fbc3fa0）",
              sha(open(os.path.join(V_, "rollback", "dev.json"), "rb").read()) == K.SRC_DEV_SHA and sha(open(os.path.join(V_, "rollback", "af-dev.json"), "rb").read()) == K.SRC_AFDEV_SHA)
        rc, j, o = run([P_, "gate", "af-dev", "--out", V_], envo)
        check("先切 af-dev 被拒（顺序）", rc == 2, o[-300:])
        rc, j, o = run([P_, "gate", "dev", "--out", V_], envo)
        check("gate dev 通过", rc == 0, o[-600:])
        open(os.path.join(origin, "pack", "channels", "dev.json"), "wb").write(newdev)
        rc, j, o = run([P_, "readback", "dev", "--out", V_], envo)
        check("readback dev 通过", rc == 0, o[-600:])
        logs = []
        for s_ in ("0.8.0", "1.0.1", "1.0.2", "1.0.3", "1.0.3-detail", "1.0.4"):
            lp = os.path.join(tmp, f"dev-{s_}.log"); open(lp, "w", encoding="utf-8").write("R40_PREFLIGHT {}\nsome tests failed\nFLUTTER_EXIT 1\n"); logs.append(lp)
        plogs = []
        for s_ in ("1.0.2", "1.0.3", "1.0.3-detail", "1.0.4"):
            lp = os.path.join(tmp, f"dev-plans-{s_}.log"); open(lp, "w", encoding="utf-8").write("PLANS40_PREFLIGHT {}\nFLUTTER_EXIT 1\n"); plogs.append(lp)
        rc, j, o = run([P_, "preflight", "dev", "--out", V_, "--log"] + logs + ["--plans-log"] + plogs, envo)
        check("预检日志不过 → 退出码 3（要回滚）", rc == 3, o[-300:])
        open(os.path.join(origin, "pack", "channels", "dev.json"), "wb").write(open(os.path.join(V_, "rollback", "dev.json"), "rb").read())
        rc, j, o = run([P_, "rollback-verify", "dev", "--out", V_], envo)
        check("rollback-verify dev 通过（= r2-v39 原字节）", rc == 0, o[-500:])
        rc, j, o = run([V, "channels", os.path.join(out, "catalog.json"), "--before", snapf, "--interval", "0"], envo)
        check("回滚后四个指针 = 快照原文", rc == 0, o[-300:])
        # 负例：输出目录里有别的文件 → build 拒绝
        stray = os.path.join(out, "media", "abs-A", "r2-v40", "x.mp4"); os.makedirs(os.path.dirname(stray)); open(stray, "wb").write(b"x")
        rc, j, o = run([B, "build", "--candidates", root, "--out", out, "--source-commit", commit] + pick, envm)
        check("输出 media 下有别的文件 → build 拒绝", rc != 0 and "不是本批新对象" in o, o[-300:])
        os.remove(stray)
        # 负例：缺关墙边光成片
        hv = os.path.join(root, "batch2-rerender", "hip-flexors-B-wall-no-rim", "hip-flexors-B.cover.alpha.webp")
        os.rename(hv, hv + ".bak")
        rc, j, o = run([B, "build", "--candidates", root, "--out", out, "--source-commit", commit, "--check-only"] + pick, envm)
        check("缺 hip-flexors-B 关边光封面 → 报错停止", rc == 1 and "hip-flexors-B" in o, o[-500:])
        os.rename(hv + ".bak", hv)
        # 负例：清单 SHA 不符
        s2 = os.path.join(root, "batch2", "SHA256SUMS.txt"); sv = open(s2, encoding="utf-8").read()
        first = sv.splitlines()[0]; open(s2, "w", encoding="utf-8").write(sv.replace(first, "0" * 64 + first[64:]))
        rc, j, o = run([B, "build", "--candidates", root, "--out", out, "--source-commit", commit, "--check-only"] + pick, envm)
        check("SHA256SUMS 被改 → 清单 SHA ≠ 交接记录 + 文件 SHA ≠ 清单", rc == 1 and "≠ 交接记录" in o and "≠ 清单" in o, o[-500:])
        open(s2, "w", encoding="utf-8").write(sv)
        # 负例：帧数不对（换一个 239 帧的视频，并同步清单）
        e0 = next(e for e in T2["actions"] if e["id"] == "n-leg-circles")
        vp = os.path.join(root, "n-leg-circles", "n-leg-circles.rgb-alpha.mp4"); vb = open(vp, "rb").read()
        make_video(vp, 4242, frames=239)
        m1 = json.load(open(os.path.join(root, "manifest.json"), encoding="utf-8")); m1o = copy.deepcopy(m1)
        for x in m1["outputs"]:
            if x["path"] == "n-leg-circles/n-leg-circles.rgb-alpha.mp4": x["sha256"] = sha(open(vp, "rb").read())
        open(os.path.join(root, "manifest.json"), "w", encoding="utf-8").write(json.dumps(m1, indent=1))
        T3 = copy.deepcopy(T2); T3["listings"][0]["sha256"] = sha(open(os.path.join(root, "manifest.json"), "rb").read())
        ta3 = os.path.join(tmp, "actions-frames.json"); open(ta3, "w", encoding="utf-8").write(json.dumps(T3, ensure_ascii=False))
        rc, j, o = run([B, "build", "--candidates", root, "--out", out, "--source-commit", commit, "--check-only"] + pick, {"R40_TEST": "1", "R40_TEST_ACTIONS": ta3})
        check("视频 239 帧 → 帧数 ≠ rhythm.frames", rc == 1 and "n-leg-circles.video：帧数 239" in o, o[-500:])
        open(vp, "wb").write(vb); open(os.path.join(root, "manifest.json"), "w", encoding="utf-8").write(json.dumps(m1o, indent=1)); del e0
        # 排除「现行」副本：名单旧 SHA = 某个同名文件 → 它被排除（build 会另报名单旧值 ≠ 目录，这里只看 scan 的排除计数）
        scf = os.path.join(tmp, "scan.json")
        rc, j, o = run([B, "scan", "--candidates", root, "--pick", "s-pigeon=s-pigeon-camera", "--report", scf], env)
        sc = json.load(open(scf, encoding="utf-8")) if os.path.isfile(scf) else {}
        hw = (sc.get("scan") or {}).get("h-wall-straddle") or {}
        check("与 r2-v39 现行同 SHA 的同名副本被排除", hw.get("excludedCurrent") == 1 and hw.get("status") == "ok", hw)
        # 负例：视频 = 旧片（把名单旧 SHA 设成候选视频 SHA → 候选被当作现行副本排除 → 找不到）
        T4 = copy.deepcopy(T2)
        e4 = next(e for e in T4["actions"] if e["id"] == "abs-B")
        e4["old"]["video"]["sha256"] = sha(open(os.path.join(root, "abs-B", "abs-B.rgb-alpha.mp4"), "rb").read())
        ta4 = os.path.join(tmp, "actions-old.json"); open(ta4, "w", encoding="utf-8").write(json.dumps(T4, ensure_ascii=False))
        rc, j, o = run([B, "build", "--candidates", root, "--out", out, "--source-commit", commit, "--check-only"] + pick, {"R40_TEST": "1", "R40_TEST_ACTIONS": ta4})
        check("候选视频 = r2-v39 旧片 → 不收（报找不到 / 名单旧值不符）", rc == 1 and "abs-B" in o, o[-400:])
        # render-video：直接调 build 的 select()，复现渲染机 B 步实况（4 个动作的成片目录里，新封面 / 缩略图 = r2-v39 现行 SHA）
        rv_select_tests(tmp, T2)
        # render-video 名单规则：mode / renderFiles / changes 不符 → load_actions 报错（scan 退出码 1）
        for lab, mut, want in (("renderFiles 三样", lambda e: e.__setitem__("renderFiles", ["video", "cover", "thumbnail"]), "renderFiles"),
                               ("changes 含 files.cover", lambda e: e["changes"].insert(1, "files.cover"), "changes"),
                               ("未知 mode", lambda e: e.__setitem__("mode", "render-stills"), "未知 mode")):
            T5 = copy.deepcopy(T2); mut(next(e for e in T5["actions"] if e["id"] == "abs-B"))
            ta5 = os.path.join(tmp, "actions-rv-bad.json"); open(ta5, "w", encoding="utf-8").write(json.dumps(T5, ensure_ascii=False))
            rc, j, o = run([B, "scan", "--candidates", root, "--pick", "s-pigeon=s-pigeon-camera"], {"R40_TEST": "1", "R40_TEST_ACTIONS": ta5})
            check(f"render-video 名单不合规则（{lab}）→ scan 退出码 1", rc == 1 and "abs-B" in o and want in o, o[-400:])
        # 正式名单 + 真实 c88477c2 配方 SHA（build 的 load_actions 已核；这里直接再核一次通过配方）
        badr = [e["id"] for e in F["actions"] if sha(gitbytes.blob(e["approvedRecipe"]["path"], K.HANDOFF_COMMIT)) != e["approvedRecipe"]["sha256"]]
        check("39 个通过配方在 c88477c2 的 SHA = 交接记录", not badr, badr)
        rim = {e["id"]: e["approvedRecipe"]["sha256"][:8] for e in F["actions"] if e["id"] in ("hip-flexors-B", "h-knee-wall-dorsiflexion-native")}
        check("两项关墙边光配方 = wall-rim-off 清单（2efd936d / de04eb85）", rim == {"hip-flexors-B": "2efd936d", "h-knee-wall-dorsiflexion-native": "de04eb85"}, rim)
    finally:
        if os.environ.get("R40_KEEP"): print("保留", tmp)
        else: shutil.rmtree(tmp, ignore_errors=True)
    failed = [n for n, ok, _ in RESULTS if not ok]
    print(json.dumps({"passed": len(RESULTS) - len(failed), "total": len(RESULTS), "failed": failed}, ensure_ascii=False))
    sys.exit(1 if failed else 0)


if __name__ == "__main__": main()
