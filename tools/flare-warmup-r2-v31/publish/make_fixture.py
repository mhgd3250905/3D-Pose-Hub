#!/usr/bin/env python3
"""沙箱夹具（只给 test_publish.py 与 SDK 本地预检用，**不是**正式成片）：在 <dir> 下造一份「像 produce.mjs --final + 导出器产出」的最小目录，
让 build_r2_v31.py 定稿模式、verify_r2_v31.py local、warmup31_preflight_test.dart / plans31_preflight_test.dart（AFP/W31_MODE=local）能在沙箱跑通。

produce.mjs --final（tools/flare-warmup-r4，RENDER c630af2）对每个动作写、build 读的文件：
  <dir>/render/masters/<id>/layer-manifest.json   （complete、skins [v5-toon]、profile v5、1080 / 30 fps、loopFrames、durationSeconds、
                                                   recipe {path, sha256} = 本分支配方 blob、v5.crotchFix = crotchfix-v5-r2）
  <dir>/render/packages/<id>/package.json          （loopFrames、keyframes.peak、flags.sampledOnly=false）
  <dir>/render/packages/<id>/v5-toon/              （导出器输入；夹具里只放一个占位文件）
导出器（与 r2-v18…r2-v30 同一个生产导出器）写、build 读的文件：
  <dir>/pack/media/<id>/r2-v31/<id>.rgb-alpha.mp4 / .cover.alpha.webp / .thumbnail.alpha.webp（ffmpeg 纯色占位，尺寸 / 编码与生产相同）

  python3 make_fixture.py <dir>
"""
import hashlib, json, os, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import gitbytes  # noqa: E402

PACK = "r2-v31"
IDS = ["t-wall-leg-arc-swing", "t-high-plank-back-kick", "glute-max-A-straight-line", "t-prone-straight-leg-raise"]
CROTCH = {"version": "r2", "patchSha256": "d9cba3010f778c5c499d9ed84242f107198e07ef6e3c4cafe5c4155a71016d5e"}
COLORS = {"t-wall-leg-arc-swing": "red", "t-high-plank-back-kick": "orange", "glute-max-A-straight-line": "purple", "t-prone-straight-leg-raise": "teal"}


def ff(args):
    subprocess.run(["ffmpeg", "-v", "error", "-y"] + args, check=True)


def main(d):
    r, p = os.path.join(d, "render"), os.path.join(d, "pack")
    for i in IDS:
        rp = f"catalog/production/flare-warmup-r4/recipes/{i}.json"
        rsha = hashlib.sha256(gitbytes.blob(rp)).hexdigest()
        m = os.path.join(r, "masters", i); k = os.path.join(r, "packages", i); md = os.path.join(p, "media", i, PACK)
        for x in (m, os.path.join(k, "v5-toon"), md): os.makedirs(x, exist_ok=True)
        man = {"format": "pose-hub-package-masters@1", "actionId": i, "recipe": {"path": rp, "sha256": rsha}, "profile": {"id": "v5"},
               "size": 1080, "fps": 30, "durationSeconds": 8, "loopFrames": 240, "complete": True, "skins": [{"id": "v5-toon"}],
               "v5": {"crotchFix": dict(CROTCH)}, "productionModel": {"profile": "coach-v3r3-wristfix", "version": "v5-toon"}, "fixture": True}
        json.dump(man, open(os.path.join(m, "layer-manifest.json"), "w", encoding="utf-8"), ensure_ascii=False)
        json.dump({"loopFrames": 240, "framesUsed": 240, "keyframes": {"start": 0, "peak": 120, "end": 239}, "flags": {"sampledOnly": False}, "fixture": True},
                  open(os.path.join(k, "package.json"), "w", encoding="utf-8"))
        open(os.path.join(k, "v5-toon", "FIXTURE.txt"), "w").write("fixture\n")
        c = COLORS[i]
        ff(["-f", "lavfi", "-i", f"color=c={c}:s=720x1440:d=1:r=30", "-c:v", "libx264", "-pix_fmt", "yuv420p", os.path.join(md, f"{i}.rgb-alpha.mp4")])
        ff(["-f", "lavfi", "-i", f"color=c={c}:s=640x640:d=0.04", "-frames:v", "1", os.path.join(md, f"{i}.cover.alpha.webp")])
        ff(["-f", "lavfi", "-i", f"color=c={c}:s=192x192:d=0.04", "-frames:v", "1", os.path.join(md, f"{i}.thumbnail.alpha.webp")])
    print(json.dumps({"ok": True, "render": r, "pack": p}))


if __name__ == "__main__": main(sys.argv[1])
