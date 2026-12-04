# 健身动作 · 第六批（Hark 分支 `qua/fitness-b6-hark`）

基线 `qua/fitness-b5-hark` `d8dc21df`。V5 健身身体（`coach-v3r3-wristfix.glb` + toon，配方 model `training-human-v3-armfix@0.1.0-r2`），未改 pinnedSources、共享模型和默认值。只出沙箱预览，**未渲染 mp4、未经用户看样**；所有条目 `reviewed:false`、`releaseEligible:false`。

mhgd 2026-12-04 15:49 改单：撤下两个与已发布动作重复的条目，新清单顺序为平板拖拽、壶铃锁臂、侧卧腿画圈、俯卧反向雪天使。

## 动作

| id | 名称 | 时长 | 状态 / 规格 / 配方 / 文案 / 拼图 |
|---|---|---|---|
| `h-prone-reverse-snow-angel` | 俯卧反向雪天使 | 8 s（一次） | 自检过 · [spec](../../../drill-anim/specs/h-prone-reverse-snow-angel.js) · [recipe](recipes/h-prone-reverse-snow-angel.json) · [text](../v3-text/h-prone-reverse-snow-angel.json) · [sheet](previews/h-prone-reverse-snow-angel-sheet.png) |
| `h-db-plank-drag` | 哑铃高平板拖拽 | — | 本轮未做（时间盒到，见「未做」） |
| `h-kb-arm-bar` | 壶铃仰卧锁臂侧翻 | — | 本轮未做（时间盒到） |
| `h-side-lying-leg-circle` | 侧卧直腿画圈 | — | 本轮未做（时间盒到） |

### 撤下（withdrawn-duplicate）

| id | 名称 | 原因 |
|---|---|---|
| `h-glute-bridge-march` | 臀桥交替提膝 | 与已发布 `h-bridge-march` 重复（mhgd 15:49）。e925c1cc 里的 spec / 配方 / 文案 / 拼图已从本分支删除。 |
| `h-quadruped-thread-the-needle` | 四点跪穿针转体 | 与已发布 `h-kneeling-thread-needle` 重复（mhgd 15:49）。未开工，无文件。 |

## 做法

- **俯卧反向雪天使**：闭式，不跑求解器。身体 = `t-prone-y-raise` / `t-prone-t-w` 的俯卧身体（骨盆降 6 mm、脚踝向髋收 3.5 mm，去掉原身体每帧两条「脚踝按真实腿长限制」告警、腹部和脚背贴垫）。抬胸 = 腰部再伸展 7°（骨盆、髋、腿不动，肩抬约 3.6 cm）；头颈与胸刚性相连，所以头随胸抬、眼看垫子。双臂在胸部坐标里沿「离头线角度」从 172°（体侧）扫到 90°（T）再到 45°（Y），伸展长度 0.4845 m（肘约 175°）；每一帧按世界腕高二分求抬臂角，使手在 k=0 时贴垫、抬起时离垫约 4 cm；掌心始终朝垫。时间：0.3–1.0 s 抬起，1.0–3.3 s 外扫到 Y，停 0.5 s，3.8–6.1 s 原路收回，6.1–6.9 s 放下。

## 沙箱自检（`tools/fitness-b6-hark/check.mjs`，V5 蒙皮网格；数值见 `previews/<id>.metrics.json`）

- **h-prone-reverse-snow-angel**（stride 6，41 帧）：求解告警 0；位置误差 0；脚漂移 0。手：放下时离垫 −1.3 / −0.1 mm，抬起扫动全程 39–42 mm（目标 3–5 cm）。躯干 1.3–3 mm、脚 1.7 mm、小腿 6–7 mm 贴垫；**大腿前侧离垫 25 mm**（与已发布俯卧身体同形，骨盆和膝都已贴垫，未再动髋）。头最低点：放下 60 mm、抬起 119 mm。肘 174.5–176.9°；肘部比 V5 0.852 / hub 0.994。上臂–躯干网格接触 Y 位 33–37 mm（上举时腋下/背阔肌区，允许对）；`shinR|thighL` 胶囊 49 mm 是双腿并拢时的胶囊外壳重叠（俯卧身体原样）。

## 未做

- 平板拖拽、壶铃锁臂侧翻、侧卧腿画圈：本轮时间盒内未完成，待下一轮。平板拖拽需要哑铃在两手之间交接、松手时停在地上，现有 props 只能整段跟随一个骨骼或固定在世界坐标，需要先加一个按时间轨道切换的道具位置（会动 `drill-anim/page/props.js` 共享代码，下一轮先确认）。
- 未登记 `drill-anim/data/home-pr-candidates.json`、`catalog/ai-tags/actions/`、语义候选与索引。
- 未渲染 mp4（任务卡 `tools/fitness-b6-hark/RENDER-CARD.md`）。
