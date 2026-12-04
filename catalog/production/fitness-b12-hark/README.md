# 健身动作 · 第十二批（Hark 分支 `qua/fitness-b12-hark`）

基线 `origin/main` `9f22b132`。V5 健身身体（配方 model `training-human-v3-armfix@0.1.0-r2`，外观 `coach-v3r3-wristfix`）。未改 pinnedSources、共享模型和默认值、`drill-anim/page/props.js`、index / ai-tags / candidates；未推 main、未上传、未渲染、未切指针、未发飞书。所有条目 `reviewed:false`、`releaseEligible:false`。

mhgd 2026-12-04 清单 4 个，限时 60 分钟：**1 个自检过**（反向桌面抬髋，修改 1 次后过；接缝修正后 255 帧）；另外 3 个各做 2 轮未过，按「两轮不过就跳过」处理，原因见下。

查重（2026-12-04）：拉取全部远端分支后，4 个 id 与 4 个中文名在 origin/main 和全部远端分支的 catalog / drill-anim 下 `git grep` 均无命中。

工具照 b11：`tools/fitness-b12-hark/`（check / sheet / gen-recipes / preview / v5 扩展）从 `qua/fitness-b11-hark` 复制，只改目录名和端口；`mk-actions.py`（写 actions.json）、`mk-text.py`（文案草稿，含禁词检查）。共用闭式函数 `drill-anim/specs/_fb12h.mjs`（站姿骨盆求解、世界向量转胸坐标、两骨手臂）；`_fb3h-body.mjs`、`_fb11h-raise.mjs` 从 b11 分支原样带入。

| id | 名称 | 时长 | 结果 / 规格 / 配方 / 文案 / 拼图 |
|---|---|---|---|
| `h-reverse-tabletop-hip-lift` | 反向桌面抬髋 | 8.5 s（2 次各 4.25 s，255 帧；循环点前后 1.05 s 静止） | **自检过** · [spec](../../../drill-anim/specs/h-reverse-tabletop-hip-lift.js) · [recipe](recipes/h-reverse-tabletop-hip-lift.json) · [text](../v3-text/h-reverse-tabletop-hip-lift.json) · [sheet](previews/h-reverse-tabletop-hip-lift-sheet.png) |
| `h-db-sumo-deadlift` | 哑铃相扑硬拉 | 8 s | **跳过（2 轮未过）** · [spec](../../../drill-anim/specs/h-db-sumo-deadlift.js) · [sheet](previews/h-db-sumo-deadlift-sheet.png) |
| `h-db-lateral-lunge` | 高脚杯持铃侧弓步 | 8 s | **跳过（2 轮未过）** · [spec](../../../drill-anim/specs/h-db-lateral-lunge.js) · [sheet](previews/h-db-lateral-lunge-sheet.png) |
| `h-db-single-arm-floor-press` | 单臂哑铃地板卧推 | 8 s | **跳过（2 轮未过）** · [spec](../../../drill-anim/specs/h-db-single-arm-floor-press.js) · [sheet](previews/h-db-single-arm-floor-press-sheet.png) |

## 做法与自检（`tools/fitness-b12-hark/check.mjs`，V5 蒙皮网格，stride 6；数值见 `previews/<id>.metrics.json`）

- **反向桌面抬髋（2 轮，第 1 次修改后过）**：闭式，无求解器。顶点按构造：躯干水平（髋 up = −Z、胸朝上）、手臂伸直（肘 176°）竖直在肩下、手腕贴垫、小腿竖直、脚平放；双手、双踝由此定为固定世界点（手指朝脚、掌心朝下）。抬起量 d：骨盆沿坐姿点 → 顶点直线移动，躯干后仰角按「肩到手腕 = 直臂长」二分求解（坐姿约 28°，顶点 90°）。第 1 轮掌心离垫 25 mm、坐姿臀部离垫 28 mm；第 2 轮手腕高 0.052 → 0.028 m、坐姿骨盆 0.140 → 0.113 m。自检 41 帧：告警 0、页面错误 0、位置误差 0；双手钉点 0.1 mm（hub 掌心 0.1）、双脚钉点 0（hub 0）；掌心离垫 0.9–1.3 mm、坐姿臀部 1.4 mm；肘 175–177°；**V5 肘部比 0.852**（hub 0.997）；膝 64° → 93°；顶点肩、髋、膝约成一线（髋 0.52 m、膝 0.50 m）。头颈随躯干（无单独头部轨道）。末帧 = 首帧。接缝修正（渲染机 240 帧版解码接缝 f239→f0 = 0.2512 > 0.25，虽 f239 = f0）：改 8.5 s / 255 帧（2 次各 4.25 s，坐姿静止 0.4 → 0.525 s，动作段时长不变），循环点前后 f240–f254、f0–f15 共 31 帧同一姿态；自检复跑（44 帧）数值不变：V5 0.852、hub 0.997、手钉点 0.1 mm、脚 0、掌心 0.9–1.3 mm、坐姿 1.4 mm、告警 0、末帧 = 首帧。
- **哑铃相扑硬拉（跳过）**：闭式。宽站（踝 ±0.30 m、脚尖外开 22°、膝杆朝外对脚尖），骨盆后移 0.10 m、屈髋 2° → 40°，按膝 173° → 112° 解骨盆高度；胸锁骨盆（背平）。双臂世界竖直下垂（向中线收 16°，顶端前倾 20° 让哑铃离开髋部），肘 5°，掌心相对夹住竖直哑铃上端（哑铃为跟随双手的 follow 道具）。第 1 轮肘窝朝正前，V5 0.837；第 2 轮肘窝向中线转 25°，V5 0.847（门槛 0.85，差 0.003）。其它项都过：双脚钉点 0、告警 0、位置误差 0、肘 174°、哑铃到小腿中段、末帧 = 首帧。下一轮可试：肘窝转 35–40°、肘 3°，或改单手握柄。
- **高脚杯持铃侧弓步（跳过）**：闭式。踝 ±0.10 m 站立，侧跨 0.62 m（抬脚 5 cm 弧线），直腿固定 175°，按弓步膝 175° → 105° 解骨盆左右位置，髋后移 0.09 m、屈髋 3° → 30°、胸回正 10°；双手掌心向上托住竖直哑铃上端。第 1 轮（腕在胸前 0.215 m、肘朝外 94°）V5 0.756，两前臂互碰 22 mm；第 2 轮（腕前移到 0.34 m、肘朝下 127°）V5 0.681：掌心朝上让前臂旋外，V5 肘部扭转 73°，挤压更重。钉点（第 2 轮按落地窗口拆成 5 段）全 0、告警 0。下一轮可试：改掌心相对竖握哑铃柄（中立握），不再托底。
- **单臂哑铃地板卧推（跳过）**：身体、垫、脚、45° 手臂平面照 `h-db-floor-press`；右手持铃，左臂伸直平放垫上（钉点 0）；握法照 b11（原生手 + v5.grip + dbProp）。第 1 轮 V5 0.800（推类门槛 0.813），上臂离垫 29 mm；第 2 轮上臂贴垫（−0.8 mm），掌心半转向脚，V5 0.801。低点出在肘 74–125°（顶点 0.848、自由臂 0.853）。另：本循环只做右侧（换手传铃未做）。下一轮可试：沿用 h-db-floor-press-lfx2 的 gripPose 握法与腕偏修正。

## 未改动 / 不做
pinnedSources、共享模型与默认值、`drill-anim/page/props.js`、drill-anim/page 其它文件、index / ai-tags / candidates 均未动；未推 main、未上传、未渲染、未切指针、未发飞书。
