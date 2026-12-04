# 健身动作 · 第四批（Anti 分支 `antigravity/fitness-b4`）

基线 `origin/main` `9f22b132`。采用 V5 健身身体（`coach-v3r3-wristfix.glb` + toon，`training-human-v3-armfix@0.1.0-r2`），未改 `pinnedSources`、共享模型和默认值。只出沙箱 4×4 拼图预览，**未渲染 mp4、未经人工看样定版**；所有条目保持 `reviewed:false`、`releaseEligible:false`。

## 动作清单

| # | id | 名称 | 时长 | 节奏 | 规格 / 配方 / 文案 / 拼图 |
|---|---|---|---|---|---|
| 1 | `h-toy-soldier-kick` | 原地直腿前踢点手 | 6 s（右/左各 1 次） | 1-0-1 | [spec](../../../drill-anim/specs/h-toy-soldier-kick.js) · [recipe](recipes/h-toy-soldier-kick.json) · [text](../v3-text/h-toy-soldier-kick.json) · [sheet](previews/h-toy-soldier-kick-sheet.png) |
| 2 | `h-shin-box-get-up` | 90/90 起身到跪立 | 6 s（左侧 1 轮） | 2-1-2 | [spec](../../../drill-anim/specs/h-shin-box-get-up.js) · [recipe](recipes/h-shin-box-get-up.json) · [text](../v3-text/h-shin-box-get-up.json) · [sheet](previews/h-shin-box-get-up-sheet.png) |
| 3 | `h-hip-hike` | 单腿站凳提髋 | 6 s（左腿站凳 1 轮） | 2-1-2 | **已跳过**（两轮未过，见下）。[spec](../../../drill-anim/specs/h-hip-hike.js) · [recipe](recipes/h-hip-hike.json) · [text](../v3-text/h-hip-hike.json) · [sheet](previews/h-hip-hike-sheet.png) |
| 4 | `h-db-floor-pullover` | 仰卧屈膝哑铃上拉 | 7 s（1 轮） | 3-1-2 | [spec](../../../drill-anim/specs/h-db-floor-pullover.js) · [recipe](recipes/h-db-floor-pullover.json) · [text](../v3-text/h-db-floor-pullover.json) · [sheet](previews/h-db-floor-pullover-sheet.png) |
| 5 | `h-standing-knee-to-elbow` | 站姿对侧提膝碰肘 | 9 s（左/右各 1 次） | 2-1-1 | [spec](../../../drill-anim/specs/h-standing-knee-to-elbow.js) · [recipe](recipes/h-standing-knee-to-elbow.json) · [text](../v3-text/h-standing-knee-to-elbow.json) · [sheet](previews/h-standing-knee-to-elbow-sheet.png) |
| 6 | `h-gate-pose` | 跪姿门闩式侧伸 | 9 s（右伸腿侧弯 1 轮） | 3-3-2 | [spec](../../../drill-anim/specs/h-gate-pose.js) · [recipe](recipes/h-gate-pose.json) · [text](../v3-text/h-gate-pose.json) · [sheet](previews/h-gate-pose-sheet.png) |
| 7 | `h-duck-walk` | 深蹲鸭子步 | 8 s（前 4 步+后退 4 步） | 每步 1 s | [spec](../../../drill-anim/specs/h-duck-walk.js) · [recipe](recipes/h-duck-walk.json) · [text](../v3-text/h-duck-walk.json) · [sheet](previews/h-duck-walk-sheet.png) |
| 8 | `h-shoulder-cars` | 站姿肩关节控制画圈 | 16 s（正/反各 1 圈） | 每圈 8 s | [spec](../../../drill-anim/specs/h-shoulder-cars.js) · [recipe](recipes/h-shoulder-cars.json) · [text](../v3-text/h-shoulder-cars.json) · [sheet](previews/h-shoulder-cars-sheet.png) |
| 9 | `h-deep-squat-heel-raise` | 全蹲位提踵 | 7 s（1 轮） | 2-2-2 | [spec](../../../drill-anim/specs/h-deep-squat-heel-raise.js) · [recipe](recipes/h-deep-squat-heel-raise.json) · [text](../v3-text/h-deep-squat-heel-raise.json) · [sheet](previews/h-deep-squat-heel-raise-sheet.png) |

## 查重说明

- `h-deep-squat-heel-raise` 与 `origin/main` 既有 `h-bent-knee-calf-raise-rr7-kn1.js`（约 40° 微屈膝站姿比目鱼肌提踵）蹲深完全不同，按要求保留制作全蹲底提踵。其余 8 项在 `origin/main` 中均无同款。

## 沙箱自检（`tools/fitness-b4-anti/check.mjs`，stride 9，V5 蒙皮网格；完整明细见 `previews/<id>.metrics.json`）

- 9 项全部 `solverWarnFrames = 0`、`pageErrors = 0`、`posErrWorst = 0.0 mm`。
- **h-toy-soldier-kick**（23 帧）：`elbowPinchMin 0.986`（V5 `0.838`）；`elbow 172.0..172.3°`，`knee 169.2..177.7°`；支撑脚漂移 `0.0 mm`；离地最低 `footL/R 0.2 mm`；点手间距 `handL>footR 81.0 mm`、`handR>footL 80.9 mm`；`selfClipWorst forearmR|shinL -20.8 mm`（峰值帧肘脚胶囊近似，拼图所见手指轻触脚尖不穿模）。
- **h-shin-box-get-up**（24 帧）：`elbowPinchMin 0.848`（V5 `0.719`）；`knee 69.6..116.7°`，`elbow 72.6..93.6°`；双脚与左小腿钉地漂移 `0.0 mm`，右小腿 `0.1 mm`；离地 `shinR -1.2 mm`（跪立峰值帧在 `−2 mm` 容差内）、`thighL 0.7 mm`、`footL/R 4.1/4.9 mm`；`selfClipWorst +110.8 mm`。
- **h-hip-hike（已跳过 — 两轮未过，不进渲染）**：第 2 轮已将提髋放大到 `±9°`、凳面加宽至 `52 cm`、悬空右脚外移至凳外（数值读数 `solverWarnFrames = 0`、`knee L 176.0..176.1° / R 174.3°`、`boxMinMm footL 0.2 mm / footR +79.5 mm`、`handL +1.5 mm`）；但 `mhgd` 人工看样复核判定：**正面视角悬空脚视觉上仍在凳面上方区间、且提髋幅度几乎看不出**。按“同一问题两轮不对就跳过并写原因”原则，本作本批跳过，不派发渲染机。
- **h-db-floor-pullover**（28 帧）：`elbowPinchMin 0.942`（V5 `0.806`）；`elbow 157.1°` 恒定；双脚漂移 `0.0 mm`；离地 `footL/R 0.0 mm`、`torso 5.7 mm`、`upperArmR/L 65.7/65.4 mm`；双手捧单铃距 `handL>handR 26.3..26.8 mm`（居中夹持六角哑铃上片不穿手）；`selfClipWorst +11.9 mm`。
- **h-standing-knee-to-elbow**（32 帧）：`elbow 42.9..43.4°`、`knee 74.0..176.5°`；支撑脚漂移 `0.0 mm`；离地 `footL/R 0.2 mm`；`gap forearmR>thighL 36.4 mm / forearmL>thighR 34.1 mm`、`selfClipWorst +5.9 mm`。**风险提示**：因手放耳侧需要大屈肘（43°），`elbowPinchMin` 为 `0.778`（V5 `0.711`，低于 0.85 参考线），拼图实测肘关节外观清晰未见过度挤压。
- **h-gate-pose**（33 帧）：`elbowPinchMin 0.995`（V5 `0.849`）；`elbow 174.0°`、`knee L 87.0° / R 175.9°`；跪膝与双脚漂移 `0.0 mm`；离地 `footR 0.2 mm`、`shinL 3.4 mm`、`footL 11.0 mm`；`gap handR>shinR -2.7 mm`（侧弯保持时手掌贴靠小腿外侧肌肤不穿插）；`selfClipWorst +41.7 mm`。
- **h-duck-walk**（30 帧）：`elbowPinchMin 0.950`（V5 `0.815`）；`elbow 143.1°`、`knee L 31.8..39.5° / R 35.0..43.8°`；离地 `footL/R 0.0 mm`；`selfClipWorst thighR|upperArmR +22.9 mm`（双臂从膝外侧前伸完全避开大腿）；`kneeToeRange [-28.0, 98.4] mm`（抬脚迈步时相对摆动脚变化，支撑脚稳）。
- **h-shoulder-cars**（56 帧）：`elbowPinchMin 0.981`（V5 `0.836`）；`elbow L 84.3° / R 170.0°` 恒定、`knee 177.0°`；双脚漂移 `0.0 mm`；离地 `footL/R 0.2 mm`；`selfClipWorst +16.8 mm`；正/反两圈过头翻掌流畅。
- **h-deep-squat-heel-raise**（27 帧）：`elbowPinchMin 0.950`（V5 `0.815`）；`elbow 143.1°`、`knee 24.9..35.6°`；离地 `footL/R -0.1 mm`；`selfClipWorst thighL|upperArmL +34.0 mm`；`kneeToeRange [-11.4, 38.6] mm`；`pins ankle 49.3 mm / hubPins toe 10.5 mm`（来自全蹲提踵踮脚跟时的踝上抬前移，拼图证实全程前脚掌贴地）。

## 未做

- 未改动 `pinnedSources`、`drill-anim/data/home-pr-candidates.json`、`drill-anim/verify.mjs`、`catalog/ai-tags/*` 及任何共享默认配置。
- 未渲染 mp4（按本次沙箱预览要求仅产出 `4×4` 拼图）。
