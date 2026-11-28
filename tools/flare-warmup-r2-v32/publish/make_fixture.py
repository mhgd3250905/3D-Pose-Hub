#!/usr/bin/env python3
"""沙箱夹具（只给 test_publish.py 与 SDK 本地预检用，**不是**正式成片）：在 <dir> 下造一份「像 produce.mjs --final（RENDER 5562c4b）+ 导出器产出」的最小目录，
让 build_r2_v32.py 定稿模式、verify_r2_v32.py local、warmup32_preflight_test.dart / plans32_preflight_test.dart（W32_MODE=local）能在沙箱跑通。

produce.mjs --final（tools/flare-warmup-r4，RENDER 5562c4b，4 个动作都出）写、build 读的文件：
  <dir>/render/_run/render.json                    （renderCommit 5562c4b、final true）
  <dir>/render/masters/<id>/layer-manifest.json   （complete、skins [v5-toon]、profile v5、1080 / 30 fps、loopFrames、durationSeconds、
                                                   recipe {path, sha256} = 本分支配方 blob、v5.crotchFix = crotchfix-v5-r2）
  <dir>/render/packages/<id>/package.json          （loopFrames、keyframes.peak、flags.sampledOnly=false）
  <dir>/render/packages/<id>/v5-toon/              （导出器输入；夹具里只放一个占位文件）
导出器（与 r2-v18…r2-v31 同一个生产导出器）**只导出 t-wall-leg-arc-swing**：
  <dir>/pack/media/t-wall-leg-arc-swing/r2-v32/<id>.rgb-alpha.mp4 / .cover.alpha.webp / .thumbnail.alpha.webp（ffmpeg 纯色占位，尺寸 / 编码与生产相同）
没有语音、没有计划口播（本批都沿用 r2-v31 / flare-plan-voice-r4）。

  python3 make_fixture.py <dir>
"""
import hashlib, json, os, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import gitbytes  # noqa: E402

PACK = "r2-v32"
IDS = ["t-wall-leg-arc-swing", "t-high-plank-back-kick", "glute-max-A-straight-line", "t-prone-straight-leg-raise"]
FIX = "t-wall-leg-arc-swing"
RENDER = "5562c4bef229edc3a290010466c591525e47a782"
CROTCH = {"version": "r2", "patchSha256": "d9cba3010f778c5c499d9ed84242f107198e07ef6e3c4cafe5c4155a71016d5e"}


def ff(args):
    subprocess.run(["ffmpeg", "-v", "error", "-y"] + args, check=True)


def main(d):
    r, p = os.path.join(d, "render"), os.path.join(d, "pack")
    os.makedirs(os.path.join(r, "_run"), exist_ok=True)
    json.dump({"format": "flare-warmup-r4-render@1", "renderCommit": RENDER, "final": True, "heads": ["fixture"], "firstStarted": "fixture"},
              open(os.path.join(r, "_run", "render.json"), "w", encoding="utf-8"), indent=1)
    for i in IDS:
        rp = f"catalog/production/flare-warmup-r4/recipes/{i}.json"
        rsha = hashlib.sha256(gitbytes.blob(rp)).hexdigest()
        m = os.path.join(r, "masters", i); k = os.path.join(r, "packages", i)
        for x in (m, os.path.join(k, "v5-toon")): os.makedirs(x, exist_ok=True)
        man = {"format": "pose-hub-package-masters@1", "actionId": i, "recipe": {"path": rp, "sha256": rsha}, "profile": {"id": "v5"},
               "size": 1080, "fps": 30, "durationSeconds": 8, "loopFrames": 240, "complete": True, "skins": [{"id": "v5-toon"}],
               "v5": {"crotchFix": dict(CROTCH)}, "productionModel": {"profile": "coach-v3r3-wristfix", "version": "v5-toon"}, "fixture": True}
        json.dump(man, open(os.path.join(m, "layer-manifest.json"), "w", encoding="utf-8"), ensure_ascii=False)
        json.dump({"loopFrames": 240, "framesUsed": 240, "keyframes": {"start": 0, "peak": 39 if i == FIX else 120, "end": 239}, "flags": {"sampledOnly": False}, "fixture": True},
                  open(os.path.join(k, "package.json"), "w", encoding="utf-8"))
        open(os.path.join(k, "v5-toon", "FIXTURE.txt"), "w", encoding="utf-8").write("fixture\n")
    md = os.path.join(p, "media", FIX, PACK); os.makedirs(md, exist_ok=True)
    ff(["-f", "lavfi", "-i", "color=c=navy:s=720x1440:d=1:r=30", "-c:v", "libx264", "-pix_fmt", "yuv420p", os.path.join(md, f"{FIX}.rgb-alpha.mp4")])
    ff(["-f", "lavfi", "-i", "color=c=navy:s=640x640:d=0.04", "-frames:v", "1", os.path.join(md, f"{FIX}.cover.alpha.webp")])
    ff(["-f", "lavfi", "-i", "color=c=navy:s=192x192:d=0.04", "-frames:v", "1", os.path.join(md, f"{FIX}.thumbnail.alpha.webp")])
    print(json.dumps({"ok": True, "render": r, "pack": p}))


if __name__ == "__main__": main(sys.argv[1])
