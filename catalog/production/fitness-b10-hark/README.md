# 健身动作 · 第十批（Hark 分支 `qua/fitness-b10-hark`）

基线 `origin/main` `9f22b132`。V5 健身身体（`coach-v3r3-wristfix.glb` + toon，配方 model `training-human-v3-armfix@0.1.0-r2`；`coach-v3r3-wristfix` 只是外观），未改 pinnedSources、共享模型和默认值、`drill-anim/page/props.js`、index / ai-tags / candidates。只出沙箱预览，**未渲染 mp4、未经用户看样**；所有条目 `reviewed:false`、`releaseEligible:false`。

mhgd 2026-12-04 清单 4 个 + 余量第 5 个，限时约 60 分钟：**2 个自检过（进渲染卡）**，**1 个两轮修改后未过、跳过**（坐椅收腹抬膝），**1 个未开始**（哥萨克蹲合掌停留），余量第 5 个（b9 俯身哑铃 Y 举，只调右臂）两轮未过、跳过。

工具照 b9：`tools/fitness-b10-hark/`（check / sheet / gen-recipes / preview / v5 扩展）从 `qua/fitness-b9-hark` 复制，只改目录名；`preview.sh` 默认用 8847 端口的 Vite（同机还有别的 Vite 占 8837）。`drill-anim/specs/_fb3h-body.mjs` 原样复制。

查重（2026-12-04）：拉取全部远端分支后，4 个新 id 的 `drill-anim/specs/<id>.js` 在 `git log --all` 无记录；中文名 马步交替冲拳 / 哥萨克蹲合掌 / 毛巾过头侧屈 / 收腹抬膝 用 `git log --all -S` 无命中。main 和各分支都**没有** `h-horse-stance` 底座。

## 动作

| id | 名称 | 时长 | 状态 / 规格 / 配方 / 文案 / 拼图 |
|---|---|---|---|
| `h-horse-stance-punch` | 马步交替冲拳 | 8 s（右、左各 4 s，240 帧） | **自检过**（V5 肘部比按推类 0.813） · [spec](../../../drill-anim/specs/h-horse-stance-punch.js) · [recipe](recipes/h-horse-stance-punch.json) · [text](../v3-text/h-horse-stance-punch.json) · [sheet](previews/h-horse-stance-punch-sheet.png) |
| `h-cossack-prayer-hold` | 哥萨克蹲合掌停留 | — | **未开始**（到时） |
| `h-towel-overhead-side-bend` | 毛巾过头侧屈 | 8.5 s（右、左各 4.25 s，255 帧；循环点前后 0.35 s 静止） | **自检过** · [spec](../../../drill-anim/specs/h-towel-overhead-side-bend.js) · [recipe](recipes/h-towel-overhead-side-bend.json) · [text](../v3-text/h-towel-overhead-side-bend.json) · [sheet](previews/h-towel-overhead-side-bend-sheet.png) |
| `h-chair-seated-knee-tuck` | 坐椅后靠收腹抬膝 | 8 s（2 次 × 4 s，240 帧） | **两轮未过，跳过** · [spec](../../../drill-anim/specs/h-chair-seated-knee-tuck.js) · [recipe](recipes/h-chair-seated-knee-tuck.json) · [sheet](previews/h-chair-seated-knee-tuck-sheet.png) |
| `h-db-bent-over-y-raise` | 俯身哑铃 Y 举（b9 接续） | 10 s（300 帧） | **两轮未过，跳过**（只调右臂） · [spec](../../../drill-anim/specs/h-db-bent-over-y-raise.js) · [recipe](recipes/h-db-bent-over-y-raise.json) |

## 做法

- **马步交替冲拳**（闭式，无求解器）：马步在 spec 里自建：脚踝 ±0.33 m、脚尖外开 14°、骨盆竖直下移到膝 118°（二分），膝极点外移让膝盖对脚尖。双臂在胸坐标里：手腕从腰侧收拳点直线滑到胸前出拳点（肘约 170°），两骨 IK 求肘（极点在下后方），立拳（掌心朝内、拇指朝上）。拳形是 v5r2 `SHAPES.fist`（逐帧，同 `t-kneeling-fist-plank` 的 v5r2 手形通道）。第 2 轮加 hub `elbowTwist` 表（按出拳进度插值），抵消 V5 肘部拧转。
- **毛巾过头侧屈**（闭式）：身体照 b9 `h-db-side-bend`（双脚不动、骨盆固定，胸连头在腰部绕世界 Z 侧屈 20°）；双臂随躯干固定在头上方（离竖直外展 27°、肘约 174°、肘窝朝前、掌心朝前），双手 v5.grip + v5.grip2（无哑铃，r 16 mm），毛巾是两手握槽中心之间的 band（固定在手骨上，不会滑）。**侧屈方向**：沙箱 V5 关节读数是腰部绕 +Z 转往身体**右**侧倒（−20° 时头到 +X = 身体左侧 156 mm），与 b9 侧屈第 4 轮结论一致、与本批任务说明（+Z 往左）相反；先右后左已按读数改正。
- **坐椅后靠收腹抬膝**：椅子同 `n-seated-knee-lift`（座高 0.45 m）；骨盆连胸后靠 20°，`leg()` 屈髋 / 屈膝从脚尖点地插到收膝；双手固定在座面髋旁。

## 沙箱自检（`tools/fitness-b10-hark/check.mjs`，V5 蒙皮网格，stride 6；数值见 `previews/<id>.metrics.json`）

- **h-horse-stance-punch**（第 2 轮 = 第 1 次修改后过，43 帧）：求解告警 0；位置误差 0；双脚钉点漂移 0（hub 也 0）；脚 0 mm 贴地；膝 118°、膝离脚尖线 −22 mm；肘 84–170°；拳–躯干穿插 0；**V5 肘部比最低 0.824**（左拳出拳停顿处；hub 0.961），按推类 0.813 过。第 1 轮 V5 0.678（V5 肘拧转 −80…−99°）。末帧=首帧。
- **h-towel-overhead-side-bend**（第 2 轮过 + 侧屈方向改正 + 循环接缝修正，44 帧）：求解告警 0；位置误差 0.16 mm；双脚钉点漂移 0（hub 也 0）；脚 0 mm；肘 174°；手–头穿插 0；**V5 肘部比最低 0.852**（hub 0.996）。第 1 轮肘窝朝内 0.842，加 hub 前臂滚转 ±10° 不变；第 2 轮改肘窝朝前过。末帧=首帧。接缝修正（渲染机 240 帧版解码接缝 0.322 > 0.25：末帧仍在缓动收尾）：改 8.5 s / 255 帧，每侧回正后静止 0.2 s、开头静止 0.15 s，循环点前后 f249–f254、f0–f4 共 11 帧同一姿态（接缝处关节运动 0；旧版 f239→f0 腰部 0.068°、f238→f239 0.20°），自检复跑数值不变。

## 跳过 / 未做

- **h-chair-seated-knee-tuck**（两轮未过）：第 1 轮双手离座面 0.2 / 1.0 mm、钉点 0、告警 0、V5 0.851，但大腿皮肤压进座面 12.9 mm、骨盆皮肤离座面 10.7 mm，收膝时大腿压进腹部 39–45 mm。第 2 轮骨盆抬 8 mm、收膝减小：大腿 −5.6 mm、脚尖 1 mm，但手臂够不到（肘 179.9°、41/41 帧求解告警、手离座面 7 mm），V5 0.844，大腿–腹部仍 36 mm。下一轮建议：手腕随骨盆一起降、坐骨接触按大腿根算、收膝更小（屈髋约 80°）或后靠更多。
- **h-db-bent-over-y-raise**（b9 接续，两轮未过）：只改右臂，顶端 f66：右前臂滚转 8 → 0.844、0 → 0.848、−10 → 0.843；右肘弯 2° + 滚转 2 → 0.845。都没到 0.85；文件留在滚转 0（0.848）。左臂 0.854 不变。本批没出新拼图（b9 分支有旧拼图）。
- **h-cossack-prayer-hold**（未开始）：底座 `adductors-A-lfx1` 是叠在 `adductors-A-r2` 上的求解器 spec（骨盆路径、膝极点、扭转 bump），合掌（双掌对贴防穿）和右肘轻贴右膝内侧要新的手部设置和接触目标，时间盒内来不及。

## 未改动 / 不做
pinnedSources、共享模型与默认值、`drill-anim/page/props.js`、drill-anim/page 其它文件、index / ai-tags / candidates 均未动；未推 main、未上传、未渲染、未切指针、未发飞书。
