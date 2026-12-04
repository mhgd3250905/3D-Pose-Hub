# 健身动作 · 第十一批（Anti 分支 `antigravity/fitness-b11-anti`）

基线 `origin/main` `9f22b1329bf7c11a153e211443f6747b6356f40e`。全批 6 项均采用 V5 健身身体（`coach-v3r3-wristfix.glb` + toon，`training-human-v3-armfix@0.1.0-r2`），未改 `pinnedSources`、共享模型、`props` 代码、`index`、`ai-tags` 与默认配置；无握拳/合掌手型。全批 6 项均已在首尾预留 `0.45–0.50 s` 静态中立保持且时长为 `0.5 s` 整倍数（同时整除 30 fps 渲染与 12 fps 预览），避免编码接缝跳变。只出沙箱 `4×4` 拼图预览，**未渲染 mp4、未经人工看样定版**；所有条目保持 `reviewed:false`、`releaseEligible:false`。

- 全部 6/6 双语文本通过 `python tools/action-package-v3/text.py --ids h-chair-seated-db-lateral-raise,h-db-staggered-stance-rdl,h-side-plank-leg-lift,h-prone-y-raise,h-db-chair-supported-row,h-supine-alternating-leg-lower --tempo`（`checked: 6, failed: 0, warnings: 0, tempoHits: 0`）。
- 全部 6/6 配方通过 `python tools/fitness-b11-anti/gen-recipes.py --check`（零变更）。

## 沙箱自检明细（`tools/fitness-b11-anti/check.mjs --stride 9` + `sheet.py`，下述肘夹均直接报 V5 实测 `v5PinchMin`）

| # | ID | 名称 | 时长 / 帧数 | 关键关节角度 | 贴地 / 净距 | Pins 漂移 | 自碰最差 | `v5PinchMin` | `warn / err` | 拼图 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `h-chair-seated-db-lateral-raise` | 椅坐双哑铃侧平举 | `6.5 s / 195 f` | 肘微屈恒定 `162.1–162.5°`（仅波动 `0.4°`），侧举至肩高 | 双脚 `0.0 mm`，椅面大腿 `-2.8 / -3.2 mm`，手离椅 `+74.9 / +75.7 mm` | `0.0 mm` | `+89.9 mm` | **`0.850`** | `0 / 0` | [sheet](previews/h-chair-seated-db-lateral-raise-sheet.png) |
| 2 | `h-db-staggered-stance-rdl` | 错步哑铃罗马尼亚硬拉 | `6.5 s / 195 f` | 前膝微屈 `159.6–159.9°`，后膝 `103.6–117.0°`，肘 `173.9–176.6°` | 双脚 `0.0 mm`（后脚跟抬起前脚掌轻点地），哑铃下放至小腿中段 `351 mm` | `0.0 mm` | `+85.2 mm` | **`0.843`** | `0 / 0` | [sheet](previews/h-db-staggered-stance-rdl-sheet.png) |
| 3 | `h-side-plank-leg-lift` | 侧平板上腿外展 | `6.5 s / 195 f` | 双膝全程伸直 `174.3–175.8°`（`>= 172°`），撑肘 `94.0°`，上臂 `175.1°` | 左前臂 `+2.6 mm`，左掌 `+1.9 mm`，左脚 `+2.6 mm`，上腿抬高 `~40.5 cm` | `0.0 mm` | `+14.0 mm` | **`0.844`** | `0 / 0` | [sheet](previews/h-side-plank-leg-lift-sheet.png) |
| 4 | `h-prone-y-raise` | 俯卧 Y 字举臂 | `6.5 s / 195 f` | 双肘 `175.1–175.7°`，双膝 `174.5°`，竖掌拇指朝上 | 胸 `+1.8 mm`，额头 `+4.9 mm`，小腿 `+1.6 / +2.3 mm`，脚 `-3.6 / -3.8 mm`，手 `+7.2 mm` | `—` | `+47.6 mm` | **`0.840`** | `0 / 0` | [sheet](previews/h-prone-y-raise-sheet.png) |
| 5 | `h-db-chair-supported-row` | 扶椅单臂哑铃划船 | `6.5 s / 195 f` | 划船臂底端伸直 `175.6°`（`>= 172°`）→ 肋侧 `98.9°`；扶椅左肘 `162.7°`（退修拉升） | 双脚 `0.0 mm`，左掌稳扶椅背上缘，双膝 `150.9 / 139.6°` | `0.0 mm` | `+93.8 mm` | **`0.815`** | `0 / 0` | [sheet](previews/h-db-chair-supported-row-sheet.png) |
| 6 | `h-supine-alternating-leg-lower` | 仰卧交替直腿下放 | `8.5 s / 255 f` | 双膝全程伸直 `175.1–176.1°`（`>= 172°`），双腿竖直交替下放 | 下背/躯干 `+2.2 mm`，双掌 `+1.9 / +2.7 mm`，单腿下放足跟离垫 **`+46.9 mm`**（约 5 cm） | `0.0 mm` | `+7.8 mm` | **`0.830`** | `0 / 0` | [sheet](previews/h-supine-alternating-leg-lower-sheet.png) |

## 说明与未做

- **单侧哑铃说明（`h-db-chair-supported-row`）**：按规则不修改 `props` 代码且 `v5.grip` 在安装期静态包裹单手网格，单哑铃无法在单条视频中途换手而不影响扶椅平掌，故采用与 `b10` `h-db-single-leg-rdl` 及既有 `h-db-row` 一致的单侧示范方案（右臂划船 + 左掌平扶椅背，`v3-text` 标注 `unilateral: true, startingSide: "right"`，由 App 镜像完成左右各做）。
- 未改动 `pinnedSources`、`drill-anim/data/home-pr-candidates.json`、`drill-anim/verify.mjs`、`catalog/ai-tags/*`、`props` 代码及任何共享默认配置。
- 未渲染 mp4（仅产出沙箱 `4×4` 拼图），所有条目保持 `reviewed:false`、`releaseEligible:false`。
