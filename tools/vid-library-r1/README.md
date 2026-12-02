# 视频素材库 r1（vid-library-r1）

给 Breaking（bboy）科普短视频预制可复用动作片段。使用方 hark-qua（做视频）。开哥 2026-12-01 10:06 放行「推进 多多益善 交给你负责」。
**只在 Pose-Hub 本地建档，不进线上 pack、不改任何训练动作 / 配方 / 成片。** 合并 main、tag、发 pack、切指针仍先问开哥。

- 分支 `codex/vid-library-r1`，基线 `codex/r2-v40-publish` @ `2168c283`（= 线上 r2-v40 的动作集；origin/main 还停在 r2-v25，旧）。
- 本批（r1）只出 **样片**，给 qua 看格式；过了再批量。

## 规格（每个片段）
| 项 | 值 |
|---|---|
| 文件 | `<clip-id>.mp4`，720×1440，30 fps，H.264 yuv420p（crf 16） |
| 布局 | 上半 720×720 = RGB（直通色，未预乘；透明处黑）；下半 720×720 = alpha 灰度（白 = 不透明） |
| 背景 | 无（透明底）；道具（瑜伽垫 / 瑜伽砖 / 椅子 / 墙）进渲染 |
| 时长 | 4–8 秒，首尾无缝循环 |
| 画风 | V5 日漫平涂 + 粗描边（coach-v3r3-wristfix + toon r6），光头，同一太阳光 + 硬边地面投影 |
| 取景 | 同一 cropGroup 的片段（如一对错 / 对）用同一个方窗：组内所有母帧 alpha 的并集外扩 6%，再缩到 720 —— 错对两版取景、比例逐帧一致 |
| 附带 | `clips/index.json`（每段：id、类别、技巧、部位标签、秒数、帧数、机位、提交号、一句话说明、来源、sha256）；`preview/<id>.light.mp4`（浅色底预览，只给人看） |

机位：`q34` 斜前 3/4（方向 [0.7, 0.2, 0.7]，人物左前方 45° 略俯）；`side` 侧面（训练动作 [1, 0.1, 0]；托马斯为平视机位）；`front` 正面 [0, 0.12, 1]；`top` 俯视（只给托马斯 / 风车轨迹）。

## 命名
`vid-<类别>-<技巧或部位>-<内容>[-wrong|-right]-<机位>[-slow]`，每一段只用 `[a-z0-9]`（段内不加连字符），所以可以按 `-` 拆开解析。
- 类别：`d` 地板技巧分解、`b` 错与对、`h` 练法、`a` 日常、`c` 反应、`f` 串场。
- 错对：同一对的两个 id 只差 `wrong` / `right`（`pair` 字段相同）。
- 慢放：`-slow` 在最后（同一套母帧，播放帧更密）。
- 例：`vid-b-squat-kneein-wrong-q34`、`vid-d-thomas-loop-q34-slow`、`vid-f-idle-stand-q34`。

## 片段定义（`clips.json`）
两层：**render**（一次渲染 = 一套母帧）和 **clip**（从母帧切出来的片段）。一套母帧可以出多个片段（例如托马斯 0.25× 母帧隔帧取 = 正常速度、全取 = 慢放）。
- render `kind: "hub"`：引用已有动作配方 `baseRecipe`（默认原样复用其 spec = 线上动作），只换 `camera`（dir / fit…）；需要新编动作时给 `spec`（新文件 `drill-anim/specs/vid-*.js`）。
  `gen-recipes.py` 据此写 `catalog/production/vid-library-r1/recipes/<render-id>.json`（基础配方逐字段照抄，只换 id / spec / camera，另记 `vid` 来源块；原配方不动）。
  渲染器 = `tools/flare2-moves-r3/v5/render-masters-v5r2.mjs`（Flare 2.0 r3 同一个，未改）。
- render `kind: "move"`：Pose Studio 动画（`tools/v5/runtime/anim/*.json`，如托马斯 flare-arm8legs-v3r3），`cam`（`v0` 或 p/t/fov）、`step`（1 = 0.25×，2 = App 默认 0.5×）、`hair`、`fx`（`shadow` = 关掉火焰拖尾 / 星点 / 撑地圈，只留投影）、`win`（取景窗）。
  渲染器 = `breaking/render-vid-move.mjs` + `breaking/move-vid.{html,js}`（`tools/v5/breaking/move.js` 的拷贝，只加 `?cam=`、`?fxgroup=0`；原文件未改）。
- clip：`render`、`frames [from, to)`、`every`（隔帧）、`repeat`（重复几遍）、`slow`、`category`、`technique`、`parts`、`pair`/`half`、`cropGroup`、`note`。

## 文件
| 文件 | 作用 |
|---|---|
| `clips.json` | render + clip 定义（唯一来源） |
| `gen-recipes.py [--check]` | 生成 hub render 的配方 |
| `breaking/render-vid-move.mjs`、`breaking/move-vid.*` | 托马斯等 breaking 动画母帧 |
| `compose-vid.py` | 母帧 → 片段 mp4、index.json、预览、selfcheck.json、总览图 |
| `produce.mjs` | 渲染机一条命令跑完（预检、续跑、隔离半成品、QA 推孤立分支 `qa/vid-library-r1`） |
| `selfcheck-pose.py` | 沙箱姿态自检（check.mjs 输出 → 接地、穿模、首尾接缝、错对逐关节差） |
| `SELFCHECK-R1.md` | r1 沙箱自检结果 |
| `cards/samples-d8cc403.md` | 渲染机样片卡（RENDER = d8cc403） |

## r1 样片（10 段 / 8 套母帧）
见 `clips.json`；概要：
- B 错与对：徒手深蹲膝内扣 `vid-b-squat-kneein-{wrong,right}-{q34,front}`（对 = 线上 h-squat-lfx1 原样；错 = 新 spec `vid-b-squat-knee-valgus.js` = h-squat-lfx1 + 一条膝极点轨，逐关节只差膝）。正面替代侧面：膝内扣侧面看不出来。
- D 地板技巧：托马斯全旋整圈 `vid-d-thomas-loop-{q34,side}[-slow]`（线上 V5 托马斯动画，光头、关特效只留投影）。
- H 练法：蜥蜴式低弓步 `vid-h-hip-lizard-q34`（= 线上 s-lizard，只换机位）。
- F 串场：站立待机循环 `vid-f-idle-stand-q34`（新 spec `vid-f-idle-stand.js`，4 秒）。
