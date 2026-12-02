# 视频素材库 r6（vid-library-r6）——世界最伟大拉伸 P4 错误示范「骨盆跟着翻」+ 同段正确版（EP.04）

hark-qua EP.04 科普错误示范需求（开哥定稿）。基于已验收的 v11 世界最伟大拉伸（`vid-c-worlds-greatest-stretch`，右腿在前，q34 + side，开哥 2026-12-02 07:26 验片通过）。
**只在 Pose-Hub 本地建档，不进线上 pack、不改任何训练动作 / 共用代码 / v11 spec 与配方。** 分支 `codex/vid-library-r6-wgs-p4`，从 main `21272aa` 开出。合并 main、tag、发 pack、切指针仍先问开哥。

## 片段（`clips.json`）
| 片段 | 母帧渲染 | 配方 | 内容 |
|---|---|---|---|
| `vid-c-wgs-p4-right-q34` / `-side` | `vr5-wgs-q34` / `-side`（v11 原配方原样重渲） | `catalog/production/vid-library-r5/recipes/vr5-wgs-*.json`（未改） | 正确版：v11 母帧原样裁切 |
| `vid-c-wgs-p4-wrong-pelvis-q34` / `-side` | `vr6-wgs-p4-wrong-q34` / `-side` | `catalog/production/vid-library-r6/recipes/`（= v11 配方只换 spec / id，同机位同人物同垫子） | 错误版：P4 骨盆跟着胸口翻 |

- 规格同 r2–r5：720×1440 30fps，上半 RGB（直通色）下半 Alpha，透明底，V5 光头平涂，带瑜伽垫，每段带 `<clip>.keypoints.json`。
- **帧序列（两版相同，逐帧对齐）**：`seq = [[81,112,1],[142,235,1],[188,141,-1],[111,81,-1]]`，即母帧 81→111（P2 深弓步 → P3 沉肘，跳过 P3 的 1 秒停顿 112–141，那 30 帧与 111 姿态相同）→ 142→234（转体到 P4，P4 定格 189–234 = 46 帧 ≈ 1.5 秒）→ 原路倒放 188→142、111→82 回到 P2。共 201 帧 = 6.7 秒，首尾相接可循环（最后一帧母帧 82，下一帧回到 81）。
- 同一机位的两版在同一 `cropGroup`（取景窗 = 两个渲染全部母帧的 alpha 并集），分屏时人物大小、位置一致；P2 / P3 帧两版姿态逐值相同、画面只差几个描边像素（见 SELFCHECK-R6.md）。

## 错误版动作（spec `drill-anim/specs/vid-c-wgs-p4-wrong-pelvis.js`）
v11 spec 的拷贝（v11 文件一个字节没动），只在 5.2–8.4 s（P3→P4 转体后段、P4 定格、P4 收臂；母帧 157–251）改动，其余帧与 v11 逐值相同（同时间轴、同机位、同 keyFrames）：错误从 5.2 s 起在 1.1 s 内缓入，P4 定格全程保持，7.8–8.4 s 随收臂缓出（片段只用到 234 帧之前）：
- 骨盆跟着胸口一起向右翻 `WRONG.RHO` = 85°（绕骨盆长轴、以左髋关节为支点，右髋抬起），胸椎相对骨盆只转 `TWW` = 8°（v11：胸椎转 88°、骨盆 0°），所以胸与骨盆同向；躯干俯仰按 v11 原解法重解，左臂仍伸直撑在原掌位；
- 右臂仍伸直指天；头 `HEAD4` = [-30, 0, -52]（随右手往上看）；
- 后脚（左脚）随骨盆翻到外缘着地（绕后腿轴转 `LFROLL` = 85°，脚踝向髋滑 `LFDX` = 4.5 cm），髋下沉 `HDROP` ≈ 6.8 cm——整个人接近侧卧在左手和左脚外缘上；前脚（右脚）原位全掌贴地不动（前膝因右髋抬高从 86° 打开到约 124°）；
- `HDROP` 是解出来的：让举高的右手正好与 v11 的最高点同高（差 < 0.01 mm），`LFDX` 让翻倒的后脚尖不超出 v11 取景框，所以 `fitTimeline` 算出的机位与 v11 相同（相机位置差约 5 µm），P2 帧两版基本逐像素一致（见 SELFCHECK-R6.md）。

## 文件
| 文件 | 作用 |
|---|---|
| `clips.json` | r6 render + clip 定义（v11 两个 render 标 `reuse`，用原配方） |
| `gen-recipes.py [--check]` | 由 v11 配方生成 `catalog/production/vid-library-r6/recipes/vr6-wgs-p4-wrong-*.json`（只换 id / nameZh / spec / vid 块，其余字节同 v11） |
| `compose-vid.py` | r2 合成脚本的拷贝，只加 `seq` 片段（多段帧区间、可倒放）与循环接缝检查（r2 文件未改） |
| `produce.mjs` | 渲染机整段（4 套母帧 + 关键点 + 合成 + 交付 `qa/vid-library-r1` 的 `deliver/r6-wgs-p4/`，只加不删） |
| `selfcheck-r6.py` | 由 `tools/vid-library-r5/check-wgs.mjs` 输出算本批自检数字 |
| `SELFCHECK-R6.md` / `selfcheck-r6.json` | 沙箱自检结果 |
| `cards/wgs-p4-<RENDER>.md` | 渲染机任务卡（未派） |

## 当前
RENDER = `4a3dc87`（`4a3dc87c454eca26fd6460dbadcac271dc3bb515`），卡片 `cards/wgs-p4-4a3dc87.md`（未派）。再改动作：改 spec（沙箱里由 mkspec 生成的同一份），重跑 `gen-recipes.py`，提交后重固定 `RENDER`、重生成卡片。
