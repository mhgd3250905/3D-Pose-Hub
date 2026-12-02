# 视频素材库 r1 沙箱自检（2026-12-01）

沙箱 = Linux arm64、Chromium 1140 SwiftShader（CPU）；与渲染机同一套 V5 渲染器 / 模块 / 配方，只是母帧 360 px（`produce.mjs --sandbox --size 360`，全 8 套母帧 + 10 段合成跑通，27 分钟）。
正式样片在渲染机 1080 母帧 → 720 片段。沙箱产物（低清 mp4、总览图）不进 Git。

## 1. 姿态（`tools/flare2-moves-r3/check.mjs` → `selfcheck-pose.py`）

判定：真地面最低点 ≥ −2 mm（不穿地）、胶囊自穿模 ≥ 0 mm、首尾接缝 < 1 mm、无页面错误。
蜥蜴式的 check.mjs 以瑜伽砖顶（0.1594 m）为“地面”，表中已换回真地面（脚 0 mm = 踩在垫上）。
深蹲的 6 帧求解警告（“手腕已限制在原始手臂能够到达的位置”）是线上 h-squat-lfx1 本来就有的（错对两版逐帧相同），不是本批引入。正面两套 stride 6 取不到第 240 帧，接缝以第 2 节母帧像素为准。

| render | 样本 | 最低接地（真地面，mm） | 自穿模最差（mm，<0 = 穿） | 首尾接缝（mm） | 求解警告帧 | 结论 |
|---|---|---|---|---|---|---|
| vr-idle-q34 | 25 | footR 0 | forearmR|thighR 46.6 | 0.0 | 0 | 过 |
| vr-lizard-q34 | 25 | footR -0.0 | thighR|upperArmR 14.6 | 0.0 | 0 | 过 |
| vr-squat-kneein-front | 40 | footR 0 | shinR|thighL 55 | None | 6 | 过 |
| vr-squat-kneein-q34 | 41 | footR 0 | shinR|thighL 55 | 0.0 | 6 | 过 |
| vr-squat-right-front | 40 | footR 0 | forearmR|torso 63.2 | None | 6 | 过 |
| vr-squat-right-q34 | 41 | footR 0 | forearmR|torso 63.2 | 0.0 | 6 | 过 |

- 错对 vr-squat-kneein-front vs vr-squat-right-front：40 个样本逐关节比较，膝以外最大差 0 mm，膝最大差 137.6 mm；蹲底（2.0 s）膝 x 错 [0.086, -0.086] / 对 [0.221, -0.221]，踝 x [0.15, -0.15]

- 错对 vr-squat-kneein-q34 vs vr-squat-right-q34：41 个样本逐关节比较，膝以外最大差 0 mm，膝最大差 137.6 mm；蹲底（2.0 s）膝 x 错 [0.086, -0.086] / 对 [0.221, -0.221]，踝 x [0.15, -0.15]


## 2. 母帧 → 片段（`compose-vid.py` 的 `_qa/selfcheck.json`，沙箱 360 母帧）

| 片段 | 秒 | 帧 | 首尾接缝（母帧末帧 vs 第 0 帧，>8/255 的像素数） | 全部母帧离画布边最小距离（px / 360） | 结论 |
|---|---|---|---|---|---|
| vid-b-squat-kneein-wrong-q34 | 8.0 | 240 | 0（最大差 0.0） | 22 | 过 |
| vid-b-squat-kneein-right-q34 | 8.0 | 240 | 0（最大差 0.0） | 22 | 过 |
| vid-b-squat-kneein-wrong-front | 8.0 | 240 | 0（最大差 0.0） | 19 | 过 |
| vid-b-squat-kneein-right-front | 8.0 | 240 | 0（最大差 0.0） | 19 | 过 |
| vid-d-thomas-loop-q34 | 5.4 | 162 | 0（最大差 0.0） | 8 | 过 |
| vid-d-thomas-loop-q34-slow | 5.4 | 162 | 0（最大差 0.0） | 8 | 过 |
| vid-d-thomas-loop-side | 5.4 | 162 | 0（最大差 0.0） | 33 | 过 |
| vid-d-thomas-loop-side-slow | 5.4 | 162 | 0（最大差 0.0） | 33 | 过 |
| vid-h-hip-lizard-q34 | 8.0 | 240 | 0（最大差 3.0） | 54 | 过 |
| vid-f-idle-stand-q34 | 4.0 | 120 | 0（最大差 0.0） | 28 | 过 |

- 错对两版共用同一取景窗（cropGroup）：q34 窗 `[2, 4, 342]`、正面窗 `[-4, 0, 356]`（360 母帧坐标）。
- 渲染器自带的投影护栏（投影不碰画布边、不出阴影视锥）8 套全过；托马斯 q34 母帧离画布边最近 8 px / 360（≈ 24 px / 1080），够用。
- 输出格式核对：ffprobe 720×1440（沙箱 --out-size 360 试跑时 360×720）、yuv420p、30 fps；上半 RGB 按下半 alpha 叠到绿底，边缘干净、投影半透明正常。

## 3. 看图（低清总览，人工）

- 膝内扣错 / 对：正面一眼可分（错：蹲底两膝在脚内侧约 6 cm、两膝相距约 17 cm 不相碰；对：膝在第 2–3 脚趾上方）。斜前 3/4 也看得出但不如正面明显。
- 托马斯：光头、无火焰拖尾 / 星点 / 撑地圈，只留地面投影；整圈手撑换手、腿展开都完整入画。平视机位因为人在转，看起来更像“正面平视”，不是固定的人体侧面。
- 蜥蜴式：线上动作本身是 8 秒静态保持，片段里几乎不动（只有呼吸级微动）。
- 待机：呼吸 + 重心左右轻移，4 秒无缝。

注：沙箱跑完后 `gen-recipes.py` 只把配方 `vid` 来源块里的 `baseRecipeSha256` 改成 `baseRecipeSha256Lf`（按 LF 算，Windows CRLF 检出也一致），spec、机位、模型、手型一字未改，画面不受影响；渲染机用全新输出目录，不涉及续跑判定。
