#!/usr/bin/env python3
"""沙箱夹具（只给 test_publish.py 与 SDK 本地预检用，**不是**正式成片）：在 <dir> 下造一份「像 render-airflare-r2v34.mjs + 导出器产出」的最小目录，
让 build_r2_v34.py 定稿模式、verify_r2_v34.py local、af34_preflight_test.dart / plans34_preflight_test.dart（AF34_MODE=local）能在沙箱跑通。

render-airflare-r2v34.mjs 写、build 读的文件：
  <dir>/render/masters/breaking-airflare/layer-manifest.json   （complete、v5-toon、v5、1080 / 30、loopFrames 330、recipe = r9f、v5.anim、v5.cover {184, 368}、
                                                                v5.body = 定稿身体 6 个文件 SHA、v5.crotchfix = AF r2-v34 页 + r7 / v3.1 两层与逐帧生效）
  <dir>/render/packages/breaking-airflare/package.json          （loopFrames 330、keyframes.peak 184）+ v5-toon/ 占位
  <dir>/render/stills/breaking-airflare/*.webp|*.png + stills-manifest.json（11 个，PIL 画的透明占位，尺寸 / 文件名 / 帧号与正式相同）
导出器只导出 breaking-airflare：<dir>/pack/media/breaking-airflare/r2-v34/breaking-airflare.rgb-alpha.mp4 / .cover.alpha.webp / .thumbnail.alpha.webp（ffmpeg 纯色占位）。
静帧由 build 自己从 render/stills 拷进 <pack>/media/breaking-airflare/r2-v34/。

  python3 make_fixture.py <dir>
"""
import hashlib, json, os, subprocess, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build_r2_v34 as B  # noqa: E402

PACK, AF = "r2-v34", "breaking-airflare"


def ff(args):
    subprocess.run(["ffmpeg", "-v", "error", "-y"] + args, check=True)


def main(d):
    from PIL import Image, ImageDraw
    F = json.loads(B.blob(B.FIELDS))
    r, p = os.path.join(d, "render"), os.path.join(d, "pack")
    m = os.path.join(r, "masters", AF); k = os.path.join(r, "packages", AF); s = os.path.join(r, "stills", AF)
    for x in (m, os.path.join(k, "v5-toon"), s): os.makedirs(x, exist_ok=True)
    body = {"page": B.RENDER_PAGE, "files": [{kk: x[kk] for kk in ("name", "file", "sha256", "bytes")} for x in F["body"]["files"]]}
    man = {"format": "pose-hub-package-masters@1", "actionId": AF, "recipe": {"path": B.TRACK["repoPath"], "sha256": B.TRACK["sha256"]}, "profile": {"id": "v5"},
           "size": 1080, "fps": 30, "durationSeconds": 11.0, "loopFrames": 330, "complete": True, "skins": [{"id": "v5-toon"}],
           "v5": {"window": {"x": 84, "y": -139, "w": 1194, "source": "probe"}, "anim": {"fps": 120, "count": 661, "step": 2, "videoFrames": 330},
                  "cover": {"videoFrame": 184, "trackFrame": 368, "autoPeak": {"videoFrame": 120, "trackFrame": 240}}, "body": body,
                  "crotchfix": {"page": B.RENDER_PAGE, "layers": [{"name": x["name"], "file": x["file"], "sha256": x["sha256"]} for x in F["body"]["files"] if x["name"] in ("r7", "v3.1")],
                                "applied": {"frames": 330, "r7Frames": 300, "v31Frames": 290, "r7MaxLiftM": 0.03, "v31MaxOffM": 0.06}}},
           "fixture": True}
    json.dump(man, open(os.path.join(m, "layer-manifest.json"), "w", encoding="utf-8"), ensure_ascii=False)
    json.dump({"loopFrames": 330, "framesUsed": 330, "keyframes": {"start": 0, "peak": 184, "end": 329}, "flags": {"sampledOnly": False}, "fixture": True},
              open(os.path.join(k, "package.json"), "w", encoding="utf-8"))
    open(os.path.join(k, "v5-toon", "FIXTURE.txt"), "w", encoding="utf-8").write("fixture\n")
    files = []
    for key, kind, variant, name, w, h, tf, lap in B.stills_expected(F):
        im = Image.new("RGBA", (w, h), (0, 0, 0, 0)); g = ImageDraw.Draw(im)
        g.ellipse((w * 0.1, h * 0.3, w * 0.9, h * 0.7), fill=(60, 110, 220, 255))
        fp = os.path.join(s, name); im.save(fp, "WEBP" if variant == "webp" else "PNG", **({"quality": 90} if variant == "webp" else {}))
        b = open(fp, "rb").read()
        files.append({"key": key, "kind": kind, "variant": variant, "trackFrame": tf, "file": name, "width": w, "height": h, "bytes": len(b), "sha256": hashlib.sha256(b).hexdigest()})
    json.dump({"format": "airflare-stills@1", "id": AF, "camera": "anim.cams.v0（= 成片相机）", "fx": False, "body": body,
               "raw": [{"trackFrame": f, "crotchfix": {"r7": {"s": 0.5, "err": None}, "v31": {"s": 0.5, "err": None}}} for f in (122, 178, 348, 368, 426)],
               "files": files, "problems": [], "complete": True, "fixture": True},
              open(os.path.join(s, "stills-manifest.json"), "w", encoding="utf-8"), ensure_ascii=False)
    md = os.path.join(p, "media", AF, PACK); os.makedirs(md, exist_ok=True)
    ff(["-f", "lavfi", "-i", "color=c=navy:s=720x1440:d=1:r=30", "-c:v", "libx264", "-pix_fmt", "yuv420p", os.path.join(md, f"{AF}.rgb-alpha.mp4")])
    ff(["-f", "lavfi", "-i", "color=c=navy:s=640x640:d=0.04", "-frames:v", "1", os.path.join(md, f"{AF}.cover.alpha.webp")])
    ff(["-f", "lavfi", "-i", "color=c=navy:s=192x192:d=0.04", "-frames:v", "1", os.path.join(md, f"{AF}.thumbnail.alpha.webp")])
    print(json.dumps({"ok": True, "render": r, "pack": p}))


if __name__ == "__main__": main(sys.argv[1])
