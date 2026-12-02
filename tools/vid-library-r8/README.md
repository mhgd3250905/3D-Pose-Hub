# 视频素材库 r8（vid-library-r8）—— Air Flare（breaking-airflare）循环片 + 逐帧关键点（3D + 两机位屏幕坐标）

需求方 hark-mhgd（Breaking 科普）；开哥 2026-12-02 15:49 定：**用现有 AF 循环动画，不调整动作**。
**只在 Pose-Hub 本地建档，不进线上 pack、不改任何已有 spec / 轨道 / 共用代码。** 分支 `codex/vid-library-r8-airflare-loop-kp`，从 main `21272aa` 开出，只新增 `tools/vid-library-r8/`。合并 main、tag、发 pack、切指针仍先问开哥。

## 用的轨道（核实结论）
- 线上 stable = beta = dev = **r2-v40**（`catalog.json` sha256 `46f43086…`，6,331,805 B）。`breaking-airflare`：
  - `motionTrack.loop` = **r9g-loop-r1**（`media/breaking-airflare/r2-v39/breaking-airflare.loop-track.json`，262,903 B，sha256 `31441f4b…`，248 帧 @120，= r9g 帧 246–493）= 仓库 `tools/airflare-r2-v39/loop/breaking-airflare-r9g-loop.json`；
  - `files.video` = **r2-v35 成片**（`media/breaking-airflare/r2-v35/breaking-airflare.rgb-alpha.mp4`，sha256 `c700309f…`，124 帧）—— `source.track` 写的是 **r9f-loop-r1**（`a9226989…`）。
  - **不一致（已知、r2-v39 README 已写明「未重渲染」）**：线上成片按 r9f 循环渲染，循环轨道已是 r9g。两者只差循环帧 24–68 / 148–192（= 成片帧 12–34 / 74–96，r9g「左手接撑直线落地」修改窗口），沙箱实测关节最大差 140 mm（左脚尖，成片帧 18–19 / 80）；其余帧逐值相同。
- **本批默认用 r9g-loop-r1**（= 线上 pack 现行循环动画、App 3D 首页循环读的那条、开哥 11-30 07:29 确认过的落地修改）。新渲染的两机位片与关键点都由同一条 r9g 轨道出，彼此逐帧对齐；它们与线上 r2-v35 成片在成片帧 12–34 / 74–96 不同。
  若要与线上 r2-v35 成片逐帧一致，渲染脚本留了 `--track r9f`（钉 `a9226989…`）；clips.json 只要把两个 render 的 `"track"` 改 `"r9f"`、`"anim"` 改 `tools/airflare-loop/breaking-airflare-r9f-loop.json`（produce 预检目前只放行 r9g，改的话一并改）。

## 片段（`clips.json`）
| 片段 | 母帧渲染 | 机位 |
|---|---|---|
| `vid-d-airflare-loop-q34` | `vr8-airflare-loop-q34` | 斜前 3/4：相机 (3.821, 2.059, 3.791) → 目标 (-0.06, 0.95, -0.09)，fov 30，方向 [0.7, 0.2, 0.7]（素材库 q34 定义） |
| `vid-d-airflare-loop-side` | `vr8-airflare-loop-side` | 平视侧：相机 (5.512, 1.507, -0.09) → 同目标，fov 30，方向 [1, 0.1, 0]（素材库训练 side 定义） |

- 规格同素材库：720×1440 30 fps H.264，上半 RGB（直通色）下半 Alpha，透明底；**124 帧 4.13 秒 = 一个完整无缝循环**（视频帧 k = 循环轨道帧 2k = 0.5x，同 App / r2-v35 成片；第 123 帧的下一帧 = 第 0 帧）。
- 外观：AF 定稿身体（= r2-v35 循环成片：coach-v3r3 `ce9b7f1f` + toon-r5 `49e49946` + 裆部 crotchfix r7 `6236b03d` + v3.1 `0eabfa49` + fx.js `c08ec4b6`，无 wristfix），素材库统一**光头、关火焰拖尾 / 星点 / 撑地圈，只留硬边投影**（同 r1 托马斯片段）。
- 两段同时刻逐帧对齐（同一 i 同一轨道帧），各自 cropGroup（取景 = 本机位全部母帧 alpha 并集 + 6%）。

## 关键点
- 每段照素材库 r2 规矩附 `<clip>.keypoints.json`（10 个关节 2D 像素，compose-vid.py 原样生成）。
- **`vid-d-airflare-loop.keypoints3d.json`**（本批新增，`kp-export.py`）：每帧 `world`（米）+ `q34` / `side`（0..1）+ `depth`（米），关节：
  `leftToe rightToe leftAnkle rightAnkle leftKnee rightKnee leftHip rightHip pelvisCenter pelvisRoot leftShoulder rightShoulder leftWrist rightWrist`。字段说明见文件内 `coordinateSystems` / `jointDefinition` / `frameMapping` / `cycle`，以及本目录 `SELFCHECK-R8.md`。
- 脚尖 = 脚部蒙皮里离踝最远的顶点（绑定姿态选一次，逐帧按蒙皮算 = 画面里的鞋尖）；骨盆中心 `pelvisCenter` = 左右髋中点；`pelvisRoot` = pelvis 根骨原点 = 轨道 `frames[].p`（在髋中点上方 47.8 mm，固定）。

## 文件
| 文件 | 作用 |
|---|---|
| `page/make_page.py [--check]` | 由 AF 循环页 `tools/airflare-loop/page/move-airflare-loop.*`（不改）生成 `page/move-af-vid.*` = 原页 + 3 段 VID-R8 块（`?cam=` 换机位、`?fxgroup=0`、`__T.kp`） |
| `render-af-vid.mjs` | r1 `render-vid-move.mjs` 的拷贝（原文件不改）换成 AF 定稿身体与页面；母帧（merge-shadow.py，同 r1）或 `--keypoints`；钉轨道 / 身体 SHA；自带静态服务（**不用 Vite、不碰 8848 / 8858**） |
| `kp-export.py` | 合 keypoints3d + 自检（两机位世界坐标一致、numpy 独立重投影 = 页面、每个关键点落在成片自己解码出来的 alpha 上、与 compose 2D 文件一致） |
| `clips.json` | render + clip 定义 |
| `produce.mjs` | 渲染机整段：母帧 → 关键点 → `tools/vid-library-r2/compose-vid.py`（不改）→ `kp-export.py` → 交付 `qa/vid-library-r1` 的 `deliver/r8-airflare-loop/`（只加不删） |
| `SELFCHECK-R8.md`、`selfcheck/` | 沙箱 360 px 全流程预演结果 |
| `cards/` | 渲染机任务卡（未派） |
