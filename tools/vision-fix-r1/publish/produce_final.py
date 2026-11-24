#!/usr/bin/env python3
"""vision-fix-r1 正式发布（r2-v25）D 步：把 21 个动作的成片包收进 $R，出 QA 总览推孤立分支 qa/vision-fix-r1-publish，停在 awaiting-release（D′）。

为什么默认复用样片运行，不重渲（判断依据，卡里同样写明）：
  样片卡（docs/qa/vision-fix-r1/sample-card.md，调度 545c2de）对每个动作跑的就是生产流程本身：名单里的渲染源提交 + 渲染器 + 参数，
  `--size 1080 --frames all --profile tools/v5/profile-v5.json` 出全长母帧，再 `compose.py --profile tools/v5/profile-v5.json` 出完整成片包
  （与 r2-v24 正式渲染 produce-final-r2.mjs 同一 profile、同一 compose、同样 1080 / 30 fps / 全部循环帧）。
  samples\\<id>.720.mp4 只是成片包里的 light 720×720 预览，本身不是发布格式（发布 = 导出器从成片包 v5-toon 出的 720×1440 rgb-alpha mp4 +
  640 cover + 192 thumbnail webp）；但同一次运行的 _attempts\\<id>\\<尝试>\\packages\\<id>\\ 就是可导出的生产成片包。
  所以 D 步不重渲：逐个找出 light 预览 SHA-256 = 已审样片（qa/vision-fix-r1-samples @ 25925ce7 的 qa.json）的那次尝试，核对母帧出处，
  把成片包复制进 $R（样片目录只读，不改不删）。上线的像素 = hark-sk 看过的样片像素。
  任一动作找不到 / 核对不过 → 退出码 3，停下回报；hark-sk 决定后可用 --render（正式重渲，同一套渲染源/参数，写进新目录）再收。

  python -B tools/vision-fix-r1/publish/produce_final.py --dry-run      # 预检（沙箱也能跑；不读 F 盘、不联网写）
  python -B tools/vision-fix-r1/publish/produce_final.py                # D：从样片运行收 21 个成片包 → $R，出总览推 qa/vision-fix-r1-publish
  python -B tools/vision-fix-r1/publish/produce_final.py --overview-only   # 只重出 / 补推总览（不收包）
  python -B tools/vision-fix-r1/publish/produce_final.py --render [--resume]   # 仅 hark-sk 要求时：正式重渲 21 个（样片调度同一流程，新目录），再收进 $R

最后一行 JSON：ok、stage（awaiting-release）、adopted、qaBranch、qaCommit、overviewSha256、sameAsSampleOverview、report。
退出码：0 完成；1 预检/参数错误；3 有动作收不进（problems 里列出）；4 总览推送失败（成片包已收好，跑 --overview-only）。
"""
import argparse, glob, hashlib, json, os, shutil, subprocess, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
VFX = HERE.parent                      # tools/vision-fix-r1（样片调度 produce.py / render_samples.py / sample_qa.py）
REPO = HERE.parents[2]
sys.path.insert(0, str(VFX)); sys.path.insert(0, str(HERE))
ACTIONS = HERE / "actions-vfx.json"
SAMPLE_RUN = Path("F:/PoseHub-v3/runs/2026-11-24_vision-fix-r1_d5df52f")
OUT = Path("F:/PoseHub-v3/runs/2026-11-24_vision-fix-r1-final_d5df52f")
RENDER_RUN = Path("F:/PoseHub-v3/runs/2026-11-24_vision-fix-r1-final-render_d5df52f")
FINAL_SOURCES = Path("F:/PoseHub-v3/work/vision-fix-r1-final-sources")
QA_BRANCH = "qa/vision-fix-r1-publish"
QA_SCHEMA = "pose-hub-vision-fix-r1-publish-qa@1"
SAMPLE_OVERVIEW_SHA = "fe83026640bdc009a60c770ffbc65125aab1674f6576d40c9edff2d4f9fdfc1a"   # qa/vision-fix-r1-samples @ 25925ce7 overview.jpg
TOON = "tools/v5/runtime/toon-r6.js"
BLOB = "https://github.com/mhgd3250905/3D-Pose-Hub/blob/"


def out1(o, code=0):
    print(json.dumps(o, ensure_ascii=False), flush=True); sys.exit(code)


def git(*a, cwd=REPO): return subprocess.check_output(["git", *a], cwd=cwd)
def sha_bytes(b): return hashlib.sha256(b).hexdigest()


def sha_file(p):
    h = hashlib.sha256()
    with open(p, "rb") as f:
        for b in iter(lambda: f.read(1 << 20), b""): h.update(b)
    return h.hexdigest()


def jl(p):
    b = Path(p).read_bytes()
    for enc in ("utf-8-sig", "gbk"):
        try: return json.loads(b.decode(enc))
        except UnicodeDecodeError: continue
    raise ValueError(f"无法解码 {p}")


def write_json(p, o):
    t = Path(str(p) + ".tmp"); t.write_text(json.dumps(o, ensure_ascii=False, indent=1) + "\n", encoding="utf-8"); t.replace(p)


def load_plan():
    import gitbytes
    acts = json.loads(gitbytes.blob(str(ACTIONS)))
    sp = gitbytes.blob(str(VFX / "sample-plan.json"))
    if sha_bytes(sp) != acts["samplePlanSha256"]: raise ValueError("sample-plan.json 与名单 samplePlanSha256 不同")
    plan = {a["id"]: a for a in json.loads(sp)["actions"]}
    for x in acts["actions"]:
        p = plan.get(x["id"])
        if not p or any(p[k] != x[k] for k in ("source", "recipe", "renderer", "args", "frames")): raise ValueError(f"{x['id']}: 名单与 sample-plan.json 不同")
    if len(acts["actions"]) != 21 or set(plan) != set(acts["renderOrder"]): raise ValueError("名单不是 21 个 / 与 sample-plan 不同")
    return acts


def cf_ok(got, want):
    if not want.get("version"): return got is None or got is False or (isinstance(got, dict) and not got.get("version"))
    return isinstance(got, dict) and got.get("version") == want["version"] and got.get("patchSha256") == want["patchSha256"]


def toon_shas(acts):
    """名单 toon-r6（acts["render"] 里的 blob，SHA = acts["toonSha256"]）在 LF / CRLF 检出下可能记进母帧的 SHA 集合（见 gitbytes.eol_shas）。"""
    import gitbytes
    b = git("show", f"{acts['render']}:{TOON}")
    if sha_bytes(b) != acts["toonSha256"]: raise ValueError("名单 toonSha256 与渲染内容提交的 toon-r6 不同")
    return gitbytes.eol_shas(b)


def check_attempt(att, x, toon_ok=None):
    """一次尝试目录里的母帧 manifest + 成片包是否就是名单这一片（同 render_samples.py 的出处核对 + 裆部补丁 / 皮肤 / profile）。返回问题列表。
    toon_ok：可接受的 toon-r6 SHA 集合（= 名单 toon-r6 blob 的 LF / CRLF 两种检出）；None 时只认名单 LF SHA。"""
    i = x["id"]; pr = []
    toon_ok = toon_ok or {x["toonSha256"]}
    mf, pf = att / "masters" / i / "layer-manifest.json", att / "packages" / i / "package.json"
    if not mf.is_file() or not pf.is_file(): return [f"{i}: {att.name} 缺母帧 manifest 或 package.json"]
    m, pk = jl(mf), jl(pf)
    ent = m.get("frames") or []
    if not (m.get("complete") is True and m.get("size") == 1080 and m.get("fps") == 30 and m.get("actionId") == i): pr.append(f"{i}: 母帧 complete/size/fps/actionId 不符")
    if (m.get("v5") or {}).get("entry") != x["renderer"]: pr.append(f"{i}: 渲染器 {(m.get('v5') or {}).get('entry')} ≠ {x['renderer']}")
    if (m.get("recipe") or {}).get("path") != x["recipe"] or (m.get("recipe") or {}).get("sha256") != x["recipeSha256"]: pr.append(f"{i}: 母帧配方不是名单配方")
    if m.get("loopFrames") != x["frames"] or m.get("qaEndpointFrame") != x["frames"] or len(ent) != x["frames"] + 1: pr.append(f"{i}: 帧数不符")
    if (m.get("rendererSha256") or {}).get(TOON) not in toon_ok: pr.append(f"{i}: toon-r6 SHA 不是 d5df52f 的版本（LF / CRLF 检出都不符）")
    if (m.get("profile") or {}).get("id") != "v5": pr.append(f"{i}: profile 不是 v5")
    if [s.get("id") for s in m.get("skins", [{"id": "v5-toon"}])] != ["v5-toon"]: pr.append(f"{i}: 皮肤不是 v5-toon")
    if not cf_ok((m.get("v5") or {}).get("crotchFix"), x["crotchFix"]): pr.append(f"{i}: 裆部补丁与名单不同")
    if pk.get("actionId") != i or pk.get("framesUsed", pk.get("loopFrames")) != x["frames"]: pr.append(f"{i}: package.json actionId/帧数不符")
    if (pk.get("flags") or {}).get("sampledOnly"): pr.append(f"{i}: 成片包 sampledOnly")
    if not (att / "packages" / i / "v5-toon").is_dir(): pr.append(f"{i}: 成片包缺 v5-toon")
    return pr


def adopt(src_run, want, acts, out):
    """从 src_run 的 _attempts 收成片包到 out。want = {id: light 预览 SHA}。已收且一致的跳过（可续跑）。"""
    out.mkdir(parents=True, exist_ok=True)
    stf = out / "adopted.json"
    st = jl(stf) if stf.is_file() else {"sourceRun": str(src_run), "actions": {}}
    if st["sourceRun"] != str(src_run): raise ValueError(f"$R 里已有从 {st['sourceRun']} 收的包，不混收")
    problems, done = [], []
    tok = toon_shas(acts)
    for x in acts["actions"]:
        i = x["id"]; dst = out / "packages" / i
        rec = st["actions"].get(i)
        if rec and rec["lightSha256"] == want[i] and (dst / "v5-toon/light/loop.720.mp4").is_file() and \
           sha_file(dst / "v5-toon/light/loop.720.mp4") == want[i] and (out / "masters" / i / "layer-manifest.json").is_file():
            done.append(i); continue
        cands = sorted(p for p in glob.glob(str(src_run / "_attempts" / i / "*" / "packages" / i / "v5-toon" / "light" / "loop.720.mp4"))
                       if sha_file(p) == want[i])
        if not cands: problems.append(f"{i}: {src_run}\\_attempts 里找不到 light 预览 SHA = {want[i][:12]} 的尝试"); continue
        att = Path(cands[0]).parents[4]
        pr = check_attempt(att, x, tok)
        if pr: problems += pr; continue
        for d in (dst, out / "masters" / i):
            if d.exists(): shutil.rmtree(d)   # 只删 $R 里自己上次没收完的残留，不碰样片目录
        (out / "masters" / i).mkdir(parents=True)
        shutil.copy2(att / "masters" / i / "layer-manifest.json", out / "masters" / i / "layer-manifest.json")
        tmp = out / "packages" / (i + ".tmp")
        if tmp.exists(): shutil.rmtree(tmp)
        shutil.copytree(att / "packages" / i, tmp); tmp.replace(dst)
        if sha_file(dst / "v5-toon/light/loop.720.mp4") != want[i]: problems.append(f"{i}: 复制后 SHA 不符"); continue
        st["actions"][i] = {"attempt": str(att), "lightSha256": want[i], "source": x["source"], "renderer": x["renderer"],
                            "recipeSha256": x["recipeSha256"], "crotchFix": x["crotchFix"]["version"],
                            "toonEol": "lf" if jl(out / "masters" / i / "layer-manifest.json")["rendererSha256"][TOON] == acts["toonSha256"] else "crlf"}
        write_json(stf, st); done.append(i)
    return done, problems


def overview(out, acts, ids):
    import sample_qa as Q
    Q.QA_BRANCH, Q.QA_REF, Q.SCHEMA = QA_BRANCH, "refs/heads/" + QA_BRANCH, QA_SCHEMA
    (out / "samples").mkdir(exist_ok=True)
    for i in ids:
        s, d = out / "packages" / i / "v5-toon/light/loop.720.mp4", out / "samples" / f"{i}.720.mp4"
        if not d.is_file() or sha_file(d) != sha_file(s): shutil.copyfile(s, d)
    report = {"pack": "r2-v25", "render": acts["render"], "producer": acts["producer"], "planSha256": acts["samplePlanSha256"],
              "toonSha256": acts["toonSha256"], "sampleQa": acts["sampleQa"], "head": git("rev-parse", "HEAD").decode().strip(),
              "adopted": jl(out / "adopted.json")["actions"]}
    commit = Q.publish_qa(REPO, out, ids, report)
    ov = sha_file(out / "_qa" / "overview.jpg")
    return commit, ov


def dry_run(acts):
    pr = []
    for c in dict.fromkeys([acts["render"], acts["producer"], acts["sampleQa"]] + [x["source"] for x in acts["actions"]]):
        if subprocess.run(["git", "cat-file", "-e", c + "^{commit}"], cwd=REPO).returncode: pr.append(f"本地没有提交 {c}（先 git fetch origin {c}）")
    for x in acts["actions"]:
        try:
            if sha_bytes(git("show", f"{x['source']}:{x['recipe']}")) != x["recipeSha256"]: pr.append(f"{x['id']}: 渲染源配方 SHA 不符")
            git("cat-file", "-e", f"{x['source']}:{x['renderer']}")
        except subprocess.CalledProcessError: pr.append(f"{x['id']}: 渲染源缺配方或渲染器")
    if sha_bytes(git("show", f"{acts['render']}:{TOON}")) != acts["toonSha256"]: pr.append("toon-r6 SHA 不符")
    qa = json.loads(git("show", f"{acts['sampleQa']}:qa.json"))
    for x in acts["actions"]:
        if qa["actions"][x["id"]]["sha256"] != x["sample"]["sha256"]: pr.append(f"{x['id']}: 名单样片 SHA 与 QA 不同")
    if sha_bytes(git("show", f"{acts['sampleQa']}:overview.jpg")) != SAMPLE_OVERVIEW_SHA: pr.append("样片 QA 总览 SHA 不符")
    try:
        import PIL, numpy  # noqa: F401  sample_qa / compose 依赖
        deps = True
    except ImportError as e: deps = str(e)
    return pr, deps


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    g = ap.add_mutually_exclusive_group()
    g.add_argument("--dry-run", action="store_true"); g.add_argument("--overview-only", action="store_true"); g.add_argument("--render", action="store_true")
    ap.add_argument("--resume", action="store_true", help="只配 --render：续跑正式重渲")
    ap.add_argument("--sample-run", default=str(SAMPLE_RUN)); ap.add_argument("--out", default=str(OUT))
    a = ap.parse_args()
    try: acts = load_plan()
    except ValueError as e: out1({"ok": False, "error": str(e)}, 1)
    ids = acts["renderOrder"]; out = Path(a.out)
    head = git("rev-parse", "HEAD").decode().strip()
    if a.dry_run:
        pr, deps = dry_run(acts)
        out1({"ok": not pr and deps is True, "dryRun": True, "head": head, "render": acts["render"], "producer": acts["producer"], "sampleQa": acts["sampleQa"],
              "total": len(ids), "kinds": {k: acts["counts"][k] for k in ("fixed", "toonOnly")}, "sources": acts["counts"]["sources"],
              "renderers": acts["counts"]["renderers"], "crotchFix": acts["counts"]["crotchFix"], "frames": acts["counts"]["frames"],
              "mode": "adopt-sample-run", "sampleRun": str(SAMPLE_RUN), "out": str(OUT), "qaBranch": QA_BRANCH, "pythonDeps": deps,
              "problems": pr}, 0 if not pr and deps is True else 1)
    if git("status", "--porcelain", "--untracked-files=no").strip(): out1({"ok": False, "error": "工作区不干净（git status 有输出）"}, 1)
    if a.overview_only:
        st = jl(out / "adopted.json") if (out / "adopted.json").is_file() else {"actions": {}}
        miss = [i for i in ids if i not in st["actions"]]
        if miss: out1({"ok": False, "error": f"$R 里还缺 {len(miss)} 个成片包，先跑 D 步原命令", "missing": miss}, 3)
    else:
        if a.render:
            # 仅 hark-sk 要求时：正式重渲。样片调度同一流程（渲染源 worktree / toon-r6 替换 / 渲染器 / 参数 / 1080 全帧 / compose），
            # 输出写新目录 RENDER_RUN、渲染源 worktree 放 FINAL_SOURCES；不推样片 QA 分支（总览由本脚本推 qa/vision-fix-r1-publish）。
            import produce as P, sample_qa as Q
            P.RUN, P.SOURCES = RENDER_RUN, FINAL_SOURCES
            Q.publish_qa = lambda *x, **k: "skipped-by-produce_final"
            try: P.produce(P.read_plan(), a.resume)
            except (ValueError, RuntimeError, OSError, subprocess.SubprocessError) as e:
                out1({"ok": False, "stage": "render", "error": str(e), "run": str(RENDER_RUN)}, 3)
            src_run, want = RENDER_RUN, {i: v["sha256"] for i, v in jl(RENDER_RUN / "state.json")["actions"].items()}
        else:
            src_run, want = Path(a.sample_run), {x["id"]: x["sample"]["sha256"] for x in acts["actions"]}
            if not src_run.is_dir(): out1({"ok": False, "error": f"样片目录不存在 {src_run}"}, 3)
        try: done, problems = adopt(src_run, want, acts, out)
        except ValueError as e: out1({"ok": False, "error": str(e)}, 3)
        if problems or len(done) != len(ids):
            out1({"ok": False, "stage": "adopt", "adopted": len(done), "problems": problems[:40], "problemCount": len(problems), "out": str(out)}, 3)
    try: commit, ov = overview(out, acts, ids)
    except Exception as e:  # noqa: BLE001  总览失败不影响成片包
        out1({"ok": False, "stage": "overview", "error": f"{type(e).__name__}: {e}"[:500], "adopted": len(ids), "out": str(out),
              "hint": "成片包已收好；跑 --overview-only 补推"}, 4)
    rep = (f"vision-fix-r1 r2-v25 D 步完成：21/21 个成片包已收进 {out}（来源 {jl(out / 'adopted.json')['sourceRun']}）；"
           f"总览 {BLOB}{QA_BRANCH}/qa.json 、{BLOB}{commit}/overview.jpg（QA {QA_BRANCH} @ {commit}）；"
           + ("与已审样片总览字节相同" if ov == SAMPLE_OVERVIEW_SHA else "与已审样片总览字节不同（请看图）") + "。等放行。")
    out1({"ok": True, "stage": "awaiting-release", "head": head, "adopted": len(ids), "out": str(out), "qaBranch": QA_BRANCH, "qaCommit": commit,
          "overviewSha256": ov, "sameAsSampleOverview": ov == SAMPLE_OVERVIEW_SHA, "report": rep})


if __name__ == "__main__": main()
