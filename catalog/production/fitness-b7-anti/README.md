# 健身动作 · 第七批（Anti 分支 `antigravity/fitness-b7-anti`）

基线 `origin/main` `9f22b132`。采用 V5 健身身体（`coach-v3r3-wristfix.glb` + toon，`training-human-v3-armfix@0.1.0-r2`），未改 `pinnedSources`、共享模型、`index`、`ai-tags` 与默认配置。只出沙箱 `4×4` 拼图预览，**未渲染 mp4、未经人工看样定版**；所有条目保持 `reviewed:false`、`releaseEligible:false`。

## 动作清单（1 项通过，2 项两轮未过已跳过）

| # | id | 名称 | 时长 | 状态 / 节奏 | 规格 / 配方 / 文案 / 拼图 |
|---|---|---|---|---|---|
| 1 | `h-toe-squat` | 跪坐勾趾足底拉伸 | 6 s | **已跳过**（两轮未过，见下） | [spec](../../../drill-anim/specs/h-toe-squat.js) · [recipe](recipes/h-toe-squat.json) · [text](../v3-text/h-toe-squat.json) · [sheet](previews/h-toe-squat-sheet.png) |
| 2 | `h-seated-block-leg-lift-over` | 坐姿直腿越砖 | 6 s | **已跳过**（两轮未过，见下） | [spec](../../../drill-anim/specs/h-seated-block-leg-lift-over.js) · [recipe](recipes/h-seated-block-leg-lift-over.json) · [text](../v3-text/h-seated-block-leg-lift-over.json) · [sheet](previews/h-seated-block-leg-lift-over-sheet.png) |
| 3 | `h-chest-slide-isolation` | 站姿胸腔左右平移 | 6 s | **通过**（L/R 纯平横移闭环） | [spec](../../../drill-anim/specs/h-chest-slide-isolation.js) · [recipe](recipes/h-chest-slide-isolation.json) · [text](../v3-text/h-chest-slide-isolation.json) · [sheet](previews/h-chest-slide-isolation-sheet.png) |

## 沙箱自检（`tools/fitness-b7-anti/check.mjs`，stride 9，V5 蒙皮网格；完整明细见 `previews/<id>.metrics.json`）

- 3 项均 `pageErrors = 0`、无禁用医疗词汇（`text.py --tempo` 3/3 通过，0 警告），且均已验证首尾帧 `f0` vs `f179` 骨骼最大偏差 `0.0 mm`。
- **h-toe-squat（已跳过 — 两轮未过，不进渲染）**：第 2 轮已实现 `solverWarnFrames = 0`、`posErrWorst = 0.0 mm`、`elbowPinchMin 0.930`、`elbow 135.9..140.9°`、`knee 7.0..15.1°`、双脚趾钉地 `0.0 mm`（`floor footL/R 0.0 mm`）、`f0==f179`（`0.0 mm`），且拼图四视角直立坐跟视觉自然；但仍有两项未达本批硬门槛：其一 `shinR/L` 离地为 `+7.1 / +7.3 mm`，略超 `±5 mm` 贴地门槛；其二深坐脚跟时小腿与臀部出现胶囊近似重叠读数 `selfClipWorst shinR|torso -31.8 mm`（且物理上脚背在勾趾踩地时无法同时贴垫）。按两轮上限规则跳过、不进渲染。
- **h-seated-block-leg-lift-over（已跳过 — 两轮未过，不进渲染）**：第 2 轮已完全解决瑜伽砖道具穿模问题（全周期 14 分区对瑜伽砖最小距离 `boxMinMm.shinR = +5.7 mm`、无穿砖）、`maxPosErrMm = 0.0 mm`、`elbowPinchMin 0.953`、`elbow 150.5°`、`knee 176.5°`、双撑手 `handL/R 1.9/2.7 mm`、`thighL/R -1.1/-0.4 mm`、`torso 7.9 mm`、`selfClipWorst +60.6 mm`、`f0==f179`（`0.0 mm`）；但在长坐直立身姿下双手体后撑垫仍受限于 Hub 未计入沉肩的原臂长半径（`0.4848 m`），触发 `solverWarnFrames = 21`（“左手腕/右手腕已限制在原始手臂能够到达的位置”），未满足 `warnings 0` 门禁。按两轮上限规则跳过、不进渲染。
- **h-chest-slide-isolation**（23 帧）：`solverWarnFrames = 0`、`pageErrors = 0`、`posErrWorst = 8.2 mm`（`neck`，峰转 `±18°`）；`elbowPinchMin 0.956`（V5 `0.822`）；`elbow 141.4°`、`knee 170.3°`；双脚钉地漂移 `0.0 mm`；`floorWorst = 0.0 mm`（`footL/R 0.0 mm`）；`selfClipWorst +129.1 mm`。**首尾帧对比（`f0` vs `f179`）**：全骨骼位置差 `0.0 mm`、关节角差 `0.0°`、`300×300` 四视角（`cam`/`front`/`top`/`q34`）变化像素 `0 / 90000`（`meanDiff 0.0`）。骨盆锁死不动、头肩竖直持平、双臂随胸腔纯粹水平左右平移。

## 未做

- 未改动 `pinnedSources`、`drill-anim/data/home-pr-candidates.json`、`drill-anim/verify.mjs`、`catalog/ai-tags/*` 及任何共享默认配置。
- 未渲染 mp4（按沙箱预览要求仅产出 `4×4` 拼图）；第 1、2 项按两轮上限规则记跳过并留档拼图供 `mhgd` 核验。
