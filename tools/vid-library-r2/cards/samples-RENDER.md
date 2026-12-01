# 任务卡：视频素材库 r2 —— 10 段样片（久坐 / 拉伸）+ 关键点 + r1 补关键点 + 交付到 qa/vid-library-r1（只派给 Codex-3D-渲染，Windows 本机渲染机器人照抄）

只照抄下面的命令，不判断画面好坏，不改任何代码、配方、配置。遇到本卡没写的情况：停下，把最后一行 JSON 原文贴到派任务的那条飞书话题里，@hark-sk。渲染机只回报，不做决定。

## 红线
- 只出样片 + 关键点，并把片段交付到 Git 孤儿分支 `qa/vid-library-r1` 的 `deliver/` 目录（脚本只**新增**文件；同名路径已存在且内容不同会自动停下，不覆盖、不删除）。
- 不合并、不推 main、不打 tag、不发 Release、不上传任何媒体到云盘 / R2、不发布 pack、不切任何指针（dev / beta / stable 都不动）、不动 App 包。
- 只写新目录 `F:\PoseHub-v3\runs\2026-12-01_vid-library-r2`；r1 的目录 `F:\PoseHub-v3\runs\2026-12-01_vid-library-r1` **只读**（脚本只读它的母帧和 index.json）；不删除 `F:\PoseHub-v3\runs\` 下任何东西（脚本只会把半成品**移动**到 `_quarantine`）。
- 整机同时只跑这一个渲染；有人派别的渲染，回复「素材库样片占用中」。
- **本批只用 `tools/vid-library-r2/produce.mjs`。绝对不要重跑 r1 的 `tools/vid-library-r1/produce.mjs`**（r1 已出过片；r1 的关键点由 r2 脚本只读 r1 母帧补出），也不要用其它批次的 produce.mjs。
- PowerShell 每条命令写在一行里，不要用反引号 `` ` `` 换行。
- **同一个问题第二次出现（包括按本卡允许重跑一次之后），立即停下回报，不再试。**

## 第一步：Git 基线核对 + r1 已完成核对（必须做）
```powershell
$env:PYTHONUTF8="1"; $env:PYTHONIOENCODING="utf-8"
cd E:\AII-3D\3D-Pose-Hub-worktrees\human-polish-v3-20261110
git status --short --untracked-files=no
git fetch origin
git checkout codex/vid-library-r2
git pull --ff-only
git rev-parse HEAD
git rev-parse origin/codex/vid-library-r2
git log --oneline -1
Test-Path F:\PoseHub-v3\runs\2026-12-01_vid-library-r1\clips\index.json
Test-Path F:\PoseHub-v3\runs\2026-12-01_vid-library-r1\masters
```
- `git status` 那行如果列出了任何文件（有未提交的改动），停下，把那几行贴到话题里，不要往下做。
- `git rev-parse HEAD` 和 `git rev-parse origin/codex/vid-library-r2` 两行必须**完全相同**，并且等于派单消息里给的 40 位 SHA（= 推送的分支最终提交）；不同就停下回报，不要渲染。
- 最后两行 `Test-Path` 都必须是 `True`（r1 样片已跑完、母帧还在）；有 `False` 就停下回报「r1 目录不全」，不要往下做。
- 渲染内容提交（`produce.mjs` 里写死的 `RENDER`）= `RENDER_SHORT`；HEAD 是它之后只改了任务卡 / `produce.mjs` 的提交，正常。
- 基准：本分支从 `codex/vid-library-r1`（`7430e03`）开出，r1 文件一个字节都没改；预检逐字节比对 `2168c28`（= 线上 r2-v40 动作集）和 r1 渲染提交 `d8cc403`，本地没有就是没 fetch。
- python 不叫 `python` 时先 `$env:PYTHON="<python.exe 路径>"`（要带 numpy + Pillow）；PATH 上要有 `ffmpeg`。

## 第二步：渲染 + 关键点 + 合成 + 交付（一条命令）
```powershell
node tools/vid-library-r2/produce.mjs
```
- 默认输出 `F:/PoseHub-v3/runs/2026-12-01_vid-library-r2`，默认读 r1 目录 `F:/PoseHub-v3/runs/2026-12-01_vid-library-r1`；不要加 `--out`、`--only`、`--r1-root`、`--no-r1`、`--no-push`。
- 它**串行**依次做（一次只渲一套，不要另开窗口并行）：10 套 r2 母帧（每套 180 / 240 帧，单个约 3–10 分钟）→ 10 段 r2 关键点（不出图，单个约 1–3 分钟）→ r1 的 8 个渲染补关键点（只读 r1 母帧，不改 r1 目录）→ 合成 r2 的 10 段 mp4 + 10 个 `.keypoints.json` + index.json、r1 的 10 段 `.keypoints.json` + index.json → 推送交付到 `qa/vid-library-r1` 的 `deliver/r2/`、`deliver/r1/`（只加不删；路径已存在且内容不同就停，退出码 4）。
- 中途断电 / 重启 / 卡死被关：重新打开 PowerShell，从第一步第一行（`$env:PYTHONUTF8=...`）起再做一遍，同一条命令会跳过已完成的母帧和关键点。
- Vite 报 504（某个日志 `F:\PoseHub-v3\runs\2026-12-01_vid-library-r2\_run\logs\<id>.log` 或 `<id>.kp.log` 里有 `504` / `Outdated Optimize Dep`）：只重试**一次**：
```powershell
$env:PYTHONUTF8="1"; $env:PYTHONIOENCODING="utf-8"
cd E:\AII-3D\3D-Pose-Hub-worktrees\human-polish-v3-20261110
Remove-Item -Recurse -Force runtime\node_modules\.vite
node tools/vid-library-r2/produce.mjs --vite-force
```
  再失败就停下，贴最后一行 JSON。

## 回报
结束后在派任务的那条飞书话题里回复，@hark-sk，正文 = 「素材库 r2 样片」+ 最后一行 JSON 里 `report` 字段的文字（原样，不加评价）。按退出码：
- `0`：全部完成（含交付推送）。
- `3`：个别 render / 关键点 / 片段失败，其余已完成 —— 照抄 `report`（含失败的 id），再贴 `F:\PoseHub-v3\runs\2026-12-01_vid-library-r2\_run\compose.log` 和 `compose-r1.log` 各最后 20 行。
- `4`：交付推送失败（片段本身没问题；包括「交付路径已存在且内容不同」）—— 回报附上 `report` 里「交付推送失败」后面的原文；**不要**手动推送、不要改分支、不要删 qa 分支上的任何文件。
- `1`：预检拒绝，没渲染 —— 贴最后一行 JSON，停下等指示。
- `report` 里 r1 关键点写着「r1 run dir has no masters: skipped」或缺母帧不是 0：照抄回报，不要自己去找 r1 母帧，更不要重跑 r1 的 produce.mjs。

然后停下。片段在 `...\2026-12-01_vid-library-r2\clips\`（10 个 mp4 + 10 个 .keypoints.json + index.json），浅色预览在 `...\preview\`，r1 关键点在 `...\r1\clips\`。

## 说明（不用执行）
- 10 套母帧（`tools/vid-library-r2/clips.json`），全部 hub 渲染（`tools/flare2-moves-r3/v5/render-masters-v5r2.mjs`，与 Flare 2.0 r3 / 素材库 r1 同一个渲染器，未改；配方 `catalog/production/vid-library-r2/recipes/<id>.json`）；每段取母帧 [1, N]：
  - 新编：`vr-sit-right-side` / `vr-sit-slouch-side`（坐姿坐正 / 驼背错对）、`vr-standup-back-q34`（久坐起身扶腰）、`vr-yawn-q34`（伸懒腰）。
  - 复用线上动作只换机位：`vr-desk-catcow-side`、`vr-desk-twist-q34r`、`vr-chair-lunge-side`、`vr-chest-doorframe-bq34`、`vr-calf-wall-side`、`vr-quad-stand-q34r`。
  - 墙 / 门框两段（`vr-calf-wall-side`、`vr-chest-doorframe-bq34`）道具顶部出画是已接受的，不是错误。
- 关键点：`tools/vid-library-r2/keypoints-v5r2.mjs`（hub，渲染器拷贝，不出图）/ `keypoints-move.mjs`（r1 托马斯）；每段 `<clip>.keypoints.json` = 左右髋、膝、踝、肩、腕逐帧像素坐标，坐标系 = 720×1440 成片上半 RGB。
- 交付提交到 `qa/vid-library-r1` 现有内容之上（一个新提交，只加文件）；视频、母帧、PNG 以外的 QA（总览图、selfcheck、run.json、progress.log）在 `deliver/r2/qa/`。
- 训练动作、配方、成片、pack 一个字节都不动（预检：除素材库新增文件外与 `2168c28` 逐字节一致）。
