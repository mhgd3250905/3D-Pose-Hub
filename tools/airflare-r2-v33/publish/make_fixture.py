#!/usr/bin/env python3
"""沙箱夹具（只给 test_publish.py 与 SDK 本地预检用，**不是**正式成片）：在 <dir> 下造一份「像 render-airflare-r9f.mjs + 导出器产出」的最小目录，
让 build_r2_v33.py 定稿模式、verify_r2_v33.py local、af33_preflight_test.dart / plans33_preflight_test.dart（AF33_MODE=local）能在沙箱跑通。

render-airflare-r9f.mjs 写、build 读的文件：
  <dir>/render/masters/breaking-airflare/layer-manifest.json   （complete、skins [v5-toon]、profile v5、1080 / 30 fps、loopFrames 330、
                                                                recipe {path, sha256} = r9f 轨道、v5.anim {120, 661, 2, 330}、v5.cover {184, 368}）
  <dir>/render/packages/breaking-airflare/package.json          （loopFrames 330、keyframes.peak 184、flags.sampledOnly=false）
  <dir>/render/packages/breaking-airflare/v5-toon/              （导出器输入；夹具里只放一个占位文件）
导出器（与 r2-v18…r2-v32 同一个生产导出器）只导出 breaking-airflare：
  <dir>/pack/media/breaking-airflare/r2-v33/breaking-airflare.rgb-alpha.mp4 / .cover.alpha.webp / .thumbnail.alpha.webp（ffmpeg 纯色占位，尺寸 / 编码与生产相同）
轨道对象由 build 自己写进 <pack>/media/breaking-airflare/r2-v33/breaking-airflare.track.json（r9f 原字节）。

  python3 make_fixture.py <dir>
"""
import json, os, subprocess, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build_r2_v33 as B  # noqa: E402  （AF 页 / 裆部两层常量）

PACK, AF = "r2-v33", "breaking-airflare"
TRACK = {"path": "tools/v5/breaking/release/breaking-airflare-r9f.json", "sha256": "5cdead11b0a3d8614b885350292c6cef121994399c758a322e6bdebd785c1351"}


def ff(args):
    subprocess.run(["ffmpeg", "-v", "error", "-y"] + args, check=True)


def main(d):
    r, p = os.path.join(d, "render"), os.path.join(d, "pack")
    m = os.path.join(r, "masters", AF); k = os.path.join(r, "packages", AF)
    for x in (m, os.path.join(k, "v5-toon")): os.makedirs(x, exist_ok=True)
    man = {"format": "pose-hub-package-masters@1", "actionId": AF, "recipe": dict(TRACK), "profile": {"id": "v5"},
           "size": 1080, "fps": 30, "durationSeconds": 11.0, "loopFrames": 330, "complete": True, "skins": [{"id": "v5-toon"}],
           "v5": {"window": {"x": 86, "y": -134, "w": 1188, "source": "probe"}, "anim": {"fps": 120, "count": 661, "step": 2, "videoFrames": 330},
                  "cover": {"videoFrame": 184, "trackFrame": 368, "autoPeak": {"videoFrame": 120, "trackFrame": 240}},
                  "crotchfix": {"page": B.RENDER_PAGE, "layers": [{"name": n, "file": f, "sha256": h} for n, f, h in B.CF_LAYERS],
                                "applied": {"frames": 330, "r7Frames": 300, "v31Frames": 290, "r7MaxLiftM": 0.03, "v31MaxOffM": 0.06}}},
           "fixture": True}
    json.dump(man, open(os.path.join(m, "layer-manifest.json"), "w", encoding="utf-8"), ensure_ascii=False)
    json.dump({"loopFrames": 330, "framesUsed": 330, "keyframes": {"start": 0, "peak": 184, "end": 329}, "flags": {"sampledOnly": False}, "fixture": True},
              open(os.path.join(k, "package.json"), "w", encoding="utf-8"))
    open(os.path.join(k, "v5-toon", "FIXTURE.txt"), "w", encoding="utf-8").write("fixture\n")
    md = os.path.join(p, "media", AF, PACK); os.makedirs(md, exist_ok=True)
    ff(["-f", "lavfi", "-i", "color=c=teal:s=720x1440:d=1:r=30", "-c:v", "libx264", "-pix_fmt", "yuv420p", os.path.join(md, f"{AF}.rgb-alpha.mp4")])
    ff(["-f", "lavfi", "-i", "color=c=teal:s=640x640:d=0.04", "-frames:v", "1", os.path.join(md, f"{AF}.cover.alpha.webp")])
    ff(["-f", "lavfi", "-i", "color=c=teal:s=192x192:d=0.04", "-frames:v", "1", os.path.join(md, f"{AF}.thumbnail.alpha.webp")])
    print(json.dumps({"ok": True, "render": r, "pack": p}))


if __name__ == "__main__": main(sys.argv[1])
