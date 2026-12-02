# 任务卡：视频素材库 r1 —— 第一批 10 段样片（8 套母帧）（只派给 Codex-3D-渲染，Windows 本机渲染机器人照抄）

只照抄下面的命令，不判断画面好坏，不改任何代码、配方、配置。遇到本卡没写的情况：停下，把最后一行 JSON 原文贴到派任务的那条飞书话题里，@hark-sk。
**这张卡只出样片，留在本机。** 不上传、不发 pack、不切指针；批量正式片另发卡。

## 红线
- 只出样片。不合并、不推 main、不打 tag、不发 Release、不上传任何媒体（云盘 / R2 都不传）、不发布 pack、不切任何指针（dev / beta / stable 都不动）、不动 App 包。
- 只写新目录 `F:\PoseHub-v3\runs\2026-12-01_vid-library-r1`；不删除 `F:\PoseHub-v3\runs\` 下任何东西（脚本只会把半成品**移动**到 `_quarantine`）。
- 整机同时只跑这一个渲染；有人派别的渲染，回复「素材库样片占用中」。
- 本批只用 `tools/vid-library-r1/produce.mjs`，不要用其它批次的 produce.mjs。
- **同一个问题第二次出现（包括按本卡允许重跑一次之后），立即停下回报，不再试。**

## 第一步：Git 基线核对（必须做）
```powershell
$env:PYTHONUTF8="1"; $env:PYTHONIOENCODING="utf-8"
cd E:\AII-3D\3D-Pose-Hub-worktrees\human-polish-v3-20261110
git status --short --untracked-files=no
git fetch origin
git checkout codex/vid-library-r1
git pull --ff-only
git rev-parse HEAD
git rev-parse origin/codex/vid-library-r1
git log --oneline -1
```
- `git status` 那行如果列出了任何文件（有未提交的改动），停下，把那几行贴到话题里，不要往下做。
- `git rev-parse HEAD` 和 `git rev-parse origin/codex/vid-library-r1` 两行必须**完全相同**，并且等于派单消息里给的 40 位 SHA；不同就停下回报，不要渲染。
- 渲染内容提交（`produce.mjs` 里写死的 `RENDER`）= `d8cc403`；HEAD 是它之后只改了任务卡 / `produce.mjs` / README 的提交，正常。
- 基准：本分支从 `origin/codex/r2-v40-publish` `2168c28`（= 线上 r2-v40 的动作集；`origin/main` 仍是 `db760ba`，旧）开出，预检逐字节比对 `2168c28`；本地没有就是没 fetch。
- python 不叫 `python` 时先 `$env:PYTHON="<python.exe 路径>"`（要带 numpy + Pillow）；PATH 上要有 `ffmpeg`。

## 第二步：渲染 + 合成
```powershell
node tools/vid-library-r1/produce.mjs
```
- 默认输出 `F:/PoseHub-v3/runs/2026-12-01_vid-library-r1`，不要加 `--out`、`--only`。
- 中途断电 / 重启 / 卡死被关：重新打开 PowerShell，从第一步第一行（`$env:PYTHONUTF8=...`）起再做一遍，同一条命令会跳过已完成的母帧。
- Vite 报 504（某个 render 日志 `F:\PoseHub-v3\runs\2026-12-01_vid-library-r1\_run\logs\<id>.log` 里有 `504` / `Outdated Optimize Dep`）：只重试**一次**：
```powershell
$env:PYTHONUTF8="1"; $env:PYTHONIOENCODING="utf-8"
cd E:\AII-3D\3D-Pose-Hub-worktrees\human-polish-v3-20261110
Remove-Item -Recurse -Force runtime\node_modules\.vite
node tools/vid-library-r1/produce.mjs --vite-force
```
  再失败就停下，贴最后一行 JSON。

## 回报
结束后在派任务的那条飞书话题里回复，@hark-sk，正文 = 「素材库 r1 样片」+ 最后一行 JSON 里 `report` 字段的文字（原样，不加评价）。按退出码：
- `0`：全部完成。
- `3`：个别 render / 片段失败，其余已完成 —— 照抄 `report`（含失败的 id），再贴 `F:\PoseHub-v3\runs\2026-12-01_vid-library-r1\_run\compose.log` 最后 20 行。
- `4`：总览推送失败（片段本身没问题）—— 回报附上 `error`。
- `1`：预检拒绝，没渲染 —— 贴最后一行 JSON，停下等指示。

然后停下，不做任何上传。片段在 `...\clips\`（10 个 mp4 + index.json），浅色预览在 `...\preview\`，由 hark-sk 安排怎么交给 hark-qua。

## 说明（不用执行）
- 8 套母帧（`tools/vid-library-r1/clips.json` 的 `renders`）：
  - hub（`tools/flare2-moves-r3/v5/render-masters-v5r2.mjs`，与 Flare 2.0 r3 同一个渲染器，未改；配方 `catalog/production/vid-library-r1/recipes/<id>.json`）：
    `vr-squat-right-q34` / `vr-squat-right-front`（= 线上 h-squat 原样，只换机位）、`vr-squat-kneein-q34` / `vr-squat-kneein-front`（新 spec `drill-anim/specs/vid-b-squat-knee-valgus.js`，膝内扣错误示范）、
    `vr-lizard-q34`（= 线上 s-lizard，只换机位）、`vr-idle-q34`（新 spec `drill-anim/specs/vid-f-idle-stand.js`，4 秒待机）。每个 240 / 120 帧，1080 母帧，单个约 3–10 分钟。
  - move（`tools/vid-library-r1/breaking/render-vid-move.mjs`，静态服务器，不需要 Vite）：`vr-thomas-q34`、`vr-thomas-side`（V5 托马斯动画，光头、关火焰拖尾 / 星点 / 撑地圈，只留投影；163 帧 × 3 遍）。
- 合成 `tools/vid-library-r1/compose-vid.py`：10 段 720×1440（上 RGB / 下 alpha）30fps mp4 + `clips\index.json` + `preview\*.light.mp4` + `_qa\selfcheck.json`（首尾接缝、贴边余量）+ `_qa\clips-overview.jpg`。
- QA（总览图、selfcheck、index、run.json、progress.log；不含视频）推孤立分支 `qa/vid-library-r1`。视频、母帧、PNG 都不进 Git。
- 训练动作、配方、成片、pack 一个字节都不动（预检：除本分支新增文件外与 `2168c28` 逐字节一致）。
