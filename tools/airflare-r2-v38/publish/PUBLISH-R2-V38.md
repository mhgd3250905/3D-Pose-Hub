# 任务卡：Air Flare r2-v38 —— breaking-airflare 的 `motionTrack.deformation` 从 r5 换成 r6（AF dev 形变包 af-dev-r6-r1）+ 新 pack r2-v38 + 上传形变包 36 个文件与 4 个目录文件（**本卡不渲染、不导出、不切任何指针**；Windows 本机渲染机器人 Codex-3D-渲染 照抄）

依据：hark-mhgd 2026-11-29 派给 hark-sk：把 Codex-3D-PoseHub 交付的 AF dev 形变包 af-dev-r6-r1（r5 + R6 外观表 surface + 包内 zstd 解码器；模型 / 辅助骨轨与 r5 同字节）发进 r2-v38，对象前缀用 `pack/r2-v1/media/breaking-airflare/r2-v38/af-dev-r6-r1/`（hark-mhgd 指定；不用 manifest 建议的 r2-v37 前缀），只到 dev；AF 相关由 hark-mhgd 派的要求视同开哥授权（开哥 2026-11-27 23:42）。beta / stable 仍 r2-v32。
本卡只做到「形变包 36 个文件 + r2-v38 的 4 个目录文件全部上传并线上核对」，**渠道指针一个都不写**（`pack/channels/dev.json` / `beta.json` / `stable.json`、`pack/channels/af-plans/*`）；
切指针是下一张卡 `POINTER-R2-V38-DEV.md`（同目录），由 hark-sk 看过本卡回报后再派。做法、红线照抄 r2-v37（`tools/airflare-r2-v37/publish/PUBLISH-R2-V37.md`），只换版本、路径、数字，以及「加 deformation」改成「换 deformation 的值」（来自 Pose-Hub 分支，git 原字节，不渲染）。r2-v37 上传的 r5 形变包 26 个对象**留着不动**；与 r5 同字节的 20 个文件也在新前缀下各传一份。
**成片 / 封面 / 缩略图 / r9f 轨道 / 循环轨道（含 segments）/ 阶段封面 / 首启图都不变**：仍是线上 r2-v35 / r2-v34 / r2-v33 对象；没有语音、没有新 plans、不重传 AF 计划包。

只照抄下面的命令，不判断好坏，不改任何代码、配置、文字。遇到本卡没写的情况：停下，把最后一行输出原文贴到话题里。
每做完一步（A、D–H）在派任务的那条飞书话题里回复并 @hark-sk，正文 = 「AF r2-v38 第 X 步」+ 该步要求回报的内容（原样，不加评价）。
**任何一步报错、退出码不对、或结果与本卡写的不一样，就停下，把完整报错原样回报，不要自己修、不要重试别的命令。同一个问题第二次出现（哪怕按本卡允许的重试 / 续跑之后）：立即停下回报，不再试。**

## 固定值（仅供核对）
| 项 | 值 |
|---|---|
| 发布分支 | `codex/airflare-r2-v38-publish`（从 `codex/airflare-r2-v37-publish` @ `800bdd028dab6c70a477159cb155fcc21978b2f7` 开出，只加 `tools/airflare-r2-v38/`；40 位见派卡消息） |
| 形变包来源 | Pose-Hub 分支 `codex/body-deform-r1` @ `be1f8fa4660c8c44156dbbe66f711f6bf7ab14b6`，目录 `tools/body-deform-r1/af-dev-r6-r1/`；`manifest.json` 14,503 B `eb0b0e4ca3cd2acea73cb6959c74b7289ddd6bf767440b4b47ed4e57fe77c8b1`；`SHA256SUMS` 3,532 B `c47aed76…`；`manifest.files` 36 个文件共 8,377,640 B。build 一律用 `git cat-file blob be1f8fa4:<路径>` 取原字节（与检出 / CRLF 无关），四方互核（git 字节 = manifest = SHA256SUMS = 本分支 `airflare-r2v38-fields.json`）。manifest 里建议的 r2-v37 前缀不用：`catalogExample` 把 `/r2-v37/af-dev-r6-r1/` 换成 `/r2-v38/af-dev-r6-r1/` 后必须 = 下面的描述；`af-r6-deformation.json` 只含包内相对路径（`pathBase` packageRoot，无 URL），包内字节一个都不改 |
| 唯一改动 | `breaking-airflare` → `motionTrack.deformation`（r2-v37 = r5 描述 `media/breaking-airflare/r2-v37/af-dev-r5-r1/af-r5-deformation.json` 7306 B `a254e2a4…`）原位换成 `{"path": "media/breaking-airflare/r2-v38/af-dev-r6-r1/af-r6-deformation.json", "bytes": 9718, "sha256": "4d9d281e1d9de22e49605a2a98af16876308cc4da038c358b7dafb0845fabe3b", "assetName": "af-r6-deformation.json", "contentType": "application/json", "downloadUrl": "https://media.uuugk.win/pack/r2-v1/media/breaking-airflare/r2-v38/af-dev-r6-r1/af-r6-deformation.json", "status": "ready"}`（键与顺序同 r5，仍是 motionTrack 最后一个键）。其余一个字节不改（含 `motionTrack.loop.segments`、`mediaDistribution` 计数）；顶层只改 `pack` / `id` / `previousPack` / `sourceCommit` / `mediaDistribution.version` / `mediaDistribution.note` |
| 线上基线 | `pack/r2-v37/catalog.json` 6,318,323 B，SHA `ae022a91f31e040eeb8bba2c6fc623a9bcedeef3caaf34ad2bc9d2f9078e16a5`；`catalog/catalog.json` 389,838 B `562bdf67747c37f0f3c77ee3c7d8974e542b417838f7bab1d8d012e11add975a`（= 本分支 `base-r2-v37/`）；plans `flare-plans-r5` 40,530 B `319e497a…`、口播清单 `flare-plan-voice-r4` 191,599 B `4d237b25…`（= `tools/airflare-r2-v35/publish/base-plans-r5/`）；AF 计划包 `af-plans-r1` 111,351 B `650c5621…`（沿用） |
| 指针（2026-11-30 00:11 CST hark-sk 读，= `live-before/`） | dev = r2-v37 + flare-plans-r5 `a086ba84bbe8ce652dc6ddc7556d8bf076e43f450c6f016fa42951e64e53ab07`；beta / stable = r2-v32 + flare-plans-r5 `ed8e644378593185718e94602f70bcff128fb9785070358bb013711eccd6bfbd`；`pack/channels/af-plans/dev.json` = r2-v37 + af-plans-r1 `dad9b4e19b2eff2b759b03830b870ba4267c36a35ba65b41bd76652043de6569`；`af-plans/beta`、`stable` **404**；`pack/r2-v38`、`pack/r2-v39` 404；形变包 36 个对象键 404；r2-v37 的 r5 描述对象仍在。**本卡结束时必须还是这样**（除本卡上传的 40 个对象） |
| SDK 预检 | 目录六版：0.8.0 `036b5fcdc8bbe3e7ed13e629accf2287c3004ad8`；1.0.1 `85b57fda632f1f25eb94514d44e00e214cf9f7f5`；1.0.2 `e23f3ba0eee763fa5fd00ac4b27ca177480a7d1b`；1.0.3 `5570c93b1fd1573f59a18611ae2ffee3b482e860`；1.0.3-detail `e43d38323f35d9b3b70d741a922a711e9ecba78e`；1.0.4 `bc1055e8ef179110f014113dacee63657f9e0bc6`。Flare plans 四版：1.0.2 起。AF 计划包：只 1.0.4（= AirFlare-App 锁的 SDK） |

新对象键只追加，**共 40 个**：
- 形变包 36 个，全在 `pack/r2-v1/media/breaking-airflare/r2-v38/af-dev-r6-r1/`（= 前缀 + 包内相对路径：`af-r6-deformation.json`、`integration.md`、`assets/…` 13 个、`runtime/…` 21 个（含 `runtime/appearance/` 3 个、`runtime/vendor/` 6 个）；`af-r6-deformation.json` 排在 36 个里最后传）；
- 目录 4 个，在 `pack/r2-v38/`：`catalog.json`、`catalog/catalog.json`、`report.json`、`media-receipts.json`（= 形变包 36 条收据）。
- 包里的 `manifest.json`、`SHA256SUMS`、`.gitattributes`、`qa/` **不传**（不在 `manifest.files`）。

## 路径
```powershell
$H = "E:\AII-3D\3D-Pose-Hub-worktrees\human-polish-v3-20261110"
$P = "F:\PoseHub-v3\app-pack\r2-v38"
$W = "F:\PoseHub-v3\work\airflare-r2-v38-upload"
$BD = "$H\tools\airflare-r2-v38\publish\base-r2-v37"
$PD = "$H\tools\airflare-r2-v35\publish\base-plans-r5"
$TF = "$H\tools\v5\breaking\release\breaking-airflare-r9f.json"
$LF = "$H\tools\airflare-loop\breaking-airflare-r9f-loop.json"
```
（本卡 PowerShell 变量名两两不同且不只差大小写：`$H $P $W $BD $PD $TF $LF $C $S $T $ver $o $x`。`$P` 与以前各版一样放在 `F:\PoseHub-v3\app-pack\`，工作目录在 `F:\PoseHub-v3\work\airflare-r2-v38-*`。）

## 红线
- **不写任何渠道指针**：`pack/channels/dev.json`、`beta.json`、`stable.json`、`pack/channels/af-plans/*` 一个都不写、不改、不删。`pointer-preview.json` / `pointer-preview-af.json` / `$P\af-plans\` 只给 E 步本地预检用，**不上传**，也不在 `plan.json` 里。
- **R2 只追加、永不删除**：只上传 `plan.json` 里那 40 个键；R2 上已有对象（含 `pack/r2-v37/*`、r5 形变包 `pack/r2-v1/media/breaking-airflare/r2-v37/af-dev-r5-r1/*`、`pack/r2-v1/media/*` 的旧对象、`pack/r2-v1/plans/*`）一律不动、不覆盖、不删。
- **不渲染、不导出**；不删除、不移动、不改名 `F:\PoseHub-v3\runs\` 与 `F:\PoseHub-v3\app-pack\` 下任何已有东西（`$P` 是本卡新建的）。不合成语音，不发 plans，不重传 AF 计划包。
- **整机同时只跑这一个任务**；有人派别的渲染 / 上传，回复「AF r2-v38 占用中」。
- 不合并 PR、不推任何分支、不打 tag、不发 Release、不提审、不上架、不 force、不改任何仓库代码，不碰 SDK / Flare / AirFlare-App 仓库（E 步只建临时 SDK worktree，只读，只放测试文件）；`codex/body-deform-r1` 只 fetch、不检出、不改。
- **F 步一旦开始上传（`$W\upload.log` 里有任何一条 PUT），就不准再重跑 D（build）**。若 F 开始后发现需要重跑：停下回报，**不覆盖任何已传对象**，等指示。

## A. 准备（Git 基线对齐 + 形变包来源 + 自测 + 线上只读快照）
```powershell
cd $H
git status --porcelain --untracked-files=no      # 必须没有输出，否则停下回报
git fetch origin
git fetch origin codex/body-deform-r1
git checkout --detach origin/codex/airflare-r2-v38-publish
git log --oneline -1                             # 回报这一行
git rev-parse HEAD                               # 必须 = 派卡消息里的 40 位，否则停下
git rev-parse origin/codex/airflare-r2-v38-publish     # 必须同上（本地 = 远端）
git merge-base --is-ancestor 800bdd028dab6c70a477159cb155fcc21978b2f7 HEAD; echo $LASTEXITCODE      # 必须 0（基于 r2-v37 发布提交）
git cat-file -t be1f8fa4660c8c44156dbbe66f711f6bf7ab14b6                                             # 必须 commit（形变包来源提交已取到）
git merge-base --is-ancestor be1f8fa4660c8c44156dbbe66f711f6bf7ab14b6 origin/codex/body-deform-r1; echo $LASTEXITCODE   # 必须 0
git rev-parse origin/codex/body-deform-r1        # 回报（可以比 be1f8fa4 新；build 只认 be1f8fa4）
$C = git rev-parse HEAD
New-Item -ItemType Directory -Force $W | Out-Null
python tools/airflare-r2-v38/publish/test_publish.py                     # 最后一行 {"passed": N, "total": N, "failed": []}，N 见派卡消息；退出码 0
python tools/airflare-r2-v38/publish/verify_r2_v38.py snapshot "$W\channels-before.json"
```
- snapshot 最后一行必须 `"ok": true`、`packs` = dev `r2-v37` / beta `r2-v32` / stable `r2-v32` / af-dev `r2-v37`、`plans` = dev / beta / stable `flare-plans-r5`、af-dev `af-plans-r1`、
  `afOtherStatus` 两个 404、`r2v38Status` 404、`r2v39Status` 404、`r2v37Catalog` = 200 / 6318323 / `ae022a91f31e`、`deformationKeysAbsent` 36、`reused` 15 个全是 200（含 r2-v37 的 `af-r5-deformation.json`）。它把四个指针原文存进 `$W\channels-before.json`（G 步核对用，存了就不要动它）。不是 `"ok": true`：停下回报。
- `$P` 不应已存在（中断后续跑例外）；已存在就停下回报。

回报：`git log --oneline -1` 原文、两个 merge-base 退出码、`git cat-file -t` 输出、`origin/codex/body-deform-r1` 的 40 位、test_publish / snapshot 最后一行。

## B. 渲染 / 导出 —— 本批**没有**这一步
## C. 语音 / plans —— 本批**没有**这一步

## D. 生成 r2-v38 目录 + 形变包文件 + 本地核对 + 线上空号核对
```powershell
python tools/airflare-r2-v38/publish/build_r2_v38.py --out $P --source-commit $C
python tools/airflare-r2-v38/publish/verify_r2_v38.py local  "$P\catalog.json"
python tools/airflare-r2-v38/publish/verify_r2_v38.py absent "$P\catalog.json" --plan "$P\plan.json"
(Get-FileHash -Algorithm SHA256 "$P\catalog.json").Hash.ToLower(); (Get-Item "$P\catalog.json").Length
(Get-FileHash -Algorithm SHA256 "$P\catalog\catalog.json").Hash.ToLower(); (Get-Item "$P\catalog\catalog.json").Length
(Get-FileHash -Algorithm SHA256 "$P\media\breaking-airflare\r2-v38\af-dev-r6-r1\af-r6-deformation.json").Hash.ToLower()
(Get-ChildItem -Recurse -File "$P\media").Count; ((Get-ChildItem -Recurse -File "$P\media") | Measure-Object -Sum Length).Sum
Test-Path "$P\channels"; Test-Path "$P\plans"    # 都必须 False
```
- build 退出码 0，最后一行 `"ok": true`、`problemCount` 0、`uploadFiles` 40、`mediaFiles` 36、`mediaBytes` 8377640、`changed` 1、`untouched` 299、`revertEqualsPrev` true、
  `deformation` = `{"path": "media/breaking-airflare/r2-v38/af-dev-r6-r1/af-r6-deformation.json", "bytes": 9718, "sha256": "4d9d281e1d9d"}`、`package` = `{"commit": "be1f8fa4", "files": 36, "distinctRefs": 29}`、
  `afPlans` = `{"version": "af-plans-r1", "bytes": 111351, "sha256": "650c5621…", "minCatalogPack": "r2-v34", "kept": true}`、`plans.version` flare-plans-r5、`semantic.sha256` `562bdf67…`。
  它核：形变包 36 个文件 git 原字节 = manifest = SHA256SUMS = 字段文件；`af-r6-deformation.json` 引用的 29 个文件都在清单且描述一致、无 URL；299 个动作逐字节不变；AF 只把 `motionTrack.deformation` 从 r5 换成 r6（键位置不变）；
  deformation 换回 r5 描述、换回 pack 标识后 = 线上 r2-v37 原字节；AF 计划包沿用且 min_catalog_pack r2-v34 ≤ r2-v38；plans r5 的 drill 都在 r2-v38 AI catalog。不是 0：停下，回报 build 输出原文（前 50 行）和 `$P\report.json` 里 `problems`。
- 第一个 Get-FileHash = build 最后一行 `catalog.sha256`、字节数 = `catalog.bytes`（约 6.32 MB；派卡消息给 hark-sk 沙箱算的期望值，必须相同，不同就停下）；第二个 = `562bdf67747c37f0f3c77ee3c7d8974e542b417838f7bab1d8d012e11add975a` / 389838；
  第三个 = `4d9d281e1d9de22e49605a2a98af16876308cc4da038c358b7dafb0845fabe3b`；`media` 下文件数 36、总字节 8377640。
- verify local 退出码 0（`checked` 42 = semantic + plan 40 条 + 本地 AF 计划包）；verify absent 退出码 0（`checked` 40）。不是 0：停下回报最后一行 JSON，不上传。

回报：build 最后一行 JSON；两个 verify 的最后一行 JSON；三个 Get-FileHash 值、两个字节数、media 文件数与总字节。

## E. 本地 SDK 预检（上传前；目录六版 + Flare plans 四版 + AF 计划包一版）
```powershell
$S = "<ugk-3d-pose-sdk 仓库目录>"
cd $S
git fetch origin --tags; git fetch origin e43d38323f35d9b3b70d741a922a711e9ecba78e
$T = [ordered]@{ '0.8.0'="$S-af38-080"; '1.0.1'="$S-af38-101"; '1.0.2'="$S-af38-102"; '1.0.3'="$S-af38-103"; '1.0.3-detail'="$S-af38-103d"; '1.0.4'="$S-af38-104" }
git worktree add --detach $T['0.8.0']        036b5fcdc8bbe3e7ed13e629accf2287c3004ad8
git worktree add --detach $T['1.0.1']        85b57fda632f1f25eb94514d44e00e214cf9f7f5
git worktree add --detach $T['1.0.2']        e23f3ba0eee763fa5fd00ac4b27ca177480a7d1b
git worktree add --detach $T['1.0.3']        5570c93b1fd1573f59a18611ae2ffee3b482e860
git worktree add --detach $T['1.0.3-detail'] e43d38323f35d9b3b70d741a922a711e9ecba78e
git worktree add --detach $T['1.0.4']        bc1055e8ef179110f014113dacee63657f9e0bc6
$env:AF38_MODE='local'; $env:AF38_PACK_DIR=$P; $env:AF38_BASE_DIR=$BD; $env:AF38_PLANS_DIR=$PD; $env:AF38_TRACK_FILE=$TF; $env:AF38_LOOP_FILE=$LF
foreach ($ver in $T.Keys) {
  Copy-Item "$H\tools\airflare-r2-v38\publish\af38_preflight_test.dart" "$($T[$ver])\packages\ugk_trainer_runtime\test\"
  if ($ver -notin @('0.8.0','1.0.1')) { Copy-Item "$H\tools\airflare-r2-v38\publish\plans38_preflight_test.dart" "$($T[$ver])\packages\ugk_trainer_runtime\test\" }
  if ($ver -eq '1.0.4') { Copy-Item "$H\tools\airflare-r2-v38\publish\afplans38_preflight_test.dart" "$($T[$ver])\packages\ugk_trainer_runtime\test\" }
  Push-Location "$($T[$ver])\packages\ugk_trainer_runtime"; flutter pub get
  $o = flutter test test/af38_preflight_test.dart 2>&1 | Out-String; $x = $LASTEXITCODE
  ($o + "`nFLUTTER_EXIT $x`n") | Set-Content -Encoding UTF8 "$W\local-$ver.log"
  if ($ver -notin @('0.8.0','1.0.1')) {
    $o = flutter test test/plans38_preflight_test.dart 2>&1 | Out-String; $x = $LASTEXITCODE
    ($o + "`nFLUTTER_EXIT $x`n") | Set-Content -Encoding UTF8 "$W\local-plans-$ver.log"
  }
  if ($ver -eq '1.0.4') {
    $o = flutter test test/afplans38_preflight_test.dart 2>&1 | Out-String; $x = $LASTEXITCODE
    ($o + "`nFLUTTER_EXIT $x`n") | Set-Content -Encoding UTF8 "$W\local-afplans-$ver.log"
  }
  Pop-Location
}
cd $H
```
（只读本地文件，不联网、不读不写线上指针；沿用的成片 / 阶段封面 / 首启图在本地只核「描述 = r2-v37 原样」，循环轨道读 `$LF`、r9f 轨道读 `$TF`，形变包读 `$P\media\…`；线上字节在指针卡线上预检里下载核。）十一个日志都必须有 `All tests passed`、`FLUTTER_EXIT 0`。
- 六个 `AF38_PREFLIGHT` 行：`sdk` 依次 0.8.0 / 1.0.1 / 1.0.2 / 1.0.3 / 1.0.3 / 1.0.3、`mode` local、`outcome` updated、`localPack` r2-v37、`pack` r2-v38、`catalogSha256` = D 步值、`actions` 300、
  **`parsedActions` 300、`baseParsedActions` 300**（旧 SDK 照样解析全部动作）、`changedActions` ["breaking-airflare"]、`untouchedFieldDiff` 0、`fixFieldsOutsideAllowed` []、`fixDiffPaths` ["motionTrack.deformation"]、
  `topLevelDiff` ["id","mediaDistribution","pack","previousPack","sourceCommit"]、`newMediaFiles` 0、`keptMediaFiles` 3、`badMediaFiles` 0、`semanticComplete` 299、`pending` ["breaking-airflare"]、`guideSentences` = `baseGuideSentences`、
  `missingClips` 0、`textMismatch` 0、`aiCatalogProblems` 0、`aiHasAf` false、`trackRevision` r9f、`trackFileOk` true、`trackFrames` 661、`markersMatch` true、`segmentsMatch` true、`phaseCoverKeys` ["122","178","348","368","426"]、
  `phaseCoverFilesOk` 5、`onboardingFileOk` true、`loopTrackOk` true、`loopFileOk` true、`loopFrames` 248、`loopSourceRange` [246,493]、`videoFrames` 124、`coverFrame` 61、`loopSegments` 6、`loopSegmentsMatch` true、`loopSegmentsLockOk` true、
  `deformationDescriptorOk` true、`deformationParsedByPackFile` true、`deformationFileOk` true、`deformationRefs` 29、`deformationRefsOk` 29、`deformationTracksMatchCatalog` true、`problems` []。
- 四个 `PLANS38_PREFLIGHT` 行（1.0.2 起）：`outcome` updated、`events` 含 `plans.updated`、`pack` r2-v38、`pointerPlans` / `plansVersion` flare-plans-r5、`plansSha256` 319e497a…、`minCatalogPack` r2-v31、`warmupItems` 25、
  `unknownDrills` []、`voiceFiles` 185、`newVoiceMissing` []、`fixCueMatchesCatalog` true、`problems` []（与 r2-v37 相同判定）。
- 一个 `AFPLANS38_PREFLIGHT` 行（1.0.4）：`channelBase` `https://media.uuugk.win/pack/channels/af-plans/`、`outcome` updated、`events` 含 `plans.updated`、`pack` r2-v38、`pointerPlans` / `plansVersion` af-plans-r1、
  `plansApp` af-plans、`plansSha256` 650c5621…、`minCatalogPack` r2-v34、`planCount` 96、`requiredPlansMissing` []、`unknownDrills` []、`pendingWarmupTiers` null、`warmupTiers` ["af-warmup-t1:1","af-warmup:2","af-warmup-t3:3"]、`voiceFiles` 185、
  `olderCatalogBlocked` true（r2-v33 拦住）、`phaseCoverFilesOk` 5、`onboardingFileOk` true、`loopFileOk` true、`loopSegments` 6、`loopSegmentsMatch` true、`deformationDescriptorOk` true、`deformationFileOk` true、`deformationRefsOk` 29、`problems` []。
任一不通过：停下，原样回报那一整行和报错，**不上传**（临时 worktree 先留着，等指示）。

清理（预检全部通过后马上做）：每个 worktree 先看改动，只允许 ` M …analysis_options.yaml` 与本卡放进去的 `?? packages/ugk_trainer_runtime/test/<本卡 dart>`；`pubspec.lock` 出现 M 或多一处都停下回报、不删：
```powershell
foreach ($ver in $T.Keys) { "== $ver"; git -C $T[$ver] status --porcelain }
cd $S; foreach ($ver in $T.Keys) { git worktree remove --force $T[$ver] }; git worktree prune; git worktree list; cd $H
```
回报：六行 `AF38_PREFLIGHT` + 四行 `PLANS38_PREFLIGHT` + 一行 `AFPLANS38_PREFLIGHT`（每个日志摘一行，原样）；六个 worktree 的 `status --porcelain` 原文；`git worktree list` 原文。

## F. 上传（限速、可续跑、只追加，共 40 个对象）
**先查上传脚本**（同 r2-v37）：`python -m py_compile <脚本>`（必须 0）、`python -m pyflakes <脚本>`（装了就跑）、`Select-String -Path <脚本> -Pattern '^\s*(import|from)\s'`（回报原文）。
然后用与 r2-v18…r2-v37 相同的上传方式，按 `$P\plan.json` 的顺序逐条处理，一次一个对象，不并发（形变包 36 个：资源 / 运行时 / 文档 35 个 → `af-r6-deformation.json`；然后 `pack/r2-v38/` 的 `catalog.json` → `catalog/catalog.json` → `report.json` → `media-receipts.json`；共 40）：
- 本地文件 = 条目里的 `source`（形变包在 `$P\media\breaking-airflare\r2-v38\af-dev-r6-r1\…`，目录文件在 `$P\…`）；上传前核 `source` 字节数 / SHA-256 = 条目 `bytes` / `sha256`，不等就停下回报。
- 先 HEAD/GET 该 objectKey：不存在（404）→ 上传，Content-Type **必须用条目里的 `contentType`**（本批有 `model/gltf-binary`、`application/wasm`、`text/javascript`、`text/markdown`、`text/plain`、`application/zstd`、`application/octet-stream`、`application/json`；**`application/zstd`（`assets/af-r6-surface.zst`）与 `text/plain`（3 个许可文件）是 r2-v37 没用过的新类型**；上传脚本若只认识固定几种类型、不能原样设置，停下回报，不要改脚本），再回读核验字节数和 SHA-256；
- 已存在且一致 → 记为通过，跳过；**已存在但不一致 → 停下，原样回报该 objectKey，不覆盖**；
- objectKey 不以 `pack/r2-v1/media/breaking-airflare/r2-v38/af-dev-r6-r1/` 或 `pack/r2-v38/` 开头（尤其 `pack/channels/`、`pack/r2-v37/`、`pack/r2-v1/media/breaking-airflare/r2-v35/` 等旧前缀、`pack/r2-v1/plans/*`）→ 停下回报；
- HTTP 429 / 5xx、IncompleteRead、连接被重置、超时、字节数不符：等 2、4、8、16、32、60 秒重试，最多 6 次，**只重读、不重传、不覆盖**；都失败停下回报；
- 每个对象之间间隔 0.2 秒；日志写 `$W\upload.log`；User-Agent 用 `curl/8.5.0` 或与以前相同的。**任何 DELETE 都不许发**。
- 中断后续跑：**只重跑本步**；已存在且一致的跳过。

回报：上传脚本检查三条的输出；新上传数 / 已存在跳过数 / 总 40。

## G. 线上核对（只读）
```powershell
python tools/airflare-r2-v38/publish/verify_r2_v38.py online   "$P\catalog.json" --plan "$P\plan.json"
python tools/airflare-r2-v38/publish/verify_r2_v38.py channels "$P\catalog.json" --before "$W\channels-before.json"
curl.exe -s -o NUL -w "%{http_code} %{size_download}`n" https://media.uuugk.win/pack/r2-v38/catalog.json                                                                       # 200 与 D 步字节数
curl.exe -s -o NUL -w "%{http_code} %{size_download} %{content_type}`n" https://media.uuugk.win/pack/r2-v1/media/breaking-airflare/r2-v38/af-dev-r6-r1/af-r6-deformation.json  # 200 9718 application/json
curl.exe -s -o NUL -w "%{http_code} %{size_download} %{content_type}`n" https://media.uuugk.win/pack/r2-v1/media/breaking-airflare/r2-v38/af-dev-r6-r1/assets/af-r5-r7-solver.wasm  # 200 7210 application/wasm
curl.exe -s -o NUL -w "%{http_code} %{size_download} %{content_type}`n" https://media.uuugk.win/pack/r2-v1/media/breaking-airflare/r2-v38/af-dev-r6-r1/assets/af-r6-surface.zst     # 200 463813 application/zstd
curl.exe -s -o NUL -w "%{http_code} %{size_download}`n" https://media.uuugk.win/pack/r2-v1/media/breaking-airflare/r2-v37/af-dev-r5-r1/af-r5-deformation.json                  # 200 7306（r5 对象仍在，没覆盖）
curl.exe -s -o NUL -w "%{http_code} %{size_download}`n" https://media.uuugk.win/pack/r2-v37/catalog.json                                                                       # 200 6318323（r2-v37 仍在，没动）
curl.exe -s -o NUL -w "%{http_code}`n" https://media.uuugk.win/pack/channels/af-plans/beta.json                                                                                  # 404
```
1. online 退出码必须 0（`checked` 73 = 新上传 40 + 沿用 15（plans r5 / 口播清单 r4 / r9f 轨道 / af-plans-r1 / r2-v35 循环轨道 / r2-v37 的 r5 形变描述 / r2-v35 AF 成片 3 / r2-v34 阶段封面与首启图 6）+ 抽查 6 个未改动作 18 个旧成片，`failed` 0；
   形变包 36 个另核线上 Content-Type = 条目 `contentType`，不符也算失败）。
2. channels 退出码必须 0（`checked` 6）：dev / beta / stable / af-plans/dev 四个指针与 A 步原文逐字相同（dev r2-v37、beta / stable r2-v32、af-dev = A 步 snapshot 值），af-plans/beta、stable 仍 404。不同：停下，原样回报，**不要改指针**。

回报：九条命令的最后一行原文。

## H. 最终回报（话题内 @hark-sk）
「AF r2-v38 已上传（breaking-airflare 的 motionTrack.deformation 换成 AF dev 形变包 af-dev-r6-r1，36 个文件），指针未动」+ `$P\report.json` 里 `catalog.sha256` / `catalog.bytes`（**下一张指针卡要用这两个值**）
+ `semantic.sha256` / `semantic.bytes` + `receipts`（36 / 8377640）+ 上传对象数（新传 / 跳过 / 总 40）+ online / channels 最后一行 + 临时 worktree 已删 + 总耗时。

## 续跑规则（速查）
| 中断在 | 怎么续 |
|---|---|
| A | 从 `cd $H` 起重跑（`channels-before.json` 已存在时 snapshot 会拒绝覆盖 —— **不要删它**，直接进 D） |
| D | build 可重跑（同一提交；`$P\media` 下已有的形变包文件字节相同就沿用，不同或多出别的文件会拒绝；pointer-preview 时间会变，目录 SHA 不变；E 步要重跑）；verify 只读（**F 开始后禁止重跑 build**） |
| E | 只读，可重跑；清理前必须先核 `status --porcelain` |
| F | 只重跑本步：已存在且一致的跳过，不覆盖；不一致停下 |
| G | 只读，可重跑 |

## 附：脚本与文件（本分支 `tools/airflare-r2-v38/`）
| 文件 | 作用 |
|---|---|
| `publish/airflare-r2v38-fields.json` | 依据、唯一改动、形变包来源（分支 / 提交 / 目录 / manifest SHA）、对象键前缀、写死的 deformation 描述（与被替换的 r5 描述）与 36 个文件清单、manifest 建议前缀（不用）、AF 计划包沿用 |
| `publish/build_r2_v38.py` | D 步：git 原字节取形变包并三方互核、写 `$P\media\…`、生成 r2-v38 目录、plan.json（40）、media-receipts（36）、两个指针预览（不上传）；逐字段核对 + deformation 换回 r5 = r2-v37 原字节；report.json 的 `deformationPackage.vsR5` 列出与 r5 同字节的文件 |
| `publish/verify_r2_v38.py` | snapshot / --dry-run / local / absent / online / channels 核对（只读） |
| `publish/af38_preflight_test.dart`、`plans38_preflight_test.dart`、`afplans38_preflight_test.dart` | E 步与指针卡的 SDK 预检（flutter test） |
| `publish/af38_catalog_check.dart` | 纯 Dart 核对（可选；hark-sk 沙箱已用六版 SDK 跑过） |
| `publish/base-r2-v37/`、`live-before/` | 线上 r2-v37 目录两份；四个渠道指针切换前原字节（plans r5 与口播清单 r4 沿用 `tools/airflare-r2-v35/publish/base-plans-r5/`） |
| `publish/test_publish.py` | 沙箱端到端自测（要先 fetch `codex/body-deform-r1`） |
| `publish/pointer_r2v38.py`、`POINTER-R2-V38-DEV.md` | 下一张卡：切共享 dev + AF dev 指针（两个都 If-Match 覆盖） |
