# 任务卡：视频素材库 r6 —— 世界最伟大拉伸 P4 错对 4 段（错误版「骨盆跟着翻」+ v11 同段正确版，q34 + side，各 201 帧 6.7 秒可循环）+ 关键点 + 交付到 qa/vid-library-r1（只派给 Codex-3D-渲染，Windows 本机渲染机器人照抄）

只照抄下面的命令，不判断画面好坏，不改任何代码、配方、配置。遇到本卡没写的情况：停下，把最后一行 JSON 原文贴到派任务的那条飞书话题里，@hark-sk。渲染机只回报，不做决定。

## 红线
- 只出片 + 关键点，并把片段交付到 Git 孤儿分支 `qa/vid-library-r1` 的 `deliver/r6-wgs-p4/` 目录（脚本只**新增** `deliver/r6-wgs-p4/` 下的文件；同名路径已存在且内容不同会自动停下，不覆盖、不删除；`deliver/r1/`–`deliver/r5/`、`deliver/r5-wgs/` 一个文件都不碰；有任何失败项就不交付）。
- 不合并、不推 main、不打 tag、不发 Release、不上传任何媒体到云盘 / R2、不发布 pack、不切任何指针（dev / beta / stable 都不动）、不动 App 包。
- 只写新目录 `F:\PoseHub-v3\runs\2026-12-02_vid-library-r6`；不碰 r1–r5 的目录，不删除 `F:\PoseHub-v3\runs\` 下任何东西（脚本只会把半成品**移动**到 `_quarantine`）。
- 整机同时只跑这一个渲染；有人派别的渲染，回复「素材库 r6 占用中」。
- **本批只用 `tools/vid-library-r6/produce.mjs`。绝对不要重跑 r1–r5 的 produce.mjs**（它们已出过片）。
- 不要加 `--final`（本脚本没有这个参数，加了会被预检拒绝）。
- PowerShell 每条命令写在一行里，不要用反引号 `` ` `` 换行。
- 串行：一次只跑一条命令，不要另开窗口并行。
- **同一个问题第二次出现（包括按本卡允许重试一次之后），立即停下回报，不再试。**

## 第一步：Git 基线核对（必须做）
工作树沿用 r5 新建的 `F:\PoseHub-v3\work\vid-library-r5`（r5 时已 `npm ci`、`drill-anim/config.json` 已从主仓复制、端口 8858）。
```powershell
$env:PYTHONUTF8="1"; $env:PYTHONIOENCODING="utf-8"
cd F:\PoseHub-v3\work\vid-library-r5
git status --short --untracked-files=no
git fetch origin
git checkout -B codex/vid-library-r6-wgs-p4 origin/codex/vid-library-r6-wgs-p4
git rev-parse HEAD
git rev-parse origin/codex/vid-library-r6-wgs-p4
git merge-base --is-ancestor origin/main HEAD; echo $LASTEXITCODE
git log --oneline -1
```
- `git status` 那行如果列出了任何文件（有未提交的改动），停下，把那几行贴到话题里，不要往下做。
- `git rev-parse HEAD` 和 `git rev-parse origin/codex/vid-library-r6-wgs-p4` 两行必须**完全相同**，并且等于派单消息里给的 40 位 SHA；不同就停下回报，不要渲染。
- `merge-base` 那行必须输出 `0`（本分支基于最新 main）；不是 `0` 就停下回报。
- 渲染内容提交（`produce.mjs` 里写死的 `RENDER`）= `4a3dc87`；HEAD 是它之后只改了任务卡 / `produce.mjs` / `README.md` / `SELFCHECK-R6.md` / `selfcheck-r6.json` / `catalog/vid-library/` 的提交，正常。
- 基准：本分支从 main `21272aa` 开出；预检逐字节比对 `21272aa`（除 r6 新增文件与本地索引外完全一致，v11 spec / 配方未改），本地没有就是没 fetch。
- `drill-anim/config.json` 的 `app_url` / `app_port` 仍是 8858（r5 时改的，被 git 忽略）；不是就停下回报。python 不叫 `python` 时先 `$env:PYTHON="<python.exe 路径>"`（要带 numpy + Pillow）；PATH 上要有 `ffmpeg`。本批是 hub 渲染，**需要 Vite**（脚本自己起本机开发服务器，结束自己关）。

## 第二步：渲染 + 关键点 + 合成 + 交付（一条命令）
```powershell
node tools/vid-library-r6/produce.mjs
```
- 默认输出 `F:\PoseHub-v3\runs\2026-12-02_vid-library-r6`；不要加 `--out`、`--only`、`--no-push`、`--sandbox`、`--size`、`--final`。
- 它**串行**依次做（一次只渲一套）：4 套母帧 `vr5-wgs-q34` → `vr5-wgs-side`（v11 原配方重渲，用来裁正确版）→ `vr6-wgs-p4-wrong-q34` → `vr6-wgs-p4-wrong-side`（每套 361 帧，单个约 10–20 分钟；母帧日志 6 分钟没有新输出会被自动关掉重试一次）→ 4 套关键点（不出图；关键点运行时日志没有逐帧输出属正常，看门狗 25 分钟，不要手动关）→ 合成 4 段 mp4（720×1440，30 fps，上半 RGB / 下半 Alpha，201 帧可循环）+ 4 个 `.keypoints.json` + index.json → 推送交付到 `qa/vid-library-r1` 的 `deliver/r6-wgs-p4/`（只加不删；路径已存在且内容不同就停，退出码 4）。
- 中途断电 / 重启 / 卡死被关：重新打开 PowerShell，从第一步第一行（`$env:PYTHONUTF8=...`）起再做一遍，同一条命令会跳过已完成的母帧和关键点。
- Vite 报 504（某个日志 `F:\PoseHub-v3\runs\2026-12-02_vid-library-r6\_run\logs\<id>.log` 或 `<id>.kp.log` 里有 `504` / `Outdated Optimize Dep`）：**只重试一次**，原样再跑同一条命令（不删缓存、不加 `--vite-force`，r5 验证过这样有效）：
```powershell
node tools/vid-library-r6/produce.mjs
```
  再出现 504 就停下，贴最后一行 JSON，不再试。
- 某一套母帧失败时脚本会自动重试一次；还失败就会在最后一行 JSON 里列出，照「回报」处理，不要自己再重跑。

## 回报
结束后在派任务的那条飞书话题里回复，@hark-sk，正文 = 「素材库 r6 世界最伟大拉伸 P4 错对」+ 最后一行 JSON 里 `report` 字段的文字（原样，不加评价；里面已含每段的帧数和 sha256）。按退出码：
- `0`：全部完成（含交付推送）。
- `3`：个别 render / 关键点 / 片段失败，其余已完成（这时不会交付）—— 照抄 `report`（含失败的 id），再贴 `F:\PoseHub-v3\runs\2026-12-02_vid-library-r6\_run\compose.log` 最后 20 行。
- `4`：交付推送失败（片段本身没问题；包括「交付路径已存在且内容不同」）—— 回报附上 `report` 里「交付推送失败」后面的原文；**不要**手动推送、不要改分支、不要删 qa 分支上的任何文件。
- `1`：预检拒绝，没渲染 —— 贴最后一行 JSON，停下等指示。

然后停下。片段在 `...\2026-12-02_vid-library-r6\clips\`（4 个 mp4 + 4 个 .keypoints.json + index.json），浅色预览在 `...\preview\`。

## 说明（不用执行）
- 4 套母帧（`tools/vid-library-r6/clips.json`），hub 渲染（`tools/flare2-moves-r3/v5/render-masters-v5r2.mjs`，与 r1–r5 同一个渲染器，未改）：
  - `vr5-wgs-q34` / `vr5-wgs-side`：v11 原配方 `catalog/production/vid-library-r5/recipes/vr5-wgs-*.json`（未改）→ 正确版 `vid-c-wgs-p4-right-q34` / `-side`；
  - `vr6-wgs-p4-wrong-q34` / `-side`：配方 `catalog/production/vid-library-r6/recipes/`（= v11 配方只换 spec / id）、spec `drill-anim/specs/vid-c-wgs-p4-wrong-pelvis.js` → 错误版 `vid-c-wgs-p4-wrong-pelvis-q34` / `-side`。
- 每段母帧序列 `[[81,112,1],[142,235,1],[188,141,-1],[111,81,-1]]`：P2 深弓步 → P3 沉肘（不停）→ 转体 → P4 定格 46 帧约 1.5 秒 → 倒放回 P2，201 帧 6.7 秒首尾相接可循环；错对两版帧号一一对齐、同取景（同机位同一 cropGroup），P2 / P3 帧逐像素相同，可左右分屏。
- 合成：`tools/vid-library-r6/compose-vid.py`（r2 合成脚本 + 帧序列 / 倒放；r2 文件未改）。关键点：`tools/vid-library-r2/keypoints-v5r2.mjs`（未改）。
- 训练动作、v11 spec / 配方、成片、pack 一个字节都不动（预检：除 r6 新增文件与本地索引外与 main `21272aa` 逐字节一致）。
