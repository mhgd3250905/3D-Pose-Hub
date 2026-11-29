# 任务卡：Air Flare 首页永续循环 **样片**（airflare-loop-sample-r1）—— 只渲染样片给开哥看（**不导出、不上传、不碰 R2、不切指针、不改目录**；Windows 本机渲染机器人 Codex-3D-渲染 照抄）

依据：开哥 2026-11-29 18:40–18:45「把起势去掉，用中间的几个循环…永不停止的循环动作」「我要看到真实的效果之后，确定好了才能换」。
轨道 = `tools/airflare-loop/breaking-airflare-r9f-loop.json`（r9f 两圈循环，hark-sk 在沙箱派生并测过）；身体 / 相机 / fx / 合成 = r2-v34 成片原样。

只照抄下面的命令，不判断画面好坏，不改任何代码、配方、配置、文字。遇到本卡没写的情况：停下，把最后一行输出原文贴到话题里。
每做完一步（A–C）在派任务的那条飞书话题里回复并 @hark-sk，正文 = 「AF 循环样片 第 X 步」+ 该步要求回报的内容（原样，不加评价）。
**任何一步报错、退出码不对、或结果与本卡写的不一样，就停下，把完整报错原样回报，不要自己修、不要重试别的命令。**

## 固定值（仅供核对）
| 项 | 值 |
|---|---|
| 分支 | `codex/airflare-loop-sample`（从 `codex/airflare-r2-v34-publish` @ `758cacf7` 开出；只加 `tools/airflare-loop/`，不改任何已有文件） |
| 轨道 | `tools/airflare-loop/breaking-airflare-r9f-loop.json`：262,571 B，SHA-256 `a92269893eee861232a5e2a2f36248b990e05318c1c620e6cd0f532f6b4735b1`，248 帧 @120 fps（第 248 帧 ≡ 第 0 帧）；来源 r9f `5cdead11…` 轨道帧 246–493（r9f 文件不动） |
| 渲染页 | `tools/airflare-loop/page/move-airflare-loop.html` = r2-v34 AF 页原样 + 1 段 `AF-LOOP fx-duration` 块（`?fxref=661`：拖尾 / 撑地圈时长 = r2-v34 成片）；toon-r5 / 裆部两层 / 发型由脚本静态服务映射到 `tools/airflare-r2-v34/page/` 同一文件 |
| 定稿身体 | 同 r2-v34：coach-v3r3 `ce9b7f1f…` + toon-r5 `49e49946…` + hair-v3r5 `4ddb1edf…` + 裆部 r7 `6236b03d…` / v3.1 `0eabfa49…` + fx.js `c08ec4b6…`，无 wristfix（脚本开渲前逐个核） |
| 成片 | 0.5x：视频帧 k = 轨道帧 2k mod 248，k = 0…124（端点 k=124 = 轨道帧 0，打包时去掉）→ 124 帧 = 4.13 s @30 fps 循环；取景窗口自动探测 |
| 结果 | `$R\_qa\`：`airflare-loop-light.mp4` / `airflare-loop-dark.mp4`（1 遍循环，= 包里 `loop.720.mp4`）、`airflare-loop-{light,dark}-x3.mp4`（3 遍连播，372 帧）、`airflare-loop-{light,dark}-seam.jpg`（上排末 6 帧、下排首 6 帧）、`loop-sample.json`；脚本推孤立分支 `qa/airflare-loop-sample` |
| 沙箱预演（hark-sk，仅供参考） | `--size 360 --no-push` 跑通全流程约 4 分钟：窗口 x=234 y=−63 w=1044；light 1 遍 484,399 B、3 遍 1,451,507 B。GPU / 尺寸不同字节会不同，以本机为准 |

## 路径
```powershell
$H = "E:\AII-3D\3D-Pose-Hub-worktrees\human-polish-v3-20261110"
$R = "<派卡消息里的渲染输出目录；建议 F:\PoseHub-v3\runs\2026-11-29_airflare-loop-sample>"
```

## 红线
- **只渲染样片**：不导出、不上传任何对象、不碰 R2、不写任何渠道指针（`pack/channels/*` 一个字节都不碰）、不生成 / 不改任何 `app-pack`、不改目录。
- **不删除、不移动、不改名 `F:\PoseHub-v3\runs\` 下任何已有东西**（含 r2-v34 的 AF 渲染）；脚本遇到半成品只会挪进 `$R\_quarantine\`。
- **整机同时只跑这一个渲染任务**；有人派别的渲染 / 上传，回复「AF 循环样片渲染占用中」。
- 不合并 PR、不推 main、不推任何分支（唯一允许：脚本自己把结果推到孤立分支 `qa/airflare-loop-sample`）、不打 tag、不发 Release、不 force、不改任何仓库代码。

## A. 准备（Git 基线对齐 + 自测）
```powershell
cd $H
git status --porcelain --untracked-files=no      # 必须没有输出，否则停下回报
git fetch origin
git checkout --detach origin/codex/airflare-loop-sample
git log --oneline -1                             # 回报这一行
git rev-parse HEAD                               # 必须 = 派卡消息里的 40 位，否则停下
git rev-parse origin/codex/airflare-loop-sample  # 必须同上（本地 = 远端）
git merge-base --is-ancestor 758cacf7a397b01a3d06b62b377e505b86f1b5e8 HEAD; echo $LASTEXITCODE    # 必须 0
git diff --quiet 758cacf7a397b01a3d06b62b377e505b86f1b5e8 HEAD -- . ':!tools/airflare-loop'; echo $LASTEXITCODE   # 必须 0（只加了 tools/airflare-loop/）
(Get-FileHash -Algorithm SHA256 "$H\tools\airflare-loop\breaking-airflare-r9f-loop.json").Hash.ToLower()   # 必须 a92269893eee861232a5e2a2f36248b990e05318c1c620e6cd0f532f6b4735b1
python tools/airflare-loop/page/make_page.py --check          # 最后一行 ok
python tools/airflare-loop/test_loop.py                       # 最后两行 "Ran N tests" 与 "OK"，N 见派卡消息；退出码 0
```
- Get-FileHash 不对：停下回报（检出把行尾改了；`tools/airflare-loop/.gitattributes` 应保持 LF），不要渲染。
- `$R` 不应已存在（中断后续跑例外）；已存在就停下回报。F 盘剩余不少于 5 GB。python 不叫 `python` 时先 `$env:PYTHON='<python.exe 路径>'`；node、ffmpeg 在 PATH（同 r2-v34）。

回报：`git log --oneline -1` 原文、两个退出码、Get-FileHash 值、make_page 与 test_loop 最后两行、F 盘剩余 GB。

## B. 渲染（先探测取景，再正式渲染；可续跑）
```powershell
node tools/airflare-loop/render-airflare-loop.mjs --out $R --probe-only   # 只探测窗口
node tools/airflare-loop/render-airflare-loop.mjs --out $R                # 正式：125 帧 × 3 遍 → 合成投影 → 打包 → 1 遍 / 3 遍连播 / 接缝条带 → 推 qa/airflare-loop-sample
```
- `--probe-only` 退出码 0，最后一行 `window` = `{x, y, w, source:"probe", …}`；退出码 1 且 report 是「碰到 2 倍视野边缘」：停下回报。
- 正式退出码：`0` 继续；`4`（只有 QA 推送失败）回报 `error` 后继续；`3` 原命令重跑一次（已渲的帧 / 母帧 / 成片会跳过），仍是 3 停下；`1` 停下。
- 渲染页报错（`page errors`、`HTTP 404 …`）、`crotchfix layers not active`、`body files loaded …`、`unexpected page state`，或 report 提到「循环页」「定稿身体」「轨道」：停下回报原文，不要改代码。

回报：两条命令最后一行 JSON 里 `report`、`window`、`files`、`qaCommit` 原文。

## C. 最终回报（话题内 @hark-sk）
「AF 循环样片已渲染，未导出、未上传、指针 / 目录未动」+ `$R` 完整路径 + 正式渲染 `report` / `window` / `files` / `qaCommit` + 总耗时。
样片地址：`https://github.com/mhgd3250905/3D-Pose-Hub/tree/qa/airflare-loop-sample`（`airflare-loop-light.mp4` 等）。`$R` 全部保留；Pose-Hub 工作树保持在本卡提交不动。

## 续跑规则（速查）
| 中断在 | 怎么续 |
|---|---|
| A | 从 `cd $H` 起重跑 |
| B | 同一条命令重跑：已渲的帧 / 母帧 / 成片包跳过，取景窗口读 `$R\_airflare-work\window.json` |
