# 健身动作 · 第九批（Anti 分支 `antigravity/fitness-b9-anti`）

基线 `origin/main` `9f22b132`（按 `d4bdaf8a` 接单 9 项；按 `adf6facd` 完成 `h-supine-toe-reach-crunch` 与 `h-plank-alternating-arm-reach` 退修；再按 `0396d4f3` 验收定夺跳过 `h-knuckle-pushup`，并对 `h-chair-sissy-squat`、`h-bowler-squat`、`h-sumo-shoulder-twist` 完成一轮拉升 `v5PinchMin >= 0.81` 及 `h-sumo-shoulder-twist` 首尾 0.50 s 静态接缝缓冲）。采用 V5 健身身体（`coach-v3r3-wristfix.glb` + toon，`training-human-v3-armfix@0.1.0-r2`），未改 `pinnedSources`、共享模型、`index`、`ai-tags` 与默认配置。只出沙箱 `4×4` 拼图预览，**未渲染 mp4、未经人工看样定版**；所有条目保持 `reviewed:false`、`releaseEligible:false`。

## 动作清单（8 项交付复修通过：7 项 0 告警通过，1 项带 12 帧边界告警已收；`h-knuckle-pushup` 已按验收意见跳过）

| # | id | 名称 | 时长 | 状态 / 节奏说明 | 规格 / 配方 / 文案 / 拼图 |
|---|---|---|---|---|---|
| 1 | `h-supine-toe-reach-crunch` | 仰卧直腿触脚尖卷腹 | 6 s | 退修通过（`knee=175.9°` 真伸直，`waist 3..41°` 肩胛明显离垫） | [spec](../../../drill-anim/specs/h-supine-toe-reach-crunch.js) · [recipe](recipes/h-supine-toe-reach-crunch.json) · [text](../v3-text/h-supine-toe-reach-crunch.json) · [sheet](previews/h-supine-toe-reach-crunch-sheet.png) |
| 2 | `h-plank-alternating-arm-reach` | 直臂平板交替前伸手 | 6 s | 退修通过（全周期撑臂肘 `173.8..174.7°`、双膝 `176.0°` 一条直线） | [spec](../../../drill-anim/specs/h-plank-alternating-arm-reach.js) · [recipe](recipes/h-plank-alternating-arm-reach.json) · [text](../v3-text/h-plank-alternating-arm-reach.json) · [sheet](previews/h-plank-alternating-arm-reach-sheet.png) |
| 3 | `h-sumo-shoulder-twist` | 马步压肩扭转 | 6.5 s (195 帧) | 退修通过（首尾各 0.50 s 静态中立缓冲，`v5PinchMin 0.839`） | [spec](../../../drill-anim/specs/h-sumo-shoulder-twist.js) · [recipe](recipes/h-sumo-shoulder-twist.json) · [text](../v3-text/h-sumo-shoulder-twist.json) · [sheet](previews/h-sumo-shoulder-twist-sheet.png) |
| 4 | `h-knuckle-pushup` | 拳面俯卧撑 | 6 s | **已按验收跳过**（握拳手型不合规范且 `v5PinchMin 0.736` 偏低，保留原文件不入批） | [spec](../../../drill-anim/specs/h-knuckle-pushup.js) · [recipe](recipes/h-knuckle-pushup.json) · [text](../v3-text/h-knuckle-pushup.json) · [sheet](previews/h-knuckle-pushup-sheet.png) |
| 5 | `h-bear-bird-dog` | 熊式悬膝对侧伸展 | 6 s | 通过（双膝悬空离垫 +15~16 mm 交替对侧伸展） | [spec](../../../drill-anim/specs/h-bear-bird-dog.js) · [recipe](recipes/h-bear-bird-dog.json) · [text](../v3-text/h-bear-bird-dog.json) · [sheet](previews/h-bear-bird-dog-sheet.png) |
| 6 | `h-skater-squat` | 滑冰者单腿蹲 | 6 s | 通过（单腿下蹲，后膝/脚全程悬空 +55~125 mm） | [spec](../../../drill-anim/specs/h-skater-squat.js) · [recipe](recipes/h-skater-squat.json) · [text](../v3-text/h-skater-squat.json) · [sheet](previews/h-skater-squat-sheet.png) |
| 7 | `h-bowler-squat` | 保龄球手单腿蹲 | 6 s | 退修通过（修正肘极面与前探臂展，`v5PinchMin 0.824`） | [spec](../../../drill-anim/specs/h-bowler-squat.js) · [recipe](recipes/h-bowler-squat.json) · [text](../v3-text/h-bowler-squat.json) · [sheet](previews/h-bowler-squat-sheet.png) |
| 8 | `h-chair-sissy-squat` | 扶椅西西深蹲 | 6 s | 退修通过（微调椅位与左扶手点，`v5PinchMin 0.824`） | [spec](../../../drill-anim/specs/h-chair-sissy-squat.js) · [recipe](recipes/h-chair-sissy-squat.json) · [text](../v3-text/h-chair-sissy-squat.json) · [sheet](previews/h-chair-sissy-squat-sheet.png) |
| 9 | `h-typewriter-pushup` | 打字机俯卧撑 | 6 s | **修满 2 轮仍有 12 帧腿长限位告警（见下说明）** | [spec](../../../drill-anim/specs/h-typewriter-pushup.js) · [recipe](recipes/h-typewriter-pushup.json) · [text](../v3-text/h-typewriter-pushup.json) · [sheet](previews/h-typewriter-pushup-sheet.png) |

## 沙箱自检（`tools/fitness-b9-anti/check.mjs`，stride 9，V5 蒙皮网格；下述肘夹均为 V5 实测读数 `v5PinchMin`，完整明细见 `previews/<id>.metrics.json`）

- 全部 9/9 双语文本 `text.py --tempo` 通过（`failed: 0, warnings: 0`），无禁用医疗词汇；全部 9/9 `pageErrors = 0`、贴地误差均在 `[-0.1, +1.9] mm`、全部胶囊自碰间隙 `>= +35.4 mm`、首位闭环 `loop_mm <= 1.15 mm`（其余 8 项 `0.0 mm`）。
- **1. `h-supine-toe-reach-crunch`**（23 帧，退修后）：`warn=0, err=0, posErr=0.0 mm`；`v5PinchMin 0.842`；`elbow 174.8..174.9°`、`knee 175.9°`（真伸直）；`waist 3..41°` 上背与肩胛明显离垫、`floorWorst torso +0.2 mm`；`selfClipWorst +56.7 mm`（`forearmR|shinR`）。
- **2. `h-plank-alternating-arm-reach`**（22 帧，退修后）：`warn=0, err=0, posErr=0.0 mm`；`v5PinchMin 0.843`；`elbow 173.8..174.7°`（撑臂与前伸臂均 `>=172°`）、`knee 176.0°`（双膝全程 `>=172°` 一条直线）；`floorWorst footR 0.0 mm`（`handL/R +1.9/+2.7 mm`）；`pins 0.0 mm`；`selfClipWorst +113.3 mm`。
- **3. `h-sumo-shoulder-twist`**（22 帧 / 6.5 s / 195 帧，退修后）：`warn=0, err=0, posErr=0.0 mm`；`v5PinchMin 0.839`（原 `0.789`）；`elbowPinchMin 0.971`；`elbow 152.6..163.1°`、`knee 85.1°`；`floorWorst footR 0.0 mm`；`pins 0.0 mm`；`kneeToe +6.2 mm`；`selfClipWorst -3.1 mm`（`forearmL|thighL`，扶腿掌轻贴大腿内侧）；首尾各 `0.50 s`（跨首尾共 `30 帧 / 1.0 s`）静态中立缓冲，与 `12 fps` 预览及 `30 fps` 渲染整帧对齐。
- **4. `h-knuckle-pushup`**（23 帧，**已跳过不入批**）：`warn=0, err=0, posErr=0.0 mm`；`v5PinchMin 0.736`（深俯卧撑 88° 屈肘）；按 `0396d4f3` 验收意见跳过，不再修改。
- **5. `h-bear-bird-dog`**（22 帧）：`warn=0, err=0, posErr=0.0 mm`；`v5PinchMin 0.834`；`elbow 166.5..170.3°`、`knee 83.8..171.1°`；`floorWorst footR +0.9 mm`（悬空膝/胫 `thigh +16.1/+16.4 mm, shin +14.8/+14.9 mm`，撑手 `handL/R +1.9/+2.7 mm`）；`selfClipWorst +52.4 mm`。
- **6. `h-skater-squat`**（23 帧）：`warn=0, err=0, posErr=0.02 mm`；`v5PinchMin 0.840`；`elbow 160.4..160.7°`、`knee 73.9..157.4°(L) / 84.0..131.1°(R)`；`floorWorst footL 0.0 mm`（后腿悬空 `footR +54.9, thighR +124.5, shinR +120.3 mm`）；`pins 0.0 mm`；`kneeToe(L) -0.3..+4.4 mm`；`selfClipWorst +109.8 mm`。
- **7. `h-bowler-squat`**（23 帧，退修后）：`warn=0, err=0, posErr=0.02 mm`；`v5PinchMin 0.824`（原 `0.783`）；`elbowPinchMin 0.950`；`elbow 153.5°`、`knee 80.8..157.2°(L) / 96.2..128.3°(R)`；`floorWorst footL 0.0 mm`（扫腿悬空 `footR +67.9, thighR +271.0, shinR +252.5 mm`）；`pins 0.0 mm`；`kneeToe(L) +2.3..+10.7 mm`；`selfClipWorst +35.6 mm`（`forearmL|thighL`）。
- **8. `h-chair-sissy-squat`**（23 帧，退修后）：`warn=0, err=0, posErr=0.0 mm`；`v5PinchMin 0.824`（原 `0.794`）；`elbowPinchMin 0.964`；`elbow 112.0..138.2°(L) / 149.5°(R)`、`knee 89.6..176.4°`；`floorWorst footR -0.1 mm`；`pins(leftHand) 0.0 mm`；椅具最小净距 `boxMinMm.shinL = +140.2 mm`；`selfClipWorst +60.5 mm`。
- **9. `h-typewriter-pushup`（例外说明 / 已达 2 轮修订上限）**：`err=0, posErr=0.0 mm`、`v5PinchMin 0.829`、`elbow 88.0..175.0°`、`floorWorst footR 0.0 mm`（`handL/R +1.9/+2.7 mm`）、`pins(leftHand/rightHand) 0.0 mm`、`selfClipWorst +99.6 mm`，`4×4` 拼图动作姿态完整；**但 `solverWarnFrames = 12`**（`f45..81` 右脚踝、`f99..135` 左脚踝提示 `按真实腿长限制`）。原因：宽手距 `±0.45 m` 低位水平大幅横移（`pz ≈ ±0.22 m`）且锁趾撑地时，远离移动侧的直腿斜跨距离拉至 `179.9°` 物理腿长边界。已执行 2 轮收脚位修订（`at.x: 1.235 → 1.180 → 1.158, stance ±0.135`）仍因横向几何拉距保留该 12 帧边界告警，按“最多改两轮、未过原因写清”规则保留成品并如实上报。

## 未做

- 未改动 `pinnedSources`、`drill-anim/data/home-pr-candidates.json`、`drill-anim/verify.mjs`、`catalog/ai-tags/*` 及任何共享默认配置。
- 未渲染 mp4（按沙箱预览要求仅产出 `4×4` 拼图），所有条目保持 `reviewed:false`、`releaseEligible:false`，待 `mhgd` 看样定版后再决定是否进入渲染批次。
