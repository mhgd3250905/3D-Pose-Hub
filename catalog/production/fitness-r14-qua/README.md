# 健身动作库 r14 第一批 · qua 线（分支 `qua/fitness-r14`）

基线 `origin/qua/user-fix-r1` `f6e6ace6`（audit-r1 rc v6 冻结）。mhgd 2026-12-06 派单（开哥 02:07 交办），qua 4 条，按顺序一条做全：站姿三角式拉伸、靠墙倒立屈臂下放、双哑铃俯身划船（重试）、哑铃深蹲推举（重试，各 3 轮不过即跳）。

只出沙箱预览（V5 低清拼图 + 低清 mp4；mp4 按 `.gitignore` 不进 Git，在沙箱 `output/fitness-r14-qua/<id>-preview.mp4`，已随回报发到飞书话题），**未渲染成片、未上传 R2、未切指针、未合 main、未开 PR**；配方 `reviewed:false`、`releaseEligible:false`。

工具 `tools/fitness-r14-qua/`：check.mjs / sheet.py / preview.sh / gen-recipes.py / v5 扩展从 `qua/fitness-b12-hark` 复制（只改目录与端口）；新增 `mk-actions.py`（计划）、`preview-mp4.sh` + `flatten.py` + `edge.py`（配方机位每 3 帧一张、10 fps 实时 mp4，出框检查）、`loopcheck.mjs`（spec 轨道首尾/末帧比对）、`write_text.py`（v3-text）、`write_ai_tags.py`、`meta_check.py`（coverFrame / scenes / definitionComplete，从 fitness-meta-r1 复制）、`mk-docs.py`（本文件）。共用闭式作图 `drill-anim/specs/_fr14q.mjs`。

查重（2026-12-06）：4 个 id 在全库 499 条（v3-text + release-text）与全部远端分支 `catalog/production/v3-text`、`drill-anim/specs` 无冲突；中文名无重名（相近已有：`o-stand-sidebend` 站姿举手侧屈、`t-wall-handstand-hold` 面墙靠墙倒立 / `t-wall-handstand-straddle-lower`、`h-band-bent-over-row` 踩带俯身双臂划船、`h-db-upright-row`）。`h-db-bent-over-row` 的 spec 已随 fitness-meta-r1 A 进了基线（未登记、无文本），`h-db-squat-press` 的 spec / 配方在 `qua/fitness-b7-hark`。

## 动作

| id | 名称 | 时长 | 状态 / 规格 / 配方 / 文案 / 预览 |
|---|---|---|---|
| `h-triangle-stretch` | 站姿三角式拉伸 | 10 s（右侧一轮，300 帧） | **自检过，元数据全套** · [spec](../../../drill-anim/specs/h-triangle-stretch.js) · [recipe](recipes/h-triangle-stretch.json) · [text](../v3-text/h-triangle-stretch.json) · [ai-tags](../../ai-tags/actions/h-triangle-stretch.json) · [sheet](previews/h-triangle-stretch-sheet.png) |

## 自检（`check.mjs` V5 蒙皮网格 stride 6；数值见 `previews/<id>.metrics.json`）

- **h-triangle-stretch**：闭式，不跑求解器。宽站：右踝 x −0.58、左踝 x +0.47（约 1.05 m），右脚尖外转 90°、左脚内扣 12°，膝极点在脚尖方向；骨盆绕世界 Z 侧倾 0.55θ、胸再侧倾 0.45θ，每帧二维牛顿解骨盆 (x, y) 让两腿都保持膝 176°；θ 终值 = 让伸直的右臂（肘 176°）手腕正好落到右小腿上段（膝下 12%、小腿前 8.1 cm）解出的 ≈ 66°。双臂两骨链（胸坐标），右臂从侧平举转到小腿目标，左臂转到世界竖直向上，掌心右手转向小腿、左手朝前。10 s：0.6 静止、0.6–3.0 侧倒、3.0–7.0 保持、7.0–9.4 回正、9.4–10 静止。
  自检（第 3 轮；第 1 轮手离小腿前 7 cm → 手–小腿 −12.3 mm 穿入、手–大腿 4.9 mm；第 2 轮 9.5 cm → 离 25 mm）：求解告警 0、位置误差 0；双脚钉点漂移 0（hub 也 0），脚 0 mm 贴地；**两膝 175.8–176.2°、两肘 175.2–177.0°（伸直相位全程 ≥172°）**；**V5 肘夹比 0.852，hub 0.997**；网格穿插 手–小腿 / 手–大腿 / 前臂–大腿 / 前臂–小腿 全 0 mm，手–小腿面距 5.6 mm（搭在小腿上）；胶囊包络 forearmR|thighR −22.3 mm 是手搭腿时的胶囊重叠，网格无穿插；循环：spec 30 条轨道 t=0 与 t=10 s / 末帧差 0；低清 mp4 100 张配方机位全部不出框（边缘 0 像素）。

## 元数据（`tools/fitness-r14-qua/meta.json`；语音产物在沙箱 `/workspace/work/r14q-voice`，不进 Git）

| id | defaultDose | training | coverFrame / 帧数 | scenes | 语音 clips（基础+引导） |
|---|---|---|---|---|---|
| `h-triangle-stretch` | {"mode": "time", "sets": 2, "seconds": 30, "restSeconds": 15} | hold / each-side-separately | 150 / 300（5.0 s） | home, gym, hotel, outdoor | 10+6=16，technical-passed，auditFailed [] |

语音：Edge zh-CN-XiaoxiaoNeural +6% / en-US-JennyNeural +4%，`tools/fitness-meta-r1/voice_fill.py`；人工试听 pending。doseRange 按 r1 规则（次数 [d//2, d+d//2]、秒数 [d//2, 2d]，组数与休息为默认值单点）。family `fitness-r14-qua` 已加进 `tools/ai-tags/validate.py` 的 CANDIDATE_FAMILIES；`catalog/ai-tags/library-index.md` 用 `tools/ai-tags/index.py` 重新生成（基线上已 stale，一并带上其余候选）。

## 未改动 / 不做
pinnedSources、共享模型与默认值、`drill-anim/page/`、candidates / 发布清单均未动；未推 main、未上传、未渲染成片、未切指针。
