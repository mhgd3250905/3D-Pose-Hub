# 健身动作库 r14 第一批 · qua 线（分支 `qua/fitness-r14`）

基线 `origin/qua/user-fix-r1` `f6e6ace6`（audit-r1 rc v6 冻结）。mhgd 2026-12-06 派单（开哥 02:07 交办），qua 4 条，按顺序一条做全：站姿三角式拉伸、靠墙倒立屈臂下放、双哑铃俯身划船（重试）、哑铃深蹲推举（重试，各 3 轮不过即跳）。

只出沙箱预览（V5 低清拼图 + 低清 mp4；mp4 按 `.gitignore` 不进 Git，在沙箱 `output/fitness-r14-qua/<id>-preview.mp4`，已随回报发到飞书话题），**未渲染成片、未上传 R2、未切指针、未合 main、未开 PR**；配方 `reviewed:false`、`releaseEligible:false`。

工具 `tools/fitness-r14-qua/`：check.mjs / sheet.py / preview.sh / gen-recipes.py / v5 扩展从 `qua/fitness-b12-hark` 复制（只改目录与端口）；新增 `mk-actions.py`（计划）、`preview-mp4.sh` + `flatten.py` + `edge.py`（配方机位每 3 帧一张、10 fps 实时 mp4，出框检查）、`loopcheck.mjs`（spec 轨道首尾/末帧比对）、`write_text.py`（v3-text）、`write_ai_tags.py`、`meta_check.py`（coverFrame / scenes / definitionComplete，从 fitness-meta-r1 复制）、`mk-docs.py`（本文件）。共用闭式作图 `drill-anim/specs/_fr14q.mjs`。

查重（2026-12-06）：4 个 id 在全库 499 条（v3-text + release-text）与全部远端分支 `catalog/production/v3-text`、`drill-anim/specs` 无冲突；中文名无重名（相近已有：`o-stand-sidebend` 站姿举手侧屈、`t-wall-handstand-hold` 面墙靠墙倒立 / `t-wall-handstand-straddle-lower`、`h-band-bent-over-row` 踩带俯身双臂划船、`h-db-upright-row`）。`h-db-bent-over-row` 的 spec 已随 fitness-meta-r1 A 进了基线（未登记、无文本），`h-db-squat-press` 的 spec / 配方在 `qua/fitness-b7-hark`。

## 动作

| id | 名称 | 时长 | 状态 / 规格 / 配方 / 文案 / 预览 |
|---|---|---|---|
| `h-triangle-stretch` | 站姿三角式拉伸 | 10 s（右侧一轮，300 帧） | **自检过，元数据全套** · [spec](../../../drill-anim/specs/h-triangle-stretch.js) · [recipe](recipes/h-triangle-stretch.json) · [text](../v3-text/h-triangle-stretch.json) · [ai-tags](../../ai-tags/actions/h-triangle-stretch.json) · [sheet](previews/h-triangle-stretch-sheet.png) |
| `h-wall-hspu-negative` | 靠墙倒立屈臂下放 | 10 s（一次，300 帧） | **自检过，元数据全套** · [spec](../../../drill-anim/specs/h-wall-hspu-negative.js) · [recipe](recipes/h-wall-hspu-negative.json) · [text](../v3-text/h-wall-hspu-negative.json) · [ai-tags](../../ai-tags/actions/h-wall-hspu-negative.json) · [sheet](previews/h-wall-hspu-negative-sheet.png) |
| `h-db-bent-over-row` | 双哑铃俯身划船 | 10 s（2 次 × 5 s，300 帧） | **3 轮未过，跳过** · [spec](../../../drill-anim/specs/h-db-bent-over-row.js) · [recipe](recipes-skipped/h-db-bent-over-row.json) · [sheet](previews/h-db-bent-over-row-sheet.png) |

## 自检（`check.mjs` V5 蒙皮网格 stride 6；数值见 `previews/<id>.metrics.json`）

- **h-triangle-stretch**：闭式，不跑求解器。宽站：右踝 x −0.58、左踝 x +0.47（约 1.05 m），右脚尖外转 90°、左脚内扣 12°，膝极点在脚尖方向；骨盆绕世界 Z 侧倾 0.55θ、胸再侧倾 0.45θ，每帧二维牛顿解骨盆 (x, y) 让两腿都保持膝 176°；θ 终值 = 让伸直的右臂（肘 176°）手腕正好落到右小腿上段（膝下 12%、小腿前 8.1 cm）解出的 ≈ 66°。双臂两骨链（胸坐标），右臂从侧平举转到小腿目标，左臂转到世界竖直向上，掌心右手转向小腿、左手朝前。10 s：0.6 静止、0.6–3.0 侧倒、3.0–7.0 保持、7.0–9.4 回正、9.4–10 静止。
  自检（第 3 轮；第 1 轮手离小腿前 7 cm → 手–小腿 −12.3 mm 穿入、手–大腿 4.9 mm；第 2 轮 9.5 cm → 离 25 mm）：求解告警 0、位置误差 0；双脚钉点漂移 0（hub 也 0），脚 0 mm 贴地；**两膝 175.8–176.2°、两肘 175.2–177.0°（伸直相位全程 ≥172°）**；**V5 肘夹比 0.852，hub 0.997**；网格穿插 手–小腿 / 手–大腿 / 前臂–大腿 / 前臂–小腿 全 0 mm，手–小腿面距 5.6 mm（搭在小腿上）；胶囊包络 forearmR|thighR −22.3 mm 是手搭腿时的胶囊重叠，网格无穿插；循环：spec 30 条轨道 t=0 与 t=10 s / 末帧差 0；低清 mp4 100 张配方机位全部不出框（边缘 0 像素）。
- **h-wall-hspu-negative**：基于 `t-wall-handstand-hold`（墙、垫、地面手、腿脚、机位侧不变；该文件未改），求解器 px/py/pz：双臂肘角约束 176.5° → 88°、骨盆居中、肩中心离墙 0.205 m 固定、身体倾角 −6.2° 固定（脚尖始终贴墙滑下）。10 s：0–1.0 顶端、1.0–5.0 慢放 4 s、5.0–5.6 底部、5.6–8.8 回到顶端（**复位示意**：真实做法屈膝下墙、重新上墙，动画未画下墙—上墙全过程，文案 cue3 写明，review.flags 交审核定）、8.8–10 顶端。前臂补偿 hub elbowTwist = 原 −140°·侧号 − 侧号·(0.008·f² + 残差表)，f = 180 − 肘角（第 1 轮实测 V5 肘扭转 +59°→ 第 3 轮起 ≈ 常数）。
  轮次：第 1 轮肩往墙移 35 mm、倾角 −11°：身体 34–158 mm 穿进墙，V5 肘夹 0.779；第 2 轮肩深/倾角不动 + 扭转补偿：墙 0、0.798；第 3 轮残差表 + 顶端肘 176.5°：扭转 ≈ −9.5° 常数，仍 0.801 且顶端 29 帧求解告警（手腕被限位）；第 4 轮调约束权重无变化；第 5 轮去掉 hold 的 +0.026 顶肩位移（不在求解器里，手腕被拉离 3 cm）：0.815、22 帧告警；**第 6 轮去掉 0.006 基础肩位移**：
  自检：求解告警 0、位置误差 0；双手钉点 V5 0 / hub 0 mm，手贴垫 1.2 / 2.1 mm；墙：脚尖 −0.2 mm 贴墙、躯干 28.5 mm、其余 ≥ 30 mm；底部头离垫 5.7 mm、前臂 17 mm；手–头穿插 0；膝 176.4°（全程 ≥172°），顶端肘 176–177°；**V5 肘夹 0.819（肘 ~140° 处），hub 0.953**；循环：spec 7 条轨道首尾/末帧差 0；mp4 100 张配方机位身体不出框（墙板本身出框，非人体）。
- **h-db-bent-over-row**：**3 轮未过，跳过**（V5 肘夹最好 0.809 < 0.813，落 0.80 档，可交审核定）。`drill-anim/specs/h-db-bent-over-row.js`（b8）一字不改——`h-band-bent-over-row` 引用它、其配方钉了它的哈希；重试写在 `h-db-bent-over-row-r2.js`（同 id，导入 b8 的身体/手臂/哑铃/机位，只换 CAL），配方放 `recipes-skipped/`，未写文本、未登记 family。
  第 1 轮：打开 b8 写好的 elbowTwist 补偿 ETW 1（掌心与手腕目标沿用 b8 第 3 轮）：V5 肘扭转 ≤ 1.2°，**V5 肘夹 0.809（右）/ 0.819（左），出现在肘 140° 上拉初段**，顶端 70° 时 0.89；hub 0.94；告警 0、脚钉 0、哑铃握持正常（握把入手 0.1–0.2 mm、片–手 9.5 mm、离身体 ≥ 39.6 mm）——与 h-band-bent-over-row 的 0.809 同值。
  第 2 轮：ETW 1.3（140° 处多滚约 10°）：扭转 −10°，0.807，无改善 → 扭转不是这段的主因。
  第 3 轮：ETW 1 + 上臂滚转凸包 UAT 15°（屈 15–65° 段，想把 140° 处只有 6–8° 的肘窝角抬高）：方向反了，肘窝角 −7°，0.806。分支上 r2 文件回到第 1 轮（0.809）。
  建议：若按 0.80 档收（同 h-band-bent-over-row），直接用第 1 轮出文本/语音；或再试一轮 UAT 反号（抬肘窝角），对照靠墙倒立屈臂在 140° 处肘窝角 13° 时 0.819–0.823。

## 元数据（`tools/fitness-r14-qua/meta.json`；语音产物在沙箱 `/workspace/work/r14q-voice`，不进 Git）

| id | defaultDose | training | coverFrame / 帧数 | scenes | 语音 clips（基础+引导） |
|---|---|---|---|---|---|
| `h-triangle-stretch` | {"mode": "time", "sets": 2, "seconds": 30, "restSeconds": 15} | hold / each-side-separately | 150 / 300（5.0 s） | home, gym, hotel, outdoor | 10+6=16，technical-passed，auditFailed [] |
| `h-wall-hspu-negative` | {"mode": "reps", "sets": 3, "reps": 4, "restSeconds": 90} | rep_updown | 159 / 300（5.3 s） | home, gym | 10+2=12，technical-passed，auditFailed [] |

语音：Edge zh-CN-XiaoxiaoNeural +6% / en-US-JennyNeural +4%，`tools/fitness-meta-r1/voice_fill.py`；人工试听 pending。doseRange 按 r1 规则（次数 [d//2, d+d//2]、秒数 [d//2, 2d]，组数与休息为默认值单点）。family `fitness-r14-qua` 已加进 `tools/ai-tags/validate.py` 的 CANDIDATE_FAMILIES；`catalog/ai-tags/library-index.md` 用 `tools/ai-tags/index.py` 重新生成（基线上已 stale，一并带上其余候选）。

## 未改动 / 不做
pinnedSources、共享模型与默认值、`drill-anim/page/`、candidates / 发布清单均未动；未推 main、未上传、未渲染成片、未切指针。
