# 健身动作 · 第八批（Hark 分支 `qua/fitness-b8-hark`）

基线 `origin/main` `9f22b132`。V5 健身身体（`coach-v3r3-wristfix.glb` + toon，配方 model `training-human-v3-armfix@0.1.0-r2`；`coach-v3r3-wristfix` 只是外观），未改 pinnedSources、共享模型和默认值、`drill-anim/page/props.js`、index / ai-tags / candidates。只出沙箱预览，**未渲染 mp4、未经用户看样**；所有条目 `reviewed:false`、`releaseEligible:false`。

mhgd 2026-12-04 清单（按顺序）：双哑铃俯身划船、弹力带过头拉开、瑜伽砖骶骨支撑桥、踩带俯身双臂划船、双哑铃农夫行走。**3 个自检过（进渲染卡），2 个两轮修改后未过、跳过**（文件保留在分支上，不进渲染卡）。

工具照 b7：`tools/fitness-b8-hark/`（check / sheet / gen-recipes / preview / v5 扩展）从 `qua/fitness-b7-hark` 复制，只改目录名；`drill-anim/specs/_fb3h-body.mjs`（b3-hark 起的纯数学作图辅助，main 上没有）原样复制。

查重（2026-12-04）：`origin/main` 全库 `git grep -iE "bent.?over.?row|俯身划船|overhead.?pull.?apart|过头拉开|block.?supported|supported.?bridge|瑜伽砖|骶骨|band.?bent|踩带|farmer.?walk|农夫行走"`，228 个远端分支 `catalog/production` + `drill-anim/specs` 文件名 grep `bent-over|overhead-pull|block-supported|supported-bridge|band-bent|farmer-walk|farmers-walk|farmer-carry`：无同 id、无同名文件。相近的已有动作：`h-db-row`（扶椅单臂哑铃划船）、`h-band-pull-apart`（肩高水平拉开）、`o-floor-glute-bridge` / `h-bridge-march`（无砖臀桥）、`h-band-row`（坐姿弹力带划船）、`h-bilateral-farmer-hold-native`（农夫站立保持，不走）。

## 动作

| id | 名称 | 时长 | 状态 / 规格 / 配方 / 文案 / 拼图 |
|---|---|---|---|
| `h-db-bent-over-row` | 双哑铃俯身划船 | 10 s（2 次 × 5 s，300 帧） | **两轮未过，跳过（未进渲染卡）**，见「跳过」 · [spec](../../../drill-anim/specs/h-db-bent-over-row.js) · [recipe](recipes/h-db-bent-over-row.json) · [text](../v3-text/h-db-bent-over-row.json) · [sheet](previews/h-db-bent-over-row-sheet.png) |
| `h-band-overhead-pull-apart` | 弹力带过头拉开 | 10 s（2 次 × 5 s，300 帧） | 自检过 · [spec](../../../drill-anim/specs/h-band-overhead-pull-apart.js) · [recipe](recipes/h-band-overhead-pull-apart.json) · [text](../v3-text/h-band-overhead-pull-apart.json) · [sheet](previews/h-band-overhead-pull-apart-sheet.png) |
| `h-block-supported-bridge` | 瑜伽砖骶骨支撑桥 | 8 s 保持（240 帧） | **两轮未过，跳过（未进渲染卡）**，见「跳过」 · [spec](../../../drill-anim/specs/h-block-supported-bridge.js) · [recipe](recipes/h-block-supported-bridge.json) · [text](../v3-text/h-block-supported-bridge.json) · [sheet](previews/h-block-supported-bridge-sheet.png) |
| `h-band-bent-over-row` | 踩带俯身双臂划船 | 10 s（2 次 × 5 s，300 帧） | 自检过（V5 肘部比按古巴推举标准，见下） · [spec](../../../drill-anim/specs/h-band-bent-over-row.js) · [recipe](recipes/h-band-bent-over-row.json) · [text](../v3-text/h-band-bent-over-row.json) · [sheet](previews/h-band-bent-over-row-sheet.png) |
| `h-db-farmer-walk` | 双哑铃农夫行走 | 8 s（原地 8 步，240 帧） | 自检过 · [spec](../../../drill-anim/specs/h-db-farmer-walk.js) · [recipe](recipes/h-db-farmer-walk.json) · [text](../v3-text/h-db-farmer-walk.json) · [sheet](previews/h-db-farmer-walk-sheet.png) |

## 做法（都是闭式，不跑求解器）

- **俯身划船身体（两个划船共用，`h-db-bent-over-row.js` 导出 `hinge / armRow / bodyBase`）**：骨盆绕世界 X 前倾 45°、腰 0°，骨盆–胸–头一体（背平、颈中立）；骨盆在脚后 11.5 cm，高度按膝 158° 二分求出（骨盆 y 0.903 m）；双脚踝固定（x ±0.11 m）。手臂在胸坐标里：D = 从倾斜胸部看到的世界竖直向下；上臂从「D 外展 8°、后移」（肘 ~171°）球面插值到顶端上臂，前臂从 D 插值到顶端前臂；顶端由两骨 IK 求出（肘极点在后略外），手腕到胸坐标 (±0.25, 1.10, 0.02)，在下肋旁，顶端肘 ~70°。每次 5 s：0.5 s 静止、0.5–1.8 s 上拉、停 0.4 s、2.2–4.1 s 下放、0.9 s 静止。
- **踩带俯身双臂划船**：身体与手臂路径同上；另加 hub `elbowTwist`（前臂绕自身轴的补偿滚转）= −侧号 × f × (1 − 0.0025 f)，f = 180 − 肘角，用第 1 轮实测的 V5 肘扭转拟合，抵消掉扭转（V5 肘扭转 81° → ≤ 1.2°）。V5 手：v5.grip + v5.grip2 握槽（不带哑铃）；弹力带 = 两拳握槽各到同侧脚底一段 + 两脚底之间一段（只靠双脚踩住，无固定点）。
- **弹力带过头拉开**：手臂方向 = 在「冠状面往后转 β」的竖直平面里抬高 AL：AL 158° → 106°（手约与头同高），β 12° → 25°，让弹力带下行时从头后经过；前臂往掌心（前）侧弯 8°（肘 172–173°），掌心朝前，手指轴 = 前臂。弹力带是两拳握槽之间的一根 `band`（只靠双手，无固定点）。每次 5 s：0.5 s 静止、0.5–2.0 s 拉开下放、停 0.5 s、2.5–4.3 s 回到头顶、0.7 s 静止。
- **双哑铃农夫行走**：原地走（固定机位下循环一定闭合）。左脚 0/2/4/6 s、右脚 1/3/5/7 s 起步，每步抬 0.45 s、落 0.45 s、双脚着地 0.1 s；踝抬高 10 cm、前移 1.5 cm、脚尖下压 10°；骨盆按半正弦往支撑脚平移 2 cm（每步两端为 0）；t = 0 与 t = 8 s 双脚都在原位，首尾帧相同。手臂外展 10°、肘 174°、掌心朝大腿（握把前后向）；哑铃同 b5–b7 双手握铃做法（长 0.30 m、片半径 40 mm）。

## 沙箱自检（`tools/fitness-b8-hark/check.mjs`，V5 蒙皮网格，stride 6；数值见 `previews/<id>.metrics.json`）

- **h-band-overhead-pull-apart**（第 1 轮即过，51 帧）：求解告警 0；位置误差 0；双脚钉点漂移 0（hub 也 0）；脚 0 mm 贴地；手–头穿插 0；肘 172.0–172.7°；V5 肘扭转 ≤ 11.6°；**V5 肘部比最低 0.852**（直臂，hub 0.995）。拼图：起始弹力带在头顶上方；拉开过程弹力带从头后经过；停顿时手约在嘴–耳高度、宽 T 字，弹力带在颈后。
- **h-band-bent-over-row**（第 2 轮，52 帧）：求解告警 0；位置误差 0；双脚钉点漂移 0（hub 也 0）；脚 0 mm；膝 158°；肘 69.7–170.6°；V5 肘扭转 ≤ 1.2°（第 1 轮 81°）；**V5 肘部比最低 0.809**（t=1.0 s 上拉初段、肘 140°；顶端 70° 时 1.02），比 b5 古巴推举标准 0.813 低 0.004，按划船 ~0.81 收，请 mhgd 定夺。第 1 轮是诊断轮（左右手掌各滚 ±60° 对照）：两侧 V5 肘扭转和肘部比完全一样，说明扭转来自前臂骨滚转而不是手的朝向，才改用 `elbowTwist` 补偿。看样注意：顶端时脚底到手的弹力带从膝外侧经过、离膝很近。
- **h-db-farmer-walk**（第 1 轮即过，43 帧）：求解告警 0；位置误差 0；支撑脚钉点漂移 0（hub 也 0）；脚 0 mm；抬腿膝 123°；肘 173°；哑铃握持：握把入手 0.2 / 0.1 mm、片–手 9.5 / 9.6 mm、离身体 ≥ 53.4 mm；前臂–大腿网格间距 ≥ 79.5 mm；**V5 肘部比最低 0.852**，肘扭转 ≤ 11.7°。

（`selfClipWorst` 是最近的非相邻胶囊对之间的净距离，正数 = 没碰：三个过的动作都 ≥ 67 mm。）

## 跳过：双哑铃俯身划船（两轮修改后仍未过）

沙箱自检（第 3 轮 = 第 2 次修改，52 帧）：求解告警 0；位置误差 0；双脚钉点漂移 0；脚 0 mm；哑铃握持正常（握把入手 0.2 mm、片–手 9.5 mm、离身体 ≥ 40.6 mm）。未过的是 **V5 肘部比**：
- 第 1 轮（掌心相对、顶端手腕在髋旁，肘 86°）：**0.718**（肘 105°），且顶端哑铃片插进大腿 10.5 mm。
- 第 2 轮（顶端手腕改到下肋旁、肘 62°，掌心往胸前转 45°）：**0.727**，哑铃片插进躯干 30 mm。
- 第 3 轮（顶端手腕外移到 x 0.25 m、肘 70°，掌心往后转 50°）：哑铃不再碰身体，但 **0.752**（肘 92°）。三轮 V5 肘扭转都随屈肘涨到 ~81°。

原因与建议：之后在 `h-band-bent-over-row` 上查明扭转来自 hub 前臂骨滚转，手的朝向改不动它；用 `elbowTwist` 补偿后同一条手臂路径的肘扭转 ≤ 1.2°、肘部比 0.809。俯身划船的 spec 已带这个选项（`CAL.ETW`，默认关，本轮行为不变），下一轮只需在 `h-db-bent-over-row` 的 CAL 里打开 `ETW: 1` 跑一次自检（再看哑铃离身体的距离）。按「每个动作最多两轮修改」本批没跑，未进渲染卡。

## 跳过：瑜伽砖骶骨支撑桥（两轮修改后仍未过）

做法：身体照 b3 `t-bridge-leg-up-rotate`（上背接触点 S0 钉在垫上，骨盆绕世界 Z 前倾 BR、胸 CHEST，头用 v5r2 收下巴随胸倾斜，双手双脚是 hub 地面手脚）；整段静止保持，8 s 循环首尾帧相同。瑜伽砖是 QA 测量盒（`mat` + `block:true`，同 `t-tuck-lsit-hold`），15.2 × 22.9 cm 顶面、高 10.2 cm，横放在骶骨下。
- 第 1 轮（BR 22°、CHEST 7°）：砖–躯干 **−23.4 mm**（骨盆陷进砖里），大腿碰砖 0 mm；头离地 10.2 mm、肩 5.4 mm；V5 肘部比 0.832（直臂平放、肘 153°）。
- 第 2 轮（BR 27°、CHEST 9°，全身下移 5 mm）：贴地都在 ±5 mm 内（肩 −0.6、头 4.6、脚 0、手 1.2 / 2.1 mm），告警 0，但砖–躯干仍 **−14.5 mm**，V5 肘部比 0.832。
- 第 3 轮（BR 29°、CHEST 9.5°，砖往脚侧移 2 cm，手往脚侧移 3 cm 让手臂伸直）：砖–躯干 **−13.6 mm**，且手臂够不着（41/41 帧求解告警、左右肘 167 / 179°），V5 肘部比 0.821。分支上留的是第 3 轮。

原因与建议：这具身体从肩到膝是一块刚性「板」，在骨盆处向下折成 V，平顶的砖只能在 V 的最低处碰到身体；砖顶面沿身体方向 15 cm 长，抬高骨盆时砖的头侧边仍顶进腰骶区，读数对 BR 和砖位都不敏感（9 mm / 5°）。下一轮建议：砖竖放到中档（顶面沿身体方向只有 10 cm、高 15 cm），BR ~38° 让骶骨压在砖的头侧边上；手放回第 2 轮的位置（HAND_X 0.02）。

## 未改动 / 不做
pinnedSources、共享模型与默认值、`drill-anim/page/props.js`、index / ai-tags / candidates 均未动；未推 main、未上传、未渲染、未切指针、未发飞书。
