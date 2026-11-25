# 任务卡：Flare 练前热身 r1 —— 正式渲染 6 个 + 上传 + 新 pack r2-v26（不切任何指针；Windows 本机渲染机器人照抄）

依据：开哥 2026-11-25 22:15「可以」：热身 r1 五个新动作（换髋用 `t-9090-hip-switch-planted`）+ s-9090 双脚不动修正 正式出片、上传、做新 pack。
**不切 dev / beta / stable 任何指针、不合并、不打 tag、不 force、不改 SDK / App。**
做法、红线照抄 r2-v22（`codex/flare2-r3-publish` 7f03532a 的 `tools/flare2-moves-r3/publish/PUBLISH-FLARE2-R3.md`，新动作）
与 r2-v25（`codex/vision-fix-r1-publish` 90ae2bf8 的 `PUBLISH-VFX-R1.md`，换片 + 四版 SDK 预检），只换版本、名单、路径和数字。
本卡只做：正式渲染 → 导出成片 → 合成新语音 → 生成 r2-v26 目录 → 核对 → 上传新对象。**不写任何渠道指针。**

只照抄下面的命令，不判断画面好坏，不改任何代码、配方、配置、文字。遇到本卡没写的情况：停下，把最后一行输出原文贴到话题里。
每做完一步（A–I）在派任务的那条飞书话题里回复并 @hark-sk，正文 = 「热身 r2-v26 第 X 步」+ 该步要求回报的内容（原样，不加评价）。
**任何一步报错或结果与本卡写的不一样，就停下，把完整报错原样回报，不要自己修、不要重试别的命令。**

## 固定值（仅供核对）
| 项 | 值 |
|---|---|
| 发布分支 | `codex/flare-warmup-r1-publish`（从 `codex/flare-warmup-r1` @ `9a196e12` 开出；之后只改文字稿、`produce.mjs` 的渲染排除列表、`tools/flare-warmup-r1/publish/`） |
| 渲染内容 | `6b9d73a04aa4197351bc10fa4d8edd11d014c224`（`produce.mjs` 的 `RENDER`；5 个热身动作的配方 / spec 与样片 `bef5157` 逐字节相同，s-9090 样片就是从 `6b9d73a` 出的） |
| 已审样片 | 5 个热身：`qa/flare-warmup-r1` @ `e20c413b`（RENDER bef5157）；s-9090：`qa/s9090-planted` @ `42a84119`（RENDER 6b9d73a） |
| 线上基线 | `pack/r2-v25/catalog.json` 5,942,022 B，SHA-256 `0c1529a07d6ccb3850965776a80b1ec28791094e0768de6a28b5338e8ab9ce05`（= 本分支 `base-r2-v25/catalog.json`）；dev / beta / stable 三个指针都 → r2-v25（原字节在 `base-r2-v25/{dev,beta,stable}-pointer.json`） |
| 新 pack | `r2-v26`（2026-11-25 22:2x 核过 `pack/r2-v26`、`r2-v27`、`r2-v28` 的 catalog.json 都是 404；B 步再核） |
| SDK 预检 | 0.8.0 `036b5fcdc8bbe3e7ed13e629accf2287c3004ad8`；1.0.1 `85b57fda632f1f25eb94514d44e00e214cf9f7f5`（tag `ugk_trainer-v1.0.1`）；1.0.2 `e23f3ba0eee763fa5fd00ac4b27ca177480a7d1b`（tag `ugk_trainer-v1.0.2`）；1.0.3 `5570c93b1fd1573f59a18611ae2ffee3b482e860`（tag `ugk_trainer-v1.0.3` = SDK main） |

内容（仅供记录）：r2-v26 = 线上 r2-v25（285 个动作）
- 284 个动作逐字节不变；
- **s-9090 只换成片**（新配方 `catalog/production/flare-warmup-r1/recipes/s-9090.json`、spec `s-9090-wu1`：双脚不动、坐实、上身直立）：新键 `media/s-9090/r2-v26/`，
  文字、语音、voiceGuide、剂量不变（文案不改）；r2-v23 的旧片对象不动；
- 末尾追加 5 个热身新动作（`tools/flare-warmup-r1/actions.json` 去掉 s-9090，按顺序）：`t-quadruped-wrist-shift`、`t-quadruped-wrist-circle`、
  `t-quadruped-backhand-press`、`t-9090-back-knee-lift`、`t-9090-hip-switch-planted` = 290 个动作。
新对象键只追加：成片 `pack/r2-v1/media/<id>/r2-v26/`（6 个动作 × 3 = 18）、语音 `pack/r2-v1/voice/<id>/r2-v26/`（5 个新动作 70 段）、目录 `pack/r2-v26/`（4 个文件），**共 92**。
共用词沿用 r2-v25，不重合成。文字为 AI 草稿（`tools/flare-warmup-r1/publish/REVIEW-DRAFTS.md`），目录里标未审。

## 红线
- **不写任何渠道指针**：`pack/channels/dev.json`、`beta.json`、`stable.json` 一个都不写、不改、不删。本卡生成的文件里没有指针
  （`pointer-preview.json` 只给 G 步本地预检用，**不上传**，也不在 `plan.json` 里）。
- 不删除、不覆盖任何已有东西：R2 上已有对象（`pack/r2-v1/` 下所有旧成片 / 语音，含 s-9090 的 `r2-v23` 旧片；`pack/r2-v14`…`pack/r2-v25` 目录；plans）一律不动；
  `F:\PoseHub-v3\runs\` 下已有目录（含样片 `2026-11-25_flare-warmup-r1_bef5157`、`2026-11-25_s9090-planted_6b9d73a`）、`F:\PoseHub-v3\app-pack\r2-v25` 及更早目录不动。
- 不合并 PR、不推 main、不推任何分支、不打 tag、不发 Release、不 force、不改任何仓库代码，不碰 SDK / Flare / Hip 仓库（G 步只建临时 SDK worktree，只读）。
  唯一允许的推送：C 步 `produce.mjs --final` 自己把总览推到孤立分支 `qa/flare-warmup-r1-final`。
- 整机同时只跑这一个任务；有人派别的渲染 / 上传，回复「热身 r2-v26 占用中」。

## A. 准备
```powershell
cd E:\AII-3D\3D-Pose-Hub-worktrees\human-polish-v3-20261110
git status --porcelain --untracked-files=no      # 必须没有输出，否则停下回报
git fetch origin
git checkout --detach origin/codex/flare-warmup-r1-publish
git log --oneline -1                             # 回报这一行，应为派卡消息里写的提交
git rev-parse HEAD                               # 必须 = 派卡消息里的 40 位，否则停下
git merge-base --is-ancestor 6b9d73a04aa4197351bc10fa4d8edd11d014c224 HEAD; echo $LASTEXITCODE     # 必须 0
$C = git rev-parse HEAD
$R = "F:\PoseHub-v3\runs\2026-11-25_flare-warmup-r1-final_6b9d73a"
$P = "F:\PoseHub-v3\app-pack\r2-v26"
$V = "F:\PoseHub-v3\runs\2026-11-25_flare-warmup-r1-voice"
$W = "F:\PoseHub-v3\work\flare-warmup-r2-v26-upload"
New-Item -ItemType Directory -Force $W | Out-Null
python tools/flare-warmup-r1/publish/voice_warmup.py --check-only     # 最后一行 {"checkProblems": [], "actions": 5, "clips": 70}
```
- `$R`、`$P`、`$V` 都不应已存在（中断后续跑例外）；已存在就停下回报，不要删、不要改名。
- F 盘剩余不少于 20 GB，不够就停下回报。python 不叫 `python` 时先 `$env:PYTHON='<python.exe 路径>'`，下面的 `python` 都换成该路径；
  ffmpeg、ffprobe 在 PATH；Edge TTS（`edge_tts`）与 r2-v14 / r2-v19…r2-v22 语音时同一个 python 环境。

回报：`git log --oneline -1` 原文、merge-base 退出码、F 盘剩余 GB、`--check-only` 最后一行。

## B. 回读线上（只读，不写任何线上东西）
```powershell
python tools/flare-warmup-r1/publish/verify_warmup_media.py snapshot "$W\channels-before.json"
```
- 最后一行必须 `"ok":true`、`packs` = `{"dev":"r2-v25","beta":"r2-v25","stable":"r2-v25"}`、`r2v26Status` 404、`r2v27Status` 404、
  `r2v25Catalog` = 200 / 5942022 / `0c1529a07d6c`。它把三个指针原文存进 `$W\channels-before.json`（I 步核对用，存了就不要动它），
  并核对三个指针都与本分支 `base-r2-v25\{dev,beta,stable}-pointer.json` 原字节相同。不是 `"ok":true`：停下回报（有人动过指针，或 r2-v26 已被占用）。

回报：snapshot 最后一行。

## C. 正式渲染（6 个动作，可续跑）
```powershell
node tools/flare-warmup-r1/produce.mjs --final
```
- 与样片同一套 V5 渲染（`tools/flare2-moves-r3/v5/render-masters-v5r2.mjs`，crotchfix-v5-r2 默认开 → `compose.py --profile tools/v5/profile-v5.json`），
  输出到 `$R`（`--final` 的默认目录）。预检会确认 ① 除本分支新增文件外与基准 `db760ba` 一致、② 渲染内容与 `6b9d73a` 完全相同，不同就拒绝（退出码 1）。
  不接受 `--only`。`--final` 渲 `actions.json` 全部 6 个（5 个热身 + s-9090）。样片约 15 分钟 / 5 个，正式约 20 分钟。
- 中途断电 / 重启 / 卡死被关：重新打开 PowerShell，从 A 的 `cd` 那行起（跳过 `git checkout`，`git log -1` 仍应是同一提交；跳过「目录不应已存在」），再跑同一条命令，已完成的动作会跳过。
- Vite 报 504（某动作日志 `$R\_run\logs\<id>.log` 里有 `504` / `Outdated Optimize Dep`）：只重试一次
  `Remove-Item -Recurse -Force node_modules\.vite` 后 `node tools/flare-warmup-r1/produce.mjs --final --vite-force`；再失败停下。
- 退出码：`0` 继续；`4`（总览推送失败，成片没问题）回报 `error` 后继续；`3`（个别动作失败）先原命令重跑一次，仍是 3 就停下；`1` 停下。

回报：最后一行 JSON 里 `report` 字段原文 + `qaCommit`。

## D. 导出 18 个成片（可续跑）
用与 r2-v18（V5 发布第 C 步）、r2-v19…r2-v25 **同一个生产导出器、同一套参数**（x264 crf27 slow，720×1440 yuv420p，rgb 在上、alpha 在下；
cover 640 webp、thumbnail 192 webp、质量 80），只换输入、版本号和名单：
- 名单：`tools\flare-warmup-r1\actions.json` 里 `actions` 的 6 个 id（含 s-9090）。
- 输入：`$R\packages\<id>\v5-toon\`（与 r2-v25 的输入同名同规格）。
- 输出（共 18 个文件）：`$P\media\<id>\r2-v26\<id>.rgb-alpha.mp4`、`<id>.cover.alpha.webp`、`<id>.thumbnail.alpha.webp`
- 已存在且非空的输出跳过（中断后原命令重跑）。x264 报 malloc / 内存错误：该动作线程 1 重试一次；仍失败停下。
- 任一动作缺 `$R\packages\<id>\package.json` 或 `v5-toon` 成片：停下，回报缺了哪些。

回报：导出文件数、耗时、失败数。

## E. 语音（70 段，可续跑）
```powershell
python tools/flare-warmup-r1/publish/voice_warmup.py --render-root $R --out $V
```
- 只合成 5 个热身新动作：每个动作名称、开组要领、三句相位（中英）= 50 段 + voiceGuide 自写句 10 句（中英）= 20 段，共 70 段；
  s-9090 文字不改，语音沿用 r2-v25，不合成；共用词不合成。
- 退出码 `0` 继续；`3`（个别失败或审核不过）原命令重跑一次，仍是 3 停下回报最后一行 JSON；`1` 停下回报。

回报：最后一行 JSON 里 `report` 字段原文。

## F. 生成目录 + 本地核对 + 线上空号核对
```powershell
python tools/flare-warmup-r1/publish/build_r2_v26.py --out $P --source-commit $C --render-root $R --media-root $P --voice-root $V
python tools/flare-warmup-r1/publish/verify_warmup_media.py local  "$P\catalog.json" --media-root $P --voice-root $V
python tools/flare-warmup-r1/publish/verify_warmup_media.py absent "$P\catalog.json" --plan "$P\plan.json"
(Get-FileHash -Algorithm SHA256 "$P\catalog.json").Hash.ToLower(); (Get-Item "$P\catalog.json").Length
Test-Path "$P\channels"                          # 必须 False
```
- build 退出码 0，最后一行 `"ok":true`、`problemCount` 0、`uploadFiles` 92、`mediaFiles` 18、`voiceFiles` 70、`replaced` 1、`new` 5、`untouched` 284。
  它逐个核母帧：complete、v5-toon、profile v5、1080 / 30 fps、母帧配方 SHA = 本分支配方、裆部补丁 crotchfix-v5-r2（权重 SHA `d9cba301…`）；
  s-9090 新片不许与 r2-v25 旧片字节相同。不是 0：停下，回报 `$P\report.json` 里 `problems` 原文（前 50 条）。
- `Get-FileHash` 的值必须 = build 最后一行 `catalog.sha256`，字节数 = `catalog.bytes`；`Test-Path` 必须 `False`（没有 channels 目录）。
- verify local 退出码 0（`checked` 88 = 18 成片 + 70 语音，`failed` 0）。
- verify absent 退出码 0（`checked` 92 = 92 个对象键线上都还不存在）。不是 0：停下回报最后一行 JSON，不上传。

回报：build 最后一行 JSON；两个 verify 的最后一行 JSON；Get-FileHash 值与字节数。

## G. 本地 SDK 预检（上传前，四个 SDK 版本）
在 ugk-3d-pose-sdk 仓库建四个临时 worktree（先 `git fetch origin --tags`）：
```powershell
git worktree add --detach <T1> 036b5fcdc8bbe3e7ed13e629accf2287c3004ad8     # SDK 0.8.0（指针 min_sdk）
git worktree add --detach <T2> 85b57fda632f1f25eb94514d44e00e214cf9f7f5     # SDK 1.0.1
git worktree add --detach <T3> e23f3ba0eee763fa5fd00ac4b27ca177480a7d1b     # SDK 1.0.2
git worktree add --detach <T4> 5570c93b1fd1573f59a18611ae2ffee3b482e860     # SDK 1.0.3（= main，Flare / Hip 当前锁定）
```
把 Pose-Hub 工作树里的 `tools\flare-warmup-r1\publish\warmup_preflight_test.dart` 分别复制到四个 worktree 的 `packages\ugk_trainer_runtime\test\`，
各自 `cd` 到 `packages\ugk_trainer_runtime`，`flutter pub get`，然后（四个各跑一遍）：
```powershell
$env:WPF_PACK_DIR='F:\PoseHub-v3\app-pack\r2-v26'
$env:WPF_BASE_DIR='E:\AII-3D\3D-Pose-Hub-worktrees\human-polish-v3-20261110\tools\flare-warmup-r1\publish\base-r2-v25'
flutter test test/warmup_preflight_test.dart
```
（只读本地文件，不联网、不读不写线上指针。）四个都必须 `All tests passed`，且 `WARMUP_PREFLIGHT` 行里 `sdk` 依次 0.8.0 / 1.0.1 / 1.0.2 / 1.0.3、
`outcome` = `updated`、`localPack` = `r2-v25`、`pack` = `r2-v26`、`actions` = 290、`missingNew` = []、`untouchedFieldDiff` = 0、`otherFieldDiff` = 0、
`changedMediaFiles` = 3、`newMediaFiles` = 15、`badMediaFiles` = 0、`guideSentences` = 586、`newGuideSentences` = 10、`missingClips` = 0、`textMismatch` = 0、`problems` = []，
`catalogSha256` = F 步 Get-FileHash 的值。SDK 0.8.0 / 1.0.1 的 `events` 只有 `pack.updated`；1.0.2 / 1.0.3 多一条 `plans.update_failed`、`unrouted` = plans 地址，属正常
（预览指针带着线上 plans，本地预检不给 plans 文件；同 r2-v25 预检）。
任一不通过：停下，原样回报 `WARMUP_PREFLIGHT` 整行和报错，**不上传**。

回报：四行 `WARMUP_PREFLIGHT`（原样）。

## H. 上传（限速、可续跑、只追加）
用与 r2-v18…r2-v25 相同的上传方式，按 `$P\plan.json` 的顺序逐条处理，一次一个对象，不并发（18 个成片 + 70 段语音 + 最后 4 个 `pack/r2-v26/` 目录文件，共 92）：
- 先 HEAD/GET 该 objectKey：不存在（404）→ 上传（Content-Type 用条目里的 `contentType`），再回读核验字节数和 SHA-256 与清单一致；
- 已存在且字节数和 SHA-256 一致 → 记为通过，跳过；
- 已存在但不一致 → 停下，原样回报该 objectKey，**不覆盖**；
- objectKey 以 `pack/channels/` 开头 → 停下回报（清单里不该有）；
- HTTP 429 或 5xx：依次等 2、4、8、16、32、60 秒重试，最多 6 次；都失败就停下回报（之后按同样规则从头重跑，已传的会被跳过）；
- 网络读错误与 5xx 同样处理：HEAD/GET（含上传后的回读）遇到 IncompleteRead、连接被重置、超时、读到的字节数与 Content-Length 不符 —— 不算「不一致」，
  按同一组退避**只重读、不重传、不覆盖**；6 次都读不完整就停下回报。只有完整读到正文后字节数或 SHA-256 不符，才按「已存在但不一致」停下；
- 每个对象之间间隔 0.2 秒；日志写 `$W\upload.log`。体量几 MB，3–5 分钟。

全部上传后公网回读核对（串行、限速、带退避，只读）：
```powershell
python tools/flare-warmup-r1/publish/verify_warmup_media.py online "$P\catalog.json" --plan "$P\plan.json"
```
退出码必须 0（`checked` 113 = 新上传 92 + 抽查 6 个未改动作 18 个旧成片 + s-9090 在 r2-v25 的 3 个旧片没被动过，`failed` 0）。不是 0：停下回报最后一行 JSON。

回报：新上传数 / 已存在跳过数 / 总数；online verify 最后一行 JSON。

## I. 收尾（指针只读核对）
```powershell
python tools/flare-warmup-r1/publish/verify_warmup_media.py channels "$P\catalog.json" --before "$W\channels-before.json"
```
1. 退出码必须 0：三个指针与 B 步原文逐字相同（`packs` 都是 r2-v25）。不同：停下，原样回报，**不要改指针**。
2. `git worktree remove <T1>` … `<T4>`（只删这四个临时 SDK worktree）。
3. Pose-Hub 工作树保持在本卡提交不动；`$R`、`$V`、`$P`、`$W` 全部保留。

最终回报（话题内 @hark-sk）：「热身 r2-v26 已上传，指针未动」+ pack 名 r2-v26 + `$P\report.json` 里 `catalog.sha256` 与 `catalog.bytes` + 动作数 290
+ 上传对象数（新传 / 跳过 / 总 92）+ 失败数 + 总耗时 + channels 核对最后一行。

## 续跑规则（速查）
| 中断在 | 怎么续 |
|---|---|
| A–B | 从 A 的 `cd` 起重跑（`$W` 已存在不算错；`channels-before.json` 已存在时 snapshot 会拒绝覆盖——**不要删它**，直接进 C） |
| C | 同一条 `produce.mjs --final` 重跑，已完成的动作跳过 |
| D | 导出器原命令重跑，已存在且非空的跳过 |
| E | `voice_warmup.py` 原命令重跑，两份清单都在的动作跳过 |
| F | build 可重跑（覆盖 `$P` 里的目录文件，不碰成片）；verify 都只读 |
| G | 只读，可重跑 |
| H | 原规则从头重跑：已存在且一致的跳过，不覆盖 |

## 附：脚本与文件（本分支 `tools/flare-warmup-r1/publish/`）
| 文件 | 作用 |
|---|---|
| `build_r2_v26.py` | F 步生成 r2-v26 目录、plan.json、pointer-preview.json（不上传）；逐字段核对；不生成任何 channels |
| `voice_warmup.py` | E 步 5 个新动作语音（Edge TTS，同 r2-v22）；`--check-only` 只核文字 |
| `verify_warmup_media.py` | snapshot / --dry-run / local / absent / online / channels 核对（只读） |
| `warmup_preflight_test.dart` | G 步 SDK 本地预检（0.8.0 / 1.0.1 / 1.0.2 / 1.0.3） |
| `pack-fields.json` | 新动作目录字段草稿 |
| `REVIEW-DRAFTS.md` | 文字 / 目录草稿与待拍板点 |
| `base-r2-v25/` | 线上 r2-v25 目录两份 + dev/beta/stable 指针原字节（SHA 写死在 build / verify 里） |
| `make_fixture.py` / `test_publish.py` | 沙箱端到端自测（小样数据，不联网） |
| `gitbytes.py` | 仓库文件按 HEAD blob 原字节取（同 r2-v25） |
