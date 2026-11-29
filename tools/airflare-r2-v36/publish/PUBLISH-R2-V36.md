# 任务卡：Air Flare r2-v36 —— **只改目录**（breaking-airflare 的 `motionTrack.loop.segments`：首页进度条 6 段）+ 新 pack r2-v36 + 上传 4 个目录文件（**本卡不渲染、不导出、不切任何指针**；Windows 本机渲染机器人 Codex-3D-渲染 照抄）

依据：hark-mhgd 2026-11-29 20:40（飞书）定「6 段等宽，标签循环1/2/3 轮转」—— 开哥 20:38 要求 AF 首页进度条跟托马斯一样均匀分段；AF 相关由 hark-mhgd 派的要求视同开哥授权（开哥 2026-11-27 23:42）。本批只到 dev（beta / stable 仍 r2-v32）。
本卡只做到「r2-v36 的 4 个目录文件全部上传并线上核对」，**渠道指针一个都不写**（`pack/channels/dev.json` / `beta.json` / `stable.json`、`pack/channels/af-plans/*`）；
切指针是下一张卡 `POINTER-R2-V36-DEV.md`（同目录），由 hark-sk 看过本卡回报后再派。做法、红线照抄 r2-v35（`tools/airflare-r2-v35/publish/PUBLISH-R2-V35.md`），只换版本、路径和数字，并去掉渲染 / 导出 / 媒体上传。
**本批没有任何新媒体对象**：成片、循环轨道、r9f 轨道、阶段封面、首启图都是线上已有对象（r2-v35 / r2-v34 / r2-v33），目录里的地址不变；没有语音、没有新 plans、不重传 AF 计划包。

只照抄下面的命令，不判断好坏，不改任何代码、配置、文字。遇到本卡没写的情况：停下，把最后一行输出原文贴到话题里。
每做完一步（A、D–H）在派任务的那条飞书话题里回复并 @hark-sk，正文 = 「AF r2-v36 第 X 步」+ 该步要求回报的内容（原样，不加评价）。
**任何一步报错、退出码不对、或结果与本卡写的不一样，就停下，把完整报错原样回报，不要自己修、不要重试别的命令。同一个问题第二次出现（哪怕按本卡允许的重试 / 续跑之后）：立即停下回报，不再试。**

## 固定值（仅供核对）
| 项 | 值 |
|---|---|
| 发布分支 | `codex/airflare-r2-v36-publish`（从 `codex/airflare-r2-v35-publish` @ `c3394bdf6096d1b12822711c486f98259daabba9` 开出，只加 `tools/airflare-r2-v36/`；40 位见派卡消息） |
| 唯一改动 | `breaking-airflare` → `motionTrack.loop` 最后加 `segments`（`airflare-segments@1`，unit `loopTrackFrame`，fps 120，frames 248，revision `r9f-loop-r1`，display `equal-width`）：6 段按循环成片播放顺序 循环3 18–58 / 循环1 58–102 / 循环2 102–142 / 循环3 142–180 / 循环1 180–226 / 循环2 226–266（跨接缝 = 226→248→0→18，`wraps` true，`parts` [[226,248],[0,18]]）。其余一个字节不改；顶层只改 `pack` / `id` / `previousPack` / `sourceCommit` / `mediaDistribution.version` / `mediaDistribution.note` |
| 线上基线 | `pack/r2-v35/catalog.json` 6,312,521 B，SHA `aca3451151744fdf42cfdfc27eaece6270d5877ff2ff235879d6b5df23c1ed69`；`catalog/catalog.json` 389,838 B `562bdf67747c37f0f3c77ee3c7d8974e542b417838f7bab1d8d012e11add975a`（= 本分支 `base-r2-v35/`）；plans `flare-plans-r5` 40,530 B `319e497a…`、口播清单 `flare-plan-voice-r4` 191,599 B `4d237b25…`（= `tools/airflare-r2-v35/publish/base-plans-r5/`）；AF 计划包 `af-plans-r1` 111,351 B `650c5621…`（沿用） |
| 指针（2026-11-29 20:45 hark-sk 读，= `live-before/`） | dev = r2-v35 + flare-plans-r5 `a9e987b64b988421cceafd6994b258be7215f1930891e5b047de38d020665dfd`；beta / stable = r2-v32 + flare-plans-r5 `ed8e644378593185718e94602f70bcff128fb9785070358bb013711eccd6bfbd`；`pack/channels/af-plans/dev.json` = r2-v35 + af-plans-r1 `142e8a5814ce56cd1c1b521cf9b2d639b937edc98790d27ff8d65a06ee2223e3`；`af-plans/beta`、`stable` **404**；`pack/r2-v36`、`pack/r2-v37` 404。**本卡结束时必须还是这样**（除本卡上传的 4 个对象） |
| SDK 预检 | 目录六版：0.8.0 `036b5fcdc8bbe3e7ed13e629accf2287c3004ad8`；1.0.1 `85b57fda632f1f25eb94514d44e00e214cf9f7f5`；1.0.2 `e23f3ba0eee763fa5fd00ac4b27ca177480a7d1b`；1.0.3 `5570c93b1fd1573f59a18611ae2ffee3b482e860`；1.0.3-detail `e43d38323f35d9b3b70d741a922a711e9ecba78e`；1.0.4 `bc1055e8ef179110f014113dacee63657f9e0bc6`。Flare plans 四版：1.0.2 起。AF 计划包：只 1.0.4（= AirFlare-App 锁的 SDK） |

新对象键只追加，**共 4 个**，全在 `pack/r2-v36/`：`catalog.json`、`catalog/catalog.json`、`report.json`、`media-receipts.json`（= `[]`，本批没有新媒体收据）。`pack/r2-v1/` 下**一个都不传**。

## 路径
```powershell
$H = "E:\AII-3D\3D-Pose-Hub-worktrees\human-polish-v3-20261110"
$P = "F:\PoseHub-v3\app-pack\r2-v36"
$W = "F:\PoseHub-v3\work\airflare-r2-v36-upload"
$BD = "$H\tools\airflare-r2-v36\publish\base-r2-v35"
$PD = "$H\tools\airflare-r2-v35\publish\base-plans-r5"
$TF = "$H\tools\v5\breaking\release\breaking-airflare-r9f.json"
$LF = "$H\tools\airflare-loop\breaking-airflare-r9f-loop.json"
```
（本卡 PowerShell 变量名两两不同且不只差大小写：`$H $P $W $BD $PD $TF $LF $C $S $T $ver $o $x`。`$P` 与以前各版一样放在 `F:\PoseHub-v3\app-pack\`，工作目录在 `F:\PoseHub-v3\work\airflare-r2-v36-*`。）

## 红线
- **不写任何渠道指针**：`pack/channels/dev.json`、`beta.json`、`stable.json`、`pack/channels/af-plans/*` 一个都不写、不改、不删。`pointer-preview.json` / `pointer-preview-af.json` / `$P\af-plans\` 只给 E 步本地预检用，**不上传**，也不在 `plan.json` 里。
- **R2 只追加、永不删除**：只上传 `plan.json` 里那 4 个 `pack/r2-v36/` 键；R2 上已有对象（含 `pack/r2-v35/*`、`pack/r2-v1/media/*`、`pack/r2-v1/plans/*`）一律不动、不覆盖、不删。
- **不渲染、不导出**；不删除、不移动、不改名 `F:\PoseHub-v3\runs\` 与 `F:\PoseHub-v3\app-pack\` 下任何已有东西（`$P` 是本卡新建的）。不合成语音，不发 plans，不重传 AF 计划包。
- **整机同时只跑这一个任务**；有人派别的渲染 / 上传，回复「AF r2-v36 占用中」。
- 不合并 PR、不推任何分支、不打 tag、不发 Release、不提审、不上架、不 force、不改任何仓库代码，不碰 SDK / Flare / AirFlare-App 仓库（E 步只建临时 SDK worktree，只读，只放测试文件）。
- **F 步一旦开始上传（`$W\upload.log` 里有任何一条 PUT），就不准再重跑 D（build）**。若 F 开始后发现需要重跑：停下回报，**不覆盖任何已传对象**，等指示。

## A. 准备（Git 基线对齐 + 自测 + 线上只读快照）
```powershell
cd $H
git status --porcelain --untracked-files=no      # 必须没有输出，否则停下回报
git fetch origin
git checkout --detach origin/codex/airflare-r2-v36-publish
git log --oneline -1                             # 回报这一行
git rev-parse HEAD                               # 必须 = 派卡消息里的 40 位，否则停下
git rev-parse origin/codex/airflare-r2-v36-publish     # 必须同上（本地 = 远端）
git merge-base --is-ancestor c3394bdf6096d1b12822711c486f98259daabba9 HEAD; echo $LASTEXITCODE      # 必须 0（基于 r2-v35 发布提交）
$C = git rev-parse HEAD
New-Item -ItemType Directory -Force $W | Out-Null
python tools/airflare-r2-v36/publish/test_publish.py                     # 最后一行 {"passed": N, "total": N, "failed": []}，N 见派卡消息；退出码 0
python tools/airflare-r2-v36/publish/verify_r2_v36.py snapshot "$W\channels-before.json"
```
- snapshot 最后一行必须 `"ok": true`、`packs` = dev `r2-v35` / beta `r2-v32` / stable `r2-v32` / af-dev `r2-v35`、`plans` = dev / beta / stable `flare-plans-r5`、af-dev `af-plans-r1`、
  `afOtherStatus` 两个 404、`r2v36Status` 404、`r2v37Status` 404、`r2v35Catalog` = 200 / 6312521 / `aca345115174`、`reused` 14 个全是 200。它把四个指针原文存进 `$W\channels-before.json`（G 步核对用，存了就不要动它）。不是 `"ok": true`：停下回报。
- `$P` 不应已存在（中断后续跑例外）；已存在就停下回报。

回报：`git log --oneline -1` 原文、merge-base 退出码、test_publish / snapshot 最后一行。

## B. 渲染 / 导出 —— 本批**没有**这一步
## C. 语音 / plans —— 本批**没有**这一步

## D. 生成 r2-v36 目录 + 本地核对 + 线上空号核对
```powershell
python tools/airflare-r2-v36/publish/build_r2_v36.py --out $P --source-commit $C
python tools/airflare-r2-v36/publish/verify_r2_v36.py local  "$P\catalog.json"
python tools/airflare-r2-v36/publish/verify_r2_v36.py absent "$P\catalog.json" --plan "$P\plan.json"
(Get-FileHash -Algorithm SHA256 "$P\catalog.json").Hash.ToLower(); (Get-Item "$P\catalog.json").Length
(Get-FileHash -Algorithm SHA256 "$P\catalog\catalog.json").Hash.ToLower(); (Get-Item "$P\catalog\catalog.json").Length
Test-Path "$P\channels"; Test-Path "$P\plans"; Test-Path "$P\media"    # 都必须 False
```
- build 退出码 0，最后一行 `"ok": true`、`problemCount` 0、`uploadFiles` 4、`mediaFiles` 0、`changed` 1、`untouched` 299、`revertEqualsPrev` true、
  `loopSegments` = `["loop3:18-58@58", "loop1:58-102@102", "loop2:102-142@122", "loop3:142-180@180", "loop1:180-226@203", "loop2:226-266@246~wrap"]`、
  `afPlans` = `{"version": "af-plans-r1", "bytes": 111351, "sha256": "650c5621…", "minCatalogPack": "r2-v34", "kept": true}`、`plans.version` flare-plans-r5、`semantic.sha256` `562bdf67…`。
  它核：299 个动作逐字节不变；AF 只多 `motionTrack.loop.segments`（最后一个键）；分段边界与 r9f 分段 / 循环轨道锁地标记对得上；去掉 segments、换回 pack 标识后 = 线上 r2-v35 原字节；
  AF 计划包沿用且 min_catalog_pack r2-v34 ≤ r2-v36；plans r5 的 drill 都在 r2-v36 AI catalog。不是 0：停下，回报 build 输出原文（前 50 行）和 `$P\report.json` 里 `problems`。
- 第一个 Get-FileHash = build 最后一行 `catalog.sha256`、字节数 = `catalog.bytes`（约 6.32 MB；派卡消息给 hark-sk 沙箱算的期望值，必须相同，不同就停下）；第二个 = `562bdf67747c37f0f3c77ee3c7d8974e542b417838f7bab1d8d012e11add975a` / 389838。
- verify local 退出码 0（`checked` 6 = semantic + plan 4 条 + 本地 AF 计划包）；verify absent 退出码 0（`checked` 4）。不是 0：停下回报最后一行 JSON，不上传。

回报：build 最后一行 JSON；两个 verify 的最后一行 JSON；两组 Get-FileHash 值与字节数。

## E. 本地 SDK 预检（上传前；目录六版 + Flare plans 四版 + AF 计划包一版）
```powershell
$S = "<ugk-3d-pose-sdk 仓库目录>"
cd $S
git fetch origin --tags; git fetch origin e43d38323f35d9b3b70d741a922a711e9ecba78e
$T = [ordered]@{ '0.8.0'="$S-af36-080"; '1.0.1'="$S-af36-101"; '1.0.2'="$S-af36-102"; '1.0.3'="$S-af36-103"; '1.0.3-detail'="$S-af36-103d"; '1.0.4'="$S-af36-104" }
git worktree add --detach $T['0.8.0']        036b5fcdc8bbe3e7ed13e629accf2287c3004ad8
git worktree add --detach $T['1.0.1']        85b57fda632f1f25eb94514d44e00e214cf9f7f5
git worktree add --detach $T['1.0.2']        e23f3ba0eee763fa5fd00ac4b27ca177480a7d1b
git worktree add --detach $T['1.0.3']        5570c93b1fd1573f59a18611ae2ffee3b482e860
git worktree add --detach $T['1.0.3-detail'] e43d38323f35d9b3b70d741a922a711e9ecba78e
git worktree add --detach $T['1.0.4']        bc1055e8ef179110f014113dacee63657f9e0bc6
$env:AF36_MODE='local'; $env:AF36_PACK_DIR=$P; $env:AF36_BASE_DIR=$BD; $env:AF36_PLANS_DIR=$PD; $env:AF36_TRACK_FILE=$TF; $env:AF36_LOOP_FILE=$LF
foreach ($ver in $T.Keys) {
  Copy-Item "$H\tools\airflare-r2-v36\publish\af36_preflight_test.dart" "$($T[$ver])\packages\ugk_trainer_runtime\test\"
  if ($ver -notin @('0.8.0','1.0.1')) { Copy-Item "$H\tools\airflare-r2-v36\publish\plans36_preflight_test.dart" "$($T[$ver])\packages\ugk_trainer_runtime\test\" }
  if ($ver -eq '1.0.4') { Copy-Item "$H\tools\airflare-r2-v36\publish\afplans36_preflight_test.dart" "$($T[$ver])\packages\ugk_trainer_runtime\test\" }
  Push-Location "$($T[$ver])\packages\ugk_trainer_runtime"; flutter pub get
  $o = flutter test test/af36_preflight_test.dart 2>&1 | Out-String; $x = $LASTEXITCODE
  ($o + "`nFLUTTER_EXIT $x`n") | Set-Content -Encoding UTF8 "$W\local-$ver.log"
  if ($ver -notin @('0.8.0','1.0.1')) {
    $o = flutter test test/plans36_preflight_test.dart 2>&1 | Out-String; $x = $LASTEXITCODE
    ($o + "`nFLUTTER_EXIT $x`n") | Set-Content -Encoding UTF8 "$W\local-plans-$ver.log"
  }
  if ($ver -eq '1.0.4') {
    $o = flutter test test/afplans36_preflight_test.dart 2>&1 | Out-String; $x = $LASTEXITCODE
    ($o + "`nFLUTTER_EXIT $x`n") | Set-Content -Encoding UTF8 "$W\local-afplans-$ver.log"
  }
  Pop-Location
}
cd $H
```
（只读本地文件，不联网、不读不写线上指针；沿用的成片 / 阶段封面 / 首启图在本地只核「描述 = r2-v35 原样」，循环轨道读 `$LF`、r9f 轨道读 `$TF`，线上字节在指针卡线上预检里下载核。）十一个日志都必须有 `All tests passed`、`FLUTTER_EXIT 0`。
- 六个 `AF36_PREFLIGHT` 行：`sdk` 依次 0.8.0 / 1.0.1 / 1.0.2 / 1.0.3 / 1.0.3 / 1.0.3、`mode` local、`outcome` updated、`localPack` r2-v35、`pack` r2-v36、`catalogSha256` = D 步值、`actions` 300、
  `changedActions` ["breaking-airflare"]、`untouchedFieldDiff` 0、`fixFieldsOutsideAllowed` []、`fixDiffPaths` ["motionTrack.loop.segments"]、`topLevelDiff` ["id","mediaDistribution","pack","previousPack","sourceCommit"]、
  `newMediaFiles` 0、`keptMediaFiles` 3、`badMediaFiles` 0、`semanticComplete` 299、`pending` ["breaking-airflare"]、`guideSentences` = `baseGuideSentences`、`missingClips` 0、`textMismatch` 0、`aiCatalogProblems` 0、`aiHasAf` false、
  `trackRevision` r9f、`trackFileOk` true、`trackFrames` 661、`markersMatch` true、`segmentsMatch` true、`phaseCoverKeys` ["122","178","348","368","426"]、`phaseCoverFilesOk` 5、`onboardingFileOk` true、
  `loopTrackOk` true、`loopFileOk` true、`loopFrames` 248、`loopSourceRange` [246,493]、`videoFrames` 124、`coverFrame` 61、`loopSegments` 6、`loopSegmentsMatch` true、`loopSegmentsLockOk` true、`problems` []。
- 四个 `PLANS36_PREFLIGHT` 行（1.0.2 起）：`outcome` updated、`events` 含 `plans.updated`、`pack` r2-v36、`pointerPlans` / `plansVersion` flare-plans-r5、`plansSha256` 319e497a…、`minCatalogPack` r2-v31、`warmupItems` 25、
  `unknownDrills` []、`voiceFiles` 185、`newVoiceMissing` []、`fixCueMatchesCatalog` true、`problems` []（与 r2-v35 相同判定）。
- 一个 `AFPLANS36_PREFLIGHT` 行（1.0.4）：`channelBase` `https://media.uuugk.win/pack/channels/af-plans/`、`outcome` updated、`events` 含 `plans.updated`、`pack` r2-v36、`pointerPlans` / `plansVersion` af-plans-r1、
  `plansApp` af-plans、`plansSha256` 650c5621…、`minCatalogPack` r2-v34、`planCount` 96、`requiredPlansMissing` []、`unknownDrills` []、`pendingWarmupTiers` null、`warmupTiers` ["af-warmup-t1:1","af-warmup:2","af-warmup-t3:3"]、`voiceFiles` 185、
  `olderCatalogBlocked` true（r2-v33 拦住）、`phaseCoverFilesOk` 5、`onboardingFileOk` true、`loopFileOk` true、`loopSegments` 6、`loopSegmentsMatch` true、`problems` []。
任一不通过：停下，原样回报那一整行和报错，**不上传**（临时 worktree 先留着，等指示）。

清理（预检全部通过后马上做）：每个 worktree 先看改动，只允许 ` M …analysis_options.yaml` 与本卡放进去的 `?? packages/ugk_trainer_runtime/test/<本卡 dart>`；`pubspec.lock` 出现 M 或多一处都停下回报、不删：
```powershell
foreach ($ver in $T.Keys) { "== $ver"; git -C $T[$ver] status --porcelain }
cd $S; foreach ($ver in $T.Keys) { git worktree remove --force $T[$ver] }; git worktree prune; git worktree list; cd $H
```
回报：六行 `AF36_PREFLIGHT` + 四行 `PLANS36_PREFLIGHT` + 一行 `AFPLANS36_PREFLIGHT`（每个日志摘一行，原样）；六个 worktree 的 `status --porcelain` 原文；`git worktree list` 原文。

## F. 上传（限速、可续跑、只追加，共 4 个对象）
**先查上传脚本**（同 r2-v35）：`python -m py_compile <脚本>`（必须 0）、`python -m pyflakes <脚本>`（装了就跑）、`Select-String -Path <脚本> -Pattern '^\s*(import|from)\s'`（回报原文）。
然后用与 r2-v18…r2-v35 相同的上传方式，按 `$P\plan.json` 的顺序逐条处理，一次一个对象，不并发（`catalog.json` → `catalog/catalog.json` → `report.json` → `media-receipts.json`，共 4）：
- 先 HEAD/GET 该 objectKey：不存在（404）→ 上传（Content-Type `application/json`），再回读核验字节数和 SHA-256；
- 已存在且一致 → 记为通过，跳过；**已存在但不一致 → 停下，原样回报该 objectKey，不覆盖**；
- objectKey 不以 `pack/r2-v36/` 开头（尤其 `pack/channels/`、`pack/r2-v35/`、`pack/r2-v1/`）→ 停下回报；
- HTTP 429 / 5xx、IncompleteRead、连接被重置、超时、字节数不符：等 2、4、8、16、32、60 秒重试，最多 6 次，**只重读、不重传、不覆盖**；都失败停下回报；
- 每个对象之间间隔 0.2 秒；日志写 `$W\upload.log`；User-Agent 用 `curl/8.5.0` 或与以前相同的。**任何 DELETE 都不许发**。
- 中断后续跑：**只重跑本步**；已存在且一致的跳过。

回报：上传脚本检查三条的输出；新上传数 / 已存在跳过数 / 总 4。

## G. 线上核对（只读）
```powershell
python tools/airflare-r2-v36/publish/verify_r2_v36.py online   "$P\catalog.json" --plan "$P\plan.json"
python tools/airflare-r2-v36/publish/verify_r2_v36.py channels "$P\catalog.json" --before "$W\channels-before.json"
curl.exe -s -o NUL -w "%{http_code} %{size_download}`n" https://media.uuugk.win/pack/r2-v36/catalog.json                                                   # 200 与 D 步字节数
curl.exe -s -o NUL -w "%{http_code} %{size_download}`n" https://media.uuugk.win/pack/r2-v1/media/breaking-airflare/r2-v35/breaking-airflare.loop-track.json   # 200 262571（沿用，没动）
curl.exe -s -o NUL -w "%{http_code} %{size_download}`n" https://media.uuugk.win/pack/r2-v35/catalog.json                                                   # 200 6312521（r2-v35 仍在，没动）
curl.exe -s -o NUL -w "%{http_code}`n" https://media.uuugk.win/pack/channels/af-plans/beta.json                                                              # 404
```
1. online 退出码必须 0（`checked` 36 = 新上传 4 + 沿用 14（plans r5 / 口播清单 r4 / r9f 轨道 / af-plans-r1 / r2-v35 循环轨道 / r2-v35 AF 成片 3 / r2-v34 阶段封面与首启图 6）+ 抽查 6 个未改动作 18 个旧成片，`failed` 0）。
2. channels 退出码必须 0（`checked` 6）：dev / beta / stable / af-plans/dev 四个指针与 A 步原文逐字相同（dev r2-v35、beta / stable r2-v32、af-dev r2-v35），af-plans/beta、stable 仍 404。不同：停下，原样回报，**不要改指针**。

回报：六条命令的最后一行原文。

## H. 最终回报（话题内 @hark-sk）
「AF r2-v36 已上传（只改目录：breaking-airflare 的 motionTrack.loop.segments，首页进度条 6 段），指针未动」+ `$P\report.json` 里 `catalog.sha256` / `catalog.bytes`（**下一张指针卡要用这两个值**）
+ `semantic.sha256` / `semantic.bytes` + build 最后一行的 `loopSegments` + 上传对象数（新传 / 跳过 / 总 4）+ online / channels 最后一行 + 临时 worktree 已删 + 总耗时。

## 续跑规则（速查）
| 中断在 | 怎么续 |
|---|---|
| A | 从 `cd $H` 起重跑（`channels-before.json` 已存在时 snapshot 会拒绝覆盖 —— **不要删它**，直接进 D） |
| D | build 可重跑（同一提交、同一 `--published-at` 以外 pointer-preview 时间会变，目录 SHA 不变；E 步要重跑）；verify 只读（**F 开始后禁止重跑 build**） |
| E | 只读，可重跑；清理前必须先核 `status --porcelain` |
| F | 只重跑本步：已存在且一致的跳过，不覆盖；不一致停下 |
| G | 只读，可重跑 |

## 附：脚本与文件（本分支 `tools/airflare-r2-v36/`）
| 文件 | 作用 |
|---|---|
| `publish/airflare-r2v36-fields.json` | 依据、唯一改动、6 段分段规格（边界 / 跨接缝 / 等宽 / 来源）、封面规则、核对方法、AF 计划包沿用 |
| `publish/build_r2_v36.py` | D 步：生成 r2-v36 目录、plan.json（4）、两个指针预览（不上传）；逐字段核对 + 去掉 segments = r2-v35 原字节 |
| `publish/verify_r2_v36.py` | snapshot / --dry-run / local / absent / online / channels 核对（只读） |
| `publish/af36_preflight_test.dart`、`plans36_preflight_test.dart`、`afplans36_preflight_test.dart` | E 步与指针卡的 SDK 预检（flutter test） |
| `publish/af36_catalog_check.dart` | 纯 Dart 核对（可选） |
| `publish/base-r2-v35/`、`live-before/` | 线上 r2-v35 目录两份；四个渠道指针切换前原字节（plans r5 与口播清单 r4 沿用 `tools/airflare-r2-v35/publish/base-plans-r5/`） |
| `publish/test_publish.py` | 沙箱端到端自测 |
| `publish/pointer_r2v36.py`、`POINTER-R2-V36-DEV.md` | 下一张卡：切共享 dev + AF dev 指针（两个都 If-Match 覆盖） |
