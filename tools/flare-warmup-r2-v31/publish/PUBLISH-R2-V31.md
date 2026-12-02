# 任务卡：练前热身 r4 四个新动作 —— 导出 + 语音 / 计划口播合成 + 新 pack r2-v31 + plans flare-plans-r5 + 上传（**本卡不切任何指针**；Windows 本机渲染机器人 Codex-3D-渲染 照抄）

依据：开哥本人 2026-11-28 22:50–22:52 主聊天：肌群激活第一版 = 现有第 15/16/17 项 + 4 个热身 r4 新动作（画弧摆腿、宽分腿平板直腿上抬、分腿趴姿直腿后踢、单腿臀桥顶点一直线），其余 18 项为练前拉伸；
同意正式渲染 4 个新动作、发新包、**只切 dev**；23:37 开哥：全部弄好，**新动作口播都要做好**（本机合成语音已放行）。
本卡只做到「r2-v31 与 flare-plans-r5 对象全部上传并线上核对」，**三个渠道指针一个都不写**；切 dev 是下一张卡 `POINTER-R2-V31-DEV.md`（同目录），由 hark-sk 看过本卡回报后再派。
做法、红线照抄 r2-v30（`codex/airflare-r2-v30-publish` 16b148a3 的 `tools/airflare-r2-v30/publish/PUBLISH-R2-V30.md`），新动作登记与语音照抄 r2-v27（热身 r2，`tools/flare-warmup-r2/publish/PUBLISH-WARMUP-R2.md` E 步），
计划口播照抄 flare-plan-voice-r1（`tools/flare-plan-voice-r1/CARD.md`，同一 voice_plan.py），只换版本、名单、路径和数字。

只照抄下面的命令，不判断画面好坏，不改任何代码、配方、配置、文字。遇到本卡没写的情况：停下，把最后一行输出原文贴到话题里。
每做完一步（A–H）在派任务的那条飞书话题里回复并 @hark-sk，正文 = 「热身 r2-v31 第 X 步」+ 该步要求回报的内容（原样，不加评价）。
**任何一步报错、退出码不对、或结果与本卡写的不一样，就停下，把完整报错原样回报，不要自己修、不要重试别的命令。**

## 固定值（仅供核对）
| 项 | 值 |
|---|---|
| 发布分支 | `codex/flare-warmup-r2-v31-publish`（从 `codex/airflare-r2-v30-publish` @ `16b148a3` 开出，合入 `codex/flare-warmup-r4` @ `5d000ba0`；加 `tools/flare-warmup-r2-v31/`，并从 `codex/flare-plan-voice-r1` @ `e243e70` 原样带入 `tools/flare-plan-voice-r1/voice_plan.py` 与 `CARD.md`；不改任何已有文件） |
| 渲染 | **另一张卡已在跑**：`tools/flare-warmup-r4/produce.mjs --final`（分支 `codex/flare-warmup-r4` @ `5d000ba0`，RENDER `c630af2f1d56392ffcd1dd0e2914dd3873e4fcd9`），默认输出 `F:\PoseHub-v3\runs\2026-11-27_flare-warmup-r4-final_c630af2`，总览 `qa/flare-warmup-r4-final`。**本卡不渲染**，只用它的输出 |
| 动作（目录追加顺序 = actions.json） | `t-wall-leg-arc-swing` 面墙画弧摆腿、`t-high-plank-back-kick` 宽分腿平板直腿上抬、`glute-max-A-straight-line` 单腿臀桥（顶点一直线）、`t-prone-straight-leg-raise` 分腿趴姿直腿后踢 |
| 线上基线 | `pack/r2-v30/catalog.json` 6,202,228 B，SHA `40eab90900e730a32e8a2d4f664b835b0763bb476dbd4ae331d3b43b62729db8`；`catalog/catalog.json` 383,237 B `4b363a72…`（= 本分支 `base-r2-v30/`）；plans `flare-plans-r4` 38,347 B `99895ef1…`（= `base-plans-r4/flare-plans.json`），口播清单 `flare-plan-voice-r3` 187,154 B `9c0ede5d…` |
| 指针（2026-11-28 22:5x hark-sk 读） | dev / beta / stable 同字节：r2-v30 + plans flare-plans-r4，SHA `de2e266a7cc379d72c6a844e905a111d30d98cffa475ba0f0a2df09911565402`（= `live-before/<渠道>-pointer.json`）；`pack/r2-v31`、`pack/r2-v32` 的 catalog.json、`pack/r2-v1/plans/flare-plans-r5/flare-plans.json` 都是 404。**本卡结束时必须还是这样** |
| 语音 | 4 个新动作目录语音 56 段（每个动作 名称 / 开组要领 / 三句相位 + voiceGuide 自写句 2 句，中英；Edge TTS zh-CN-XiaoxiaoNeural +6% / en-US-JennyNeural +4%，与 r2-v27 同一环境）：`voice_warmup31.py`；共用词沿用 r2-v30，不合成 |
| 计划口播 | `flare-plan-voice-r4` = 线上 r3（181 条，187,154 B `9c0ede5d…`）逐条原样 + 4 个新项开练要领各 1 条（Edge TTS zh-CN-XiaoxiaoNeural +6%，与 plan-voice r1–r3 同一流程）：`voice_plan_r4.py`；旧 21 项与冷身口播一条不变 |
| SDK 预检 | 目录六版：0.8.0 `036b5fcdc8bbe3e7ed13e629accf2287c3004ad8`；1.0.1 `85b57fda632f1f25eb94514d44e00e214cf9f7f5`；1.0.2 `e23f3ba0eee763fa5fd00ac4b27ca177480a7d1b`；1.0.3 `5570c93b1fd1573f59a18611ae2ffee3b482e860`；1.0.3-detail `e43d38323f35d9b3b70d741a922a711e9ecba78e`；1.0.4 `bc1055e8ef179110f014113dacee63657f9e0bc6`。plans 四版：1.0.2 / 1.0.3 / 1.0.3-detail / 1.0.4（0.8.0、1.0.1 没有 plans） |

内容（仅供记录）：r2-v31 = 线上 r2-v30（296 个动作含空中托马斯、语音、共用词）**逐字节不变** + 末尾追加 4 个 = **300 个动作**。新动作训练说明完整（进 semantic catalog / AI catalog，Flare 计划能播），
**配语音**（同 r2-v27 热身新动作：voice ready 14 段 + voiceGuide）；semantic catalog = r2-v30 原样 + 4 个 drill。
flare-plans-r5 = r4 只改练前热身：每项加 `section`（18 项 `stretch` 在前、7 项 `activation` 在后），追加 4 个新项（每侧 8 次 / 宽分腿平板左右交替 8 次，各带 `voiceCue` 开练要领 + `voiceKey`）；冷身 3 个计划逐字节不变；
口播清单换成 `flare-plan-voice-r4`（r3 原样 + 4 条）；`min_catalog_pack` r2-v31。
新对象键只追加，**共 78 个**：每个动作成片 3 个（`pack/r2-v1/media/<id>/r2-v31/`）+ 语音 14 段（`pack/r2-v1/voice/<id>/r2-v31/<lang>/<clip>.m4a`）= 4×17 = 68 个；
计划口播 4 段 + 清单 1 个（`pack/r2-v1/plan-voice/flare-plan-voice-r4/`）；plans 1 个（`pack/r2-v1/plans/flare-plans-r5/flare-plans.json`）；目录 `pack/r2-v31/` 4 个（`catalog.json`、`catalog/catalog.json`、`report.json`、`media-receipts.json`）。

## 路径
```powershell
$H = "E:\AII-3D\3D-Pose-Hub-worktrees\human-polish-v3-20261110"
$R = "<派卡消息里的正式渲染目录；默认 F:\PoseHub-v3\runs\2026-11-27_flare-warmup-r4-final_c630af2>"
$P = "F:\PoseHub-v3\app-pack\r2-v31"
$W = "F:\PoseHub-v3\work\warmup-r2-v31-upload"
$VA = "F:\PoseHub-v3\runs\2026-11-28_flare-warmup-r4-voice"
$PV = "F:\PoseHub-v3\work\flare-plan-voice-r4"
```
（本卡 PowerShell 变量名两两不同且不只差大小写：`$H $R $P $W $VA $PV $C $S $T $VM $ver $o $x`。）

## 红线
- **不写任何渠道指针**：`pack/channels/dev.json`、`beta.json`、`stable.json` 一个都不写、不改、不删。`pointer-preview.json` 只给 E 步本地预检用，**不上传**，也不在 `plan.json` 里。
- **不删除、不移动、不改名 `F:\PoseHub-v3\runs\` 下任何已有东西**（含 `$R` 本身、所有旧渲染、样片、`_quarantine`）；`F:\PoseHub-v3\app-pack\r2-v30` 及更早目录不动；R2 上已有对象（旧成片 / 语音、`pack/r2-v14`…`pack/r2-v30`、plans r1–r4、plan-voice r1–r3）一律不动。`$VA`、`$PV` 不应已存在（中断续跑例外），已存在就停下回报、不删。
- **整机同时只跑这一个任务**；`$R\_run\LOCK` 还在（渲染没跑完）就**不开始**；有人派别的渲染 / 上传，回复「热身 r2-v31 占用中」。
- 不合并 PR、不推任何分支、不打 tag、不发 Release、不提审、不上架、不 force、不改任何仓库代码，不碰 SDK / Flare / Hip 仓库（E 步只建临时 SDK worktree，只读，只放两个测试文件）。
- **F 步一旦开始上传（`$W\upload.log` 里有任何一条 PUT），就不准再重跑导出、C（语音）或 D（build）**：重跑会生成不同字节。若 F 开始后发现需要重跑：停下回报，**不覆盖任何已传对象**，等指示。

## A. 准备（渲染已结束 + Git 基线对齐 + 自测 + 线上只读快照）
```powershell
Test-Path "$R\_run\LOCK"                         # 必须 False（渲染还在跑就停下，等它结束再来）
Get-Content "$R\_run\render.json"                # 回报原文：renderCommit 必须 c630af2f1d56392ffcd1dd0e2914dd3873e4fcd9，final 必须 true
cd $H
git status --porcelain --untracked-files=no      # 必须没有输出，否则停下回报
git fetch origin
git checkout --detach origin/codex/flare-warmup-r2-v31-publish
git log --oneline -1                             # 回报这一行
git rev-parse HEAD                               # 必须 = 派卡消息里的 40 位，否则停下
git rev-parse origin/codex/flare-warmup-r2-v31-publish     # 必须同上（本地 = 远端）
git merge-base --is-ancestor 16b148a3e7955d8d0c816b4ada15ad927fc2147c HEAD; echo $LASTEXITCODE      # 必须 0（r2-v30 发布分支）
git merge-base --is-ancestor 5d000ba004ecaf2f1b9506f8eec439c0544a8d9e HEAD; echo $LASTEXITCODE      # 必须 0（热身 r4 分支）
git diff --quiet c630af2f1d56392ffcd1dd0e2914dd3873e4fcd9 HEAD -- catalog/production/flare-warmup-r4/recipes drill-anim/specs tools/flare-warmup-r4/actions.json; echo $LASTEXITCODE   # 必须 0（配方 / spec = 渲染内容）
$C = git rev-parse HEAD
New-Item -ItemType Directory -Force $W | Out-Null
python tools/flare-warmup-r2-v31/publish/test_publish.py                    # 最后一行 {"passed": 102, "total": 102, "failed": []}；退出码 0（只用本机临时目录，不联网）
python tools/flare-warmup-r2-v31/publish/voice_warmup31.py --check-only     # 最后一行 {"checkProblems": [], "actions": 4, "clips": 56}
python tools/flare-warmup-r2-v31/publish/voice_plan_r4.py --check-only      # 最后一行 "checkProblems": []、"newLines": 4、"baseLines": 181、"count": 185
python tools/flare-warmup-r2-v31/publish/verify_r2_v31.py snapshot "$W\channels-before.json"
```
- 渲染目录核对：`$R\masters\<id>\layer-manifest.json`、`$R\packages\<id>\package.json`、`$R\packages\<id>\v5-toon\` 四个动作都要有（缺就停下回报）。
- snapshot 最后一行必须 `"ok": true`、`packs` 三个都 `r2-v30`、`plans` 三个都 `flare-plans-r4`、`r2v31Status` 404、`r2v32Status` 404、`plansR5Status` 404、`r2v30Catalog` = 200 / 6202228 / `40eab90900e7`。
  它把三个指针原文存进 `$W\channels-before.json`（G 步核对用，存了就不要动它）。不是 `"ok": true`：停下回报。
- `$P` 不应已存在（中断后续跑例外）；已存在就停下回报，不要删、不要改名。F 盘剩余不少于 5 GB。
- python 不叫 `python` 时先 `$env:PYTHON='<python.exe 路径>'`，下面的 `python` 都换成该路径；ffmpeg、ffprobe 在 PATH（与 r2-v30 同一环境）。

回报：render.json 原文、`git log --oneline -1` 原文、两个 merge-base 与 diff 退出码、test_publish 与两个 check-only 的最后一行、snapshot 最后一行、F 盘剩余 GB。

## B. 导出（不渲染）
用与 r2-v18…r2-v30 **同一个生产导出器、同一套参数**（x264 crf27 slow，720×1440 yuv420p，rgb 在上、alpha 在下；cover 640 webp、thumbnail 192 webp、质量 80），只换输入、版本号和名单：
- 名单（4 个）：`t-wall-leg-arc-swing`、`t-high-plank-back-kick`、`glute-max-A-straight-line`、`t-prone-straight-leg-raise`；输入：`$R\packages\<id>\v5-toon\`；
- 输出（共 12 个文件）：`$P\media\<id>\r2-v31\<id>.rgb-alpha.mp4`、`<id>.cover.alpha.webp`、`<id>.thumbnail.alpha.webp`；
- 已存在且非空的输出跳过；x264 报 malloc / 内存错误：线程 1 重试一次，仍失败停下；缺 `$R\packages\<id>\package.json` 或 `v5-toon` 成片：停下回报。

回报：导出文件数（应 12）、失败数、四个成片时长（各约 8 s）。

## C. 语音 + 计划口播（共 60 段，可续跑；只合成新句，旧语音 / 共用词 / r3 口播都不动）
python / ffmpeg / edge_tts 用与 r2-v27 语音（PUBLISH-WARMUP-R2 E 步）和 plan-voice r3 **相同的环境**（Edge TTS 免费接口，不花钱）。
```powershell
python tools/flare-warmup-r2-v31/publish/voice_warmup31.py --render-root $R --out $VA
python tools/flare-warmup-r2-v31/publish/voice_plan_r4.py --work $PV
```
1. `voice_warmup31.py`：4 个新动作目录语音，每个动作名称、开组要领、三句相位（中英）= 40 段 + voiceGuide 自写句 8 句（中英）= 16 段，**共 56 段**；
   共用词（`p.last_rep`、`p.rest`、`sec.10`、`sec.15`、`p.nice`、`n.1`…）不合成。最后一行 `report` 应为「练前热身 r4 新动作语音 4/4 个动作完成，失败 0 个，审核不过 0 条」。
   退出码 `0` 继续；`3`（个别失败或审核不过）原命令重跑一次（已完成的动作跳过），仍是 3 停下回报最后一行 JSON；`1` 停下回报。
2. `voice_plan_r4.py`：4 个新项的开练要领各 1 段（调用 `tools/flare-plan-voice-r1/voice_plan.py`，与 r1–r3 计划口播同一流程），并写 `$PV\manifest.json`（flare-plan-voice-r4，185 条 = r3 原样 181 + 4）。
   退出码 `0`，最后一行 `"ok": true`、`count` 185、`clips` 4 条（每条 `charsPerSecond` 在 2.5–8.5）。`3`：原命令重跑一次，仍 3 停下回报最后一行；`1` 停下回报。
   （续跑时 `$PV\manifest.json` 已存在会只核对不重写，最后一行带 `"resumed": true`。`$PV\synth\` 是中间目录，**不要**拿里面的文件单独上传。）

回报：两条命令的最后一行 JSON 原文；`$PV\manifest.json` 的 SHA-256 与字节数。

## D. 生成 r2-v31 目录与 flare-plans-r5 + 本地核对 + 线上空号核对
```powershell
python tools/flare-warmup-r2-v31/publish/build_r2_v31.py --out $P --source-commit $C --render-root $R --media-root $P --voice-root $VA --plan-voice $PV
python tools/flare-warmup-r2-v31/publish/verify_r2_v31.py local  "$P\catalog.json" --media-root $P --voice-root $VA --plan-voice $PV
python tools/flare-warmup-r2-v31/publish/verify_r2_v31.py absent "$P\catalog.json" --plan "$P\plan.json"
(Get-FileHash -Algorithm SHA256 "$P\catalog.json").Hash.ToLower(); (Get-Item "$P\catalog.json").Length
(Get-FileHash -Algorithm SHA256 "$P\plans\flare-plans-r5\flare-plans.json").Hash.ToLower(); (Get-Item "$P\plans\flare-plans-r5\flare-plans.json").Length
(Get-FileHash -Algorithm SHA256 "$PV\manifest.json").Hash.ToLower(); (Get-Item "$PV\manifest.json").Length
Test-Path "$P\channels"                          # 必须 False
```
- build 退出码 0，最后一行 `"ok": true`、`problemCount` 0、`uploadFiles` 78、`mediaFiles` 12、`voiceFiles` 56、`planVoiceFiles` 5、`plansFiles` 1、`new` 4、`untouched` 296、`plans.version` flare-plans-r5、`plans.warmupItems` 25、
  `planVoiceManifest` = C 步 `$PV\manifest.json` 的 SHA / 字节数。
  它核：母帧 complete、v5-toon、profile v5、1080 / 30 fps、crotchfix-v5-r2、母帧配方 = 本分支配方（= c630af2）、不是样片、有 `v5-toon` 目录；旧 296 个与旧 drill 逐字节不变；
  新动作语音清单 technical-passed、每段文字 = 文字稿、录音 SHA = 清单；计划口播 r3 的 181 条逐条原样、4 条新句 = voiceCue、审核通过、新口播不会被其他项选中；
  plans 冷身逐字节不变、18 stretch + 7 activation、计划里每个动作都训练说明完整。不是 0：停下，回报 build 输出原文（前 50 行）和 `$P\report.json` 里 `problems`。
- 前两个 Get-FileHash 必须 = build 最后一行 `catalog.sha256` / `plans.sha256`，字节数 = `catalog.bytes` / `plans.bytes`（目录约 6.3 MB；plans 约 40.5 KB，SHA 随口播清单而定）；第三个 = `planVoiceManifest`。
- verify local 退出码 0（`checked` 74 = 12 成片 + 56 语音 + 4 计划口播 + 口播清单 + 1 plans）；verify absent 退出码 0（`checked` 78 = 78 个对象键线上都还不存在）。不是 0：停下回报最后一行 JSON，不上传。
- **F 步开始后不准再跑 build**。

回报：build 最后一行 JSON；两个 verify 的最后一行 JSON；两组 Get-FileHash 值与字节数。

## E. 本地 SDK 预检（上传前；目录六版 + plans 四版）
在 ugk-3d-pose-sdk 仓库建六个临时 worktree（先 `git fetch origin --tags`；`git fetch origin e43d38323f35d9b3b70d741a922a711e9ecba78e`）：
```powershell
$S = "<ugk-3d-pose-sdk 仓库目录>"
$VM = "$PV\manifest.json"
cd $S
git fetch origin --tags; git fetch origin e43d38323f35d9b3b70d741a922a711e9ecba78e
$T = [ordered]@{ '0.8.0'="$S-w31-080"; '1.0.1'="$S-w31-101"; '1.0.2'="$S-w31-102"; '1.0.3'="$S-w31-103"; '1.0.3-detail'="$S-w31-103d"; '1.0.4'="$S-w31-104" }
git worktree add --detach $T['0.8.0']        036b5fcdc8bbe3e7ed13e629accf2287c3004ad8
git worktree add --detach $T['1.0.1']        85b57fda632f1f25eb94514d44e00e214cf9f7f5
git worktree add --detach $T['1.0.2']        e23f3ba0eee763fa5fd00ac4b27ca177480a7d1b
git worktree add --detach $T['1.0.3']        5570c93b1fd1573f59a18611ae2ffee3b482e860
git worktree add --detach $T['1.0.3-detail'] e43d38323f35d9b3b70d741a922a711e9ecba78e
git worktree add --detach $T['1.0.4']        bc1055e8ef179110f014113dacee63657f9e0bc6
$env:W31_MODE='local'; $env:W31_PACK_DIR=$P; $env:W31_BASE_DIR="$H\tools\flare-warmup-r2-v31\publish\base-r2-v30"; $env:W31_VOICE_MANIFEST=$VM
foreach ($ver in $T.Keys) {
  Copy-Item "$H\tools\flare-warmup-r2-v31\publish\warmup31_preflight_test.dart" "$($T[$ver])\packages\ugk_trainer_runtime\test\"
  if ($ver -notin @('0.8.0','1.0.1')) { Copy-Item "$H\tools\flare-warmup-r2-v31\publish\plans31_preflight_test.dart" "$($T[$ver])\packages\ugk_trainer_runtime\test\" }
  Push-Location "$($T[$ver])\packages\ugk_trainer_runtime"; flutter pub get
  $o = flutter test test/warmup31_preflight_test.dart 2>&1 | Out-String; $x = $LASTEXITCODE
  ($o + "`nFLUTTER_EXIT $x`n") | Set-Content -Encoding UTF8 "$W\local-$ver.log"
  if ($ver -notin @('0.8.0','1.0.1')) {
    $o = flutter test test/plans31_preflight_test.dart 2>&1 | Out-String; $x = $LASTEXITCODE
    ($o + "`nFLUTTER_EXIT $x`n") | Set-Content -Encoding UTF8 "$W\local-plans-$ver.log"
  }
  Pop-Location
}
cd $H
```
（只读本地文件，不联网、不读不写线上指针。）十个日志都必须有 `All tests passed`、`FLUTTER_EXIT 0`。
- 六个 `WARMUP31_PREFLIGHT` 行：`sdk` 依次 0.8.0 / 1.0.1 / 1.0.2 / 1.0.3 / 1.0.3 / 1.0.3（临时锁与 1.0.4 也报 1.0.3）、`mode` local、`outcome` updated、`localPack` r2-v30、`pack` r2-v31、
  `catalogSha256` = D 步值、`actions` 300、`newPresent` true、`untouchedFieldDiff` 0、`newMediaFiles` 12、`badMediaFiles` 0、`semanticComplete` 299、`pending` ["breaking-airflare"]、
  `voiceGuideActions` 299、`noVoiceGuide` ["breaking-airflare"]、`guideSentences` = `baseGuideSentences` + 8、`newGuideSentences` 8、`newVoiceFiles` 56、`newVoiceReady` true、
  `missingClips` 0、`textMismatch` 0、`aiCatalogProblems` 0、`aiHasNew` true、`problems` []。
  （1.0.2 起 `events` 里多一条 `plans.updated`，属正常；`unrouted` 应为 []。）
- 四个 `PLANS31_PREFLIGHT` 行（1.0.2 / 1.0.3 / 1.0.3-detail / 1.0.4）：`outcome` updated、`events` 含 `plans.updated`、`plansVersion` flare-plans-r5、`plansSha256` = D 步 plans 值、`minCatalogPack` r2-v31、
  `warmupItems` 25、`sections` {"stretch":18,"activation":7}、`unknownDrills` []、`voiceFiles` 185、`newVoiceClips` 4 条、`newVoiceMissing` []、`r2v30Snapshot` null、`problems` []。
任一不通过：停下，原样回报那一整行和报错，**不上传**（临时 worktree 先留着，等指示）。

清理（预检全部通过后马上做）：每个 worktree 先看改动，只允许 ` M …analysis_options.yaml`、`?? packages/ugk_trainer_runtime/test/warmup31_preflight_test.dart`、
`?? packages/ugk_trainer_runtime/test/plans31_preflight_test.dart`（后者只在 1.0.2 起的四个）；`pubspec.lock` 出现 M 或多一处都停下回报、不删：
```powershell
foreach ($ver in $T.Keys) { "== $ver"; git -C $T[$ver] status --porcelain }
cd $S; foreach ($ver in $T.Keys) { git worktree remove --force $T[$ver] }; git worktree prune; git worktree list; cd $H
```
回报：六行 `WARMUP31_PREFLIGHT` + 四行 `PLANS31_PREFLIGHT`（每个日志摘一行，原样）；六个 worktree 的 `status --porcelain` 原文；`git worktree list` 原文。

## F. 上传（限速、可续跑、只追加，共 78 个对象）
**先查上传脚本**：
```powershell
python -m py_compile <你的上传脚本路径>; echo $LASTEXITCODE                 # 必须 0
python -m pyflakes <你的上传脚本路径>                                       # 装了就跑：不能有 "undefined name"；没装就跳过并回报「无 pyflakes」
Select-String -Path <你的上传脚本路径> -Pattern '^\s*(import|from)\s'       # 回报原文（用到 re. 就必须有 import re）
```
然后用与 r2-v18…r2-v30 相同的上传方式，按 `$P\plan.json` 的顺序逐条处理，一次一个对象，不并发
（每个动作 3 个成片 + 14 段语音 → 4 段计划口播 → 计划口播 manifest.json → plans → 最后 4 个 `pack/r2-v31/` 目录文件，共 78）：
- 先 HEAD/GET 该 objectKey：不存在（404）→ 上传（Content-Type 用条目里的 `contentType`：语音 / 计划口播 `audio/mp4`，plans / 清单 / 目录 `application/json`），再回读核验字节数和 SHA-256 与清单一致；
- 已存在且字节数和 SHA-256 一致 → 记为通过，跳过；**已存在但不一致 → 停下，原样回报该 objectKey，不覆盖**；
- objectKey 不以 `pack/r2-v1/media/<id>/r2-v31/`、`pack/r2-v1/voice/<id>/r2-v31/`（`<id>` 只能是本卡 4 个动作）、`pack/r2-v1/plan-voice/flare-plan-voice-r4/`、
  `pack/r2-v1/plans/flare-plans-r5/` 或 `pack/r2-v31/` 开头（尤其 `pack/channels/`）→ 停下回报；
- HTTP 429 / 5xx、IncompleteRead、连接被重置、超时、读到的字节数与 Content-Length 不符：等 2、4、8、16、32、60 秒重试，最多 6 次，**只重读、不重传、不覆盖**；都失败停下回报；
- 每个对象之间间隔 0.2 秒；日志写 `$W\upload.log`；User-Agent 用 `curl/8.5.0` 或与以前相同的（Python 默认值会被 Cloudflare 403）。
- 中断后续跑：**只重跑本步**；已存在且一致的跳过。若续跑时发现 `$P\plan.json` 的 SHA 与已传对象不一致（说明导出 / C / D 被重跑过）：停下回报，不覆盖。

回报：上传脚本检查三条的输出；新上传数 / 已存在跳过数 / 总 78。

## G. 线上核对（只读）
```powershell
python tools/flare-warmup-r2-v31/publish/verify_r2_v31.py online   "$P\catalog.json" --plan "$P\plan.json"
python tools/flare-warmup-r2-v31/publish/verify_r2_v31.py channels "$P\catalog.json" --before "$W\channels-before.json"
curl.exe -s -o NUL -w "%{http_code} %{size_download}`n" https://media.uuugk.win/pack/r2-v31/catalog.json                          # 200 与 D 步字节数
curl.exe -s -o NUL -w "%{http_code} %{size_download}`n" https://media.uuugk.win/pack/r2-v1/plans/flare-plans-r5/flare-plans.json   # 200 与 D 步 plans 字节数
curl.exe -s -o NUL -w "%{http_code} %{size_download}`n" https://media.uuugk.win/pack/r2-v1/plan-voice/flare-plan-voice-r4/manifest.json   # 200 与 C 步 manifest 字节数
```
1. online 退出码必须 0（`checked` 96 = 新上传 78 + 抽查 6 个未改动作 18 个旧成片，`failed` 0）。
2. channels 退出码必须 0：三个指针与 A 步原文逐字相同（`packs` 都是 r2-v30）。不同：停下，原样回报，**不要改指针**。
3. Pose-Hub 工作树保持在本卡提交不动；`$R`、`$P`、`$W` 全部保留。

回报：五条命令的最后一行原文。

## H. 最终回报（话题内 @hark-sk）
「热身 r2-v31 + flare-plans-r5 + flare-plan-voice-r4 已上传，指针未动」+ `$P\report.json` 里 `catalog.sha256` / `catalog.bytes` 与 `plans.sha256` / `plans.bytes`（**下一张指针卡要用这四个值**）
+ `planVoice.manifest` 的 sha256 / bytes + 动作数 300（新增 4 个，语音 56 段，计划口播 4 段）+ 上传对象数（新传 / 跳过 / 总 78）+ online 最后一行 + channels 最后一行 + 临时 worktree 已删 + 总耗时。

## 续跑规则（速查）
| 中断在 | 怎么续 |
|---|---|
| A | 从 `cd $H` 起重跑（`$W` 已存在不算错；`channels-before.json` 已存在时 snapshot 会拒绝覆盖 —— **不要删它**，直接进 B） |
| B | 导出器原命令重跑，已存在且非空的跳过 |
| C | 两条命令原样重跑：`voice_warmup31.py` 两份清单都在的动作跳过；`voice_plan_r4.py` 已有 `$PV\manifest.json` 只核对不重写（**F 开始后禁止重跑 C**） |
| D | build 可重跑（覆盖 `$P` 里的目录文件，目录 SHA 会变，E 步要重跑）；verify 只读（**F 开始后禁止重跑 build**） |
| E | 只读，可重跑；清理前必须先核 `status --porcelain` |
| F | 只重跑本步：已存在且一致的跳过，不覆盖；不一致停下 |
| G | 只读，可重跑 |

## 附：脚本与文件（本分支 `tools/flare-warmup-r2-v31/publish/`）
| 文件 | 作用 |
|---|---|
| `voice_warmup31.py` | C 步 4 个新动作目录语音（照抄 r2-v27 的 voice_warmup.py；`--check-only` 只核文字） |
| `voice_plan_r4.py`、`../../flare-plan-voice-r1/voice_plan.py` | C 步计划口播 flare-plan-voice-r4（调用 r1 原样的 voice_plan.py 合成 4 条，合并 r3 原样 181 条） |
| `build_r2_v31.py` | D 步生成 r2-v31 目录（含新动作语音）、semantic catalog、flare-plans-r5（voiceCue + voice_manifest r4）、plan.json（78 个）、pointer-preview.json（不上传）；逐字段核对；不生成任何 channels |
| `verify_r2_v31.py` | snapshot / --dry-run / local / absent / online / channels 核对（只读） |
| `warmup31_preflight_test.dart` | E 步目录预检（六版）、指针卡线上预检 |
| `plans31_preflight_test.dart` | E 步 plans 预检（1.0.2 起四版）、指针卡线上预检 |
| `catalog31_check.dart` | 纯 Dart 目录 + 计划核对（不需要 Flutter 引擎；hark-sk 沙箱用它对六版 SDK 核过） |
| `pack-fields.json`、`plans-r5-fields.json` | 新动作目录字段（AI 草稿）；plans r5 的分段与新项剂量（开哥定）、新项 voiceCue（文字稿主要领原句，AI 草稿）/ voiceKey |
| `base-r2-v30/`、`base-plans-r4/`、`live-before/` | 线上 r2-v30 目录两份；线上 plans r4 与口播清单 r3；三个渠道切换前指针原字节（SHA 写死在脚本里） |
| `make_fixture.py`、`test_publish.py` | 沙箱端到端自测（夹具成片是纯色占位、录音是正弦波；102 项） |
| `pointer_r2v31.py`、`POINTER-R2-V31-DEV.md` | 下一张卡：只切 dev（beta / stable 以后另派） |
