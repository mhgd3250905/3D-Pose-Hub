# 任务卡：健身新动作语音包 **r2-v46**（r2-v45 原样 + 248 个新动作的中英语音 3488 条）—— 出包 → 本地 SDK 预检八版 → 上传 R2（只追加）→ **先切 dev（r2-v45→r2-v46），预检过了再把 beta 直接从 r2-v44 切到 r2-v46**（stable 不写）（Windows 本机渲染机器人 Codex-3D-渲染 照抄）

依据：mhgd 2026-12-07 16:26–16:27 在话题：r2-v45 之后紧接 248 条语音包（双语动作名 + voiceGuide，名字录音兼容 SDK fix/voice-queue-countdown `1776c55`）；**r2-v45 只切 dev 即停，beta 等语音包：r2-v46 好了再切 beta 到 r2-v46**。7 条新补的 voiceGuide 文案 mhgd 16:35 审过（h-wall-dead-bug 第二句按他改为「腰翘起来，脚就抬高点」/ "Back arching? Lift the heel higher"）。开哥本人 12-07 12:03 主聊天：渲染完由 hark-sk 出新 pack、传 R2、切 beta；stable 等开哥确认 Flare / HipLab 拉取正常后再问。
结构照抄 `tools/pack-fitness-1207/PUBLISH-r2-v45.md`（同一套 R2 客户端、If-None-Match 追加、If-Match 切指针、预检不过自动回滚）；语音包结构照抄 r2-v41 → r2-v42 先例（`tools/app-pack/voice_fill_r2_v42.py`、`build_r2_v42.py`）。工具全在本分支 `tools/voice-fitness-1207/`。
**语音已在沙箱合成好并随分支提交**（`release/app-pack-r2-v46/voice-fitness-1207/`，3488 条，免费 Edge TTS + HipLab 处理与逐条技术核验，同 r2-v42…v44 流程）。**本卡不跑 TTS、不联网合成**，只核对、出包、上传、切指针。

只照抄下面的命令，不判断好坏，不改任何代码、配置、文字、录音。遇到本卡没写的情况：停下，把最后一行输出原文贴到话题里。
每做完一步（0、A–K）在派任务的那条飞书话题里回复并 @hark-sk，正文 = 「r2-v46 发布 第 X 步」+ 该步要求回报的内容（原样，不加评价）。**只回报，不评价。**
**任何一步报错、退出码不对、或结果与本卡写的不一样：停下，把完整输出原样回报，不要自己修、不要换命令重试。同一个问题第二次出现（哪怕按本卡允许的续跑之后）：立即停下回报，不再试。**
**本卡所有命令在同一个 PowerShell 窗口里依次跑**（变量都在 0 步设好；中途换了窗口就先把 0 步「变量」那一段原样再跑一遍）。换行用 `$NL`，不要用反引号拼换行。

## 前提（不满足就不要开始，回报「r2-v46 前提不满足」+ 现状）
- r2-v45 卡已做完 **H（切 dev）且 verdict 退出码 0**，并按 mhgd 16:27 **停在 I 之前（beta 没切）**：`python tools/pack-fitness-1207/publish_pack.py status --out F:\PoseHub-v3\work\pack-fitness-1207-r2-v45` 的 `next` = `apply beta`、`channels` = `{"dev": "done", "beta": "pending"}`。
- **r2-v45 卡的 I（切 beta）以后也不要再做**：beta 由本卡直接从 r2-v44 切到 r2-v46。r2-v45 卡 J 步的 SDK worktree 清理做没做都可以（本卡用自己的 `-p46-*` worktree）。

## 固定值（仅供核对）
| 项 | 值 |
|---|---|
| 发布分支 | `codex/voice-fitness-1207-r2v46`（基于 `codex/pack-fitness-1207-publish` @ `2a19e25c`；40 位 HEAD 见派卡消息） |
| 基线 | r2-v45 本机产物 `F:\PoseHub-v3\app-pack\r2-v45\`（**只读**）。build 强核：它的 `catalog.json` 字节 / SHA = 线上 dev 指针（B 步快照）里的 `catalog_bytes` / `catalog_sha256`；前 340 项 = 仓库 `release/app-pack-r2-v44/catalog.json` 逐项相同（`aebb8ff6…8317`）；`voiceCommon` 不变；语义目录字节不变 |
| 版本号 | `r2-v46`（2026-12-07 15:04 CST hark-sk 读：`pack/r2-v46…r2-v48` 均 404；B 步再核 r2-v46 / r2-v47 仍 404） |
| 改动范围 | 只改 248 个新动作的 `voice`（`pending-voice` → `ready` + 录音描述）与 `voiceGuide`（`script-only` → `ready`，自写句加 `clipId`，`phaseCues none` 写成 `first-2-reps`，同 r2-v42…v44 发布形态）；`mediaDistribution` 只改 `version / note / voiceFiles / voiceBytes / pendingVoiceIds`（→ `[]`）。**其余每个字节都是 r2-v45 的**；旧 340 项的录音一条都不动 |
| 录音 | 3488 条 = 248 动作 × 中英 × （name、primaryCue、phase.start / peak / end 5 条 + 自写 voiceGuide 句 2–4 条）；基础 2480 + 讲解 1008。路径 `voice/<id>/r2-v46/<zh|en>/<clip>.m4a`（R2 键 `pack/r2-v1/voice/…`），`audio/mp4`。来源 `release/app-pack-r2-v46/voice-fitness-1207/packages/<id>/`（`definition.json`、`voice-manifest.json`、`voice-guide-manifest.json`、`voice/<lang>/*.m4a`）。**缺任何一条 / 字节不符 / 未过技术核验 → build 退出 1 列出，不写输出** |
| 声音 | zh `zh-CN-XiaoxiaoNeural +6%`、en `en-US-JennyNeural +4%`，−16 LUFS、真峰值 ≤ −1 dBTP、AAC 64k 单声道 44.1 kHz（同 r2-v42…v44）；人工试听待登记（`manualListening: pending`，同先例） |
| 上传对象 | 3492 个 = 3488 录音 + 4 个目录文件（`pack/r2-v46/catalog/catalog.json`、`report.json`、`voice-receipts.json`，**最后** `catalog.json`） |
| SDK 名字离线包 | build 另出 `$P\sdk-voice-names\`（248 个新动作名的 `name.<sha256>.m4a` + `manifest.json`，格式同 SDK `assets/catalog_voice_names/`），**不上传**，留给 SDK 以后内置；本卡只回报其文件数 |
| 指针（切换前，B 步快照写入 `$W\live-before\`） | dev = **r2-v45**（= r2-v45 卡写入的 `F:\PoseHub-v3\work\pack-fitness-1207-r2-v45\channels\dev.json` 原字节）；beta `8626a5b0…a4f0`（532 B，r2-v44）、stable `5a66b746…7e7e`（532 B，r2-v44）、`af-plans/dev` `c6fd815e…83de`（r2-v40）= 本分支 `tools/pack-fitness-1207/live-before/` 原字节；`af-plans/beta`、`af-plans/stable` 404 |
| 指针（切换后） | dev、beta 各自在切换前原文上只改 `pack / catalog / catalog_sha256 / catalog_bytes / published_at` 5 个键；**beta 直接 r2-v44 → r2-v46**；stable、af-plans/dev 一个字节都不写 |
| 回滚 | dev → `$W\rollback\dev.json`（r2-v45 原字节）；beta → `$W\rollback\beta.json`（**r2-v44 原字节** `8626a5b0…`） |
| SDK 预检八版 | 0.8.0 `036b5fcdc8bbe3e7ed13e629accf2287c3004ad8`；1.0.1 `85b57fda632f1f25eb94514d44e00e214cf9f7f5`；1.0.2 `e23f3ba0eee763fa5fd00ac4b27ca177480a7d1b`；1.0.3 `5570c93b1fd1573f59a18611ae2ffee3b482e860`；1.0.3-detail `e43d38323f35d9b3b70d741a922a711e9ecba78e`；1.0.4 `bc1055e8ef179110f014113dacee63657f9e0bc6`；1.0.5 = tag `ugk_trainer-v1.0.5`（沙箱解析 `5dcb05556378ccb09649ba036570c99835d4f451`）；**1776c55** = `1776c55f1b064552e78e938cd5f9d7c323977524`（fix/voice-queue-countdown，带离线动作名 `assets/catalog_voice_names/`）。测试文件 `p46_preflight_test.dart`（只用 0.8.0 就有的 API；SDK 带名字离线包时另做收录检查） |
| 离线名字收录检查（1776c55） | SDK 内置名字以录音 SHA 为键（`name.<sha256>`）。检查：r2-v45 里能命中 SDK 内置的每一条动作名，在 r2-v46 里仍命中（`bundledNameRegression` 0，内置文件都在）；248 个新动作的 496 条名字录音 `newNameClips` 496（尚未内置，`newNamesNotBundled` 回报原样） |
| 预检超时 | 单条 30 分钟；下载按 0/2/4/8/16/32/60 秒退避重试 |

## 红线
- **不合 main、不打 tag、不切 stable、不删 F 盘任何东西**；不 force、不推任何分支、不开 PR、不发 Release、不提审、不改任何仓库代码；不碰 SDK / Flare / HipLab 仓库（只建临时 SDK worktree，只放测试文件）。
- **不做 r2-v45 卡的 I 步**；r2-v45 的 `$P45`、`$W45` 只读（不改、不删、不重跑它的任何写入命令）。
- **只写 `pack/channels/dev.json` 与 `pack/channels/beta.json` 各一次**（失败时脚本自动写回原文各一次）。`stable.json`、`af-plans/dev.json` 一个字节都不写；`af-plans/beta`、`af-plans/stable` 不新建；任何对象都不删除。
- **R2 只追加、永不覆盖、永不删除**：只上传 `$P\plan.json` 里的 3492 个键；已存在且不同 → 脚本停下，不覆盖；**上传后逐个回读核字节与 SHA**（upload 内置 + readback + verify online）。
- **F 步一旦开始上传（`$P\upload.log` 里有任何一条），就不准再重跑 D（build）**；需要重跑就停下回报。
- 不要设环境变量 `P46_ORIGIN`、`P46_FAKE_R2_LOG`、`P46_FAKE_FAIL_PUT`（只给沙箱自测用；build 最后一行 `testMode` 必须 false）。
- **整机同时只跑这一个任务**；有人派别的渲染 / 上传，回复「r2-v46 发布占用中」。

## 退出码速查
| 工具 | 0 | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|---|
| `voice_fill.py --check-only` | 计划正确 | 文字 / 配方核对不过 | — | — | — | — |
| `build_voice_pack.py build` | 通过 | 缺录音 / 核对不过（列出），不写 | — | — | — | — |
| `verify_voice.py` | 通过 | 核对不过 | — | — | — | — |
| `publish_voice.py` | 通过 | 核对不过，本步没写线上 | 拒绝（顺序 / 已做过 / 用法） | 回读或 SDK 预检不过，**已自动回滚该渠道**：停下回报 | apply：该渠道已是新内容（续跑，直接做预检） | **回滚本身失败：立刻停下回报** |

## 0. Git 基线 + 变量
```powershell
$env:PYTHONUTF8="1"; $env:PYTHONIOENCODING="utf-8"
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8; $OutputEncoding = [System.Text.Encoding]::UTF8
$H45 = "E:\AII-3D\3D-Pose-Hub-worktrees\pack-fitness-1207-r2v45"
$H   = "E:\AII-3D\3D-Pose-Hub-worktrees\voice-fitness-1207-r2v46"
$S   = "E:\AII-3D\3D-Pose-SDK"
$P45 = "F:\PoseHub-v3\app-pack\r2-v45"
$W45 = "F:\PoseHub-v3\work\pack-fitness-1207-r2-v45"
$P   = "F:\PoseHub-v3\app-pack\r2-v46"
$W   = "F:\PoseHub-v3\work\voice-fitness-1207-r2-v46"
$TR  = "<r2-v45 卡 0 步用的同一个 R2 客户端模块 .py 的完整路径>"
$PD  = "$H\tools\airflare-r2-v35\publish\base-plans-r5"
$T0  = "tools/voice-fitness-1207"
$PB  = "$T0/build_voice_pack.py"; $PV = "$T0/verify_voice.py"; $PP = "$T0/publish_voice.py"
$NL  = [Environment]::NewLine
Remove-Item Env:P46_ORIGIN, Env:P46_FAKE_R2_LOG, Env:P46_FAKE_FAIL_PUT, Env:P45_TEST, Env:P45_ORIGIN, Env:P45_TEST_PRESET -ErrorAction SilentlyContinue
git -C $H45 fetch origin
if (-not (Test-Path $H)) { git -C $H45 worktree add --detach $H origin/codex/voice-fitness-1207-r2v46 }
cd $H
git status --porcelain --untracked-files=no      # 必须没有输出，否则停下回报
git fetch origin
git checkout --detach origin/codex/voice-fitness-1207-r2v46
git log --oneline -1                             # 回报
git rev-parse HEAD                               # 必须 = 派卡消息里的 40 位
git rev-parse origin/codex/voice-fitness-1207-r2v46   # 必须同上（本地 = 远端）
git merge-base --is-ancestor 2a19e25c HEAD; echo $LASTEXITCODE     # 必须 0
git cat-file -t 96263447; git cat-file -t 9f22b132                 # 都必须 commit
(Get-ChildItem -Recurse -File "release\app-pack-r2-v46\voice-fitness-1207\packages" -Filter *.m4a).Count   # 必须 3488
Test-Path $TR; Test-Path "$P45\catalog.json"; Test-Path "$W45\channels\dev.json"; Test-Path "$PD\flare-plans.json"   # 四个都必须 True
Test-Path $P; Test-Path $W                       # 首次两个都必须 False（续跑例外，见续跑规则）
python tools/pack-fitness-1207/publish_pack.py status --out $W45   # next 必须 "apply beta"，channels dev done / beta pending（= 前提）
```
- `$H` 是本卡专用的新 worktree（从 r2-v45 用的 `$H45` 加出来；已存在就直接用）。`$H45` 不切分支、不改。
- `$TR`：填 r2-v45 卡用过的同一个文件（模块里有 `BUCKET = "posehub-media"` 和 `class R2`）。**不知道是哪个文件就停下回报。**
- 本卡变量：`$H45 $H $S $P45 $W45 $P $W $TR $PD $T0 $PB $PV $PP $NL $T $ver $ch $o $x $L $md`，两两不同且不只差大小写。

回报：`git log --oneline -1`、HEAD 40 位、merge-base 退出码、m4a 数、六个 Test-Path 结果、r2-v45 `status` 最后一行、`$TR` 原文。

## A. 自测 + 仓库校验（不联网、不碰 F 盘）
```powershell
node --version
ffmpeg -hide_banner -version | Select-Object -First 1
python -m py_compile $TR; echo $LASTEXITCODE
Select-String -Path $TR -Pattern '^\s*BUCKET\s*=|^class R2'
python $T0/voice_fill.py --out "$env:TEMP\p46-vf-check" --check-only   # {"actions": 248, "plannedClips": 3488, "baseClips": 2480, "guideClips": 1008, …7 个 guideChangedFromMain…, "tempoHits": 0}
python $T0/test_voice.py                          # 约 5–15 分钟；最后一行 {"passed": 40, "total": 40, "failed": []}；退出码 0
python tools/action-package-v3/text.py            # 最后一行 "failed": 0
python tools/action-package-v3/text.py --tempo    # 最后一行 "tempoHits": 0
python tools/ai-tags/validate.py --strict         # 最后两行 library actions: 642 … missing: 0 / OK
python tools/ai-tags/index.py --check             # Action index matches its definitions and labels.
```
- `voice_fill.py --check-only` 只读（需要 node 读动作节拍，不合成、不联网）；不是上面的数：停下回报。
- `py_compile $TR` 必须 0，Select-String 必须同时找到 `BUCKET = "posehub-media"` 与 `class R2`。

回报：node / ffmpeg 版本行、Select-String 原文、voice_fill 最后一行、test_voice 最后一行、四个仓库校验的最后一行。

## B. 线上快照（只读；dev 必须是 r2-v45、beta 必须仍是 r2-v44）
```powershell
New-Item -ItemType Directory -Force $W | Out-Null
if (Test-Path "$W\channels-before.json") { python $PV snapshot $W --dev-expected "$W45\channels\dev.json" --check-only } else { python $PV snapshot $W --dev-expected "$W45\channels\dev.json" }
Get-ChildItem "$W\live-before" | Select-Object Name, Length
```
- 最后一行必须 `"ok": true`、`packs` = `{"dev": "r2-v45", "beta": "r2-v44", "stable": "r2-v44", "af-plans/dev": "r2-v40"}`、`sha256` 里 beta `8626a5b02ac8`、stable `5a66b746f893`、af-plans/dev `c6fd815e8732`、`gap` = `{"r2-v46": 404, "r2-v47": 404}`、`prevCatalog` = r2-v45 卡 D 步的 `catalog.bytes` / `catalog.sha256`。不是：停下回报（线上已变就不能用这次快照的原字节）。
- `$W\live-before\` 下四个文件：`af-plans-dev.json`、`beta.json`、`dev.json`、`stable.json`（**之后的回滚原字节就是这里**，不要动）。

回报：snapshot 最后一行；四个文件名与字节。

## C. 准备（全量核对，不写 `$P`）
```powershell
python $PB build --base $P45 --live-before "$W\live-before" --check-only; echo $LASTEXITCODE
Test-Path $P                                     # 必须 False
```
- 退出码 0，最后一行 `"ok": true`、`checkOnly` true、`actions` 588、`voiceActions` 248、`voiceObjects` 3488、`uploadObjects` 3492、`newNameClips` 496、`testMode` false。`noteCount` / `notes` 原样回报（可能有「录音节拍点取自 … spec」「spec 时长 ≠ 成片」类备注：只影响 phase 片段的 schedule 备注，不影响播放内容）。
- 退出码 1：停下回报全部输出（`missing` 列表原样）。**不要补录、不要改录音。**

回报：最后一行原文。

## D. 构建（拷 3488 条录音、写目录与上传清单；不上传）+ 本地核对 + 线上空号核对
```powershell
python $PB build --base $P45 --live-before "$W\live-before" --out $P
python $PV local  $P
python $PV absent $P
(Get-FileHash -Algorithm SHA256 "$P\catalog.json").Hash.ToLower(); (Get-Item "$P\catalog.json").Length
(Get-FileHash -Algorithm SHA256 "$P\catalog\catalog.json").Hash.ToLower(); (Get-Item "$P\catalog\catalog.json").Length
(Get-ChildItem -Recurse -File "$P\voice").Count; ((Get-ChildItem -Recurse -File "$P\voice") | Measure-Object -Sum Length).Sum
(Get-ChildItem -Recurse -File "$P\sdk-voice-names" -Filter *.m4a).Count
Get-ChildItem "$P\channels" | Select-Object -ExpandProperty Name    # 只能是 beta.candidate.json、dev.candidate.json
```
- build 约 1–3 分钟。最后一行必须 `"ok": true`、`checkOnly` false、`actions` 588、`voiceObjects` 3488、`uploadObjects` 3492、`testMode` false；`catalog.sha256` / `catalog.bytes` 回报（后面各步要用）；`semantic` 必须 = r2-v45 的语义目录（`$P45\catalog\catalog.json` 的 SHA）。中断：同一条命令重跑（已写且一致的沿用，不同拒绝覆盖并退出 1）。
- 第一个 Get-FileHash = build 的 `catalog.sha256`、字节 = `catalog.bytes`；第二个 = build 的 `semantic`；`voice` 下 3488 个文件、总字节 = build 的 `voiceBytes`；`sdk-voice-names` 下 m4a 数 = build 的 `nameKitFiles`（≤ 496，字节相同的名字合并）；channels 下只有两个文件（**没有 stable**）。
- verify local 退出码 0（`checked` 3492、`actions` 588）；verify absent 退出码 0（`checked` 3492、`absent` 3492 —— `alreadyIdentical` 非 0 也算过，回报原样）。不是 0：停下回报最后一行 JSON，不上传。

回报：build 最后一行；两个 verify 最后一行；两个 Get-FileHash 与字节；voice 文件数与总字节；sdk-voice-names m4a 数；channels 文件名。

## E. 本地 SDK 预检八版（上传前；不联网）
```powershell
cd $S
git fetch origin --tags; git fetch origin e43d38323f35d9b3b70d741a922a711e9ecba78e; git fetch origin 1776c55f1b064552e78e938cd5f9d7c323977524
git rev-parse "ugk_trainer-v1.0.5^{commit}"      # 回报 40 位
git cat-file -t 1776c55f1b064552e78e938cd5f9d7c323977524   # 必须 commit
$T = [ordered]@{ '0.8.0'="$S-p46-080"; '1.0.1'="$S-p46-101"; '1.0.2'="$S-p46-102"; '1.0.3'="$S-p46-103"; '1.0.3-detail'="$S-p46-103d"; '1.0.4'="$S-p46-104"; '1.0.5'="$S-p46-105"; '1776c55'="$S-p46-1776" }
git worktree add --detach $T['0.8.0']        036b5fcdc8bbe3e7ed13e629accf2287c3004ad8
git worktree add --detach $T['1.0.1']        85b57fda632f1f25eb94514d44e00e214cf9f7f5
git worktree add --detach $T['1.0.2']        e23f3ba0eee763fa5fd00ac4b27ca177480a7d1b
git worktree add --detach $T['1.0.3']        5570c93b1fd1573f59a18611ae2ffee3b482e860
git worktree add --detach $T['1.0.3-detail'] e43d38323f35d9b3b70d741a922a711e9ecba78e
git worktree add --detach $T['1.0.4']        bc1055e8ef179110f014113dacee63657f9e0bc6
git worktree add --detach $T['1.0.5']        "ugk_trainer-v1.0.5^{commit}"
git worktree add --detach $T['1776c55']      1776c55f1b064552e78e938cd5f9d7c323977524
Test-Path "$($T['1776c55'])\packages\ugk_trainer_runtime\assets\catalog_voice_names\manifest.json"   # 必须 True
New-Item -ItemType Directory -Force "$W\preflight" | Out-Null
foreach ($ver in $T.Keys) {
  Copy-Item "$H\$T0\p46_preflight_test.dart" "$($T[$ver])\packages\ugk_trainer_runtime\test\"
  Push-Location "$($T[$ver])\packages\ugk_trainer_runtime"; flutter pub get
  $env:P46_MODE='local'; $env:P46_CHANNEL='dev'; $env:P46_PACK_DIR=$P; $env:P46_BASE_DIR=$P45; $env:P46_PLANS_DIR=$PD; $env:P46_VOICE='all'; $env:P46_SDK_LABEL=$ver
  $o = flutter test test/p46_preflight_test.dart 2>&1 | Out-String; $x = $LASTEXITCODE
  ($o + $NL + "FLUTTER_EXIT $x" + $NL) | Set-Content -Encoding UTF8 "$W\preflight\local-$ver.log"
  Pop-Location
}
cd $H
python $PP local-preflight --package $P --log (Get-ChildItem "$W\preflight\local-*.log" | ForEach-Object FullName)
```
（worktree 已存在且在对的提交上就跳过 add，但仍要 Copy-Item。只建 `E:\AII-3D\3D-Pose-SDK-p46-*` 这八个。）
- `local-preflight` 退出码必须 0、`logs` 8、`sdks` 原样回报（字段是 SDK 自报版本，1.0.3-detail / 1.0.4 / 1.0.5 / 1776c55 报 1.0.3 属正常）、`bundled` 里有 1776c55 那份的 `bundledNames`、`problems` []。它逐个核：`All tests passed`、`FLUTTER_EXIT 0`、`P46_PREFLIGHT` 一行：`outcome` updated、`pack` r2-v46、`localPack` r2-v45、`catalogSha256` = D 步值、`actions` / `parsedActions` / `baseParsedActions` 588、`newVoiceActions` 248、`untouchedFieldDiff` 0、`nonVoiceFieldDiff` 0、`newVoiceFiles` = `newVoiceFilesOk` = 3488、`badVoiceFiles` 0、`pendingVoice` 0、`guideMissingClips` 0、`aiCatalogProblems` 0、`bundledNameRegression` 0、`problems` []。1776c55 那份另有 `bundledNames`：`hitsAfter` ≥ `hitsBefore`、`newNameClips` 496（`newNamesNotBundled` 原样回报）。
- 不通过：停下，回报 `local-preflight` 最后一行 + 不通过那个日志里的 `P46_PREFLIGHT` 整行与报错（日志末尾 40 行），**不上传**（worktree 先留着）。

回报：1.0.5 的 40 位；`local-preflight` 最后一行；八个日志各摘 `P46_PREFLIGHT` 一行原文。

## F. 上传（限速、断点续传、只追加，3492 个对象）
```powershell
python $PP check  --package $P                                   # objects 3492
python $PP upload --package $P --transport $TR --gap 0.2 --max-bytes-per-sec 4000000
python $PP readback --package $P                                 # 匿名公网回读全部 3492 个
python $PV online $P
```
- upload：按 `plan.json` 顺序一次一个（3488 条录音 → 3 个目录附件 → `catalog.json` 最后），间隔 ≥0.2 秒且不超过约 4 MB/s；每个对象先 GET：不存在才 PUT（带 `If-None-Match: *`，Content-Type `audio/mp4` / `application/json`），**PUT 后 GET 回读核字节 / SHA**；**已存在且一致 → 跳过；已存在但不同 → 退出 1 停下（不覆盖）**；429 / 5xx / 断连 / 超时按 2、4、8、16、32、60 秒退避重试，都失败退出 1。日志 `$P\upload.log`（每行一个对象）。中断后**原命令重跑**即续传。约 40–70 分钟。
  最后一行必须 `"ok": true`、`total` 3492、`uploadedTotal` + `existedIdentical` = 3492、`voiceObjects` 3488；写出 `$P\upload-receipts.json`。
- readback 最后一行 `publicObjects` 3492、`voiceObjects` 3488；写出 `$P\verify-public.json`。verify online：`checked` 3492、`passed` 3492、`failed` 0（逐个核字节、SHA 与 Content-Type）。
- 任一不是 0：停下回报最后一行（不要删、不要重传别的）。

回报：四条最后一行原文。

## G. 候选指针 SDK 预检（指针读本地候选文件，目录与录音读线上）+ 准备切换
```powershell
foreach ($ver in $T.Keys) {
  Push-Location "$($T[$ver])\packages\ugk_trainer_runtime"
  $env:P46_MODE='candidate'; $env:P46_CHANNEL='dev'; $env:P46_PACK_DIR=$P; $env:P46_BASE_DIR=$P45; $env:P46_SDK_LABEL=$ver
  $env:P46_VOICE = $(if ($ver -eq '1776c55') { 'all' } else { 'sample' })
  Remove-Item Env:P46_PLANS_DIR -ErrorAction SilentlyContinue
  $o = flutter test test/p46_preflight_test.dart 2>&1 | Out-String; $x = $LASTEXITCODE
  ($o + $NL + "FLUTTER_EXIT $x" + $NL) | Set-Content -Encoding UTF8 "$W\preflight\candidate-$ver.log"
  Pop-Location
}
Select-String -Path "$W\preflight\candidate-*.log" -Pattern 'P46_PREFLIGHT|FLUTTER_EXIT'
python $PP prepare --package $P --out $W
```
- 八个日志都必须 `All tests passed`、`FLUTTER_EXIT 0`，`P46_PREFLIGHT` 行 `mode` candidate、`outcome` updated、`pack` r2-v46、`catalogSha256` = D 步值、`problems` []；1776c55 那版 `voiceChecked` all、`newVoiceFiles` = `newVoiceFilesOk` = 3488；其余 `sample`（每 10 个新动作抽 1 个的全部录音，约 350 条，两数相等即可）。不通过：停下回报，不切指针。
- prepare 最后一行必须 `"ok": true`、`next` `apply dev`、`channels.dev.before.sha256` = B 步 dev 的 SHA（r2-v45）、`channels.beta.before.sha256` = `8626a5b0…`、`untouched` 里 stable `5a66b746…`、af-plans/dev `c6fd815e…`；它写出 **`$W\rollback\dev.json`（r2-v45 原字节）、`$W\rollback\beta.json`（r2-v44 原字节）**、`$W\channels\{dev,beta}.json`（要写的新内容，只改 5 个键）、`$W\state.json`。退出码 2（已 prepare 过）：不要删 `$W`，按续跑规则走。
```powershell
(Get-FileHash -Algorithm SHA256 "$W\rollback\beta.json").Hash.ToLower(); (Get-Item "$W\rollback\beta.json").Length    # 8626a5b0… / 532
(Get-FileHash -Algorithm SHA256 "$W\rollback\dev.json").Hash.ToLower();  (Get-Item "$W\rollback\dev.json").Length     # = $W45\channels\dev.json
(Get-FileHash -Algorithm SHA256 "$W45\channels\dev.json").Hash.ToLower()
```

回报：八个 `P46_PREFLIGHT` 行；prepare 最后一行；三个 SHA 与字节。

## H. 切 dev（`$ch = 'dev'`，r2-v45 → r2-v46）
```powershell
$ch = 'dev'
python $PP apply $ch --out $W --transport $TR
```
- apply：先核 stable、af-plans/dev 仍是原字节、af-plans/beta / stable 仍 404；用 R2 客户端 GET 取 ETag（弱 ETag `W/"…"` 正常，非空即可；没有 ETag 不写），当前内容必须 = `$W\rollback\dev.json`，然后带 `If-Match` PUT **一次**（失败不重试），再认证 GET + 公网 GET 回读必须 = `$W\channels\dev.json`（公网最多等 6×10 秒）。
  `0`：继续预检；`4`：已是新内容（续跑），继续预检；`1` / `2`：停下回报（**没写或已核对不过，不要手动写**）；`3`：回读不对，**脚本已自动写回原指针**，停下回报；`5`：回滚失败，**立刻**停下回报。
```powershell
foreach ($ver in $T.Keys) {
  Push-Location "$($T[$ver])\packages\ugk_trainer_runtime"
  $env:P46_MODE='online'; $env:P46_CHANNEL=$ch; $env:P46_BASE_DIR=$P45; $env:P46_SDK_LABEL=$ver
  $env:P46_VOICE = $(if ($ver -eq '1776c55') { 'all' } else { 'sample' })
  Remove-Item Env:P46_PACK_DIR, Env:P46_PLANS_DIR -ErrorAction SilentlyContinue
  $o = flutter test test/p46_preflight_test.dart 2>&1 | Out-String; $x = $LASTEXITCODE
  ($o + $NL + "FLUTTER_EXIT $x" + $NL) | Set-Content -Encoding UTF8 "$W\preflight\$ch-$ver.log"
  Pop-Location
}
$L = $T.Keys | ForEach-Object { "$W\preflight\$ch-$_.log" }
python $PP verdict $ch --out $W --transport $TR --log $L
```
- verdict 核八个线上预检日志（同 E 步那套值，另要 `mode` online、`channel` = `$ch`）。`0`：dev 完成（`next` = `apply beta`）。**`3`：预检不过，脚本已自动把 dev 写回 r2-v45 原字节（If-Match 一次）并公网回读核对，停下回报**；`5`：回滚失败，立刻停下回报。不要自己再写指针。

回报：apply 最后一行；八个 `P46_PREFLIGHT` 行；verdict 最后一行。

## I. 切 beta（`$ch = 'beta'`，**r2-v44 → r2-v46 直接切**；只在 H 的 verdict 退出码 0 之后）
```powershell
$ch = 'beta'
python $PP apply $ch --out $W --transport $TR
```
然后把 H 里的 `foreach … verdict` 那一段**原样**再跑一遍（`$ch` 已是 beta，日志自动是 `beta-*.log`，`P46_CHANNEL` 自动是 beta）。判定同 H：
- apply 另核 dev 已是新指针；当前 beta 必须 = `$W\rollback\beta.json`（r2-v44 原字节）才写；`3` / `5` 同 H。
- verdict `0`：beta 完成（`next` = `report`）。**`3`：预检不过，脚本已自动把 beta 写回 `$W\rollback\beta.json`（r2-v44 原字节）并回读核对，停下回报（dev 保持 r2-v46，不要动）**；`5`：立刻停下回报。

回报：同 H。

## J. 收尾核对（只读）+ 清理临时 SDK worktree
```powershell
python $PP report --out $W
python $PV channels $P --before "$W\channels-before.json" --moved dev,beta
python $PP status --out $W
curl.exe -s -o NUL -w "%{http_code} %{size_download}\n" https://media.uuugk.win/pack/r2-v46/catalog.json          # 200 与 D 步字节
curl.exe -s -o NUL -w "%{http_code} %{size_download}\n" https://media.uuugk.win/pack/r2-v45/catalog.json          # 200（旧目录还在）
curl.exe -s -o NUL -w "%{http_code} %{size_download}\n" https://media.uuugk.win/pack/r2-v44/catalog.json          # 200 7233960
foreach ($ver in $T.Keys) { "== $ver"; git -C $T[$ver] status --porcelain }
```
- report 退出码 0：`channels.dev` / `channels.beta` 都 `done`、`live` = `after`、`livePack` r2-v46；`channels.stable.untouched` true、`pack` r2-v44；`problems` []。channels 退出码 0：dev、beta = `new`，stable、af-plans/dev = `before`，af-plans/beta、stable 404。
- 每个 worktree 只允许出现 `?? packages/ugk_trainer_runtime/test/p46_preflight_test.dart`（以及 ` M …analysis_options.yaml`）；`pubspec.lock` 出现 M 或多出任何别的一处：停下回报、不删。核过再删：
```powershell
cd $S; foreach ($ver in $T.Keys) { git worktree remove --force $T[$ver] }; git worktree prune; git worktree list; cd $H
```
只删这八个 `E:\AII-3D\3D-Pose-SDK-p46-*`；`$P`、`$W`、`$P45`、`$W45` 全部保留。Pose-Hub 工作树停在本卡提交不动。

回报：六条命令最后一行；八个 `status --porcelain` 原文；`git worktree list` 原文。

## K. 最终回报（话题内 @hark-sk）
```
r2-v46 已上线 dev + beta（stable 未动，仍 r2-v44）；或：<渠道> 预检/回读不过，已自动回滚
pack r2-v46：588 项 = r2-v45 原样 + 248 个新动作补语音（3488 条：基础 2480 + 讲解 1008）；catalog.json <字节> <sha256>；语义目录同 r2-v45
校验：test_voice <passed/total>；text 0 失败 / tempo 0；validate --strict OK；index --check OK；verify local 3492 / absent 3492 / online 3492
SDK：本地 8 版 + 候选 8 版 + dev 线上 8 版 + beta 线上 8 版 全过（1.0.5 = <40 位>；1776c55 名字收录 hitsBefore <n> → hitsAfter <n>，新名字 496 条未内置 <n>）
R2：pack/r2-v1/voice/<id>/r2-v46/ 3488 个 + pack/r2-v46/ 4 个 = 3492（新传 <n> / 已存在一致 <m>），<总字节>
dev    before <sha256 前 12 位>(r2-v45, <字节> B)  after <sha256 前 12 位>(r2-v46, <字节> B)  <时间>
beta   before 8626a5b0…(r2-v44, 532 B)  after <sha256 前 12 位>(r2-v46, <字节> B)  <时间>
stable 5a66b746…(r2-v44) 未动；af-plans/dev c6fd815e… 未动；af-plans/beta、stable 仍 404
SDK 名字离线包 $P\sdk-voice-names\（<n> 个 m4a + manifest.json，未上传）
回滚文件 F:\PoseHub-v3\work\voice-fitness-1207-r2-v46\rollback\{dev,beta}.json
```
+ `report` 最后一行 JSON 原文 + 总耗时。

## 续跑规则（速查）
中断后先把 0 步「变量」段原样再跑（跳过 `worktree add` 与 `git checkout`），E 步以后还要重设 `$T`（worktree 已在就不再 add）。
| 中断在 | 怎么续 |
|---|---|
| 0 / A | 从 0 步重跑 |
| B | snapshot：`channels-before.json` 已存在时自动只读核对（不要删它，也不要删 `$W\live-before\`） |
| C | 只读，可重跑 |
| D | 同一条 build 命令重跑（已写且一致的沿用；`$P\build-state.json` 记住第一次的 published_at）；verify 只读。**F 开始后禁止重跑 build** |
| E / G 的预检 | 只读，可重跑 |
| F | 原命令重跑：日志里已成功的跳过；已存在且一致的跳过；不一致停下 |
| G prepare 之后 / H / I | `python $PP status --out $W` 看 `next`：`apply dev` / `apply beta` → 设 `$ch` 从 apply 做；`preflight dev` / `preflight beta` → 设 `$ch` 只重跑预检 foreach + verdict；`report` → 做 J；`停：…` → 停下回报 status 原文 |
| J | 只读，可重跑；清理前必须先核 `status --porcelain` |

## 预计耗时
0–C 约 15–25 分钟（test_voice 5–15 分钟）；D 约 2 分钟；E 约 25–40 分钟（8 × pub get + 测试）；F 约 40–70 分钟（3492 个小对象，约 52 MB）；G 约 15–25 分钟（1776c55 全量下载 3488 条）；H、I 各约 15–25 分钟；J 约 3 分钟。**合计约 2.5–3.5 小时。**

## 沙箱自测（hark-sk，2026-12-07，本分支同一份代码）
- 合成：`voice_fill.py` 沙箱真 Edge TTS **3488 / 3488**（基础 2480 + 讲解 1008），技术核验失败 0、标点重试 0，TTS 请求 3208 次（其余命中同句缓存），过程中 1 次瞬时网络错误自动重试后恢复；`voice-run.json` 随分支提交。录音 53,121,423 字节。h-wall-dead-bug `g.rem.1` 中文 = 「腰翘起来，脚就抬高点」、英文 = "Back arching? Lift the heel higher"（mhgd 16:35）。
- `python tools/voice-fitness-1207/test_voice.py`：**40 / 40 通过**（假 r2-v45 = `build_pack.catalog_build` 同结构 + 假公网 + 假 R2 客户端 + 本分支真录音）：
  - 计划 248 / 3488 / 7 条新讲解 / tempo 0；快照：dev 不是 r2-v45 卡写入的指针 → 退出 1 不落盘；正常 → dev r2-v45、beta / stable r2-v44、gap 404，live-before 原字节落盘，重跑只核对。
  - build：缺 1 条录音（h-wall-dead-bug en/g.rem.1）→ 退出 1、`missing` 列出该条、不建输出；录音字节被换 → 退出 1；r2-v45 目录与 dev 指针不符 → 退出 1；正常 → 3488 录音 / 3492 上传对象，重跑逐字节相同；前 340 项逐字节 = r2-v45（旧录音一条不动），248 项只差 voice / voiceGuide；语义目录字节不变；candidate 只有 dev / beta。
  - verify local / absent 3492；R2 已有不同对象 → upload 退出 1 不覆盖；上传前 prepare 被拒；503 退避后全传、每个 PUT 带 `If-None-Match: *`、`catalog.json` 最后；续传不重传；readback / online 3492；local-preflight 八份日志通过、缺 1776c55 那份 → 退出 1。
  - prepare 回滚文件 = 快照原字节（dev r2-v45、beta r2-v44）；先 beta / 切 stable 被拒；dev apply + verdict 通过；beta 直接 r2-v44 → r2-v46，失败日志 verdict → 退出 3、beta 自动写回 r2-v44 原字节、dev 保持 r2-v46；stable / af-plans 从未写；指针 PUT 3 次全带 `If-Match`；路径断言全部用 `Path` 比较（Windows 安全）。
- 真 SDK 本地预检（沙箱 Flutter，`p46_preflight_test.dart` 原样，对上面 build 出的包、基线为假 r2-v45，本地模式、录音全量）：**0.8.0（036b5fcd）、1.0.5（5dcb0555）、1776c55 三版都 `All tests passed`**：588 解析、248 项补语音、3488 条录音字节 / SHA 全对、pending 0、讲解缺片 0、旧动作讲解句 662 不变、新动作讲解句 504、AI 目录 0 问题；1776c55 离线名字：`hitsBefore` 486 → `hitsAfter` 486（回退 0），新名字 496 条未内置。`local-preflight` 解析这三份真日志只报「日志数不足 8」。
- 仓库校验（本分支）：`text.py` 641 条 0 失败、`--tempo` 0（dead-bug 改字后重跑）；`validate.py --strict` 642 / 642 OK（7 个补讲解动作的 `catalog/ai-tags/actions/<id>.json` 的 `source.textSha256Lf` 已随 v3-text 更新——文字只加了 voiceGuide，标签依据的训练文字核对与 96263447 相同）；`index.py --check` OK。
- 沙箱验不了的：真 r2-v45 产物（`$P45`）与 r2-v45 卡写入的 dev 指针、真 R2 客户端、候选 / 线上模式 SDK 预检、其余五版 SDK、真机播放与人工试听。

## 附：本分支 `tools/voice-fitness-1207/`
| 文件 | 作用 |
|---|---|
| `drafts.py` | 7 个缺 voiceGuide 的新动作讲解稿（写入 v3-text，mhgd 16:35 审过） |
| `voice_fill.py` | 沙箱合成：248 动作 3488 条（继承 `tools/app-pack/voice_fill_r2_v42.py` + `voice.py`；TTS 串行、两次连续网络错误即停、输出只写一次、条数不等退出 1）；`--check-only` 只核计划 |
| `common46.py` | 版本号、渠道（只动 dev、beta）、切换前固定原字节、公网只读（退避重试） |
| `build_voice_pack.py` | 以 r2-v45 为基线补语音出 r2-v46（同 `build_r2_v42.py`）：缺一条即退出 1；只改 248 项 voice / voiceGuide；写 catalog、report、voice-receipts、plan（3492）、dev / beta 候选指针、SDK 名字离线包 |
| `verify_voice.py` | snapshot（dev = r2-v45 卡写入的指针、beta = r2-v44）/ local / absent / online / channels（只读） |
| `publish_voice.py` | upload（If-None-Match 追加、限速、续传、回读）/ readback / prepare（回滚文件 = 快照原字节）/ apply（If-Match 一次 + 认证与公网回读）/ verdict（SDK 线上预检不过 → 自动回滚）/ rollback / status / report / local-preflight |
| `p46_preflight_test.dart` | SDK 预检（local / candidate / online，八版通用；带 `catalog_voice_names` 的 SDK 另做离线名字收录检查） |
| `test_voice.py` | 沙箱自测：假 r2-v45（build_pack 同一结构）、假公网、假 R2 客户端 + 本分支真录音，端到端 |
| `../../release/app-pack-r2-v46/voice-fitness-1207/` | 合成产物（录音、清单、`voice-run.json`；原始 TTS 缓存与中间件不提交） |
