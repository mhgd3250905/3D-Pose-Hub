# 健身动作 · 第二批（Hark 分支 `qua/fitness-b2-hark`）

基线 `origin/main` `9f22b132`。V5 健身身体（`coach-v3r3-wristfix.glb` + toon，`training-human-v3-armfix@0.1.0-r2`），未改 current-approved-look、共享模型和默认值。只出沙箱预览，**未渲染 mp4、未经用户看样**；所有条目 `reviewed:false`、`releaseEligible:false`。

## 动作

| id | 名称 | 时长 | 节奏 | 规格 / 配方 / 文案 / 拼图 |
|---|---|---|---|---|
| `h-sumo-squat` | 宽距相扑深蹲 | 7 s（2 下） | 2-0-1 + 站 0.5 s | [spec](../../../drill-anim/specs/h-sumo-squat.js) · [recipe](recipes/h-sumo-squat.json) · [text](../v3-text/h-sumo-squat.json) · [sheet](previews/h-sumo-squat-sheet.png) |
| `h-curtsy-lunge` | 屈膝礼交叉弓步 | 7 s（右、左各 1） | 2-0-1 + 站 0.5 s | [spec](../../../drill-anim/specs/h-curtsy-lunge.js) · [recipe](recipes/h-curtsy-lunge.json) · [text](../v3-text/h-curtsy-lunge.json) · [sheet](previews/h-curtsy-lunge-sheet.png) |
| `h-prone-neck-extension` | 俯卧抬头颈后伸 | 7 s（1 下） | 2-2-2 + 休 1 s | [spec](../../../drill-anim/specs/h-prone-neck-extension.js) · [recipe](recipes/h-prone-neck-extension.json) · [text](../v3-text/h-prone-neck-extension.json) · [sheet](previews/h-prone-neck-extension-sheet.png) |

取消 / 跳过（见 `family.json` `skipped`）：`h-neck-isometric-hand` = 已有 `t-standing-neck-isometric`；`h-wall-forearm-slide-liftoff` = 已有 `h-wall-forearm-slide-lift-off`（full-body-gaps-r3）。两项均未制作。

## 沙箱自检（`tools/fitness-b2-hark/check.mjs --stride 6`，V5 蒙皮网格；数值见 `previews/<id>.metrics.json`）

- 肘部比 = `tools/pose-fix-1108/elbow-pinch-metric.js`（原文件不改）在同帧 hub 网格上的 minRatio，参考 ≥0.85。check.mjs 另记同方法在 V5 皮肤上的比值（`v5Pinch`，仅参考：已发布 h-sumo-pry 合十同肘角时 hub 0.93 / V5 0.80）。
- **h-sumo-squat**：双脚零漂移、离地 0.0 mm；站立膝 174°，最低点膝 68°（大腿近水平）；膝心偏脚尖线 −18.9…+2.3 mm（膝对脚尖）；掌-躯干 −1.6…+4.6 mm，双掌 1.3 mm；肘部比 ≥0.885；maxPosErr 0.09 mm，求解告警 0。
- **h-curtsy-lunge**：前脚全掌零漂移、离地 0.0 mm；后脚前掌着地（脚骨在后跟抬起时移动 18 mm，脚尖不动，同 h-reverse-lunge）；后膝最低离地 70 mm；站立膝 171°、底部前/后膝 61°/60°；前膝偏脚尖线 0…+27 mm（略偏外，不内扣）；手-髋 0.2…4.4 mm；肘部比 ≥0.855；交叉时两大腿内侧网格互入最深 18 mm（底部，真人此处软组织贴合；镜头从前腿外侧看，被前腿挡住）；求解告警 1 帧（换侧瞬间脚踝按腿长限制）。机位正前偏 30°（前腿一侧，`dir [0.5,0.2,0.87]`），交叉的后腿在画面里与前腿分开。
- **h-prone-neck-extension**：躯干最低点离垫 1.0–2.0 mm；头部皮肤离垫 17 mm（静止）→ 70 mm（保持）；双手零漂移、离垫 1.2/2.1 mm；前臂 11 mm、上臂 63 mm（左右对称）；肘部比 ≥0.97；求解告警为两踝按腿长限制（proneBody 共用腿，腿已伸直，不影响画面）。头部动作只在 V5 上画（`v5r2.head`，`tools/fitness-b2-hark/v5/v5r2-ext.js` = neck-relief-r1 同文件副本）。

## 未做

- 未登记 `drill-anim/data/home-pr-candidates.json`、`catalog/ai-tags/actions/`、语义候选与索引（共享文件，留到合并时统一登记，避免与并行分支冲突）。
- 未渲染 mp4（交渲染机）。
