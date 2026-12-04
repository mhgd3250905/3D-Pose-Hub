# 健身动作 · 第八批（Anti 分支 `antigravity/fitness-b8-anti`）

基线 `origin/main` `9f22b132`（按 `e9807cef` 改单仅交付前 5 项，并按 `95690415` 完成 3 项退修一轮）。采用 V5 健身身体（`coach-v3r3-wristfix.glb` + toon，`training-human-v3-armfix@0.1.0-r2`），未改 `pinnedSources`、共享模型、`index`、`ai-tags` 与默认配置。只出沙箱 `4×4` 拼图预览，**未渲染 mp4、未经人工看样定版**；所有条目保持 `reviewed:false`、`releaseEligible:false`。

## 动作清单（4 项入批，`h-seated-straddle-side-bend` 接缝两轮未过线已按规矩跳过不入库）

| # | id | 名称 | 时长 | 节奏 / 说明 | 规格 / 配方 / 文案 / 拼图 |
|---|---|---|---|---|---|
| 1 | `h-frog-rock` | 青蛙式前后摇 | 6 s | 退修通过（前臂与膝胫全周期稳贴垫 `[-1.5, +3.3] mm`） | [spec](../../../drill-anim/specs/h-frog-rock.js) · [recipe](recipes/h-frog-rock.json) · [text](../v3-text/h-frog-rock.json) · [sheet](previews/h-frog-rock-sheet.png) |
| 2 | `h-seated-straddle-side-bend` | 分腿坐侧屈 | 6.5 s (195f) | **已跳过不入库**（渲染接缝两轮未过线：`0.295 -> 0.267`，首尾右前臂内缘不一致，编码前 RGB 差 `0.035`） | [spec](../../../drill-anim/specs/h-seated-straddle-side-bend.js) · [recipe](recipes/h-seated-straddle-side-bend.json) · [text](../v3-text/h-seated-straddle-side-bend.json) · [sheet](previews/h-seated-straddle-side-bend-sheet.png) |
| 3 | `h-chair-lateral-leg-swing` | 扶椅左右摆腿 | 6 s | 已收去渲染（外摆 +38°→前扫内收 -20°→回中） | [spec](../../../drill-anim/specs/h-chair-lateral-leg-swing.js) · [recipe](recipes/h-chair-lateral-leg-swing.json) · [text](../v3-text/h-chair-lateral-leg-swing.json) · [sheet](previews/h-chair-lateral-leg-swing-sheet.png) |
| 4 | `h-half-kneeling-hip-rock` | 半跪髋前推摇 | 6 s | 已收去渲染（叉腰平推 +12 cm） | [spec](../../../drill-anim/specs/h-half-kneeling-hip-rock.js) · [recipe](recipes/h-half-kneeling-hip-rock.json) · [text](../v3-text/h-half-kneeling-hip-rock.json) · [sheet](previews/h-half-kneeling-hip-rock-sheet.png) |
| 5 | `h-sphinx` | 狮身人面式 | 6 s | 退修通过（肘落肩下 `100.9..105.6°`，前臂贴垫 `+1.2 mm`） | [spec](../../../drill-anim/specs/h-sphinx.js) · [recipe](recipes/h-sphinx.json) · [text](../v3-text/h-sphinx.json) · [sheet](previews/h-sphinx-sheet.png) |

## 沙箱自检（`tools/fitness-b8-anti/check.mjs`，stride 9，V5 蒙皮网格；下述肘夹均直接报 V5 实测读数 `v5PinchMin`，完整明细见 `previews/<id>.metrics.json`）

- 全批 5/5 均达 **`solverWarnFrames = 0`、`pageErrors = 0`、`maxPosErrMm = 0.0 mm`、`pins drift = 0.0 mm`**，全部胶囊自碰间隙均 **`>= +24.8 mm`**；首尾帧 `f0` vs `f179` 骨骼最大位置差 `0.0 mm`；文案 `--tempo` 5/5 通过且无禁用医疗词汇。
- **h-frog-rock**（21 帧，退修后）：`v5PinchMin = 0.788`；`elbow 60.8..82.2°`、`knee 89.0..103.4°`；全周期贴垫全部落在 `[-1.5, +3.3] mm`（`f0/f179` 首尾帧 `forearmR/L +2.7/+2.6 mm`、`thigh +3.1 mm`、`shin +3.3/+3.1 mm`、`footL/R +1.8 mm`、`handL/R +1.9/+2.7 mm`；全周期最低 `forearmR/L -0.5/-0.6 mm`、`shinR -1.5 mm`）；`selfClipWorst +120.5 mm`；`loop_mm = 0.0 mm`。
- **h-seated-straddle-side-bend**（24 帧采样，总 195 帧 / 6.5 s，接缝退修后）：`v5PinchMin = 0.818`（`elbowPinchMin = 0.952`）；`elbow 59.3..150.7°(L) / 109.3..119.0°(R)`、`knee 175.5°`；`footR/L = +1.7 mm`（脚跟稳定贴垫，在 `±5 mm` 内）；`thighL/R +3.7/+4.6 mm`、`shinL/R +12.8/+13.3 mm`、`torso +17.1 mm`；`selfClipWorst +33.5 mm`（`forearmR|thighR`）；`f180..f194` 与 `f0..f14` 共 30 帧（1.0 s）完全静止一致，`loop_mm = 0.0 mm`。
- **h-chair-lateral-leg-swing**（23 帧）：`v5PinchMin = 0.852`；`elbow 108.1°(L) / 107.5°(R)`、`knee 171.3°(L) / 167.2..168.5°(R)`；`floorWorst = footL 0.0 mm`（`footR +2.4 mm`）；对椅子最小距离 `boxMinMm.shinR = +23.8 mm`；`selfClipWorst +24.8 mm`（`shinR|thighL`）。
- **h-half-kneeling-hip-rock**（22 帧）：`v5PinchMin = 0.841`；`elbow 95.1°`、`knee 71.2..92.7°(L) / 70.4..88.3°(R)`；`footL/R 0.0`、`thighR -0.9`、`shinR -1.4 mm`；`selfClipWorst +55.2 mm`；`kneeToeRange [0.1, 0.1] mm`。
- **h-sphinx**（22 帧，退修后）：`v5PinchMin = 0.735`；`elbow 100.9..105.6°`（肘落肩下近直角屈肘）、`knee 177.8°`；`forearmR/L = +1.2/+1.2 mm`（起止前臂平贴垫 `±5 mm`，中段抬胸 `+6.6..+7.0 mm`）、`torso +1.9 mm`、`handL/R +1.9/+2.7 mm`、`footL/R +3.3 mm`；`selfClipWorst +81.1 mm`；`loop_mm = 0.0 mm`。

## 未做

- 未改动 `pinnedSources`、`drill-anim/data/home-pr-candidates.json`、`drill-anim/verify.mjs`、`catalog/ai-tags/*` 及任何共享默认配置。
- 未渲染 mp4（按沙箱预览要求仅产出 `4×4` 拼图），所有条目保持 `reviewed:false`、`releaseEligible:false`，待 `mhgd` 看样定版后再决定是否进入渲染批次。
