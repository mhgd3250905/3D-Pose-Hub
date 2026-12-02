#!/usr/bin/env python3
"""RENDER-AIRFLARE-R2V34 卡 C 步：核 render-airflare-r2v34.mjs 的输出目录（只读）。与 build_r2_v34.py 的 master_checks + stills_checks 同一套条件，
渲染机渲完就能先知道这份成片包 + 静帧能不能进 r2-v34（不用等 PUBLISH 卡）。

  python tools/airflare-r2-v34/publish/render_check.py <render-root>
最后一行打印 JSON：{"ok", "loopFrames", "durationSeconds", "cover", "autoPeak", "window", "recipe", "body", "crotchfix", "stills", "problems"}；通过退出码 0，否则 1。
"""
import json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import build_r2_v34 as B  # noqa: E402


def main():
    if len(sys.argv) != 2: raise SystemExit("用法: render_check.py <render-root>")
    root = sys.argv[1]
    os.chdir(B.ROOT)
    F = json.loads(B.blob(B.FIELDS))
    base = json.loads(B.blob(os.path.join(B.SRC, "catalog.json")))
    segs = B.segments_of(next(x for x in base["actions"] if x["id"] == B.AF)["motionTrack"])

    class A: render_root = root
    problems = []
    m, pk = B.master_checks(A, F, problems)
    got = B.stills_checks(A, F, segs, problems)
    out = {"ok": False, "renderRoot": root}
    if m is not None:
        v5 = m.get("v5") or {}
        out.update({"loopFrames": m.get("loopFrames"), "durationSeconds": m.get("durationSeconds"), "cover": v5.get("cover", {}).get("videoFrame"),
                    "coverTrackFrame": v5.get("cover", {}).get("trackFrame"), "autoPeak": (v5.get("cover") or {}).get("autoPeak"),
                    "peak": (pk.get("keyframes") or {}).get("peak"), "window": v5.get("window"), "anim": v5.get("anim"),
                    "recipe": {"path": (m.get("recipe") or {}).get("path"), "sha256": str((m.get("recipe") or {}).get("sha256"))[:12]},
                    "body": [f"{x.get('name')}:{str(x.get('sha256'))[:8]}" for x in (v5.get("body") or {}).get("files") or []],
                    "crotchfix": {"layers": [f"{x.get('name')}:{str(x.get('sha256'))[:8]}" for x in (v5.get("crotchfix") or {}).get("layers") or []],
                                  "applied": (v5.get("crotchfix") or {}).get("applied")}})
        out["qaSheet"] = os.path.isfile(os.path.join(root, "_qa", f"{B.AF}.jpg"))
    if got is not None: out["stills"] = {k: f"{v[2]}x{v[3]} {v[1]} {v[0][:12]}" for k, v in sorted(got.items())}
    out["problems"] = problems
    out["ok"] = m is not None and got is not None and len(got) == B.N_STILLS and not problems
    print(json.dumps(out, ensure_ascii=False))
    sys.exit(0 if out["ok"] else 1)


if __name__ == "__main__": main()
