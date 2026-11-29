# 任务卡：Air Flare r9f —— 导出 1 个动作 + 新 pack r2-v33 + 上传（**本卡不切任何指针**；Windows 本机渲染机器人 Codex-3D-渲染 照抄）

依据：hark-mhgd 转述开哥 2026-11-29 12:26 锁定 AF 角度（教学标记 / 分段帧号）、12:28 把 AF 交给 Hark；AF 相关、由 mhgd 派的要求视同开哥授权（开哥本人 2026-11-27 23:42）。
本批只到 dev（beta / stable 仍 r2-v32）。本卡只做到「r2-v33 对象全部上传并线上核对」，**三个渠道指针一个都不写**；切 dev 是下一张卡 `POINTER-R2-V33-DEV.md`（同目录），由 hark-sk 看过本卡回报后再派。
做法、红线照抄 r2-v32（`codex/flare-warmup-r2-v32-publish` c0234a50 的 `tools/flare-warmup-r2-v32/publish/PUBLISH-R2-V32.md`）与 r2-v30（AF 首发，`tools/airflare-r2-v30/publish/PUBLISH-R2-V30.md`），只换版本、名单、路径和数字；
**本批没有语音、没有计划口播、没有新 plans**。

只照抄下面的命令，不判断画面好坏，不改任何代码、配方、配置、文字。遇到本卡没写的情况：停下，把最后一行输出原文贴到话题里。
每做完一步（A–H）在派任务的那条飞书话题里回复并 @hark-sk，正文 = 「AF r2-v33 第 X 步」+ 该步要求回报的内容（原样，不加评价）。
**任何一步报错、退出码不对、或结果与本卡写的不一样，就停下，把完整报错原样回报，不要自己修、不要重试别的命令。**

## 固定值（仅供核对）
| 项 | 值 |
|---|---|
| 发布分支 | `codex/airflare-r2-v33-publish`（从 `codex/flare-warmup-r2-v32-publish` @ `c0234a50` 开出；加 `tools/airflare-r2-v33/` 与 `tools/v5/breaking/release/breaking-airflare-r9f.json`；不改任何已有文件） |
| 渲染 | **上一张卡** `RENDER-AIRFLARE-R9F.md` 的输出目录（派卡消息里给 `$R`）：`render-airflare-r9f.mjs`，V5 v5-toon，330 帧 0.5x，封面视频帧 184。**本卡不渲染** |
| 换的动作 | `breaking-airflare`（空中托马斯 Air Flare）：轨道 r7 → **r9f**（686,997 B，`5cdead11…`，661 帧 @120 fps）、13 个教学标记新帧号、motionTrack 新增 `segments`、新成片 |
| 线上基线 | `pack/r2-v32/catalog.json` 6,300,131 B，SHA `1d992334622b6803ed86f8ac1e9e05ae6c4e4150024d8d1685320470beb4f083`；`catalog/catalog.json` 389,838 B `562bdf67…`（= 本分支 `base-r2-v32/`）；plans `flare-plans-r5` 40,530 B `319e497a…`、口播清单 `flare-plan-voice-r4` 191,599 B `4d237b25…`（= `base-plans-r5/`） |
| 指针（2026-11-29 12:3x hark-sk 读） | dev / beta / stable **同字节**：r2-v32 + plans flare-plans-r5，SHA `ed8e644378593185718e94602f70bcff128fb9785070358bb013711eccd6bfbd`（551 B，= `live-before/<渠道>-pointer.json`）；`pack/r2-v33`、`pack/r2-v34` 的 catalog.json 都是 404。**本卡结束时必须还是这样** |
| 语音 / plans | **都没有**：AF 训练说明待补、不配语音；plans 沿用 `flare-plans-r5`（计划里没有 breaking-airflare；`min_catalog_pack` r2-v31，SDK 按数字比较，r2-v33 满足）与 `flare-plan-voice-r4` |
| SDK 预检 | 目录六版：0.8.0 `036b5fcdc8bbe3e7ed13e629accf2287c3004ad8`；1.0.1 `85b57fda632f1f25eb94514d44e00e214cf9f7f5`；1.0.2 `e23f3ba0eee763fa5fd00ac4b27ca177480a7d1b`；1.0.3 `5570c93b1fd1573f59a18611ae2ffee3b482e860`；1.0.3-detail `e43d38323f35d9b3b70d741a922a711e9ecba78e`；1.0.4 `bc1055e8ef179110f014113dacee63657f9e0bc6`。plans 四版：1.0.2 / 1.0.3 / 1.0.3-detail / 1.0.4（0.8.0、1.0.1 没有 plans） |

内容（仅供记录）：r2-v33 = 线上 r2-v32（300 个动作）**299 个逐字节不变** + breaking-airflare：`files` 换成 `media/breaking-airflare/r2-v33/` 新成片；`motionTrack` 换成 r9f 新轨道对象
（`media/breaking-airflare/r2-v33/breaking-airflare.track.json` = r9f 原字节）、13 个标记新帧号、新增 `segments`（airflare-segments@1：起步1 / 起步2 / 循环1 左手单撑 / 循环2 推地腾空 / 循环3 右手单撑接回，
循环各两圈，每段 `{lap, startFrame, endFrame, coverFrame}`）；`rhythm`（330 帧 / 11 s / 封面 184）、`source`、`revision` / `sourceRevision`（r9f）/ `mediaRevision` / `packRevision`、`repairReason`、
`trainingSemantics.batchId / evidence` 换新；名称、状态标志（训练说明待补、App 可见、不可训练）不变；`latestOverrides.breaking-airflare` → `breaking-airflare-r9f`。
semantic catalog **逐字节沿用 r2-v32**。r2-v30 的 r7 轨道 / 成片对象留在原地不动。
新对象键只追加，**共 8 个**：成片 3 个 + 轨道 1 个（`pack/r2-v1/media/breaking-airflare/r2-v33/`）+ 目录 `pack/r2-v33/` 4 个（`catalog.json`、`catalog/catalog.json`、`report.json`、`media-receipts.json`）。

## 路径
```powershell
$H = "E:\AII-3D\3D-Pose-Hub-worktrees\human-polish-v3-20261110"
$R = "<派卡消息里的渲染输出目录（RENDER-AIRFLARE-R9F 的 $R）>"
$P = "F:\PoseHub-v3\app-pack\r2-v33"
$W = "F:\PoseHub-v3\work\airflare-r2-v33-upload"
$BD = "$H\tools\airflare-r2-v33\publish\base-r2-v32"
$PD = "$H\tools\airflare-r2-v33\publish\base-plans-r5"
```
（本卡 PowerShell 变量名两两不同且不只差大小写：`$H $R $P $W $BD $PD $C $S $T $ver $o $x`。）

## 红线
- **不写任何渠道指针**：`pack/channels/dev.json`、`beta.json`、`stable.json` 一个都不写、不改、不删。`pointer-preview.json` 只给 E 步本地预检用，**不上传**，也不在 `plan.json` 里。
- **不删除、不移动、不改名 `F:\PoseHub-v3\runs\` 下任何已有东西**（含 `$R` 本身）；`F:\PoseHub-v3\app-pack\r2-v32` 及更早目录不动；R2 上已有对象（旧成片 / 语音 / 轨道、`pack/r2-v14`…`pack/r2-v32`、plans、plan-voice）一律不动。
- **只导出、只上传 breaking-airflare**（`$P\media\` 下只能有 `breaking-airflare\r2-v33\` 的 3 个成片 + build 写的 1 个轨道；build 会拒绝多出来的）。不合成任何语音、计划口播，不发 plans。
- **整机同时只跑这一个任务**；有人派别的渲染 / 上传，回复「AF r2-v33 占用中」。
- 不合并 PR、不推任何分支、不打 tag、不发 Release、不提审、不上架、不 force、不改任何仓库代码，不碰 SDK / Flare / Hip 仓库（E 步只建临时 SDK worktree，只读，只放两个测试文件）。
- **F 步一旦开始上传（`$W\upload.log` 里有任何一条 PUT），就不准再重跑导出或 D（build）**：重跑会生成不同字节。若 F 开始后发现需要重跑：停下回报，**不覆盖任何已传对象**，等指示。

## A. 准备（渲染已完成 + Git 基线对齐 + 自测 + 线上只读快照）
```powershell
cd $H
git status --porcelain --untracked-files=no      # 必须没有输出，否则停下回报
git fetch origin
git checkout --detach origin/codex/airflare-r2-v33-publish
git log --oneline -1                             # 回报这一行
git rev-parse HEAD                               # 必须 = 派卡消息里的 40 位，否则停下
git rev-parse origin/codex/airflare-r2-v33-publish     # 必须同上（本地 = 远端）
git merge-base --is-ancestor c0234a50279ba6815e7342a9f808a47f66d722d2 HEAD; echo $LASTEXITCODE      # 必须 0（r2-v32 发布分支，含 Windows UTF-8 修复）
$C = git rev-parse HEAD
New-Item -ItemType Directory -Force $W | Out-Null
python tools/airflare-r2-v33/publish/test_publish.py                     # 最后一行 {"passed": N, "total": N, "failed": []}，N 见派卡消息；退出码 0（只用本机临时目录，不联网）
python tools/airflare-r2-v33/publish/render_check.py $R                  # 退出码 0，"ok": true、loopFrames 330、cover 184（同 RENDER 卡 C 步）
python tools/airflare-r2-v33/publish/verify_r2_v33.py snapshot "$W\channels-before.json"
```
- 若渲染卡用的是更早的提交：`render_check` 仍必须通过（渲染脚本与轨道 SHA 写死，build 会再核一次）；不通过就停下回报。
- snapshot 最后一行必须 `"ok": true`、`packs` = dev / beta / stable 都 `r2-v32`、`plans` 都 `flare-plans-r5`、`r2v33Status` 404、`r2v34Status` 404、
  `r2v32Catalog` = 200 / 6300131 / `1d992334622b`、`plansR5` 200、`planVoiceR4` 200。它把三个指针原文存进 `$W\channels-before.json`（G 步核对用，存了就不要动它）。不是 `"ok": true`：停下回报。
- `$P` 不应已存在（中断后续跑例外）；已存在就停下回报，不要删、不要改名。F 盘剩余不少于 2 GB。
- python 不叫 `python` 时先 `$env:PYTHON='<python.exe 路径>'`，下面的 `python` 都换成该路径；ffmpeg、ffprobe 在 PATH（与 r2-v32 同一环境）。

回报：`git log --oneline -1` 原文、merge-base 退出码、test_publish 最后一行、render_check 最后一行、snapshot 最后一行、F 盘剩余 GB。

## B. 导出（不渲染；只 1 个动作）
用与 r2-v18…r2-v32 **同一个生产导出器、同一套参数**（x264 crf27 slow，720×1440 yuv420p，rgb 在上、alpha 在下；cover 640 webp、thumbnail 192 webp、质量 80），只换输入、版本号和名单：
- 名单（**只 1 个**）：`breaking-airflare`；输入：`$R\packages\breaking-airflare\v5-toon\`；
- 输出（共 3 个文件）：`$P\media\breaking-airflare\r2-v33\breaking-airflare.rgb-alpha.mp4`、`.cover.alpha.webp`、`.thumbnail.alpha.webp`；
- 已存在且非空的输出跳过；x264 报 malloc / 内存错误：线程 1 重试一次，仍失败停下；缺 `$R\packages\breaking-airflare\package.json` 或 `v5-toon` 成片：停下回报。
- 轨道文件**不要**自己放：D 步 build 会把 r9f 原字节写到 `$P\media\breaking-airflare\r2-v33\breaking-airflare.track.json`。

回报：导出文件数（应 3）、失败数、成片时长（应约 11.00 s）。

## C. 语音 / 计划口播 —— 本批**没有**这一步
AF 训练说明待补，不配语音；plans 与计划口播沿用 flare-plans-r5 / flare-plan-voice-r4。**不要跑任何语音合成脚本**，直接做 D。

## D. 生成 r2-v33 目录 + 本地核对 + 线上空号核对
```powershell
python tools/airflare-r2-v33/publish/build_r2_v33.py --out $P --source-commit $C --render-root $R --media-root $P
python tools/airflare-r2-v33/publish/verify_r2_v33.py local  "$P\catalog.json" --media-root $P
python tools/airflare-r2-v33/publish/verify_r2_v33.py absent "$P\catalog.json" --plan "$P\plan.json"
(Get-FileHash -Algorithm SHA256 "$P\catalog.json").Hash.ToLower(); (Get-Item "$P\catalog.json").Length
(Get-FileHash -Algorithm SHA256 "$P\catalog\catalog.json").Hash.ToLower(); (Get-Item "$P\catalog\catalog.json").Length
(Get-FileHash -Algorithm SHA256 "$P\media\breaking-airflare\r2-v33\breaking-airflare.track.json").Hash.ToLower()
Test-Path "$P\channels"; Test-Path "$P\plans"    # 都必须 False
```
- build 退出码 0，最后一行 `"ok": true`、`problemCount` 0、`uploadFiles` 8、`mediaFiles` 3、`trackFiles` 1、`replaced` 1、`untouched` 299、
  `rhythm` = `{"frames": 330, "durationSeconds": 11.0, "coverFrame": 184}`、`track` = `{"bytes": 686997, "sha256": "5cdead11…", "frames": 661}`、
  `plans` = `{"version": "flare-plans-r5", "kept": true, "bytes": 40530, "sha256": "319e497a…"}`、`semantic.sha256` = `562bdf67…`（semantic catalog 原样）。
  它核：母帧 complete、v5-toon、profile v5、1080 / 30 fps、`loopFrames` 330、`v5.anim` 120 / 661 / 2 / 330、封面 184（`v5.cover` 与成片包 `keyframes.peak`）、母帧 recipe = r9f 轨道 SHA；
  轨道 = r9f 原字节、V5 骨架 20 关节、单位四元数；13 个标记帧号合法（循环角度落在第 2 圈）；分段 5 个 phaseKey、中英名、8 段首尾相接、封面在段内；
  299 个动作逐字节不变、AF 只改允许字段、状态标志不变；plans r5 里每个 drill 都在 r2-v33 AI catalog。不是 0：停下，回报 build 输出原文（前 50 行）和 `$P\report.json` 里 `problems`。
- 第一个 Get-FileHash 必须 = build 最后一行 `catalog.sha256`，字节数 = `catalog.bytes`（约 6.30 MB）；第二个 = `562bdf67747c37f0f3c77ee3c7d8974e542b417838f7bab1d8d012e11add975a` / 389838；第三个 = `5cdead11b0a3d8614b885350292c6cef121994399c758a322e6bdebd785c1351`。
- verify local 退出码 0（`checked` 4 = 3 成片 + 1 轨道）；verify absent 退出码 0（`checked` 8 = 8 个对象键线上都还不存在）。不是 0：停下回报最后一行 JSON，不上传。
- **F 步开始后不准再跑 build**。

回报：build 最后一行 JSON（含 `notes`、`window`）；两个 verify 的最后一行 JSON；三组 Get-FileHash 值与字节数。

## E. 本地 SDK 预检（上传前；目录六版 + plans 四版）
在 ugk-3d-pose-sdk 仓库建六个临时 worktree（先 `git fetch origin --tags`；`git fetch origin e43d38323f35d9b3b70d741a922a711e9ecba78e`）：
```powershell
$S = "<ugk-3d-pose-sdk 仓库目录>"
cd $S
git fetch origin --tags; git fetch origin e43d38323f35d9b3b70d741a922a711e9ecba78e
$T = [ordered]@{ '0.8.0'="$S-af33-080"; '1.0.1'="$S-af33-101"; '1.0.2'="$S-af33-102"; '1.0.3'="$S-af33-103"; '1.0.3-detail'="$S-af33-103d"; '1.0.4'="$S-af33-104" }
git worktree add --detach $T['0.8.0']        036b5fcdc8bbe3e7ed13e629accf2287c3004ad8
git worktree add --detach $T['1.0.1']        85b57fda632f1f25eb94514d44e00e214cf9f7f5
git worktree add --detach $T['1.0.2']        e23f3ba0eee763fa5fd00ac4b27ca177480a7d1b
git worktree add --detach $T['1.0.3']        5570c93b1fd1573f59a18611ae2ffee3b482e860
git worktree add --detach $T['1.0.3-detail'] e43d38323f35d9b3b70d741a922a711e9ecba78e
git worktree add --detach $T['1.0.4']        bc1055e8ef179110f014113dacee63657f9e0bc6
$env:AF33_MODE='local'; $env:AF33_PACK_DIR=$P; $env:AF33_BASE_DIR=$BD; $env:AF33_PLANS_DIR=$PD
foreach ($ver in $T.Keys) {
  Copy-Item "$H\tools\airflare-r2-v33\publish\af33_preflight_test.dart" "$($T[$ver])\packages\ugk_trainer_runtime\test\"
  if ($ver -notin @('0.8.0','1.0.1')) { Copy-Item "$H\tools\airflare-r2-v33\publish\plans33_preflight_test.dart" "$($T[$ver])\packages\ugk_trainer_runtime\test\" }
  Push-Location "$($T[$ver])\packages\ugk_trainer_runtime"; flutter pub get
  $o = flutter test test/af33_preflight_test.dart 2>&1 | Out-String; $x = $LASTEXITCODE
  ($o + "`nFLUTTER_EXIT $x`n") | Set-Content -Encoding UTF8 "$W\local-$ver.log"
  if ($ver -notin @('0.8.0','1.0.1')) {
    $o = flutter test test/plans33_preflight_test.dart 2>&1 | Out-String; $x = $LASTEXITCODE
    ($o + "`nFLUTTER_EXIT $x`n") | Set-Content -Encoding UTF8 "$W\local-plans-$ver.log"
  }
  Pop-Location
}
cd $H
```
（只读本地文件，不联网、不读不写线上指针。）十个日志都必须有 `All tests passed`、`FLUTTER_EXIT 0`。
- 六个 `AF33_PREFLIGHT` 行：`sdk` 依次 0.8.0 / 1.0.1 / 1.0.2 / 1.0.3 / 1.0.3 / 1.0.3（临时锁与 1.0.4 也报 1.0.3）、`mode` local、`outcome` updated、`localPack` r2-v32、`pack` r2-v33、
  `catalogSha256` = D 步值、`actions` 300、`changedActions` ["breaking-airflare"]、`untouchedFieldDiff` 0、`fixFieldsOutsideAllowed` []、`newMediaFiles` 3、`badMediaFiles` 0、
  `semanticComplete` 299、`pending` ["breaking-airflare"]、`voiceGuideActions` 299、`noVoiceGuide` ["breaking-airflare"]、`guideSentences` = `baseGuideSentences`、`missingClips` 0、`textMismatch` 0、
  `aiCatalogProblems` 0、`aiHasAf` false、`trackRevision` r9f、`trackFileOk` true、`trackFrames` 661、`startMarkers` 5、`loopAngleMarkers` 8、`markersMatch` true、
  `segmentPhases` 5、`segmentCount` 8、`segmentsMatch` true、`problems` []。（1.0.2 起 `events` 里多一条 `plans.updated`，属正常；`unrouted` 应为 []。）
- 四个 `PLANS33_PREFLIGHT` 行（1.0.2 / 1.0.3 / 1.0.3-detail / 1.0.4）：`outcome` updated、`events` 含 `plans.updated`、`pointerPlans` / `plansVersion` flare-plans-r5、`plansSha256` 319e497a…、`minCatalogPack` r2-v31、
  `warmupItems` 25、`sections` {"stretch":18,"activation":7}、`unknownDrills` []、`voiceFiles` 185、`newVoiceClips` 4 条、`newVoiceMissing` []、`fixCueMatchesCatalog` true、`r2v30Snapshot` null、`problems` []。
任一不通过：停下，原样回报那一整行和报错，**不上传**（临时 worktree 先留着，等指示）。

清理（预检全部通过后马上做）：每个 worktree 先看改动，只允许 ` M …analysis_options.yaml`、`?? packages/ugk_trainer_runtime/test/af33_preflight_test.dart`、
`?? packages/ugk_trainer_runtime/test/plans33_preflight_test.dart`（后者只在 1.0.2 起的四个）；`pubspec.lock` 出现 M 或多一处都停下回报、不删：
```powershell
foreach ($ver in $T.Keys) { "== $ver"; git -C $T[$ver] status --porcelain }
cd $S; foreach ($ver in $T.Keys) { git worktree remove --force $T[$ver] }; git worktree prune; git worktree list; cd $H
```
回报：六行 `AF33_PREFLIGHT` + 四行 `PLANS33_PREFLIGHT`（每个日志摘一行，原样）；六个 worktree 的 `status --porcelain` 原文；`git worktree list` 原文。

## F. 上传（限速、可续跑、只追加，共 8 个对象）
**先查上传脚本**：
```powershell
python -m py_compile <你的上传脚本路径>; echo $LASTEXITCODE                 # 必须 0
python -m pyflakes <你的上传脚本路径>                                       # 装了就跑：不能有 "undefined name"；没装就跳过并回报「无 pyflakes」
Select-String -Path <你的上传脚本路径> -Pattern '^\s*(import|from)\s'       # 回报原文（用到 re. 就必须有 import re）
```
然后用与 r2-v18…r2-v32 相同的上传方式，按 `$P\plan.json` 的顺序逐条处理，一次一个对象，不并发（3 个成片 → 1 个轨道 → 最后 4 个 `pack/r2-v33/` 目录文件，共 8）：
- 先 HEAD/GET 该 objectKey：不存在（404）→ 上传（Content-Type 用条目里的 `contentType`：成片 `video/mp4` / `image/webp`，轨道与目录 `application/json`），再回读核验字节数和 SHA-256 与清单一致；
- 已存在且字节数和 SHA-256 一致 → 记为通过，跳过；**已存在但不一致 → 停下，原样回报该 objectKey，不覆盖**；
- objectKey 不以 `pack/r2-v1/media/breaking-airflare/r2-v33/` 或 `pack/r2-v33/` 开头（尤其 `pack/channels/`、`pack/r2-v1/media/breaking-airflare/r2-v30/`、`pack/r2-v1/voice/`、`pack/r2-v1/plans/`、`pack/r2-v1/plan-voice/`）→ 停下回报；
- HTTP 429 / 5xx、IncompleteRead、连接被重置、超时、读到的字节数与 Content-Length 不符：等 2、4、8、16、32、60 秒重试，最多 6 次，**只重读、不重传、不覆盖**；都失败停下回报；
- 每个对象之间间隔 0.2 秒；日志写 `$W\upload.log`；User-Agent 用 `curl/8.5.0` 或与以前相同的（Python 默认值会被 Cloudflare 403）。
- 中断后续跑：**只重跑本步**；已存在且一致的跳过。若续跑时发现 `$P\plan.json` 的 SHA 与已传对象不一致（说明导出 / D 被重跑过）：停下回报，不覆盖。

回报：上传脚本检查三条的输出；新上传数 / 已存在跳过数 / 总 8。

## G. 线上核对（只读）
```powershell
python tools/airflare-r2-v33/publish/verify_r2_v33.py online   "$P\catalog.json" --plan "$P\plan.json"
python tools/airflare-r2-v33/publish/verify_r2_v33.py channels "$P\catalog.json" --before "$W\channels-before.json"
curl.exe -s -o NUL -w "%{http_code} %{size_download}`n" https://media.uuugk.win/pack/r2-v33/catalog.json                                                     # 200 与 D 步字节数
curl.exe -s -o NUL -w "%{http_code} %{size_download}`n" https://media.uuugk.win/pack/r2-v1/media/breaking-airflare/r2-v33/breaking-airflare.track.json         # 200 686997
curl.exe -s -o NUL -w "%{http_code} %{size_download}`n" https://media.uuugk.win/pack/r2-v1/media/breaking-airflare/r2-v30/breaking-airflare.track.json         # 200 635671（r7 旧轨道仍在，没动）
```
1. online 退出码必须 0（`checked` 28 = 新上传 8 + plans r5 与口播清单 r4 各 1 + 抽查 6 个未改动作 18 个旧成片，`failed` 0）。
2. channels 退出码必须 0：三个指针与 A 步原文逐字相同（都 r2-v32）。不同：停下，原样回报，**不要改指针**。
3. Pose-Hub 工作树保持在本卡提交不动；`$R`、`$P`、`$W` 全部保留。

回报：五条命令的最后一行原文。

## H. 最终回报（话题内 @hark-sk）
「AF r2-v33 已上传（只换 breaking-airflare：r9f 轨道 + 标记 + 分段 + 新成片），指针未动」+ `$P\report.json` 里 `catalog.sha256` / `catalog.bytes`（**下一张指针卡要用这两个值**）
+ `semantic.sha256` / `semantic.bytes` + `rhythm.after` + `window` + `notes` + 上传对象数（新传 / 跳过 / 总 8）+ online 最后一行 + channels 最后一行 + 临时 worktree 已删 + 总耗时。

## 续跑规则（速查）
| 中断在 | 怎么续 |
|---|---|
| A | 从 `cd $H` 起重跑（`$W` 已存在不算错；`channels-before.json` 已存在时 snapshot 会拒绝覆盖 —— **不要删它**，直接进 B） |
| B | 导出器原命令重跑，已存在且非空的跳过 |
| D | build 可重跑（覆盖 `$P` 里的目录文件，目录 SHA 会变，E 步要重跑；轨道文件已在且字节相同就不动）；verify 只读（**F 开始后禁止重跑 build**） |
| E | 只读，可重跑；清理前必须先核 `status --porcelain` |
| F | 只重跑本步：已存在且一致的跳过，不覆盖；不一致停下 |
| G | 只读，可重跑 |

## 附：脚本与文件（本分支 `tools/airflare-r2-v33/`）
| 文件 | 作用 |
|---|---|
| `render-airflare-r9f.mjs` | 渲染（上一张卡）：r2-v30 的 render-airflare.mjs 改 5 处（r9f 轨道、330 帧、封面 184、QA 分支、AF 专用页 + 裆部两层 r7 + v3.1） |
| `page/`（move-airflare.html/.js、crotchfix.js、crotchfix-v31.js、SOURCE.md） | AF 专用渲染页 + 预览原字节的两层裆部修正（只给 breaking-airflare） |
| `publish/airflare-r9f-fields.json` | AF 名称、r9f 轨道来源 / SHA、13 个标记帧号、segments（5 段 phaseKey、中英名、8 段帧号）、封面选择 |
| `publish/build_r2_v33.py` | D 步生成 r2-v33 目录（只换 breaking-airflare）、轨道对象、plan.json（8 个）、pointer-preview.json（不上传）；逐字段核对；不生成任何 channels / plans |
| `publish/verify_r2_v33.py` | snapshot / --dry-run / local / absent / online / channels 核对（只读） |
| `publish/render_check.py` | 渲染输出核对（RENDER 卡 C 步、本卡 A 步；与 build 同一套条件） |
| `publish/af33_preflight_test.dart` | E 步目录预检（六版，含轨道 / 标记 / 分段）、指针卡线上预检 |
| `publish/plans33_preflight_test.dart` | E 步 plans 预检（1.0.2 起四版；plans r5 + r2-v33）、指针卡线上预检 |
| `publish/af33_catalog_check.dart` | 纯 Dart 目录 + 计划核对（不需要 Flutter 引擎；hark-sk 沙箱用它对六版 SDK 核过） |
| `publish/base-r2-v32/`、`publish/base-plans-r5/`、`publish/live-before/` | 线上 r2-v32 目录两份；线上 plans r5 与口播清单 r4；三个渠道切换前指针原字节（SHA 写死在脚本里） |
| `publish/make_fixture.py`、`publish/test_publish.py` | 沙箱端到端自测（夹具成片是纯色占位） |
| `publish/pointer_r2v33.py`、`publish/POINTER-R2-V33-DEV.md` | 下一张卡：只切 dev（beta / stable 以后另派） |
