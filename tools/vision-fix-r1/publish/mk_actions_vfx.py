#!/usr/bin/env python3
"""vision-fix-r1 正式发布（r2-v25）名单生成器：从 tools/vision-fix-r1/sample-plan.json（逐片配方、渲染源、渲染器、参数、帧数）
+ 线上 r2-v24 目录（base-r2-v24/catalog.json）+ 样片 QA（qa/vision-fix-r1-samples @ 25925ce7 的 qa.json）生成 actions-vfx.json。

  python tools/vision-fix-r1/publish/mk_actions_vfx.py          # 重新生成（沙箱；需要 d5df52f / db7454d / 81e8ce3 / c3ca614 / 69e9cd2 / 25925ce7 这些对象）
  python tools/vision-fix-r1/publish/mk_actions_vfx.py --check  # 只核对名单与当前提交一致（渲染机不用跑）

kind：
  fixed     9 个：vision-fix-r1 新配方 catalog/production/vision-fix-r1/recipes/<id>.json（渲染源 d5df52f）。
  toonOnly 12 个：docs/qa/vision-fix-r1/08-library.md 命中表；配方 = 线上 r2-v24 同一配方（SHA 相同），渲染源 = r2-v24 实际母版的归档提交
            （db7454d 或 81e8ce3），只把 tools/v5/runtime/toon-r6.js 换成 d5df52f 的版本（伸膝描边修订）。
crotchFix 预期：渲染器带 --crotchfix r2 / relaxed-hands（配方指定 r2）→ r2 + 该渲染源的权重 SHA；
  db7454d 的 V5 / V5r2 不带参数 → 渲染器默认解析，按 r2-v24 发布名单（codex/legacy-fix-r2-publish c3ca614 actions-r2.json）记录；
  d5df52f（main 系）的 V5 / V5r2 没有裆部补丁开关 → 母帧 manifest 里没有 crotchFix（absent）。
"""
import argparse, csv, hashlib, io, json, os, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
OUT = os.path.join(HERE, "actions-vfx.json")
BASE_RENDER = "d5df52f34cf57a68d21c08ec132792ce5c3c1f7f"      # vision-fix-r1 渲染内容 + toon-r6（样片卡同值）
PRODUCER = "545c2de825d2ea5356a7bd172c2077bde543d732"         # 样片调度脚本提交
SAMPLE_QA = "25925ce7183b7878905b79dbfb3376d4f89d949f"        # qa/vision-fix-r1-samples
R2_PUBLISH = "c3ca6145e8b7b3a01385b260e07d8b8e0e0576ac"       # r2-v24 发布名单
R1_PUBLISH = "69e9cd27"                                       # r2-v23 发布名单（81e8ce3 母版）
TOON = "tools/v5/runtime/toon-r6.js"
CF_R2 = "tools/v5/runtime/model/crotchfix-v5-r2.weights.json"
PLAN = "tools/vision-fix-r1/sample-plan.json"
# 渲染后改判「沿用」（2026-11-24 渲染机 G 步：E 步由已审样片成片包导出的三个文件与 r2-v24 旧片逐字节相同）。
# 这些动作照样在 renderOrder / actions 里（D 步收包、E 步导出都按 21 个做过），但 r2-v25 目录里与 r2-v24 逐字节相同、不上传。
UNCHANGED = {
    "h-good-morning": {
        "reason": "toon-r6 d5df52f 伸膝描边修订对这片没有像素影响：已审样片（新 toon-r6 渲染）导出的 rgb-alpha / cover / thumbnail 与 r2-v24 旧片逐字节相同，"
                  "所以不换片，r2-v24 目录条目逐字节沿用（线上像素 = 审过的样片像素）。",
        "pixelCheck": "docs/qa/vision-fix-r1/08-collateral.md：f72（命中区间内、紧挨 coverFrame 69）50 个命中顶点，修前/修后 0 像素变化，逐像素相同",
        "exportCheck": "渲染机 E 步（2026-11-24）：$R 里已审样片成片包导出的三个文件 SHA-256 = r2v24.files；build_r2_v25 定稿时再核（r2-v25 键下有这三个文件就必须与 r2-v24 逐字节相同）",
    },
}


def git(*a): return subprocess.check_output(["git", *a], cwd=ROOT)
def show(rev, p): return git("show", f"{rev}:{p}")
def sha(b): return hashlib.sha256(b).hexdigest()


def build():
    plan_raw = show("HEAD", PLAN)
    plan = json.loads(plan_raw)["actions"]
    base = {x["id"]: x for x in json.loads(show("HEAD", "tools/vision-fix-r1/publish/base-r2-v24/catalog.json"))["actions"]}
    qa = json.loads(show(SAMPLE_QA, "qa.json"))
    if qa["planSha256"] != sha(plan_raw): raise SystemExit("样片 QA 的 planSha256 与 sample-plan.json 不同")
    if qa["render"] != BASE_RENDER or qa["producer"] != PRODUCER: raise SystemExit("样片 QA 的 render / producer 与固定值不同")
    toon_sha = sha(show(BASE_RENDER, TOON))
    if qa["toonSha256"] != toon_sha: raise SystemExit("样片 QA 的 toonSha256 与 d5df52f toon-r6 不同")
    r2 = {x["id"]: x for x in json.loads(show(R2_PUBLISH, "tools/legacy-fix-r2/publish/actions-r2.json"))["actions"]}
    scan = list(csv.DictReader(io.StringIO(show(BASE_RENDER, "docs/qa/vision-fix-r1/08-library.csv").decode())))
    hits = {r["actionId"]: int(r["playbackFrames"]) for r in scan if int(r["eitherFrames"])}
    repairs = {os.path.basename(p)[:-5] for p in git("ls-tree", "-r", "--name-only", BASE_RENDER, "catalog/production/vision-fix-r1/recipes").decode().split()}
    if len(repairs) != 9 or len(hits) != 12 or repairs & set(hits): raise SystemExit("9 + 12 名单与冻结清单不符")
    out = []
    for a in plan:
        i, src = a["id"], a["source"]
        old = base[i]
        rb = show(src, a["recipe"]); rec = json.loads(rb)
        spec = rec["spec"]; spec_lf = sha(show(src, spec).replace(b"\r\n", b"\n"))
        if rec.get("specSha256Lf") not in (None, spec_lf): raise SystemExit(f"{i}: 配方 specSha256Lf 与 spec 不符")
        kind = "fixed" if i in repairs else "toonOnly"
        if kind == "fixed":
            if src != BASE_RENDER or sha(rb) == old["recipe"]["sha256"]: raise SystemExit(f"{i}: 修复配方应来自 d5df52f 且与 r2-v24 不同")
        else:
            if (a["recipe"], sha(rb)) != (old["recipe"]["path"], old["recipe"]["sha256"]): raise SystemExit(f"{i}: toonOnly 配方与 r2-v24 不同")
            if a["frames"] != hits[i] or a["frames"] != old["rhythm"]["frames"]: raise SystemExit(f"{i}: 帧数与 08 命中表 / r2-v24 不同")
            if old["source"].get("renderCommit") != src: raise SystemExit(f"{i}: 渲染源 {src[:7]} ≠ r2-v24 母版 {old['source'].get('renderCommit')}")
        args = list(a["args"])
        if "--crotchfix" in args or a["renderer"].endswith("relaxed-hands-r1.mjs"):
            v = args[args.index("--crotchfix") + 1] if "--crotchfix" in args else (rec.get("v5NativeHand") or {}).get("crotchFix")
            if v != "r2": raise SystemExit(f"{i}: 裆部补丁 {v} ≠ r2")
            cf = {"version": "r2", "by": "cli" if "--crotchfix" in args else "recipe", "patch": CF_R2, "patchSha256": sha(show(src, CF_R2))}
        elif src == BASE_RENDER or src.startswith("81e8ce3"):
            cf = {"version": None, "by": "absent", "note": "该渲染源的 V5/V5r2 没有裆部补丁开关，母帧 v5 里没有 crotchFix 键"}
        else:
            w = r2[i]["crotchFix"]
            if r2[i]["renderer"] != a["renderer"]: raise SystemExit(f"{i}: 渲染器与 r2-v24 名单不同")
            if w["version"] and w["patchSha256"] != sha(show(src, w["patch"])): raise SystemExit(f"{i}: r2-v24 名单权重 SHA 与 {src[:7]} 不同")
            cf = {"version": w["version"], "by": w["by"], "patch": w.get("patch"), "patchSha256": w.get("patchSha256")}
        prev_cf = (r2.get(i) or {}).get("crotchFix")
        out.append({
            "id": i, "kind": kind, "source": src, "renderer": a["renderer"], "args": args, "frames": a["frames"],
            "recipe": a["recipe"], "recipeSha256": sha(rb), "spec": spec, "specSha256Lf": spec_lf,
            "crotchFix": cf, "toonSha256": toon_sha,
            "sample": {"sha256": qa["actions"][i]["sha256"], "seconds": qa["actions"][i]["seconds"], "qa": SAMPLE_QA},
            "prev": {"mediaRevision": old["mediaRevision"], "recipe": old["recipe"]["path"], "recipeSha256": old["recipe"]["sha256"],
                     "renderCommit": old["source"].get("renderCommit"), "spec": old["source"]["spec"]["path"],
                     "crotchFix": (prev_cf or {}).get("version") if prev_cf else ("r2" if old["source"].get("renderCommit", "").startswith("81e8ce3") else None),
                     "rhythm": {k: old["rhythm"].get(k) for k in ("fps", "frames", "durationSeconds", "coverFrame")}},
            "scanHitFrames": hits.get(i)})
    order = [x["id"] for x in out]
    byid = {x["id"]: x for x in out}
    unchanged = []
    for i, u in UNCHANGED.items():
        x, old, row = byid[i], base[i], next(r for r in scan if r["actionId"] == i)
        if x["kind"] != "toonOnly": raise SystemExit(f"{i}: 只有 toonOnly 能改判沿用")
        old_toon = sha(show(old["source"]["renderCommit"], TOON))
        if old_toon == toon_sha: raise SystemExit(f"{i}: r2-v24 母版的 toon-r6 已是 d5df52f 版（不该出现）")
        unchanged.append({"id": i, "from": x["kind"], "reason": u["reason"],
                          "r2v24": {"mediaRevision": old["mediaRevision"], "renderCommit": old["source"]["renderCommit"], "mediaSet": old["source"].get("mediaSet"),
                                    "toonSha256": old_toon, "coverFrame": old["rhythm"].get("coverFrame"),
                                    "files": {k: {"path": f["path"], "bytes": f["bytes"], "sha256": f["sha256"]} for k, f in old["files"].items()}},
                          "sample": {"lightSha256": x["sample"]["sha256"], "toonSha256": toon_sha, "qa": SAMPLE_QA},
                          "scan": {"eitherFrames": int(row["eitherFrames"]), "leftRanges": row["leftRangesInclusive"], "rightRanges": row["rightRangesInclusive"]},
                          "pixelCheck": u["pixelCheck"], "exportCheck": u["exportCheck"]})
    replace = [i for i in order if i not in UNCHANGED]
    counts = {"total": len(out), "fixed": sum(x["kind"] == "fixed" for x in out), "toonOnly": sum(x["kind"] == "toonOnly" for x in out),
              "sources": {s[:7]: sum(x["source"] == s for x in out) for s in dict.fromkeys(x["source"] for x in out)},
              "renderers": {r: sum(x["renderer"] == r for x in out) for r in dict.fromkeys(x["renderer"] for x in out)},
              "crotchFix": {str(v): sum(str(x["crotchFix"]["version"]) + "/" + x["crotchFix"]["by"] == v for x in out)
                            for v in dict.fromkeys(str(x["crotchFix"]["version"]) + "/" + x["crotchFix"]["by"] for x in out)},
              "frames": sum(x["frames"] for x in out),
              "replaced": len(replace), "unchanged": len(unchanged),
              "replacedKinds": {k: sum(byid[i]["kind"] == k for i in replace) for k in ("fixed", "toonOnly")}}
    return {"format": "pose-hub-vision-fix-r1-publish-actions@1",
            "note": "vision-fix-r1 正式发布（r2-v25）名单：渲染 / 收包 / 导出 21 个（renderOrder；fixed 9 = vision-fix-r1 新配方，"
                    "toonOnly 12 = 08 全库扫描伸膝描边命中、只换 toon-r6）。逐片配方、渲染源、渲染器、参数以 tools/vision-fix-r1/sample-plan.json 为准。"
                    "其中 unchanged 1 个（h-good-morning）新渲染与 r2-v24 逐字节相同，改判沿用；r2-v25 = r2-v24 原样只换 replaceOrder 20 个动作的成片"
                    "（video/cover/thumbnail）。文字、语音、其余 265 个动作不动。",
            "render": BASE_RENDER, "producer": PRODUCER, "samplePlanSha256": sha(plan_raw), "sampleQa": SAMPLE_QA, "toon": TOON, "toonSha256": toon_sha,
            "renderOrder": order, "replaceOrder": replace, "unchanged": unchanged, "counts": counts, "actions": out}


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--check", action="store_true")
    a = ap.parse_args()
    data = build()
    b = (json.dumps(data, ensure_ascii=False, indent=1) + "\n").encode()
    if a.check:
        ok = os.path.isfile(OUT) and open(OUT, "rb").read().replace(b"\r\n", b"\n") == b
        print(json.dumps({"ok": ok, "check": True, "counts": data["counts"]}, ensure_ascii=False)); sys.exit(0 if ok else 1)
    open(OUT, "wb").write(b)
    print(json.dumps({"ok": True, "out": os.path.relpath(OUT, ROOT), "counts": data["counts"]}, ensure_ascii=False))


if __name__ == "__main__": main()
