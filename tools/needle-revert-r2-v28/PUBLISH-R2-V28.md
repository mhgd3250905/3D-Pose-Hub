# 任务卡：05 跪姿穿针退回 r2-v24 版 —— 新 pack r2-v28（只传 4 个目录文件；不渲染、不传成片 / 语音；不切任何指针；Windows 本机渲染机器人照抄）

依据：开哥 2026-11-26 17:27 定 05 跪姿穿针 `h-kneeling-thread-needle` 走 B 方案 —— vfix3（vision-fix-r1，r2-v25 / r2-v26 / r2-v27 在用）不好，
Pose-Hub 整体退回 vc2105 用的那版，即线上 pack r2-v24 里的该动作（配方 remaining219-r1，sourceRevision `h-kneeling-thread-needle-r2-gc1-hp2`，
成片 `media/h-kneeling-thread-needle/r2-v24/…`，视频 sha `a6c259c64966…`）。下次 pack 所有 App 跟进。
旧成片对象一直在线（`pack/r2-v1/media/h-kneeling-thread-needle/r2-v24/` 3 个），**不重渲、不导出、不合成语音、不上传任何成片 / 语音**。
授权：生成 r2-v28 目录、上传 `pack/r2-v28/` 下 4 个目录文件。**不切 dev / beta / stable 任何指针、不合并、不打 tag、不提审、不 force、不改 SDK / App。**
做法、红线照抄 r2-v27（`codex/flare-warmup-r2-publish` b6edf92f 的 `tools/flare-warmup-r2/publish/PUBLISH-WARMUP-R2.md`），去掉渲染 / 导出 / 语音步骤。

只照抄下面的命令，不判断好坏，不改任何代码、配置、文字。遇到本卡没写的情况：停下，把最后一行输出原文贴到话题里。
每做完一步（A–G）在派任务的那条飞书话题里回复并 @hark-sk，正文 = 「穿针 r2-v28 第 X 步」+ 该步要求回报的内容（原样，不加评价）。
**任何一步报错或结果与本卡写的不一样，就停下，把完整报错原样回报，不要自己修、不要重试别的命令。**

## 固定值（仅供核对）
| 项 | 值 |
|---|---|
| 发布分支 | `codex/needle-revert-r2-v28`（从 `codex/flare-warmup-r2-publish` @ `b6edf92f` 开出；只加 `tools/needle-revert-r2-v28/`） |
| 线上基线 | `pack/r2-v27/catalog.json` 6,143,803 B，SHA-256 `699e832e0f3ce46d5ec9310053e3711e388d0be735cdbf6a870610f925b59dfa`；`catalog/catalog.json` 380,286 B `9300a335…`（= 本分支 `base-r2-v27/`） |
| 退回来源 | `pack/r2-v24/catalog.json` 5,936,416 B，SHA-256 `71d0ba0ce429ee90dcbdc329758da3bf1345b012637b84f2f3bc07adbf4a8f4f`（= 本分支 `base-r2-v24/`） |
| 穿针 r2-v24 成片（线上已有，复用） | video `media/h-kneeling-thread-needle/r2-v24/h-kneeling-thread-needle.rgb-alpha.mp4` 131,609 B `a6c259c6…`；cover `…cover.alpha.webp` 14,854 B `c0fddbfe…`；thumbnail `…thumbnail.alpha.webp` 3,908 B `23c1e2de…`（2026-11-26 17:3x 回读一致） |
| 指针（2026-11-26 17:3x 读） | dev / beta → r2-v26（原字节 = `base-r2-v27/{dev,beta}-pointer.json`）；stable → r2-v25（= `base-r2-v27/stable-pointer.json`）；`pack/r2-v28`、`pack/r2-v29` 的 catalog.json 都是 404 |
| SDK 预检 | 0.8.0 `036b5fcdc8bbe3e7ed13e629accf2287c3004ad8`；1.0.1 `85b57fda632f1f25eb94514d44e00e214cf9f7f5`；1.0.2 `e23f3ba0eee763fa5fd00ac4b27ca177480a7d1b`；1.0.3 `5570c93b1fd1573f59a18611ae2ffee3b482e860`（= SDK main）；临时锁 `e43d38323f35d9b3b70d741a922a711e9ecba78e`（`codex/detail-cue-lines`，PR #37） |

内容（仅供记录）：r2-v28 = 线上 r2-v27（293 个动作）
- 292 个动作逐字节不变（顺序不变，含热身 r1 / r2 新动作与 s-9090）；
- `h-kneeling-thread-needle` 原位换成 r2-v24 的条目（媒体、配方、source、revision、rhythm.coverFrame 等全部回到 r2-v24），只改 `repairReason`；
  文字、语音、voiceGuide、剂量两版本来就相同；`latestOverrides` 该键改回 `h-kneeling-thread-needle-r2-gc1-hp2`。
- 上传对象只有 `pack/r2-v28/` 下 4 个：`catalog.json`、`catalog/catalog.json`、`report.json`、`media-receipts.json`（`[]`）。**共 4。**

## 红线
- **不写任何渠道指针**：`pack/channels/dev.json`、`beta.json`、`stable.json` 一个都不写、不改、不删。`pointer-preview.json` 只给 D 步本地预检用，**不上传**，也不在 `plan.json` 里。
- 不删除、不覆盖任何已有东西：R2 上 `pack/r2-v1/` 下所有成片 / 语音（含穿针 r2-v24 与 r2-v25 两版成片）、`pack/r2-v14`…`pack/r2-v27` 目录、plans 一律不动；
  `F:\PoseHub-v3\app-pack\r2-v27` 及更早目录、`F:\PoseHub-v3\runs\` 下已有目录不动。
- 不渲染、不导出、不合成语音。不合并 PR、不推 main、不推任何分支、不打 tag、不发 Release、不提审、不 force、不改任何仓库代码，
  不碰 SDK / Flare / Hip 仓库（D 步只建临时 SDK worktree，只读；只放一个测试文件）。
- 整机同时只跑这一个任务；有人派别的渲染 / 上传，回复「穿针 r2-v28 占用中」。

## A. 准备（基线对齐）
```powershell
cd E:\AII-3D\3D-Pose-Hub-worktrees\human-polish-v3-20261110
git status --porcelain --untracked-files=no      # 必须没有输出，否则停下回报
git fetch origin
git checkout --detach origin/codex/needle-revert-r2-v28
git log --oneline -1                             # 回报这一行，应为派卡消息里写的提交
git rev-parse HEAD                               # 必须 = 派卡消息里的 40 位，否则停下
git merge-base --is-ancestor b6edf92fa576df926764fc3814cdd79aeb0b693b HEAD; echo $LASTEXITCODE     # 必须 0
$C = git rev-parse HEAD
$P = "F:\PoseHub-v3\app-pack\r2-v28"
$W = "F:\PoseHub-v3\work\needle-revert-r2-v28-upload"
New-Item -ItemType Directory -Force $W | Out-Null
python tools/needle-revert-r2-v28/test_publish.py         # 最后一行 {"passed": 27, "total": 27, "failed": []}
```
- `$P` 不应已存在（中断后续跑例外）；已存在就停下回报，不要删、不要改名。
- python 不叫 `python` 时先 `$env:PYTHON='<python.exe 路径>'`，下面的 `python` 都换成该路径。

回报：`git log --oneline -1` 原文、merge-base 退出码、`test_publish.py` 最后一行。

## B. 回读线上（只读，不写任何线上东西）
```powershell
python tools/needle-revert-r2-v28/verify_r2_v28.py snapshot "$W\channels-before.json"
```
- 最后一行必须 `"ok":true`、`packs` 里 `dev` = `beta` = `r2-v26`、`r2v28Status` 404、`r2v29Status` 404、
  `r2v27Catalog` = 200 / 6143803 / `699e832e0f3c`、`needleR2v24Media` = `3/3`（穿针 r2-v24 三个成片在线且字节数 / SHA 与目录一致）。
- `stable` 两种都算正常：`r2-v25 (unchanged since 2026-11-26)`，或 `r2-v26 (switched like dev)`（开哥真机测完后切了 stable：除 `published_at` 外与 dev 逐键相同）。回报时照抄 `stable` 字段。
- 它把三个指针原文存进 `$W\channels-before.json`（F 步核对用，存了就不要动它）。不是 `"ok":true`：停下回报（有人动过指针，或 r2-v28 已被占用）。

回报：snapshot 最后一行。

## C. 生成目录 + 本地核对 + 线上空号核对
```powershell
python tools/needle-revert-r2-v28/build_r2_v28.py --out $P --source-commit $C
python tools/needle-revert-r2-v28/verify_r2_v28.py local  "$P\catalog.json" --plan "$P\plan.json"
python tools/needle-revert-r2-v28/verify_r2_v28.py absent "$P\catalog.json" --plan "$P\plan.json"
(Get-FileHash -Algorithm SHA256 "$P\catalog.json").Hash.ToLower(); (Get-Item "$P\catalog.json").Length
Test-Path "$P\channels"                          # 必须 False
```
- build 退出码 0，最后一行 `"ok":true`、`problemCount` 0、`pack` r2-v28、`actions` 293、`untouched` 292、`reverted` h-kneeling-thread-needle、
  `uploadFiles` 4、`mediaFiles` 0、`voiceFiles` 0。不是 0：停下，回报 build 输出原文（前 50 行）。
- `Get-FileHash` 的值必须 = build 最后一行 `catalog.sha256`，字节数 = `catalog.bytes`（约 6.14 MB；`published_at` 是生成时刻，所以 SHA 每次生成都不同，以本次 build 输出为准）。
- verify local 退出码 0（`checked` 4，`failed` 0）；verify absent 退出码 0（`checked` 4 = 4 个对象键线上都还不存在）。不是 0：停下回报最后一行 JSON，不上传。

回报：build 最后一行 JSON；两个 verify 的最后一行 JSON；Get-FileHash 值与字节数。

## D. 本地 SDK 预检（上传前，五个 SDK 版本）
在 ugk-3d-pose-sdk 仓库建五个临时 worktree（先 `git fetch origin --tags`；`codex/detail-cue-lines` 要 `git fetch origin codex/detail-cue-lines`）：
```powershell
git worktree add --detach <T1> 036b5fcdc8bbe3e7ed13e629accf2287c3004ad8     # SDK 0.8.0（指针 min_sdk）
git worktree add --detach <T2> 85b57fda632f1f25eb94514d44e00e214cf9f7f5     # SDK 1.0.1
git worktree add --detach <T3> e23f3ba0eee763fa5fd00ac4b27ca177480a7d1b     # SDK 1.0.2
git worktree add --detach <T4> 5570c93b1fd1573f59a18611ae2ffee3b482e860     # SDK 1.0.3（= main，Flare / Hip 当前锁定）
git worktree add --detach <T5> e43d38323f35d9b3b70d741a922a711e9ecba78e     # SDK 临时锁（codex/detail-cue-lines）
```
把 Pose-Hub 工作树里的 `tools\needle-revert-r2-v28\needle_preflight_test.dart` 分别复制到五个 worktree 的 `packages\ugk_trainer_runtime\test\`，
各自 `cd` 到 `packages\ugk_trainer_runtime`，`flutter pub get`，然后（五个各跑一遍）：
```powershell
$H = "E:\AII-3D\3D-Pose-Hub-worktrees\human-polish-v3-20261110\tools\needle-revert-r2-v28"
$env:NPF_PACK_DIR = $P
$env:NPF_BASE_DIR = "$H\base-r2-v27"
$env:NPF_OLD_DIR  = "$H\base-r2-v24"
flutter test test/needle_preflight_test.dart
```
（只读本地文件，不联网、不读不写线上指针。）五个都必须 `All tests passed`，且 `NEEDLE_PREFLIGHT` 行里 `sdk` 依次 0.8.0 / 1.0.1 / 1.0.2 / 1.0.3 / 1.0.3、
`mode` = `local`、`outcome` = `updated`、`localPack` = `r2-v27`、`pack` = `r2-v28`、`actions` = 293、`untouchedFieldDiff` = 0、
`needleFieldDiff` = `["repairReason"]`、`needleMediaR2v24` = 3、`guideSentences` = 603、`missingClips` = 0、`textMismatch` = 0、`problems` = []，
`catalogSha256` = C 步 Get-FileHash 的值。SDK 0.8.0 / 1.0.1 的 `events` 只有 `pack.updated`；1.0.2 / 1.0.3 / 临时锁多一条 `plans.update_failed`、
`unrouted` = plans 地址，属正常（同 r2-v27 预检）。
任一不通过：停下，原样回报 `NEEDLE_PREFLIGHT` 整行和报错，**不上传**（临时 worktree 先留着，等指示）。

**临时 worktree 清理（预检全部通过后马上做；r2-v27 那次 `git worktree remove` 被 analysis_options 改动拦住）**：每个 worktree 先看改动，只允许下面两处，多一处都停下回报、不删：
```powershell
git -C <Tn> status --porcelain
#   允许出现的只有：
#    M <…>analysis_options.yaml                                         （flutter 工具链改的，任一 analysis_options.yaml）
#   ?? packages/ugk_trainer_runtime/test/needle_preflight_test.dart     （本卡复制进去的测试文件）
#   （.dart_tool/、build/、pubspec.lock 等被 .gitignore 忽略的不会出现；若 pubspec.lock 出现 M 也停下回报）
git worktree remove --force <Tn>                 # 核对通过后才 --force；只删这五个临时 SDK worktree
git worktree prune
git worktree list                                # 回报：不再有 <T1>…<T5>
```

回报：五行 `NEEDLE_PREFLIGHT`（原样）；五个 worktree 各自 `status --porcelain` 原文；`git worktree list` 原文。

## E. 上传（限速、只追加，共 4 个目录对象）
用与 r2-v18…r2-v27 相同的上传方式，按 `$P\plan.json` 的顺序逐条处理，一次一个对象，不并发（`pack/r2-v28/` 下 4 个目录文件）：
- 先 HEAD/GET 该 objectKey：不存在（404）→ 上传（Content-Type 用条目里的 `contentType`），再回读核验字节数和 SHA-256 与清单一致；
- 已存在且字节数和 SHA-256 一致 → 记为通过，跳过；已存在但不一致 → 停下，原样回报该 objectKey，**不覆盖**；
- objectKey 不以 `pack/r2-v28/` 开头（尤其 `pack/channels/`、`pack/r2-v1/`）→ 停下回报（清单里不该有）；
- HTTP 429 / 5xx、IncompleteRead、连接被重置、超时、读到的字节数与 Content-Length 不符：等 2、4、8、16、32、60 秒重试，最多 6 次，**只重读、不重传、不覆盖**；都失败停下回报；
- 每个对象之间间隔 0.2 秒；日志写 `$W\upload.log`。

全部上传后公网回读核对（串行、限速、带退避，只读）：
```powershell
python tools/needle-revert-r2-v28/verify_r2_v28.py online "$P\catalog.json" --plan "$P\plan.json"
```
退出码必须 0（`checked` 25 = 4 个目录对象 + 穿针 r2-v24 3 个成片 + 抽查 6 个未改动作 18 个成片，`failed` 0）。不是 0：停下回报最后一行 JSON。

回报：新上传数 / 已存在跳过数 / 总 4；online verify 最后一行 JSON。

## F. 线上核对（指针只读）
```powershell
python tools/needle-revert-r2-v28/verify_r2_v28.py channels "$P\catalog.json" --before "$W\channels-before.json"
curl.exe -s -o NUL -w "%{http_code} %{size_download}`n" https://media.uuugk.win/pack/r2-v28/catalog.json     # 200 与 C 步字节数
```
1. channels 退出码必须 0：三个指针与 B 步原文逐字相同（本卡没切任何指针）。不同：停下，原样回报，**不要改指针**。
2. Pose-Hub 工作树保持在本卡提交不动；`$P`、`$W` 全部保留。

## G. 最终回报（话题内 @hark-sk）
「穿针 r2-v28 已上传，指针未动」+ pack 名 r2-v28 + `$P\report.json` 里 `catalog.sha256` 与 `catalog.bytes` + 动作数 293 + 退回动作 h-kneeling-thread-needle（→ r2-v24 / r2-gc1-hp2）
+ 上传对象数（新传 / 跳过 / 总 4）+ online verify 最后一行 + channels 核对最后一行 + 临时 worktree 已删 + 总耗时。

## 续跑规则（速查）
| 中断在 | 怎么续 |
|---|---|
| A–B | 从 A 的 `cd` 起重跑（`$W` 已存在不算错；`channels-before.json` 已存在时 snapshot 会拒绝覆盖——**不要删它**，直接进 C） |
| C | build 可重跑（覆盖 `$P` 里的目录文件；SHA 会因 `published_at` 变，之后的步骤以最新一次 build 为准，D 步要重跑）；verify 都只读 |
| D | 只读，可重跑；清理前必须先核 `status --porcelain` |
| E | 原规则从头重跑：已存在且一致的跳过，不覆盖（若 C 步上传后又重跑过 build，SHA 会不一致 → 停下回报，不覆盖） |
| F | 只读，可重跑 |

## 附：脚本与文件（本分支 `tools/needle-revert-r2-v28/`）
| 文件 | 作用 |
|---|---|
| `build_r2_v28.py` | C 步生成 r2-v28 目录、plan.json（4 个目录文件）、pointer-preview.json（不上传）；逐字段核对；不生成任何 channels |
| `verify_r2_v28.py` | snapshot / local / absent / online / channels 核对（只读） |
| `needle_preflight_test.dart` | D 步 SDK 本地预检（0.8.0 / 1.0.1 / 1.0.2 / 1.0.3 / 临时锁 e43d383） |
| `base-r2-v27/` | 线上 r2-v27 目录两份 + dev/beta/stable 指针原字节（SHA 写死在 build / verify 里） |
| `base-r2-v24/` | 线上 r2-v24 目录两份（穿针旧条目的来源） |
| `test_publish.py` | 沙箱自测（不联网） |
| `gitbytes.py` | 仓库文件按 HEAD blob 原字节取 |
