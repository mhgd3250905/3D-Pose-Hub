# 健身动作 · 第四批（Hark 分支 `qua/fitness-b4-hark`）

基线 `origin/main` `9f22b132`。V5 健身身体（`coach-v3r3-wristfix.glb` + toon，配方 model `training-human-v3-armfix@0.1.0-r2`），未改 pinnedSources、共享模型和默认值。只出沙箱预览，**未渲染 mp4、未经用户看样**；所有条目 `reviewed:false`、`releaseEligible:false`。

## 动作

| id | 名称 | 时长 | 节奏 | 规格 / 配方 / 文案 / 拼图 |
|---|---|---|---|---|
| `h-db-waiter-march` | 单手过头托哑铃原地踏步 | 8 s（左右各抬 1 次） | 2-0-2 | [spec](../../../drill-anim/specs/h-db-waiter-march.js) · [recipe](recipes/h-db-waiter-march.json) · [text](../v3-text/h-db-waiter-march.json) · [sheet](previews/h-db-waiter-march-sheet.png) |
| `h-side-plank-reach-through-straight` | 侧桥穿手转体（直臂） | 11 s（2 下，左手撑） | 2-1-2 | r3 过自检（穿手臂屈肘约 40°）。[spec](../../../drill-anim/specs/h-side-plank-reach-through-straight.js) · [recipe](recipes/h-side-plank-reach-through-straight.json) · [text](../v3-text/h-side-plank-reach-through-straight.json) · [sheet](previews/h-side-plank-reach-through-straight-sheet.png) |

查重（origin/main 与全部远端分支）见 `family.json` `dedupe`：两项都没有同 id 或同款。侧桥穿手只有 `qua/fitness-b3-hark` 上未过的前臂版 `h-side-plank-reach-through`；`h-kneeling-thread-needle` 是四点跪姿穿针，不是同一个动作。

## 做法

- 两个规格都是闭式，所有帧直接计算（不跑页内求解器）。`drill-anim/specs/_fb3h-body.mjs` 与 `qua/fitness-b3-hark` 上同一文件逐字节相同。
- `h-db-waiter-march`：右手直臂过头（肘 172°），手腕正对肩膀上方；中立握（掌心朝头、拇指朝后），握把前后向、全程水平不动。哑铃按 main 单手握铃做法（`deltoids-B-lfx2` / `h-suitcase-march-lfx1`）：recipe 双手 `native`，`v5.grip` 右手（手指包住 32 mm 握把通道，无 V5 哑铃），spec 哑铃（`props.js` dumbbell，长 0.30 m、片半径 40 mm）挂在 rightHand、对准握槽。抬腿：大腿抬到水平、小腿垂直；骨盆往支撑脚平移 3 cm，不倾斜；胸不转不侧倾。左手自然垂在体侧。
- `h-side-plank-reach-through-straight`（r3）：撑地手掌平放在垫上（手指朝头），左肩正对手腕上方，臂长取肘 168°。穿手 = 胸绕「腰→左肩」轴转 125°（骨盆分 12%，约 15°）；骨盆按三个方向补位，让撑地肩全程正对手腕上方（r2 只补了两个方向，肩跑到手腕后 9 cm，引擎把手腕拉离垫面）。双脚钉在初始侧桥位置；骨盆转动会让上侧直腿超出腿长时，上侧脚沿髋线滑开 ≤3 mm，引擎不再按腿长限制。上侧手：从「指天、掌心朝前」开始，手臂坐标系（上臂、屈侧、铰链轴）沿二次 slerp 经过一个「贴身体侧面往下」的中间姿态转到穿过位（上臂朝垫、略朝脚，不横跨胸前；前臂向撑地侧、略朝脚），同时肘从 172° 弯到 140°；前臂和手随屈侧一起转，肘部不拧；指尖离垫用平滑下限（≥3 cm）保持。名称里的「直臂」指撑地臂，id 保留（`h-side-plank-reach-through` 是 `qua/fitness-b3-hark` 上的前臂版）。

## 沙箱自检（`tools/fitness-b4-hark/check.mjs`，V5 蒙皮网格；数值见 `previews/<id>.metrics.json`）

肘部比 = `tools/pose-fix-1108/elbow-pinch-metric.js`（原文件不改）在同帧 hub 网格上的 minRatio，参考 ≥0.85。离地 = 各区域最低皮肤点到垫面/地面（< −2 mm 算穿垫）。`pen` = 本批新增的法向穿入量（A 区每个顶点找 B 区最近顶点，按其蒙皮法向判定在表面内侧多深）。

- **h-db-waiter-march**（stride 6，40 帧）：肘部比 ≥0.985；持铃肘 172.7°、肘拧转 14°；手腕相对肩膀水平偏差 0.0 mm；抬起腿膝盖比髋高 +1 mm（大腿水平），膝 95°；支撑脚漂移 0 mm、离地 −0.3 mm；膝盖与脚尖同向（膝心偏脚踝线 ≤10 mm）；哑铃：握把穿入拳头 0.2 mm、握把 3 mm 内手部顶点 649 个、哑铃片离手 ≥9.5 mm、离身体其他部位 ≥94 mm、握把轴与握槽夹角 0°、整轮晃动 0°、偏离水平 0°；左前臂/左手与左大腿不相交；求解告警 0。
- **h-side-plank-reach-through-straight** r3（stride 9，39 帧）：**过**。
  - 撑地手漂移 0 mm、离垫 1.9 mm（r2 保持时 7.4 mm）；下侧脚漂移 0 mm、离垫 −0.5 mm；求解告警 0（r2 21 帧）、位置误差 0、页面错误 0。
  - 双肘：撑地 168–169°；穿手臂 172°（指天）→ 140.4°（保持）。肘拧转：指天 L/R 2°/4°，下扫 −4°/0°，保持 −17°/16°，收回 −5°/0°。肘部比 ≥0.942（参考 ≥0.85）。
  - 上臂/前臂/手穿躯干：保持段 f63–f99 全为 0（r2 最深 37.5 mm、269 个顶点 >5 mm）；前臂离躯干 ≥147 mm，手离躯干 ≥264 mm，手离撑地上臂 ≥464 mm。下扫/收回途中上臂根部与肩胛区（rightScapula）最深 8.3 mm、超过 5 mm 的只有 1 个顶点（f27/36/135/198/297），是肩关节连接处的皮肤褶，r2 同位置读数 9.9/11.7 mm；胸口（torso 骨）不进。
  - 指尖进垫：右手最低点离垫 ≥56 mm（r2 f54 −3.7 mm）；保持时手腕在撑地平面前约 3 cm、指尖越过撑地平面约 11 cm。
  - 本轮试过：上臂不横跨胸前后保持段穿入降到 0–4 mm，但直线 slerp 下扫时上臂在肩高横扫，肩前连接处 14.5 mm；加「贴体侧往下」中间姿态后降到 ≤8.3 mm。

## 未做

- 未登记 `drill-anim/data/home-pr-candidates.json`、`catalog/ai-tags/actions/`、语义候选与索引（共享文件，合并时统一登记）。
- 未渲染 mp4（交渲染机，任务卡见 `tools/fitness-b4-hark/RENDER-CARD.md`，两项都在卡里）。
