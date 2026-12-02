# 视频素材库 r2（vid-library-r2）

第二批：久坐 / 办公室拉伸 + 徒手拉伸（开哥 2026-12-01 11:12 扩范围，hark-sk 定计划）。完整缺口清单与优先级见 `PLAN.md`。
**只在 Pose-Hub 本地建档，不进线上 pack、不改任何训练动作 / 配方 / 成片。** 合并 main、tag、发 pack、切指针仍先问开哥。

- 分支 `codex/vid-library-r2`，从 `codex/vid-library-r1` @ `7430e03f` 开出（基准仍是 `codex/r2-v40-publish` `2168c283` = 线上 r2-v40 动作集）。
- 规格、命名、两层 clips.json、合成与 r1 相同（`tools/vid-library-r1/README.md`）。r1 文件一个字节都没改；r2 的工具是 r1 的拷贝 + 下面几处增改。
- r2 的 hub 片段一律取母帧 [1, N]（N = loopFrames，即 frames = [1, N+1)）：母帧 0 是冷启动求解，与同一时刻热启动求解的 N 号母帧有几个像素差，从 1 起循环更顺。
- 本批 10 段 / 10 套母帧；原计划的 `vid-h-desk-fig4-q34r` 因线上 `o-seated-fig4` 自带穿模撤出，见 `PLAN.md`。

## 相对 r1 的框架改动（都在 r2 目录内）
| 改动 | 说明 |
|---|---|
| 关键点（qua 11:31） | 每段附 `<clip-id>.keypoints.json`：左右髋、膝、踝、肩、腕逐帧 2D 像素坐标，坐标系 = 720×1440 成片**上半 RGB**（x 向右、y 向下，原点左上角），另附相机深度；index.json 每段加 `"keypoints"` 字段。关键点 = V5 骨骼原点（大腿 = 髋、小腿 = 膝、脚 = 踝、上臂 = 肩、手 = 腕）经**同一渲染相机**投影，再经与像素相同的裁切窗缩放。被遮挡的关节也给。 |
| `keypoints-v5r2.mjs` | `tools/flare2-moves-r3/v5/render-masters-v5r2.mjs` 的拷贝（原文件未改），同一配方场景、同一求解顺序、同一 V5 安装和相机，把逐帧出图换成投影，不出图。 |
| `keypoints-move.mjs` + `breaking/move-vid-kp.*` | r1 托马斯动画的关键点：r1 页面拷贝只多一个 `__T.kp()`。 |
| `compose-vid.py` | 加 `--lib`（选 r1/r2 片段表）、`--masters-root`（只读母帧目录）、`--kp-root`、`--need-kp`、`--keypoints-only`（给 r1：只出关键点 + 带 keypoints 字段的 index.json）；总览图上画关键点（红 = 左、蓝 = 右，只在总览，不进片段）。 |
| `produce.mjs` | 渲染后跑关键点；r1：从 r1 输出目录**只读**母帧，为 r1 的 10 段补关键点（预检 r1 配方 / 动画与 r1 渲染提交 `d8cc403` 一致，母帧配方 sha 与关键点一致）；最后**交付**：r2 片段（mp4 + keypoints + index.json）→ `qa/vid-library-r1` 的 `deliver/r2/clips/`，r2 总览 / 自检 → `deliver/r2/qa/`，r1 关键点 + index → `deliver/r1/clips/`；只加不删，已存在且内容不同就停。 |
| `selfcheck-pose.py` | 错对按 clips.json 的 pair 自动配；判断「只差设定点」= 错−对的关节偏移随时间不变（<1 mm）；坐姿渲染加坐面接触。 |
| 机位代号 | 新增 `q34r`（右前 3/4）、`bq34`（后斜 3/4）。 |

## 文件
| 文件 | 作用 |
|---|---|
| `clips.json` | r2 的 render + clip 定义 |
| `PLAN.md` | 素材库完整缺口清单、优先级、可复用动作盘点 |
| `gen-recipes.py [--check]` | 写 `catalog/production/vid-library-r2/recipes/` |
| `compose-vid.py`、`produce.mjs`、`keypoints-*.mjs`、`selfcheck-pose.py` | 见上 |
| `SELFCHECK-R2.md` | 沙箱自检 |
| `cards/` | 渲染机样片卡 |

新 spec：`drill-anim/specs/vid-b-sit-upright.js`、`vid-b-sit-slouch.js`（错对，slouch = upright + 一条常量设定点轨）、`vid-a-desk-standup-backache.js`、`vid-c-stretch-yawn.js`。
