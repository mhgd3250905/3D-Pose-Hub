# 任务卡：健身新动作 pack **r2-v45**（r2-v44 的 340 项原样 + main `96263447` 新增 248 项）—— 核成片 → 导出 App 成片 → 出包 → 本地 SDK 预检 → 上传 R2 → **只切 dev、beta**（stable 不动）（Windows 本机渲染机器人 Codex-3D-渲染 照抄）

依据：开哥本人 2026-12-07 12:03 主聊天「交给你负责了你帮我推进完成」：release/fitness-1207 合入 main（已合 `96263447`）后，渲染完成由 hark-sk 从 main 出新 pack、传 R2、**先切 beta**；stable 等开哥确认 Flare / HipLab 拉取正常后再问。mhgd 2026-12-07 14:48 在话题派：248 条里缺的 42 条已补渲，出包、校验、传 R2、只切 beta。
dev 一起切的依据：r2-v41、r2-v42、r2-v43、r2-v44 四次发布都是 dev → beta → stable 依次切（见 `release/app-pack-r2-v4x/PUBLISH.md` 的渠道表），dev 从不落后 beta。本卡沿用：**先 dev，预检过了再 beta，stable 一个字节都不写**。
结构照抄 `tools/r2-v40/publish/PUBLISH-R2-V40.md`、`POINTER-R2-V40-BETA-STABLE.md` 与 `tools/app-pack/publish_r2_v43.py`（R2 客户端、If-None-Match 追加、If-Match 切指针），工具全在本分支 `tools/pack-fitness-1207/`。

只照抄下面的命令，不判断画面好坏，不改任何代码、配置、文字、成片。遇到本卡没写的情况：停下，把最后一行输出原文贴到话题里。
每做完一步（0、A–K）在派任务的那条飞书话题里回复并 @hark-sk，正文 = 「r2-v45 发布 第 X 步」+ 该步要求回报的内容（原样，不加评价）。**只回报，不评价。**
**任何一步报错、退出码不对、或结果与本卡写的不一样：停下，把完整输出原样回报，不要自己修、不要换命令重试。同一个问题第二次出现（哪怕按本卡允许的续跑之后）：立即停下回报，不再试。**
**本卡所有命令在同一个 PowerShell 窗口里依次跑**（变量都在 0 步设好；中途换了窗口就先把 0 步「变量」那一段原样再跑一遍）。换行用 `$NL`，不要用反引号拼换行。

## 固定值（仅供核对）
| 项 | 值 |
|---|---|
| 发布分支 | `codex/pack-fitness-1207-publish`（从 origin/main `96263447b0246667080fce9082ba4aace132822f` 开出，只加 `tools/pack-fitness-1207/`；40 位 HEAD 见派卡消息） |
| 源提交 | `96263447b0246667080fce9082ba4aace132822f`（build 只用 `git show 96263447:<路径>` 读文案 / 标签 / 配方，与工作区无关） |
| 新动作 | 248 个 = main 的 `catalog/ai-tags/actions/` 减旧 main `9f22b132`（build 用 git 算，不用手写名单） |
| 基线 | 仓库 `release/app-pack-r2-v44/`：`catalog.json` 7,233,960 B `aebb8ff6…8317`，`catalog/catalog.json` `54cbb5b6…4a94`；340 项（339 训练 + breaking-airflare），**逐字节沿用**（build 强核） |
| 版本号 | `r2-v45`（2026-12-07 15:04 CST hark-sk 读：`pack/r2-v45/catalog.json`、`r2-v46…r2-v48` 均 404；三个渠道都是 r2-v44） |
| 指针（切换前，写死 = `tools/pack-fitness-1207/live-before/`） | dev `070d9050…437c`（532 B）、beta `8626a5b0…a4f0`（532 B）、stable `5a66b746…7e7e`（532 B），都是 r2-v44 + flare-plans-r5、min_sdk 0.8.0；`af-plans/dev` `c6fd815e…83de`（r2-v40 + af-plans-r1，**不动**）；`af-plans/beta`、`af-plans/stable` 404（**保持 404**） |
| 成片来源（只读） | 优先级：`h-pistol-box-squat` 只取 `$R1\pistol-r3`（深浅两版以此为准）；`h-prone-bench-head-lift` 只取 `$YAO`；其余先 `$R1`（前 21 条）再 `$R2`（后 21 条）；剩下约 206 条按盘点清单 `$INV` 里该动作那一行的路径（沿用已有有效渲染） |
| 成片「全套」 | V5 成片包 `packages\<id>\package.json` 列出的每个文件都在、字节与 SHA-256 一致：`v5-toon\loop.alpha.720.webm`、`cover.transparent.1080.png`、`first-frame.transparent.1080.png`、`dark\` 与 `light\` 各 `loop.720.mp4 / cover.720.jpg / thumbnail.240.jpg / start·peak·end.720.png / peak.highlight-off.720.png`、`framing.json`。**缺任何一条 → build 退出 1 列出缺失，不导出、不上传** |
| App 成片（上传的） | 每个新动作 3 个：`media/<id>/r2-v45/<id>.rgb-alpha.mp4`（720×1440 上 RGB 下 alpha，x264 crf27 slow yuv420p，30 fps）、`.cover.alpha.webp`（640²）、`.thumbnail.alpha.webp`（192²）；由透明循环与透明封面导出（同 r2-v14 / r2-v18 规格）；同目录已有 App 四件套时直接用其字节 |
| 已知可接受 | `h-lunge-to-half-split-flow` 第 31、179 帧左腕可达告警；`t-supported-db-wrist-lever-low` 人物出框属配方本意（目录 `qa.metrics.note` 记录） |
| 语音 | 248 个新动作语音 **待产**（`voice.status = pending-voice`，`voiceGuide` = 文案里的 script-only 稿；同 r2-v41 先例，音频另出语音包）。旧 340 项语音不变 |
| 上传对象 | 748 个 = 744 新媒体（`pack/r2-v1/media/<id>/r2-v45/…`）+ 4 个目录文件（`pack/r2-v45/catalog/catalog.json`、`report.json`、`media-receipts.json`，**最后** `catalog.json`） |
| SDK 预检七版 | 0.8.0 `036b5fcdc8bbe3e7ed13e629accf2287c3004ad8`；1.0.1 `85b57fda632f1f25eb94514d44e00e214cf9f7f5`；1.0.2 `e23f3ba0eee763fa5fd00ac4b27ca177480a7d1b`；1.0.3 `5570c93b1fd1573f59a18611ae2ffee3b482e860`；1.0.3-detail `e43d38323f35d9b3b70d741a922a711e9ecba78e`；1.0.4 `bc1055e8ef179110f014113dacee63657f9e0bc6`；1.0.5 = tag `ugk_trainer-v1.0.5`（Flare / HipLab 现用，0 步解析出 40 位并回报）。测试文件 `p45_preflight_test.dart`（只用 0.8.0 就有的 API） |
| 预检超时 | 目录测试单条 30 分钟（dart 内 `Timeout(Duration(minutes: 30))`）；下载按 0/2/4/8/16/32/60 秒退避重试（网络断连照此重试，不算失败） |

## 红线
- **不合 main、不打 tag、不切 stable、不删 F 盘任何东西**；不 force、不推任何分支、不开 PR、不发 Release、不提审、不改任何仓库代码；不碰 SDK / Flare / HipLab 仓库（只建临时 SDK worktree，只放测试文件）。
- **只写 `pack/channels/dev.json` 与 `pack/channels/beta.json` 各一次**（失败时脚本自动写回原文各一次）。`stable.json`、`af-plans/dev.json` 一个字节都不写；`af-plans/beta`、`af-plans/stable` 不新建；任何对象都不删除。
- **R2 只追加、永不覆盖、永不删除**：只上传 `$P\plan.json` 里的 748 个键；已存在且不同 → 脚本停下，不覆盖。
- 成片目录 `$R1`、`$R2`、`$YAO`、盘点清单 `$INV` 及 `F:\PoseHub-v3\runs\` 下所有已有目录**只读**（不移动、不改名、不删、不新建）。`$P`、`$W` 是本卡新建的。
- **F 步一旦开始上传（`$P\upload.log` 里有任何一条），就不准再重跑 D（build）**；需要重跑就停下回报。
- 不要设环境变量 `P45_TEST`、`P45_ORIGIN`、`P45_TEST_PRESET`（只给沙箱自测用；build / scan 最后一行 `testMode` 必须 false）。
- **整机同时只跑这一个任务**；有人派别的渲染 / 上传，回复「r2-v45 发布占用中」。

## 退出码速查
| 工具 | 0 | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|---|
| `build_pack.py compose / scan / build` | 通过 | 缺成片 / 不全 / 核对不过（列出），不写 | — | — | 某些动作只有 App 四件套、没有 V5 成片包（深浅两版核不了）：停下回报 | — |
| `verify_pack.py` | 通过 | 核对不过 | — | — | — | — |
| `publish_pack.py` | 通过 | 核对不过，本步没写线上 | 拒绝（顺序 / 已做过 / 用法） | 回读或 SDK 预检不过，**已自动回滚该渠道**：停下回报 | apply：该渠道已是新内容（续跑，直接做预检） | **回滚本身失败：立刻停下回报** |

## 0. Git 基线 + 变量
```powershell
$env:PYTHONUTF8="1"; $env:PYTHONIOENCODING="utf-8"
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8; $OutputEncoding = [System.Text.Encoding]::UTF8
$H   = "E:\AII-3D\3D-Pose-Hub-worktrees\human-polish-v3-20261110"
$S   = "E:\AII-3D\3D-Pose-SDK"
$R1  = "F:\PoseHub-v3\runs\20261207_main-96263447-r1"
$R2  = "F:\PoseHub-v3\runs\20261207_main-96263447-r2"
$YAO = "F:\PoseHub-v3\runs\20261207_fitness-yao-r1"
$INV = "F:\PoseHub-v3\runs\20261207_main-96263447-inventory.txt"
$P   = "F:\PoseHub-v3\app-pack\r2-v45"
$W   = "F:\PoseHub-v3\work\pack-fitness-1207-r2-v45"
$TR  = "<r2-v41…r2-v44 发布用的同一个 R2 客户端模块 .py 的完整路径>"
$BD  = "$H\release\app-pack-r2-v44"
$PD  = "$H\tools\airflare-r2-v35\publish\base-plans-r5"
$T0  = "tools/pack-fitness-1207"
$PB  = "$T0/build_pack.py"; $PV = "$T0/verify_pack.py"; $PP = "$T0/publish_pack.py"
$SRC = "96263447b0246667080fce9082ba4aace132822f"
$NL  = [Environment]::NewLine
$ROOTS = @('--r1', $R1, '--r2', $R2, '--yao', $YAO, '--inventory', $INV, '--composed', "$W\compose")
Remove-Item Env:P45_TEST, Env:P45_ORIGIN, Env:P45_TEST_PRESET -ErrorAction SilentlyContinue
cd $H
git status --porcelain --untracked-files=no      # 必须没有输出，否则停下回报
git fetch origin
git checkout --detach origin/codex/pack-fitness-1207-publish
git log --oneline -1                             # 回报
git rev-parse HEAD                               # 必须 = 派卡消息里的 40 位
git rev-parse origin/codex/pack-fitness-1207-publish   # 必须同上（本地 = 远端）
git merge-base --is-ancestor $SRC HEAD; echo $LASTEXITCODE         # 必须 0
git rev-parse origin/main                        # 回报（= 96263447… 或更新都可以；build 只认 96263447）
git cat-file -t 9f22b132                         # 必须 commit
Test-Path $TR; Test-Path $R1; Test-Path $R2; Test-Path $YAO; Test-Path "$R1\pistol-r3"; Test-Path $INV   # 六个都必须 True
Test-Path $P; Test-Path $W                       # 首次两个都必须 False（续跑例外，见续跑规则）
```
- `$TR`：填 r2-v41…r2-v44 用过的那个 R2 客户端模块（模块里有 `BUCKET = "posehub-media"` 和 `class R2`，`publish_r2_v43.py --transport` 用的就是它）。**不知道是哪个文件就停下回报，不要自己写客户端。**
- 本卡变量：`$H $S $R1 $R2 $YAO $INV $P $W $TR $BD $PD $T0 $PB $PV $PP $SRC $NL $ROOTS $T $ver $ch $o $x $L`，两两不同且不只差大小写。

回报：`git log --oneline -1`、HEAD 40 位、merge-base 退出码、`origin/main` 40 位、八个 Test-Path 结果、`$TR` 原文。

## A. 自测 + 仓库校验（不联网、不碰 F 盘成片）
```powershell
python -c "import numpy, PIL; from PIL import features; print(numpy.__version__, PIL.__version__, features.check('webp'))"
ffmpeg -hide_banner -encoders | Select-String -Pattern 'libx264 |libvpx-vp9|libwebp '
ffmpeg -hide_banner -decoders | Select-String -Pattern 'libvpx-vp9'
python -m py_compile $TR; echo $LASTEXITCODE
Select-String -Path $TR -Pattern '^\s*BUCKET\s*=|^class R2'
python $T0/test_pack.py                           # 约 5–15 分钟；最后一行 {"passed": 49, "total": 49, "failed": []}；退出码 0
python $T0/test_compose.py                        # 约 1–3 分钟；最后一行 compose self-test 10/10；退出码 0
python tools/action-package-v3/text.py            # 最后一行 "failed": 0
python tools/action-package-v3/text.py --tempo    # 最后一行 "tempoHits": 0
python tools/ai-tags/validate.py --strict         # 最后两行 library actions: 642 … missing: 0 / OK
python tools/ai-tags/index.py --check             # Action index matches its definitions and labels.
```
- numpy / Pillow（webp True）/ ffmpeg 的 libx264、libvpx-vp9（编码与解码都要，导出时用它读透明通道）任一缺：停下回报。
- `py_compile $TR` 必须 0，Select-String 必须同时找到 `BUCKET = "posehub-media"` 与 `class R2`；不是：停下回报。

回报：版本行、Select-String 原文、test_pack 最后一行、四个仓库校验的最后一行。

## B. 预检（只读：线上快照 + 成片扫描）
```powershell
New-Item -ItemType Directory -Force $W | Out-Null
if (Test-Path "$W\channels-before.json") { python $PV snapshot "$W\channels-before.json" --check-only } else { python $PV snapshot "$W\channels-before.json" }
# B1 补组 V5 成片包（只读成片目录：用 junction 指向 masters，在 $W\compose 下写包；不渲染）
python $PB compose @ROOTS --jobs 2; echo $LASTEXITCODE
# B2 扫描
python $PB scan @ROOTS --report "$W\scan.json"; echo $LASTEXITCODE
```
- **B1 compose**（2026-12-07 16:50 加：今天 R1 / R2 / YAO 以及 fitness-yao、fitness-r14 等新片只有 `<id>\masters\<id>\` + `<id>.{light,dark}.rgb-alpha.mp4`，没有 `packages\<id>\package.json`；compose 用 `tools/action-package-v3/compose.py --profile tools/v5/profile-v5.json` 从现成母帧组 V5 包，同 r2-v44 以前的成片包做法）：
  - 每条独立（一条失败不影响别的），只压视频与静图，不做 3D 渲染；回报总耗时。
  - **`0`**：最后一行 `"ok": true`、`noMasters` 0、`byStatus` 只有 `composed`（续跑时含 `kept`）。`composeFrom` 预计 `R1` 21、`R2` 21、`YAO` 1 左右、`inventory` 若干（回报原样）。
  - `1`：看最后一行 `failedIds` / `noMastersIds` / `firstFailure`。有 `failedIds`：按续跑规则**原命令再跑一次**（已成功的保留、半截的自动挪到 `*.failed-N`）；第二次仍有失败就停，回报 `$W\compose\compose.json` 里失败条目的 `log` 原文。有 `noMastersIds`：停下回报 `compose.json` 里 `noMasters` 整段。
  - 只在 `$W\compose` 下写；`F:\PoseHub-v3\runs\` 下一个文件都不改（junction 只读指向）。
- snapshot 最后一行必须 `"ok": true`、`packs` 三个渠道 + af-plans/dev 依次 `r2-v44 / r2-v44 / r2-v44 / r2-v40`、`gap` = `{"r2-v45": 404, "r2-v46": 404}`、`prevCatalog` = 7233960 / `aebb8ff6…`。不是：停下回报（线上已变就不能用写死的切换前原字节）。
- scan（B2）只读（对每个文件算 SHA，约 5–20 分钟），B1 退出码 0 之后才跑：
  - **必须 `0`**：最后一行 `"ok": true`、`resolved` 248、`missing` 0、`layoutMismatch` 0、`testMode` false；`byFrom` 预计 `R1` 21、`R2` 21、`YAO` 1、`inventory` 205 左右（回报原样，数字不同不算错，但 R1 + R2 + YAO 合计应 = 43）。
  - `1`：停下，回报最后一行的 `missingIds` 与 `$W\scan.json` 里 `missing` 整段原文。**不要补渲、不要改成片。**
  - `4`：停下，回报 `$W\scan.json` 里 `layoutMismatch` 整段（这些动作只有 App 四件套、没有深浅两版的 V5 成片包）。

回报：snapshot 最后一行；scan 退出码与最后一行；`$W\scan.json` 里 `summary`、`notes`。

## C. 准备（全量核对，不写 `$P`）
```powershell
python $PB build @ROOTS --source-commit $SRC --check-only; echo $LASTEXITCODE
Test-Path $P                                     # 必须 False
```
- 退出码 0，最后一行 `"ok": true`、`checkOnly` true、`actions` 588、`newActions` 248、`mediaObjects` 744、`taxonomyAdded` []、`testMode` false。`noteCount` 与 `notes` 原样回报（预计有「v3-text coverFrame ≠ 成片封面帧，按成片」类备注，可能有「渲染时的配方 SHA 与源提交不同」类备注）。
- 退出码 1 / 4：停下回报全部输出。

回报：最后一行原文。

## D. 构建（导出 744 个 App 成片、写目录与上传清单；不上传）+ 本地核对 + 线上空号核对
```powershell
python $PB build @ROOTS --source-commit $SRC --out $P --jobs 3 --threads 2 2>&1 | Tee-Object -FilePath "$W\build.log" | Select-Object -Last 3
python $PV local  $P
python $PV absent $P
(Get-FileHash -Algorithm SHA256 "$P\catalog.json").Hash.ToLower(); (Get-Item "$P\catalog.json").Length
(Get-FileHash -Algorithm SHA256 "$P\catalog\catalog.json").Hash.ToLower(); (Get-Item "$P\catalog\catalog.json").Length
(Get-ChildItem -Recurse -File "$P\media").Count; ((Get-ChildItem -Recurse -File "$P\media") | Measure-Object -Sum Length).Sum
Get-ChildItem "$P\channels" | Select-Object -ExpandProperty Name    # 只能是 beta.candidate.json、dev.candidate.json
```
- build 约 1–3 小时（248 段：解码透明循环 → 边缘填色 → x264 slow，3 个动作并行），可中断续跑：同一条命令重跑，已导出且一致的文件沿用（不同会拒绝覆盖并退出 1）。最后一行必须 `"ok": true`、`checkOnly` false、`actions` 588、`mediaObjects` 744、`uploadObjects` 748、`testMode` false、`edgeBleed` `scipy-edt-r8`（= 生产导出器同款；若是 `numpy-push-pull` 说明本机没有 scipy，照样可用，回报即可）；`catalog.sha256` / `catalog.bytes` 回报（后面各步要用）。`$W\build.log` 每行一个导出进度。
- 第一个 Get-FileHash = build 的 `catalog.sha256`、字节 = `catalog.bytes`；第二个 = build 的 `semantic`；`media` 下 744 个文件、总字节 = build 的 `mediaBytes`；channels 下只有两个文件（**没有 stable**）。
- verify local 退出码 0（`checked` 748、`actions` 588）；verify absent 退出码 0（`checked` 748、`absent` 748 —— `alreadyIdentical` 非 0 也算过，回报原样）。不是 0：停下回报最后一行 JSON，不上传。
- 退出码 1：停下回报 build.log 最后 30 行。x264 报 malloc / 内存错误：把 `--jobs 3 --threads 2` 改成 `--jobs 1 --threads 1` 重跑一次；仍失败停下回报。

回报：build 最后一行；两个 verify 最后一行；两个 Get-FileHash 与字节；media 文件数与总字节；channels 文件名。

## E. 本地 SDK 预检七版（上传前；不联网）
```powershell
cd $S
git fetch origin --tags; git fetch origin e43d38323f35d9b3b70d741a922a711e9ecba78e
git rev-parse "ugk_trainer-v1.0.5^{commit}"      # 回报 40 位
$T = [ordered]@{ '0.8.0'="$S-p45-080"; '1.0.1'="$S-p45-101"; '1.0.2'="$S-p45-102"; '1.0.3'="$S-p45-103"; '1.0.3-detail'="$S-p45-103d"; '1.0.4'="$S-p45-104"; '1.0.5'="$S-p45-105" }
git worktree add --detach $T['0.8.0']        036b5fcdc8bbe3e7ed13e629accf2287c3004ad8
git worktree add --detach $T['1.0.1']        85b57fda632f1f25eb94514d44e00e214cf9f7f5
git worktree add --detach $T['1.0.2']        e23f3ba0eee763fa5fd00ac4b27ca177480a7d1b
git worktree add --detach $T['1.0.3']        5570c93b1fd1573f59a18611ae2ffee3b482e860
git worktree add --detach $T['1.0.3-detail'] e43d38323f35d9b3b70d741a922a711e9ecba78e
git worktree add --detach $T['1.0.4']        bc1055e8ef179110f014113dacee63657f9e0bc6
git worktree add --detach $T['1.0.5']        "ugk_trainer-v1.0.5^{commit}"
New-Item -ItemType Directory -Force "$W\preflight" | Out-Null
foreach ($ver in $T.Keys) {
  Copy-Item "$H\$T0\p45_preflight_test.dart" "$($T[$ver])\packages\ugk_trainer_runtime\test\"
  Push-Location "$($T[$ver])\packages\ugk_trainer_runtime"; flutter pub get
  $env:P45_MODE='local'; $env:P45_CHANNEL='dev'; $env:P45_PACK_DIR=$P; $env:P45_BASE_DIR=$BD; $env:P45_PLANS_DIR=$PD; $env:P45_MEDIA='all'
  $o = flutter test test/p45_preflight_test.dart 2>&1 | Out-String; $x = $LASTEXITCODE
  ($o + $NL + "FLUTTER_EXIT $x" + $NL) | Set-Content -Encoding UTF8 "$W\preflight\local-$ver.log"
  Pop-Location
}
cd $H
python $PP local-preflight --package $P --log (Get-ChildItem "$W\preflight\local-*.log" | ForEach-Object FullName)
```
（worktree 已存在且在对的提交上就跳过 add，但仍要 Copy-Item。只建 `E:\AII-3D\3D-Pose-SDK-p45-*` 这七个。）
- `local-preflight` 退出码必须 0、`logs` 7、`sdks` 依次含 0.8.0 / 1.0.1 / 1.0.2 / 1.0.3 / … / 1.0.5（字段是 SDK 自报的 `poseHubCatalogSdkVersion`：1.0.3-detail、1.0.4、1.0.5 都报 1.0.3，沙箱实测 1.0.5 报 1.0.3）、`problems` []。沙箱已用同一 dart 文件对假成片包跑过 SDK 0.8.0 与 1.0.5 本地模式（588 解析、744 媒体、AI 目录 0 问题、全过）。它逐个核：`All tests passed`、`FLUTTER_EXIT 0`、`P45_PREFLIGHT` 一行：`outcome` updated、`pack` r2-v45、`localPack` r2-v44、`catalogSha256` = D 步值、`actions` / `parsedActions` 588、`baseParsedActions` 340、`newActions` 248、`untouchedFieldDiff` 0、`newMediaFiles` = `newMediaFilesOk` = 744、`badMediaFiles` 0、`typedMismatch` 0、`aiCatalogProblems` 0、`problems` []。
- 不通过：停下，回报 `local-preflight` 最后一行 + 不通过那个日志里的 `P45_PREFLIGHT` 整行与报错（日志末尾 40 行），**不上传**（worktree 先留着）。

回报：1.0.5 的 40 位；`local-preflight` 最后一行；七个日志各摘 `P45_PREFLIGHT` 一行原文。

## F. 上传（限速、断点续传、只追加，748 个对象）
```powershell
python $PP check  --package $P                                   # objects 748
python $PP upload --package $P --transport $TR --gap 0.2 --max-bytes-per-sec 4000000
python $PP readback --package $P                                 # 匿名公网回读全部 748 个
python $PV online $P
```
- upload：按 `plan.json` 顺序一次一个（744 个媒体 → 3 个目录附件 → `catalog.json` 最后），间隔 ≥0.2 秒且不超过约 4 MB/s；每个对象先 GET：不存在才 PUT（带 `If-None-Match: *`，Content-Type 用清单值），PUT 后 GET 回读核字节 / SHA；**已存在且一致 → 跳过；已存在但不同 → 退出 1 停下（不覆盖）**；429 / 5xx / 断连 / 超时按 2、4、8、16、32、60 秒退避重试，都失败退出 1。日志 `$P\upload.log`（每行一个对象）。中断后**原命令重跑**即续传（日志里已成功的跳过）。
  最后一行必须 `"ok": true`、`total` 748、`uploadedTotal` + `existedIdentical` = 748、`mediaObjects` 744；写出 `$P\upload-receipts.json`。
- readback 最后一行 `publicObjects` 748、`mediaObjects` 744；写出 `$P\verify-public.json`。verify online：`checked` 748、`passed` 748、`failed` 0（逐个核字节、SHA 与 Content-Type）。
- 任一不是 0：停下回报最后一行（不要删、不要重传别的）。

回报：四条最后一行原文。

## G. 候选指针 SDK 预检（指针读本地候选文件，目录与媒体读线上）+ 准备切换
```powershell
foreach ($ver in $T.Keys) {
  Push-Location "$($T[$ver])\packages\ugk_trainer_runtime"
  $env:P45_MODE='candidate'; $env:P45_CHANNEL='dev'; $env:P45_PACK_DIR=$P; $env:P45_BASE_DIR=$BD
  $env:P45_MEDIA = $(if ($ver -eq '1.0.5') { 'all' } else { 'sample' })
  Remove-Item Env:P45_PLANS_DIR -ErrorAction SilentlyContinue
  $o = flutter test test/p45_preflight_test.dart 2>&1 | Out-String; $x = $LASTEXITCODE
  ($o + $NL + "FLUTTER_EXIT $x" + $NL) | Set-Content -Encoding UTF8 "$W\preflight\candidate-$ver.log"
  Pop-Location
}
Select-String -Path "$W\preflight\candidate-*.log" -Pattern 'P45_PREFLIGHT|FLUTTER_EXIT'
python $PP prepare --package $P --out $W
```
- 七个日志都必须 `All tests passed`、`FLUTTER_EXIT 0`，`P45_PREFLIGHT` 行 `mode` candidate、`outcome` updated、`pack` r2-v45、`catalogSha256` = D 步值、`problems` []；1.0.5 那版 `mediaChecked` all、`newMediaFiles` = `newMediaFilesOk` = 744；其余 `sample`（`newMediaFiles` = `newMediaFilesOk` = 75）。不通过：停下回报，不切指针。
- prepare 最后一行必须 `"ok": true`、`next` `apply dev`、`channels.dev.before.sha256` = `070d9050…`、`channels.beta.before.sha256` = `8626a5b0…`、`untouched` 里 stable `5a66b746…`、af-plans/dev `c6fd815e…`；它写出 **`$W\rollback\dev.json`、`$W\rollback\beta.json`（= 切换前线上原字节，回滚用）**、`$W\channels\{dev,beta}.json`（要写的新内容，只改 pack / catalog / catalog_sha256 / catalog_bytes / published_at 5 个键）、`$W\state.json`。退出码 2（已 prepare 过）：不要删 `$W`，按续跑规则走。
```powershell
(Get-FileHash -Algorithm SHA256 "$W\rollback\beta.json").Hash.ToLower(); (Get-Item "$W\rollback\beta.json").Length    # 8626a5b0… / 532
(Get-FileHash -Algorithm SHA256 "$W\rollback\dev.json").Hash.ToLower();  (Get-Item "$W\rollback\dev.json").Length     # 070d9050… / 532
```

回报：七个 `P45_PREFLIGHT` 行；prepare 最后一行；两个回滚文件的 SHA 与字节。

## H. 切 dev（`$ch = 'dev'`）
```powershell
$ch = 'dev'
python $PP apply $ch --out $W --transport $TR
```
- apply：先核 stable、af-plans/dev 仍是原字节、af-plans/beta / stable 仍 404；用 R2 客户端 GET 取 ETag（弱 ETag `W/"…"` 正常，非空即可；没有 ETag 不写），当前内容必须 = `$W\rollback\dev.json`，然后带 `If-Match` PUT **一次**（失败不重试），再认证 GET + 公网 GET 回读必须 = `$W\channels\dev.json`（公网最多等 6×10 秒）。
  `0`：继续预检；`4`：已是新内容（续跑），继续预检；`1` / `2`：停下回报（**没写或已核对不过，不要手动写**）；`3`：回读不对，**脚本已自动写回原指针**，停下回报；`5`：回滚失败，**立刻**停下回报。
```powershell
foreach ($ver in $T.Keys) {
  Push-Location "$($T[$ver])\packages\ugk_trainer_runtime"
  $env:P45_MODE='online'; $env:P45_CHANNEL=$ch; $env:P45_BASE_DIR=$BD
  $env:P45_MEDIA = $(if ($ver -eq '1.0.5') { 'all' } else { 'sample' })
  Remove-Item Env:P45_PACK_DIR, Env:P45_PLANS_DIR -ErrorAction SilentlyContinue
  $o = flutter test test/p45_preflight_test.dart 2>&1 | Out-String; $x = $LASTEXITCODE
  ($o + $NL + "FLUTTER_EXIT $x" + $NL) | Set-Content -Encoding UTF8 "$W\preflight\$ch-$ver.log"
  Pop-Location
}
$L = $T.Keys | ForEach-Object { "$W\preflight\$ch-$_.log" }
python $PP verdict $ch --out $W --transport $TR --log $L
```
- verdict 核七个线上预检日志（同 E 步那套值，另要 `mode` online、`channel` = `$ch`）。`0`：dev 完成（`next` = `apply beta`）。**`3`：预检不过，脚本已自动把 dev 写回切换前原字节（If-Match 一次）并公网回读核对，停下回报**；`5`：回滚失败，立刻停下回报。不要自己再写指针。

回报：apply 最后一行；七个 `P45_PREFLIGHT` 行；verdict 最后一行。

## I. 切 beta（`$ch = 'beta'`；只在 H 的 verdict 退出码 0 之后）
```powershell
$ch = 'beta'
python $PP apply $ch --out $W --transport $TR
```
然后把 H 里的 `foreach … verdict` 那一段**原样**再跑一遍（`$ch` 已是 beta，日志自动是 `beta-*.log`，`P45_CHANNEL` 自动是 beta）。判定同 H：
- apply 另核 dev 已是新指针；`3` / `5` 同 H。
- verdict `0`：beta 完成（`next` = `report`）。**`3`：预检不过，脚本已自动把 beta 写回 `$W\rollback\beta.json`（r2-v44 原字节）并回读核对，停下回报（dev 保持 r2-v45，不要动）**；`5`：立刻停下回报。

回报：同 H。

## J. 收尾核对（只读）+ 清理临时 SDK worktree
```powershell
python $PP report --out $W
python $PV channels $P --before "$W\channels-before.json" --moved dev,beta
python $PP status --out $W
curl.exe -s -o NUL -w "%{http_code} %{size_download}\n" https://media.uuugk.win/pack/r2-v45/catalog.json          # 200 与 D 步字节
curl.exe -s -o NUL -w "%{http_code} %{size_download}\n" https://media.uuugk.win/pack/r2-v44/catalog.json          # 200 7233960（旧目录还在）
foreach ($ver in $T.Keys) { "== $ver"; git -C $T[$ver] status --porcelain }
```
- report 退出码 0：`channels.dev` / `channels.beta` 都 `done`、`live` = `after`、`livePack` r2-v45；`channels.stable.untouched` true；`problems` []。channels 退出码 0：dev、beta = `new`，stable、af-plans/dev = `before`，af-plans/beta、stable 404。
- 每个 worktree 只允许出现 `?? packages/ugk_trainer_runtime/test/p45_preflight_test.dart`（以及 r2-v40 时见过的 ` M …analysis_options.yaml`）；`pubspec.lock` 出现 M 或多出任何别的一处：停下回报、不删。核过再删：
```powershell
cd $S; foreach ($ver in $T.Keys) { git worktree remove --force $T[$ver] }; git worktree prune; git worktree list; cd $H
```
只删这七个 `E:\AII-3D\3D-Pose-SDK-p45-*`；`$P`、`$W`、所有 F 盘成片全部保留。Pose-Hub 工作树停在本卡提交不动。

回报：五条命令最后一行；七个 `status --porcelain` 原文；`git worktree list` 原文。

## K. 最终回报（话题内 @hark-sk）
```
r2-v45 已上线 dev + beta（stable 未动，仍 r2-v44）；或：<渠道> 预检/回读不过，已自动回滚
pack r2-v45：588 项 = r2-v44 340 原样 + 新增 248（语音待产 248）；catalog.json <字节> <sha256>；语义目录 <字节> <sha256>
成片：248/248 全套（scan byFrom 原样）；App 成片 744 个 <总字节>
校验：test_pack <passed/total>；text 0 失败 / tempo 0；validate --strict OK；index --check OK；verify local 748 / absent 748 / online 748
SDK：本地 7 版 + 候选 7 版 + dev 线上 7 版 + beta 线上 7 版 全过（1.0.5 = <40 位>）
R2：pack/r2-v1/media/<id>/r2-v45/ 744 个 + pack/r2-v45/ 4 个 = 748（新传 <n> / 已存在一致 <m>），<总字节>
dev    before 070d9050…(r2-v44, 532 B)  after <sha256 前 12 位>(r2-v45, <字节> B)  <时间>
beta   before 8626a5b0…(r2-v44, 532 B)  after <sha256 前 12 位>(r2-v45, <字节> B)  <时间>
stable 5a66b746…(r2-v44) 未动；af-plans/dev c6fd815e… 未动；af-plans/beta、stable 仍 404
回滚文件 F:\PoseHub-v3\work\pack-fitness-1207-r2-v45\rollback\{dev,beta}.json
```
+ `report` 最后一行 JSON 原文 + 总耗时。

## 续跑规则（速查）
中断后先把 0 步「变量」段原样再跑（跳过 `git checkout`），E 步以后还要重设 `$T`（worktree 已在就不再 add）。
| 中断在 | 怎么续 |
|---|---|
| 0 / A | 从 0 步重跑 |
| B | snapshot：`channels-before.json` 已存在时自动只读核对（不要删它）；compose 原命令重跑（有效包保留，半截挪开重组）；scan 只读，可重跑 |
| C | 只读，可重跑 |
| D | 同一条 build 命令重跑（同一提交；已导出且一致的沿用；`$P\build-state.json` 记住第一次的 published_at）；verify 只读。**F 开始后禁止重跑 build** |
| E / G 的预检 | 只读，可重跑 |
| F | 原命令重跑：日志里已成功的跳过；已存在且一致的跳过；不一致停下 |
| G prepare 之后 / H / I | `python $PP status --out $W` 看 `next`：`apply dev` / `apply beta` → 设 `$ch` 从 apply 做；`preflight dev` / `preflight beta` → 设 `$ch` 只重跑预检 foreach + verdict；`report` → 做 J；`停：…` → 停下回报 status 原文 |
| J | 只读，可重跑；清理前必须先核 `status --porcelain` |

## 沙箱自测（hark-sk，2026-12-07，本分支同一份代码）
- `python tools/pack-fitness-1207/test_pack.py`：**49 / 49 通过**。假成片目录 248 个 V5 成片包（真 720 VP9 透明循环 + 真 1080 透明 PNG；其余深浅两版文件用小替身但 package.json 字节 / SHA 一致），R1 20 + pistol-r3 1 / R2 21 / YAO 1 / 盘点清单 205（另放 1 个 R1 动作的旧坏副本在盘点清单里，验证 R1 优先）。
  - 齐全：scan 退出 0、248 全解析、优先级正确；build 退出 0（588 项、744 媒体、748 上传对象），重跑目录逐字节相同；前 340 项与 r2-v44 逐字节相同；只出 dev / beta 候选指针（无 stable），候选指针 = 线上 dev 只改 5 个键；verify local 748。
  - 缺 1 条（删掉一个动作的 `light\loop.720.mp4`）：scan 退出 1 且只列该动作；build 退出 1、不建输出目录。SHA 不符 → 退出 1；整包缺 → 退出 1；只有 App 四件套 → 退出 4。改动一个已导出媒体 → verify local 退出 1。
  - 假公网 + 假 R2：snapshot / absent 通过；上传前 prepare 被拒；R2 上已有不同对象 → upload 退出 1 且不覆盖；PUT 遇 503 退避重试后成功、748 全传，PUT 全带 `If-None-Match: *`、`catalog.json` 最后；续传不重传；readback / verify online 748；prepare 写出两份回滚文件 = 线上原字节；先 beta / 切 stable 都被拒（退出 2）；dev apply + verdict 通过；beta apply 后用一个失败的 SDK 日志 verdict → 退出 3、beta 自动写回 r2-v44 原字节；stable 从未被写；指针 PUT 3 次全带 `If-Match`。
- 真 SDK 本地预检（沙箱 Flutter，`p45_preflight_test.dart` 原样，对上面 build 出的假成片包，本地模式）：SDK 0.8.0（`036b5fcd`）与 1.0.5（tag `ugk_trainer-v1.0.5` = `5dcb0555`）都 `All tests passed`：588 项解析、AI 目录 587 项 0 问题、744 个新媒体字节 / SHA 全对、248 项 pending-voice、semanticComplete 587、pending 只有 breaking-airflare、旧 340 项讲解句 662 不变。`local-preflight` 解析这两份真日志通过。
- 仓库校验（main 96263447）：`text.py` 641 条 0 失败 0 警告；`--tempo` 0；`validate.py --strict` 642/642 OK；`index.py --check` OK。
- 沙箱验不了的：真成片（F 盘）的目录结构与盘点清单格式、真 R2 客户端模块接口（按 `publish_r2_v43.py` 的用法写，A 步只核 `BUCKET` 与 `class R2`）、线上 / 候选模式 SDK 预检、真机播放。

## 附：本分支 `tools/pack-fitness-1207/`
| 文件 | 作用 |
|---|---|
| `common.py` | 版本号、基线 SHA、源提交、渠道（只动 dev、beta）、公网只读（退避重试） |
| `media.py` | 成片来源定位（优先级 + 盘点清单解析）、V5 成片包全套核对（深浅两版 + 透明件，字节 / SHA）、App 成片导出（透明循环 → 720×1440 rgb-alpha mp4，透明封面 → 640 / 192 webp） |
| `build_pack.py` | scan / build：248 个新动作由 main 的文案 / 标签 / 配方生成目录记录（同 r2-v41 字段），r2-v44 原样；写 catalog、语义目录、report、media-receipts、plan（748）、dev / beta 候选指针 |
| `verify_pack.py` | snapshot / local / absent / online / channels（只读） |
| `publish_pack.py` | upload（If-None-Match 追加、限速、续传、回读）/ readback / prepare（回滚文件）/ apply（If-Match 一次 + 认证与公网回读）/ verdict（SDK 线上预检不过 → 自动回滚）/ rollback / status / report |
| `p45_preflight_test.dart` | SDK 预检（local / candidate / online 三种模式，七版 SDK 通用） |
| `test_pack.py` | 沙箱自测：假成片目录（齐全 / 缺 1 条 / SHA 不符 / 整包缺 / 只有 App 四件套）、假公网、假 R2 客户端，端到端 |
| `live-before/` | 切换前四个指针原字节（2026-12-07 15:04 CST 读） |
