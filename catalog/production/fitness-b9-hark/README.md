# 健身动作 · 第九批（Hark 分支 `qua/fitness-b9-hark`）

基线 `origin/main` `9f22b132`。V5 健身身体（`coach-v3r3-wristfix.glb` + toon，配方 model `training-human-v3-armfix@0.1.0-r2`；`coach-v3r3-wristfix` 只是外观），未改 pinnedSources、共享模型和默认值、`drill-anim/page/props.js`、index / ai-tags / candidates。只出沙箱预览，**未渲染 mp4、未经用户看样**；所有条目 `reviewed:false`、`releaseEligible:false`。

mhgd 2026-12-04 清单 7 个，限时约 60 分钟：**2 个自检过（进渲染卡；晚间补做的仰卧套脚弹力带交替提膝也自检过，渲染卡共 3 个），3 个两轮修改后未过、跳过**（文件保留在分支上，不进渲染卡），**1 个检查页崩溃、未出预览**（毛巾滑行后撤弓步，spec / recipe 在分支上），**1 个到时未开始**（仰卧套脚弹力带交替提膝；2026-12-04 晚补做，见下）。

工具照 b8：`tools/fitness-b9-hark/`（check / sheet / gen-recipes / preview / v5 扩展）从 `qua/fitness-b8-hark` 复制，只改目录名；`drill-anim/specs/_fb3h-body.mjs`（b3-hark 起的纯数学作图辅助，main 上没有）原样复制。

查重（2026-12-04）：231 个远端分支 `catalog/` + `drill-anim/specs` 文件名 grep `side-bend|sidebend|pyramid|roll-calves|calf-roll|foam-roll|y-raise|deficit-push|band-march|supine-band|slider-reverse|towel-slider|slider-lunge|towel-lunge`，7 个 id 在全部分支精确 grep，7 个中文名在全部分支 `v3-text` + `drill-anim/specs` git grep：无同 id、无同名。相近的已有动作见 `family.json` 的 `dedupe`（`o-stand-sidebend`、`t-roll-hamstrings`、`t-prone-y-raise`、`h-standard-pushup`、`h-close-stance-forward-fold-native`、`h-single-leg-towel-slider-curl`）。

## 动作

| id | 名称 | 时长 | 状态 / 规格 / 配方 / 文案 / 拼图 |
|---|---|---|---|
| `h-db-side-bend` | 单手哑铃站姿侧屈 | 10 s（2 次 × 5 s，300 帧） | **自检过** · [spec](../../../drill-anim/specs/h-db-side-bend.js) · [recipe](recipes/h-db-side-bend.json) · [text](../v3-text/h-db-side-bend.json) · [sheet](previews/h-db-side-bend-sheet.png) |
| `h-standing-pyramid-fold` | 扶砖金字塔式前屈 | 8 s 保持（240 帧） | **两轮未过，跳过** · [spec](../../../drill-anim/specs/h-standing-pyramid-fold.js) · [recipe](recipes/h-standing-pyramid-fold.json) · [sheet](previews/h-standing-pyramid-fold-sheet.png) |
| `t-roll-calves` | 泡沫轴滚压小腿 | 12 s（2 趟 × 6 s，360 帧） | **两轮未过，跳过** · [spec](../../../drill-anim/specs/t-roll-calves.js) · [recipe](recipes/t-roll-calves.json) · [sheet](previews/t-roll-calves-sheet.png) |
| `h-db-bent-over-y-raise` | 俯身哑铃 Y 举 | 10 s（2 次 × 5 s，300 帧） | **两轮未过，跳过** · [spec](../../../drill-anim/specs/h-db-bent-over-y-raise.js) · [recipe](recipes/h-db-bent-over-y-raise.json) · [sheet](previews/h-db-bent-over-y-raise-sheet.png) |
| `h-block-deficit-pushup` | 瑜伽砖深幅俯卧撑 | 8 s（2 次 × 4 s，240 帧） | **自检过**（V5 肘部比按推类 0.813 标准） · [spec](../../../drill-anim/specs/h-block-deficit-pushup.js) · [recipe](recipes/h-block-deficit-pushup.json) · [text](../v3-text/h-block-deficit-pushup.json) · [sheet](previews/h-block-deficit-pushup-sheet.png) |
| `h-supine-band-march` | 仰卧套脚弹力带交替提膝 | 8 s（右、左各 1 次，240 帧） | **自检过**（补做） · [spec](../../../drill-anim/specs/h-supine-band-march.js) · [recipe](recipes/h-supine-band-march.json) · [text](../v3-text/h-supine-band-march.json) · [sheet](previews/h-supine-band-march-sheet.png) |
| `h-towel-slider-reverse-lunge` | 毛巾滑行后撤弓步 | 8 s（右侧 2 次，240 帧） | **检查页崩溃，未测到读数，跳过** · [spec](../../../drill-anim/specs/h-towel-slider-reverse-lunge.js) · [recipe](recipes/h-towel-slider-reverse-lunge.json) |

跳过的 3 个只有 spec / recipe / 拼图，毛巾滑行后撤弓步只有 spec / recipe，都没写文案。

## 做法

- **单手哑铃站姿侧屈**（闭式，无求解器）：身体照 b8 `h-db-farmer-walk`，双脚不动、骨盆固定；胸（连头）在腰部绕世界 Z 侧屈 20°（本 rig 里 +Z 滚转是往身体右侧＝持铃侧倒，BEND = +20；第 4 轮更正）。右臂在世界里垂直下垂（在胸坐标里反转侧屈角），哑铃沿右大腿外侧下滑；左臂随躯干贴在左侧。右手 v5.grip + spec 哑铃（同农夫行走）；左手空手。每次 5 s：0.5 s 静止、0.5–2.0 s 侧屈、停 0.4 s、2.4–4.3 s 回正、0.7 s 静止。
- **瑜伽砖深幅俯卧撑**（求解器，同 main `h-standard-pushup`）：`_floor-pushup-r1.mjs` 的复制，手改成 `fingertips` 手放在两块平放瑜伽砖顶面（10.2 cm，同 `t-tuck-lsit-hold`），骨盆初值和肘极点抬高砖高，底部 shoulderCenter −0.11（地面版 −0.055）、底部肘 72°（地面版 78°）；另加 hub `elbowTwist`（顶部 0、底部 ∓88°，随下放线性），抵消 V5 前臂拧转（87.6° → ≤ 4.2°）。胸口底部仍在砖面上方约 12 cm：比地面版相对手更深，但没有低于手的高度。
- **仰卧套脚弹力带交替提膝**（闭式，无求解器）：身体照 main `h-supine-cross-knee-press`（`_home-armfix-r1` build，仰卧），选**脚踩地起始**（比 90/90 起始稳：脚跟、骶骨、肩、头都在地上）。右手 `fingertips` 掌心贴地镜像到左手；该动作的右膝提起轨迹（脚往髋收 16.7 cm、抬 51.3 cm、pitch −9°，膝约 90/90）两腿轮流用：每次 4 s，0.3 s 静止、1.2 s 提膝、停 0.6 s、1.2 s 放回、0.7 s 静止，先右后左。迷你弹力带用仓库已有的 `band` 道具（`drill-anim/page/props.js`，同 glute-max-B 套脚踝的环形带）：两根 band 在两只脚骨足弓处相连（`required: true`），提膝时从提起的脚拉到踩地的脚；沙箱预览里画出来了。
- **扶砖金字塔式前屈**：前后分腿（脚 z ±0.45 m），髋前倾 95–99°（略过水平）、背平、头随躯干；骨盆按两腿伸直解出；双手 `fingertips` 放在竖放瑜伽砖（22.9 cm）顶面，砖位跟着肩算；静止 8 s。
- **泡沫轴滚压小腿**：照 main `t-roll-hamstrings`（双手后撑、求解 px/py/h0、低头 40°），腿的摆放改成小腿后侧压在泡沫轴顶上（小腿深度表按第 1 轮读数拟合），滚压范围膝下 0.50 m → 踝上 0.72 m（离髋关节）。
- **俯身哑铃 Y 举**：俯身身体照 b8 `h-db-bent-over-row`（复制 hinge，那个文件不在 main），直臂从下垂球面插值到 Y 字（离脊柱线 35°），掌心相对（顶端拇指朝上）；哑铃照农夫行走。

## 沙箱自检（`tools/fitness-b9-hark/check.mjs`，V5 蒙皮网格，stride 6；数值见 `previews/<id>.metrics.json`）

- **h-db-side-bend**（第 3 轮 = 第 2 次修改后过，52 帧）：求解告警 0；位置误差 0；双脚钉点漂移 0（hub 也 0）；脚 0 mm 贴地；膝 174°；肘 175°；哑铃握持：握把入手 0.2 mm、片–手 9.5 mm、离身体 ≥ 69.4 mm；左前臂–左大腿 0.7 mm（贴着，不穿）；**V5 肘部比最低 0.852**（hub 0.996），V5 肘扭转 ≤ 12.4°。第 1 轮往空手一侧倒（符号反了）；第 2 轮哑铃和右前臂插进右大腿前侧 15 mm、V5 0.849。**第 4 轮（渲染 1 号机发现）**：第 2–3 轮其实是往空手侧倒，第 1 轮的判断错了；BEND 改回 +20、去掉随侧屈外展（ABD_B 0）。复检：告警 0、脚 0 mm、钉点漂移 0、握把入手 0.2 mm、片–手 9.5 mm、离身体 ≥69.4 mm、V5 0.852 / hub 0.997，末帧=首帧。
- **h-block-deficit-pushup**（第 2 轮 = 第 1 次修改后过，43 帧）：求解告警 0；位置误差 0；双手钉点漂移 0（hub 也 0）；掌底离砖顶 0.7 / 1.6 mm；脚尖 −0.1 mm；膝 178.6°；肘 72–178°；**V5 肘部比最低 0.822**（下放中段、肘约 120°；底部 0.868 / 0.873；hub 0.959），按推类 0.813 标准过；V5 肘扭转 ≤ 4.2°（第 1 轮 87.6°、V5 0.75），补偿后拧转转到了腕部：V5 handTwist 最大 71°（看样重点看前臂/手腕有无糖纸拧）。颈部同 main 标准俯卧撑。

- **h-supine-band-march**（第 2 轮 = 第 1 次修改后过，43 帧）：求解告警 0；位置误差 0；双手钉点、踩地脚钉点漂移 0（hub 也 0）；踩地脚 0 mm；掌底 1.9 / 2.8 mm；躯干（骶骨/背）−4.8 mm、头 4.1 mm（颈中立，头–颈连线与地面约 4°）；肘 177.7°；**V5 肘部比最低 0.851**（hub 0.997），V5 肘扭转 ≤ 1.5°（handTwist 77°）；末帧=首帧（关节差 0 mm）。上臂离地约 23–26 mm（直臂从肩斜到手，前臂 7 mm）。第 1 轮：手在 x 0.04 肘只有 140°、V5 0.814，脚 6 mm、头 9.9 mm 离地；第 2 轮手往脚侧移（HX 0.07）、upperArmTwist 60→23、脚 floor 0、胸滚转 1.8°。V5 肘部比 0.851 离 0.85 线很近，看样重点看肘内侧。

## 跳过（两轮修改后仍未过）

- **t-roll-calves**：泡沫轴–小腿 −4.5…+2.4 mm、手 1.2 / 2.1 mm、手钉点 0（hub 掌心漂移 4.7 mm）、肘 172° 都已在范围；没过的是 **求解告警 62/62 帧**（hub「手腕限制在原始手臂能够到达的位置」，第 1–3 轮都有，第 3 轮把手臂伸直目标 176° 降到 172° 也没消掉；同一套做法的 main `t-roll-hamstrings` 应该也有，未查证）和 **V5 肘部比 0.843**（第 2 轮 0.759，第 3 轮加 elbowTwist 后扭转 ≤ 3.2°；hub 0.991）。第 1 轮手离髋太近、躯干平躺、头陷地 25.7 mm，第 2 轮把泡沫轴往脚侧移 35 cm 修好。建议：手不用 floor 手（钉死在地上），改成跟求解出的肩走的 free 手，或把 reach 约束权重降下来。
- **h-db-bent-over-y-raise**：告警 0、钉点 0、脚 0 mm、哑铃正常；**V5 肘部比**：第 1 轮 0.844（举到与躯干一线的 85%）、第 2 轮 0.845（举 78%、肘更直）、第 3 轮 **左 0.854 / 右 0.844**（举 68% + elbowTwist ±8°×举起程度；hub 0.996）。肘部比随举起下降，与肘角无关；第 3 轮左臂已过，右臂没变，下一轮建议只给右臂加大 elbowTwist 或右臂单独少举一点。
- **h-standing-pyramid-fold**：告警 0、钉点 0、脚 0 mm、手掌离砖顶 0.7 / 1.6 mm；**V5 肘部比**：第 1 轮 0.837（肘 170°、扭转 ±10.7°）、第 2 轮 0.841（elbowTwist 把扭转消到 0，但肘仍 170°：肩比砖顶高出的距离大于臂长，手落在肩正下方、肘被迫弯）、第 3 轮 0.840（屈髋 99°、肘 174.6°，扭转又回到 ±8.8°；hub 0.986）。下一轮建议：屈髋 99° + elbowTwist ±8.8° 一起用。

- **h-towel-slider-reverse-lunge**（未测到读数）：main `h-reverse-lunge-r5` 的复制，两次都是右脚、后脚踩 6 mm 毛巾沿地面滑（LIFT 0，脚跟照 r5 抬起），毛巾是贴在右脚下的 `mat`（`role: folded-towel`，同 `h-single-leg-towel-slider-curl`）。沙箱 V5 检查一帧都没测成：r5 原来的 hands-native profile 和改成 `training-human-v2plus` 后，检查页都在第一帧关闭（`check.mjs:375 page.evaluate: Target page … closed`）；去掉毛巾道具后卡住超过 100 s。紧接着用 `h-db-side-bend` 跑第 0 帧正常，说明 Chromium 本身没坏，问题在这个 spec 的设置（怀疑是 r5 的叉腰 `touch` 手 + bisect 求解在这套检查里不兼容），到时没查出来。下一轮建议：先用 main 自己的 r5 检查工具跑通 r5 原 spec，再换成这里的改动。

注：瑜伽砖（`mat` + `block:true`）在沙箱预览图里不画，拼图上俯卧撑和金字塔前屈的手看起来悬空；砖由渲染器画（同 `t-tuck-lsit-hold`），接触读数是对砖的盒子测的。

## 未改动 / 不做
pinnedSources、共享模型与默认值、`drill-anim/page/props.js`、index / ai-tags / candidates 均未动；未推 main、未上传、未渲染、未切指针、未发飞书。
