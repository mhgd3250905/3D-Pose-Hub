# 健身动作 · 第五批（Anti 分支 `antigravity/fitness-b4` 续单）

基线 `origin/main` `9f22b132`（接续 `fitness-b4-anti` 提交）。采用 V5 健身身体（`coach-v3r3-wristfix.glb` + toon，`training-human-v3-armfix@0.1.0-r2`），未改 `pinnedSources`、共享模型和默认值。只出沙箱 4×4 拼图预览，**未渲染 mp4、未经人工看样定版**；所有条目保持 `reviewed:false`、`releaseEligible:false`。

## 动作清单

| # | id | 名称 | 时长 | 节奏 | 规格 / 配方 / 文案 / 拼图 |
|---|---|---|---|---|---|
| 1 | `h-carioca-walk` | 慢速交叉步横移 | 9 s（左移 4 步+回中 5 步） | 每步约 1 s | [spec](../../../drill-anim/specs/h-carioca-walk.js) · [recipe](recipes/h-carioca-walk.json) · [text](../v3-text/h-carioca-walk.json) · [sheet](previews/h-carioca-walk-sheet.png) |
| 2 | `h-seated-knee-tuck` | 后撑坐姿收腿 | 8 s（2 下） | 2-1-1 | [spec](../../../drill-anim/specs/h-seated-knee-tuck.js) · [recipe](recipes/h-seated-knee-tuck.json) · [text](../v3-text/h-seated-knee-tuck.json) · [sheet](previews/h-seated-knee-tuck-sheet.png) |
| 3 | `h-pilates-saw` | 分腿坐锯式转体前伸 | 9 s（左/右各 1 轮） | 2-0.5-2 | [spec](../../../drill-anim/specs/h-pilates-saw.js) · [recipe](recipes/h-pilates-saw.json) · [text](../v3-text/h-pilates-saw.json) · [sheet](previews/h-pilates-saw-sheet.png) |
| 4 | `h-reverse-lunge-knee-drive` | 后撤弓步接提膝 | 8 s（左/右各 1 次） | 1.6-0.4-2 | [spec](../../../drill-anim/specs/h-reverse-lunge-knee-drive.js) · [recipe](recipes/h-reverse-lunge-knee-drive.json) · [text](../v3-text/h-reverse-lunge-knee-drive.json) · [sheet](previews/h-reverse-lunge-knee-drive-sheet.png) |
| 5 | `h-side-plank-hip-dip` | 前臂侧桥髋下沉上顶 | 7 s（2 下，左前臂撑） | 1.4-0.6-1.5 | [spec](../../../drill-anim/specs/h-side-plank-hip-dip.js) · [recipe](recipes/h-side-plank-hip-dip.json) · [text](../v3-text/h-side-plank-hip-dip.json) · [sheet](previews/h-side-plank-hip-dip-sheet.png) |

同批顺带按 `mhgd` 反馈完成对 `fitness-b4-anti` 中 `h-hip-hike` 的一轮复修（见 [b4 README](../fitness-b4-anti/README.md)）：提髋幅度由 `±6.5°` 调大到 `±9°`，凳面加宽至 `52 cm`，悬空右脚向外让开（`boxMinMm footR +79.5 mm`），`solverWarnFrames = 0`。

## 沙箱自检（`tools/fitness-b5-anti/check.mjs`，stride 9，V5 蒙皮网格；完整明细见 `previews/<id>.metrics.json`）

- 5 项均 `pageErrors = 0`、`posErrWorst = 0.0 mm`。
- **h-carioca-walk**（32 帧）：`solverWarnFrames = 0`；`elbowPinchMin 0.895`（V5 `0.758`）；`knee 120.5..157.7°`、`elbow 132.5°`；`floor footL/R 0.2 mm`；`kneeToeRange [-1.8, 101.1] mm`；胸与头全程朝正前 `+Z`、无跳跃。**风险提示**：两轮调整后过渡帧 `f216` 胶囊距离读数为 `shinL|thighR -53.7 mm`（交叉步换脚擦肩而过时的胶囊半径近似），4×4 拼图各相位目视两腿分明不穿插。
- **h-seated-knee-tuck**（30 帧）：`elbowPinchMin 0.946`（V5 `0.822`）；伸直悬空相位 `knee 175.0°`（真伸直），收拢相位 `65.6°`；双手钉地漂移 `0.0 mm`；离地 `handL/R 1.9/2.7 mm`、`torso 5.9 mm`、`thigh 31.2–31.4 mm`、`foot 135.4 mm`；`selfClipWorst +14.7 mm`。**风险提示**：经两轮抬高臀底与拉近手距后，仅收腿时抬起的上身与固定手掌间有 20 帧手臂到达边界提示（`elbowMax 179.3°`、`solverWarnFrames 20`），拼图所见双臂自然支撑、肘关节饱满不变形。
- **h-pilates-saw**（33 帧）：`solverWarnFrames = 0`；`elbowPinchMin 0.988`（V5 `0.839`）；`knee 173.2°` 恒定（直腿）、`elbow 165.5..174.2°`；双脚漂移 `0.0 mm`；离地 `thighR/L 14.2/14.8 mm`、`torso 27.0 mm`、`footL/R 16.8 mm`；`gap handR>footL 117.1 mm / handL>footR 116.5 mm`；`selfClipWorst +81.0 mm`。
- **h-reverse-lunge-knee-drive**（30 帧）：`solverWarnFrames = 0`；`elbowPinchMin 0.875`（V5 `0.749`）；弓步下蹲 `knee 64.6°`、提膝站立支撑腿 `knee 175.3°`（真伸直不跳）；双支撑脚漂移 `0.0 mm`；`floor footL/R 0.0 mm`；`kneeToeRange [-10.2, 33.6] mm`；`selfClipWorst +68.0 mm`。
- **h-side-plank-hip-dip**（28 帧）：`solverWarnFrames = 0`；`elbowPinchMin 0.963`（V5 `0.809`）；双腿并拢直膝 `knee 175.5°` 恒定；左撑手与左脚钉地漂移 `0.0 mm`；全部位正间隙不穿垫（`forearmL 0.3 mm`、`handL 1.9 mm`、`footL 4.0 mm`、`thighL 9.6 mm`、`torso 33.4 mm`）；`selfClipWorst shinL|thighR +8.0 mm`。

## 未做

- 未改动 `pinnedSources`、`drill-anim/data/home-pr-candidates.json`、`drill-anim/verify.mjs`、`catalog/ai-tags/*` 及任何共享默认配置。
- 未渲染 mp4（按沙箱预览要求仅产出 `4×4` 拼图）。
