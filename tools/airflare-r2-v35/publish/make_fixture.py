#!/usr/bin/env python3
"""沙箱夹具（只给 test_publish.py 与 SDK 本地预检用，**不是**正式成片）：在 <dir> 下造一份「像 render-airflare-loop.mjs（样片渲染目录）+ 导出器产出」的最小目录，
让 build_r2_v35.py 定稿模式、verify_r2_v35.py local、af35_preflight_test.dart / plans35 / afplans35（AF35_MODE=local）能在沙箱跑通。

render-airflare-loop.mjs 写、build 读的文件：
  <dir>/render/masters/breaking-airflare/layer-manifest.json   （complete、v5-toon、v5、1080 / 30、loopFrames 124、recipe = 循环轨道、v5.anim（含 src = r9f 246–493）、
                                                                v5.cover {61, 122}、v5.look、v5.window）
  <dir>/render/packages/breaking-airflare/package.json          （loopFrames 124、keyframes.peak 61、masters SHA、recipe、skins.v5-toon.themes.{light,dark}.video）+ v5-toon/ 占位视频
  <dir>/render/_airflare-work/info.json、pose.json              （渲染页状态、逐帧裆部层）
  <dir>/render/_qa/loop-sample.json
导出器只导出 breaking-airflare：<dir>/pack/media/breaking-airflare/r2-v35/breaking-airflare.rgb-alpha.mp4 / .cover.alpha.webp / .thumbnail.alpha.webp（ffmpeg 纯色占位）。
循环轨道由 build 自己从仓库 blob 写进 <pack>/media/breaking-airflare/r2-v35/。
夹具的底色视频不是开哥看过的 QA 文件 → build 定稿要么加 --allow-rerender，要么像 test_publish 那样在进程内把字段文件的 qaVideos 换成夹具 SHA。

  python3 make_fixture.py <dir>
"""
import hashlib, json, os, subprocess, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build_r2_v35 as B  # noqa: E402

PACK, AF = "r2-v35", "breaking-airflare"


def ff(args):
    subprocess.run(["ffmpeg", "-v", "error", "-y"] + args, check=True)


def sha(p): return hashlib.sha256(open(p, "rb").read()).hexdigest()


def main(d):
    r, p = os.path.join(d, "render"), os.path.join(d, "pack")
    m = os.path.join(r, "masters", AF); k = os.path.join(r, "packages", AF); w = os.path.join(r, "_airflare-work"); q = os.path.join(r, "_qa")
    for x in (m, os.path.join(k, "v5-toon", "light"), os.path.join(k, "v5-toon", "dark"), w, q): os.makedirs(x, exist_ok=True)
    man = {"format": "pose-hub-package-masters@1", "actionId": AF, "recipe": {"path": B.LOOP["repoPath"], "sha256": B.LOOP["sha256"], "source": "fixture"},
           "profile": {"id": "v5"}, "size": 1080, "fps": 30, "durationSeconds": 4.1333, "loopFrames": 124, "complete": True, "skins": [{"id": "v5-toon"}],
           "v5": {"look": "AF approved body = r2-v34 (coach-v3r3 + toon-r5 + spiky hair-v3r5 + crotchfix r7 + v3.1 + fx.js, no wristfix); loop track; fixture",
                  "window": {"x": 234, "y": -63, "w": 1044, "source": "probe"},
                  "anim": {"fps": 120, "count": 248, "step": 2, "videoFrames": 124, "src": {"path": B.TRACK["repoPath"], "sha256": B.TRACK["sha256"], "range": [246, 493]}},
                  "cover": {"videoFrame": 61, "trackFrame": 122, "rule": "= r9f f368（r2-v34 封面帧）"}, "sample": "only a sample for 开哥 — not for upload"},
           "fixture": True}
    mp = os.path.join(m, "layer-manifest.json")
    json.dump(man, open(mp, "w", encoding="utf-8"), ensure_ascii=False)
    themes = {}
    for t, c in (("light", "white"), ("dark", "black")):
        vp = os.path.join(k, "v5-toon", t, "loop.720.mp4")
        ff(["-f", "lavfi", "-i", f"color=c={c}:s=720x720:d=1:r=30", "-c:v", "libx264", "-pix_fmt", "yuv420p", vp])
        themes[t] = {"video": {"path": os.path.relpath(vp, r).replace(os.sep, "/"), "sha256": sha(vp), "bytes": os.path.getsize(vp), "frames": 124}}
    json.dump({"format": "pose-hub-action-package-v3@1", "actionId": AF, "loopFrames": 124, "framesUsed": 124, "keyframes": {"start": 0, "peak": 61, "end": 123},
               "masters": {"path": f"masters/{AF}/layer-manifest.json", "sha256": sha(mp), "bytes": os.path.getsize(mp)}, "recipe": man["recipe"],
               "flags": {"sampledOnly": False}, "skins": {"v5-toon": {"themes": themes}}, "fixture": True},
              open(os.path.join(k, "package.json"), "w", encoding="utf-8"), ensure_ascii=False)
    loaded = ["/tools/airflare-r2-v34/page/model/coach-v3r3.glb", "/tools/airflare-loop/page/toon-r5.js", "/tools/airflare-loop/page/model/hair-v3r5.glb",
              "/tools/airflare-loop/page/crotchfix.js", "/tools/airflare-loop/page/crotchfix-v31.js", "/tools/v5/runtime/fx.js"]
    json.dump({"hair": "spiky", "wrist": [], "shadow": True, "count": 248, "fps": 120, "afloop": {"fxref": 661, "refTurn": 0.5},
               "crotchfix": {"pants": True, "r7": True, "v31": True, "v31version": "v3.1", "err": []}, "loaded": loaded}, open(os.path.join(w, "info.json"), "w", encoding="utf-8"))
    frames = [{"frame": i, "anim": (2 * i) % 248, "crotchfix": {"r7": {"s": 0.5 if i % 3 else 0, "maxLift": 0.01, "err": None}, "v31": {"s": 0.4, "maxOff": 0.02, "err": None}}}
              for i in range(125)]
    json.dump({"format": "pose-hub-v5-pose@1", "actionId": AF, "fps": 30, "frames": frames}, open(os.path.join(w, "pose.json"), "w", encoding="utf-8"))
    json.dump({"format": "airflare-loop-sample@1", "fixture": True}, open(os.path.join(q, "loop-sample.json"), "w", encoding="utf-8"))
    md = os.path.join(p, "media", AF, PACK); os.makedirs(md, exist_ok=True)
    ff(["-f", "lavfi", "-i", "color=c=navy:s=720x1440:d=1:r=30", "-c:v", "libx264", "-pix_fmt", "yuv420p", os.path.join(md, f"{AF}.rgb-alpha.mp4")])
    ff(["-f", "lavfi", "-i", "color=c=navy:s=640x640:d=0.04", "-frames:v", "1", os.path.join(md, f"{AF}.cover.alpha.webp")])
    ff(["-f", "lavfi", "-i", "color=c=navy:s=192x192:d=0.04", "-frames:v", "1", os.path.join(md, f"{AF}.thumbnail.alpha.webp")])
    print(json.dumps({"ok": True, "render": r, "pack": p, "themeVideos": {t: v["video"]["sha256"] for t, v in themes.items()}}))


if __name__ == "__main__": main(sys.argv[1])
