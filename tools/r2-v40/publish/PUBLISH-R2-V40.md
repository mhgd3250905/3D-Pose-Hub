# 任务卡：r2-v40 视觉审核修复发布 —— 收已审候选成片（39 个动作：32 个换成片 / 封面 / 缩略图，4 个只换成片，2 个换封面 / 缩略图与封面帧，1 个只改封面帧）+ 新 pack r2-v40 + 上传 104 个新媒体与 4 个目录文件（**本卡不渲染、不导出、不切任何指针**；Windows 本机渲染机器人 Codex-3D-渲染 照抄）

依据：开哥本人 2026-11-30 15:45 主聊天「同意 我授权了」：视觉审核通过的动作修复发 r2-v40，**只切 dev 与 af-plans/dev**；beta / stable 不动（仍 r2-v32）；合并、tag 仍先问。
审核交接：`codex/r2-v39-visual-audit` @ `c88477c24e45d3e23b191005fe3a6c4a1ca82616` 的 `docs/reviews/r2-v39-hark-handoff/`（`final-review-summary.md`、两份清单、两份整片复核、`wall-rim-off/`）。
本卡只做到「104 个新媒体 + r2-v40 的 4 个目录文件全部上传并线上核对」；**渠道指针一个都不写**。切指针是下一张卡 `POINTER-R2-V40-DEV.md`（同目录），hark-sk 看过本卡回报后再派。
做法、红线照抄 r2-v39（`tools/airflare-r2-v39/publish/PUBLISH-R2-V39.md`）与 r2-v25（`tools/vision-fix-r1/publish/PUBLISH-VFX-R1.md`，多动作换片），只换版本、名单、路径与数字。
r2-v39 及更早的所有对象**全部留着不动**（只追加）：新对象键全在 `pack/r2-v1/media/<id>/r2-v40/` 与 `pack/r2-v40/`。

只照抄下面的命令，不判断画面好坏，不改任何代码、配置、文字、候选文件。遇到本卡没写的情况：停下，把最后一行输出原文贴到话题里。
每做完一步（0、A–H）在派任务的那条飞书话题里回复并 @hark-sk，正文 = 「r2-v40 发布 第 X 步」+ 该步要求回报的内容（原样，不加评价）。**只回报，不评价。**
**任何一步报错、退出码不对、或结果与本卡写的不一样，就停下，把完整报错原样回报，不要自己修、不要重试别的命令。同一个问题第二次出现（哪怕按本卡允许的重试 / 续跑之后）：立即停下回报，不再试。**
**本卡所有命令在同一个 PowerShell 窗口里依次跑**（下面的变量都在 0 步设好；中途换了窗口就先把 0 步「变量」那一段原样再跑一遍——第一行 `$env:PYTHONUTF8="1"; $env:PYTHONIOENCODING="utf-8"` 也要跑）。命令照抄，**不要用反引号 `` `n `` 拼换行**（要换行就用 0 步的写法或 `$NL`）。

## 固定值（仅供核对）
| 项 | 值 |
|---|---|
| 发布分支 | `codex/r2-v40-publish`（从 `codex/airflare-r2-v39-publish` @ `f7a436c7d95da3b2665695efeec13e559d1435e0` 开出；只加 `tools/r2-v40/`；40 位见派卡消息） |
| 审核交接 | `codex/r2-v39-visual-audit` @ `c88477c2`（build 用 `git cat-file blob c88477c2:<路径>` 核 39 个通过配方 + 11 个附加证据的 SHA，与交接清单逐个相同） |
| 名单 | `tools/r2-v40/publish/actions-r2v40.json`：render 32、render-video 4（h-kneeling-pushup、abs-B、h-chair-sit-to-stand、h-band-face-pull：只换成片，新封面 / 缩略图与 r2-v39 现行逐字节相同 → 沿用现行）、cover 2（h-forward-lunge 225→75、t-lsit-open-close 175→60）、metadata 1（h-bulgarian 6→180）。不在名单：t-straddle-planche（撤回，沿用 r2-v19 旧机位）、o-stand-lunge、t-floor-tuck-hold、rotator-cuff-A、h-band-hip-extension、breaking-airflare |
| 候选成片 | `F:\动作产物\r2-v40-candidates\`（首批在根下，含过头臂屈伸重渲子目录；`manifest.json` SHA `c02b36ef976d8979b9d82926ff9b4ae47aa33aaa8a190c391f0759c7e2b91cff`）；`batch2\`（`SHA256SUMS.txt` SHA `6601b34103fb7a270663187e82e5c8ffbbba7cda2a521fca21cdf1ac4d7511d4`）；`batch2-rerender\`（两项关墙边光：hip-flexors-B、h-knee-wall-dorsiflexion-native，6 个文件的字节 / SHA 写死在名单 pin 里）。**全部只读** |
| 线上基线 | `pack/r2-v39/catalog.json` 6,320,519 B `9623cbfb7a639c65654f340b1011c88ae73670c234859f4247ac5cf6a77715be`；`catalog/catalog.json` 389,838 B `562bdf67…`（= 本分支 `base-r2-v39/`）；plans `flare-plans-r5`、AF 计划包 `af-plans-r1` 沿用 |
| 指针（2026-11-30 15:5x CST hark-sk 读，= `live-before/`） | dev = r2-v39 + flare-plans-r5 `d8dcc7d3324d633e2c97a233981baf15534240f7c03a18bd5b6274ef5122b4e2`；`af-plans/dev` = r2-v39 + af-plans-r1 `3fbc3fa0bee782a5ebff7f3a52ba9ed551a860bc7815007678860274fb582d3c`；beta / stable = r2-v32 `ed8e644378593185718e94602f70bcff128fb9785070358bb013711eccd6bfbd`；`af-plans/beta`、`stable` 404；`pack/r2-v40`、`pack/r2-v41` 404。**本卡结束时必须还是这样**（除本卡上传的 108 个对象） |
| 改了什么 | render 32 个：`files.video / cover / thumbnail`（新键 `media/<id>/r2-v40/<id>.{rgb-alpha.mp4,cover.alpha.webp,thumbnail.alpha.webp}`，描述键与顺序不变）+ `source.branch / commit / renderCommit / mediaSet` + `mediaRevision`（r2-v40）+ `revision`（`<id>-r2-v40`）+ `repairReason`；render-video 4 个：只 `files.video` + 同上出处字段（`files.cover / thumbnail` = r2-v39 现行描述符原样）；cover 2 个：`files.cover / thumbnail` + `rhythm.coverFrame`；h-bulgarian：只 `rhythm.coverFrame`。**recipe / sourceRevision / 其余 rhythm / trainingSemantics / latestOverrides / 文字 / 语音一律不改**。顶层只改 `pack / id / sourceCommit / previousPack / mediaDistribution.{version,note,mediaBytes}`。其余 261 个动作（含 breaking-airflare）逐字节不变；39 个条目与顶层换回 = r2-v39 原字节（build 强核） |
| SDK 预检 | 目录六版：0.8.0 `036b5fcdc8bbe3e7ed13e629accf2287c3004ad8`；1.0.1 `85b57fda632f1f25eb94514d44e00e214cf9f7f5`；1.0.2 `e23f3ba0eee763fa5fd00ac4b27ca177480a7d1b`；1.0.3 `5570c93b1fd1573f59a18611ae2ffee3b482e860`；1.0.3-detail `e43d38323f35d9b3b70d741a922a711e9ecba78e`；1.0.4 `bc1055e8ef179110f014113dacee63657f9e0bc6`。Flare plans 四版：1.0.2 起。AF 计划包：只 1.0.4 |

新对象键只追加，**共 108 个**（顺序 = `plan.json`）：104 个新媒体 `pack/r2-v1/media/<id>/r2-v40/…`（render 32 × 3 + render-video 4 × 1 + cover 2 × 2），最后 4 个 `pack/r2-v40/`：`catalog.json`、`catalog/catalog.json`、`report.json`、`media-receipts.json`。

## 红线
- **不写任何渠道指针**：`pack/channels/dev.json`、`beta.json`、`stable.json`、`pack/channels/af-plans/*` 一个都不写、不改、不删。`pointer-preview*.json`、`$P\af-plans\` 只给 E 步本地预检用，**不上传**，也不在 `plan.json` 里。
- **R2 只追加、永不删除**：只上传 `plan.json` 里那 108 个键（只上传本卡对象）；R2 上已有对象一律不动、不覆盖、不删。
- **不渲染、不导出、不改候选**：`F:\动作产物\r2-v40-candidates\` 只读（不移动、不改名、不删、不新建文件）；不动 `F:\PoseHub-v3\runs\`、`F:\PoseHub-v3\app-pack\` 下已有目录（`$P` 是本卡新建的；`F:\PoseHub-v3\app-pack\r2-v39` 只读，E 步 AF 预检要读它）。
- 不合并 PR、不推任何分支、不打 tag、不发 Release、不提审、不 force、不改任何仓库代码；不碰 SDK / Flare / HipLab / AirFlare-App 仓库（E 步只建临时 SDK worktree，只读，只放测试文件）。
- **不要设环境变量 `R40_TEST`**（那是沙箱自测用的；build 最后一行 `testMode` 必须 false）。
- **整机同时只跑这一个任务**；有人派别的渲染 / 上传，回复「r2-v40 发布占用中」。
- **F 步一旦开始上传（`$W\upload.log` 里有任何一条 PUT），就不准再重跑 D（build）**。若 F 开始后发现需要重跑：停下回报，不覆盖任何已传对象，等指示。

## 0. Git 基线 + 变量
```powershell
$env:PYTHONUTF8="1"; $env:PYTHONIOENCODING="utf-8"
$H  = "E:\AII-3D\3D-Pose-Hub-worktrees\human-polish-v3-20261110"
$P  = "F:\PoseHub-v3\app-pack\r2-v40"
$W  = "F:\PoseHub-v3\work\r2-v40-upload"
$CR = "F:\动作产物\r2-v40-candidates"
$AM = "F:\PoseHub-v3\app-pack\r2-v39"
$BD = "$H\tools\r2-v40\publish\base-r2-v39"
$PD = "$H\tools\airflare-r2-v35\publish\base-plans-r5"
$TF = "$H\tools\airflare-r2-v39\track\breaking-airflare-r9g.json"
$LF = "$H\tools\airflare-r2-v39\loop\breaking-airflare-r9g-loop.json"
$PB = "tools/r2-v40/publish/build_r2_v40.py"
$PV = "tools/r2-v40/publish/verify_r2_v40.py"
$PICK = @('--pick','s-pigeon=s-pigeon-camera')   # hark-sk 已定：s-pigeon 取 s-pigeon-camera（32.6° 低前斜，= 审核总表）；不要改
Remove-Item Env:R40_TEST -ErrorAction SilentlyContinue; Remove-Item Env:R40_TEST_ACTIONS -ErrorAction SilentlyContinue; Remove-Item Env:R40_ORIGIN -ErrorAction SilentlyContinue
cd $H
git status --porcelain --untracked-files=no      # 必须没有输出，否则停下回报
git fetch origin
git fetch origin codex/r2-v39-visual-audit
git checkout --detach origin/codex/r2-v40-publish
git log --oneline -1                             # 回报这一行
git rev-parse HEAD                               # 必须 = 派卡消息里的 40 位，否则停下
git rev-parse origin/codex/r2-v40-publish        # 必须同上（本地 = 远端）
git merge-base --is-ancestor f7a436c7d95da3b2665695efeec13e559d1435e0 HEAD; echo $LASTEXITCODE                                  # 必须 0（基于 r2-v39 发布提交）
git cat-file -t c88477c24e45d3e23b191005fe3a6c4a1ca82616                                                                         # 必须 commit（审核交接提交已取到）
git merge-base --is-ancestor c88477c24e45d3e23b191005fe3a6c4a1ca82616 origin/codex/r2-v39-visual-audit; echo $LASTEXITCODE       # 必须 0
git rev-parse origin/codex/r2-v39-visual-audit   # 回报（可以比 c88477c2 新；build 只认 c88477c2）
$C = git rev-parse HEAD
```
（本卡 PowerShell 变量：`$H $P $W $CR $AM $BD $PD $TF $LF $PB $PV $PICK $C $S $T $ver $o $x $NL`，两两不同且不只差大小写。）

回报：`git log --oneline -1` 原文、两个 merge-base 退出码、`git cat-file -t` 输出、`origin/codex/r2-v39-visual-audit` 的 40 位。

## A. 测试（沙箱同款自测，不联网，不碰 F 盘候选）
```powershell
python -c "import PIL; print(PIL.__version__)"; ffprobe -version | Select-Object -First 1; ffmpeg -version | Select-Object -First 1
python tools/r2-v40/publish/test_publish.py      # 约 1–3 分钟；最后一行 {"passed": 57, "total": 57, "failed": []}；退出码 0
```
- Pillow、ffprobe、ffmpeg 任一缺失：停下回报（build 要用 ffprobe 读视频规格、Pillow 读 webp）。

回报：三个版本行原文、test_publish 最后一行。

## B. 预检（只读：线上快照 + 候选扫描）
```powershell
New-Item -ItemType Directory -Force $W | Out-Null
if (Test-Path "$W\channels-before.json") { python $PV snapshot "$W\channels-before.json" --check-only } else { python $PV snapshot "$W\channels-before.json" }
python $PB scan --candidates $CR @PICK --report "$W\scan.json"; echo $LASTEXITCODE
```
- snapshot 最后一行必须 `"ok": true`、`packs` = dev `r2-v39` / beta `r2-v32` / stable `r2-v32` / af-dev `r2-v39`、`plans` = dev / beta / stable `flare-plans-r5`、af-dev `af-plans-r1`、
  `afOtherStatus` 两个 404、`r2v40Status` 404、`r2v41Status` 404、`r2v39Catalog` = 200 / 6320519 / `9623cbfb7a63`、`oldAndReusedChecked` 120（39 个动作的 r2-v39 现行对象 117 + 沿用 3）、`oldAndReusedBad` 0、`newMediaKeysAbsent` 104。
  它把四个指针原文存进 `$W\channels-before.json`（G 步核对用，存了就不要动它）。上一轮 B 步已存过这个文件时（本次重派就是这种情况），上面那行自动改跑 `--check-only`（只读核对、不写文件，`checkOnly` true），**不要删旧文件**。不是 `"ok": true`：停下回报。
- scan 只读（会对候选文件算 SHA、用 ffprobe / Pillow 读规格，约 1–3 分钟）。退出码与处理：
  - **必须 `0`**：最后一行 `"ok": true`、`resolvedCount` 38（要文件的 38 个 = 39 − h-bulgarian；s-pigeon 已由 `$PICK` 定为 `s-pigeon-camera`、render-video 4 个只找成片）、`ambiguous` []、`problemCount` 0 → 进 C。
    `$W\scan.json` 里 `picks` 必须 = `{"s-pigeon": "s-pigeon-camera"}`；`scan` 下 h-kneeling-pushup、abs-B、h-chair-sit-to-stand、h-band-face-pull 四项 `status` ok、`chosen` 只有 `video`、
    `stillsKept` 的 cover / thumbnail 都是 `inVideoDir` = `sameAsCurrent`（预计都是 1 / 1）。
  - `3`（还有歧义）：停下，回报 `$W\scan.json` 里 `ambiguous` 整段原文，等 hark-sk 指示。**不要自己改 `$PICK`。**
  - `1`：停下，回报 `$W\scan.json` 里 `problems` 原文（例如缺文件、清单 SHA 不符、规格不对、帧数 ≠ 240、render-video 成片目录里的封面 / 缩略图与现行不同）。**不要改候选、不要重渲。**
- `$P` 不应已存在（中断后续跑例外）；已存在就停下回报。

回报：snapshot 最后一行；scan 退出码与屏幕最后一行；`$W\scan.json`（UTF-8）里 `picks`、`notes`（原样）、四个 render-video 动作的 `stillsKept`；若有歧义：`ambiguous` 整段。

## C. 准备（全量核对，不写 `$P`）
```powershell
python $PB build --candidates $CR --out $P --source-commit $C --check-only @PICK
Test-Path $P                                     # 必须 False
```
- 最后一行必须 `"ok": true`、`checkOnly` true、`problemCount` 0、`uploadFiles` 108、`mediaFiles` 104、`changed` 39、`untouched` 261、`revertEqualsPrev` true、`modes` = `{"render": 32, "render-video": 4, "cover": 2, "metadata": 1}`、`picks` = `{"s-pigeon": "s-pigeon-camera"}`、`testMode` false。
  前面几行是 notes（原样回报；预计有 hip-flexors-B / h-knee-wall-dorsiflexion-native「不在任何 SHA256SUMS / manifest 里，按交接 pin 的 SHA 接受」与「渲染机报封面取 f156 / f113」类备注）。
- 退出码 1 或 3：停下回报全部输出。

回报：全部输出原文。

## D. 构建（写新媒体、目录与上传清单；不上传）+ 本地核对 + 线上空号核对
```powershell
python $PB build --candidates $CR --out $P --source-commit $C @PICK
python $PV local  "$P\catalog.json"
python $PV absent "$P\catalog.json" --plan "$P\plan.json"
(Get-FileHash -Algorithm SHA256 "$P\catalog.json").Hash.ToLower(); (Get-Item "$P\catalog.json").Length
(Get-FileHash -Algorithm SHA256 "$P\catalog\catalog.json").Hash.ToLower(); (Get-Item "$P\catalog\catalog.json").Length
(Get-ChildItem -Recurse -File "$P\media").Count; ((Get-ChildItem -Recurse -File "$P\media") | Measure-Object -Sum Length).Sum
Test-Path "$P\channels"; Test-Path "$P\plans"    # 都必须 False
```
- build 退出码 0，最后一行 `"ok": true`、`checkOnly` false、数字与 C 步完全相同（`catalog.sha256` / `catalog.bytes` 也必须 = C 步）、`testMode` false。不是：停下回报 build 输出原文（前 50 行）和 `$P\report.json` 里 `problems`。
- 第一个 Get-FileHash = build 最后一行 `catalog.sha256`、字节数 = `catalog.bytes`；第二个 = `562bdf67747c37f0f3c77ee3c7d8974e542b417838f7bab1d8d012e11add975a` / 389838；`media` 下文件数 104、总字节 = build 的 `mediaBytes`。
- verify local 退出码 0（`checked` 110 = semantic + plan 108 条 + 本地 AF 计划包）；verify absent 退出码 0（`checked` 108）。不是 0：停下回报最后一行 JSON，不上传。

回报：build 最后一行 JSON；两个 verify 的最后一行 JSON；两个 Get-FileHash 值与字节数；media 文件数与总字节。

## E. 本地 SDK 预检（上传前；目录六版 + Flare plans 四版 + AF 计划包一版）
```powershell
$NL = [Environment]::NewLine
$S = "<ugk-3d-pose-sdk 仓库目录>"
cd $S
git fetch origin --tags; git fetch origin e43d38323f35d9b3b70d741a922a711e9ecba78e
$T = [ordered]@{ '0.8.0'="$S-r40-080"; '1.0.1'="$S-r40-101"; '1.0.2'="$S-r40-102"; '1.0.3'="$S-r40-103"; '1.0.3-detail'="$S-r40-103d"; '1.0.4'="$S-r40-104" }
git worktree add --detach $T['0.8.0']        036b5fcdc8bbe3e7ed13e629accf2287c3004ad8
git worktree add --detach $T['1.0.1']        85b57fda632f1f25eb94514d44e00e214cf9f7f5
git worktree add --detach $T['1.0.2']        e23f3ba0eee763fa5fd00ac4b27ca177480a7d1b
git worktree add --detach $T['1.0.3']        5570c93b1fd1573f59a18611ae2ffee3b482e860
git worktree add --detach $T['1.0.3-detail'] e43d38323f35d9b3b70d741a922a711e9ecba78e
git worktree add --detach $T['1.0.4']        bc1055e8ef179110f014113dacee63657f9e0bc6
$env:R40_MODE='local'; $env:R40_PACK_DIR=$P; $env:R40_BASE_DIR=$BD; $env:R40_PLANS_DIR=$PD; $env:R40_TRACK_FILE=$TF; $env:R40_LOOP_FILE=$LF; $env:R40_AF_MEDIA_DIR=$AM
foreach ($ver in $T.Keys) {
  Copy-Item "$H\tools\r2-v40\publish\r40_preflight_test.dart" "$($T[$ver])\packages\ugk_trainer_runtime\test\"
  if ($ver -notin @('0.8.0','1.0.1')) { Copy-Item "$H\tools\r2-v40\publish\plans40_preflight_test.dart" "$($T[$ver])\packages\ugk_trainer_runtime\test\" }
  if ($ver -eq '1.0.4') { Copy-Item "$H\tools\r2-v40\publish\afplans40_preflight_test.dart" "$($T[$ver])\packages\ugk_trainer_runtime\test\" }
  Push-Location "$($T[$ver])\packages\ugk_trainer_runtime"; flutter pub get
  $o = flutter test test/r40_preflight_test.dart 2>&1 | Out-String; $x = $LASTEXITCODE
  ($o + $NL + "FLUTTER_EXIT $x" + $NL) | Set-Content -Encoding UTF8 "$W\local-$ver.log"
  if ($ver -notin @('0.8.0','1.0.1')) {
    $o = flutter test test/plans40_preflight_test.dart 2>&1 | Out-String; $x = $LASTEXITCODE
    ($o + $NL + "FLUTTER_EXIT $x" + $NL) | Set-Content -Encoding UTF8 "$W\local-plans-$ver.log"
  }
  if ($ver -eq '1.0.4') {
    $o = flutter test test/afplans40_preflight_test.dart 2>&1 | Out-String; $x = $LASTEXITCODE
    ($o + $NL + "FLUTTER_EXIT $x" + $NL) | Set-Content -Encoding UTF8 "$W\local-afplans-$ver.log"
  }
  Pop-Location
}
cd $H
```
（只读本地文件，不联网、不读不写线上指针。`$AM`（r2-v39 发布的本机目录）里要有 `media\breaking-airflare\r2-v39\af-dev-r6-r2\`，AF 预检读形变包用；没有就停下回报。）十一个日志都必须有 `All tests passed`、`FLUTTER_EXIT 0`。
- 六个 `R40_PREFLIGHT` 行：`sdk` 依次 0.8.0 / 1.0.1 / 1.0.2 / 1.0.3 / 1.0.3 / 1.0.3、`mode` local、`outcome` updated、`localPack` r2-v39、`pack` r2-v40、`catalogSha256` = D 步值、`actions` 300、`parsedActions` 300、`baseParsedActions` 300、
  `changedCount` 39、`changedMatchesList` true、`untouchedFieldDiff` 0、`fixFieldsOutsideAllowed` []、`topLevelDiff` ["id","mediaDistribution","pack","previousPack","sourceCommit"]、
  `mediaDistributionDiff` ["mediaDistribution.mediaBytes","mediaDistribution.note","mediaDistribution.version"]、`newMediaFiles` 104、`newMediaFilesOk` 104、`badMediaFiles` 0、`typedMismatch` 0、
  `coverFrames` {"h-bulgarian":180,"h-forward-lunge":75,"t-lsit-open-close":60}（顺序可不同）、`afUnchanged` true、`semanticComplete` 299、`pending` ["breaking-airflare"]、`guideSentences` = `baseGuideSentences`、`missingClips` 0、`textMismatch` 0、`aiCatalogProblems` 0、`problems` []。
- 四个 `PLANS40_PREFLIGHT` 行（1.0.2 起）：`outcome` updated、`events` 含 `plans.updated`、`pack` r2-v40、`pointerPlans` / `plansVersion` flare-plans-r5、`plansSha256` 319e497a…、`minCatalogPack` r2-v31、`warmupItems` 25、`unknownDrills` []、`voiceFiles` 185、`newVoiceMissing` []、`fixCueMatchesCatalog` true、`problems` []。
- 一个 `AFPLANS40_PREFLIGHT` 行（1.0.4）：`channelBase` `https://media.uuugk.win/pack/channels/af-plans/`、`outcome` updated、`events` 含 `plans.updated`、`pack` r2-v40、`pointerPlans` / `plansVersion` af-plans-r1、`plansSha256` 650c5621…、`minCatalogPack` r2-v34、`planCount` 96、
  `requiredPlansMissing` []、`unknownDrills` []、`warmupTiers` ["af-warmup-t1:1","af-warmup:2","af-warmup-t3:3"]、`voiceFiles` 185、`olderCatalogBlocked` true、`phaseCoverFilesOk` 5、`onboardingFileOk` true、`trackFileOk` true、`loopFileOk` true、`loopSegments` 6、`loopSegmentsMatch` true、
  `deformationDescriptorOk` true、`deformationFileOk` true、`deformationRefsOk` 29、`deformationTracksMatchCatalog` true、`problems` []。
任一不通过：停下，原样回报那一整行和报错，**不上传**（临时 worktree 先留着，等指示）。

清理（预检全部通过后马上做）：每个 worktree 先看改动，只允许 ` M …analysis_options.yaml` 与本卡放进去的 `?? packages/ugk_trainer_runtime/test/<本卡 dart>`；`pubspec.lock` 出现 M 或多一处都停下回报、不删：
```powershell
foreach ($ver in $T.Keys) { "== $ver"; git -C $T[$ver] status --porcelain }
cd $S; foreach ($ver in $T.Keys) { git worktree remove --force $T[$ver] }; git worktree prune; git worktree list; cd $H
```
回报：六行 `R40_PREFLIGHT` + 四行 `PLANS40_PREFLIGHT` + 一行 `AFPLANS40_PREFLIGHT`（每个日志摘一行，原样）；六个 worktree 的 `status --porcelain` 原文；`git worktree list` 原文。

## F. 上传（限速、可续跑、只追加，共 108 个对象）
**先查上传脚本**（同 r2-v39）：`python -m py_compile <脚本>`（必须 0）、`python -m pyflakes <脚本>`（装了就跑）、`Select-String -Path <脚本> -Pattern '^\s*(import|from)\s'`（回报原文）。
然后用与 r2-v18…r2-v39 相同的上传方式，按 `$P\plan.json` 的顺序逐条处理，一次一个对象，不并发（104 个新媒体 → `pack/r2-v40/catalog.json` → `catalog/catalog.json` → `report.json` → `media-receipts.json`）：
- 本地文件 = 条目里的 `source`；上传前核 `source` 字节数 / SHA-256 = 条目 `bytes` / `sha256`，不等就停下回报。
- 先 HEAD/GET 该 objectKey：不存在（404）→ 上传，Content-Type **必须用条目里的 `contentType`**（本批只有 `video/mp4`、`image/webp`、`application/json`，都是以前用过的类型），再回读核验字节数和 SHA-256；
- 已存在且一致 → 记为通过，跳过；**已存在但不一致 → 停下，原样回报该 objectKey，不覆盖**；
- objectKey 不以 `pack/r2-v1/media/`（且路径里有 `/r2-v40/`）或 `pack/r2-v40/` 开头（尤其 `pack/channels/`、`pack/r2-v39/`、任何旧版本目录、`pack/r2-v1/plans/*`）→ 停下回报；
- HTTP 429 / 5xx、IncompleteRead、连接被重置、超时、字节数不符：等 2、4、8、16、32、60 秒重试，最多 6 次，**只重读、不重传、不覆盖**；都失败停下回报；
- 每个对象之间间隔 0.2 秒；日志写 `$W\upload.log`；User-Agent 用 `curl/8.5.0` 或与以前相同的。**任何 DELETE 都不许发**。
- 中断后续跑：**只重跑本步**；已存在且一致的跳过。

回报：上传脚本检查三条的输出；新上传数 / 已存在跳过数 / 总 108。

## G. 线上核对（只读）
```powershell
python $PV online   "$P\catalog.json" --plan "$P\plan.json"
python $PV channels "$P\catalog.json" --before "$W\channels-before.json"
curl.exe -s -o NUL -w "%{http_code} %{size_download}\n" https://media.uuugk.win/pack/r2-v40/catalog.json                                                              # 200 与 D 步字节数
curl.exe -s -o NUL -w "%{http_code} %{size_download} %{content_type}\n" https://media.uuugk.win/pack/r2-v1/media/hip-flexors-B/r2-v40/hip-flexors-B.rgb-alpha.mp4      # 200 133091 video/mp4
curl.exe -s -o NUL -w "%{http_code} %{size_download} %{content_type}\n" https://media.uuugk.win/pack/r2-v1/media/hip-flexors-B/r2-v40/hip-flexors-B.cover.alpha.webp    # 200 17902 image/webp
curl.exe -s -o NUL -w "%{http_code} %{size_download}\n" https://media.uuugk.win/pack/r2-v1/media/hip-flexors-B/r2-v23/hip-flexors-B.rgb-alpha.mp4                      # 200（旧片仍在）
curl.exe -s -o NUL -w "%{http_code} %{size_download}\n" https://media.uuugk.win/pack/r2-v39/catalog.json                                                              # 200 6320519（r2-v39 没动）
curl.exe -s -o NUL -w "%{http_code}\n" https://media.uuugk.win/pack/channels/af-plans/beta.json                                                                        # 404
```
（`curl.exe -w` 里的 `\n` 是 curl 自己的换行写法，不是 PowerShell 反引号；照抄即可。）
1. online 退出码必须 0（`checked` 246 = 新上传 108 + 名单 39 个动作的 r2-v39 现行对象 117（104 个被替换但仍在 + 13 个 r2-v40 继续引用：render-video 4 × 封面 / 缩略图、cover 2 × 成片、h-bulgarian 3）+ 沿用 3（plans r5 / 口播清单 r4 / af-plans-r1）+ 抽查 6 个未改动作 18 个旧成片，`failed` 0；新媒体 104 个另核线上 Content-Type）。
2. channels 退出码必须 0（`checked` 6）：dev / beta / stable / af-plans/dev 四个指针与 B 步原文逐字相同（dev r2-v39、beta / stable r2-v32、af-dev r2-v39），af-plans/beta、stable 仍 404。不同：停下原样回报，**不要改指针**。

回报：八条命令的最后一行原文。

## H. 最终回报（话题内 @hark-sk）
「r2-v40 已上传（视觉审核修复 39 个动作：104 个新媒体 + 4 个目录文件），指针未动」+ `$P\report.json` 里 `catalog.sha256` / `catalog.bytes`（**下一张指针卡要用这两个值**）
+ `semantic.sha256` / `semantic.bytes` + `receipts`（104 / 字节数）+ `picks`（`$PICK` 原文）+ 上传对象数（新传 / 跳过 / 总 108）+ online / channels 最后一行 + 临时 worktree 已删 + 总耗时。

## 续跑规则（速查）
| 中断在 | 怎么续 |
|---|---|
| 0 / A | 从 0 步重跑（变量段必跑） |
| B | snapshot：`channels-before.json` 已存在时会拒绝覆盖 —— **不要删它**，直接重跑 scan（带 `@PICK`）；scan 只读，可重跑 |
| C | 只读，可重跑 |
| D | build 可重跑（同一提交、同一 `$PICK`（= 0 步写死的 s-pigeon-camera）；`$P\media` 下已有的文件字节相同就沿用，不同或多出别的文件会拒绝；目录 SHA 不变；E 步要重跑）；verify 只读（**F 开始后禁止重跑 build**） |
| E | 只读，可重跑；清理前必须先核 `status --porcelain` |
| F | 只重跑本步：已存在且一致的跳过，不覆盖；不一致停下 |
| G | 只读，可重跑 |

## 附：脚本与文件（本分支 `tools/r2-v40/publish/`）
| 文件 | 作用 |
|---|---|
| `actions-r2v40.json` | 依据、交接提交、39 个动作的模式（render / render-video / cover / metadata）/ 批次 / 审核提交 / 通过配方与证据（路径 + SHA）/ 要换的字段 / r2-v39 旧值 / 封面帧 / pin（两项关墙边光 6 个文件、过头臂屈伸重渲视频、两项封面提案）/ 批次清单 SHA / 排除表 |
| `build_r2_v40.py` | B 步 scan、C / D 步 build：按名单在候选目录找文件、核清单与 pin、ffprobe / Pillow 核规格、复制到 `$P\media\…`、生成 r2-v40 目录、plan.json（108）、media-receipts（104）、两个指针预览（不上传）；逐字段核对 + 换回 = r2-v39 原字节 |
| `verify_r2_v40.py` | snapshot / local / absent / online / channels 核对（只读） |
| `r40_preflight_test.dart`、`plans40_preflight_test.dart`、`afplans40_preflight_test.dart` | E 步与指针卡的 SDK 预检（flutter test） |
| `r40_catalog_check.dart` | 纯 Dart 核对（可选；hark-sk 沙箱已用六版 SDK 跑过） |
| `base-r2-v39/`、`live-before/` | 线上 r2-v39 目录两份；四个渠道指针切换前原字节（plans r5 与口播清单 r4 沿用 `tools/airflare-r2-v35/publish/base-plans-r5/`，AF 计划包沿用 `tools/airflare-r2-v34/publish/af-plans-r1/`） |
| `test_publish.py` | 端到端自测（伪造候选 + 假线上） |
| `pointer_r2v40.py`、`POINTER-R2-V40-DEV.md` | 下一张卡：切共享 dev + AF dev 指针（两个都 If-Match 覆盖） |
