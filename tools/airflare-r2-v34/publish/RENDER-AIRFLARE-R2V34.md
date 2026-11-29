# 任务卡：Air Flare（breaking-airflare）r2-v34 —— 定稿身体重渲成片 + 5 张阶段封面 + 1 张首启图（**只渲染，不导出、不上传、不切指针**；Windows 本机渲染机器人 Codex-3D-渲染 照抄）

依据：hark-mhgd 2026-11-29 16:00 / 16:18（开哥 15:26 把 AF 统筹交给 Hark；AF 相关由 mhgd 派的要求视同开哥授权，开哥本人 2026-11-27 23:42），本批只到 dev。
r2-v33 的 AF 成片用的是 coach-v3r3-wristfix + toon-r6（共用 move.js 写死），**不是开哥看过的预览**；本卡改用定稿身体 = 预览
https://af-crotch-preview.294851575.workers.dev/?model=v3r3&skin=toon&hair=spiky&anim=breaking-airflare-r9f （coach-v3r3 + toon-r5 + 刺猬头 hair-v3r5 + 裆部两层 r7 / v3.1 + fx，无 wristfix），
r9f 轨道不变；同一脚本接着出 5 张阶段透明封面 + 1 张首启透明人物图。导出 / 生成 r2-v34 / 上传是下一张卡 `PUBLISH-R2-V34.md`，切指针是 `POINTER-R2-V34-DEV.md`；hark-sk 看过本卡回报和总览图后再派。

只照抄下面的命令，不判断画面好坏，不改任何代码、配方、配置、文字。遇到本卡没写的情况：停下，把最后一行输出原文贴到话题里。
每做完一步（A–D）在派任务的那条飞书话题里回复并 @hark-sk，正文 = 「AF r2-v34 渲染 第 X 步」+ 该步要求回报的内容（原样，不加评价）。
**任何一步报错、退出码不对、或结果与本卡写的不一样，就停下，把完整报错原样回报，不要自己修、不要重试别的命令。**

## 固定值（仅供核对）
| 项 | 值 |
|---|---|
| 分支 | `codex/airflare-r2-v34-publish`（从 `codex/airflare-r2-v33-publish` @ `1d689bdc` 开出；只加 `tools/airflare-r2-v34/`，不改任何已有文件） |
| 动作 | `tools/v5/breaking/release/breaking-airflare-r9f.json` = r9f：686,997 B，SHA-256 `5cdead11b0a3d8614b885350292c6cef121994399c758a322e6bdebd785c1351`，661 帧 @120 fps（不改） |
| 渲染页 | AF 专用 `tools/airflare-r2-v34/page/move-airflare.html`（= 共用 `tools/v5/breaking/move.html` / `move.js` + 6 段 `AF-R2V34` 标记块，`page/make_page.py` 生成；共用页不动） |
| 定稿身体（脚本开渲前逐个核 SHA） | `page/model/coach-v3r3.glb` 1,832,216 B `ce9b7f1fcde5a780a1ef48af93ab558ef71a135ff582009f51d905b548a54e52`；`page/toon-r5.js` 31,909 B `49e49946b2e48078c25920e76e1fbc8733543105dc063a7e4ea34ed77f817d7c`；发型 `tools/v5/runtime/model/hair-v3r5.glb` 473,200 B `4ddb1edfc51210b3787bca740879a898d039ef6b3147047f8d0610beb23fef2b`；`page/crotchfix.js` `6236b03d…`；`page/crotchfix-v31.js` `0eabfa49…`；`tools/v5/runtime/fx.js` `c08ec4b6…`；**无 wristfix** |
| 成片 | 0.5x：视频帧 k = 轨道帧 2k，k = 0…330（330 帧 = 11.00 s @30 fps）；封面固定视频帧 184 = 轨道帧 368；取景窗口自动探测（同 r2-v33） |
| 静帧 | `?fx=0`（只有人物），相机 = 轨道 `cams.v0`；每帧先 2 倍视野探测外接框，再按外接框 + 4% 边距以 2048 px 渲 bodyL / bodyD 两遍 → `make_stills.py` 抠图排版：阶段封面 start1 f122 / start2 f178 / loop1 f348 / loop2 f368 / loop3 f426 → 900×1000 RGBA WebP（人物放进居中 792×880 框，= Flare `v5-phase-*.webp`）；首启图 f368 → 900×1000 RGBA WebP（框 (132,104)–(790,813)，= Flare `flare-v5-cutout.webp`）。输出 `$R\stills\breaking-airflare\` 6 个 webp + `stills-manifest.json` |
| 沙箱预演（hark-sk，仅供参考） | 静帧部分在沙箱 swiftshader 跑过（`--stills-only --no-push`，约 40 秒）：6 个 webp 分别 36,764 / 41,270 / 38,450 / 31,110 / 40,466 / 25,820 B（start1 / start2 / loop1 / loop2 / loop3 / onboarding）。GPU 不同字节可能不同，以本机为准 |

## 路径
```powershell
$H = "E:\AII-3D\3D-Pose-Hub-worktrees\human-polish-v3-20261110"
$R = "<派卡消息里的渲染输出目录；建议 F:\PoseHub-v3\runs\2026-11-29_airflare-r2-v34>"
```
（本卡 PowerShell 变量：`$H $R $C`，两两不同且不只差大小写。）

## 红线
- **只渲染**：不导出、不上传任何对象、不写任何渠道指针（`pack/channels/*` 含 `pack/channels/af-plans/*` 一个字节都不碰）、不生成 `F:\PoseHub-v3\app-pack\r2-v34`。
- **不删除、不移动、不改名 `F:\PoseHub-v3\runs\` 下任何已有东西**（含 r2-v30 / r2-v33 的 AF 渲染）；脚本遇到半成品只会挪进 `$R\_quarantine\`（只挪本卡自己的 `$R` 里的东西）。
- **整机同时只跑这一个渲染任务**；有人派别的渲染 / 上传，回复「AF r2-v34 渲染占用中」。
- 不合并 PR、不推 main、不推任何分支（唯一允许：脚本自己把总览图推到孤立分支 `qa/airflare-r2-v34`）、不打 tag、不发 Release、不提审、不 force、不改任何仓库代码。

## A. 准备（Git 基线对齐 + 自测）
```powershell
cd $H
git status --porcelain --untracked-files=no      # 必须没有输出，否则停下回报
git fetch origin
git checkout --detach origin/codex/airflare-r2-v34-publish
git log --oneline -1                             # 回报这一行
git rev-parse HEAD                               # 必须 = 派卡消息里的 40 位，否则停下
git rev-parse origin/codex/airflare-r2-v34-publish     # 必须同上（本地 = 远端）
git merge-base --is-ancestor 1d689bdc08c0a25b7baa1d9f4e918485f5351269 HEAD; echo $LASTEXITCODE    # 必须 0（r2-v33 发布分支）
git diff --quiet 1d689bdc08c0a25b7baa1d9f4e918485f5351269 HEAD -- tools/v5 drill-anim/lib tools/action-package-v3; echo $LASTEXITCODE   # 必须 0（共用渲染代码没动）
(Get-FileHash -Algorithm SHA256 "$H\tools\airflare-r2-v34\page\model\coach-v3r3.glb").Hash.ToLower()   # 必须 ce9b7f1fcde5a780a1ef48af93ab558ef71a135ff582009f51d905b548a54e52
(Get-FileHash -Algorithm SHA256 "$H\tools\v5\runtime\model\hair-v3r5.glb").Hash.ToLower()            # 必须 4ddb1edfc51210b3787bca740879a898d039ef6b3147047f8d0610beb23fef2b
(Get-FileHash -Algorithm SHA256 "$H\tools\airflare-r2-v34\page\toon-r5.js").Hash.ToLower()           # 必须 49e49946b2e48078c25920e76e1fbc8733543105dc063a7e4ea34ed77f817d7c（page/.gitattributes eol=lf）
python tools/airflare-r2-v34/page/make_page.py --check                    # 最后一行 "ok": true
python tools/airflare-r2-v34/publish/test_publish.py                      # 最后一行 {"passed": N, "total": N, "failed": []}，N 见派卡消息；退出码 0（本机临时目录，不联网）
$C = git rev-parse HEAD
```
- 任一 Get-FileHash 不对：停下回报（检出把文件改了），不要渲染（渲染脚本也会自己核，不对退出码 1）。
- `$R` 不应已存在（中断后续跑例外）；已存在就停下回报，不要删、不要改名。F 盘剩余不少于 10 GB。
- python 不叫 `python` 时先 `$env:PYTHON='<python.exe 路径>'`；node、ffmpeg 在 PATH（与 r2-v33 同一环境；make_stills.py 需要 numpy + Pillow，r2-v33 的 merge-shadow.py 已在用）。

回报：`git log --oneline -1` 原文、两个退出码、三个 Get-FileHash 值、make_page 与 test_publish 最后一行、F 盘剩余 GB。

## B. 渲染（先探测取景，再正式渲染 + 静帧；可续跑）
```powershell
node tools/airflare-r2-v34/render-airflare-r2v34.mjs --out $R --probe-only        # 只探测窗口，不出片
node tools/airflare-r2-v34/render-airflare-r2v34.mjs --out $R                     # 正式：探测 → 331 帧 × 3 遍 → 合成投影 → 封面帧 184 → 打包 → 静帧 6 个 → 总览图
```
- `--probe-only` 退出码 0，最后一行 `window` = `{x, y, w, source:"probe", bbox, …}`（定稿身体与 r2-v33 身体外形接近，窗口应与 r2-v33 的 84 / −139 / 1194 相差不大）；退出码 1 且 report 是「碰到 2 倍视野边缘」：停下回报。
- 正式退出码：`0` 继续；`4`（总览推送失败，成片 / 静帧没问题）回报 `error` 后继续；`3` 原命令重跑一次（已完成的母帧 / 成片 / 静帧会跳过），仍是 3 停下；`1` 停下。
- 渲染页报错（`page errors`、`HTTP 404 …`）、`crotchfix layers not active`、`body files loaded …`、`unexpected page state`、`still probe … touches the 2x view edge`、或 report 提到「定稿身体」「AF 渲染页」「共用渲染页」：停下回报原文，不要改代码。
- 只重出静帧（成片已完成，静帧出错后经 hark-sk 同意）：`node tools/airflare-r2-v34/render-airflare-r2v34.mjs --out $R --stills-only`（旧静帧目录会被挪进 `_quarantine`）。

回报：`--probe-only` 与正式渲染最后一行 JSON 里 `report`、`window`、`stills`、`qaCommit` 原文（总览图 `https://github.com/mhgd3250905/3D-Pose-Hub/blob/qa/airflare-r2-v34/breaking-airflare.jpg`：上排成片 start / peak / end / dark cover，下排 6 张静帧棋盘底）。

## C. 本地核对（只读）
```powershell
python tools/airflare-r2-v34/publish/render_check.py $R
Test-Path "$R\packages\breaking-airflare\v5-toon"     # 必须 True（下一张卡导出器的输入）
```
- render_check 退出码必须 0，最后一行 `"ok": true`、`loopFrames` 330、`cover` 184、`coverTrackFrame` 368、`peak` 184、`recipe.sha256` `5cdead11b0a3`、
  `body` = `["model:ce9b7f1f","toon:49e49946","hair:4ddb1edf","r7:6236b03d","v3.1:0eabfa49","fx:c08ec4b6"]`、`crotchfix.applied.frames` 330 且 `r7Frames` / `v31Frames` 都大于 0、
  `stills` 6 项都是 `900x1000`、`problems` []。不是 0：停下，原样回报最后一行。

回报：render_check 最后一行原文。

## D. 最终回报（话题内 @hark-sk）
「AF r2-v34 已渲染（定稿身体 + 6 张静帧），未导出、未上传、指针未动」+ `$R` 完整路径 + 正式渲染 `report` / `window` / `stills` / `qaCommit` + render_check 最后一行 + 总耗时。
`$R` 全部保留（PUBLISH-R2-V34 的导出器与 build 要读 `packages\` 与 `stills\`）；Pose-Hub 工作树保持在本卡提交不动。

## 续跑规则（速查）
| 中断在 | 怎么续 |
|---|---|
| A | 从 `cd $H` 起重跑 |
| B | 同一条命令重跑：已完成的母帧 / 成片包 / 静帧跳过，取景窗口读 `$R\_airflare-work\window.json` |
| C | 只读，可重跑 |
