# 任务卡：Air Flare（breaking-airflare）r9f 换轨 —— V5 成片重渲（**只渲染，不导出、不上传、不切指针**；Windows 本机渲染机器人 Codex-3D-渲染 照抄）

依据：hark-mhgd 转述开哥 2026-11-29 12:26 锁定 AF 角度（教学标记 / 分段帧号）、12:28 把 AF 交给 Hark；AF 相关、由 mhgd 派的要求视同开哥授权（开哥本人 2026-11-27 23:42），本批只到 dev。
本卡只做到「r9f 成片包渲完、本地核对通过、QA 总览推到 `qa/airflare-r2-v33`」。导出 / 生成 r2-v33 / 上传是下一张卡 `PUBLISH-R2-V33.md`（同目录），切 dev 是 `POINTER-R2-V33-DEV.md`；
hark-sk 看过本卡回报和总览图后再派。渲染照 r2-v30 的 `tools/airflare-r2-v30/render-airflare.mjs`，改成 `tools/airflare-r2-v33/render-airflare-r9f.mjs`（文件头写明 5 处改动）。
**第 5 处（hark-mhgd 2026-11-29 13:04）**：成片要与开哥看过的预览 https://af-crotch-preview.294851575.workers.dev/?model=v3r3&skin=toon&hair=spiky&anim=breaking-airflare-r9f 一致 →
加预览默认开的两层裆部修正（r7 `crotchfix.js` + `crotchfix-v31.js` = crotchfix-v3.1），只在 AF 专用渲染页 `tools/airflare-r2-v33/page/move-airflare.html` 里加，共用渲染页与其他 299 个动作不动（见 `page/SOURCE.md`）。

只照抄下面的命令，不判断画面好坏，不改任何代码、配方、配置、文字。遇到本卡没写的情况：停下，把最后一行输出原文贴到话题里。
每做完一步（A–D）在派任务的那条飞书话题里回复并 @hark-sk，正文 = 「AF r9f 渲染 第 X 步」+ 该步要求回报的内容（原样，不加评价）。
**任何一步报错、退出码不对、或结果与本卡写的不一样，就停下，把完整报错原样回报，不要自己修、不要重试别的命令。**

## 固定值（仅供核对）
| 项 | 值 |
|---|---|
| 分支 | `codex/airflare-r2-v33-publish`（从 `codex/flare-warmup-r2-v32-publish` @ `c0234a50` 开出，含 r2-v30 的 AF 渲染页 / 工具；新增 `tools/airflare-r2-v33/` 与 `tools/v5/breaking/release/breaking-airflare-r9f.json`；不改任何已有文件） |
| 动作 | `tools/v5/breaking/release/breaking-airflare-r9f.json` = r9f：686,997 B，SHA-256 `5cdead11b0a3d8614b885350292c6cef121994399c758a322e6bdebd785c1351`，661 帧 @120 fps（起步 + 三圈 + 收势）。**动作不改**（= 预览 af-crotch-preview 的 r9f 原字节；`*.json` 在 .gitattributes 里是 `-text`，Windows 检出字节不变） |
| 渲染 | AF 专用渲染页 `tools/airflare-r2-v33/page/move-airflare.html`（= 共用 `tools/v5/breaking/move.html` / `move.js` 原样 + 两段 `AF-CROTCHFIX` 标记块；coach-v3r3-wristfix + toon-r6 + 刺猬头 + **裆部两层** + fx.js），0.5x：视频帧 k = 轨道帧 2k，k = 0…330（第 330 帧是终点帧，成片 **330 帧 = 11.00 s** @30 fps）；取景窗口自动探测（2 倍视野、每 5 个视频帧一次） |
| 裆部两层 | 加载顺序 = 预览 app.js：toon → r7 `page/crotchfix.js`（15,971 B，SHA-256 `6236b03de42e760fd2c5700129707521d28eb9f014a88254fca420c70716f434`）→ v3.1 `page/crotchfix-v31.js`（21,380 B，SHA-256 `0eabfa49d0ad98c24b7e3bb4826eb7321b4cda08ce1f52aa6750a6f06091359c`）→ fx；参数全默认。两个文件 = 预览 Worker 原字节（`page/.gitattributes` eol=lf，Windows 检出字节不变）。脚本开渲前自己核两层 SHA 与「AF 页 = 共用页 + 标记块」，页面加载后核两层都在、逐帧无报错，母帧清单 `v5.crotchfix` 记两层 SHA 与逐帧生效统计 |
| 封面 | **固定视频帧 184 = 轨道帧 368**（开哥分段 loop2「推地腾空」第 2 圈的 coverFrame）；脚本另把「最大张开度」自动峰值帧记进母帧清单 `v5.cover.autoPeak`（仅供参考） |
| 沙箱预探（hark-sk，仅供参考） | 无裆部层 270 px、0…660 每 10 帧：外接框约 x 116…1244、y −4…924 → 窗口约 x 86、y −134、w 1188；**加两层后**本脚本 `--probe-only --size 540`（每 5 帧）：外接框 112…1248、−8…924 → 窗口 x 82、y −140、w 1196，未碰边（r2-v30 是 −296, −290, 1486）。以本机正式探测为准 |

## 路径
```powershell
$H = "E:\AII-3D\3D-Pose-Hub-worktrees\human-polish-v3-20261110"
$R = "<派卡消息里的渲染输出目录；建议 F:\PoseHub-v3\runs\2026-11-29_airflare-r9f-r2-v33>"
```
（本卡 PowerShell 变量：`$H $R $C`，两两不同且不只差大小写。）

## 红线
- **只渲染**：不导出、不上传任何对象、不写任何渠道指针（`pack/channels/*` 一个字节都不碰）、不生成 `F:\PoseHub-v3\app-pack\r2-v33`。
- **不删除、不移动、不改名 `F:\PoseHub-v3\runs\` 下任何已有东西**（含 r2-v30 的 `2026-11-27_airflare-r2-v30`、所有旧渲染、样片、`_quarantine`）；渲染脚本遇到半成品只会把它挪进 `$R\_quarantine\`（只挪本卡自己的 `$R` 里的东西，从不删除）。
- **整机同时只跑这一个渲染任务**；开工前确认没有别的渲染在跑（有就停下回报，不要并行）；有人派别的渲染 / 上传，回复「AF r9f 渲染占用中」。
- 不合并 PR、不推 main、不推任何分支（唯一允许：B 步脚本自己把总览图推到孤立分支 `qa/airflare-r2-v33`）、不打 tag、不发 Release、不提审、不 force、不改任何仓库代码。

## A. 准备（Git 基线对齐 + 自测）
```powershell
cd $H
git status --porcelain --untracked-files=no      # 必须没有输出，否则停下回报
git fetch origin
git checkout --detach origin/codex/airflare-r2-v33-publish
git log --oneline -1                             # 回报这一行
git rev-parse HEAD                               # 必须 = 派卡消息里的 40 位，否则停下
git rev-parse origin/codex/airflare-r2-v33-publish     # 必须同上（本地 = 远端）
git merge-base --is-ancestor c0234a50279ba6815e7342a9f808a47f66d722d2 HEAD; echo $LASTEXITCODE    # 必须 0（r2-v32 发布分支）
git merge-base --is-ancestor 16b148a3 HEAD; echo $LASTEXITCODE                                    # 必须 0（r2-v30 AF 发布分支：渲染页 / 原渲染脚本）
git diff --quiet 091e9057a3dcfd987badba6949941128aa736fea HEAD -- tools/v5/breaking/move.js tools/v5/breaking/move.html; echo $LASTEXITCODE   # 必须 0（渲染页 = r2-v30 所用）
(Get-FileHash -Algorithm SHA256 "$H\tools\v5\breaking\release\breaking-airflare-r9f.json").Hash.ToLower(); (Get-Item "$H\tools\v5\breaking\release\breaking-airflare-r9f.json").Length
(Get-FileHash -Algorithm SHA256 "$H\tools\airflare-r2-v33\page\crotchfix.js").Hash.ToLower()       # 必须 6236b03de42e760fd2c5700129707521d28eb9f014a88254fca420c70716f434（r7）
(Get-FileHash -Algorithm SHA256 "$H\tools\airflare-r2-v33\page\crotchfix-v31.js").Hash.ToLower()   # 必须 0eabfa49d0ad98c24b7e3bb4826eb7321b4cda08ce1f52aa6750a6f06091359c（v3.1）
python tools/airflare-r2-v33/publish/test_publish.py      # 最后一行 {"passed": N, "total": N, "failed": []}，N 见派卡消息；退出码 0（只用本机临时目录，不联网）
$C = git rev-parse HEAD
```
- Get-FileHash 必须 = `5cdead11b0a3d8614b885350292c6cef121994399c758a322e6bdebd785c1351`、字节数 686997；不对：停下回报（检出把 JSON 改了）。
- 两个裆部层的 Get-FileHash 必须分别 = 上面注释里的值（= 预览原字节）；任一不对：停下回报，不要渲染（渲染脚本也会自己核，不对退出码 1）。
- `$R` 不应已存在（中断后续跑例外）；已存在就停下回报，不要删、不要改名。F 盘剩余不少于 10 GB。
- python 不叫 `python` 时先 `$env:PYTHON='<python.exe 路径>'`，下面的 `python` 都换成该路径；node、ffmpeg 在 PATH（与 r2-v30 同一环境）。

回报：`git log --oneline -1` 原文、三个退出码、三个 Get-FileHash 值与 r9f 字节数、test_publish 最后一行、F 盘剩余 GB。

## B. 渲染（先探测取景，再正式渲染；可续跑）
```powershell
node tools/airflare-r2-v33/render-airflare-r9f.mjs --out $R --probe-only        # 只探测窗口，不出片；约几分钟
node tools/airflare-r2-v33/render-airflare-r9f.mjs --out $R                     # 正式：探测（结果存 $R\_airflare-work\window.json）→ 331 帧 × 3 遍 → 合成投影 → 封面帧 184 → 打包
```
- `--probe-only` 退出码 0，最后一行 `window` = `{x, y, w, source:"probe", bbox, …}`；退出码 1 且 report 是「碰到 2 倍视野边缘」：停下回报（动作跑出画面，需要 hark-sk 定窗口）。
- 正式退出码：`0` 继续；`4`（总览推送失败，成片没问题）回报 `error` 后继续；`3` 原命令重跑一次（已完成的母帧会跳过），仍是 3 停下；`1` 停下。
- 中途断电 / 卡死：重新打开 PowerShell，从 A 的 `cd $H` 起（跳过 `git checkout` 和 test_publish；`git rev-parse HEAD` 仍应是同一提交），再跑正式那条命令。
- 渲染页报错（`page errors`）、静态服务 404、`crotchfix layers not active` / `crotchfix error`、或退出码 1 且 report 提到「裆部层」「AF 渲染页」「共用渲染页」：停下回报原文，不要改代码。
- 正式渲染最后一行 report 里应有「裆部 r7 6236b03d + v3.1 0eabfa49」。

回报：`--probe-only` 与正式渲染最后一行 JSON 里 `report`、`window`、`qaCommit` 原文（总览图 `https://github.com/mhgd3250905/3D-Pose-Hub/blob/qa/airflare-r2-v33/breaking-airflare.jpg`）。

## C. 本地核对（只读）
```powershell
python tools/airflare-r2-v33/publish/render_check.py $R
Test-Path "$R\packages\breaking-airflare\v5-toon"     # 必须 True（下一张卡导出器的输入）
```
- render_check 退出码必须 0，最后一行 `"ok": true`、`loopFrames` 330、`durationSeconds` 11.0（或 11）、`cover` 184、`coverTrackFrame` 368、`peak` 184、
  `anim` = `{"fps":120,"count":661,"step":2,"videoFrames":330}`、`recipe.path` = `tools/v5/breaking/release/breaking-airflare-r9f.json`、`recipe.sha256` = `5cdead11b0a3`、
  `crotchfix.layers` = `["r7:6236b03d","v3.1:0eabfa49"]`、`crotchfix.applied.frames` 330 且 `r7Frames` / `v31Frames` 都大于 0、`problems` []。
  不是 0：停下，原样回报最后一行。

回报：render_check 最后一行原文（含 `autoPeak`、`window`、`crotchfix`）。

## D. 最终回报（话题内 @hark-sk）
「AF r9f 已渲染，未导出、未上传、指针未动」+ `$R` 完整路径 + 正式渲染 `report` / `window` / `qaCommit` + render_check 最后一行 + 总耗时。
`$R` 全部保留（PUBLISH-R2-V33 的导出器与 build 要读）；Pose-Hub 工作树保持在本卡提交不动。

## 续跑规则（速查）
| 中断在 | 怎么续 |
|---|---|
| A | 从 `cd $H` 起重跑 |
| B | 同一条命令重跑：已完成的母帧 / 成片包跳过，取景窗口读 `$R\_airflare-work\window.json` |
| C | 只读，可重跑 |
