#!/usr/bin/env python3
"""PUBLISH-R2-V35 卡 A 步：核开哥批准的循环样片渲染目录（render-airflare-loop.mjs 输出，渲染机 F:\\PoseHub-v3\\runs\\2026-11-29_airflare-loop-sample）能不能直接进 r2-v35（只读）。
与 build_r2_v35.py 的 master_checks 同一套条件：母帧清单（1080 / 30、124 帧、循环轨道 a9226989、封面 61 = 循环帧 122）、成片包（peak 61、皮肤目录在、母帧 SHA 对得上）、
渲染页状态（定稿身体文件、裆部两层、fxref 661）、逐帧裆部生效、成片包两个底色 loop mp4 = 开哥看过的 QA 样片（qa/airflare-loop-sample @8e152d75）。
不过（例如目录被清理、母帧被重渲）：停下回报，由 hark-sk 决定是否派备用重渲卡（PUBLISH-R2-V35.md 附录）。

  python tools/airflare-r2-v35/publish/render_check.py <render-root> [--allow-rerender]
最后一行打印 JSON：{"ok", "loopFrames", "durationSeconds", "cover", "window", "recipe", "approvedSampleMatch", "themeVideos", "crotchfixApplied", "problems"}；通过退出码 0，否则 1。
"""
import json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import build_r2_v35 as B  # noqa: E402


def main():
    args = [x for x in sys.argv[1:] if not x.startswith("--")]
    if len(args) != 1: raise SystemExit("用法: render_check.py <render-root> [--allow-rerender]")
    root = args[0]
    os.chdir(B.ROOT)
    F = json.loads(B.blob(B.FIELDS))

    class A:
        render_root = root
        allow_rerender = "--allow-rerender" in sys.argv
    problems = []
    m, pk, info = B.master_checks(A, F, problems)
    out = {"ok": False, "renderRoot": root}
    if m is not None:
        v5 = m.get("v5") or {}
        out.update({"loopFrames": m.get("loopFrames"), "durationSeconds": m.get("durationSeconds"), "cover": (v5.get("cover") or {}).get("videoFrame"),
                    "coverTrackFrame": (v5.get("cover") or {}).get("trackFrame"), "peak": (pk.get("keyframes") or {}).get("peak"), "window": v5.get("window"),
                    "anim": v5.get("anim"), "recipe": {"path": (m.get("recipe") or {}).get("path"), "sha256": str((m.get("recipe") or {}).get("sha256"))[:12]},
                    "approvedSampleMatch": info["approvedSampleMatch"], "themeVideos": info["themeVideos"], "crotchfixApplied": info["applied"],
                    "qaDone": os.path.isfile(os.path.join(root, "_qa", "loop-sample.json"))})
    out["problems"] = problems
    out["ok"] = m is not None and not problems
    print(json.dumps(out, ensure_ascii=False))
    sys.exit(0 if out["ok"] else 1)


if __name__ == "__main__": main()
