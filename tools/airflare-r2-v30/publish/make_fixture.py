#!/usr/bin/env python3
"""沙箱夹具（只给 test_publish.py 与 SDK 本地预检用，**不是**正式成片）：在 <dir> 下造一份「像渲染机产出」的最小目录，
让 build_r2_v30.py 定稿模式、verify_r2_v30.py local、airflare_preflight_test.dart（FPF_MODE=local）能在沙箱完整跑通。

  <dir>/render/masters/breaking-airflare/layer-manifest.json   （complete、v5-toon、profile v5、1080/30、loopFrames 310、recipe = 定稿轨道）
  <dir>/render/packages/breaking-airflare/package.json          （loopFrames 310、keyframes.peak）
  <dir>/pack/media/breaking-airflare/r2-v30/*.rgb-alpha.mp4 / *.cover.alpha.webp / *.thumbnail.alpha.webp（ffmpeg 生成的纯色占位，尺寸 / 编码与生产相同）

  python3 make_fixture.py <dir>
"""
import json, os, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
F = json.load(open(os.path.join(HERE, "airflare-fields.json"), encoding="utf-8"))
ID, PACK = "breaking-airflare", "r2-v30"


def ff(args):
    subprocess.run(["ffmpeg", "-v", "error", "-y"] + args, check=True)


def main(d):
    r, p = os.path.join(d, "render"), os.path.join(d, "pack")
    m = os.path.join(r, "masters", ID); k = os.path.join(r, "packages", ID); md = os.path.join(p, "media", ID, PACK)
    for x in (m, k, md): os.makedirs(x, exist_ok=True)
    man = {"format": "pose-hub-package-masters@1", "actionId": ID, "recipe": {"path": F["track"]["repoPath"], "sha256": F["track"]["sha256"]},
           "profile": {"id": "v5"}, "size": 1080, "fps": 30, "durationSeconds": 310 / 30, "loopFrames": 310, "complete": True,
           "skins": [{"id": "v5-toon"}], "v5": {"window": {"x": 0, "y": 0, "w": 1080, "source": "fixture"},
                                                 "anim": {"fps": 120, "count": 621, "step": 2, "videoFrames": 310}}, "fixture": True}
    json.dump(man, open(os.path.join(m, "layer-manifest.json"), "w", encoding="utf-8"), ensure_ascii=False)
    json.dump({"loopFrames": 310, "framesUsed": 310, "keyframes": {"start": 0, "peak": 170, "end": 309}, "flags": {"sampledOnly": False}, "fixture": True},
              open(os.path.join(k, "package.json"), "w", encoding="utf-8"))
    ff(["-f", "lavfi", "-i", "color=c=red:s=720x1440:d=1:r=30", "-c:v", "libx264", "-pix_fmt", "yuv420p", os.path.join(md, f"{ID}.rgb-alpha.mp4")])
    ff(["-f", "lavfi", "-i", "color=c=blue:s=640x640:d=0.04", "-frames:v", "1", os.path.join(md, f"{ID}.cover.alpha.webp")])
    ff(["-f", "lavfi", "-i", "color=c=green:s=192x192:d=0.04", "-frames:v", "1", os.path.join(md, f"{ID}.thumbnail.alpha.webp")])
    print(json.dumps({"ok": True, "render": r, "pack": p}))


if __name__ == "__main__": main(sys.argv[1])
