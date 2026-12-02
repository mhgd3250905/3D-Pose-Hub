# 素材库 r8 沙箱自检（Air Flare 循环 + 关键点）

沙箱全流程预演：`node tools/vid-library-r8/produce.mjs --sandbox --size 360`（母帧 360 px、swiftshader；渲染机正式跑 1080），退出码 0。
母帧 → 关键点 → `tools/vid-library-r2/compose-vid.py`（未改）→ `kp-export.py` 全部走通；不推送。证据在 `selfcheck/`。

## 成片（compose 自检，`selfcheck/compose-selfcheck-sandbox360.json`）
| 片段 | 帧 | 秒 | 接缝（端点母帧 vs 第 0 帧，>8/255 像素数） | 取景离母帧边缘 |
|---|---|---|---|---|
| vid-d-airflare-loop-q34 | 124 | 4.133 | 0 | 19 px（360 母帧） |
| vid-d-airflare-loop-side | 124 | 4.133 | 0 | 20 px |

## 关键点（`selfcheck/kp3d-selfcheck-sandbox360.json`）
- 两个机位的关键点文件给出的**世界坐标逐值相同**（同一轨道，与机位无关）；端点帧 k=124 = 第 0 帧。
- **独立重投影**：numpy 按记录的相机（位置 / 目标 / fov / up=+Y）+ 取景窗 + compose 裁切窗，把世界坐标投到成片像素，与页面 three.js 投影最大差 **q34 0.0027 px / side 0.0024 px**（720 成片像素）。
- **落在画面上**：从成片 mp4 解码每帧下半 alpha，14 个关节 × 124 帧 × 2 机位**全部落在 alpha ≥ 0.5 的像素上**（到最近不透明像素中心的距离最大 0.69 / 0.71 px = 同一像素内，即 0 误差；含脚尖）。
- 脚尖到轮廓边缘：中位 2.7 / 2.9 px，95 分位 10.8 / 11.7 px，最大 33 px（脚尖朝向 / 背向镜头、或被另一条腿挡住时，鞋尖顶点在轮廓里面，属正常）。
- 与 compose 生成的 2D `<clip>.keypoints.json`（10 关节）最大差 0.004 / 0.005 px（只是舍入）。
- 拼图：`selfcheck/kp3d-overlay-sandbox360.jpg`（两机位 × 成片帧 0 / 62 / 123，红 = 人物左、蓝 = 右、绿 = 骨盆）。

## 已知问题（不改动作，只报告）
- **r9g 右脚尖穿地**：成片帧 15–19 与 77–81（循环帧 30–38 / 154–162，r9g 改动窗口内），右脚尖 y 最低 −0.095 m（踝 0.127 m）；左脚尖最低 −0.010 m（成片帧 36 / 98）。r9f 循环同处最低 −0.024 m。平视机位能看到右鞋尖低于手掌 / 投影线：`selfcheck/right-toe-below-ground-sandbox360.png`。
- 线上 r2-v35 成片是 r9f 循环渲染的，本批是 r9g：成片帧 12–34 / 74–96 两者不同（关节最大差 140 mm）；其余帧相同。
