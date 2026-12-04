# 健身动作 · 第七批（Hark 分支 `qua/fitness-b7-hark`）

基线 `origin/main` `9f22b132`。V5 健身身体（`coach-v3r3-wristfix.glb` + toon，配方 model `training-human-v3-armfix@0.1.0-r2`；`coach-v3r3-wristfix` 只是外观），未改 pinnedSources、共享模型和默认值、`drill-anim/page/props.js`、index / ai-tags / candidates。只出沙箱预览，**未渲染 mp4、未经用户看样**；所有条目 `reviewed:false`、`releaseEligible:false`。

mhgd 2026-12-04 清单（按顺序）：哑铃直立划船、哑铃深蹲推举。两个双哑铃动作都沿用 b5 `h-db-cuban-press` / b6 `h-db-arnold-press` 的握铃做法：recipe 手 native + `v5.grip` 右手 + `v5.grip2` 左手，spec 哑铃（长 0.30 m、片半径 40 mm）各自对准握槽。

`drill-anim/specs/_fb3h-body.mjs`（b3-hark 起的纯数学作图辅助，b4–b6 Hark 分支都带着，main 上没有）原样从 `qua/fitness-b6-hark` 复制过来，两个 spec 都依赖它。

查重（2026-12-04）：`origin/main` 全库 `git grep -iE "upright.?row|squat.?press|thruster|直立划船|深蹲推举"` 无结果；228 个远端分支 `catalog/production` + `drill-anim/specs` 文件名 grep `upright-row|squat-press|thruster` 无结果；`catalog/catalog.json` 只有 `h-squat` / `n-squat-shift`（徒手深蹲），没有直立划船和深蹲推举。

## 动作

| id | 名称 | 时长 | 状态 / 规格 / 配方 / 文案 / 拼图 |
|---|---|---|---|
| `h-db-upright-row` | 哑铃直立划船 | 10 s（2 次 × 5 s，300 帧） | 自检过（V5 肘部比按古巴推举标准，见下） · [spec](../../../drill-anim/specs/h-db-upright-row.js) · [recipe](recipes/h-db-upright-row.json) · [text](../v3-text/h-db-upright-row.json) · [sheet](previews/h-db-upright-row-sheet.png) |

## 做法

- **哑铃直立划船**：闭式，不跑求解器；身体、脚、双手握铃照搬 `h-db-cuban-press`。上拉进度 r（0..1）：大臂外展 2° → 76°，所在平面前倾 20° → 18°（顶端肘比肩低、上臂约水平）；前臂从「直臂下垂」（肘 177°）球面插值到顶端前臂（肘指向胸下方的腕点：比肘低 9 cm、在身前 z 0.16 m），顶端肘内角 60°，手腕 y 1.22 m（胸下）、肘 y 1.31 m（肘略高于手）。掌心朝身体（正握），向中线偏 20°；手指轴从前臂方向往「让握把保持水平」的方向偏一半（只在掌面内偏，不屈伸腕），哑铃倾斜从 59° 降到 33°。躯干、骨盆、双脚、头不动（颈部中立）。时间每次 5 s：0.5 s 静止、0.5–1.9 s 上拉、停 0.5 s、2.4–4.3 s 下放、0.7 s 静止。

## 沙箱自检（`tools/fitness-b7-hark/check.mjs`，V5 蒙皮网格；数值见 `previews/<id>.metrics.json`）

- **h-db-upright-row**（第 2 轮，stride 6，51 帧）：求解告警 0；位置误差 0；双脚钉点漂移 0（hub 也 0）；膝 175°；肘 59.6–177.1°。哑铃握持：右 握把入手 0.2 mm、片–手 9.5 mm、离身体 ≥ 47.7 mm；左 0.1 / 9.6 mm；倾斜 ≤ 32.8°。地面：脚 0 mm，其余部位远离地面。手–头穿插 0。自穿模：只有 `forearmR|torso` 胶囊外壳 67.2 mm（直臂下垂时前臂贴在髋侧，胶囊粗；拼图上前臂在身体外侧，无可见穿插；b5 古巴推举同位置读数 76.6 mm）。hub 肘部比 ≥ 0.928。**V5 肘部比最低 0.800**（右，t=1.2 s 上拉中段、肘 118°；下放段 t=3.4–3.6 s 肘 123–143° 时 0.800–0.811），顶端 60° 时 0.897 / 0.902、直臂 0.853。按 mhgd 对哑铃推/划段的 b5 古巴推举标准（0.813）收，比它低 0.013，请 mhgd 定夺。
  - 第 1 轮：哑铃在顶端倾斜 59°（握把垂直于前臂），V5 0.800。第 2 轮：掌心向中线偏 20°、手指轴偏一半让握把趋平 → 倾斜 33°，离身体 13.8 → 47.7 mm，V5 不变 0.800。第 3 次尝试（肘先抬、前臂后屈）V5 0.799 且中段手外摆到 0.31 m，已回退到第 2 轮。V5 中段读数只跟肘角（115–145°）有关，与肘扭转（≤ 14°）无关。
