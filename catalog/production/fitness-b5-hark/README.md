# 健身动作 · 第五批（Hark 分支 `qua/fitness-b5-hark`）

基线 `origin/main` `9f22b132`。V5 健身身体（`coach-v3r3-wristfix.glb` + toon，配方 model `training-human-v3-armfix@0.1.0-r2`），未改 pinnedSources、共享模型和默认值。只出沙箱预览，**未渲染 mp4、未经用户看样**；所有条目 `reviewed:false`、`releaseEligible:false`。

## 动作

| id | 名称 | 时长 | 规格 / 配方 / 文案 / 拼图 |
|---|---|---|---|
| `h-camel-pose` | 跪姿骆驼式 | 9 s（后仰 2.5、保持 3、回 2.5、跪立 1） | [spec](../../../drill-anim/specs/h-camel-pose.js) · [recipe](recipes/h-camel-pose.json) · [text](../v3-text/h-camel-pose.json) · [sheet](previews/h-camel-pose-sheet.png) |
| `h-side-lying-oblique-v-up` | 侧卧侧屈 V 字起 | 8 s（左侧卧，2 次，1.5-0.6-1.5） | [spec](../../../drill-anim/specs/h-side-lying-oblique-v-up.js) · [recipe](recipes/h-side-lying-oblique-v-up.json) · [text](../v3-text/h-side-lying-oblique-v-up.json) · [sheet](previews/h-side-lying-oblique-v-up-sheet.png) |
| `h-cross-legged-sit-to-stand` | 盘腿坐到站起（不扶手） | 12 s（1 次） | [spec](../../../drill-anim/specs/h-cross-legged-sit-to-stand.js) · [recipe](recipes/h-cross-legged-sit-to-stand.json) · [text](../v3-text/h-cross-legged-sit-to-stand.json) · [sheet](previews/h-cross-legged-sit-to-stand-sheet.png) |
| `h-db-cuban-press` | 哑铃古巴推举 | 10 s（1 次） | [spec](../../../drill-anim/specs/h-db-cuban-press.js) · [recipe](recipes/h-db-cuban-press.json) · [text](../v3-text/h-db-cuban-press.json) · [sheet](previews/h-db-cuban-press-sheet.png) |

查重（origin/main 与全部 226 个远端分支）见 `family.json` `dedupe`：四项都没有同 id 或同款。

## 做法

四个规格都是闭式，所有帧直接计算（不跑页内求解器）。`drill-anim/specs/_fb3h-body.mjs` 与 `qua/fitness-b4-hark` 上同一文件逐字节相同。头与胸刚性相连，四个动作都不加 V5 头部转动（颈部中立）。

- **骆驼式**：膝盖固定在垫上，脚尖回勾踩垫、脚跟立起（`deltoids-C` 跪地脚：踝高 0.238 m、脚俯 80°）。大腿前倾 14°（髋往前推），骨盆后倾 14°，腰部后伸角按「肩到扶脚跟腕点 = 直臂长（肘 172°）」解出（约 43°，躯干合计后仰约 57°）。双手：沿以肩为心的球面向后摆到脚跟上方，再垂直落到脚跟后侧，掌心包住脚跟、手指朝下。脚背平放的版本按本模型臂长需要躯干后仰到水平，所以用脚尖回勾版（常见入门做法）。试过 V5 `segmentedSpine`：胸骨保持全角度而可见的上背弯得少，头看起来像单独往后仰，已关闭（`CAL.SEG`）；关闭后 V5 颈-头连线与上背的夹角相对站姿只差约 1°。
- **侧卧侧屈 V 字起**：沿用 `h-side-lying-neck-lift` 的侧卧身体。骨盆绕下侧髋下方的垫面点滚 18°（腿那头上抬），腰部侧屈 28 + 18°，胸口净抬 28°；双腿（并拢叠放）世界角上抬 28°。骨盆随腿一起转，两侧大腿保持侧卧时的间距（只转腿时上下大腿互穿 32–35 mm）。骨盆高度按沙箱读数逐点补偿，下侧髋全程贴垫（最低皮肤 0.8 mm）。下侧手掌平放在胸前垫上不动；上侧手臂沿体侧伸向脚，随 V 合拢外展 16→50°，不碰大腿。
- **盘腿坐到站起**：五个关键姿态（盘坐 → 收脚：臀部仍在垫上、交叉双脚翻到脚掌踩地 → 交叉深蹲 → 交叉站立 → 原路返回）之间余弦插值骨盆、躯干前倾、双踝、脚的朝向和膝极点；脚只在臀部着垫时移动（抬离 ≤8 cm），踩定后 2.2–10 s 不动。双臂全程前平举（手离地 ≥10 cm）。
- **哑铃古巴推举**：提肘（上臂外展 10→90°、所在平面前倾 25→0°、肘 = 180 − 外展角，小臂始终竖直下垂）→ 小臂和手掌绕大臂轴转 180°（向下 → 向前 → 向上，握把始终横向）→ 额状面推举（外展 90→166°、肘 90→173°）→ 原路返回。双手都按 main 单手握铃做法：recipe 手 `native`，`v5.grip` 右手 + `v5.grip2` 左手（手指包住 32 mm 握把通道），spec 哑铃（长 0.30 m、片半径 40 mm）各自对准握槽。

## 沙箱自检（`tools/fitness-b5-hark/check.mjs`，V5 蒙皮网格；数值见 `previews/<id>.metrics.json`）

`check.mjs` = b4 版 + `v5.grip2` 第二只手握铃 + 左手哑铃检查（db2）+ `v5.segmentedSpine`（与渲染器同参数）。口径同 b4：漂移、离地（< −2 mm 算穿垫）、肘角、肘拧转、肘部比（`tools/pose-fix-1108/elbow-pinch-metric.js`，参考 ≥0.85）、`pen` 法向穿入、求解告警。

- **h-db-cuban-press**（stride 6，51 帧）：双脚漂移 0；肘 90°（提肘/转臂）→ 173.6°（推到顶）；肘拧转 ≤7°；肘部比 ≥0.948；两手握铃：握把穿拳 0.2/0.1 mm、握把 3 mm 内手部顶点 649/662、哑铃片离手 9.5/9.6 mm、哑铃离身体 ≥62 mm（r1 垂手时进大腿 11 mm，改大臂前倾后解决）；求解告警 0。
- **h-camel-pose**（stride 9，30 帧）：双脚、双膝漂移 0/0.1 mm，膝离垫 2.3–2.5 mm、脚 0.8 mm；保持段双手漂移 0、肘 171.6°；掌心压脚跟 ≤3.8 mm（无顶点 >5 mm）、手/前臂不碰小腿大腿；肘拧转 ≤12.6°；肘部比 ≥0.98；求解告警 0。
- **h-side-lying-oblique-v-up**（stride 6，41 帧）：下侧手漂移 0；最低皮肤离垫全程 0.8 mm；双膝 ≥173.8°；上侧肘 168°、手离大腿 >0；两大腿挤压 9.3 mm（21 个顶点 >5 mm）；肘部比 ≥0.879；求解告警 0。下侧肘拧转读数躺平时 59°、V 顶 27°（两轮改手指朝向未降，按肘部比判过）；`upperArmL@0.3:torso` 读数 43 mm 是下侧肩窝处最近顶点距 3–5 cm 的误判（近景看无穿入）。
- **h-cross-legged-sit-to-stand**（stride 9，42 帧）：踩定段双脚漂移 0；盘坐臀部离垫 1.2 mm、收脚时 −0.3 mm；站立膝 171/177°；脚不进对侧大腿/小腿（0 mm）；交叉小腿挤压 9.9 mm（交叉蹲起途中）、大腿根部 33.7 mm 但只有 5 个顶点 >5 mm（裆部）；肘 165°、拧转 ≤10°；肘部比 ≥0.994；求解告警 0。

## 未做

- 未登记 `drill-anim/data/home-pr-candidates.json`、`catalog/ai-tags/actions/`、语义候选与索引（共享文件，合并时统一登记）。
- 未渲染 mp4（交渲染机，任务卡见 `tools/fitness-b5-hark/RENDER-CARD.md`）。
