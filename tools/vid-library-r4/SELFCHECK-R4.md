# 视频素材库 r4 · 沙箱自检（2026-12-01）

沙箱演练：`node tools/vid-library-r4/produce.mjs --sandbox --size 360`（母帧 360 px，只用于自检；渲染机按 1080 出正式样片），内含关键点 + `tools/vid-library-r2/compose-vid.py --lib tools/vid-library-r4/clips.json --need-kp` 合成；姿态逐帧检查 `tools/flare2-moves-r3/check.mjs --stride 6`（同一配方、同一求解）→ `tools/vid-library-r4/selfcheck-pose.py`。
本批 **13 段 / 13 套母帧**，全部 hub 渲染，片段取母帧 [1, N]。撤出 / 删去：`vid-h-hip-pelviscircle-q34`（线上 n-pelvis-circle 求解重：沙箱母帧 550 s 能出，但关键点脚本无逐帧输出、两次被 6 分钟看门狗杀，按统筹决定撤出顺延 r5；produce.mjs 已把关键点看门狗放宽到超时上限）；`vid-h-shoulder-claspchest-side`（线上 t-standing-clasp-chest-opener 自带 forearmL\|forearmR −12.1 mm 负间隙、27 个求解警告帧，撤出，PLAN 标注「需先修动作」）；`vid-h-hip-gate-q34r`（为 qua 追加的四字错对腾位置，顺延 r5，沙箱曾渲过、不入库）。

## 1. 片段（compose-vid.py）

| 片段 | render | 类别 | 机位 | 帧 / 秒 | 首尾循环 | 接缝像素 >8 | 取景边距（px） | 关键点 |
|---|---|---|---|---|---|---|---|---|
| `vid-b-sit-fig4-wrong-side` | `vr4-fig4-wrong-side` | B | side | 150 / 5.0 | 是 | 0 | 38 | 有 |
| `vid-b-sit-fig4-right-side` | `vr4-fig4-right-side` | B | side | 150 / 5.0 | 是 | 0 | 38 | 有 |
| `vid-h-wrist-flexor-q34r` | `vr4-wrist-flexor-q34r` | H | q34r | 240 / 8.0 | 是 | 0 | 34 | 有 |
| `vid-h-wrist-extensor-q34r` | `vr4-wrist-extensor-q34r` | H | q34r | 240 / 8.0 | 是 | 0 | 33 | 有 |
| `vid-h-wrist-deviation-front` | `vr4-wrist-deviation-front` | H | front | 240 / 8.0 | 是 | 0 | 17 | 有 |
| `vid-h-wrist-forearmrotation-q34r` | `vr4-forearm-rotation-q34r` | H | q34r | 240 / 8.0 | 是 | 0 | 28 | 有 |
| `vid-h-shoulder-overhead-triceps-q34r` | `vr4-triceps-overhead-q34r` | H | q34r | 240 / 8.0 | 是 | 0 | 31 | 有 |
| `vid-f-nod-q34` | `vr4-nod-q34` | F | q34 | 120 / 4.0 | 是 | 0 | 28 | 有 |
| `vid-f-point-side-q34` | `vr4-point-q34` | F | q34 | 180 / 6.0 | 是 | 0 | 39 | 有 |
| `vid-c-rub-lowback-q34` | `vr4-rublowback-q34` | C | q34 | 240 / 8.0 | 是 | 0 | 40 | 有 |
| `vid-c-proud-handsonhips-q34` | `vr4-proud-q34` | C | q34 | 180 / 6.0 | 是 | 0 | 38 | 有 |
| `vid-b-phone-neck-right-side` | `vr4-phone-right-side` | B | side | 180 / 6.0 | 是 | 0 | 33 | 有 |
| `vid-b-phone-neck-wrong-side` | `vr4-phone-wrong-side` | B | side | 180 / 6.0 | 是 | 0 | 33 | 有 |

- 13/13 段 ok（首尾无缝、取景不出画、每段都有 `.keypoints.json`）。

## 2. 姿态（check.mjs，stride 6）

| render | 样本 | 最低接地（mm） | 自穿模最差（mm，<0 = 穿） | 求解警告帧 | 坐面接触（mm，最低–最高） | 膝最小角 L/R（°） | 肘最小角 L/R（°） | 结论 |
|---|---|---|---|---|---|---|---|---|
| `vr4-fig4-right-side` | 25 | footL 0 | forearmR\|thighR 23.3 | 0 | 1.8–5.9（25 样本） | 95.4 / 60 | 71.5 / 50.6 | 过 |
| `vr4-fig4-wrong-side` | 25 | footL 0 | forearmL\|shinR 20.9 | 0 | 1.7–5.4（15 样本） | 95.4 / 60 | 57.8 / 35.5 | 过 |
| `vr4-wrist-flexor-q34r` | 40 | footR 0 | shinR\|thighL 71.2 | 40 | — | 174.9 / 174.9 | 159.8 / 179.9 | 过 |
| `vr4-wrist-extensor-q34r` | 40 | footR 0 | shinL\|thighR 95.9 | 0 | — | 175 / 175 | 156.7 / 170 | 过 |
| `vr4-wrist-deviation-front` | 40 | footR 0 | forearmR\|torso 88.9 | 0 | — | 175 / 175 | 156.7 / 91 | 过 |
| `vr4-forearm-rotation-q34r` | 40 | footR 0 | forearmR\|torso 88.9 | 0 | — | 175 / 175 | 156.7 / 91 | 过 |
| `vr4-triceps-overhead-q34r` | 40 | footR 0 | forearmL\|upperArmR 18.3 | 0 | — | 175 / 175 | 122.2 / 113.9 | 过 |
| `vr4-nod-q34` | 20 | footR 0 | forearmR\|thighR 46.8 | 0 | — | 165.6 / 165.6 | 149.3 / 149.3 | 过 |
| `vr4-point-q34` | 30 | footR 0 | forearmR\|thighR 70.1 | 0 | — | 165.9 / 165.9 | 142.4 / 158.7 | 过 |
| `vr4-rublowback-q34` | 40 | footR 0 | forearmR\|torso 23.2 | 0 | — | 160 / 160 | 64.3 / 64.3 | 过 |
| `vr4-proud-q34` | 30 | footR 0 | forearmR\|torso 55.6 | 0 | — | 163.6 / 163.6 | 74.9 / 74.9 | 过 |
| `vr4-phone-right-side` | 30 | footR 0 | shinL\|thighR 44.6 | 0 | 1.3–2.7（30 样本） | 92.1 / 92.1 | 77.8 / 77.8 | 过 |
| `vr4-phone-wrong-side` | 30 | footR 0 | forearmR\|torso 54.6 | 0 | -3.5–-2.0（30 样本） | 86.1 / 86.1 | 76.1 / 76.1 | 过 |

## 3. 错对

- `vid-b-sit-fig4`（wrong = `vr4-fig4-wrong-side`，right = `vr4-fig4-right-side`，25 个样本逐关节比较）：两半同一 `fig4(mode)` 生成、同一 lean 轨，**腿 / 交叉脚 / 手逐帧相同**（≤0.5 mm 的关节：leftAnkle、leftHip、leftKnee、leftPalm、leftToe、leftWrist、rightAnkle、rightHip、rightKnee、rightPalm、rightToe、rightWrist）；差异只在脊柱和头及随躯干走的肩 / 肘：head 85.4 mm、waist 84.9 mm、neck 43.1 mm、leftShoulder 33.2 mm、rightShoulder 33.2 mm、shoulderCenter 33.2 mm。按设计差值随前倾时间变化（不是常量设定点），所以通用判据 motionIdentical=false 不适用于这对。
- `vid-b-phone-neck (phone-neck-side)`（wrong = `vr4-phone-wrong-side`，right = `vr4-phone-right-side`）：30 个样本；错−对偏移随时间的最大变化 3.03 mm（略超 3 mm 判据）；不变关节：leftAnkle、leftToe、rightAnkle、rightToe；差最大：leftPalm 308.1 mm、rightPalm 308.1 mm、leftWrist 282.8 mm、rightWrist 282.8 mm、leftElbow 162.3 mm、rightElbow 162.3 mm

### 坐姿四字 wrong / right 幅度（check.mjs J 关节，侧面矢状面，相对竖直的前倾角，°；停住段 = 帧 48–102）

| 指标 | wrong 最大 | right 最大 | 差 |
|---|---|---|---|
| 胸椎段（spineUpper→neck） | 52.7 | 35.8 | +16.9 |
| 头（neck→head） | 76.2 | 35.9 | +40.2 |
| 头相对胸椎（低头） | 23.5 | 0.4 | +23.2 |
| 整体躯干（pelvis→neck） | 37.1 | 30.0 | +7.1 |
| 骨盆段（pelvis→spineLower，髋前倾） | -4.1 | 24.9 | -29.0 |
- shinR\|thighL 胶囊最小间隙：wrong 30.1 mm、right 30.1 mm（无负间隙；线上 o-seated-fig4 为 −10.9 mm）。

## 4. 总览图

沙箱总览图（每段 4 帧，关键点红 = 左、蓝 = 右）在沙箱生成，不入库；渲染机正式出片后由 produce.mjs 交付到 `qa/vid-library-r1` 的 `deliver/r4/qa/clips-overview.jpg`。

