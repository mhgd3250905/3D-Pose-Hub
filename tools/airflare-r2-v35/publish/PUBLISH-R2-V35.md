# 任务卡：Air Flare r2-v35 —— 导出 1 个动作（首页永续循环成片）+ 新 pack r2-v35 + 上传（**本卡不渲染、不切任何指针**；Windows 本机渲染机器人 Codex-3D-渲染 照抄）

依据：开哥本人 2026-11-29 19:13（主聊天，看过高清循环样片 airflare-loop-sample-r1）：「我觉得很棒，很不错，可以直接替换过去」。本批只到 dev（beta / stable 仍 r2-v32）。
本卡只做到「r2-v35 对象全部上传并线上核对」，**渠道指针一个都不写**（`pack/channels/dev.json` / `beta.json` / `stable.json`、`pack/channels/af-plans/*`）；
切指针是下一张卡 `POINTER-R2-V35-DEV.md`（同目录），由 hark-sk 看过本卡回报后再派。做法、红线照抄 r2-v34（`tools/airflare-r2-v34/publish/PUBLISH-R2-V34.md`），只换版本、名单、路径和数字。
**本批不渲染**：成片直接用开哥看过的那次样片渲染（`RENDER-AIRFLARE-LOOP-SAMPLE.md` 的输出目录），A 步 `render_check.py` 核它就是批准的那批母帧（成片包两个底色的 loop mp4 SHA = QA 分支 `qa/airflare-loop-sample` @8e152d75 里开哥看过的文件）。
**本批没有语音、没有新 plans、没有新静帧、不重传 AF 计划包**；新对象只有 3 个成片 + 1 个循环轨道 + 4 个目录文件。

只照抄下面的命令，不判断画面好坏，不改任何代码、配方、配置、文字。遇到本卡没写的情况：停下，把最后一行输出原文贴到话题里。
每做完一步（A–H）在派任务的那条飞书话题里回复并 @hark-sk，正文 = 「AF r2-v35 第 X 步」+ 该步要求回报的内容（原样，不加评价）。
**任何一步报错、退出码不对、或结果与本卡写的不一样，就停下，把完整报错原样回报，不要自己修、不要重试别的命令。**

## 固定值（仅供核对）
| 项 | 值 |
|---|---|
| 发布分支 | `codex/airflare-r2-v35-publish`（从 `codex/airflare-r2-v34-publish` @ `758cacf7` 开出，快进合入 `codex/airflare-loop-sample` @ `8dc6163f`，再只加 `tools/airflare-r2-v35/`） |
| 渲染（不重渲） | 样片渲染目录 `$R` = `F:\PoseHub-v3\runs\2026-11-29_airflare-loop-sample`（派卡消息确认）：`render-airflare-loop.mjs` @8dc6163f，定稿身体同 r2-v34；循环轨道 `tools/airflare-loop/breaking-airflare-r9f-loop.json` 262,571 B `a92269893eee…`（r9f 轨道帧 246–493 两圈）；成片 124 帧 0.5x（4.13 s）、封面视频帧 61（= 循环帧 122 = r9f f368）。QA 1 遍 mp4：light 500,160 B `914edc3b1c9d…`、dark 442,636 B `441cc0092d50…` |
| 换的动作 | `breaking-airflare`：`files` 换 `media/breaking-airflare/r2-v35/` 新成片；`rhythm` frames 124 / durationSeconds 4.1333 / coverFrame 61；`motionTrack` 只在最后加 `loop`（循环轨道收据）；r9f 全长轨道 / 13 个标记 / 分段 / 5 张阶段封面 / 首启图 / phases / videoMapping 一个字节不改（仍是 r2-v33 / r2-v34 的对象，**不重传**） |
| 线上基线 | `pack/r2-v34/catalog.json` 6,307,246 B，SHA `2d3a2b2aabb3bf8b7258f276a6d17c25888a40dba52178ed91c917a3cd38608a`；`catalog/catalog.json` 389,838 B `562bdf67…`（= 本分支 `base-r2-v34/`）；plans `flare-plans-r5` 40,530 B `319e497a…`、口播清单 `flare-plan-voice-r4` 191,599 B `4d237b25…`（= `base-plans-r5/`）；AF 计划包 `af-plans-r1` 111,351 B `650c5621…`（沿用） |
| 指针（2026-11-29 19:20 hark-sk 读，= `live-before/`） | dev = r2-v34 + flare-plans-r5 `31448a11cea6a26c4b2e163b398a744435a82412289b02c1f2a5de722f724586`；beta / stable = r2-v32 + flare-plans-r5 `ed8e644378593185718e94602f70bcff128fb9785070358bb013711eccd6bfbd`；`pack/channels/af-plans/dev.json` = r2-v34 + af-plans-r1 `1b0e8d089c02ed67dd9dc412c7024fb5e00f034ede75e8c77632c09c82bcc87b`；`af-plans/beta`、`stable` **404**；`pack/r2-v35`、`pack/r2-v36` 404。**本卡结束时必须还是这样**（除本卡上传的 8 个对象） |
| SDK 预检 | 目录六版：0.8.0 `036b5fcdc8bbe3e7ed13e629accf2287c3004ad8`；1.0.1 `85b57fda632f1f25eb94514d44e00e214cf9f7f5`；1.0.2 `e23f3ba0eee763fa5fd00ac4b27ca177480a7d1b`；1.0.3 `5570c93b1fd1573f59a18611ae2ffee3b482e860`；1.0.3-detail `e43d38323f35d9b3b70d741a922a711e9ecba78e`；1.0.4 `bc1055e8ef179110f014113dacee63657f9e0bc6`。Flare plans 四版：1.0.2 起。AF 计划包：只 1.0.4（= AirFlare-App 锁的 SDK） |

新对象键只追加，**共 8 个**：成片 3 + 循环轨道 1（`pack/r2-v1/media/breaking-airflare/r2-v35/`）+ 目录 `pack/r2-v35/` 4 个（`catalog.json`、`catalog/catalog.json`、`report.json`、`media-receipts.json`）。

## 路径
```powershell
$H = "E:\AII-3D\3D-Pose-Hub-worktrees\human-polish-v3-20261110"
$R = "<派卡消息里的样片渲染目录；应为 F:\PoseHub-v3\runs\2026-11-29_airflare-loop-sample>"
$P = "F:\PoseHub-v3\app-pack\r2-v35"
$W = "F:\PoseHub-v3\work\airflare-r2-v35-upload"
$BD = "$H\tools\airflare-r2-v35\publish\base-r2-v34"
$PD = "$H\tools\airflare-r2-v35\publish\base-plans-r5"
$TF = "$H\tools\v5\breaking\release\breaking-airflare-r9f.json"
```
（本卡 PowerShell 变量名两两不同且不只差大小写：`$H $R $P $W $BD $PD $TF $C $S $T $ver $o $x`。）

## 红线
- **不写任何渠道指针**：`pack/channels/dev.json`、`beta.json`、`stable.json`、`pack/channels/af-plans/*` 一个都不写、不改、不删。`pointer-preview.json` / `pointer-preview-af.json` / `$P\af-plans\` 只给 E 步本地预检用，**不上传**，也不在 `plan.json` 里。
- **不渲染**；`$R` 只读：**不删除、不移动、不改名 `F:\PoseHub-v3\runs\` 下任何已有东西**（含 `$R` 本身）；`F:\PoseHub-v3\app-pack\r2-v34` 及更早目录不动；R2 上已有对象（含 r2-v33 的 r9f 轨道、r2-v34 的成片 / 静帧、`pack/r2-v1/plans/*`）一律不动。
- **只导出、只上传 breaking-airflare**（`$P\media\` 下只能有 `breaking-airflare\r2-v35\` 的 3 个成片 + build 写的循环轨道；build 会拒绝多出来的）。不合成任何语音，不发 plans，不重传 AF 计划包。
- **整机同时只跑这一个任务**；有人派别的渲染 / 上传，回复「AF r2-v35 占用中」。
- 不合并 PR、不推任何分支、不打 tag、不发 Release、不提审、不上架、不 force、不改任何仓库代码，不碰 SDK / Flare / AirFlare-App 仓库（E 步只建临时 SDK worktree，只读，只放测试文件）。
- **F 步一旦开始上传（`$W\upload.log` 里有任何一条 PUT），就不准再重跑导出或 D（build）**。若 F 开始后发现需要重跑：停下回报，**不覆盖任何已传对象**，等指示。

## A. 准备（Git 基线对齐 + 自测 + 样片渲染目录核对 + 线上只读快照）
```powershell
cd $H
git status --porcelain --untracked-files=no      # 必须没有输出，否则停下回报
git fetch origin
git checkout --detach origin/codex/airflare-r2-v35-publish
git log --oneline -1                             # 回报这一行
git rev-parse HEAD                               # 必须 = 派卡消息里的 40 位，否则停下
git rev-parse origin/codex/airflare-r2-v35-publish     # 必须同上（本地 = 远端）
git merge-base --is-ancestor 8dc6163f066e731e367713e5991b62a9ee1a8425 HEAD; echo $LASTEXITCODE      # 必须 0
$C = git rev-parse HEAD
New-Item -ItemType Directory -Force $W | Out-Null
python tools/airflare-r2-v35/publish/test_publish.py                     # 最后一行 {"passed": N, "total": N, "failed": []}，N 见派卡消息；退出码 0
python tools/airflare-loop/test_loop.py                                  # 最后两行 "Ran 9 tests" 与 "OK"
python tools/airflare-r2-v35/publish/render_check.py $R                  # 退出码 0，"ok": true
python tools/airflare-r2-v35/publish/verify_r2_v35.py snapshot "$W\channels-before.json"
```
- render_check 最后一行必须 `"ok": true`、`loopFrames` 124、`cover` 61、`peak` 61、`recipe.sha256` `a92269893eee`、`approvedSampleMatch` true、`themeVideos` = `{"light": "914edc3b1c9d", "dark": "441cc0092d50"}`、
  `crotchfixApplied.frames` 124 且 `r7Frames` / `v31Frames` 都 > 0、`problems` []。**不是 `"ok": true`（例如目录被清理、母帧被重渲、成片包 SHA 不对）：停下回报整行，不要自己重渲**（hark-sk 决定是否派附录的备用重渲）。
- snapshot 最后一行必须 `"ok": true`、`packs` = dev `r2-v34` / beta `r2-v32` / stable `r2-v32` / af-dev `r2-v34`、`plans` = dev / beta / stable `flare-plans-r5`、af-dev `af-plans-r1`、
  `afOtherStatus` 两个 404、`r2v35Status` 404、`r2v36Status` 404、`loopKeyStatus` 404、`r2v34Catalog` = 200 / 6307246 / `2d3a2b2aabb3`、`reused` 10 个全是 200。它把四个指针原文存进 `$W\channels-before.json`（G 步核对用，存了就不要动它）。不是 `"ok": true`：停下回报。
- `$P` 不应已存在（中断后续跑例外）；已存在就停下回报。F 盘剩余不少于 2 GB。

回报：`git log --oneline -1` 原文、merge-base 退出码、test_publish / test_loop / render_check / snapshot 最后一行、F 盘剩余 GB。

## B. 导出（不渲染；只 1 个动作）
用与 r2-v18…r2-v34 **同一个生产导出器、同一套参数**（x264 crf27 slow，720×1440 yuv420p，rgb 在上、alpha 在下；cover 640 webp、thumbnail 192 webp、质量 80），只换输入、版本号和名单：
- 名单（**只 1 个**）：`breaking-airflare`；输入：`$R\packages\breaking-airflare\v5-toon\`（= 开哥看过的样片成片包，只读）；
- 输出（共 3 个文件）：`$P\media\breaking-airflare\r2-v35\breaking-airflare.rgb-alpha.mp4`、`.cover.alpha.webp`、`.thumbnail.alpha.webp`；
- 已存在且非空的输出跳过；x264 报 malloc / 内存错误：线程 1 重试一次，仍失败停下。
- 循环轨道**不要**自己放：D 步 build 会把仓库里的原字节写进 `$P\media\breaking-airflare\r2-v35\breaking-airflare.loop-track.json`。

回报：导出文件数（应 3）、失败数、成片时长（应约 4.13 s，124 帧）。

## C. 语音 / plans —— 本批**没有**这一步

## D. 生成 r2-v35 目录 + 本地核对 + 线上空号核对
```powershell
python tools/airflare-r2-v35/publish/build_r2_v35.py --out $P --source-commit $C --render-root $R --media-root $P
python tools/airflare-r2-v35/publish/verify_r2_v35.py local  "$P\catalog.json" --media-root $P
python tools/airflare-r2-v35/publish/verify_r2_v35.py absent "$P\catalog.json" --plan "$P\plan.json"
(Get-FileHash -Algorithm SHA256 "$P\catalog.json").Hash.ToLower(); (Get-Item "$P\catalog.json").Length
(Get-FileHash -Algorithm SHA256 "$P\catalog\catalog.json").Hash.ToLower(); (Get-Item "$P\catalog\catalog.json").Length
(Get-FileHash -Algorithm SHA256 "$P\media\breaking-airflare\r2-v35\breaking-airflare.loop-track.json").Hash.ToLower()
Test-Path "$P\channels"; Test-Path "$P\plans"    # 都必须 False
```
- build 退出码 0，最后一行 `"ok": true`、`problemCount` 0、`uploadFiles` 8、`mediaFiles` 3、`loopTrackFiles` 1、`replaced` 1、`untouched` 299、
  `rhythm` = `{"frames": 124, "durationSeconds": 4.1333, "coverFrame": 61}`、`track.kept` true、`loopTrack.objectKey` `pack/r2-v1/media/breaking-airflare/r2-v35/breaking-airflare.loop-track.json`、
  `approvedSampleMatch` true、`afPlans` = `{"version": "af-plans-r1", "bytes": 111351, "sha256": "650c5621…", "minCatalogPack": "r2-v34", "kept": true}`、`plans.version` flare-plans-r5、`semantic.sha256` `562bdf67…`。
  它核：样片渲染目录（同 A 步 render_check）、299 个动作逐字节不变、AF 只改允许字段、motionTrack 除最后加的 loop 外与 r2-v34 一字不差、循环轨道 = 仓库原字节、
  AF 计划包沿用且 min_catalog_pack r2-v34 ≤ r2-v35、plans r5 的 drill 都在 r2-v35 AI catalog。不是 0：停下，回报 build 输出原文（前 50 行）和 `$P\report.json` 里 `problems`。
- 第一个 Get-FileHash = build 最后一行 `catalog.sha256`、字节数 = `catalog.bytes`（约 6.31 MB）；第二个 = `562bdf67747c37f0f3c77ee3c7d8974e542b417838f7bab1d8d012e11add975a` / 389838；第三个 = `a92269893eee861232a5e2a2f36248b990e05318c1c620e6cd0f532f6b4735b1`。
- verify local 退出码 0（`checked` 5 = 3 成片 + 1 循环轨道 + 本地 AF 计划包）；verify absent 退出码 0（`checked` 8）。不是 0：停下回报最后一行 JSON，不上传。

回报：build 最后一行 JSON；两个 verify 的最后一行 JSON；三组 Get-FileHash 值与字节数。

## E. 本地 SDK 预检（上传前；目录六版 + Flare plans 四版 + AF 计划包一版）
```powershell
$S = "<ugk-3d-pose-sdk 仓库目录>"
cd $S
git fetch origin --tags; git fetch origin e43d38323f35d9b3b70d741a922a711e9ecba78e
$T = [ordered]@{ '0.8.0'="$S-af35-080"; '1.0.1'="$S-af35-101"; '1.0.2'="$S-af35-102"; '1.0.3'="$S-af35-103"; '1.0.3-detail'="$S-af35-103d"; '1.0.4'="$S-af35-104" }
git worktree add --detach $T['0.8.0']        036b5fcdc8bbe3e7ed13e629accf2287c3004ad8
git worktree add --detach $T['1.0.1']        85b57fda632f1f25eb94514d44e00e214cf9f7f5
git worktree add --detach $T['1.0.2']        e23f3ba0eee763fa5fd00ac4b27ca177480a7d1b
git worktree add --detach $T['1.0.3']        5570c93b1fd1573f59a18611ae2ffee3b482e860
git worktree add --detach $T['1.0.3-detail'] e43d38323f35d9b3b70d741a922a711e9ecba78e
git worktree add --detach $T['1.0.4']        bc1055e8ef179110f014113dacee63657f9e0bc6
$env:AF35_MODE='local'; $env:AF35_PACK_DIR=$P; $env:AF35_BASE_DIR=$BD; $env:AF35_PLANS_DIR=$PD; $env:AF35_TRACK_FILE=$TF
foreach ($ver in $T.Keys) {
  Copy-Item "$H\tools\airflare-r2-v35\publish\af35_preflight_test.dart" "$($T[$ver])\packages\ugk_trainer_runtime\test\"
  if ($ver -notin @('0.8.0','1.0.1')) { Copy-Item "$H\tools\airflare-r2-v35\publish\plans35_preflight_test.dart" "$($T[$ver])\packages\ugk_trainer_runtime\test\" }
  if ($ver -eq '1.0.4') { Copy-Item "$H\tools\airflare-r2-v35\publish\afplans35_preflight_test.dart" "$($T[$ver])\packages\ugk_trainer_runtime\test\" }
  Push-Location "$($T[$ver])\packages\ugk_trainer_runtime"; flutter pub get
  $o = flutter test test/af35_preflight_test.dart 2>&1 | Out-String; $x = $LASTEXITCODE
  ($o + "`nFLUTTER_EXIT $x`n") | Set-Content -Encoding UTF8 "$W\local-$ver.log"
  if ($ver -notin @('0.8.0','1.0.1')) {
    $o = flutter test test/plans35_preflight_test.dart 2>&1 | Out-String; $x = $LASTEXITCODE
    ($o + "`nFLUTTER_EXIT $x`n") | Set-Content -Encoding UTF8 "$W\local-plans-$ver.log"
  }
  if ($ver -eq '1.0.4') {
    $o = flutter test test/afplans35_preflight_test.dart 2>&1 | Out-String; $x = $LASTEXITCODE
    ($o + "`nFLUTTER_EXIT $x`n") | Set-Content -Encoding UTF8 "$W\local-afplans-$ver.log"
  }
  Pop-Location
}
cd $H
```
（只读本地文件，不联网、不读不写线上指针；沿用的 r2-v34 阶段封面 / 首启图在本地只核「描述 = r2-v34 原样」，字节在指针卡线上预检里下载核。）十一个日志都必须有 `All tests passed`、`FLUTTER_EXIT 0`。
- 六个 `AF35_PREFLIGHT` 行：`sdk` 依次 0.8.0 / 1.0.1 / 1.0.2 / 1.0.3 / 1.0.3 / 1.0.3、`mode` local、`outcome` updated、`localPack` r2-v34、`pack` r2-v35、`catalogSha256` = D 步值、`actions` 300、
  `changedActions` ["breaking-airflare"]、`untouchedFieldDiff` 0、`fixFieldsOutsideAllowed` []、`newMediaFiles` 3、`badMediaFiles` 0、`semanticComplete` 299、`pending` ["breaking-airflare"]、
  `guideSentences` = `baseGuideSentences`、`missingClips` 0、`textMismatch` 0、`aiCatalogProblems` 0、`aiHasAf` false、`trackRevision` r9f、`trackFileOk` true、`trackFrames` 661、`markersMatch` true、
  `segmentsMatch` true、`phaseCoverKeys` ["122","178","348","368","426"]、`phaseCoverFilesOk` 5、`onboardingFileOk` true、`loopTrackOk` true、`loopFileOk` true、`loopFrames` 248、
  `loopSourceRange` [246,493]、`videoFrames` 124、`coverFrame` 61、`problems` []。
- 四个 `PLANS35_PREFLIGHT` 行（1.0.2 起）：`outcome` updated、`events` 含 `plans.updated`、`pack` r2-v35、`pointerPlans` / `plansVersion` flare-plans-r5、`plansSha256` 319e497a…、`minCatalogPack` r2-v31、`warmupItems` 25、
  `unknownDrills` []、`voiceFiles` 185、`newVoiceMissing` []、`fixCueMatchesCatalog` true、`problems` []（与 r2-v34 相同判定）。
- 一个 `AFPLANS35_PREFLIGHT` 行（1.0.4）：`channelBase` `https://media.uuugk.win/pack/channels/af-plans/`、`outcome` updated、`events` 含 `plans.updated`、`pack` r2-v35、`pointerPlans` / `plansVersion` af-plans-r1、
  `plansApp` af-plans、`plansSha256` 650c5621…、`minCatalogPack` r2-v34、`planCount` 96、`requiredPlansMissing` []、`unknownDrills` []、`pendingWarmupTiers` null、`warmupTiers` ["af-warmup-t1:1","af-warmup:2","af-warmup-t3:3"]、`voiceFiles` 185、
  `olderCatalogBlocked` true（r2-v33 拦住）、`phaseCoverFilesOk` 5、`onboardingFileOk` true、`loopFileOk` true、`problems` []。
任一不通过：停下，原样回报那一整行和报错，**不上传**（临时 worktree 先留着，等指示）。

清理（预检全部通过后马上做）：每个 worktree 先看改动，只允许 ` M …analysis_options.yaml` 与本卡放进去的 `?? packages/ugk_trainer_runtime/test/<本卡 dart>`；`pubspec.lock` 出现 M 或多一处都停下回报、不删：
```powershell
foreach ($ver in $T.Keys) { "== $ver"; git -C $T[$ver] status --porcelain }
cd $S; foreach ($ver in $T.Keys) { git worktree remove --force $T[$ver] }; git worktree prune; git worktree list; cd $H
```
回报：六行 `AF35_PREFLIGHT` + 四行 `PLANS35_PREFLIGHT` + 一行 `AFPLANS35_PREFLIGHT`（每个日志摘一行，原样）；六个 worktree 的 `status --porcelain` 原文；`git worktree list` 原文。

## F. 上传（限速、可续跑、只追加，共 8 个对象）
**先查上传脚本**（同 r2-v34）：`python -m py_compile <脚本>`（必须 0）、`python -m pyflakes <脚本>`（装了就跑）、`Select-String -Path <脚本> -Pattern '^\s*(import|from)\s'`（回报原文）。
然后用与 r2-v18…r2-v34 相同的上传方式，按 `$P\plan.json` 的顺序逐条处理，一次一个对象，不并发（3 个成片 → 1 个循环轨道 → 最后 4 个 `pack/r2-v35/` 目录文件，共 8）：
- 先 HEAD/GET 该 objectKey：不存在（404）→ 上传（Content-Type 用条目里的 `contentType`：成片 `video/mp4`、cover / thumbnail `image/webp`、循环轨道与目录 `application/json`），再回读核验字节数和 SHA-256；
- 已存在且一致 → 记为通过，跳过；**已存在但不一致 → 停下，原样回报该 objectKey，不覆盖**；
- objectKey 不以 `pack/r2-v1/media/breaking-airflare/r2-v35/` 或 `pack/r2-v35/` 开头（尤其 `pack/channels/`、`pack/r2-v1/media/breaking-airflare/r2-v33/`、`…/r2-v34/`、`pack/r2-v1/plans/*`）→ 停下回报；
- HTTP 429 / 5xx、IncompleteRead、连接被重置、超时、字节数不符：等 2、4、8、16、32、60 秒重试，最多 6 次，**只重读、不重传、不覆盖**；都失败停下回报；
- 每个对象之间间隔 0.2 秒；日志写 `$W\upload.log`；User-Agent 用 `curl/8.5.0` 或与以前相同的。
- 中断后续跑：**只重跑本步**；已存在且一致的跳过。

回报：上传脚本检查三条的输出；新上传数 / 已存在跳过数 / 总 8。

## G. 线上核对（只读）
```powershell
python tools/airflare-r2-v35/publish/verify_r2_v35.py online   "$P\catalog.json" --plan "$P\plan.json"
python tools/airflare-r2-v35/publish/verify_r2_v35.py channels "$P\catalog.json" --before "$W\channels-before.json"
curl.exe -s -o NUL -w "%{http_code} %{size_download}`n" https://media.uuugk.win/pack/r2-v35/catalog.json                                                   # 200 与 D 步字节数
curl.exe -s -o NUL -w "%{http_code} %{size_download}`n" https://media.uuugk.win/pack/r2-v1/media/breaking-airflare/r2-v35/breaking-airflare.loop-track.json   # 200 262571
curl.exe -s -o NUL -w "%{http_code} %{size_download}`n" https://media.uuugk.win/pack/r2-v1/media/breaking-airflare/r2-v33/breaking-airflare.track.json        # 200 686997（r9f 轨道仍在，没动）
curl.exe -s -o NUL -w "%{http_code}`n" https://media.uuugk.win/pack/channels/af-plans/beta.json                                                              # 404
```
1. online 退出码必须 0（`checked` 36 = 新上传 8 + 沿用 plans r5 / 口播清单 r4 / r9f 轨道 / af-plans-r1 4 个 + r2-v34 阶段封面与首启图 6 + 抽查 6 个未改动作 18 个旧成片，`failed` 0）。
2. channels 退出码必须 0（`checked` 6）：dev / beta / stable / af-plans/dev 四个指针与 A 步原文逐字相同（dev r2-v34、beta / stable r2-v32、af-dev r2-v34），af-plans/beta、stable 仍 404。不同：停下，原样回报，**不要改指针**。

回报：六条命令的最后一行原文。

## H. 最终回报（话题内 @hark-sk）
「AF r2-v35 已上传（只换 breaking-airflare：首页永续循环成片 + 循环轨道 motionTrack.loop），指针未动」+ `$P\report.json` 里 `catalog.sha256` / `catalog.bytes`（**下一张指针卡要用这两个值**）
+ `semantic.sha256` / `semantic.bytes` + `loopTrack` + `rhythm.after` + `window` + `render.approvedSampleMatch` + 上传对象数（新传 / 跳过 / 总 8）+ online / channels 最后一行 + 临时 worktree 已删 + 总耗时。

## 续跑规则（速查）
| 中断在 | 怎么续 |
|---|---|
| A | 从 `cd $H` 起重跑（`channels-before.json` 已存在时 snapshot 会拒绝覆盖 —— **不要删它**，直接进 B） |
| B | 导出器原命令重跑，已存在且非空的跳过 |
| D | build 可重跑（目录 SHA 会变，E 步要重跑；循环轨道已在且字节相同就不动，不同就停）；verify 只读（**F 开始后禁止重跑 build**） |
| E | 只读，可重跑；清理前必须先核 `status --porcelain` |
| F | 只重跑本步：已存在且一致的跳过，不覆盖；不一致停下 |
| G | 只读，可重跑 |

## 附录：备用重渲（**只有 hark-sk 另行派发时才做**；A 步 render_check 不过不等于自动重渲）
样片渲染目录不能用时（被清理 / 半成品 / 母帧被动过），hark-sk 会在派卡消息里写明「走附录」并给新目录 `$R`（例如 `F:\PoseHub-v3\runs\2026-11-29_airflare-loop-r2v35`，必须不存在）：
```powershell
node tools/airflare-loop/render-airflare-loop.mjs --out $R --probe-only
node tools/airflare-loop/render-airflare-loop.mjs --out $R --no-push
python tools/airflare-r2-v35/publish/render_check.py $R --allow-rerender
```
同一脚本、同一定稿身体、同一 1080 / 30 设置（= 样片卡 B 步，只多 `--no-push`，不推 QA 分支）；退出码规则同 `RENDER-AIRFLARE-LOOP-SAMPLE.md` B 步。之后 D 步 build 命令末尾加 `--allow-rerender`，其余照本卡。
重渲的字节与开哥看过的样片不会逐字节相同（`approvedSampleMatch` false），所以要 hark-sk 先看过重渲 QA 再派 B 步。

## 附：脚本与文件（本分支 `tools/airflare-r2-v35/`）
| 文件 | 作用 |
|---|---|
| `publish/airflare-r2v35-fields.json` | 批准依据、样片渲染与 QA SHA、循环轨道、成片 / 封面选择、定稿身体（= r2-v34）、目录字段约定、AF 计划包沿用 |
| `publish/build_r2_v35.py` | D 步：生成 r2-v35 目录、写循环轨道、plan.json（8）、两个指针预览（不上传）；逐字段核对 |
| `publish/render_check.py` | A 步：样片渲染目录核对（= build 的 master_checks） |
| `publish/verify_r2_v35.py` | snapshot / --dry-run / local / absent / online / channels 核对（只读） |
| `publish/af35_preflight_test.dart`、`plans35_preflight_test.dart`、`afplans35_preflight_test.dart` | E 步与指针卡的 SDK 预检（flutter test） |
| `publish/af35_catalog_check.dart`、`publish/sandbox/af35plans_sdk_check.dart` | 纯 Dart 核对（hark-sk 沙箱对六版 SDK / bc1055e8 计划解析器核过） |
| `publish/base-r2-v34/`、`base-plans-r5/`、`live-before/` | 线上 r2-v34 目录两份；plans r5 与口播清单 r4；四个渠道指针切换前原字节 |
| `publish/make_fixture.py`、`test_publish.py` | 沙箱端到端自测（夹具成片是占位） |
| `publish/pointer_r2v35.py`、`POINTER-R2-V35-DEV.md` | 下一张卡：切共享 dev + AF dev 指针（两个都 If-Match 覆盖） |
