# 健身动作 · 第四批（Hark 分支 `qua/fitness-b4-hark`）

基线 `origin/main` `9f22b132`。V5 健身身体（`coach-v3r3-wristfix.glb` + toon，配方 model `training-human-v3-armfix@0.1.0-r2`），未改 pinnedSources、共享模型和默认值。只出沙箱预览，**未渲染 mp4、未经用户看样**；所有条目 `reviewed:false`、`releaseEligible:false`。

## 动作

| id | 名称 | 时长 | 节奏 | 规格 / 配方 / 文案 / 拼图 |
|---|---|---|---|---|
| `h-db-waiter-march` | 单手过头托哑铃原地踏步 | 8 s（左右各抬 1 次） | 2-0-2 | [spec](../../../drill-anim/specs/h-db-waiter-march.js) · [recipe](recipes/h-db-waiter-march.json) · [text](../v3-text/h-db-waiter-march.json) · [sheet](previews/h-db-waiter-march-sheet.png) |
| `h-side-plank-reach-through-straight` | 侧桥穿手转体（直臂） | 11 s（2 下，左手撑） | 2-1-2 | **未过自检**，见下。[spec](../../../drill-anim/specs/h-side-plank-reach-through-straight.js) · [recipe](recipes/h-side-plank-reach-through-straight.json) · [text](../v3-text/h-side-plank-reach-through-straight.json) · [sheet](previews/h-side-plank-reach-through-straight-sheet.png) |

查重（origin/main 与全部远端分支）见 `family.json` `dedupe`：两项都没有同 id 或同款。侧桥穿手只有 `qua/fitness-b3-hark` 上未过的前臂版 `h-side-plank-reach-through`；`h-kneeling-thread-needle` 是四点跪姿穿针，不是同一个动作。

## 做法

- 两个规格都是闭式，所有帧直接计算（不跑页内求解器）。`drill-anim/specs/_fb3h-body.mjs` 与 `qua/fitness-b3-hark` 上同一文件逐字节相同。
- `h-db-waiter-march`：右手直臂过头（肘 172°），手腕正对肩膀上方；中立握（掌心朝头、拇指朝后），握把前后向、全程水平不动。哑铃按 main 单手握铃做法（`deltoids-B-lfx2` / `h-suitcase-march-lfx1`）：recipe 双手 `native`，`v5.grip` 右手（手指包住 32 mm 握把通道，无 V5 哑铃），spec 哑铃（`props.js` dumbbell，长 0.30 m、片半径 40 mm）挂在 rightHand、对准握槽。抬腿：大腿抬到水平、小腿垂直；骨盆往支撑脚平移 3 cm，不倾斜；胸不转不侧倾。左手自然垂在体侧。
- `h-side-plank-reach-through-straight`：撑地手掌平放在垫上（手指朝头），左肩正对手腕上方，臂长取肘 168°（177° 会被引擎按臂长限制）。穿手 = 胸绕「腰→左肩」轴转 115°（骨盆分 25%，约 29°），双脚按初始侧桥位置钉在世界坐标（骨盆转动由髋内旋吸收，下侧脚不滚进垫子）。上侧手直臂；从「指天、掌心朝前」到穿过位（世界方向 −0.33, −0.87, −0.37）是胸坐标里的一次整体旋转，手臂与手一起转，所以肘部不拧；手指尖离垫用平滑下限保持。

## 沙箱自检（`tools/fitness-b4-hark/check.mjs`，V5 蒙皮网格；数值见 `previews/<id>.metrics.json`）

肘部比 = `tools/pose-fix-1108/elbow-pinch-metric.js`（原文件不改）在同帧 hub 网格上的 minRatio，参考 ≥0.85。离地 = 各区域最低皮肤点到垫面/地面（< −2 mm 算穿垫）。`pen` = 本批新增的法向穿入量（A 区每个顶点找 B 区最近顶点，按其蒙皮法向判定在表面内侧多深）。

- **h-db-waiter-march**（stride 6，40 帧）：肘部比 ≥0.985；持铃肘 172.7°、肘拧转 14°；手腕相对肩膀水平偏差 0.0 mm；抬起腿膝盖比髋高 +1 mm（大腿水平），膝 95°；支撑脚漂移 0 mm、离地 −0.3 mm；膝盖与脚尖同向（膝心偏脚踝线 ≤10 mm）；哑铃：握把穿入拳头 0.2 mm、握把 3 mm 内手部顶点 649 个、哑铃片离手 ≥9.5 mm、离身体其他部位 ≥94 mm、握把轴与握槽夹角 0°、整轮晃动 0°、偏离水平 0°；左前臂/左手与左大腿不相交；求解告警 0。
- **h-side-plank-reach-through-straight**（stride 9，39 帧）：**未过**——穿手保持时右上臂中段压进胸口下方。
  - 过的项：撑地手漂移 3.4 mm、下侧脚漂移 0.4 mm、下侧脚离垫 −0.5 mm；双肘 ≥168°/171°、右肘拧转 ≤4.3°（上一版 −128°）；肘部比 ≥0.994；前臂/手与躯干、与撑地臂的法向穿入都为 0（前臂离躯干 ≥67 mm）；保持时手到撑地平面后约 4 cm（手腕 z −0.04 m）。
  - 没过的项：右上臂（距肩 30% 以外）穿入躯干最深 37.5 mm，269 个顶点超过 5 mm（f63–f99，保持段）；最近点落在胸口（torso 骨）下表面。下扫途中手指尖一帧 −3.7 mm（f54）；保持时撑地手掌抬起 7.4 mm（引擎在转胸帧把左手腕限制在臂长内，告警 21 帧，含直腿脚踝按腿长限制）。
  - 两轮改法：(1) 穿手方向改为世界坐标给定、指尖平滑离垫、双脚钉世界坐标：上臂穿入 55 mm；(2) 转胸 95°→115°、骨盆分担 20%→25%、穿手方向少横跨多往下：37.5 mm。问题在直臂太长：手已经离垫只有 1 cm，上臂中段又贴着胸下表面，再往下手进垫、往上臂进胸。按规矩两轮未收就停在这里。

## 未做

- 未登记 `drill-anim/data/home-pr-candidates.json`、`catalog/ai-tags/actions/`、语义候选与索引（共享文件，合并时统一登记）。
- 未渲染 mp4（交渲染机，任务卡见 `tools/fitness-b4-hark/RENDER-CARD.md`；侧桥穿手直臂版不在卡里）。
