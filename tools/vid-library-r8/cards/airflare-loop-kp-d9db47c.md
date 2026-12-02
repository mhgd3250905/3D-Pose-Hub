# 任务卡：视频素材库 r8 —— Air Flare（空中托马斯）永续循环 2 段（q34 + side，各 124 帧 4.13 秒可循环）+ 逐帧关键点（3D + 屏幕）+ 交付到 qa/vid-library-r1（只派给 Codex-3D-渲染，Windows 本机渲染机器人照抄）

只照抄下面的命令，不判断画面好坏，不改任何代码、配方、配置。遇到本卡没写的情况：停下，把最后一行 JSON 原文贴到派任务的那条飞书话题里，@hark-sk。渲染机只回报，不做决定。

## 红线
- 只出片 + 关键点，并把片段交付到 Git 孤儿分支 `qa/vid-library-r1` 的 `deliver/r8-airflare-loop/` 目录（脚本只**新增** `deliver/r8-airflare-loop/` 下的文件；同名路径已存在且内容不同会自动停下，不覆盖、不删除；`deliver/` 下其他目录一个文件都不碰；有任何失败项就不交付）。
- 不合并、不推 main、不打 tag、不发 Release、不上传任何媒体到云盘 / R2、不发布 pack、不切任何指针（dev / beta / stable 都不动）、不动 App 包。
- 只写新目录 `F:\PoseHub-v3\runs\2026-12-02_vid-library-r8`；不删除 `F:\PoseHub-v3\runs\` 下任何东西（脚本只会把半成品**移动**到 `_quarantine`）。
- 整机同时只跑这一个渲染；有人派别的渲染，回复「素材库 r8 占用中」。
- **本批只用 `tools/vid-library-r8/produce.mjs`。不要重跑 r1–r7 的 produce.mjs。**
- 不要加 `--final`（本脚本没有这个参数，加了会被预检拒绝）。
- PowerShell 每条命令写在一行里，不要用反引号 `` ` `` 换行。
- 串行：一次只跑一条命令，不要另开窗口并行。
- **同一个问题第二次出现（包括按本卡允许重试一次之后），立即停下回报，不再试。**

## 第一步：Git 基线核对（必须做）
工作树沿用 `F:\PoseHub-v3\work\vid-library-r5`（r5 时已 `npm ci`、`drill-anim/config.json` 已从主仓复制）。
```powershell
$env:PYTHONUTF8="1"; $env:PYTHONIOENCODING="utf-8"
cd F:\PoseHub-v3\work\vid-library-r5
git status --short --untracked-files=no
git fetch origin
git checkout -B codex/vid-library-r8-airflare-loop-kp origin/codex/vid-library-r8-airflare-loop-kp
git rev-parse HEAD
git rev-parse origin/codex/vid-library-r8-airflare-loop-kp
git merge-base --is-ancestor origin/main HEAD; echo $LASTEXITCODE
git log --oneline -1
```
- `git status` 那行如果列出了任何文件（有未提交的改动），停下，把那几行贴到话题里，不要往下做。
- `git rev-parse HEAD` 和 `git rev-parse origin/codex/vid-library-r8-airflare-loop-kp` 两行必须**完全相同**，并且等于派单消息里给的 40 位 SHA；不同就停下回报，不要渲染。
- `merge-base` 那行必须输出 `0`（本分支基于最新 main）；不是 `0` 就停下回报。
- 渲染内容提交（`produce.mjs` 里写死的 `RENDER`）= `d9db47c`；HEAD 是它之后只改了任务卡 / `produce.mjs` / `README.md` / `SELFCHECK-R8.md` / `selfcheck/` 的提交，正常。
- 基准：本分支从 main `21272aa` 开出；预检逐字节比对 `21272aa`（除 `tools/vid-library-r8/` 外完全一致：AF 轨道、身体、页面、渲染器、pack 文件都没改），本地没有就是没 fetch。
- python 不叫 `python` 时先 `$env:PYTHON="<python.exe 路径>"`（要带 numpy + Pillow）；PATH 上要有 `ffmpeg`。
- 本批**不需要 Vite**（渲染脚本自带本机静态服务，随机端口，结束自己关；不碰 8848 / 8858）。`drill-anim/config.json` 只用到 playwright 路径，不用改。

## 第二步：渲染 + 关键点 + 合成 + 关键点导出 + 交付（一条命令）
```powershell
node tools/vid-library-r8/produce.mjs
```
- 默认输出 `F:\PoseHub-v3\runs\2026-12-02_vid-library-r8`；不要加 `--out`、`--no-push`、`--sandbox`、`--size`、`--final`。
- 它**串行**依次做（一次只渲一套）：母帧 `vr8-airflare-loop-q34` → 关键点 q34 → 母帧 `vr8-airflare-loop-side` → 关键点 side（每套母帧 125 帧 × 3 遍；日志每帧一行，6 分钟没有新输出会被自动关掉重试一次）→ 合成 2 段 mp4（720×1440，30 fps，上半 RGB / 下半 Alpha，124 帧可循环）+ 2 个 `<clip>.keypoints.json` + index.json → 生成 `vid-d-airflare-loop.keypoints3d.json` 并自检 → 推送交付到 `qa/vid-library-r1` 的 `deliver/r8-airflare-loop/`（只加不删；路径已存在且内容不同就停，退出码 4）。
- 中途断电 / 重启 / 卡死被关：重新打开 PowerShell，从第一步第一行（`$env:PYTHONUTF8=...`）起再做一遍，同一条命令会跳过已完成的母帧和关键点。
- 如果某个日志（`F:\PoseHub-v3\runs\2026-12-02_vid-library-r8\_run\logs\<id>.log` 或 `<id>.kp.log`）里出现 `504`：**只重试一次**，原样再跑同一条命令：
```powershell
node tools/vid-library-r8/produce.mjs
```
  再出现 504 就停下，贴最后一行 JSON，不再试。
- 某一套母帧 / 关键点失败时脚本会自动重试一次；还失败就会在最后一行 JSON 里列出，照「回报」处理，不要自己再重跑。

## 回报
结束后在派任务的那条飞书话题里回复，@hark-sk，正文 = 「素材库 r8 Air Flare 循环 + 关键点」+ 最后一行 JSON 里 `report` 字段的文字（原样，不加评价；里面已含每段的帧数和 sha256、keypoints3d 的 sha256）。按退出码：
- `0`：全部完成（含交付推送）。
- `3`：个别母帧 / 关键点 / 片段 / 关键点自检失败，其余已完成（这时不会交付）—— 照抄 `report`（含失败项），再贴 `F:\PoseHub-v3\runs\2026-12-02_vid-library-r8\_run\compose.log` 和 `_run\kp-export.log` 最后 20 行。
- `4`：交付推送失败（片段本身没问题；包括「交付路径已存在且内容不同」）—— 回报附上 `report` 里「交付推送失败」后面的原文；**不要**手动推送、不要改分支、不要删 qa 分支上的任何文件。
- `1`：预检拒绝，没渲染 —— 贴最后一行 JSON，停下等指示。

然后停下。片段在 `...\2026-12-02_vid-library-r8\clips\`（2 个 mp4 + 2 个 .keypoints.json + vid-d-airflare-loop.keypoints3d.json + index.json），浅色预览在 `...\preview\`，关键点叠图在 `...\_qa\kp3d-overlay.jpg`。

## 说明（不用执行）
- 轨道：线上 r2-v40 `breaking-airflare` 的 `motionTrack.loop` = r9g-loop-r1（`tools/airflare-r2-v39/loop/breaking-airflare-r9g-loop.json`，sha256 `31441f4b…`，248 帧 @120 = r9g 帧 246–493）；视频帧 k = 循环帧 2k（0.5x，同 App）。注意线上 `files.video`（r2-v35）是 r9f 循环渲染的，成片帧 12–34 / 74–96 与本批不同（见 README）。
- 渲染：`tools/vid-library-r8/render-af-vid.mjs`（r1 `render-vid-move.mjs` 的拷贝，换成 AF 定稿身体 = r2-v35 循环成片同一身体：coach-v3r3 + toon-r5 + 裆部 r7 + v3.1，光头，只留硬边投影）；页面 `page/move-af-vid.*` = AF 循环页 + 3 段 VID-R8 块（`make_page.py --check` 预检）；投影合成 `tools/v5/thomas/merge-shadow.py`（未改）。
- 合成：`tools/vid-library-r2/compose-vid.py`（未改）`--lib tools/vid-library-r8/clips.json`；关键点导出与自检：`tools/vid-library-r8/kp-export.py`。
- 训练动作、AF 轨道、成片、pack 一个字节都不动。
