# 任务卡：练前热身 r5 面墙画弧摆腿（圆弧）—— 导出 1 个动作 + 新 pack r2-v32 + 上传（**本卡不切任何指针**；Windows 本机渲染机器人 Codex-3D-渲染 照抄）

依据：开哥本人 2026-11-29 02:55 主聊天：「你把这个动作优化以后，然后更新到我们动作库，然后推进…你帮我推进后续的工作」——
t-wall-leg-arc-swing 圆弧修正：改动作、出样片、自审、正式渲染、发新 pack、切 dev（beta / stable、Play / App Store 等开哥醒后确认）。
本卡只做到「r2-v32 对象全部上传并线上核对」，**三个渠道指针一个都不写**；切 dev 是下一张卡 `POINTER-R2-V32-DEV.md`（同目录），由 hark-sk 看过本卡回报后再派。
做法、红线照抄 r2-v31（`codex/flare-warmup-r2-v31-publish` 666437e4 的 `tools/flare-warmup-r2-v31/publish/PUBLISH-R2-V31.md`），只换版本、名单、路径和数字；
**本批没有语音合成、没有计划口播、没有新 plans**（理由见「内容」）。

只照抄下面的命令，不判断画面好坏，不改任何代码、配方、配置、文字。遇到本卡没写的情况：停下，把最后一行输出原文贴到话题里。
每做完一步（A–H）在派任务的那条飞书话题里回复并 @hark-sk，正文 = 「热身 r2-v32 第 X 步」+ 该步要求回报的内容（原样，不加评价）。
**任何一步报错、退出码不对、或结果与本卡写的不一样，就停下，把完整报错原样回报，不要自己修、不要重试别的命令。**

## 固定值（仅供核对）
| 项 | 值 |
|---|---|
| 发布分支 | `codex/flare-warmup-r2-v32-publish`（从 `codex/flare-warmup-r2-v31-publish` @ `666437e4` 开出，合入 `codex/flare-warmup-r5` @ `d6b5ceb0`；加 `tools/flare-warmup-r2-v32/`；不改任何已有文件） |
| 渲染 | **另一张卡已在跑**：`tools/flare-warmup-r4/produce.mjs --final`（分支 `codex/flare-warmup-r5` @ `d6b5ceb0`，RENDER `5562c4bef229edc3a290010466c591525e47a782`），默认输出 `F:\PoseHub-v3\runs\2026-11-27_flare-warmup-r4-final_5562c4b`，总览 `qa/flare-warmup-r4-final`。**本卡不渲染**，只用它的输出。`--final` 不接受 `--only`，4 个热身 r4 动作都重出了：**只导出 / 上传 t-wall-leg-arc-swing**，另 3 个只核母帧（内容与 r2-v31 的 c630af2 逐字节相同），不导出、不上传 |
| 换片动作 | `t-wall-leg-arc-swing` 面墙画弧摆腿（r5：扫腿改成一条圆弧）；另 3 个（`t-high-plank-back-kick`、`glute-max-A-straight-line`、`t-prone-straight-leg-raise`）目录条目沿用 r2-v31 |
| 线上基线 | `pack/r2-v31/catalog.json` 6,299,808 B，SHA `b4335b961498db4d909d69dea7e3431c0e0dff4f3f32d1dce4b78d7400f26e62`；`catalog/catalog.json` 389,838 B `b96c4fc7…`（= 本分支 `base-r2-v31/`）；plans `flare-plans-r5` 40,530 B `319e497a…`、口播清单 `flare-plan-voice-r4` 191,599 B `4d237b25…`（= `base-plans-r5/`） |
| 指针（2026-11-29 03:2x hark-sk 读） | dev：r2-v31 + plans flare-plans-r5，SHA `dcb48955e8d0b2810f0a8586e0b9cc0f3ac6ebf021ab698d5648920ea0ed812f`；beta / stable 同字节：r2-v30 + plans flare-plans-r4，SHA `de2e266a7cc379d72c6a844e905a111d30d98cffa475ba0f0a2df09911565402`（= `live-before/<渠道>-pointer.json`）；`pack/r2-v32`、`pack/r2-v33` 的 catalog.json 都是 404。**本卡结束时必须还是这样** |
| 语音 | **不合成**：t-wall-leg-arc-swing 的文字稿自 c630af2 起没改，14 段口播（中英 name / primaryCue / 三句相位 / 2 句 voiceGuide）文字与 r2-v31 逐字相同，目录里沿用 `voice/t-wall-leg-arc-swing/r2-v31/` 的对象（build 逐句核，不同就拒绝） |
| plans | **不发新 plans**：沿用 `flare-plans-r5`（这一项 voiceCue「腿伸直、脚背绷直，从左前上方画大弧到右侧高处」= 文字稿主要领，没变；`min_catalog_pack` r2-v31，SDK 按数字比较，r2-v32 满足）与 `flare-plan-voice-r4` |
| SDK 预检 | 目录六版：0.8.0 `036b5fcdc8bbe3e7ed13e629accf2287c3004ad8`；1.0.1 `85b57fda632f1f25eb94514d44e00e214cf9f7f5`；1.0.2 `e23f3ba0eee763fa5fd00ac4b27ca177480a7d1b`；1.0.3 `5570c93b1fd1573f59a18611ae2ffee3b482e860`；1.0.3-detail `e43d38323f35d9b3b70d741a922a711e9ecba78e`；1.0.4 `bc1055e8ef179110f014113dacee63657f9e0bc6`。plans 四版：1.0.2 / 1.0.3 / 1.0.3-detail / 1.0.4（0.8.0、1.0.1 没有 plans） |

内容（仅供记录）：r2-v32 = 线上 r2-v31（300 个动作）**299 个逐字节不变** + t-wall-leg-arc-swing 换成片：`files` 换成 `media/t-wall-leg-arc-swing/r2-v32/` 新成片，
`source`（branch codex/flare-warmup-r5、renderCommit 5562c4b、spec SHA、mediaSet）、`mediaRevision` / `revision`（r2-v32）、`repairReason`、`recipe`（同路径新 SHA）、
`trainingSemantics.evidence` 里的配方 SHA、`rhythm` 的 fps / frames / durationSeconds / coverFrame（取新母帧 / 成片包）换新；文字、语音、voiceGuide、状态标志不变。
semantic catalog drills 逐字节不变（只更新 source / generatedAt）。
新对象键只追加，**共 7 个**：成片 3 个（`pack/r2-v1/media/t-wall-leg-arc-swing/r2-v32/`）+ 目录 `pack/r2-v32/` 4 个（`catalog.json`、`catalog/catalog.json`、`report.json`、`media-receipts.json`）。

## 路径
```powershell
$H = "E:\AII-3D\3D-Pose-Hub-worktrees\human-polish-v3-20261110"
$R = "<派卡消息里的正式渲染目录；默认 F:\PoseHub-v3\runs\2026-11-27_flare-warmup-r4-final_5562c4b>"
$P = "F:\PoseHub-v3\app-pack\r2-v32"
$W = "F:\PoseHub-v3\work\warmup-r2-v32-upload"
$BD = "$H\tools\flare-warmup-r2-v32\publish\base-r2-v31"
$PD = "$H\tools\flare-warmup-r2-v32\publish\base-plans-r5"
```
（本卡 PowerShell 变量名两两不同且不只差大小写：`$H $R $P $W $BD $PD $C $S $T $ver $o $x`。）

## 红线
- **不写任何渠道指针**：`pack/channels/dev.json`、`beta.json`、`stable.json` 一个都不写、不改、不删。`pointer-preview.json` 只给 E 步本地预检用，**不上传**，也不在 `plan.json` 里。
- **不删除、不移动、不改名 `F:\PoseHub-v3\runs\` 下任何已有东西**（含 `$R` 本身、所有旧渲染、样片、`_quarantine`）；`F:\PoseHub-v3\app-pack\r2-v31` 及更早目录不动；R2 上已有对象（旧成片 / 语音、`pack/r2-v14`…`pack/r2-v31`、plans r1–r5、plan-voice r1–r4）一律不动。
- **只导出、只上传 t-wall-leg-arc-swing**：另 3 个热身 r4 动作虽然在 `$R` 里重出了，**不要导出、不要上传**（`$P\media\` 下只能有 t-wall-leg-arc-swing，build 会拒绝多出来的）。不合成任何语音、计划口播，不发 plans。
- **整机同时只跑这一个任务**；`$R\_run\LOCK` 还在（渲染没跑完）就**不开始**；有人派别的渲染 / 上传，回复「热身 r2-v32 占用中」。
- 不合并 PR、不推任何分支、不打 tag、不发 Release、不提审、不上架、不 force、不改任何仓库代码，不碰 SDK / Flare / Hip 仓库（E 步只建临时 SDK worktree，只读，只放两个测试文件）。
- **F 步一旦开始上传（`$W\upload.log` 里有任何一条 PUT），就不准再重跑导出或 D（build）**：重跑会生成不同字节。若 F 开始后发现需要重跑：停下回报，**不覆盖任何已传对象**，等指示。

## A. 准备（渲染已结束 + Git 基线对齐 + 自测 + 线上只读快照）
```powershell
Test-Path "$R\_run\LOCK"                         # 必须 False（渲染还在跑就停下，等它结束再来）
Get-Content "$R\_run\render.json"                # 回报原文：renderCommit 必须 5562c4bef229edc3a290010466c591525e47a782，final 必须 true
cd $H
git status --porcelain --untracked-files=no      # 必须没有输出，否则停下回报
git fetch origin
git checkout --detach origin/codex/flare-warmup-r2-v32-publish
git log --oneline -1                             # 回报这一行
git rev-parse HEAD                               # 必须 = 派卡消息里的 40 位，否则停下
git rev-parse origin/codex/flare-warmup-r2-v32-publish     # 必须同上（本地 = 远端）
git merge-base --is-ancestor 666437e44cc3183f6344cd30caf89f1fcff138dc HEAD; echo $LASTEXITCODE      # 必须 0（r2-v31 发布分支，含 Windows UTF-8 修复）
git merge-base --is-ancestor d6b5ceb0f028dcfc05f7c42dd5dd4cbb4a79344e HEAD; echo $LASTEXITCODE      # 必须 0（热身 r5 分支）
git diff --quiet 5562c4bef229edc3a290010466c591525e47a782 HEAD -- catalog/production/flare-warmup-r4/recipes catalog/production/flare-warmup-r4/text drill-anim/specs tools/flare-warmup-r4/actions.json; echo $LASTEXITCODE   # 必须 0（配方 / spec / 文字 = 渲染内容）
$C = git rev-parse HEAD
New-Item -ItemType Directory -Force $W | Out-Null
python tools/flare-warmup-r2-v32/publish/test_publish.py                    # 最后一行 {"passed": 98, "total": 98, "failed": []}；退出码 0（只用本机临时目录，不联网）
python tools/flare-warmup-r2-v32/publish/verify_r2_v32.py snapshot "$W\channels-before.json"
```
- 渲染目录核对：`$R\masters\<id>\layer-manifest.json`、`$R\packages\<id>\package.json`、`$R\packages\<id>\v5-toon\` 四个动作都要有（缺就停下回报；另 3 个 build 也要核母帧）。
- snapshot 最后一行必须 `"ok": true`、`packs` = dev `r2-v31` / beta `r2-v30` / stable `r2-v30`、`plans` = dev `flare-plans-r5` / beta、stable `flare-plans-r4`、`r2v32Status` 404、`r2v33Status` 404、
  `r2v31Catalog` = 200 / 6299808 / `b4335b961498`、`plansR5` 200、`planVoiceR4` 200。它把三个指针原文存进 `$W\channels-before.json`（G 步核对用，存了就不要动它）。不是 `"ok": true`：停下回报。
- `$P` 不应已存在（中断后续跑例外）；已存在就停下回报，不要删、不要改名。F 盘剩余不少于 2 GB。
- python 不叫 `python` 时先 `$env:PYTHON='<python.exe 路径>'`，下面的 `python` 都换成该路径；ffmpeg、ffprobe 在 PATH（与 r2-v31 同一环境）。

回报：render.json 原文、`git log --oneline -1` 原文、两个 merge-base 与 diff 退出码、test_publish 最后一行、snapshot 最后一行、F 盘剩余 GB。

## B. 导出（不渲染；只 1 个动作）
用与 r2-v18…r2-v31 **同一个生产导出器、同一套参数**（x264 crf27 slow，720×1440 yuv420p，rgb 在上、alpha 在下；cover 640 webp、thumbnail 192 webp、质量 80），只换输入、版本号和名单：
- 名单（**只 1 个**）：`t-wall-leg-arc-swing`；输入：`$R\packages\t-wall-leg-arc-swing\v5-toon\`；
- 输出（共 3 个文件）：`$P\media\t-wall-leg-arc-swing\r2-v32\t-wall-leg-arc-swing.rgb-alpha.mp4`、`.cover.alpha.webp`、`.thumbnail.alpha.webp`；
- 已存在且非空的输出跳过；x264 报 malloc / 内存错误：线程 1 重试一次，仍失败停下；缺 `$R\packages\t-wall-leg-arc-swing\package.json` 或 `v5-toon` 成片：停下回报。
- **不要**导出另 3 个动作（`$P\media\` 下只能有 `t-wall-leg-arc-swing\r2-v32\` 这 3 个文件）。

回报：导出文件数（应 3）、失败数、成片时长（约 8 s）。

## C. 语音 / 计划口播 —— 本批**没有**这一步
t-wall-leg-arc-swing 的文字稿没改，目录口播 14 段沿用 r2-v31 的对象；计划口播与 plans 沿用 flare-plan-voice-r4 / flare-plans-r5。**不要跑任何语音合成脚本**，直接做 D。

## D. 生成 r2-v32 目录 + 本地核对 + 线上空号核对
```powershell
python tools/flare-warmup-r2-v32/publish/build_r2_v32.py --out $P --source-commit $C --render-root $R --media-root $P
python tools/flare-warmup-r2-v32/publish/verify_r2_v32.py local  "$P\catalog.json" --media-root $P
python tools/flare-warmup-r2-v32/publish/verify_r2_v32.py absent "$P\catalog.json" --plan "$P\plan.json"
(Get-FileHash -Algorithm SHA256 "$P\catalog.json").Hash.ToLower(); (Get-Item "$P\catalog.json").Length
(Get-FileHash -Algorithm SHA256 "$P\catalog\catalog.json").Hash.ToLower(); (Get-Item "$P\catalog\catalog.json").Length
Test-Path "$P\channels"; Test-Path "$P\plans"    # 都必须 False
```
- build 退出码 0，最后一行 `"ok": true`、`problemCount` 0、`uploadFiles` 7、`mediaFiles` 3、`replaced` 1、`untouched` 299、`voiceReused` 14、`rendersChecked` 4、
  `plans` = `{"version": "flare-plans-r5", "kept": true, "bytes": 40530, "sha256": "319e497a…"}`、`rhythm`（新母帧的 fps / frames / durationSeconds / coverFrame，原样回报）。
  它核：`$R\_run\render.json` = 5562c4b + final、没有 LOCK；4 个动作母帧 complete、v5-toon、profile v5、1080 / 30 fps、crotchfix-v5-r2、不是样片、母帧配方 = 本分支配方；
  另 3 个的配方 = r2-v31 目录记录、帧数 / 时长与 r2-v31 相同；t-wall-leg-arc-swing 的视频与 r2-v31 不同（封面 / 缩略图若字节相同只记 notes，属正常）、
  14 段口播文字 = 文字稿；299 个动作与 semantic drills 逐字节不变；plans r5 的 drill 都在 r2-v32 AI catalog、这一项 voiceCue = 主要领。
  不是 0：停下，回报 build 输出原文（前 50 行）和 `$P\report.json` 里 `problems`。
- 第一个 Get-FileHash 必须 = build 最后一行 `catalog.sha256`，字节数 = `catalog.bytes`（约 6.3 MB）；第二个 = `semantic.sha256` / `semantic.bytes`。
- verify local 退出码 0（`checked` 3）；verify absent 退出码 0（`checked` 7 = 7 个对象键线上都还不存在）。不是 0：停下回报最后一行 JSON，不上传。
- **F 步开始后不准再跑 build**。

回报：build 最后一行 JSON（含 `notes`）；两个 verify 的最后一行 JSON；两组 Get-FileHash 值与字节数。

## E. 本地 SDK 预检（上传前；目录六版 + plans 四版）
在 ugk-3d-pose-sdk 仓库建六个临时 worktree（先 `git fetch origin --tags`；`git fetch origin e43d38323f35d9b3b70d741a922a711e9ecba78e`）：
```powershell
$S = "<ugk-3d-pose-sdk 仓库目录>"
cd $S
git fetch origin --tags; git fetch origin e43d38323f35d9b3b70d741a922a711e9ecba78e
$T = [ordered]@{ '0.8.0'="$S-w32-080"; '1.0.1'="$S-w32-101"; '1.0.2'="$S-w32-102"; '1.0.3'="$S-w32-103"; '1.0.3-detail'="$S-w32-103d"; '1.0.4'="$S-w32-104" }
git worktree add --detach $T['0.8.0']        036b5fcdc8bbe3e7ed13e629accf2287c3004ad8
git worktree add --detach $T['1.0.1']        85b57fda632f1f25eb94514d44e00e214cf9f7f5
git worktree add --detach $T['1.0.2']        e23f3ba0eee763fa5fd00ac4b27ca177480a7d1b
git worktree add --detach $T['1.0.3']        5570c93b1fd1573f59a18611ae2ffee3b482e860
git worktree add --detach $T['1.0.3-detail'] e43d38323f35d9b3b70d741a922a711e9ecba78e
git worktree add --detach $T['1.0.4']        bc1055e8ef179110f014113dacee63657f9e0bc6
$env:W32_MODE='local'; $env:W32_PACK_DIR=$P; $env:W32_BASE_DIR=$BD; $env:W32_PLANS_DIR=$PD
foreach ($ver in $T.Keys) {
  Copy-Item "$H\tools\flare-warmup-r2-v32\publish\warmup32_preflight_test.dart" "$($T[$ver])\packages\ugk_trainer_runtime\test\"
  if ($ver -notin @('0.8.0','1.0.1')) { Copy-Item "$H\tools\flare-warmup-r2-v32\publish\plans32_preflight_test.dart" "$($T[$ver])\packages\ugk_trainer_runtime\test\" }
  Push-Location "$($T[$ver])\packages\ugk_trainer_runtime"; flutter pub get
  $o = flutter test test/warmup32_preflight_test.dart 2>&1 | Out-String; $x = $LASTEXITCODE
  ($o + "`nFLUTTER_EXIT $x`n") | Set-Content -Encoding UTF8 "$W\local-$ver.log"
  if ($ver -notin @('0.8.0','1.0.1')) {
    $o = flutter test test/plans32_preflight_test.dart 2>&1 | Out-String; $x = $LASTEXITCODE
    ($o + "`nFLUTTER_EXIT $x`n") | Set-Content -Encoding UTF8 "$W\local-plans-$ver.log"
  }
  Pop-Location
}
cd $H
```
（只读本地文件，不联网、不读不写线上指针。）十个日志都必须有 `All tests passed`、`FLUTTER_EXIT 0`。
- 六个 `WARMUP32_PREFLIGHT` 行：`sdk` 依次 0.8.0 / 1.0.1 / 1.0.2 / 1.0.3 / 1.0.3 / 1.0.3（临时锁与 1.0.4 也报 1.0.3）、`mode` local、`outcome` updated、`localPack` r2-v31、`pack` r2-v32、
  `catalogSha256` = D 步值、`actions` 300、`changedActions` ["t-wall-leg-arc-swing"]、`untouchedFieldDiff` 0、`fixFieldsOutsideAllowed` []、`newMediaFiles` 3、`badMediaFiles` 0、
  `fixVoiceSameAsBase` true、`fixRenderCommit` 5562c4b…、`semanticComplete` 299、`pending` ["breaking-airflare"]、`voiceGuideActions` 299、`noVoiceGuide` ["breaking-airflare"]、
  `guideSentences` = `baseGuideSentences`、`missingClips` 0、`textMismatch` 0、`aiCatalogProblems` 0、`aiHasFix` true、`problems` []。（1.0.2 起 `events` 里多一条 `plans.updated`，属正常；`unrouted` 应为 []。）
- 四个 `PLANS32_PREFLIGHT` 行（1.0.2 / 1.0.3 / 1.0.3-detail / 1.0.4）：`outcome` updated、`events` 含 `plans.updated`、`pointerPlans` / `plansVersion` flare-plans-r5、`plansSha256` 319e497a…、`minCatalogPack` r2-v31、
  `warmupItems` 25、`sections` {"stretch":18,"activation":7}、`unknownDrills` []、`voiceFiles` 185、`newVoiceClips` 4 条、`newVoiceMissing` []、`fixCueMatchesCatalog` true、`r2v30Snapshot` null、`problems` []。
任一不通过：停下，原样回报那一整行和报错，**不上传**（临时 worktree 先留着，等指示）。

清理（预检全部通过后马上做）：每个 worktree 先看改动，只允许 ` M …analysis_options.yaml`、`?? packages/ugk_trainer_runtime/test/warmup32_preflight_test.dart`、
`?? packages/ugk_trainer_runtime/test/plans32_preflight_test.dart`（后者只在 1.0.2 起的四个）；`pubspec.lock` 出现 M 或多一处都停下回报、不删：
```powershell
foreach ($ver in $T.Keys) { "== $ver"; git -C $T[$ver] status --porcelain }
cd $S; foreach ($ver in $T.Keys) { git worktree remove --force $T[$ver] }; git worktree prune; git worktree list; cd $H
```
回报：六行 `WARMUP32_PREFLIGHT` + 四行 `PLANS32_PREFLIGHT`（每个日志摘一行，原样）；六个 worktree 的 `status --porcelain` 原文；`git worktree list` 原文。

## F. 上传（限速、可续跑、只追加，共 7 个对象）
**先查上传脚本**：
```powershell
python -m py_compile <你的上传脚本路径>; echo $LASTEXITCODE                 # 必须 0
python -m pyflakes <你的上传脚本路径>                                       # 装了就跑：不能有 "undefined name"；没装就跳过并回报「无 pyflakes」
Select-String -Path <你的上传脚本路径> -Pattern '^\s*(import|from)\s'       # 回报原文（用到 re. 就必须有 import re）
```
然后用与 r2-v18…r2-v31 相同的上传方式，按 `$P\plan.json` 的顺序逐条处理，一次一个对象，不并发（3 个成片 → 最后 4 个 `pack/r2-v32/` 目录文件，共 7）：
- 先 HEAD/GET 该 objectKey：不存在（404）→ 上传（Content-Type 用条目里的 `contentType`：成片 `video/mp4` / `image/webp`，目录 `application/json`），再回读核验字节数和 SHA-256 与清单一致；
- 已存在且字节数和 SHA-256 一致 → 记为通过，跳过；**已存在但不一致 → 停下，原样回报该 objectKey，不覆盖**；
- objectKey 不以 `pack/r2-v1/media/t-wall-leg-arc-swing/r2-v32/` 或 `pack/r2-v32/` 开头（尤其 `pack/channels/`、`pack/r2-v1/voice/`、`pack/r2-v1/plans/`、`pack/r2-v1/plan-voice/`、另 3 个动作的媒体）→ 停下回报；
- HTTP 429 / 5xx、IncompleteRead、连接被重置、超时、读到的字节数与 Content-Length 不符：等 2、4、8、16、32、60 秒重试，最多 6 次，**只重读、不重传、不覆盖**；都失败停下回报；
- 每个对象之间间隔 0.2 秒；日志写 `$W\upload.log`；User-Agent 用 `curl/8.5.0` 或与以前相同的（Python 默认值会被 Cloudflare 403）。
- 中断后续跑：**只重跑本步**；已存在且一致的跳过。若续跑时发现 `$P\plan.json` 的 SHA 与已传对象不一致（说明导出 / D 被重跑过）：停下回报，不覆盖。

回报：上传脚本检查三条的输出；新上传数 / 已存在跳过数 / 总 7。

## G. 线上核对（只读）
```powershell
python tools/flare-warmup-r2-v32/publish/verify_r2_v32.py online   "$P\catalog.json" --plan "$P\plan.json"
python tools/flare-warmup-r2-v32/publish/verify_r2_v32.py channels "$P\catalog.json" --before "$W\channels-before.json"
curl.exe -s -o NUL -w "%{http_code} %{size_download}`n" https://media.uuugk.win/pack/r2-v32/catalog.json                                   # 200 与 D 步字节数
curl.exe -s -o NUL -w "%{http_code} %{size_download}`n" https://media.uuugk.win/pack/r2-v1/media/t-wall-leg-arc-swing/r2-v32/t-wall-leg-arc-swing.rgb-alpha.mp4   # 200 与成片字节数
curl.exe -s -o NUL -w "%{http_code} %{size_download}`n" https://media.uuugk.win/pack/r2-v1/plans/flare-plans-r5/flare-plans.json            # 200 40530（沿用，没动）
```
1. online 退出码必须 0（`checked` 41 = 新上传 7 + 沿用的 r2-v31 语音 14 段 + plans r5 与口播清单 r4 各 1 + 抽查 6 个未改动作 18 个旧成片，`failed` 0）。
2. channels 退出码必须 0：三个指针与 A 步原文逐字相同（dev r2-v31、beta / stable r2-v30）。不同：停下，原样回报，**不要改指针**。
3. Pose-Hub 工作树保持在本卡提交不动；`$R`、`$P`、`$W` 全部保留。

回报：五条命令的最后一行原文。

## H. 最终回报（话题内 @hark-sk）
「热身 r2-v32 已上传（只换 t-wall-leg-arc-swing 成片；语音、plans 沿用），指针未动」+ `$P\report.json` 里 `catalog.sha256` / `catalog.bytes`（**下一张指针卡要用这两个值**）
+ `semantic.sha256` / `semantic.bytes` + `rhythm.after` + `notes` + 上传对象数（新传 / 跳过 / 总 7）+ online 最后一行 + channels 最后一行 + 临时 worktree 已删 + 总耗时。

## 续跑规则（速查）
| 中断在 | 怎么续 |
|---|---|
| A | 从 `cd $H` 起重跑（`$W` 已存在不算错；`channels-before.json` 已存在时 snapshot 会拒绝覆盖 —— **不要删它**，直接进 B） |
| B | 导出器原命令重跑，已存在且非空的跳过 |
| D | build 可重跑（覆盖 `$P` 里的目录文件，目录 SHA 会变，E 步要重跑）；verify 只读（**F 开始后禁止重跑 build**） |
| E | 只读，可重跑；清理前必须先核 `status --porcelain` |
| F | 只重跑本步：已存在且一致的跳过，不覆盖；不一致停下 |
| G | 只读，可重跑 |

## 附：脚本与文件（本分支 `tools/flare-warmup-r2-v32/publish/`）
| 文件 | 作用 |
|---|---|
| `build_r2_v32.py` | D 步生成 r2-v32 目录（只换 t-wall-leg-arc-swing 成片）、semantic catalog、plan.json（7 个）、pointer-preview.json（不上传）；逐字段核对；不生成任何 channels / plans |
| `verify_r2_v32.py` | snapshot / --dry-run / local / absent / online / channels 核对（只读） |
| `warmup32_preflight_test.dart` | E 步目录预检（六版）、指针卡线上预检 |
| `plans32_preflight_test.dart` | E 步 plans 预检（1.0.2 起四版；plans r5 + r2-v32）、指针卡线上预检 |
| `catalog32_check.dart` | 纯 Dart 目录 + 计划核对（不需要 Flutter 引擎；hark-sk 沙箱用它对六版 SDK 核过） |
| `base-r2-v31/`、`base-plans-r5/`、`live-before/` | 线上 r2-v31 目录两份；线上 plans r5 与口播清单 r4；三个渠道切换前指针原字节（SHA 写死在脚本里） |
| `sandbox/` | hark-sk 沙箱核对（纯 Dart 六版目录 + SDK plans 解析；渲染机不用跑） |
| `make_fixture.py`、`test_publish.py` | 沙箱端到端自测（夹具成片是纯色占位；98 项） |
| `pointer_r2v32.py`、`POINTER-R2-V32-DEV.md` | 下一张卡：只切 dev（beta / stable 以后另派） |
