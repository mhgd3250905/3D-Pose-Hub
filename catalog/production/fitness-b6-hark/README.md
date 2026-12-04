# 健身动作 · 第六批（Hark 分支 `qua/fitness-b6-hark`）

基线 `qua/fitness-b5-hark` `d8dc21df`。V5 健身身体（`coach-v3r3-wristfix.glb` + toon，配方 model `training-human-v3-armfix@0.1.0-r2`），未改 pinnedSources、共享模型和默认值。只出沙箱预览，**未渲染 mp4、未经用户看样**；所有条目 `reviewed:false`、`releaseEligible:false`。

## 动作

| id | 名称 | 时长 | 状态 / 规格 / 配方 / 文案 / 拼图 |
|---|---|---|---|
| `h-glute-bridge-march` | 臀桥交替提膝 | 8 s（右左右左，各 1 s 提 1 s 放） | 自检过 · [spec](../../../drill-anim/specs/h-glute-bridge-march.js) · [recipe](recipes/h-glute-bridge-march.json) · [text](../v3-text/h-glute-bridge-march.json) · [sheet](previews/h-glute-bridge-march-sheet.png) |
| `h-quadruped-thread-the-needle` | 四点跪穿针转体 | — | 本轮未做（时间盒到） |
| `h-db-plank-drag` | 哑铃高平板拖拽 | — | 本轮未做（时间盒到） |
| `h-kb-arm-bar` | 壶铃仰卧锁臂侧翻 | — | 本轮未做（时间盒到） |

备用 `h-side-lying-leg-circle` 未启用（四个都没有因两轮不过而跳过）。查重见 `family.json` `dedupe`：`h-bridge-march`（main）只把脚抬离垫约 9 cm，本动作提膝到 90/90，按 mhgd「相似动作保留」单独做。

## 做法

- **臀桥交替提膝**：闭式，不跑求解器。躯干 = `h-bridge-march` 的桥顶姿态（骨盆、髋、腰全程不变，所以髋高不掉、骨盆不倾斜）；双臂 = `h-bridge-march-r3`（用户 2026-11-09 认可：平放体侧约外开 20°、掌心向下、肘约 171°、大臂内旋 30°）。每条腿是从髋关节出发的矢状面两节链：支撑脚踝固定在平脚点（踝高 0.0855 m），提膝时大腿从支撑角转到 92°（几乎竖直），小腿转到水平（指向脚那头），膝角 ≈88°；脚背随之勾到 −72°（脚尖朝上偏前）。头与胸刚性相连（颈部中立）。

## 沙箱自检（`tools/fitness-b6-hark/check.mjs`，V5 蒙皮网格；数值见 `previews/<id>.metrics.json`）

`check.mjs` = b5 版，只改一处：Vite 7 下每个预构建依赖有自己的 `?v=`，GLTFLoader 的 hash 改为从引用它的模块里取（原来沿用 three 的 hash，新工作树首次启动会 504）。

- **h-glute-bridge-march**（stride 6，40 帧）：双手、支撑脚漂移 0；脚离垫 1.5 mm、手 1.2/2.1 mm、前臂 10 mm；提膝顶点膝 88.1°；肘 170.8°（沿用 r3 平放手臂，非「伸直」阶段）；肘部比 hub 0.954 / V5 0.816；求解告警 0。`shin:thigh` 35 mm 是屈膝时小腿肚压大腿后侧（允许对）。

## 未做

- 穿针转体、平板拖拽、壶铃锁臂侧翻：本轮 60 分钟时间盒内未完成，待下一轮。
- 未登记 `drill-anim/data/home-pr-candidates.json`、`catalog/ai-tags/actions/`、语义候选与索引。
- 未渲染 mp4（任务卡 `tools/fitness-b6-hark/RENDER-CARD.md`）。
