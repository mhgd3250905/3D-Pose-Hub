# 任务卡：Air Flare（breaking-airflare）—— V5 成片渲染 + 导出 + 新 pack r2-v30 + 上传（**本卡不切任何指针**；Windows 本机渲染机器人 Codex-3D-渲染 照抄）

依据：hark-mhgd 2026-11-27 23:40 转述开哥同意 Air Flare 发布（含切三渠道）；**开哥本人 2026-11-27 23:42 主聊天授权**（r2-v30 上传与 dev→beta→stable 切换）。
本卡只做到「r2-v30 对象全部上传并线上核对」，**三个渠道指针一个都不写**；切指针是下一张卡 `POINTER-R2-V30.md`（同目录），由 hark-sk 看过本卡回报和成片总览后再派。
做法、红线照抄 r2-v29（`codex/fingers-out-r2-v29-publish` 61cf8ba6 的 `tools/fingers-out-r1/publish/PUBLISH-R2-V29.md`），只换版本、名单、路径和数字；
渲染照 PR #45 的 `tools/v5/breaking/render-move.mjs`（本分支逐字带入），改成 `tools/airflare-r2-v30/render-airflare.mjs`（见文件头 4 处改动）。

只照抄下面的命令，不判断画面好坏，不改任何代码、配方、配置、文字。遇到本卡没写的情况：停下，把最后一行输出原文贴到话题里。
每做完一步（A–H）在派任务的那条飞书话题里回复并 @hark-sk，正文 = 「Air Flare r2-v30 第 X 步」+ 该步要求回报的内容（原样，不加评价）。
**任何一步报错、退出码不对、或结果与本卡写的不一样，就停下，把完整报错原样回报，不要自己修、不要重试别的命令。**

## 固定值（仅供核对）
| 项 | 值 |
|---|---|
| 发布分支 | `codex/airflare-r2-v30-publish`（从 `codex/fingers-out-r2-v29-pointer-stable` @ `bc7d83c2` 开出；加 `tools/airflare-r2-v30/`，并从 PR #45 `091e9057` 逐字带入 `tools/v5/breaking/{move.html,move.js,render-move.mjs,release/breaking-airflare.json,release/README.md}`；不改任何已有文件） |
| 动作 | `tools/v5/breaking/release/breaking-airflare.json` = PR #45 定稿 r7：635,671 B，SHA-256 `648c6b10c7c1266a07868195eb0a83574c7fe9fac21b6afed7a825ea767bf505`（md5 `5f92dca9…`），621 帧 @120 fps，三圈。**动作不改** |
| 渲染 | `render-airflare.mjs`：同托马斯 / 2000 的 V5 渲染页（coach-v3r3-wristfix + toon-r6 + 刺猬头 + fx.js，**无 crotchfix**），0.5x：视频帧 k = 轨道帧 2k，k = 0…310（第 310 帧是终点帧，成片 310 帧 = 10.33 s @30 fps）；取景窗口自动探测 |
| 线上基线 | `pack/r2-v29/catalog.json` 6,193,373 B，SHA `a35c13e2b22ad7251c75b4c0f8491615c8d396dbdc5ecaec30388db7af86cd9b`；`catalog/catalog.json` 383,237 B `4b363a72…`（= 本分支 `base-r2-v29/`） |
| 指针（2026-11-27 23:4x hark-sk 读） | dev / beta / stable 都 → r2-v29（原字节 = `live-before/<渠道>-pointer.json`，SHA dev `56ba45dd…`、beta `9f29536b…`、stable `a72350af…`）；`pack/r2-v30`、`pack/r2-v31` 的 catalog.json 都是 404。**本卡结束时必须还是这样** |
| SDK 预检（六版） | 0.8.0 `036b5fcdc8bbe3e7ed13e629accf2287c3004ad8`；1.0.1 `85b57fda632f1f25eb94514d44e00e214cf9f7f5`；1.0.2 `e23f3ba0eee763fa5fd00ac4b27ca177480a7d1b`；1.0.3 `5570c93b1fd1573f59a18611ae2ffee3b482e860`；1.0.3-detail `e43d38323f35d9b3b70d741a922a711e9ecba78e`；1.0.4 `bc1055e8ef179110f014113dacee63657f9e0bc6`（= SDK main = tag `ugk_trainer-v1.0.4`，Flare vc2111 所用） |

内容（仅供记录）：r2-v30 = 线上 r2-v29（295 个动作、语音、semantic catalog）**逐字节不变** + 末尾追加 1 个 `breaking-airflare`（空中托马斯 Air Flare）= **296 个动作**。
新动作登记为「训练说明待补」（`trainingDefinitionComplete=false`、`availableForTraining=false`、`availableForApp=true`，无语音）：六版 SDK 都能解析，但不进动作库 / AI 教练 / 训练播放器；
轨道 + 教学标记在新键 `motionTrack`（App 读 `catalog.tryGet('breaking-airflare').raw['motionTrack']`）。
新对象键只追加，**共 8 个**：成片 `pack/r2-v1/media/breaking-airflare/r2-v30/` 3 个（`.rgb-alpha.mp4`、`.cover.alpha.webp`、`.thumbnail.alpha.webp`）+ 轨道 1 个（同目录 `breaking-airflare.track.json`，= 定稿 JSON 原字节）+ 目录 `pack/r2-v30/` 4 个（`catalog.json`、`catalog/catalog.json`、`report.json`、`media-receipts.json`）。

## 路径
```powershell
$H = "E:\AII-3D\3D-Pose-Hub-worktrees\human-polish-v3-20261110"
$R = "F:\PoseHub-v3\runs\2026-11-27_airflare-r2-v30"            # 本卡新建的渲染输出目录
$P = "F:\PoseHub-v3\app-pack\r2-v30"
$W = "F:\PoseHub-v3\work\airflare-r2-v30-upload"
```

## 红线
- **不写任何渠道指针**：`pack/channels/dev.json`、`beta.json`、`stable.json` 一个都不写、不改、不删。`pointer-preview.json` 只给 E 步本地预检用，**不上传**，也不在 `plan.json` 里。
- **不删除、不移动、不改名 `F:\PoseHub-v3\runs\` 下任何已有东西**（含所有旧渲染、样片、`_quarantine`）；`F:\PoseHub-v3\app-pack\r2-v29` 及更早目录不动；R2 上 `pack/r2-v1/` 下旧成片 / 语音、`pack/r2-v14`…`pack/r2-v29` 目录、plans 一律不动。
  渲染脚本遇到半成品只会把它挪进 `$R\_quarantine\`（只挪本卡自己的 `$R` 里的东西，从不删除）。
- **整机同时只跑这一个渲染 / 上传任务**；开工前确认没有别的渲染在跑（有就停下回报，不要并行）；有人派别的渲染 / 上传，回复「Air Flare r2-v30 占用中」。
- 不合并 PR、不推 main、不推任何分支（唯一允许：B 步 `render-airflare.mjs` 自己把总览图推到孤立分支 `qa/airflare-r2-v30`）、不打 tag、不发 Release、不提审、不上架、不 force、不改任何仓库代码，不碰 SDK / Flare / Hip 仓库（E 步只建临时 SDK worktree，只读，只放一个测试文件）。
- **F 步一旦开始上传（`$W\upload.log` 里有任何一条 PUT），就不准再重跑 B（渲染 / 导出）或 D（build）**：重跑会生成不同字节，与已传对象不一致。若 F 开始后发现需要重跑：停下回报，**不覆盖任何已传对象**，等指示。

## A. 准备（Git 基线对齐 + 自测 + 线上只读快照）
```powershell
cd $H
git status --porcelain --untracked-files=no      # 必须没有输出，否则停下回报
git fetch origin
git checkout --detach origin/codex/airflare-r2-v30-publish
git log --oneline -1                             # 回报这一行
git rev-parse HEAD                               # 必须 = 派卡消息里的 40 位，否则停下
git rev-parse origin/codex/airflare-r2-v30-publish     # 必须同上（本地 = 远端）
git merge-base --is-ancestor bc7d83c2 HEAD; echo $LASTEXITCODE                                       # 必须 0（r2-v29 发布 / 指针卡）
git diff --quiet 091e9057a3dcfd987badba6949941128aa736fea HEAD -- tools/v5/breaking/release/breaking-airflare.json tools/v5/breaking/move.js tools/v5/breaking/move.html; echo $LASTEXITCODE   # 必须 0（动作与渲染页 = PR #45 原样）
$C = git rev-parse HEAD
New-Item -ItemType Directory -Force $W | Out-Null
python tools/airflare-r2-v30/publish/test_publish.py                      # 最后一行 {"passed": 62, "total": 62, "failed": []}；退出码 0（只用本机临时目录，不联网）
python tools/airflare-r2-v30/publish/verify_r2_v30.py snapshot "$W\channels-before.json"
```
- snapshot 最后一行必须 `"ok": true`、`packs` = `{"dev":"r2-v29","beta":"r2-v29","stable":"r2-v29"}`、`r2v30Status` 404、`r2v31Status` 404、`r2v29Catalog` = 200 / 6193373 / `a35c13e2b22a`。
  它把三个指针原文存进 `$W\channels-before.json`（G 步核对用，存了就不要动它）。不是 `"ok": true`：停下回报（有人动过指针，或 r2-v30 已被占用）。
- `$R`、`$P` 都不应已存在（中断后续跑例外）；已存在就停下回报，不要删、不要改名。F 盘剩余不少于 10 GB。
- python 不叫 `python` 时先 `$env:PYTHON='<python.exe 路径>'`，下面的 `python` 都换成该路径；ffmpeg、ffprobe、node 在 PATH（与 r2-v29 同一环境）。

回报：`git log --oneline -1` 原文、两个 merge-base / diff 退出码、test_publish 最后一行、snapshot 最后一行、F 盘剩余 GB。

## B. 渲染（先探测取景，再正式渲染；可续跑）
```powershell
node tools/airflare-r2-v30/render-airflare.mjs --out $R --probe-only        # 只探测窗口，不出片；约几分钟
node tools/airflare-r2-v30/render-airflare.mjs --out $R                     # 正式：探测（结果存 $R\_airflare-work\window.json）→ 311 帧 × 3 遍 → 合成投影 → 打包
```
- `--probe-only` 退出码 0，最后一行 `window` = `{x, y, w, source:"probe", bbox, …}`；退出码 1 且 report 是「碰到 2 倍视野边缘」：停下回报（动作跑出画面，需要 hark-sk 定窗口）。
- 正式退出码：`0` 继续；`4`（总览推送失败，成片没问题）回报 `error` 后继续；`3` 原命令重跑一次（已完成的母帧会跳过），仍是 3 停下；`1` 停下。
- 中途断电 / 卡死：重新打开 PowerShell，从 A 的 `cd $H` 起（跳过 `git checkout` 和 snapshot；`git rev-parse HEAD` 仍应是同一提交），再跑正式那条命令。
- 渲染页报错（`page errors`）或 Vite / 静态服务 404：停下回报原文，不要改代码。

回报：正式渲染最后一行 JSON 里 `report`、`window`、`qaCommit` 原文（总览图 `https://github.com/mhgd3250905/3D-Pose-Hub/blob/qa/airflare-r2-v30/breaking-airflare.jpg`）。

然后导出：用与 r2-v18…r2-v29 **同一个生产导出器、同一套参数**（x264 crf27 slow，720×1440 yuv420p，rgb 在上、alpha 在下；cover 640 webp、thumbnail 192 webp、质量 80），
只换输入、版本号和名单：
- 名单：只有 `breaking-airflare`；输入：`$R\packages\breaking-airflare\v5-toon\`；
- 输出（共 3 个文件）：`$P\media\breaking-airflare\r2-v30\breaking-airflare.rgb-alpha.mp4`、`breaking-airflare.cover.alpha.webp`、`breaking-airflare.thumbnail.alpha.webp`；
- 已存在且非空的输出跳过；x264 报 malloc / 内存错误：线程 1 重试一次，仍失败停下；缺 `$R\packages\breaking-airflare\package.json` 或 `v5-toon` 成片：停下回报。

回报：导出文件数（应 3）、失败数、成片时长（应约 10.33 s）。

## C. 语音
**本卡没有语音步骤**（新动作训练说明待补，不配语音；共用词 / 旧语音不动）。直接进 D。

## D. 生成 r2-v30 目录 + 本地核对 + 线上空号核对
```powershell
python tools/airflare-r2-v30/publish/build_r2_v30.py --out $P --source-commit $C --render-root $R --media-root $P
python tools/airflare-r2-v30/publish/verify_r2_v30.py local  "$P\catalog.json" --media-root $P
python tools/airflare-r2-v30/publish/verify_r2_v30.py absent "$P\catalog.json" --plan "$P\plan.json"
(Get-FileHash -Algorithm SHA256 "$P\catalog.json").Hash.ToLower(); (Get-Item "$P\catalog.json").Length
Test-Path "$P\channels"                          # 必须 False
```
- build 退出码 0，最后一行 `"ok": true`、`problemCount` 0、`uploadFiles` 8、`mediaFiles` 3、`trackFiles` 1、`new` 1、`untouched` 295、`semantic.sha256` = `4b363a72…`（semantic catalog 原样）。
  它核：母帧 complete、v5-toon、profile v5、1080 / 30 fps、`loopFrames` 310、母帧 recipe = 定稿轨道 SHA；轨道 = PR #45 原字节、V5 骨架 20 关节、教学标记帧号合法（循环角度落在第 2 圈）；
  旧 295 个逐字节不变。并把轨道原字节写到 `$P\media\breaking-airflare\r2-v30\breaking-airflare.track.json`。不是 0：停下，回报 build 输出原文（前 50 行）和 `$P\report.json` 里 `problems`。
- `Get-FileHash` 的值必须 = build 最后一行 `catalog.sha256`，字节数 = `catalog.bytes`（约 6.20 MB，沙箱夹具算出 6,202,062 B；真实成片的字节数 / SHA 不同，以本次 build 为准）。
- verify local 退出码 0（`checked` 4 = 3 成片 + 1 轨道）；verify absent 退出码 0（`checked` 8 = 8 个对象键线上都还不存在）。不是 0：停下回报最后一行 JSON，不上传。
- **F 步开始后不准再跑 build**。

回报：build 最后一行 JSON；两个 verify 的最后一行 JSON；Get-FileHash 值与字节数。

## E. 本地 SDK 预检（上传前，六个 SDK 版本）
在 ugk-3d-pose-sdk 仓库建六个临时 worktree（先 `git fetch origin --tags`；`git fetch origin e43d38323f35d9b3b70d741a922a711e9ecba78e`）：
```powershell
$S = "<ugk-3d-pose-sdk 仓库目录>"
cd $S
git fetch origin --tags; git fetch origin e43d38323f35d9b3b70d741a922a711e9ecba78e
$T = [ordered]@{ '0.8.0'="$S-af-080"; '1.0.1'="$S-af-101"; '1.0.2'="$S-af-102"; '1.0.3'="$S-af-103"; '1.0.3-detail'="$S-af-103d"; '1.0.4'="$S-af-104" }
git worktree add --detach $T['0.8.0']        036b5fcdc8bbe3e7ed13e629accf2287c3004ad8
git worktree add --detach $T['1.0.1']        85b57fda632f1f25eb94514d44e00e214cf9f7f5
git worktree add --detach $T['1.0.2']        e23f3ba0eee763fa5fd00ac4b27ca177480a7d1b
git worktree add --detach $T['1.0.3']        5570c93b1fd1573f59a18611ae2ffee3b482e860
git worktree add --detach $T['1.0.3-detail'] e43d38323f35d9b3b70d741a922a711e9ecba78e
git worktree add --detach $T['1.0.4']        bc1055e8ef179110f014113dacee63657f9e0bc6
foreach ($ver in $T.Keys) {
  Copy-Item "$H\tools\airflare-r2-v30\publish\airflare_preflight_test.dart" "$($T[$ver])\packages\ugk_trainer_runtime\test\"
  Push-Location "$($T[$ver])\packages\ugk_trainer_runtime"; flutter pub get
  $env:AFP_MODE='local'; $env:AFP_PACK_DIR=$P; $env:AFP_BASE_DIR="$H\tools\airflare-r2-v30\publish\base-r2-v29"
  $o = flutter test test/airflare_preflight_test.dart 2>&1 | Out-String; $x = $LASTEXITCODE
  ($o + "`nFLUTTER_EXIT $x`n") | Set-Content -Encoding UTF8 "$W\local-$ver.log"
  Pop-Location
}
cd $H
```
（只读本地文件，不联网、不读不写线上指针。）六个日志都必须有 `All tests passed`、`FLUTTER_EXIT 0`，`AIRFLARE_PREFLIGHT` 行里：
`sdk` 依次 0.8.0 / 1.0.1 / 1.0.2 / 1.0.3 / 1.0.3 / 1.0.3（临时锁与 1.0.4 也报 1.0.3）、`mode` local、`outcome` updated、`localPack` r2-v29、`pack` r2-v30、
`catalogSha256` = D 步 Get-FileHash 值、`actions` 296、`newPresent` true、`untouchedFieldDiff` 0、`newMediaFiles` 3、`badMediaFiles` 0、`semanticComplete` 295、
`pending` ["breaking-airflare"]、`voiceGuideActions` 295、`noVoiceGuide` ["breaking-airflare"]、`guideSentences` = `baseGuideSentences`、`newGuideSentences` 0、`missingClips` 0、
`textMismatch` 0、`aiCatalogProblems` 0、`aiHasNew` false、`track` = `{fileOk:true, trackFrames:621, startMarkers:5, loopAngleMarkers:8, …}`、`problems` []。
SDK 1.0.2 及以后的 `events` 多一条 `plans.update_failed`、`unrouted` = plans 地址，属正常（同 r2-v27～r2-v29 本地预检）。
任一不通过：停下，原样回报 `AIRFLARE_PREFLIGHT` 整行和报错，**不上传**（临时 worktree 先留着，等指示）。

清理（预检全部通过后马上做）：每个 worktree 先看改动，只允许 ` M …analysis_options.yaml` 与 `?? packages/ugk_trainer_runtime/test/airflare_preflight_test.dart` 两处（`pubspec.lock` 出现 M 也停下回报），多一处都停下回报、不删：
```powershell
foreach ($ver in $T.Keys) { "== $ver"; git -C $T[$ver] status --porcelain }
cd $S; foreach ($ver in $T.Keys) { git worktree remove --force $T[$ver] }; git worktree prune; git worktree list; cd $H
```
回报：六行 `AIRFLARE_PREFLIGHT`（每个日志摘一行，原样）；六个 worktree 的 `status --porcelain` 原文；`git worktree list` 原文。

## F. 上传（限速、可续跑、只追加，共 8 个对象）
**先查上传脚本**：
```powershell
python -m py_compile <你的上传脚本路径>; echo $LASTEXITCODE                 # 必须 0
python -m pyflakes <你的上传脚本路径>                                       # 装了就跑：不能有 "undefined name"；没装就跳过并回报「无 pyflakes」
Select-String -Path <你的上传脚本路径> -Pattern '^\s*(import|from)\s'       # 回报原文（用到 re. 就必须有 import re）
```
然后用与 r2-v18…r2-v29 相同的上传方式，按 `$P\plan.json` 的顺序逐条处理，一次一个对象，不并发（3 个成片 + 1 个轨道 + 最后 4 个 `pack/r2-v30/` 目录文件，共 8）：
- 先 HEAD/GET 该 objectKey：不存在（404）→ 上传（Content-Type 用条目里的 `contentType`；轨道是 `application/json`），再回读核验字节数和 SHA-256 与清单一致；
- 已存在且字节数和 SHA-256 一致 → 记为通过，跳过；**已存在但不一致 → 停下，原样回报该 objectKey，不覆盖**；
- objectKey 不以 `pack/r2-v1/media/breaking-airflare/r2-v30/` 或 `pack/r2-v30/` 开头（尤其 `pack/channels/`）→ 停下回报；
- HTTP 429 / 5xx、IncompleteRead、连接被重置、超时、读到的字节数与 Content-Length 不符：等 2、4、8、16、32、60 秒重试，最多 6 次，**只重读、不重传、不覆盖**；都失败停下回报；
- 每个对象之间间隔 0.2 秒；日志写 `$W\upload.log`；User-Agent 用 `curl/8.5.0` 或与以前相同的（Python 默认值会被 Cloudflare 403）。
- 中断后续跑：**只重跑本步**；已存在且一致的跳过。若续跑时发现 `$P\plan.json` 的 SHA 与已传对象不一致（说明 B / D 被重跑过）：停下回报，不覆盖。

回报：上传脚本检查三条的输出；新上传数 / 已存在跳过数 / 总 8。

## G. 线上核对（只读）
```powershell
python tools/airflare-r2-v30/publish/verify_r2_v30.py online   "$P\catalog.json" --plan "$P\plan.json"
python tools/airflare-r2-v30/publish/verify_r2_v30.py channels "$P\catalog.json" --before "$W\channels-before.json"
curl.exe -s -o NUL -w "%{http_code} %{size_download}`n" https://media.uuugk.win/pack/r2-v30/catalog.json     # 200 与 D 步字节数
```
1. online 退出码必须 0（`checked` 26 = 新上传 8 + 抽查 6 个未改动作 18 个旧成片，`failed` 0）。
2. channels 退出码必须 0：三个指针与 A 步原文逐字相同（`packs` 都是 r2-v29）。不同：停下，原样回报，**不要改指针**。
3. Pose-Hub 工作树保持在本卡提交不动；`$R`、`$P`、`$W` 全部保留。

回报：三条命令的最后一行原文。

## H. 最终回报（话题内 @hark-sk）
「Air Flare r2-v30 已上传，指针未动」+ `$P\report.json` 里 `catalog.sha256` 与 `catalog.bytes`（**下一张指针卡要用这两个值**）+ 动作数 296（新增 breaking-airflare）
+ 上传对象数（新传 / 跳过 / 总 8）+ online 最后一行 + channels 最后一行 + 临时 worktree 已删 + `qa/airflare-r2-v30` 提交 + 窗口 + 总耗时。

## 续跑规则（速查）
| 中断在 | 怎么续 |
|---|---|
| A | 从 `cd $H` 起重跑（`$W` 已存在不算错；`channels-before.json` 已存在时 snapshot 会拒绝覆盖 —— **不要删它**，直接进 B） |
| B | 同一条命令重跑：已完成的母帧 / 成片包跳过，取景窗口读 `$R\_airflare-work\window.json`；导出器原命令重跑，已存在且非空的跳过 |
| D | build 可重跑（覆盖 `$P` 里的目录文件，SHA 可能变，E 步要重跑）；verify 只读（**F 开始后禁止重跑 build**） |
| E | 只读，可重跑；清理前必须先核 `status --porcelain` |
| F | 只重跑本步：已存在且一致的跳过，不覆盖；不一致停下 |
| G | 只读，可重跑 |

## 附：脚本与文件（本分支 `tools/airflare-r2-v30/`）
| 文件 | 作用 |
|---|---|
| `render-airflare.mjs` | B 步渲染（render-move.mjs 改 4 处：轨道固定、非循环帧数 310、自动取景、母帧清单补记真实来源） |
| `publish/build_r2_v30.py` | D 步生成 r2-v30 目录、轨道对象、plan.json（8 个）、pointer-preview.json（不上传）；逐字段核对；不生成任何 channels |
| `publish/verify_r2_v30.py` | snapshot / --dry-run / local / absent / online / channels 核对（只读） |
| `publish/airflare_preflight_test.dart` | E 步 SDK 本地预检、指针卡线上预检（六版） |
| `publish/airflare_catalog_check.dart` | 纯 Dart 目录解析核对（不需要 Flutter 引擎；hark-sk 沙箱用它对六版 SDK 核过兼容） |
| `publish/airflare-fields.json` | 新动作名称、轨道来源、教学标记帧号（hark-mhgd 23:40 转述开哥） |
| `publish/base-r2-v29/`、`publish/live-before/` | 线上 r2-v29 目录两份；三个渠道切换前指针原字节（SHA 写死在脚本里） |
| `publish/make_fixture.py`、`publish/test_publish.py` | 沙箱端到端自测（夹具成片是纯色占位；62 项） |
| `publish/pointer_r2v30.py`、`publish/POINTER-R2-V30.md` | 下一张卡：dev → beta → stable 依次切 |
