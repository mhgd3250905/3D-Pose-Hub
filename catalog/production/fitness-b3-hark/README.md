# 健身动作 · 第三批（Hark 分支 `qua/fitness-b3-hark`）

基线 `origin/main` `9f22b132`。V5 健身身体（`coach-v3r3-wristfix.glb` + toon，`training-human-v3-armfix@0.1.0-r2`），未改 pinnedSources、共享模型和默认值。只出沙箱预览，**未渲染 mp4、未经用户看样**；所有条目 `reviewed:false`、`releaseEligible:false`。

## 动作

| id | 名称 | 时长 | 节奏 | 规格 / 配方 / 文案 / 拼图 |
|---|---|---|---|---|
| `h-v-up` | 折刀起 | 8 s（2 下） | 1-0-2 + 躺 0.5 s | [spec](../../../drill-anim/specs/h-v-up.js) · [recipe](recipes/h-v-up.json) · [text](../v3-text/h-v-up.json) · [sheet](previews/h-v-up-sheet.png) |
| `h-world-greatest-stretch` | 弓步转体伸展 | 12 s（右腿在前 1 轮） | 每步约 2 s | [spec](../../../drill-anim/specs/h-world-greatest-stretch.js) · [recipe](recipes/h-world-greatest-stretch.json) · [text](../v3-text/h-world-greatest-stretch.json) · [sheet](previews/h-world-greatest-stretch-sheet.png) |
| `t-bridge-leg-up-rotate` | 臀桥单腿上举左右转 | 27 s（右腿、左腿各一轮） | 转髋 2-1-2 | [spec](../../../drill-anim/specs/t-bridge-leg-up-rotate.js) · [recipe](recipes/t-bridge-leg-up-rotate.json) · [text](../v3-text/t-bridge-leg-up-rotate.json) · [sheet](previews/t-bridge-leg-up-rotate-sheet.png) |
| `h-side-plank-reach-through` | 侧桥穿手转体 | 11 s（2 下，左前臂撑） | 2-1-2 | **未过自检**，见下。[spec](../../../drill-anim/specs/h-side-plank-reach-through.js) · [recipe](recipes/h-side-plank-reach-through.json) · [text](../v3-text/h-side-plank-reach-through.json) · [sheet](previews/h-side-plank-reach-through-sheet.png) |

查重（`git ls-tree -r --name-only origin/main`）结果见 `family.json` `dedupe`：四项都没有同款。`h-world-greatest-stretch` 以 main 的视频素材库版本 `drill-anim/specs/vid-c-worlds-greatest-stretch.js`（vr5-wgs，开哥 12-02 看过）为底，不从头做。

## 做法

- 四个规格都是闭式（不跑页内求解器）。共用的 `drill-anim/specs/_fb3h-body.mjs` 复刻 `drill-anim/page/engine.js` 的 `body()` 计算（骨盆、腰部世界轴旋转），用来在规格里算肩、髋的世界位置。
- `h-world-greatest-stretch`：主规格文件不改，按分段线性时间映射把它每一条逐帧轨道和 V5 头/手指数据重采样：去掉平板进出，只留 弓步 → 肘下沉 → 转体指天 → 手回地 + 臀后移伸直前腿 → 回弓步（单手轮换）。主规格的 P2 与 P2' 完全相同（逐轨道差 0），循环闭合。撑地手掌沿用主规格的 V5 贴地标定（手腕比 hub 地面手低 2 mm）；`models/native-open-r2` 在 main 里不存在（只有 `drill-anim/models/native-open-r1`，那是 hub 手型入口），没有用到。
- `t-bridge-leg-up-rotate`：上背接触点固定在躺下时的垫面位置，骨盆抬 40°、胸 13°；转髋 = 绕身体长轴转 ±20°，腰部反向转回，胸不跟着转（两肩一直贴垫）；撑地脚是世界坐标钉住的平脚（hub 地面脚高度 0.0840 m）。
- `h-v-up`：骨盆绕臀下接触点后滚 30°、腰再屈 34°，直腿（膝 178°）抬到求出的角度（约 69°），使指尖正好落在小腿下端上方。

## 沙箱自检（`tools/fitness-b3-hark/check.mjs`，V5 蒙皮网格；数值见 `previews/<id>.metrics.json`）

肘部比 = `tools/pose-fix-1108/elbow-pinch-metric.js`（原文件不改）在同帧 hub 网格上的 minRatio，参考 ≥0.85。离地 = 各区域最低皮肤点到垫面（< −2 mm 算穿垫）。

- **h-v-up**（stride 6，42 帧）：肘部比 ≥0.988；躯干全程 0.1–2.6 mm（躺姿、顶点都贴垫）、头 3.4 mm、脚跟 1.7 mm、手背 −0.2/0.7 mm、前臂 0.2–0.6 mm（贴垫不穿）；顶点手→小腿表面间隙 7.3/8.4 mm（不穿）；前臂-大腿网格不相交；膝 ≥177.7°；求解告警 0、位置误差 0。
- **h-world-greatest-stretch**（stride 9，43 帧）：五段撑地手腕漂移全部 0 mm；手掌离垫 0.4/0.7 mm；后脚 0、前脚 −0.1 mm；肘部比 ≥0.859（最低在回弓步左手换位那一下，f351）；前臂/上臂与前腿网格不相交；胶囊自碰最差 shinR|upperArmR +1.4 mm（未接触）；告警 0。
- **t-bridge-leg-up-rotate**（stride 18，49 帧）：撑地脚漂移 0、离垫 0 mm；双手漂移 0、离垫 1.2/2.1 mm；上背 0.4 mm、后脑 4.4 mm；撑地腿膝偏脚尖线 −2.0…+1.2 mm；上举腿膝 176°；肘部比 ≥0.946；两大腿网格互入最多 4.4 mm（f126 转髋保持时、大腿根部腹股沟处，上举腿根部与撑地腿根部贴合）；告警 0。
- **h-side-plank-reach-through**（stride 9，39 帧）：**未过**。三轮方案都没收住穿手阶段：
  1. 直臂一条弧穿过去：手在胸前时肘部拧转 ±130–170°，肘部比 0.50；
  2. 直臂往髋侧斜穿：网格测得前臂进躯干 11 cm、上臂 18 cm（从上方肩膀出发的直臂没法从胸下穿过去）；
  3. 现版（胸转 75°，上臂朝胸前、前臂折到胸下）：前臂已在躯干外 4.3 cm，但上臂进躯干 7.1 cm（手臂朝上时肩部连接处基线读数 2.5 cm）；保持时肘部比 0.83、肘部拧转 −128°；下穿和收回途中手各有一帧进垫（−11 mm、−57 mm）。撑地前臂 −3.6 mm（沿用 t-forearm-side-plank 的肘点高度）。直腿脚踝每帧按腿长限制（告警 39 帧，腿是直的，同源动作一样）。

## 未做

- 未登记 `drill-anim/data/home-pr-candidates.json`、`catalog/ai-tags/actions/`、语义候选与索引（共享文件，合并时统一登记）。
- 未渲染 mp4（交渲染机，任务卡见 `tools/fitness-b3-hark/RENDER-CARD.md`；侧桥穿手不在卡里）。
