# EP.947 @cause 交付（A 方案：新渲 V5‑toon 正侧面干净动作）

## 成品
- 文件：工作台收件箱 `...\materials\inbox\cause.rgb-alpha.mp4`
- 格式：720×1440，上半 720×720 RGB（白底，未预乘），下半 720×720 灰度 alpha（白=人），h264/yuv420p，30 fps，**333 帧 / 11.1 s**（与 hook 同格式）。
- 本地母版：`output/v5render/cause.rgb-alpha.mp4`（不提交 git）。

## 做法（复用 PoseHub 已有动作 + 只改机位到正侧面，新 V5 渲染）
- 拍1-3（久坐坐姿 / 髋屈≈90°）：`o-seated-glute-squeeze`（`training-human-v3-armfix@0.1.0-r2`）母帧 **0–209**（≈7.0 s）。
- 拍4（站起来）：`o-standing-glute-squeeze`（同模型）母帧 **30–152**（123 帧 ≈4.1 s）。
- 机位：原配方是三分之四，本交付改成**正侧面** `camera.dir=[1,0.12,0]`；spec 与人体模型一律不动（见本目录 `recipes/o-seated-side.json`、`o-standing-side.json`，`specSha256Lf` 与原配方一致，仅改 camera）。
- 渲染：`node tools/v5/render-masters-v5.mjs --recipe <side-recipe> --root <out> --frames all --size 720`（V5‑toon 管线，见 `tools/v5/RENDER-V5.md`），逐帧求解再拷到 V5 模型；两段各 271 帧、`maxPosErr≈0`、WebGL 无异常。
- 合成：`scripts/compose_v5.py` 把母帧（720 RGBA）叠成「上 RGB 白底 / 下 alpha」，`ffmpeg` 编码成 333 帧。

## 按 A 方案未烘焙、交工作台叠加
髋屈肌红高亮（拍2）、臀大肌变灰弱闪（拍3）、下弯箭头 + 小字「使不上劲」（拍4）。V5 画法本身没有肌肉高亮，这些由工作台后期加。**需确认工作台能否做肌肉区域高亮**。

## 已知限制
1. 拍4 是「坐姿硬切到站姿」，不是连续起立动作（V5 管线里没有现成的侧视坐→站连续动作；如需连续起立需另编动作再渲）。
2. 画面只有椅子，没有 hook 里的办公桌/笔记本（PoseHub 无 desk/laptop 道具；hook 的桌面场景是另外做的）。
3. 地面投影已烘进 alpha（半透明），与 V5 母帧一致，深色背景下会自然显示。

## 复现
```
# 需 Vite 在 8899（node node_modules/vite/bin/vite.js --port 8899 --strictPort），config.json 指向本机 Playwright
node tools/v5/render-masters-v5.mjs --recipe video-assets/ep947/recipes/o-seated-side.json  --root output/v5render/seat_full  --frames all --size 720
node tools/v5/render-masters-v5.mjs --recipe video-assets/ep947/recipes/o-standing-side.json --root output/v5render/stand_full --frames all --size 720
python video-assets/ep947/scripts/compose_v5.py
ffmpeg -y -framerate 30 -i output/v5render/cause_frames/s%04d.png -c:v libx264 -crf 18 -pix_fmt yuv420p -r 30 output/v5render/cause.rgb-alpha.mp4
```

> 更早的 `drafts/cause/` 是定方向前的概念草稿（3/4 机位 + 示意标注），已被本成品取代，仅留作过程记录。
