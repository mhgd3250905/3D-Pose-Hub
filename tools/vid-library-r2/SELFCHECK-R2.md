# 视频素材库 r2 · 沙箱自检（2026-12-01）

沙箱演练：`node tools/vid-library-r2/produce.mjs --sandbox --size 360`（母帧 360 px，只用于自检；渲染机按 1080 出正式样片），之后 `compose-vid.py --need-kp` 合成；姿态逐帧检查 `tools/flare2-moves-r3/check.mjs --stride 6`（同一配方、同一求解）。
本批 **10 段 / 10 套母帧**，全部 hub 渲染，片段取母帧 [1, N]。原计划的 `vid-h-desk-fig4-q34r`（`vr-desk-fig4-q34r`）因线上 `o-seated-fig4` 自带 shinR|thighL −10.9 mm 穿模撤出本批，改 PLAN.md P1「需先修动作」，下表不含。

## 1. 片段（compose-vid.py）

| 片段 | render | 类别 | 机位 | 帧 / 秒 | 首尾循环 | 接缝像素 >8 | 冷启动 0 号母帧差（px） | 取景边距（px） | 关键点 |
|---|---|---|---|---|---|---|---|---|---|
| `vid-b-sit-slouch-wrong-side` | `vr-sit-slouch-side` | B | side | 180 / 6 | 是 | 0 | 2 | 33 | 有 |
| `vid-b-sit-slouch-right-side` | `vr-sit-right-side` | B | side | 180 / 6 | 是 | 0 | 37 | 33 | 有 |
| `vid-a-desk-standupback-q34` | `vr-standup-back-q34` | A | q34 | 240 / 8 | 是 | 0 | 0 | 43 | 有 |
| `vid-c-stretch-yawn-q34` | `vr-yawn-q34` | C | q34 | 180 / 6 | 是 | 0 | 0 | 44 | 有 |
| `vid-h-desk-catcow-side` | `vr-desk-catcow-side` | H | side | 240 / 8 | 是 | 0 | 0 | 61 | 有 |
| `vid-h-desk-twist-q34r` | `vr-desk-twist-q34r` | H | q34r | 240 / 8 | 是 | 0 | 0 | 81 | 有 |
| `vid-h-hipflex-chairlunge-side` | `vr-chair-lunge-side` | H | side | 240 / 8 | 是 | 0 | 0 | 49 | 有 |
| `vid-h-chest-doorframe-bq34` | `vr-chest-doorframe-bq34` | H | bq34 | 240 / 8 | 是 | 0 | 0 | 0（墙/门框顶部出画，已接受） | 有 |
| `vid-h-calf-wall-side` | `vr-calf-wall-side` | H | side | 240 / 8 | 是 | 0 | 0 | 0（墙/门框顶部出画，已接受） | 有 |
| `vid-h-quad-stand-q34r` | `vr-quad-stand-q34r` | H | q34r | 240 / 8 | 是 | 0 | 3630 | 60 | 有 |

- 10 段全部 ok：首尾无缝（接缝超阈像素 0），每段都有 `.keypoints.json`。
- 取母帧 [1, N] 的原因：0 号母帧冷启动求解，与 N 号（同一时刻热启动）有像素差，`vr-quad-stand-q34r` 最大 3630 px；从 1 起循环，接缝不大于普通一步。
- `vid-h-calf-wall-side`、`vid-h-chest-doorframe-bq34` 取景边距 0 = 墙 / 门框道具顶部出画（人物完整），统筹已接受。

## 2. 姿态（check.mjs，按 stride 6 抽样）

| render | 样本 | 最低接地（mm） | 自穿模最差（mm，<0 = 穿） | 求解警告帧 | 坐面接触（mm，最低–最高） | 膝最小角 L/R（°） | 肘最小角 L/R（°） | 结论 |
|---|---|---|---|---|---|---|---|---|
| `vr-sit-right-side` | 30 | footR 0 | forearmL\|thighL 41.5 | 0 | 1.3–2.7（30 样本） | 92.1 / 92.1 | 100 / 100 | 过 |
| `vr-sit-slouch-side` | 30 | footR 0 | forearmR\|torso 22.7 | 0 | -8.1–-6.3（30 样本） | 83.3 / 83.3 | 70.2 / 70.2 | 过 |
| `vr-standup-back-q34` | 40 | footR 0 | forearmR\|thighR 4.9 | 0 | 1.9–7.5（12 样本） | 89.1 / 89.1 | 68 / 68 | 过 |
| `vr-yawn-q34` | 30 | footR 0 | forearmL\|thighL 53.6 | 0 | — | 179 / 179 | 141.1 / 141.1 | 过 |
| `vr-desk-catcow-side` | 40 | footR 0 | shinR\|thighL 26.3 | 0 | -3.1–2.3（40 样本） | 91.3 / 91.3 | 89.7 / 89.7 | 过 |
| `vr-desk-twist-q34r` | 40 | footR 0 | forearmL\|thighL 36.9 | 0 | 1.4–1.4（40 样本） | 95.3 / 95.3 | 105.4 / 67.5 | 过 |
| `vr-chair-lunge-side` | 40 | footR 0 | forearmL\|torso 23.8 | 0 | — | 118.5 / 148.1 | 67.7 / 63.2 | 过 |
| `vr-chest-doorframe-bq34` | 40 | footR 0 | shinL\|thighR 108.6 | 0 | — | 161.2 / 156.7 | 74.5 / 74.5 | 过 |
| `vr-calf-wall-side` | 40 | footR 0 | forearmL\|torso 171.2 | 9 | — | 139.2 / 172.4 | 102.2 / 102.3 | 过 |
| `vr-quad-stand-q34r` | 40 | footL 0 | shinR\|torso 45.2 | 0 | — | 179 / 23.7 | 70.2 / 132.1 | 过 |

- 10 套全部过：无穿地、无自穿模（最小正间隙 `vr-standup-back-q34` forearmR\|thighR 4.9 mm）、无页面错误。
- `vr-calf-wall-side` 有 9 个求解警告帧（线上 h-wall-calf 原样复用，接地 / 穿模都过）。
- `vr-sit-slouch-side` 坐面接触 −8.1 ~ −6.3 mm：驼背坐在尾骨上，臀部略压进办公椅坐面（几毫米），原自检判过，看片时留意。

## 3. 错对

- `vid-b-sit-slouch`（wrong = `vr-sit-slouch-side`，right = `vr-sit-right-side`）：30 个样本逐关节比较；错−对偏移随时间的最大变化 2.38 mm（<3 mm，动作逐帧同步，只差设定点）；完全不变的关节：leftAnkle、leftToe、rightAnkle、rightToe；差最大：head 179.0 mm、neck 125.9 mm、leftShoulder 110.2 mm、rightShoulder 110.2 mm、shoulderCenter 110.2 mm。
- 驼背幅度保持现状（统筹定）：V5 骨架腰部只有一个关节，整条背的圆弧受限；后续可考虑加胸椎分段（见 PLAN.md 第 6 节）。

## 4. 总览图

沙箱总览图（10 段，每段 4 帧，关键点红 = 左、蓝 = 右）在沙箱生成，不入库；渲染机正式出片后由 produce.mjs 交付到 `qa/vid-library-r1` 的 `deliver/r2/qa/clips-overview.jpg`。
