# 任务卡：Air Flare r2-v34 —— 导出 1 个动作 + 新 pack r2-v34 + AF 计划包 af-plans-r1 + 上传（**本卡不切任何指针**；Windows 本机渲染机器人 Codex-3D-渲染 照抄）

依据：hark-mhgd 2026-11-29 16:00 / 16:18（开哥 15:26 把 AF 统筹交给 Hark；AF 相关由 mhgd 派的要求视同开哥授权，开哥本人 2026-11-27 23:42）。本批只到 dev。
本卡只做到「r2-v34 对象 + AF 计划包全部上传并线上核对」，**四个渠道指针一个都不写**（`pack/channels/dev.json` / `beta.json` / `stable.json`，以及还不存在的 `pack/channels/af-plans/dev.json`）；
切指针是下一张卡 `POINTER-R2-V34-DEV.md`（同目录），由 hark-sk 看过本卡回报后再派。做法、红线照抄 r2-v33（`tools/airflare-r2-v33/publish/PUBLISH-R2-V33.md`），只换版本、名单、路径和数字。
**本批没有语音、没有计划口播、没有新 Flare plans**；新增的是 AF 自己的计划包（AF App 专用，Flare 不读）。

只照抄下面的命令，不判断画面好坏，不改任何代码、配方、配置、文字。遇到本卡没写的情况：停下，把最后一行输出原文贴到话题里。
每做完一步（A–H）在派任务的那条飞书话题里回复并 @hark-sk，正文 = 「AF r2-v34 第 X 步」+ 该步要求回报的内容（原样，不加评价）。
**任何一步报错、退出码不对、或结果与本卡写的不一样，就停下，把完整报错原样回报，不要自己修、不要重试别的命令。**

## 固定值（仅供核对）
| 项 | 值 |
|---|---|
| 发布分支 | `codex/airflare-r2-v34-publish`（从 `codex/airflare-r2-v33-publish` @ `1d689bdc` 开出；只加 `tools/airflare-r2-v34/`） |
| 渲染 | **上一张卡** `RENDER-AIRFLARE-R2V34.md` 的输出目录（派卡消息给 `$R`）：成片 330 帧 0.5x、封面视频帧 184；静帧 `$R\stills\breaking-airflare\` 6 个 webp。**本卡不渲染** |
| 换的动作 | `breaking-airflare`：`files` 换 `media/breaking-airflare/r2-v34/` 新成片（定稿身体）；`motionTrack` 只加 `phaseCovers`（键 "122" "178" "348" "368" "426"）与 `onboardingFigure`；轨道 / 标记 / 分段 / sourceRevision 不变（轨道仍是 r2-v33 对象 `pack/r2-v1/media/breaking-airflare/r2-v33/breaking-airflare.track.json`，**不重传**） |
| 线上基线 | `pack/r2-v33/catalog.json` 6,303,427 B，SHA `7e494348e4137f2a61f895bf4fa63c74ed0ffc12ede54b3ec41c49025192609f`；`catalog/catalog.json` 389,838 B `562bdf67…`（= 本分支 `base-r2-v33/`）；plans `flare-plans-r5` 40,530 B `319e497a…`、口播清单 `flare-plan-voice-r4` 191,599 B `4d237b25…`（= `base-plans-r5/`） |
| 指针（2026-11-29 16:02 hark-sk 读，= `live-before/`） | dev = r2-v33 + flare-plans-r5，`96391b177fd946073d25071780aa719d72813dd52393068a31af3f63ba3e091e`；beta / stable = r2-v32 + flare-plans-r5，`ed8e644378593185718e94602f70bcff128fb9785070358bb013711eccd6bfbd`；`pack/channels/af-plans/dev.json` **404**；`pack/r2-v34`、`pack/r2-v35`、`pack/r2-v1/plans/af-plans-r1/af-plans.json` 都 404。**本卡结束时必须还是这样**（除本卡上传的 14 个对象） |
| AF 计划包 | `af-plans-r1`：仓库 `tools/airflare-r2-v34/publish/af-plans-r1/af-plans.json` 111,351 B，SHA `650c5621c9764f7848498d1da85298b17d870801b05398d4bdaee3081928e4ae`（= AirFlare-App `codex/af-home-hub-r3` @`cad2a39a` 的 `af-local-plans.json` 原样 + SDK 头；96 个计划，热身三档 af-warmup-t1 / af-warmup / af-warmup-t3 都在 plans 里，没有 `pendingWarmupTiers`），上传到 `pack/r2-v1/plans/af-plans-r1/af-plans.json`；build 复制到 `$P\af-plans\af-plans-r1\af-plans.json` |
| SDK 预检 | 目录六版：0.8.0 `036b5fcdc8bbe3e7ed13e629accf2287c3004ad8`；1.0.1 `85b57fda632f1f25eb94514d44e00e214cf9f7f5`；1.0.2 `e23f3ba0eee763fa5fd00ac4b27ca177480a7d1b`；1.0.3 `5570c93b1fd1573f59a18611ae2ffee3b482e860`；1.0.3-detail `e43d38323f35d9b3b70d741a922a711e9ecba78e`；1.0.4 `bc1055e8ef179110f014113dacee63657f9e0bc6`。Flare plans 四版：1.0.2 起。AF 计划包：只 1.0.4（= AirFlare-App 锁的 SDK） |

新对象键只追加，**共 14 个**：成片 3 + 静帧 6（`pack/r2-v1/media/breaking-airflare/r2-v34/`）+ AF 计划包 1（`pack/r2-v1/plans/af-plans-r1/af-plans.json`）+ 目录 `pack/r2-v34/` 4 个（`catalog.json`、`catalog/catalog.json`、`report.json`、`media-receipts.json`）。

## 路径
```powershell
$H = "E:\AII-3D\3D-Pose-Hub-worktrees\human-polish-v3-20261110"
$R = "<派卡消息里的渲染输出目录（RENDER-AIRFLARE-R2V34 的 $R）>"
$P = "F:\PoseHub-v3\app-pack\r2-v34"
$W = "F:\PoseHub-v3\work\airflare-r2-v34-upload"
$BD = "$H\tools\airflare-r2-v34\publish\base-r2-v33"
$PD = "$H\tools\airflare-r2-v34\publish\base-plans-r5"
$TF = "$H\tools\v5\breaking\release\breaking-airflare-r9f.json"
```
（本卡 PowerShell 变量名两两不同且不只差大小写：`$H $R $P $W $BD $PD $TF $C $S $T $ver $o $x`。）

## 红线
- **不写任何渠道指针**：`pack/channels/dev.json`、`beta.json`、`stable.json`、`pack/channels/af-plans/*` 一个都不写、不改、不删。`pointer-preview.json` / `pointer-preview-af.json` 只给 E 步本地预检用，**不上传**，也不在 `plan.json` 里。
- **不删除、不移动、不改名 `F:\PoseHub-v3\runs\` 下任何已有东西**（含 `$R` 本身）；`F:\PoseHub-v3\app-pack\r2-v33` 及更早目录不动；R2 上已有对象（含 r2-v33 的 AF 轨道 / 成片、`pack/r2-v1/plans/flare-plans-*`）一律不动。
- **只导出、只上传 breaking-airflare 与 AF 计划包**（`$P\media\` 下只能有 `breaking-airflare\r2-v34\` 的 3 个成片 + build 拷的 6 个静帧；build 会拒绝多出来的）。不合成任何语音，不发 Flare plans。
- **整机同时只跑这一个任务**；有人派别的渲染 / 上传，回复「AF r2-v34 占用中」。
- 不合并 PR、不推任何分支、不打 tag、不发 Release、不提审、不上架、不 force、不改任何仓库代码，不碰 SDK / Flare / AirFlare-App 仓库（E 步只建临时 SDK worktree，只读，只放测试文件）。
- **F 步一旦开始上传（`$W\upload.log` 里有任何一条 PUT），就不准再重跑导出或 D（build）**。若 F 开始后发现需要重跑：停下回报，**不覆盖任何已传对象**，等指示。

## A. 准备（渲染已完成 + Git 基线对齐 + 自测 + 线上只读快照）
```powershell
cd $H
git status --porcelain --untracked-files=no      # 必须没有输出，否则停下回报
git fetch origin
git checkout --detach origin/codex/airflare-r2-v34-publish
git log --oneline -1                             # 回报这一行
git rev-parse HEAD                               # 必须 = 派卡消息里的 40 位，否则停下
git rev-parse origin/codex/airflare-r2-v34-publish     # 必须同上（本地 = 远端）
git merge-base --is-ancestor 1d689bdc08c0a25b7baa1d9f4e918485f5351269 HEAD; echo $LASTEXITCODE      # 必须 0
$C = git rev-parse HEAD
New-Item -ItemType Directory -Force $W | Out-Null
python tools/airflare-r2-v34/publish/test_publish.py                     # 最后一行 {"passed": N, "total": N, "failed": []}，N 见派卡消息；退出码 0
python tools/airflare-r2-v34/publish/make_af_plans.py --check            # "ok": true、sha256 650c5621c976…
python tools/airflare-r2-v34/publish/render_check.py $R                  # 退出码 0，"ok": true（同 RENDER 卡 C 步）
python tools/airflare-r2-v34/publish/verify_r2_v34.py snapshot "$W\channels-before.json"
```
- snapshot 最后一行必须 `"ok": true`、`packs` = dev `r2-v33` / beta `r2-v32` / stable `r2-v32`、`plans` 都 `flare-plans-r5`、`r2v34Status` 404、`r2v35Status` 404、`afPointerStatus` 404、`afPlansStatus` 404、
  `r2v33Catalog` = 200 / 6303427 / `7e494348e413`、`plansR5` 200、`planVoiceR4` 200。它把三个指针原文存进 `$W\channels-before.json`（G 步核对用，存了就不要动它）。不是 `"ok": true`：停下回报。
- `$P` 不应已存在（中断后续跑例外）；已存在就停下回报。F 盘剩余不少于 2 GB。
- 渲染在 `82691983` 出的 `$R` 照用：本卡只按内容核成片 / 静帧（render_check、build），不比渲染时的 HEAD；渲染依赖与 82691983 一字不差，渲染脚本只修了最后一行报告的 `${pdir}`（渲染全部完成后才报 ReferenceError、退出码 1，成片 / 静帧 / QA 推送不受影响），test_publish「render @82691983 accepted」一项核这一点。

回报：`git log --oneline -1` 原文、merge-base 退出码、test_publish / make_af_plans / render_check / snapshot 最后一行、F 盘剩余 GB。

## B. 导出（不渲染；只 1 个动作）
用与 r2-v18…r2-v33 **同一个生产导出器、同一套参数**（x264 crf27 slow，720×1440 yuv420p，rgb 在上、alpha 在下；cover 640 webp、thumbnail 192 webp、质量 80），只换输入、版本号和名单：
- 名单（**只 1 个**）：`breaking-airflare`；输入：`$R\packages\breaking-airflare\v5-toon\`；
- 输出（共 3 个文件）：`$P\media\breaking-airflare\r2-v34\breaking-airflare.rgb-alpha.mp4`、`.cover.alpha.webp`、`.thumbnail.alpha.webp`；
- 已存在且非空的输出跳过；x264 报 malloc / 内存错误：线程 1 重试一次，仍失败停下。
- 静帧与 AF 计划包**不要**自己放：D 步 build 会把 `$R\stills\breaking-airflare\` 的 6 个 webp 拷进 `$P\media\breaking-airflare\r2-v34\`、把 af-plans 写进 `$P\af-plans\`。

回报：导出文件数（应 3）、失败数、成片时长（应约 11.00 s）。

## C. 语音 / 计划口播 —— 本批**没有**这一步

## D. 生成 r2-v34 目录 + 本地核对 + 线上空号核对
```powershell
python tools/airflare-r2-v34/publish/build_r2_v34.py --out $P --source-commit $C --render-root $R --media-root $P
python tools/airflare-r2-v34/publish/verify_r2_v34.py local  "$P\catalog.json" --media-root $P
python tools/airflare-r2-v34/publish/verify_r2_v34.py absent "$P\catalog.json" --plan "$P\plan.json"
(Get-FileHash -Algorithm SHA256 "$P\catalog.json").Hash.ToLower(); (Get-Item "$P\catalog.json").Length
(Get-FileHash -Algorithm SHA256 "$P\catalog\catalog.json").Hash.ToLower(); (Get-Item "$P\catalog\catalog.json").Length
(Get-FileHash -Algorithm SHA256 "$P\af-plans\af-plans-r1\af-plans.json").Hash.ToLower()
Test-Path "$P\channels"; Test-Path "$P\plans"    # 都必须 False
```
- build 退出码 0，最后一行 `"ok": true`、`problemCount` 0、`uploadFiles` 14、`mediaFiles` 3、`stillFiles` 6、`afPlansFiles` 1、`trackFiles` 0、`replaced` 1、`untouched` 299、
  `rhythm` = `{"frames": 330, "durationSeconds": 11.0, "coverFrame": 184}`、`track.kept` true、`phaseCovers` 键 = "122" "178" "348" "368" "426"、
  `afPlans` = `{"objectKey": "pack/r2-v1/plans/af-plans-r1/af-plans.json", "bytes": 111351, "sha256": "650c5621…", "plans": 96}`、`plans.version` flare-plans-r5、`semantic.sha256` `562bdf67…`。
  它核：母帧 / 静帧清单记的身体 = 定稿身体 6 个文件 SHA、AF r2-v34 渲染页、裆部两层逐帧生效、封面 184；静帧 6 个尺寸 900×1000 透明、SHA = 清单、帧号 = 分段 coverFrame；
  299 个动作逐字节不变、AF 只改允许字段、motionTrack 除 phaseCovers / onboardingFigure 外与 r2-v33 一字不差；af-plans = AirFlare-App cad2a39 源文件重新生成的字节、引用的 drill 都在 r2-v34 AI catalog。
  不是 0：停下，回报 build 输出原文（前 50 行）和 `$P\report.json` 里 `problems`。
- 第一个 Get-FileHash = build 最后一行 `catalog.sha256`、字节数 = `catalog.bytes`（约 6.31 MB）；第二个 = `562bdf67747c37f0f3c77ee3c7d8974e542b417838f7bab1d8d012e11add975a` / 389838；第三个 = `650c5621c9764f7848498d1da85298b17d870801b05398d4bdaee3081928e4ae`。
- verify local 退出码 0（`checked` 10 = 3 成片 + 6 静帧 + 1 AF 计划包）；verify absent 退出码 0（`checked` 14）。不是 0：停下回报最后一行 JSON，不上传。

回报：build 最后一行 JSON；两个 verify 的最后一行 JSON；三组 Get-FileHash 值与字节数。

## E. 本地 SDK 预检（上传前；目录六版 + Flare plans 四版 + AF 计划包一版）
```powershell
$S = "<ugk-3d-pose-sdk 仓库目录>"
cd $S
git fetch origin --tags; git fetch origin e43d38323f35d9b3b70d741a922a711e9ecba78e
$T = [ordered]@{ '0.8.0'="$S-af34-080"; '1.0.1'="$S-af34-101"; '1.0.2'="$S-af34-102"; '1.0.3'="$S-af34-103"; '1.0.3-detail'="$S-af34-103d"; '1.0.4'="$S-af34-104" }
git worktree add --detach $T['0.8.0']        036b5fcdc8bbe3e7ed13e629accf2287c3004ad8
git worktree add --detach $T['1.0.1']        85b57fda632f1f25eb94514d44e00e214cf9f7f5
git worktree add --detach $T['1.0.2']        e23f3ba0eee763fa5fd00ac4b27ca177480a7d1b
git worktree add --detach $T['1.0.3']        5570c93b1fd1573f59a18611ae2ffee3b482e860
git worktree add --detach $T['1.0.3-detail'] e43d38323f35d9b3b70d741a922a711e9ecba78e
git worktree add --detach $T['1.0.4']        bc1055e8ef179110f014113dacee63657f9e0bc6
$env:AF34_MODE='local'; $env:AF34_PACK_DIR=$P; $env:AF34_BASE_DIR=$BD; $env:AF34_PLANS_DIR=$PD; $env:AF34_TRACK_FILE=$TF
foreach ($ver in $T.Keys) {
  Copy-Item "$H\tools\airflare-r2-v34\publish\af34_preflight_test.dart" "$($T[$ver])\packages\ugk_trainer_runtime\test\"
  if ($ver -notin @('0.8.0','1.0.1')) { Copy-Item "$H\tools\airflare-r2-v34\publish\plans34_preflight_test.dart" "$($T[$ver])\packages\ugk_trainer_runtime\test\" }
  if ($ver -eq '1.0.4') { Copy-Item "$H\tools\airflare-r2-v34\publish\afplans34_preflight_test.dart" "$($T[$ver])\packages\ugk_trainer_runtime\test\" }
  Push-Location "$($T[$ver])\packages\ugk_trainer_runtime"; flutter pub get
  $o = flutter test test/af34_preflight_test.dart 2>&1 | Out-String; $x = $LASTEXITCODE
  ($o + "`nFLUTTER_EXIT $x`n") | Set-Content -Encoding UTF8 "$W\local-$ver.log"
  if ($ver -notin @('0.8.0','1.0.1')) {
    $o = flutter test test/plans34_preflight_test.dart 2>&1 | Out-String; $x = $LASTEXITCODE
    ($o + "`nFLUTTER_EXIT $x`n") | Set-Content -Encoding UTF8 "$W\local-plans-$ver.log"
  }
  if ($ver -eq '1.0.4') {
    $o = flutter test test/afplans34_preflight_test.dart 2>&1 | Out-String; $x = $LASTEXITCODE
    ($o + "`nFLUTTER_EXIT $x`n") | Set-Content -Encoding UTF8 "$W\local-afplans-$ver.log"
  }
  Pop-Location
}
cd $H
```
（只读本地文件，不联网、不读不写线上指针。）十一个日志都必须有 `All tests passed`、`FLUTTER_EXIT 0`。
- 六个 `AF34_PREFLIGHT` 行：`sdk` 依次 0.8.0 / 1.0.1 / 1.0.2 / 1.0.3 / 1.0.3 / 1.0.3、`mode` local、`outcome` updated、`localPack` r2-v33、`pack` r2-v34、`catalogSha256` = D 步值、`actions` 300、
  `changedActions` ["breaking-airflare"]、`untouchedFieldDiff` 0、`fixFieldsOutsideAllowed` []、`newMediaFiles` 3、`badMediaFiles` 0、`semanticComplete` 299、`pending` ["breaking-airflare"]、
  `guideSentences` = `baseGuideSentences`、`missingClips` 0、`textMismatch` 0、`aiCatalogProblems` 0、`aiHasAf` false、`trackRevision` r9f、`trackFileOk` true、`trackFrames` 661、`markersMatch` true、
  `segmentsMatch` true、`phaseCoverKeys` ["122","178","348","368","426"]、`phaseCoverFilesOk` 5、`onboardingFileOk` true、`problems` []。
- 四个 `PLANS34_PREFLIGHT` 行（1.0.2 起）：`outcome` updated、`events` 含 `plans.updated`、`pointerPlans` / `plansVersion` flare-plans-r5、`plansSha256` 319e497a…、`minCatalogPack` r2-v31、`warmupItems` 25、
  `unknownDrills` []、`voiceFiles` 185、`newVoiceMissing` []、`fixCueMatchesCatalog` true、`problems` []（与 r2-v33 相同判定）。
- 一个 `AFPLANS34_PREFLIGHT` 行（1.0.4）：`channelBase` `https://media.uuugk.win/pack/channels/af-plans/`、`outcome` updated、`events` 含 `plans.updated`、`pack` r2-v34、`pointerPlans` / `plansVersion` af-plans-r1、
  `plansApp` af-plans、`plansSha256` 650c5621…、`minCatalogPack` r2-v34、`planCount` 96、`requiredPlansMissing` []、`unknownDrills` []、`pendingWarmupTiers` null、`warmupTiers` ["af-warmup-t1:1","af-warmup:2","af-warmup-t3:3"]、`voiceFiles` 185、
  `olderCatalogBlocked` true、`phaseCoverFilesOk` 5、`onboardingFileOk` true、`problems` []。
任一不通过：停下，原样回报那一整行和报错，**不上传**（临时 worktree 先留着，等指示）。

清理（预检全部通过后马上做）：每个 worktree 先看改动，只允许 ` M …analysis_options.yaml` 与本卡放进去的 `?? packages/ugk_trainer_runtime/test/<本卡 dart>`；`pubspec.lock` 出现 M 或多一处都停下回报、不删：
```powershell
foreach ($ver in $T.Keys) { "== $ver"; git -C $T[$ver] status --porcelain }
cd $S; foreach ($ver in $T.Keys) { git worktree remove --force $T[$ver] }; git worktree prune; git worktree list; cd $H
```
回报：六行 `AF34_PREFLIGHT` + 四行 `PLANS34_PREFLIGHT` + 一行 `AFPLANS34_PREFLIGHT`（每个日志摘一行，原样）；六个 worktree 的 `status --porcelain` 原文；`git worktree list` 原文。

## F. 上传（限速、可续跑、只追加，共 14 个对象）
**先查上传脚本**（同 r2-v33）：`python -m py_compile <脚本>`（必须 0）、`python -m pyflakes <脚本>`（装了就跑）、`Select-String -Path <脚本> -Pattern '^\s*(import|from)\s'`（回报原文）。
然后用与 r2-v18…r2-v33 相同的上传方式，按 `$P\plan.json` 的顺序逐条处理，一次一个对象，不并发（3 个成片 → 6 个静帧 → 1 个 AF 计划包 → 最后 4 个 `pack/r2-v34/` 目录文件，共 14）：
- 先 HEAD/GET 该 objectKey：不存在（404）→ 上传（Content-Type 用条目里的 `contentType`：成片 `video/mp4`、静帧 / cover / thumbnail `image/webp`、AF 计划包与目录 `application/json`），再回读核验字节数和 SHA-256；
- 已存在且一致 → 记为通过，跳过；**已存在但不一致 → 停下，原样回报该 objectKey，不覆盖**；
- objectKey 不以 `pack/r2-v1/media/breaking-airflare/r2-v34/` 或 `pack/r2-v34/` 开头、且不等于 `pack/r2-v1/plans/af-plans-r1/af-plans.json`（尤其 `pack/channels/`、`pack/r2-v1/media/breaking-airflare/r2-v33/`、`pack/r2-v1/plans/flare-plans-*`）→ 停下回报；
- HTTP 429 / 5xx、IncompleteRead、连接被重置、超时、字节数不符：等 2、4、8、16、32、60 秒重试，最多 6 次，**只重读、不重传、不覆盖**；都失败停下回报；
- 每个对象之间间隔 0.2 秒；日志写 `$W\upload.log`；User-Agent 用 `curl/8.5.0` 或与以前相同的。
- 中断后续跑：**只重跑本步**；已存在且一致的跳过。

回报：上传脚本检查三条的输出；新上传数 / 已存在跳过数 / 总 14。

## G. 线上核对（只读）
```powershell
python tools/airflare-r2-v34/publish/verify_r2_v34.py online   "$P\catalog.json" --plan "$P\plan.json"
python tools/airflare-r2-v34/publish/verify_r2_v34.py channels "$P\catalog.json" --before "$W\channels-before.json"
curl.exe -s -o NUL -w "%{http_code} %{size_download}`n" https://media.uuugk.win/pack/r2-v34/catalog.json                                          # 200 与 D 步字节数
curl.exe -s -o NUL -w "%{http_code} %{size_download}`n" https://media.uuugk.win/pack/r2-v1/plans/af-plans-r1/af-plans.json                         # 200 111894
curl.exe -s -o NUL -w "%{http_code} %{size_download}`n" https://media.uuugk.win/pack/r2-v1/media/breaking-airflare/r2-v33/breaking-airflare.track.json   # 200 686997（r9f 轨道仍在，没动）
curl.exe -s -o NUL -w "%{http_code}`n" https://media.uuugk.win/pack/channels/af-plans/dev.json                                                      # 404（本卡不写 AF 指针）
```
1. online 退出码必须 0（`checked` 35 = 新上传 14 + plans r5 / 口播清单 r4 / r2-v33 r9f 轨道各 1 + 抽查 6 个未改动作 18 个旧成片，`failed` 0）。
2. channels 退出码必须 0（`checked` 4）：三个指针与 A 步原文逐字相同（dev r2-v33、beta / stable r2-v32），af-plans/dev 仍 404。不同：停下，原样回报，**不要改指针**。

回报：六条命令的最后一行原文。

## H. 最终回报（话题内 @hark-sk）
「AF r2-v34 已上传（只换 breaking-airflare：定稿身体成片 + 5 阶段封面 + 首启图；AF 计划包 af-plans-r1），指针未动」+ `$P\report.json` 里 `catalog.sha256` / `catalog.bytes`（**下一张指针卡要用这两个值**）
+ `semantic.sha256` / `semantic.bytes` + `afPlans.sha256` / `afPlans.bytes` + `phaseCovers`（5 个 sha256 前 12 位）+ `onboardingFigure.sha256` + `rhythm.after` + `window` + 上传对象数（新传 / 跳过 / 总 14）
+ online / channels 最后一行 + 临时 worktree 已删 + 总耗时。

## 续跑规则（速查）
| 中断在 | 怎么续 |
|---|---|
| A | 从 `cd $H` 起重跑（`channels-before.json` 已存在时 snapshot 会拒绝覆盖 —— **不要删它**，直接进 B） |
| B | 导出器原命令重跑，已存在且非空的跳过 |
| D | build 可重跑（目录 SHA 会变，E 步要重跑；静帧 / af-plans 已在且字节相同就不动，不同就停）；verify 只读（**F 开始后禁止重跑 build**） |
| E | 只读，可重跑；清理前必须先核 `status --porcelain` |
| F | 只重跑本步：已存在且一致的跳过，不覆盖；不一致停下 |
| G | 只读，可重跑 |

## 附：脚本与文件（本分支 `tools/airflare-r2-v34/`）
| 文件 | 作用 |
|---|---|
| `render-airflare-r2v34.mjs`、`make_stills.py` | 渲染（上一张卡）：定稿身体成片 + 6 个静帧排版 |
| `page/`（move-airflare.html/.js、af-page-patches.json、make_page.py、toon-r5.js、model/coach-v3r3.glb、crotchfix*.js、SOURCE.md） | AF 专用渲染页（= 共用页 + 6 段标记块）与预览原字节的定稿身体文件 |
| `publish/airflare-r2v34-fields.json` | 定稿身体 SHA、静帧帧号与规格、目录字段命名、AF 计划包 / 指针约定 |
| `publish/build_r2_v34.py` | D 步：生成 r2-v34 目录、拷静帧、写 AF 计划包、plan.json（14）、两个指针预览（不上传）；逐字段核对 |
| `publish/make_af_plans.py`、`publish/af-plans-src/`、`publish/af-plans-r1/` | AF 计划包：PR #5 源文件原字节 → af-plans.json（`--check` 核重新生成 = 提交字节） |
| `publish/verify_r2_v34.py` | snapshot / --dry-run / local / absent / online / channels 核对（只读） |
| `publish/render_check.py` | 渲染输出核对（RENDER 卡 C 步、本卡 A 步） |
| `publish/af34_preflight_test.dart`、`plans34_preflight_test.dart`、`afplans34_preflight_test.dart` | E 步与指针卡的 SDK 预检（flutter test） |
| `publish/af34_catalog_check.dart`、`publish/sandbox/af34plans_sdk_check.dart` | 纯 Dart 核对（hark-sk 沙箱对六版 SDK / bc1055e8 计划解析器核过） |
| `publish/base-r2-v33/`、`base-plans-r5/`、`live-before/` | 线上 r2-v33 目录两份；plans r5 与口播清单 r4；三个渠道切换前指针原字节 |
| `publish/make_fixture.py`、`test_publish.py` | 沙箱端到端自测（夹具成片 / 静帧是占位） |
| `publish/pointer_r2v34.py`、`POINTER-R2-V34-DEV.md` | 下一张卡：切共享 dev + 新建 AF dev 指针 |
