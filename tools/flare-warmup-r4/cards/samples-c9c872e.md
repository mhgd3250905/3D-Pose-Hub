# 任务卡：Flare 练前热身 r4 —— 4 个动作 V5 720p 样片（只派给 Codex-3D-渲染，Windows 本机渲染机器人照抄）

只照抄下面的命令，不判断画面好坏，不改任何代码、配方、配置。遇到本卡没写的情况：停下，把最后一行 JSON 原文贴到话题里。
**这张卡只出 4 个 720p 样片。** 正式渲染（`--final`）等开哥审过样片后另发任务卡，不要自己跑。

## 红线
- 只出样片。不合并、不推 main、不打 tag、不发 Release、不上传媒体、不发布 pack、不切任何指针（dev / beta / stable 都不动）、不动 App 包。
- 不删除 `F:\PoseHub-v3\runs\` 下任何东西（脚本只会把半成品**移动**到 `_quarantine`）。
- 整机同时只跑这一个渲染。
- 本批只用 `tools/flare-warmup-r4/produce.mjs`，不要用 flare-warmup-r1/r2、fingers-out-r1、flare2-moves* 的 produce.mjs。

## 第一步：先 fetch，确认分支与远端一致（必须做）
```powershell
cd E:\AII-3D\3D-Pose-Hub-worktrees\human-polish-v3-20261110
git status --short --untracked-files=no
git fetch origin
git checkout codex/flare-warmup-r4
git pull --ff-only
git rev-parse HEAD
git rev-parse origin/codex/flare-warmup-r4
git log --oneline -1
```
- 第 2 行如果列出了任何文件（有未提交的改动），停下，把那几行贴到话题里，不要往下做。
- `git rev-parse HEAD` 和 `git rev-parse origin/codex/flare-warmup-r4` 两行必须**完全相同**，并且等于派单消息里给的 SHA；不同就停下回报，不要渲染。
- 渲染内容提交（`produce.mjs` 里写死的 `RENDER`）= `c9c872e`；HEAD 是它之后只改了任务卡 / `produce.mjs` / README / rom 结果的提交，正常。
- 基准：本分支从 `origin/codex/fingers-out-r2-v29-pointer-stable` `bc7d83c` 开出（含 r2-v29 已发布内容；`origin/main` 仍是 `db760ba`），预检会逐字节比对 `bc7d83c`；本地没有就是没 fetch。

## 第二步：渲染
```powershell
node tools/flare-warmup-r4/produce.mjs
```
- 默认输出 `F:/PoseHub-v3/runs/2026-11-27_flare-warmup-r4_c9c872e`。
- 只渲染 4 个动作：`t-wall-leg-arc-swing`、`t-high-plank-back-kick`、`t-prone-straight-leg-raise`、`glute-max-A-straight-line`。
- python 不叫 `python` 时先 `$env:PYTHON='<python.exe 路径>'`；PATH 上要有 `ffmpeg`。
- 中途断电/重启/卡死被关：重新打开 PowerShell，从第一步 `cd` 那行起再做一遍（含 fetch 与一致性确认），同一条命令会跳过已完成的动作。

## Vite 报 504（Outdated Optimize Dep）
某个动作失败、它的日志 `F:\PoseHub-v3\runs\2026-11-27_flare-warmup-r4_c9c872e\_run\logs\<id>.log` 里有 `504` / `Outdated Optimize Dep` 时，只重试**一次**：
```powershell
cd E:\AII-3D\3D-Pose-Hub-worktrees\human-polish-v3-20261110
Remove-Item -Recurse -Force node_modules\.vite
node tools/flare-warmup-r4/produce.mjs --vite-force
```
再失败就停下，贴最后一行 JSON。

## 回报
结束后在派任务的那条飞书话题里回复，@hark-sk，正文 = 「Flare 热身 r4 样片」+ 最后一行 JSON 里 `report` 字段的文字（原样）+ `qaCommit` 字段（QA 提交 SHA）+ 第一步里 `git rev-parse HEAD` 的结果。
`report` 里已含成功/失败数、用时、样片路径。样片文件：
- `F:\PoseHub-v3\runs\2026-11-27_flare-warmup-r4_c9c872e\samples\t-wall-leg-arc-swing.720.mp4`
- `F:\PoseHub-v3\runs\2026-11-27_flare-warmup-r4_c9c872e\samples\t-high-plank-back-kick.720.mp4`
- `F:\PoseHub-v3\runs\2026-11-27_flare-warmup-r4_c9c872e\samples\t-prone-straight-leg-raise.720.mp4`
- `F:\PoseHub-v3\runs\2026-11-27_flare-warmup-r4_c9c872e\samples\glute-max-A-straight-line.720.mp4`

按退出码：
- `0`：全部完成。
- `3`：个别动作失败，其余已完成 —— 照抄 `report`（含失败的 id）。
- `4`：总览图推送失败（样片本身没问题）—— 回报附上 `error`。
- `1`：预检拒绝，没渲染 —— 贴最后一行 JSON，停下等指示。

然后停下，不做任何上传。

## 说明（不用执行）
- 4 个动作全部是新 id，不覆盖任何已有动作：t-wall-leg-arc-swing 面墙画弧摆腿（右腿）、t-high-plank-back-kick 高平板侧后方直腿高踢（左右交替）、
  t-prone-straight-leg-raise 趴姿直腿后踢（右腿）、glute-max-A-straight-line 单腿臀桥（顶点一直线；glute-max-A 的变体，原动作不动）。
- 预检：① 除本分支新增文件外与基准 `bc7d83c2` 逐字节一致（原动作、V5 运行时、引擎、道具都没改）；② 渲染内容必须等于 `RENDER` `c9c872e`。
- 产物留在本机：`<out>\masters\<id>\`、`<out>\packages\<id>\v5-toon\`、`<out>\samples\<id>.720.mp4`；总览 `<out>\_qa\overview.jpg` 等推孤立分支 `qa/flare-warmup-r4`，视频/母帧/PNG 不进 Git。
