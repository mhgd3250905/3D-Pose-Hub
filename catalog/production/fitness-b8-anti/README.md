# 健身动作 · 第八批（Anti 分支 `antigravity/fitness-b8-anti`）

基线 `origin/main` `9f22b132`（按 `e9807cef` 改单仅交付前 5 项；后 2 项已由 `mhgd` 接走）。采用 V5 健身身体（`coach-v3r3-wristfix.glb` + toon，`training-human-v3-armfix@0.1.0-r2`），未改 `pinnedSources`、共享模型、`index`、`ai-tags` 与默认配置。只出沙箱 `4×4` 拼图预览，**未渲染 mp4、未经人工看样定版**；所有条目保持 `reviewed:false`、`releaseEligible:false`。

## 动作清单（全部 5 项均通过沙箱自检，0 项跳过）

| # | id | 名称 | 时长 | 节奏 / 说明 | 规格 / 配方 / 文案 / 拼图 |
|---|---|---|---|---|---|
| 1 | `h-frog-rock` | 青蛙式前后摇 | 6 s | 2-1.5-2.5（前臂撑垫后坐摇） | [spec](../../../drill-anim/specs/h-frog-rock.js) · [recipe](recipes/h-frog-rock.json) · [text](../v3-text/h-frog-rock.json) · [sheet](previews/h-frog-rock-sheet.png) |
| 2 | `h-seated-straddle-side-bend` | 分腿坐侧屈 | 6 s | 2-1.5-2.5（右屈、左臂画弧过头） | [spec](../../../drill-anim/specs/h-seated-straddle-side-bend.js) · [recipe](recipes/h-seated-straddle-side-bend.json) · [text](../v3-text/h-seated-straddle-side-bend.json) · [sheet](previews/h-seated-straddle-side-bend-sheet.png) |
| 3 | `h-chair-lateral-leg-swing` | 扶椅左右摆腿 | 6 s | 外摆 +38°→前扫内收 -20°→回中 | [spec](../../../drill-anim/specs/h-chair-lateral-leg-swing.js) · [recipe](recipes/h-chair-lateral-leg-swing.json) · [text](../v3-text/h-chair-lateral-leg-swing.json) · [sheet](previews/h-chair-lateral-leg-swing-sheet.png) |
| 4 | `h-half-kneeling-hip-rock` | 半跪髋前推摇 | 6 s | 2-1.2-2.8（叉腰平推 +12 cm） | [spec](../../../drill-anim/specs/h-half-kneeling-hip-rock.js) · [recipe](recipes/h-half-kneeling-hip-rock.json) · [text](../v3-text/h-half-kneeling-hip-rock.json) · [sheet](previews/h-half-kneeling-hip-rock-sheet.png) |
| 5 | `h-sphinx` | 狮身人面式 | 6 s | -25°↔-32° 展胸微呼吸保持 | [spec](../../../drill-anim/specs/h-sphinx.js) · [recipe](recipes/h-sphinx.json) · [text](../v3-text/h-sphinx.json) · [sheet](previews/h-sphinx-sheet.png) |

## 沙箱自检（`tools/fitness-b8-anti/check.mjs`，stride 9，V5 蒙皮网格；完整明细见 `previews/<id>.metrics.json`）

- 全批 5/5 均达 **`solverWarnFrames = 0`、`pageErrors = 0`、`maxPosErrMm = 0.0 mm`、`pins drift = 0.0 mm`**，且全部胶囊自碰距离均 **`> +24 mm`**（无自穿插）；首尾帧 `f0` vs `f179` 骨骼最大位置差 `0.0 mm`、关节角差 `0.0°`；文案 `--tempo` 5/5 通过且无禁用医疗词汇。
- **h-frog-rock**（21 帧）：`elbowPinchMin 0.832`（V5 `0.732`，前臂紧凑折叠 `61.3..64.1°`）；`knee 91.9..112.6°`；双膝/小腿/大腿/双脚/双手全部贴垫无穿模（`footL/R +1.8`、`shinR/L +2.5/+2.7`、`thighR/L +2.9/+2.8`、`handL/R +1.9/+2.7`、`forearmR/L +7.5/+7.6 mm`）；`selfClipWorst +139.6 mm`；`f0` vs `f179` 四视角 `0` 像素差。**风险提示**：起始与结束紧凑屈肘 `61.3°` 下 `elbowPinchMin` 为 `0.832`（微低于 `0.85` 参考线），4×4 拼图目视肘窝形态自然无折角。
- **h-seated-straddle-side-bend**（23 帧）：`elbowPinchMin 0.942`（V5 `0.810`）；`elbow 59.1..150.7°(L) / 109.3..119.0°(R)`、`knee 175.5°`；`floorWorst = thighL +4.5 mm`（`thighR 5.4`、`torso 17.5`、`footL/R 17.7 mm`）；`selfClipWorst +26.7 mm`（`forearmR|thighR`）。
- **h-chair-lateral-leg-swing**（23 帧）：`elbowPinchMin 0.992`（V5 `0.852`）；`elbow 108.1°(L) / 107.5°(R)`、`knee 171.3°(L) / 167.2..168.5°(R)`；`floorWorst = footL 0.0 mm`（`footR +2.4 mm`）；对椅子最小距离 `boxMinMm.shinR = +23.8 mm`（无穿椅）；`selfClipWorst +24.8 mm`（`shinR|thighL` 前扫空间充足）；`f0` vs `f179` 四视角 `0` 像素差。
- **h-half-kneeling-hip-rock**（22 帧）：`elbowPinchMin 0.981`（V5 `0.841`）；`elbow 95.1°`、`knee 71.2..92.7°(L) / 70.4..88.3°(R)`；双脚与后膝全周期贴垫（`footL/R 0.0`、`thighR -0.9`、`shinR -1.4 mm`，均在 `±2 mm` 内）；`selfClipWorst +55.2 mm`；`kneeToeRange [0.1, 0.1] mm`。
- **h-sphinx**（22 帧）：`elbowPinchMin 0.901`（V5 `0.748`）；`elbow 129.2..152.4°`、`knee 177.9°`；全部位离地正间隙（`handL/R 1.9/2.7`、`footL/R 3.3`、`torso 3.5`、`forearmL/R 7.8`、`thighL/R 24.5/30.6 mm`）；`selfClipWorst +81.0 mm`。

## 未做

- 未改动 `pinnedSources`、`drill-anim/data/home-pr-candidates.json`、`drill-anim/verify.mjs`、`catalog/ai-tags/*` 及任何共享默认配置。
- 未渲染 mp4（按沙箱预览要求仅产出 `4×4` 拼图），所有条目保持 `reviewed:false`、`releaseEligible:false`，待 `mhgd` 看样定版后再决定是否进入渲染批次。
