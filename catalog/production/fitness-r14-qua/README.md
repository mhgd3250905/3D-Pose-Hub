# 健身动作库 r14 第一至五批 · qua 线（分支 `qua/fitness-r14`）

基线 `origin/qua/user-fix-r1` `f6e6ace6`（audit-r1 rc v6 冻结）。mhgd 2026-12-06 派单（开哥 02:07 交办），qua 4 条，按顺序一条做全：站姿三角式拉伸、靠墙倒立屈臂下放、双哑铃俯身划船（重试）、哑铃深蹲推举（重试，各 3 轮不过即跳）。

第二批（mhgd 03:37 派单，同分支）：抱膝跳、后踢腿跑、原地高抬腿跑（各 3 轮不过即跳）。 跳跃/跑动动作的脚钉按腾空相位处理：`tools/fitness-r14-qua/jumpcheck.py` 只在着地窗口查脚贴地与前脚掌滑移、腾空窗口查脚离地（腾空帧不算钉地失败），站平窗口仍走 check.mjs 脚钉；数值存 `previews/<id>.jumpcheck.json`。

第三批（mhgd 04:34 派单，同分支）：哑铃俯撑划船、单臂哑铃抓举（各 3 轮不过即跳）。俯撑划船的哑铃立在垫上、支撑手钉在哑铃上：`check.mjs` 的哑铃检查加了 `floorMm`（六角片角点最低世界 y），查哑铃不穿地、着垫。

第四批（mhgd 05:39 派单，同分支）：哑铃泰特推举、坐地哑铃推举（各 3 轮不过即跳；坐地推举先查重，库里无同动作）。

第五批（mhgd 06:14 派单，同分支）：侧卧哑铃侧平举、单膝跪姿单臂哑铃推举（各 3 轮不过即跳）。

只出沙箱预览（V5 低清拼图 + 低清 mp4；mp4 按 `.gitignore` 不进 Git，在沙箱 `output/fitness-r14-qua/<id>-preview.mp4`，已随回报发到飞书话题），**未渲染成片、未上传 R2、未切指针、未合 main、未开 PR**；配方 `reviewed:false`、`releaseEligible:false`。

工具 `tools/fitness-r14-qua/`：check.mjs / sheet.py / preview.sh / gen-recipes.py / v5 扩展从 `qua/fitness-b12-hark` 复制（只改目录与端口）；新增 `mk-actions.py`（计划）、`preview-mp4.sh` + `flatten.py` + `edge.py`（配方机位每 3 帧一张、10 fps 实时 mp4，出框检查）、`loopcheck.mjs`（spec 轨道首尾/末帧比对）、`write_text.py`（v3-text）、`write_ai_tags.py`、`meta_check.py`（coverFrame / scenes / definitionComplete，从 fitness-meta-r1 复制）、`mk-docs.py`（本文件）。共用闭式作图 `drill-anim/specs/_fr14q.mjs`。

查重（2026-12-06）：4 个 id 在全库 499 条（v3-text + release-text）与全部远端分支 `catalog/production/v3-text`、`drill-anim/specs` 无冲突；中文名无重名（相近已有：`o-stand-sidebend` 站姿举手侧屈、`t-wall-handstand-hold` 面墙靠墙倒立 / `t-wall-handstand-straddle-lower`、`h-band-bent-over-row` 踩带俯身双臂划船、`h-db-upright-row`）。`h-db-bent-over-row` 的 spec 已随 fitness-meta-r1 A 进了基线（未登记、无文本），`h-db-squat-press` 的 spec / 配方在 `qua/fitness-b7-hark`。

## 动作

| id | 名称 | 时长 | 状态 / 规格 / 配方 / 文案 / 预览 |
|---|---|---|---|
| `h-triangle-stretch` | 站姿三角式拉伸 | 10 s（右侧一轮，300 帧） | **自检过，元数据全套** · [spec](../../../drill-anim/specs/h-triangle-stretch.js) · [recipe](recipes/h-triangle-stretch.json) · [text](../v3-text/h-triangle-stretch.json) · [ai-tags](../../ai-tags/actions/h-triangle-stretch.json) · [sheet](previews/h-triangle-stretch-sheet.png) |
| `h-wall-hspu-negative` | 靠墙倒立屈臂下放 | 10 s（一次，300 帧） | **自检过，元数据全套** · [spec](../../../drill-anim/specs/h-wall-hspu-negative.js) · [recipe](recipes/h-wall-hspu-negative.json) · [text](../v3-text/h-wall-hspu-negative.json) · [ai-tags](../../ai-tags/actions/h-wall-hspu-negative.json) · [sheet](previews/h-wall-hspu-negative-sheet.png) |
| `h-db-bent-over-row` | 双哑铃俯身划船 | 10 s（2 次 × 5 s，300 帧） | **不收**：与 h-band-bent-over-row 同动作换器械，按去重规则不收（mhgd 定） · [spec](../../../drill-anim/specs/h-db-bent-over-row-r2.js) · [recipe](recipes-skipped/h-db-bent-over-row.json) · [sheet](previews/h-db-bent-over-row-sheet.png) |
| `h-db-squat-press` | 哑铃深蹲推举 | 12 s（2 次 × 6 s，360 帧） | **自检过，元数据全套** · [spec](../../../drill-anim/specs/h-db-squat-press.js) · [recipe](recipes/h-db-squat-press.json) · [text](../v3-text/h-db-squat-press.json) · [ai-tags](../../ai-tags/actions/h-db-squat-press.json) · [sheet](previews/h-db-squat-press-sheet.png) |
| `h-tuck-jump` | 抱膝跳 | 6 s（3 跳 × 2.0 s，180 帧） | **自检过，元数据全套** · [spec](../../../drill-anim/specs/h-tuck-jump.js) · [recipe](recipes/h-tuck-jump.json) · [text](../v3-text/h-tuck-jump.json) · [ai-tags](../../ai-tags/actions/h-tuck-jump.json) · [sheet](previews/h-tuck-jump-sheet.png) |
| `h-butt-kicks` | 后踢腿跑 | 5 s（5 对 × 1.0 s，150 帧） | **自检过，元数据全套** · [spec](../../../drill-anim/specs/h-butt-kicks.js) · [recipe](recipes/h-butt-kicks.json) · [text](../v3-text/h-butt-kicks.json) · [ai-tags](../../ai-tags/actions/h-butt-kicks.json) · [sheet](previews/h-butt-kicks-sheet.png) |
| `h-high-knees` | 原地高抬腿跑 | 5 s（5 对 × 1.0 s，150 帧） | **自检过，元数据全套** · [spec](../../../drill-anim/specs/h-high-knees.js) · [recipe](recipes/h-high-knees.json) · [text](../v3-text/h-high-knees.json) · [ai-tags](../../ai-tags/actions/h-high-knees.json) · [sheet](previews/h-high-knees-sheet.png) |
| `h-db-renegade-row` | 哑铃俯撑划船 | 6 s（左右各一次 × 3 s，180 帧） | **自检过，元数据全套** · [spec](../../../drill-anim/specs/h-db-renegade-row.js) · [recipe](recipes/h-db-renegade-row.json) · [text](../v3-text/h-db-renegade-row.json) · [ai-tags](../../ai-tags/actions/h-db-renegade-row.json) · [sheet](previews/h-db-renegade-row-sheet.png) |
| `h-db-single-arm-snatch` | 单臂哑铃抓举 | 8 s（右手 2 次 × 4.0 s，240 帧） | **自检过，元数据全套** · [spec](../../../drill-anim/specs/h-db-single-arm-snatch.js) · [recipe](recipes/h-db-single-arm-snatch.json) · [text](../v3-text/h-db-single-arm-snatch.json) · [ai-tags](../../ai-tags/actions/h-db-single-arm-snatch.json) · [sheet](previews/h-db-single-arm-snatch-sheet.png) |
| `h-db-tate-press` | 哑铃泰特推举 | 7 s（2 次 × 3.5 s，210 帧） | **自检过，元数据全套** · [spec](../../../drill-anim/specs/h-db-tate-press.js) · [recipe](recipes/h-db-tate-press.json) · [text](../v3-text/h-db-tate-press.json) · [ai-tags](../../ai-tags/actions/h-db-tate-press.json) · [sheet](previews/h-db-tate-press-sheet.png) |
| `h-db-z-press` | 坐地哑铃推举 | 7 s（2 次 × 3.5 s，210 帧） | **自检过，元数据全套** · [spec](../../../drill-anim/specs/h-db-z-press.js) · [recipe](recipes/h-db-z-press.json) · [text](../v3-text/h-db-z-press.json) · [ai-tags](../../ai-tags/actions/h-db-z-press.json) · [sheet](previews/h-db-z-press-sheet.png) |
| `h-db-side-lying-lateral-raise` | 侧卧哑铃侧平举 | 7 s（右手 2 次 × 3.5 s，210 帧） | **自检过，元数据全套** · [spec](../../../drill-anim/specs/h-db-side-lying-lateral-raise.js) · [recipe](recipes/h-db-side-lying-lateral-raise.json) · [text](../v3-text/h-db-side-lying-lateral-raise.json) · [ai-tags](../../ai-tags/actions/h-db-side-lying-lateral-raise.json) · [sheet](previews/h-db-side-lying-lateral-raise-sheet.png) |
| `h-db-half-kneeling-press` | 单膝跪姿单臂哑铃推举 | 7 s（右手 2 次 × 3.5 s，210 帧） | **自检过，元数据全套** · [spec](../../../drill-anim/specs/h-db-half-kneeling-press.js) · [recipe](recipes/h-db-half-kneeling-press.json) · [text](../v3-text/h-db-half-kneeling-press.json) · [ai-tags](../../ai-tags/actions/h-db-half-kneeling-press.json) · [sheet](previews/h-db-half-kneeling-press-sheet.png) |

## 自检（`check.mjs` V5 蒙皮网格 stride 6；数值见 `previews/<id>.metrics.json`）

- **h-triangle-stretch**：闭式，不跑求解器。宽站：右踝 x −0.58、左踝 x +0.47（约 1.05 m），右脚尖外转 90°、左脚内扣 12°，膝极点在脚尖方向；骨盆绕世界 Z 侧倾 0.55θ、胸再侧倾 0.45θ，每帧二维牛顿解骨盆 (x, y) 让两腿都保持膝 176°；θ 终值 = 让伸直的右臂（肘 176°）手腕正好落到右小腿上段（膝下 12%、小腿前 8.1 cm）解出的 ≈ 66°。双臂两骨链（胸坐标），右臂从侧平举转到小腿目标，左臂转到世界竖直向上，掌心右手转向小腿、左手朝前。10 s：0.6 静止、0.6–3.0 侧倒、3.0–7.0 保持、7.0–9.4 回正、9.4–10 静止。
  自检（第 3 轮；第 1 轮手离小腿前 7 cm → 手–小腿 −12.3 mm 穿入、手–大腿 4.9 mm；第 2 轮 9.5 cm → 离 25 mm）：求解告警 0、位置误差 0；双脚钉点漂移 0（hub 也 0），脚 0 mm 贴地；**两膝 175.8–176.2°、两肘 175.2–177.0°（伸直相位全程 ≥172°）**；**V5 肘夹比 0.852，hub 0.997**；网格穿插 手–小腿 / 手–大腿 / 前臂–大腿 / 前臂–小腿 全 0 mm，手–小腿面距 5.6 mm（搭在小腿上）；胶囊包络 forearmR|thighR −22.3 mm 是手搭腿时的胶囊重叠，网格无穿插；循环：spec 30 条轨道 t=0 与 t=10 s / 末帧差 0；低清 mp4 100 张配方机位全部不出框（边缘 0 像素）。
- **h-wall-hspu-negative**：基于 `t-wall-handstand-hold`（墙、垫、地面手、腿脚、机位侧不变；该文件未改），求解器 px/py/pz：双臂肘角约束 176.5° → 88°、骨盆居中、肩中心离墙 0.205 m 固定、身体倾角 −6.2° 固定（脚尖始终贴墙滑下）。10 s：0–1.0 顶端、1.0–5.0 慢放 4 s、5.0–5.6 底部、5.6–8.8 回到顶端（**复位示意**：真实做法屈膝下墙、重新上墙，动画未画下墙—上墙全过程，文案 cue3 写明，review.flags 交审核定）、8.8–10 顶端。前臂补偿 hub elbowTwist = 原 −140°·侧号 − 侧号·(0.008·f² + 残差表)，f = 180 − 肘角（第 1 轮实测 V5 肘扭转 +59°→ 第 3 轮起 ≈ 常数）。
  轮次：第 1 轮肩往墙移 35 mm、倾角 −11°：身体 34–158 mm 穿进墙，V5 肘夹 0.779；第 2 轮肩深/倾角不动 + 扭转补偿：墙 0、0.798；第 3 轮残差表 + 顶端肘 176.5°：扭转 ≈ −9.5° 常数，仍 0.801 且顶端 29 帧求解告警（手腕被限位）；第 4 轮调约束权重无变化；第 5 轮去掉 hold 的 +0.026 顶肩位移（不在求解器里，手腕被拉离 3 cm）：0.815、22 帧告警；**第 6 轮去掉 0.006 基础肩位移**：
  自检：求解告警 0、位置误差 0；双手钉点 V5 0 / hub 0 mm，手贴垫 1.2 / 2.1 mm；墙：脚尖 −0.2 mm 贴墙、躯干 28.5 mm、其余 ≥ 30 mm；底部头离垫 5.7 mm、前臂 17 mm；手–头穿插 0；膝 176.4°（全程 ≥172°），顶端肘 176–177°；**V5 肘夹 0.819（肘 ~140° 处），hub 0.953**；循环：spec 7 条轨道首尾/末帧差 0；mp4 100 张配方机位身体不出框（墙板本身出框，非人体）。
- **h-db-bent-over-row**：**不收**（mhgd 2026-12-06 03:24 定）：与 h-band-bent-over-row 同动作换器械，按去重规则不收；不再重试。第 1 轮文件留在 `recipes-skipped/`。
  第 1 轮：打开 b8 写好的 elbowTwist 补偿 ETW 1（掌心与手腕目标沿用 b8 第 3 轮）：V5 肘扭转 ≤ 1.2°，**V5 肘夹 0.809（右）/ 0.819（左），出现在肘 140° 上拉初段**，顶端 70° 时 0.89；hub 0.94；告警 0、脚钉 0、哑铃握持正常（握把入手 0.1–0.2 mm、片–手 9.5 mm、离身体 ≥ 39.6 mm）——与 h-band-bent-over-row 的 0.809 同值。
  第 2 轮：ETW 1.3（140° 处多滚约 10°）：扭转 −10°，0.807，无改善 → 扭转不是这段的主因。
  第 3 轮：ETW 1 + 上臂滚转凸包 UAT 15°（屈 15–65° 段，想把 140° 处只有 6–8° 的肘窝角抬高）：方向反了，肘窝角 −7°，0.806。分支上 r2 文件回到第 1 轮（0.809）。
- **h-db-squat-press**：b7（qua/fitness-b7-hark @2aa5343e）第 3 轮的 spec 原样取回（身体闭式：脚踝固定、脚尖外开 20°、骨盆按下蹲进度在站/蹲之间插值；手臂架肩 → 外展 → 头顶 Bezier，肘 54° → 175°；双手握铃同 b5–b7），只加 hub elbowTwist 前臂补偿，与 mhgd 定的近似动作 h-db-press / h-goblet-squat 区分写进 review.flags。
  第 1 轮：补偿公式 −侧号·1.1·f·(1−0.0025f)（f = 180 − 肘角，俯身划船同式）：架肩位扭转 96° → 1.4°、肘夹 0.754 → **0.894**；但推起段过补偿（扭转 −29°），肘 126° 处 0.811。
  第 2 轮：按推举进度 p 加回第 1 轮读到的残差（表 PRES）：全程扭转 −5…+1°，**V5 肘夹 0.813（肘 126° 推起段，正好在线），hub 0.955**；架肩 0.89、头顶 0.85。
  自检：求解告警 0；双脚钉点 V5/hub 0/0 mm，脚 0 mm 贴地（脚跟不离地）；站直膝 174.4°、头顶肘 176.6°（伸直相位 ≥172°）；蹲底膝 68°、大腿约水平；哑铃握持正常（握把入手 0.1–0.2 mm、片–手 9.5 mm、离身体 ≥ 86 mm）；手–头穿插 0；胶囊最近 thighR|upperArmR +33.4 mm（未碰）；循环：spec 31 条轨道首尾/末帧差 0。架肩位哑铃在侧视图里偏下巴前（b7 已注，flag）。
- **h-tuck-jump**：新 spec，闭式不跑求解器（共用 `drill-anim/specs/_fr14q2.mjs`：floor 模式脚 + 前脚掌接地模型，脚跟抬起时前脚掌不滑）。每跳 2.0 s：站 0–0.30、半蹲 0.30–0.70（膝 121°、躯干前倾 24°、手臂后摆）、蹬起 0.70–0.88（脚跟抬 32°、手臂前摆到 92°）、腾空 0.88–1.40（骨盆抛物线最高 +30 cm，1.14 s 收腿最高：大腿过水平、膝 64°，双手前伸到膝盖上方）、前脚掌着地 1.40、屈膝缓冲到 1.68（膝 127°，脚跟 1.55 落平）、站起到 1.92、静止到 2.0；3 跳 6 s。
  轮次：第 1 轮收腿大腿约水平（82°/104°）、后摆 −38° 偏大；同轮微调为收腿 92°/112°、后摆 −26°、膝极点外移（下蹲时膝对脚尖 +12 mm），即过。
  自检：求解告警 0、位置误差 0；站平窗口双脚钉点 V5/hub 0/0 mm；jumpcheck（mp4 每 3 帧）着地窗口脚最低 −0.1…0 mm、前脚掌滑移 3.9 mm，腾空窗口脚离地 ≥ 50.8 mm、最高 727 mm；站直膝 174.9°（伸直相位 ≥172°），肘全程 164°；**V5 肘夹 0.844、hub 0.977**；手–大腿 / 手–小腿穿插 0，胶囊最近 forearmL|thighL +44.5 mm；循环：spec 44 条轨道首尾/末帧差 0；mp4 60 张配方机位不出框（边缘 0 像素）。
  mhgd 04:02 审过：保留双手前伸不真抱膝；主提示改为「膝盖提向胸口，双手往前迎向膝盖」（「前伸」在念句里被 text.py 拦，改「往前」），flags 清空，语音重合 14 句。
- **h-butt-kicks**：新 spec，闭式（新共用 `drill-anim/specs/_fr14q2-run.mjs` runCycle，原地跑步周期，高抬腿也用它）：一左一右 1.0 s，每条腿 0–0.40 前脚掌着地（落地 16° → 中段 7° → 蹬离 26°，前脚掌不滑），0.40–1.0 摆动：在关节角空间（大腿屈角、膝屈角）从蹬离插到最高点 0.70（大腿朝下 −4°、膝屈 140°，脚跟踢到屁股高度后方）再到落地；换脚时双脚短暂离地；骨盆每步上下 1.2 cm、向支撑脚移 1.2 cm；上身前倾 3°；手臂屈肘 95°、上臂 6°±24° 前后摆，与同侧脚同相（脚着地时同侧手在前）。5 对 5 s，右脚先踢。
  轮次：第 1 轮 V5 肘扭转 82°、肘夹 0.716 → 第 2 轮加 hub elbowTwist 常数补偿 −侧号·82°：扭转 ≤3°、肘夹 0.852；但摆动按位移直线插值，中段大腿往前摆（像高抬腿），且脚尖朝下时 floor 模式按脚尖最低点抬脚、脚踝高了 9 cm → 第 3 轮改关节角插值 + 摆动脚 footDrop（脚尖点）模型，峰值改 −4°/140°，即过。
  自检：求解告警 0、位置误差 0；jumpcheck（mp4 每 3 帧）着地窗口脚最低 −0.1…0 mm、前脚掌滑移 2.7 mm；换脚瞬间（拼图 f14）离地脚 14.6 mm、另一脚 0.1 mm（低冲击小跑，腾空很短）；摆动最高膝 40°（V5），支撑膝 135–150°（跑步不要求伸直）；**V5 肘夹 0.852、hub 0.992**，肘扭转 ≤3°；脚–躯干 / 手–躯干穿插 0，胶囊最近 forearm|torso +56 mm；循环：周期函数，seamcheck 末帧→首帧步长 = 片内最大步长（ratio 1.0，无跳变）；mp4 50 张不出框。
- **h-high-knees**：新 spec，与后踢腿跑共用 `_fr14q2-run.mjs` runCycle（同一套前脚掌着地、关节角摆动、elbowTwist −82° 前臂补偿），只换参数：摆动最高点 0.65（大腿屈 88°≈水平、膝屈 96°、小腿垂在膝下、脚尖略朝下 28°），手臂 8°±34° 屈肘 92°，骨盆每步起伏 1.5 cm、上身前倾 1°；一左一右 1.0 s × 5，右膝先抬。与 h-march-in-place 区分：跑动节奏、膝抬到髋高、换脚时双脚离地（review.flags 已写）。
  第 1 轮即过。自检：求解告警 0、位置误差 0；jumpcheck（mp4 每 3 帧）着地窗口脚最低 −0.1…0 mm、前脚掌滑移 2.6 mm；换脚瞬间（拼图 f13）双脚离地 9.5 / 11.9 mm；抬腿膝 79–83°、支撑膝 136–150°；**V5 肘夹 0.852、hub 0.991**，肘扭转 ≤8°；手–大腿 / 手–躯干 / 脚–对侧小腿穿插 0，胶囊最近 forearm|torso +52.5 mm；循环：seamcheck ratio 1.0（无跳变）；mp4 50 张不出框。
- **h-db-renegade-row**：新 spec，闭式不跑求解器。平板坐标同 h-plank-alternating-arm-reach（头朝 −X、面朝 −Y、+Z 身体左侧）：骨盆 (x, y)、俯仰角、踝 x 四元牛顿一次解出，使支撑臂肘 175.5° 够到撑地手腕、膝 175°、肩在手腕正上方、肩–髋–踝一直线（俯仰 −20.5°，手撑在哑铃上所以身体比徒手平板高）；躯干和骨盆全程不动（髋不转、不塌腰）。哑铃：沿用 h-db-squat-press 双手握铃（v5.grip 右 + grip2 左，片 55 mm），握把沿身体方向、掌心相对，绕握把转 30° 让六角片平面着垫；撑地手腕按「握把中心 = 片内切半径高」反解，手轴保持竖直（与前臂差 ≤2.5°）让握把水平。划船臂（世界坐标）：上臂 slerp(撑地方向 → 后上方 [0.93, 0.30, 外 0.12])、前臂 slerp(撑地方向 → 竖直向下)，W = S + UA·a + FA·F，整个上拉前臂基本竖直、顶端肘 72°、哑铃到肋旁；hub elbowTwist 补偿 −侧号·1.2·f·(1−0.0025f)（f = 180 − 肘角，深蹲推举同式）。每侧 3 s（静 0.3、拉 1.0、顶 0.4、放 1.0、静 0.3），右先左后 6 s。
  轮次：第 1 轮按 footH(66) 估踝高 0.162 → 膝只有 151°（引擎 floor 脚实际踝高 0.240）；V5 肘夹 0.719（顶端扭转 −96°）；哑铃顶端穿躯干 12.9 mm、撑地哑铃片角插垫 6.3 mm（前臂斜 2.3° 带着握把斜）→ 第 2 轮踝高用实测 0.240、加 ETW 1.2、顶端上臂往外 0.12 往下、手轴竖直，即过。
  自检：求解告警 0、位置误差 0；双脚钉点与撑地手（右 0–0.3 / 2.7–6 s，左 0–3.3 / 5.7–6 s）V5/hub 漂移 0/0 mm；撑地哑铃六角片着垫 +0.5 mm（不穿地）、握把倾斜 0°、轴晃 0°；膝 175.2°、支撑臂肘 175.6°（伸直相位 ≥172°）；**V5 肘夹 0.817（mp4 每 3 帧全程最低，左臂上拉初段肘约 125°；右 0.824）、hub 0.95**；肘扭转 ≤5°；哑铃–身体最近 20.3 mm（顶端哑铃片–大腿）、握把入手 0.1–0.2 mm、片–手 9.5 mm；手 / 前臂–躯干穿插 0；循环：spec 27 条轨道首尾/末帧差 0；mp4 60 张配方机位不出框（边缘 0 像素）。
- **h-db-single-arm-snatch**：新 spec，闭式不跑求解器（单手道具翻腕管线可用：哑铃挂在右手 grip 通道上随手骨走，翻腕只是手骨朝向变化）。身体同 h-db-squat-press 写法：踝固定（踝距 32 cm、脚尖外开 15°），骨盆与躯干前倾按屈髋进度 q 在站立（膝 175.4°）与底部（骨盆后移 24 cm、前倾 58°、膝 99°）之间插值。手臂（世界坐标）按关键帧给上臂方向 a、前臂方向 F、掌心 n，各自 slerp：站立垂在大腿外前（掌心朝内）→ 膝前（拳眼朝前，绕开大腿）→ 小腿前正中 → 底部两脚之间小腿中段（掌心朝内）→ 伸髋时贴身上提 → 高拉（肘高往外、前臂下垂、拳眼朝前）→ 前臂前翻 → 接铃（肘在下、前臂竖直、掌心朝前偏内）→ 头顶锁肘（177°）停 0.5 s → 放回肩前 → 放回大腿；左手自然下垂，发力时向侧打开。一次 4.0 s × 2。
  轮次：第 1 轮 V5 肘夹 0.748（翻腕前后 V5 肘扭转 +52° / −93°），站立时哑铃片顶进大腿 17.5 mm → 第 2 轮 hub elbowTwist = 负的第 1 轮实测扭转表（每 2 帧一点），扭转 ≈0，但肘 115–140° 处仍 0.804；站立手外移 → 第 3 轮 hub upperArmTwist 凸包 −30°（肘屈 15–120° 段）、高拉起步前臂预弯、下放路线改从膝前绕（第 2 轮直线下放手–大腿 47 mm、哑铃–小腿 −30 mm）、踝距 24→32 cm 脚尖外开 8→15°（底部前臂–大腿 35.7 mm），即过。
  自检：求解告警 0、位置误差 0；双脚钉点 V5/hub 0/0 mm；站立膝 175.4°、头顶肘 177.4°（伸直相位 ≥172°），底部膝 99°；**V5 肘夹 0.818（mp4 每 3 帧全程最低，接铃→放回段肘约 128°）、左 0.848、hub 0.951**；肘扭转残差 ≤27°（扭转表按第 1 轮路径，第 3 轮路径改后未重标）；哑铃握持正常（握把入手 0.1–0.2 mm、片–手 9.5 mm），哑铃–身体最近 24 mm；手–头 / 前臂–头 / 手–大腿 / 前臂–大腿网格穿插 0；循环：spec 31 条轨道首尾/末帧差 0；mp4 80 张配方机位不出框（边缘 0 像素）。
- **h-db-tate-press**：新 spec，闭式不跑求解器。身体沿用 h-db-floor-skull-crusher 仰卧屈膝（头朝 −X、脸朝上、floor 脚）；双手握铃沿用 h-db-squat-press（v5.grip 右 + grip2 左，片 40 mm、长 0.28 m）。手臂在胸坐标：上臂 a、前臂 F 各自从 TOP（手臂伸直、略朝脚、肘 176°）slerp 到 BOT，掌心 n 恒朝脚（−Y，与 F 正交化），所以握把（⊥F、⊥n）在顶端横在胸前成一线、两头相对，随前臂内倒变成内侧一头朝下。BOT 由接触点反解：内侧哑铃端在 (±0.05, ·, ZB)、前臂从竖直向内倒 55°，推出手腕、肘，再按 |肘−肩| = 上臂长定肘沿身体向脚的位移。一次 3.5 s（顶 0.3、下放 1.4、轻碰 0.3、推回 1.2、顶 0.3），2 次 7 s；高亮脉冲 = 下放进度（cue 点 0.8 / 1.7 / 2.63 s）。
  轮次：第 1 轮（ZB 0.16、无补偿）V5 肘夹 0.815（stride 6，肘 119°）、底部 V5 肘扭转 39°、哑铃–胸口 16.4 mm → 第 2 轮 hub elbowTwist = 负的第 1 轮实测扭转表（按下放进度 p）、接触点下移 17 mm（ZB 0.143，中途试 0.148 得 6.9 mm 再下移 5 mm），即过。
  自检：求解告警 0、位置误差 0；双脚钉点 V5/hub 0/0 mm，脚 0 mm 贴地；顶端肘 175.9°（伸直相位 ≥172°），底部肘 60.5°；**V5 肘夹 0.820（mp4 每 3 帧全程最低，下放段肘约 143°）、hub 0.948**；肘扭转残差 ≤7°；哑铃–身体最近 3.2 / 3.4 mm（底部内侧片碰下胸口，不穿入），握把入手 0.1–0.2 mm、片–手 4.1 mm；两只哑铃内侧片间距约 44 mm（几何算，不相碰）；哑铃最低处离垫 ≥ 252 mm（不插垫）；手 / 前臂–躯干、手–头网格穿插 0；躯干贴垫 2 mm；大臂随肘外张约 65°、肘离垫 ≥ 67 mm（不落垫，区别于地板卧推；mhgd 06:05 定接受）；循环：spec 27 条轨道首尾/末帧差 0；mp4 70 张配方机位不出框（边缘 0 像素）。
- **h-db-z-press**：新 spec，闭式不跑求解器。查重：全库 v3-text / release-text / 全部远端分支 specs 无 z-press / 坐地推举同动作（近似有站姿 h-db-press、坐椅 h-chair-seated-db-shoulder-press）。长坐：骨盆直立（不前后倾）PY 0.134（同 h-band-row 坐高），双踝固定在垫上（x ±0.065 并拢、z 按引擎髋位反解到膝约 174°），脚尖朝上（绕 X −70°），膝极点朝上。手臂原样取 h-db-squat-press 第 2 轮（胸坐标：上臂球面 Bezier 架肩 → 外展 → 头顶、肘 54° → 175°、掌心由相对转向前 60°；hub elbowTwist 公式 + 残差表 PRES），只由推举进度 p 驱动；双手握铃同深蹲推举。一次 3.5 s（架肩 0.3、推起 1.2、顶 0.4、放回 1.3、架肩 0.3），2 次 7 s；cue 点 0.7 / 1.5 / 2.57 s。
  轮次：第 1 轮（PY 0.115、踝 z 0.80）膝 153.6°、大腿后侧入垫 6.5 mm → 第 2 轮踝前移 22 mm、骨盆升 6 mm：踝超出直腿够得到的距离（膝 179.9°、37 帧求解告警），大腿仍入垫 12.5 mm、小腿 4.9 mm → 第 3 轮髋关节抬到离垫 86 mm（PY 0.134）、按引擎髋位反解踝 z 0.8205、踝升 5 mm，即过。
  自检：求解告警 0、位置误差 0；双脚钉点 V5/hub 0/0 mm；**两膝 173.7°（全程 ≥172°）**、头顶肘 176.6°（伸直相位 ≥172°），架肩肘 54°；**V5 肘夹 0.815（mp4 每 3 帧全程最低，右臂放回段肘约 124°；左 0.818）、hub 0.950**；肘扭转残差 ≤7°；离垫：大腿 2.7 / 3.8 mm、小腿 17.7 mm、脚跟 5.3 mm、躯干 27.6 mm（侧视坐实在垫上，无悬空感）——无入垫；哑铃握持正常（握把入手 0.1–0.2 mm、片–手 9.5 mm），哑铃–身体最近 93.9 mm、离垫 ≥428 mm；手–头、脚–脚网格穿插 0；循环：spec 27 条轨道首尾/末帧差 0；mp4 70 张配方机位不出框（边缘 0 像素）。
- **h-db-side-lying-lateral-raise**：新 spec，闭式不跑求解器。查重：全库无侧卧哑铃侧平举（相近 h-db-lateral 站姿、h-side-er 侧卧屈肘 90° 外旋、h-chair-seated-db-lateral-raise 坐椅）。身体沿用 h-side-lying-neck-lift 侧卧（头朝 +X、脸朝 +Z、左侧着垫，躯干绕 Z 侧倾 9.5° 让下侧肩、髋着垫）；腿：屈髋 25°、屈膝 145°，上腿踝叠在下腿踝上方 8.8 cm（上腿膝 136°）。下侧（左）手臂伸过头顶贴垫当枕头（世界坐标手腕钉在垫上，肘 169°），头由 v5r2.head 侧屈 −35.8° 枕到大臂上（V5 专用）。上侧（右）手臂在胸坐标：上臂 a 从 A0（沿身体朝脚、在大腿前）slerp 到 A1（体侧朝外 = 世界竖直向上），前臂朝前微屈 5°（肘 174–175°），掌心由朝大腿转到朝脚；单手握铃沿用 h-db-z-press（v5.grip 右，片 40 mm、长 0.30 m）。一次 3.5 s（静 0.3、上举 1.2、顶 0.4、下放 1.3、静 0.3），2 次 7 s；cue 点 0.7 / 1.5 / 2.57 s。
  轮次：第 1 轮（头侧屈 −20°）头离大臂约 45 mm、悬空 → 第 2 轮侧屈 −34° 头–大臂面距 7.1 mm、−37° 为 −2.2 mm（贴进去）→ 按线性插值取 −35.8°，面距 1.6 mm，即过。
  自检：求解告警 0、位置误差 0；双脚与下侧手钉点 V5/hub 0/0 mm；上侧肘 174.0–175.2°（伸直相位全程 ≥172°，微屈），顶端手臂约垂直地面；**V5 肘夹 0.852（mp4 每 3 帧全程最低）、hub 0.996**；头枕大臂面距 1.6 mm（不穿入）；离垫：脚 1.0 mm、大腿 5.7 mm、下侧大臂 11.8 mm、手 10.3 mm、躯干 18.5 mm——无入垫；哑铃握持正常（握把入手 0.2 mm、片–手 9.5 mm），哑铃–身体最近 94.6 mm、离垫 ≥ 418 mm；手 / 前臂–大腿、手 / 前臂–躯干、头–下侧大臂网格穿插 0；循环：spec 13 条轨道首尾/末帧差 0；mp4 70 张配方机位不出框（边缘 0 像素）。下侧肘 169°（枕头臂，不在伸直要求内）。
- **h-db-half-kneeling-press**：新 spec，闭式不跑求解器。查重：全库无半跪单臂哑铃推举（相近 deltoids-C 地雷杆半跪斜推、h-db-press 站姿双手、h-db-z-press 坐地双手）。身体取 h-half-kneeling-overhead-reach 的半跪静止姿（B 半：右膝着垫、左脚在前踩地；骨盆后倾 6° 在胸部反转，躯干直立；跪地点、踝高与脚背转角同 h-tall-kneeling-hip-hinge），前膝 84°、后膝 92.5°。推举臂（右）原样取 h-db-z-press（= h-db-squat-press 第 2 轮）胸坐标路径与 hub elbowTwist 补偿（公式 + 残差表 PRES），只由推举进度驱动；单手握铃同 h-db-z-press。另一只手臂（左）世界坐标在体侧自然下垂（肘约 152°、掌心朝身体）。一次 3.5 s（架肩 0.3、推起 1.2、顶 0.4、放回 1.3、架肩 0.3），2 次 7 s；cue 点 0.7 / 1.5 / 2.57 s。
  轮次：第 1 轮左手搭前腿大腿上：手 / 前臂插进大腿 43 / 29 mm、左肘 V5 扭转 59°、V5 肘夹 0.795 → 第 2 轮左臂改体侧自然下垂，即过。
  自检：求解告警 0、位置误差 0；双脚与左手钉点 V5/hub 0/0 mm；头顶肘 176.6°（伸直相位 ≥172°），架肩肘 54°；**V5 肘夹 0.813（mp4 每 3 帧全程最低，右臂放回段，正好在线，与 h-db-squat-press 同一套手臂）、hub 0.954**；离垫：前脚 0 mm、后脚 −0.1 mm（容差内）、后小腿 3.8 mm、后大腿 21.9 mm——不入垫；哑铃握持正常（握把入手 0.2 mm、片–手 9.5 mm），哑铃–身体 ≥94.2 mm；手 / 前臂–头、左手 / 前臂–大腿 / 躯干网格穿插 0；胶囊最近 forearmR|torso 68.1 mm 为架肩位前臂贴胸前的胶囊重叠（网格未查此对，哑铃离身 ≥94 mm）；循环：spec 14 条轨道首尾/末帧差 0；mp4 70 张配方机位不出框（边缘 0 像素）。架肩位哑铃在侧视里略在下巴前（同 z-press，flag）。

## 元数据（`tools/fitness-r14-qua/meta.json`；语音产物在沙箱 `/workspace/work/r14q-voice`，不进 Git）

| id | defaultDose | training | coverFrame / 帧数 | scenes | 语音 clips（基础+引导） |
|---|---|---|---|---|---|
| `h-triangle-stretch` | {"mode": "time", "sets": 2, "seconds": 30, "restSeconds": 15} | hold / each-side-separately | 150 / 300（5.0 s） | home, gym, hotel, outdoor | 10+6=16，technical-passed，auditFailed [] |
| `h-wall-hspu-negative` | {"mode": "reps", "sets": 3, "reps": 4, "restSeconds": 90} | rep_updown | 159 / 300（5.3 s） | home, gym | 10+2=12，technical-passed，auditFailed [] |
| `h-db-squat-press` | {"mode": "reps", "sets": 3, "reps": 10, "restSeconds": 60} | rep_updown | 138 / 360（4.6 s） | home, gym, hotel | 10+4=14，technical-passed，auditFailed [] |
| `h-tuck-jump` | {"mode": "reps", "sets": 3, "reps": 8, "restSeconds": 60} | rep_updown | 34 / 180（1.14 s） | home, gym, outdoor | 10+4=14，technical-passed，auditFailed [] |
| `h-butt-kicks` | {"mode": "reps", "sets": 3, "reps": 15, "restSeconds": 30} | rep_alternate / alternate | 21 / 150（0.7 s） | home, gym, hotel, outdoor | 10+4=14，technical-passed，auditFailed [] |
| `h-high-knees` | {"mode": "reps", "sets": 3, "reps": 15, "restSeconds": 30} | rep_alternate / alternate | 20 / 150（0.65 s） | home, gym, outdoor | 10+4=14，technical-passed，auditFailed [] |
| `h-db-renegade-row` | {"mode": "reps", "sets": 3, "reps": 8, "restSeconds": 60} | rep_alternate / alternate | 45 / 180（1.5 s） | gym | 10+4=14，technical-passed，auditFailed [] |
| `h-db-single-arm-snatch` | {"mode": "reps", "sets": 3, "reps": 8, "restSeconds": 60} | rep_updown / each-side-separately | 71 / 240（2.35 s） | home, gym | 10+4=14，technical-passed，auditFailed [] |
| `h-db-tate-press` | {"mode": "reps", "sets": 3, "reps": 10, "restSeconds": 60} | rep_updown | 56 / 210（1.85 s） | home, gym, hotel | 10+4=14，technical-passed，auditFailed [] |
| `h-db-z-press` | {"mode": "reps", "sets": 3, "reps": 8, "restSeconds": 60} | rep_updown | 48 / 210（1.6 s） | home, gym, hotel | 10+4=14，technical-passed，auditFailed [] |
| `h-db-side-lying-lateral-raise` | {"mode": "reps", "sets": 3, "reps": 10, "restSeconds": 45} | rep_updown / each-side-separately | 48 / 210（1.6 s） | home, gym, hotel | 10+4=14，technical-passed，auditFailed [] |
| `h-db-half-kneeling-press` | {"mode": "reps", "sets": 3, "reps": 8, "restSeconds": 60} | rep_updown / each-side-separately | 48 / 210（1.6 s） | home, gym, hotel | 10+4=14，technical-passed，auditFailed [] |

语音：Edge zh-CN-XiaoxiaoNeural +6% / en-US-JennyNeural +4%，`tools/fitness-meta-r1/voice_fill.py`；人工试听 pending。doseRange 按 r1 规则（次数 [d//2, d+d//2]、秒数 [d//2, 2d]，组数与休息为默认值单点）。family `fitness-r14-qua` 已加进 `tools/ai-tags/validate.py` 的 CANDIDATE_FAMILIES；`catalog/ai-tags/library-index.md` 用 `tools/ai-tags/index.py` 重新生成（基线上已 stale，一并带上其余候选）。

## 未改动 / 不做
pinnedSources、共享模型与默认值、`drill-anim/page/`、candidates / 发布清单均未动；未推 main、未上传、未渲染成片、未切指针。
