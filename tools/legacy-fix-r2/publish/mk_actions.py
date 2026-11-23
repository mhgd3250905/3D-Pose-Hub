#!/usr/bin/env python3
"""旧动作修复 r2 正式发布名单生成器（r2-v23 → r2-v24）。写 tools/legacy-fix-r2/publish/actions-r2.json，渲染机不用跑。

名单口径（hark-sk 2026-11-23 21:50 派单）：只替换 r2 周期改动过的动作 = tools/legacy-fix-r2/CLOSEOUT-r2.md §5 逐条表里
归类为「已修并有样片」或「已修无样片」的条目所涉及的动作（含只靠裆部补丁默认开修的 B 类）。判误报 / 接受现状 / 未进表的动作不换。
另加 EXTRA（hark-sk 2026-11-23 22:15 定法）：erectors-B 关补丁（crotchfix-off.json）、t-seated-straddle-lift-1leg r2s-straddle1（crotchfix-variants.json）。
两者都不在 CLOSEOUT「已修」名单里、配方 = 线上 r2-v23 同一配方，归 crotchOnly（只换裆部权重），listedBy 记派单；样片在 int 卡（RENDER 26ebc791）。
n-seated-squeeze 必须在名单里且走 r2s-squeeze（MUST_CROTCH 核对）。

每个动作记：
  - kind：fixed = 有 r2 目录配方（catalog/production/legacy-fix-r2/recipes/<id>.json，配方与线上不同）；
          crotchOnly = 没有 r2 配方，只靠渲染器默认开的裆部补丁（配方 = 线上 r2-v23 目录记录的同一配方，SHA 必须相同）。
  - recipe / recipeSha256（HEAD blob 原字节）、spec / specSha256Lf、线上 r2-v23 的配方与 spec。
  - renderer：样片卡用过的渲染器；没样片的按 spec 有 v5r2 → V5r2、线上出自 flare2 发布 → V5r2，否则 V5（V5r2 对不带 v5r2 的 spec 与 V5 渲染相同）。
  - crotchFix：按 tools/v5/crotchfix-default.mjs 同一优先级算出的版本（配方 v5CrotchFix > spec v5.crotchFix（本名单无）> 关闭名单 > 变体名单 > 默认 r2）
    和该版本权重文件的 SHA-256（母帧 manifest 的 v5.crotchFix.patchSha256 必须等于它）。
  - sample：spec 与某张样片卡（produce-r2-*.mjs）PLAN 里同一动作的 spec 相同的最后一张卡（卡名、RENDER、渲染器）；没有则 null。
    样片卡的 spec 在其 RENDER 提交里的 blob 必须与 HEAD 相同（specBlob），produce-final-r2 预检会再核一次。
用法：python3 tools/legacy-fix-r2/publish/mk_actions.py [--check]   （--check：只比对不写，名单与文件不同则退出码 1）
"""
import collections, hashlib, json, os, re, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
sys.path.insert(0, HERE)
import gitbytes  # noqa: E402

CLOSEOUT = "tools/legacy-fix-r2/CLOSEOUT-r2.md"
R2_RECIPES = "catalog/production/legacy-fix-r2/recipes"
BASE = os.path.join(HERE, "base-r2-v23", "catalog.json")
V5, V5R2 = "tools/v5/render-masters-v5.mjs", "tools/flare2-moves-r3/v5/render-masters-v5r2.mjs"
CARDS = ["b1", "b1hk", "b2", "b2b", "b2c", "b3a", "b3b", "b4", "b4b", "b4c", "int"]   # 时间顺序；同一 spec 取最后一张
FIXED_CLASSES = ("已修并有样片", "已修无样片")
EXTRA_BY = "hark-sk 2026-11-23 22:15"
EXTRA = {"erectors-B": "裆部补丁按动作关（crotchfix-off.json）：开 r2 鼓包 10.2 → 14.2 mm，关后 10.2 mm",
         "t-seated-straddle-lift-1leg": "裆部补丁变体 r2s-straddle1（crotchfix-variants.json）：鼓包 23.1 → 15.3 mm，臀部入垫 +7.6 → +1.0 mm"}
# 预期裆部补丁（版本, 来源）：名单生成时就核，不符拒绝
MUST_CROTCH = {"erectors-B": (False, "off-list"), "t-seated-straddle-lift-1leg": ("r2s-straddle1", "variant-list"),
               "n-seated-squeeze": ("r2s-squeeze", "variant-list")}
PATCHES = {"r1": "tools/v5/runtime/model/crotchfix-v5-r1.weights.json", "r2": "tools/v5/runtime/model/crotchfix-v5-r2.weights.json",
           "r2s-squeeze": "tools/v5/runtime/model/crotchfix-v5-r2s-squeeze.weights.json",
           "r2s-straddle1": "tools/v5/runtime/model/crotchfix-v5-r2s-straddle1.weights.json"}


def sha(b): return hashlib.sha256(b).hexdigest()
def git(*a): return subprocess.run(["git", *a], cwd=ROOT, capture_output=True, text=True).stdout.strip()


def closeout_rows():
    L = gitbytes.blob(CLOSEOUT).decode("utf-8").split("\n")
    s = L.index("## 5. 逐条 findings（282 条）"); e = next(i for i, l in enumerate(L) if l.startswith("## 6."))
    rows = []
    for l in L[s:e]:
        if re.match(r"\| \d+ \|", l):
            c = [x.strip() for x in l.strip().strip("|").split("|")]
            rows.append({"n": int(c[0]), "id": c[1], "cls": c[2], "level": c[3], "class": c[5]})
    if len(rows) != 282: raise SystemExit(f"CLOSEOUT §5 读出 {len(rows)} 条，应 282")
    return rows


def cards():
    out = {}
    for c in CARDS:
        p = f"tools/legacy-fix-r2/produce-r2-{c}.mjs"; src = gitbytes.blob(p).decode("utf-8")
        m = re.search(r"const RENDER='([0-9a-f]{40})'", src)
        if not m: raise SystemExit(f"{p} 没有 RENDER")
        plan = []
        for mm in re.finditer(r"\{id:'([^']+)',recipe:'([^']+)',spec:'([^']+)',renderer:(V5R2|V5CF|V5)\b", src):
            # b1hk 用 render-masters-v5-cf2 --crotchfix r2 出样片；正式发布一律用生产渲染器（V5 默认 r2 = 同一份补丁）
            plan.append({"id": mm.group(1), "recipe": mm.group(2), "spec": mm.group(3), "renderer": {"V5": V5, "V5R2": V5R2, "V5CF": V5}[mm.group(4)],
                         "sampleRenderer": mm.group(4)})
        if not plan: raise SystemExit(f"{p} 读不出 PLAN")
        out[c] = {"script": p, "render": m.group(1), "plan": plan}
    return out


def crotch(i, recipe):
    off = json.loads(gitbytes.blob("tools/v5/crotchfix-off.json"))["ids"]
    var = json.loads(gitbytes.blob("tools/v5/crotchfix-variants.json"))["ids"]
    if "v5CrotchFix" in recipe:
        v = recipe["v5CrotchFix"]; v = False if v in (False, "off") else v; by = "recipe"
    elif i in off: v, by = False, "off-list"
    elif i in var: v, by = var[i], "variant-list"
    else: v, by = "r2", "default"
    return {"version": v, "by": by, "patch": PATCHES[v] if v else None, "patchSha256": gitbytes.blob_sha(PATCHES[v]) if v else None}


def main():
    os.chdir(ROOT)
    rows = closeout_rows()
    base = json.load(open(BASE, encoding="utf-8")); live = {a["id"]: a for a in base["actions"]}
    by = collections.defaultdict(list)
    for r in rows: by[r["id"]].append(r)
    ids = sorted(i for i, v in by.items() if any(r["class"] in FIXED_CLASSES for r in v))
    closeout_ids = set(ids)
    for i in EXTRA:
        if i in closeout_ids: raise SystemExit(f"EXTRA {i} 已在 CLOSEOUT 已修名单里（不该再加）")
    ids = sorted(set(ids) | set(EXTRA))
    cs = cards()
    r2rec = {f[:-5] for f in os.listdir(R2_RECIPES) if f.endswith(".json")}
    acts, problems = [], []
    for i in ids:
        a = live.get(i)
        if a is None: problems.append(f"{i}: 不在线上 r2-v23"); continue
        lrp, lrs, lsp = a["recipe"]["path"], a["recipe"]["sha256"], a["source"]["spec"]["path"]
        if i in r2rec and i not in EXTRA:
            kind, rp = "fixed", f"{R2_RECIPES}/{i}.json"
        else:
            kind, rp = "crotchOnly", lrp
        rec = json.loads(gitbytes.blob(rp)); rs = gitbytes.blob_sha(rp)
        spec = rec.get("spec")
        if kind == "crotchOnly":
            if rs != lrs: problems.append(f"{i}: 裆部动作配方 {rp} 与线上记录 SHA 不同")
            if spec != lsp: problems.append(f"{i}: 裆部动作配方 spec {spec} ≠ 线上 {lsp}")
        elif rs == lrs and rp == lrp: problems.append(f"{i}: r2 配方与线上相同（不该算 fixed）")
        if not spec or not os.path.isfile(spec): problems.append(f"{i}: 缺 spec {spec}"); continue
        sb = gitbytes.blob(spec); slf = sha(sb.replace(b"\r\n", b"\n"))
        if kind == "fixed" and rec.get("specSha256Lf") not in (None, slf): problems.append(f"{i}: 配方 specSha256Lf 与 spec 不符")
        stext = sb.decode("utf-8", "replace")
        if re.search(r"crotchFix\s*:", stext): problems.append(f"{i}: spec 自带 v5.crotchFix（名单生成器未处理）")
        sample = None
        for c in CARDS:
            for e in cs[c]["plan"]:
                if e["id"] == i and e["spec"] == spec:
                    sample = {"card": c, "script": cs[c]["script"], "render": cs[c]["render"], "renderer": e["renderer"], "sampleRenderer": e["sampleRenderer"], "recipe": e["recipe"]}
        if sample:
            ob = git("rev-parse", "--verify", "-q", f"{sample['render']}:{spec}"); hb = git("rev-parse", f"HEAD:{spec}")
            sample["specBlob"] = hb
            if ob != hb: problems.append(f"{i}: spec 与样片卡 {sample['card']} RENDER 里的不同")
        has_r2 = bool(re.search(r"\bv5r2\b", stext))
        if sample: renderer, why = sample["renderer"], f"样片卡 {sample['card']}"
        elif has_r2: renderer, why = V5R2, "spec 有 v5r2"
        elif (a["source"].get("branch") or "").startswith("codex/flare2"): renderer, why = V5R2, "线上出自 " + a["source"]["branch"]
        else: renderer, why = V5, "默认 V5"
        if has_r2 and renderer != V5R2: problems.append(f"{i}: spec 有 v5r2 但渲染器是 V5")
        fr = [r for r in by[i] if r["class"] in FIXED_CLASSES]
        cfx = crotch(i, rec)
        if i in MUST_CROTCH and ((cfx["version"] or False), cfx["by"]) != MUST_CROTCH[i]:
            problems.append(f"{i}: 裆部补丁解析为 {cfx['version'] or 'off'}/{cfx['by']}，应 {MUST_CROTCH[i][0] or 'off'}/{MUST_CROTCH[i][1]}")
        if i in EXTRA and (not sample or sample["card"] != "int"): problems.append(f"{i}: 加单动作应在 int 样片卡里出过同一 spec 的样片")
        acts.append({"id": i, "kind": kind, "listedBy": EXTRA_BY if i in EXTRA else "CLOSEOUT-r2 §5",
                     **({"listedWhy": EXTRA[i]} if i in EXTRA else {}), "closeout": sorted({r["class"] for r in fr}), "findings": [r["n"] for r in fr],
                     "findingClasses": sorted({r["cls"] for r in fr}),
                     "recipe": rp, "recipeSha256": rs, "spec": spec, "specSha256Lf": slf,
                     "liveRecipe": lrp, "liveRecipeSha256": lrs, "liveSpec": lsp, "liveMediaRevision": a.get("mediaRevision"),
                     "renderer": renderer, "rendererWhy": why, "crotchFix": cfx, "sample": sample})
    order = [x["id"] for x in sorted(acts, key=lambda x: (x["kind"] != "fixed", x["id"]))]
    nf = sum(x["kind"] == "fixed" for x in acts); nc = len(acts) - nf
    not_listed = sorted(r2rec - set(ids))
    out = {"format": "legacy-fix-r2-publish-actions@1",
           "note": "旧动作修复 r2 正式发布（r2-v24）名单：CLOSEOUT-r2.md §5 里「已修并有样片」「已修无样片」涉及的动作。fixed = 有 r2 目录配方；"
                   "crotchOnly = 只靠裆部补丁（默认开 / 按动作关 / 变体；配方 = 线上 r2-v23 同一配方）。另加 erectors-B（关补丁）、t-seated-straddle-lift-1leg（r2s-straddle1）两个（hark-sk 2026-11-23 22:15，listedBy）。每个动作用 renderer 字段的生产渲染器、不传 --crotchfix（渲染器按"
                   " tools/v5/crotchfix-default.mjs 解析，crotchFix 字段是预期结果）。其余动作不渲染、目录逐字节沿用 r2-v23。由 mk_actions.py 生成。",
           "source": {"closeout": CLOSEOUT, "closeoutBlob": git("rev-parse", f"HEAD:{CLOSEOUT}"), "base": "r2-v23",
                      "baseCatalogSha256": sha(gitbytes.blob(os.path.relpath(BASE, ROOT)))},
           "counts": {"total": len(acts), "fixed": nf, "crotchOnly": nc, "withSample": sum(1 for x in acts if x["sample"]),
                      "closeout": sum(x["id"] in closeout_ids for x in acts), "extra": sum(x["id"] in EXTRA for x in acts),
                      "untouched": len(live) - len(acts), "actions": len(live),
                      "rendererV5R2": sum(x["renderer"] == V5R2 for x in acts),
                      "crotchFix": dict(collections.Counter(str(x["crotchFix"]["version"] or "off") for x in acts))},
           "r2RecipesNotListed": {i: sorted({r["class"] for r in by.get(i, [])}) or ["不在 §5"] for i in not_listed},
           "renderOrder": order, "actions": acts}
    for i in MUST_CROTCH:
        if i not in {x["id"] for x in acts}: problems.append(f"{i}: 不在名单里")
    if problems: print("\n".join(problems)); print(json.dumps({"ok": False, "problemCount": len(problems)}, ensure_ascii=False)); sys.exit(1)
    b = (json.dumps(out, ensure_ascii=False, indent=1) + "\n").encode()
    p = os.path.join(HERE, "actions-r2.json")
    if "--check" in sys.argv:
        same = os.path.isfile(p) and gitbytes.blob(p) == b
        print(json.dumps({"ok": same, "check": True, "counts": out["counts"]}, ensure_ascii=False)); sys.exit(0 if same else 1)
    open(p, "wb").write(b)
    print(json.dumps({"ok": True, "counts": out["counts"], "r2RecipesNotListed": out["r2RecipesNotListed"]}, ensure_ascii=False))


if __name__ == "__main__": main()
