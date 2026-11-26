# 任务卡：手指朝外变体 2 个新 id —— 正式渲染 + 语音 + 上传 + 新 pack r2-v29（不切任何指针；Windows 本机渲染机器人 Codex-3D-渲染 照抄）

依据：开哥 2026-11-26 19:58 看过 2 个 720p 样片（`qa/fingers-out-r1` @ `63053c4d`，RENDER `39df8e7`，渲染机输出 `F:/PoseHub-v3/runs/2026-11-26_fingers-out-r1_39df8e7`）通过，
同意正式渲染、上传新对象、发布 pack 目录 r2-v29。
**不切 dev / beta / stable 任何指针、不合并、不打 tag、不提审、不上架、不 force、不改 SDK / App。**
做法、红线照抄 r2-v27（`codex/flare-warmup-r2-publish` b6edf92f 的 `tools/flare-warmup-r2/publish/PUBLISH-WARMUP-R2.md`）与 r2-v28（`codex/needle-revert-r2-v28` 83f8096e），只换版本、名单、路径和数字。

只照抄下面的命令，不判断画面好坏，不改任何代码、配方、配置、文字。遇到本卡没写的情况：停下，把最后一行输出原文贴到话题里。
每做完一步（A–H）在派任务的那条飞书话题里回复并 @hark-sk，正文 = 「手指朝外 r2-v29 第 X 步」+ 该步要求回报的内容（原样，不加评价）。
**任何一步报错、退出码不对、或结果与本卡写的不一样，就停下，把完整报错原样回报，不要自己修、不要重试别的命令。**

## 固定值（仅供核对）
| 项 | 值 |
|---|---|
| 发布分支 | `codex/fingers-out-r2-v29-publish`（从 `codex/fingers-out-r1` @ `a1f9756a` 开出；加 `tools/fingers-out-r1/publish/`、变体英文改句、`produce.mjs` 渲染排除列表） |
| 渲染内容 | `39df8e7c19b1c86277a6f55577fd45753c647bcc`（`produce.mjs` 的 `RENDER`，不变：2 个配方 / spec 与样片逐字节相同；本分支只改了渲染器不读的文字稿、生成脚本、publish/） |
| 线上基线 | `pack/r2-v28/catalog.json` 6,144,089 B，SHA-256 `5e472856c7eef40fa9cb5b28dff8bac58df7648b2321a47285bff4551d888ef0`；`catalog/catalog.json` 380,286 B `615a02ac…`（= 本分支 `base-r2-v28/`） |
| 指针（2026-11-26 20:0x 读） | dev / beta → r2-v26（原字节 = `base-r2-v28/{dev,beta}-pointer.json`）；stable → r2-v25（= `base-r2-v28/stable-pointer.json`）；`pack/r2-v29`、`pack/r2-v30` 的 catalog.json 都是 404。**本卡结束时必须还是这样** |
| SDK 预检 | 0.8.0 `036b5fcdc8bbe3e7ed13e629accf2287c3004ad8`；1.0.1 `85b57fda632f1f25eb94514d44e00e214cf9f7f5`；1.0.2 `e23f3ba0eee763fa5fd00ac4b27ca177480a7d1b`；1.0.3 `5570c93b1fd1573f59a18611ae2ffee3b482e860`（= SDK main）；临时锁 `e43d38323f35d9b3b70d741a922a711e9ecba78e`（`codex/detail-cue-lines`，PR #37） |

内容（仅供记录）：r2-v29 = 线上 r2-v28（293 个动作）逐字节不变 + 末尾追加 2 个新 id（顺序同 `tools/fingers-out-r1/actions.json`）：
`h-tabletop-fingers-out`（桌面式后撑抬髋（手指朝外））、`t-reverse-plank-hold-fingers-out`（直腿后撑静态（手指朝外））= **295 个动作**。原 id 不动。
新对象键只追加：成片 `pack/r2-v1/media/<id>/r2-v29/`（2 × 3 = 6）、语音 `pack/r2-v1/voice/<id>/r2-v29/`（30 段）、目录 `pack/r2-v29/`（4 个文件），**共 40**。
语音 30 段 = **沿用 24 段**（文字与原动作线上语音逐字相同：从公网下载原字节、核 SHA 后放到新键）+ **重合成 6 段**
（两个变体的名称中英 —— 名称多了「（手指朝外）」/「(Fingers Out)」；`t-reverse-plank-hold-fingers-out` 的 `g.set.2` 中英「手肘伸直，手指朝两侧外」/ "Elbows straight, fingers out to the sides"）。
共用词沿用 r2-v28 的 voiceCommon，不合成。

## 路径
```powershell
$H = "E:\AII-3D\3D-Pose-Hub-worktrees\human-polish-v3-20261110"
$R = "F:\PoseHub-v3\runs\2026-11-26_fingers-out-r1-final_39df8e7"     # produce.mjs --final 的默认输出
$V = "F:\PoseHub-v3\runs\2026-11-26_fingers-out-r1-voice"
$P = "F:\PoseHub-v3\app-pack\r2-v29"
$W = "F:\PoseHub-v3\work\fingers-out-r2-v29-upload"
```

## 红线
- **不写任何渠道指针**：`pack/channels/dev.json`、`beta.json`、`stable.json` 一个都不写、不改、不删。`pointer-preview.json` 只给 E 步本地预检用，**不上传**，也不在 `plan.json` 里。
- 不删除、不覆盖任何已有东西：R2 上 `pack/r2-v1/` 下所有旧成片 / 语音（含 h-tabletop、t-reverse-plank-hold 原 id 的）、`pack/r2-v14`…`pack/r2-v28` 目录、plans 一律不动；
  `F:\PoseHub-v3\runs\` 下已有目录（含样片 `2026-11-26_fingers-out-r1_39df8e7`）、`F:\PoseHub-v3\app-pack\r2-v28` 及更早目录不动。
- 不合并 PR、不推 main、不推任何分支、不打 tag、不发 Release、不提审、不上架、不 force、不改任何仓库代码，不碰 SDK / Flare / Hip 仓库（E 步只建临时 SDK worktree，只读；只放一个测试文件）。
  唯一允许的推送：B 步 `produce.mjs --final` 自己把总览推到孤立分支 `qa/fingers-out-r1-final`。
- **F 步一旦开始上传（`$W\upload.log` 里有任何一条 PUT），就不准再重跑 C（语音）或 D（build）**：重跑会生成不同的语音 / 目录字节（`published_at` 也会变），
  与已传对象不一致。若 F 开始后发现需要重跑 C / D：停下回报，**不覆盖任何已传对象**，等指示。
- 整机同时只跑这一个任务；有人派别的渲染 / 上传，回复「手指朝外 r2-v29 占用中」。

## A. 准备（基线对齐 + 自测 + 线上只读快照）
```powershell
cd $H
git status --porcelain --untracked-files=no      # 必须没有输出，否则停下回报
git fetch origin
git checkout --detach origin/codex/fingers-out-r2-v29-publish
git log --oneline -1                             # 回报这一行
git rev-parse HEAD                               # 必须 = 派卡消息里的 40 位，否则停下
git rev-parse origin/codex/fingers-out-r2-v29-publish   # 必须同上（本地 = 远端）
git merge-base --is-ancestor 39df8e7c19b1c86277a6f55577fd45753c647bcc HEAD; echo $LASTEXITCODE     # 必须 0
git merge-base --is-ancestor 83f8096e1a1f0fbef3d66bff34c496369483fc0f HEAD; echo $LASTEXITCODE     # 必须 0
$C = git rev-parse HEAD
New-Item -ItemType Directory -Force $W | Out-Null
python tools/fingers-out-r1/publish/test_publish.py                  # 最后一行 {"passed": 57, "total": 57, "failed": []}；退出码 0
python tools/fingers-out-r1/publish/voice_fingers_out.py --check-only
#   最后一行 {"checkProblems": [], "actions": 2, "clips": 30, "reuse": 24, "synth": 6,
#            "synthList": {"h-tabletop-fingers-out": ["en/name", "zh/name"], "t-reverse-plank-hold-fingers-out": ["en/g.set.2", "en/name", "zh/g.set.2", "zh/name"]}}；退出码 0
python tools/fingers-out-r1/publish/verify_r2_v29.py snapshot "$W\channels-before.json"
```
- `test_publish.py` 第 0 组会对 `publish/` 下每个 .py 做语法编译 + import、对 `produce.mjs` 做 `node --check`（r2-v28 上传那次缺 `import re` 的教训）；
  它会只读 GET 公网 CDN 上 24 段原语音做小样（不写线上）。任一失败：停下回报整行。
- snapshot 最后一行必须 `"ok":true`、`packs` = `{"dev":"r2-v26","beta":"r2-v26","stable":"r2-v25"}`、`r2v29Status` 404、`r2v30Status` 404、
  `r2v28Catalog` = 200 / 6144089 / `5e472856c7ee`。`stable` 写 `r2-v26 (switched like dev)` 也算正常（开哥真机测完切了 stable）。
  它把三个指针原文存进 `$W\channels-before.json`（G 步核对用，存了就不要动它）。不是 `"ok":true`：停下回报（有人动过指针，或 r2-v29 已被占用）。
- `$R`、`$V`、`$P` 都不应已存在（中断后续跑例外）；已存在就停下回报，不要删、不要改名。F 盘剩余不少于 10 GB。
- python 不叫 `python` 时先 `$env:PYTHON='<python.exe 路径>'`，下面的 `python` 都换成该路径；ffmpeg、ffprobe、node 在 PATH；Edge TTS 与 r2-v27 语音同一个 python 环境。

回报：`git log --oneline -1` 原文、两个 merge-base 退出码、`test_publish.py` 最后一行、`--check-only` 最后一行、snapshot 最后一行、F 盘剩余 GB。

## B. 正式渲染 2 个动作 + 导出 6 个成片（可续跑）
```powershell
node tools/fingers-out-r1/produce.mjs --final
```
- 与样片同一套 V5 渲染（crotchfix-v5-r2 默认开），输出到 `$R`（`--final` 默认目录），渲 `actions.json` 全部 2 个，不接受 `--only`。
  预检会确认 ① 除本分支新增文件外与基准 `83f8096e` 一致、② 渲染内容与 `39df8e7` 完全相同，不同就拒绝（退出码 1）。
- 中途断电 / 卡死：重新打开 PowerShell，从 A 的 `cd $H` 起（跳过 `git checkout` 和 snapshot；`git rev-parse HEAD` 仍应是同一提交），再跑同一条命令，已完成的动作会跳过。
- Vite 报 504（`$R\_run\logs\<id>.log` 里有 `504` / `Outdated Optimize Dep`）：只重试一次 `Remove-Item -Recurse -Force node_modules\.vite` 后 `node tools/fingers-out-r1/produce.mjs --final --vite-force`；再失败停下。
- 退出码：`0` 继续；`4`（总览推送失败，成片没问题）回报 `error` 后继续；`3` 原命令重跑一次，仍是 3 停下；`1` 停下。

然后导出：用与 r2-v18…r2-v27 **同一个生产导出器、同一套参数**（x264 crf27 slow，720×1440 yuv420p，rgb 在上、alpha 在下；cover 640 webp、thumbnail 192 webp、质量 80），
只换输入、版本号和名单：
- 名单：`tools\fingers-out-r1\actions.json` 里 `actions` 的 2 个 id；输入：`$R\packages\<id>\v5-toon\`；
- 输出（共 6 个文件）：`$P\media\<id>\r2-v29\<id>.rgb-alpha.mp4`、`<id>.cover.alpha.webp`、`<id>.thumbnail.alpha.webp`；
- 已存在且非空的输出跳过；x264 报 malloc / 内存错误：该动作线程 1 重试一次，仍失败停下；缺 `$R\packages\<id>\package.json` 或 `v5-toon` 成片：停下回报缺了哪些。

回报：produce 最后一行 JSON 里 `report` 字段原文 + `qaCommit`；导出文件数（应 6）、失败数。

## C. 语音（30 段 = 沿用 24 + 重合成 6，可续跑）
```powershell
python tools/fingers-out-r1/publish/voice_fingers_out.py --render-root $R --out $V
```
- 沿用的 24 段从公网下载原动作语音（字节数 / SHA 必须 = r2-v28 目录记录，不符就报错），照常过一遍 HipLab 审核；重合成 6 段走 Edge TTS（同 r2-v27）。
- 一次跑完的 `report`：`手指朝外变体语音 2/2 个动作完成（本次沿用原字节 24 段、重合成 6 段），失败 0 个，审核不过 0 条`（续跑时已完成的动作计为跳过，段数只算本次）。
- 退出码 `0` 继续；`3`（个别失败或审核不过）原命令重跑一次，仍是 3 停下回报最后一行 JSON；`1` 停下回报。
- **F 步开始后不准再跑本步。**

回报：最后一行 JSON 里 `report` 字段原文。

## D. 生成 r2-v29 目录 + 本地核对 + 线上空号核对
```powershell
python tools/fingers-out-r1/publish/build_r2_v29.py --out $P --source-commit $C --render-root $R --media-root $P --voice-root $V
python tools/fingers-out-r1/publish/verify_r2_v29.py local  "$P\catalog.json" --media-root $P --voice-root $V
python tools/fingers-out-r1/publish/verify_r2_v29.py absent "$P\catalog.json" --plan "$P\plan.json"
(Get-FileHash -Algorithm SHA256 "$P\catalog.json").Hash.ToLower(); (Get-Item "$P\catalog.json").Length
Test-Path "$P\channels"                          # 必须 False
```
- build 退出码 0，最后一行 `"ok":true`、`problemCount` 0、`uploadFiles` 40、`mediaFiles` 6、`voiceFiles` 30、`new` 2、`untouched` 293、`voiceReused` 24、`voiceResynth` 6。
  它逐个核母帧（complete、v5-toon、profile v5、1080 / 30 fps、配方 SHA = 本分支配方、crotchfix-v5-r2 `d9cba301…`），并核变体的剂量 / 节奏执行 / 肌群 / 相位等与 r2-v28 原动作逐字相同、
  文字相同的语音必须是原字节。不是 0：停下，回报 build 输出原文（前 50 行）和 `$P\report.json` 里 `problems`。
- `Get-FileHash` 的值必须 = build 最后一行 `catalog.sha256`，字节数 = `catalog.bytes`（约 6.19 MB；`published_at` 是生成时刻，SHA 以本次 build 为准）。
- verify local 退出码 0（`checked` 36 = 6 成片 + 30 语音，`failed` 0）；verify absent 退出码 0（`checked` 40 = 40 个对象键线上都还不存在）。不是 0：停下回报最后一行 JSON，不上传。
- **F 步开始后不准再跑 build**（会换 SHA）。

回报：build 最后一行 JSON；两个 verify 的最后一行 JSON；Get-FileHash 值与字节数。

## E. 本地 SDK 预检（上传前，五个 SDK 版本）
在 ugk-3d-pose-sdk 仓库建五个临时 worktree（先 `git fetch origin --tags`；`git fetch origin codex/detail-cue-lines`）：
```powershell
git worktree add --detach <T1> 036b5fcdc8bbe3e7ed13e629accf2287c3004ad8     # SDK 0.8.0（指针 min_sdk）
git worktree add --detach <T2> 85b57fda632f1f25eb94514d44e00e214cf9f7f5     # SDK 1.0.1
git worktree add --detach <T3> e23f3ba0eee763fa5fd00ac4b27ca177480a7d1b     # SDK 1.0.2
git worktree add --detach <T4> 5570c93b1fd1573f59a18611ae2ffee3b482e860     # SDK 1.0.3（= main，Flare / Hip 当前锁定）
git worktree add --detach <T5> e43d38323f35d9b3b70d741a922a711e9ecba78e     # SDK 临时锁（codex/detail-cue-lines）
```
把 `$H\tools\fingers-out-r1\publish\fingers_preflight_test.dart` 分别复制到五个 worktree 的 `packages\ugk_trainer_runtime\test\`，
各自 `cd` 到 `packages\ugk_trainer_runtime`，`flutter pub get`，然后（五个各跑一遍）：
```powershell
$env:FPF_PACK_DIR = $P
$env:FPF_BASE_DIR = "$H\tools\fingers-out-r1\publish\base-r2-v28"
flutter test test/fingers_preflight_test.dart
```
（只读本地文件，不联网、不读不写线上指针。）五个都必须 `All tests passed`，且 `FINGERS_PREFLIGHT` 行里 `sdk` 依次 0.8.0 / 1.0.1 / 1.0.2 / 1.0.3 / 1.0.3、
`mode` = `local`、`outcome` = `updated`、`localPack` = `r2-v28`、`pack` = `r2-v29`、`actions` = 295、`missingNew` = []、`untouchedFieldDiff` = 0、
`newMediaFiles` = 6、`badMediaFiles` = 0、`guideSentences` = 608、`newGuideSentences` = 5、`missingClips` = 0、`textMismatch` = 0、`problems` = []，
`catalogSha256` = D 步 Get-FileHash 的值。SDK 0.8.0 / 1.0.1 的 `events` 只有 `pack.updated`；1.0.2 / 1.0.3 / 临时锁多一条 `plans.update_failed`、
`unrouted` = plans 地址，属正常（同 r2-v27 / r2-v28 预检）。
任一不通过：停下，原样回报 `FINGERS_PREFLIGHT` 整行和报错，**不上传**（临时 worktree 先留着，等指示）。

临时 worktree 清理（预检全部通过后马上做）：每个 worktree 先看改动，只允许下面两处，多一处都停下回报、不删：
```powershell
git -C <Tn> status --porcelain
#   允许出现的只有：
#    M <…>analysis_options.yaml                                          （flutter 工具链改的）
#   ?? packages/ugk_trainer_runtime/test/fingers_preflight_test.dart     （本卡复制进去的测试文件）
#   （pubspec.lock 若出现 M 也停下回报）
git worktree remove --force <Tn>                 # 核对通过后才 --force；只删这五个临时 SDK worktree
git worktree prune
git worktree list                                # 回报：不再有 <T1>…<T5>
```

回报：五行 `FINGERS_PREFLIGHT`（原样）；五个 worktree 各自 `status --porcelain` 原文；`git worktree list` 原文。

## F. 上传（限速、可续跑、只追加，共 40 个对象）
**先查上传脚本**（r2-v28 那次上传脚本缺 `import re`，跑到一半才 NameError）：
```powershell
python -m py_compile <你的上传脚本路径>; echo $LASTEXITCODE                 # 必须 0
python -m pyflakes <你的上传脚本路径>                                       # 装了 pyflakes 就跑：不能有 "undefined name"；没装就跳过并回报「无 pyflakes」
Select-String -Path <你的上传脚本路径> -Pattern '^\s*(import|from)\s'       # 回报原文（用到 re. 就必须有 import re）
```
然后用与 r2-v18…r2-v28 相同的上传方式，按 `$P\plan.json` 的顺序逐条处理，一次一个对象，不并发（6 个成片 + 30 段语音 + 最后 4 个 `pack/r2-v29/` 目录文件，共 40）：
- 先 HEAD/GET 该 objectKey：不存在（404）→ 上传（Content-Type 用条目里的 `contentType`），再回读核验字节数和 SHA-256 与清单一致；
- 已存在且字节数和 SHA-256 一致 → 记为通过，跳过；**已存在但不一致 → 停下，原样回报该 objectKey，不覆盖**；
- objectKey 不以 `pack/r2-v1/media/<两个新 id 之一>/r2-v29/`、`pack/r2-v1/voice/<两个新 id 之一>/r2-v29/`、`pack/r2-v29/` 开头（尤其 `pack/channels/`）→ 停下回报；
- HTTP 429 / 5xx、IncompleteRead、连接被重置、超时、读到的字节数与 Content-Length 不符：等 2、4、8、16、32、60 秒重试，最多 6 次，**只重读、不重传、不覆盖**；都失败停下回报（之后按同样规则从头重跑，已传的会被跳过）；
- 每个对象之间间隔 0.2 秒；日志写 `$W\upload.log`。请求头 User-Agent 不要用 Python 默认值（Cloudflare 会 403），用 `curl/8.5.0` 或与以前相同的。
- 中断后续跑：**只重跑本步**（不重跑 C / D）；已存在且一致的跳过。若续跑时发现 `$P\plan.json` 的 SHA 与已传对象不一致（说明 C / D 被重跑过）：停下回报，不覆盖。

回报：上传脚本检查三条的输出；新上传数 / 已存在跳过数 / 总 40。

## G. 线上核对（只读）
```powershell
python tools/fingers-out-r1/publish/verify_r2_v29.py online   "$P\catalog.json" --plan "$P\plan.json"
python tools/fingers-out-r1/publish/verify_r2_v29.py channels "$P\catalog.json" --before "$W\channels-before.json"
curl.exe -s -o NUL -w "%{http_code} %{size_download}`n" https://media.uuugk.win/pack/r2-v29/catalog.json     # 200 与 D 步字节数
```
1. online 退出码必须 0（`checked` 58 = 新上传 40 + 抽查 6 个未改动作 18 个旧成片，`failed` 0）。不是 0：停下回报最后一行 JSON。
2. channels 退出码必须 0：三个指针与 A 步原文逐字相同（`packs` = dev r2-v26 / beta r2-v26 / stable r2-v25）。不同：停下，原样回报，**不要改指针**。
3. Pose-Hub 工作树保持在本卡提交不动；`$R`、`$V`、`$P`、`$W` 全部保留。

回报：三条命令的最后一行原文。

## H. 最终回报（话题内 @hark-sk）
「手指朝外 r2-v29 已上传，指针未动」+ pack 名 r2-v29 + `$P\report.json` 里 `catalog.sha256` 与 `catalog.bytes` + 动作数 295（新增 h-tabletop-fingers-out、t-reverse-plank-hold-fingers-out）
+ 语音沿用 24 / 重合成 6 + 上传对象数（新传 / 跳过 / 总 40）+ online 最后一行 + channels 最后一行 + 临时 worktree 已删 + `qa/fingers-out-r1-final` 提交 + 总耗时。

## 续跑规则（速查）
| 中断在 | 怎么续 |
|---|---|
| A | 从 `cd $H` 起重跑（`$W` 已存在不算错；`channels-before.json` 已存在时 snapshot 会拒绝覆盖 —— **不要删它**，直接进 B） |
| B | 同一条 `produce.mjs --final` 重跑，已完成的动作跳过；导出器原命令重跑，已存在且非空的跳过 |
| C | `voice_fingers_out.py` 原命令重跑，两份清单都在的动作跳过（**F 开始后禁止**） |
| D | build 可重跑（覆盖 `$P` 里的目录文件，SHA 会变，E 步要重跑）；verify 只读（**F 开始后禁止重跑 build**） |
| E | 只读，可重跑；清理前必须先核 `status --porcelain` |
| F | 只重跑本步：已存在且一致的跳过，不覆盖；不一致停下 |
| G | 只读，可重跑 |

## 附：脚本与文件（本分支 `tools/fingers-out-r1/publish/`）
| 文件 | 作用 |
|---|---|
| `build_r2_v29.py` | D 步生成 r2-v29 目录、plan.json（40 个）、pointer-preview.json（不上传）；逐字段核对；不生成任何 channels |
| `voice_fingers_out.py` | C 步语音：文字相同的沿用原动作线上原字节，不同的 Edge TTS 重合成；`--check-only` 只核文字、列沿用 / 重合成 |
| `verify_r2_v29.py` | snapshot / --dry-run / local / absent / online / channels 核对（只读） |
| `fingers_preflight_test.dart` | E 步 SDK 本地预检（0.8.0 / 1.0.1 / 1.0.2 / 1.0.3 / 临时锁 e43d383） |
| `pack-fields.json` | 新 id 的目录字段（照抄 r2-v28 原动作；drill apps []、tags thomas + flare2:fingers-out-r1） |
| `base-r2-v28/` | 线上 r2-v28 目录两份 + dev/beta/stable 指针原字节（SHA 写死在 build / verify 里） |
| `make_fixture.py` / `test_publish.py` | 沙箱端到端自测（小样数据；含每个脚本语法 + import 检查） |
| `gitbytes.py` | 仓库文件按 HEAD blob 原字节取 |
