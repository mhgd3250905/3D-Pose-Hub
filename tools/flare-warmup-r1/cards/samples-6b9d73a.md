# 任务卡：Flare 练前热身 r1 —— s-9090 90/90 坐姿换髋（双脚不动修正）V5 720p 样片（Windows 本机渲染机器人照抄）

只照抄下面的命令，不判断画面好坏，不改任何代码、配方、配置。遇到本卡没写的情况：停下，把最后一行 JSON 原文贴到话题里。
**这张卡只出样片。** 正式渲染（`--final`）等开哥审过样片后另发任务卡，不要自己跑。

## 红线
- 只出样片。不合并、不推 main、不打 tag、不发 Release、不上传媒体、不发布 pack、不切任何指针。
- 不删除 `F:\PoseHub-v3\runs\` 下任何东西（脚本只会把半成品**移动**到 `_quarantine`）。
- 整机同时只跑这一个渲染。
- 本批只用 `tools/flare-warmup-r1/produce.mjs`，不要用 flare2-moves / flare2-moves-r2 / flare2-moves-r3 的 produce.mjs。

## 命令（PowerShell，按顺序）
```powershell
cd E:\AII-3D\3D-Pose-Hub-worktrees\human-polish-v3-20261110
git status --short --untracked-files=no
git fetch origin
git checkout codex/flare-warmup-r1
git pull --ff-only
git log --oneline -1
node tools/flare-warmup-r1/produce.mjs --out F:/PoseHub-v3/runs/2026-11-25_s9090-planted_6b9d73a
```
- 第 2 行如果列出了任何文件（有未提交的改动），停下，把那几行贴到话题里，不要往下做。
- `git log --oneline -1` 必须是本卡所在的提交（`produce.mjs` 里 `RENDER` 写死为 `6b9d73a` 的那个提交，见派单消息里的 SHA）；不是就停下回报。
  渲染内容提交（`RENDER`）= `6b9d73a`；HEAD 是它之后只改任务卡 / `produce.mjs` 的提交，正常。
- python 不叫 `python` 时先 `$env:PYTHON='<python.exe 路径>'`；PATH 上要有 `ffmpeg`。
- 中途断电/重启/卡死被关：重新打开 PowerShell，从 `cd` 那行起再做一遍，同一条命令会跳过已完成的动作。

## Vite 报 504（Outdated Optimize Dep）
某个动作失败、它的日志 `F:\PoseHub-v3\runs\2026-11-25_s9090-planted_6b9d73a\_run\logs\<id>.log` 里有 `504` / `Outdated Optimize Dep` 时，只重试**一次**：
```powershell
cd E:\AII-3D\3D-Pose-Hub-worktrees\human-polish-v3-20261110
Remove-Item -Recurse -Force node_modules\.vite
node tools/flare-warmup-r1/produce.mjs --out F:/PoseHub-v3/runs/2026-11-25_s9090-planted_6b9d73a --vite-force
```
再失败就停下，贴最后一行 JSON。

## 回报
结束后在派任务的那条飞书话题里回复，@hark-sk，正文 = 「s-9090 双脚不动修正 样片」+ 最后一行 JSON 里 `report` 字段的文字（原样）+ `qaCommit` 字段（QA 提交 SHA）。
`report` 里已含成功/失败数、用时、样片路径（`F:\PoseHub-v3\runs\2026-11-25_s9090-planted_6b9d73a\samples`）。按退出码：
- `0`：全部完成。
- `3`：个别动作失败，其余已完成 —— 照抄 `report`（含失败的 id）。
- `4`：总览图推送失败（样片本身没问题）—— 回报附上 `error`。
- `1`：预检拒绝，没渲染 —— 贴最后一行 JSON，停下等指示。

然后停下，不做任何上传。

## 说明（不用执行）
- 本卡只渲 1 个动作：s-9090 90/90 坐姿换髋，按 t-9090-hip-switch-planted 修正（双脚全程不动、坐实在垫上、上身直立）；id、文字、剂量不变。
  新 spec `drill-anim/specs/s-9090-wu1.js`、新配方 `catalog/production/flare-warmup-r1/recipes/s-9090.json`；线上 s-9090 的老文件一字未改，不覆盖任何线上媒体。
  `produce.mjs` 样片默认只渲 actions.json 里 priority `s9090-planted` 的动作（= s-9090），不用加 `--only`。5 个热身新动作的样片是上一张卡（bef5157），本卡不重渲。
- 预检：① 除本分支新增文件外与基准 `db760ba4`（origin/main，Merge PR #52）逐字节一致；② 渲染内容必须等于 `RENDER` `6b9d73a`。
- 产物留在本机：`<out>\masters\<id>\`、`<out>\packages\<id>\v5-toon\`、`<out>\samples\<id>.720.mp4`；总览 `<out>\_qa\overview.jpg` 等推孤立分支 `qa/s9090-planted`，视频/母帧/PNG 不进 Git。
