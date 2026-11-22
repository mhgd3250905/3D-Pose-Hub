# 任务卡：旧动作修复 r1 正式发布 —— 正式渲染 64 个 + 导出 + 语音 + 新 pack r2-v23 + 上传 + 只切 dev（Windows 本机渲染机器人照抄）

依据：开哥 2026-11-22 11:34 同意旧动作修复 r1 正式出片、上传、发新 pack，**只切 dev 给开哥验收**；beta/stable、合并、tag、reviewed 标志都不动。
样片阶段待定点按现样片接受（相扑文案、扶头指尖、地雷杆 v5.grip 拳、耸肩幅度）。做法、红线沿用 r2-v18（`codex/v5-publish` e8a5b8f 的 `tools/v5/publish/PUBLISH-V5.md`，有切 dev）
和 r2-v22（`codex/flare2-r3-publish` 7f03532 的 `tools/flare2-moves-r3/publish/PUBLISH-FLARE2-R3.md`）。

**派卡前提（hark-sk 核对，渲染机不用管）**：卡末「待定项」已全部定（hark-sk 2026-11-22 12:13），s-9090 修改稿已用 `apply_text_proposal.py` 写进文字稿并提交推送到 `codex/legacy-fix-publish`；
派卡消息里写明该分支头提交号。A 步第 4 条语音干跑不是 `"ok":true` 就不要往下做。

只照抄下面的命令，不判断画面好坏，不改任何代码、配方、配置、文字。遇到本卡没写的情况：停下，把最后一行输出原文贴到话题里。
每做完一步（A–K）在派任务的那条飞书话题里回复并 @hark-sk，正文 = 「旧动作修复发布 第 X 步」+ 该步要求回报的内容（原样，不加评价）。
**任何一步报错或结果与本卡写的不一样，就停下，把完整报错原样回报，不要自己修、不要重试别的命令、不要回滚。**

内容（仅供记录）：r2-v23 = 线上 r2-v22（285 个动作，dev 当前指向）为基线：
- 重渲 64 个（名单 `tools/legacy-fix-publish/actions.json`）：修复 20 个（已过样片的配方）+ 裆部补丁 44 个（REPORT 裆部严重级 52 个中不在修复名单里的，同一线上配方）；
  全部 `render-masters-v5-cf2 --crotchfix r2`。只换这 64 个的 video/cover/thumbnail（新键 `media/<id>/r2-v23/`）和出处字段；修复 20 个另换配方/节奏字段。
- 改文字 3 个（s-9090 换髋版、s-butterfly 扶脚、h-sumo-pry 胸前合十；文字标未审），文字变了的讲解句新合成 18 段语音（s-9090 14 段、h-sumo-pry 2 段、s-butterfly 2 段；新键 `voice/<id>/r2-v23/`），
  没变的句子沿用旧对象。s-9090 另把目录剂量范围 `doseRange` 换成 `{sets [1,2], reps [4,12], restSeconds [0,60]}`（同 n-squat-shift，文字稿明写），类别保持 stretch；
  s-butterfly 文字稿 `sources` → lfx2、`phases.start`「握脚往前送 / Hold feet, lean in」→「扶脚往前送 / Hands on feet, lean in」：hold 类训练时不念相位句，
  但包里存有 phase.start 录音，文字与录音要一致，所以重合成 phase.start 中英 2 段；其余讲解句不变。
- 文字稿 SHA-256（语音清单 `voice-lfx-manifest.json` 的 `text.sha256` 必须与之相同，build 会核对）：
  `s-9090.json` `2be451c527ee4c396a7c3603e5d54a0d6e355a6ef965321591f2cfc9d733434b`、`h-sumo-pry.json` `7a1c67db985a485a09f7f443997efa7ea2fff6e6dd9c1d1d8acb9e69b6cb0ccd`、
  `s-butterfly.json` `d36c81ff250645ea2cccb11520776ec55e2e7ae73a1376151d993af2a0b7e425`。
- 其余 221 个动作、共用词、taxonomy、状态标志逐字节不变（脚本、核对、SDK 预检三处都查）。
- 新对象键只追加：成片 `pack/r2-v1/media/<id>/r2-v23/`、语音 `pack/r2-v1/voice/<id>/r2-v23/`、目录 `pack/r2-v23/`（4 个文件）。
  唯一覆盖写的对象是 J 步的 `pack/channels/dev.json`（回滚文件先存好）。

## 红线
- **只写 `pack/channels/dev.json` 一个指针，只在 J 步写。** `beta.json`、`stable.json` 不写、不改、不删；本卡生成的文件里也没有它们（`$P\channels\` 里只有 `dev.json` 和回滚用的 `dev.rollback.json`，后者不上传）。
- 不删除、不覆盖任何已有东西：R2 上已有对象（`pack/r2-v1/` 下所有旧成片/语音、`pack/r2-v14`…`pack/r2-v22` 目录、plans、plan-voice）一律不动；
  `F:\PoseHub-v3\runs\` 下已有母帧和成片（含旧动作修复 b1–b5v 样片目录）、`F:\PoseHub-v3\app-pack\r2-v22` 及更早目录不动。
- 不合并 PR、不推 main、不推任何分支、不打 tag、不发 Release、不改仓库代码。唯一允许的推送：D 步 `produce-final.mjs` 自己把总览图推到孤立分支 `qa/legacy-fix-r1-final`。
- 2000 / Air Flare（PR #45）不在本卡范围，不碰。
- **整机同时只跑这一个任务**：前面有渲染/上传在跑就等它跑完、回报之后再开始；本卡跑的时候有人派别的渲染/上传，回复「旧动作修复发布占用中」。
- 每一步失败就停：退出码不是本卡写的值、`"ok"` 不是 `true`、数字与本卡写的不一样，都算失败。

## A. 准备
```powershell
cd E:\AII-3D\3D-Pose-Hub-worktrees\human-polish-v3-20261110
git status --porcelain --untracked-files=no      # 必须没有输出，否则停下回报
git fetch origin
git checkout --detach origin/codex/legacy-fix-publish
git log --oneline -1                             # 回报这一行，应为派卡消息里写的提交
$C = git rev-parse HEAD
$R = "F:\PoseHub-v3\runs\2026-11-22_legacy-fix-r1-final_81e8ce3"
$P = "F:\PoseHub-v3\app-pack\r2-v23"
$V = "F:\PoseHub-v3\runs\2026-11-22_legacy-fix-r1-voice"
$W = "F:\PoseHub-v3\work\legacy-fix-r2-v23-upload"
New-Item -ItemType Directory -Force $W | Out-Null
python tools/legacy-fix-publish/voice_lfx.py --dry-run                 # 第 4 条：最后一行 "ok":true、"clips":18 才继续
```
- F 盘剩余不少于 20 GB（64 个动作母帧 + 成片包约 2 GB，留余量），不够就停下回报。
- `$R`、`$P`、`$V` 三个目录**都不应已存在**；已存在就停下回报（不要删、不要改名）。中断后续跑时例外：续跑从 D 步原命令重跑即可。
- python 不叫 `python` 时先 `$env:PYTHON='<python.exe 路径>'`，下面的 `python` 都换成该路径；ffmpeg、ffprobe 在 PATH；Edge TTS（`edge_tts`）与 r2-v22 语音时同一个 python 环境（免费，不需要账号）。

回报：`git log --oneline -1` 原文、F 盘剩余 GB、`voice_lfx.py --dry-run` 最后一行。

## B. 回读线上（只读，不写任何线上东西）
```powershell
python tools/legacy-fix-publish/verify_lfx_media.py snapshot "$W\channels-before.json"
```
- 最后一行必须 `"ok":true`：它读 dev/beta/stable 三个指针原文存进 `$W\channels-before.json`（回滚和 J 步核对用，存了就不要动它），
  并核对 ① dev 原文 = 本分支 `tools\legacy-fix-publish\base-r2-v22\dev-pointer.json`（pack r2-v22、catalog_sha256 `bcb13923…`），② `pack/r2-v23/catalog.json` 是 404。
  不是 `"ok":true`：停下回报（说明 r2-v22 之后有人动过 dev，或 r2-v23 已被占用）。
- 另读 https://media.uuugk.win/pack/r2-v22/catalog.json：应 200、5928849 字节、SHA-256 = `bcb139236691df601c63b91cf317242fb124f346c3427d30bec71e18715bf647`
  （= 本分支 `tools\legacy-fix-publish\base-r2-v22\catalog.json`）。不一样就停下回报。读正文遇到 IncompleteRead / 连接被重置 / 超时按 I 步退避规则重读。

回报：snapshot 最后一行（含三个指针的 pack）；r2-v22 目录状态码/字节数/SHA-256 前 12 位。

## C. 干跑预检（不渲染、不联网写任何东西）
```powershell
node tools/legacy-fix-publish/produce-final.mjs --dry-run
python tools/legacy-fix-publish/build_r2_v23.py --dry-run --out "$W\draft" --source-commit $C
python tools/legacy-fix-publish/verify_lfx_media.py --dry-run "$W\draft\catalog.draft.json"
```
三条最后一行都必须 `"ok":true`：
- produce-final：计划 64 个，`renderer` = `tools/v5/render-masters-v5-cf2.mjs --crotchfix r2`，`renderCommit` = `81e8ce3…`。
- build 干跑：`replaced` 64、`untouched` 221、`problemCount` 0、`stats.pendingExport` 192、`stats.pendingVoice` 18。
- verify 干跑：`checked` 210（= 192 成片 + 18 新语音）。
- 行尾（2026-11-22 修复，仅供记录）：本仓库 `* text=auto`，Windows 检出的 `.js` spec 是 CRLF。produce-final 的样片一致核对按 git blob 号比（`HEAD:<f>` 对 `<样片提交>:<f>`），
  裆部配方 SHA、权重 SHA、文字稿 SHA、base-r2-v22 夹具与 dev 指针原字节一律按 `HEAD` 的 blob 原字节算（`tools/legacy-fix-publish/gitbytes.py`），与检出行尾无关；
  spec 的 `specSha256Lf` 本来就去 `\r` 算。成片、语音等二进制文件仍逐字节读文件。所以工作区必须干净（A 步 `git status` 没有输出），否则这几步会报「工作区与 HEAD 不同」。
  不需要改 `core.autocrlf`、不需要重新检出。

回报：三条最后一行（produce-final 的 `plan` 很长，只贴 `ok`、`renderCommit`、`renderer`、`report`）。

## D. 正式渲染（64 个，可续跑）
```powershell
node tools/legacy-fix-publish/produce-final.mjs
```
- 与样片同一套 V5 渲染（`render-masters-v5-cf2.mjs --crotchfix r2` → `compose.py --profile tools/v5/profile-v5.json`），输出到 `$R`（默认目录）。
  预检会确认：① 除本分支新增文件外与基准 6ac5b21 一致；② 渲染内容与 b5v 样片提交 `81e8ce3`（`RENDER`）相同；③ 修复 20 个的配方与 spec 与各自样片卡渲染的逐字节相同；
  ④ 裆部 44 个的配方 = 线上 r2-v22 记录的配方；⑤ crotchfix-v5-r2 权重 SHA 不变。任一不符退出码 1。不接受 `--only`。
- 单动作约 2–3 分钟（样片实测 131–264 s），64 个约 3 小时。单动作 25 分钟超时 / 6 分钟无输出判卡死，被杀后自动重试一次。
- 中途断电/重启/卡死被关：重新打开 PowerShell，从 A 的 `cd` 那行起（跳过 `git checkout`，`git log -1` 仍应是同一提交；跳过「目录不应已存在」那条），再跑同一条命令，已完成的动作会跳过。
- Vite 报 504（某动作日志 `$R\_run\logs\<id>.log` 里有 `504` / `Outdated Optimize Dep`）：只重试一次
  `Remove-Item -Recurse -Force node_modules\.vite` 后 `node tools/legacy-fix-publish/produce-final.mjs --vite-force`；再失败停下。
- 退出码：`0` 继续；`4`（总览推送失败，成片没问题）回报 `error` 后继续；`3`（个别动作失败）先原命令重跑一次，仍是 3 就停下；`1` 停下。

回报：最后一行 JSON 里 `report` 字段原文。

## E. 导出 192 个成片（可续跑）
用与 r2-v18（V5 发布第 C 步）、r2-v19…r2-v22（第 D 步）**同一个生产导出器、同一套参数**（x264 crf27 slow，720×1440 yuv420p，rgb 在上、alpha 在下；
cover 640 webp、thumbnail 192 webp、质量 80），只换输入、版本号和名单：
- 名单：`tools\legacy-fix-publish\actions.json` 里 `renderOrder` 的 64 个 id。
- 输入：`$R\packages\<id>\v5-toon\`（与 r2-v18 的 V5 输入同名同规格）。
- 输出（共 192 个文件）：
  - `$P\media\<id>\r2-v23\<id>.rgb-alpha.mp4`
  - `$P\media\<id>\r2-v23\<id>.cover.alpha.webp`
  - `$P\media\<id>\r2-v23\<id>.thumbnail.alpha.webp`
- 已存在且非空的输出跳过（中断后原命令重跑）。x264 报 malloc/内存错误：该动作线程 1 重试一次；仍失败停下。
- 任一动作缺 `$R\packages\<id>\package.json` 或 `v5-toon` 成片：停下，回报缺了哪些。

回报：导出文件数、耗时、失败数。

## F. 语音（18 段，可续跑）
```powershell
python tools/legacy-fix-publish/voice_lfx.py --out $V
```
- 只合成文字变了的句子：s-9090 动作名、开组要领、三句相位、voiceGuide 自写句 2 句（中英）= 14 段；h-sumo-pry 开组要领（中英）= 2 段；s-butterfly 起始相位句 phase.start（中英）= 2 段；共 18 段。共用词、其余句子不合成（沿用 r2-v22 线上对象）。
  s-9090 r2-v22 的 3 句旧自写句（中英共 6 段 g.set.1–3）从目录去掉（对象不删）。沙箱已按定稿文字真合成一遍 18 段，审核全过（不上传）。
- 退出码 `0` 继续；`3`（个别失败或审核不过）原命令重跑一次，仍是 3 停下回报最后一行 JSON；`1` 停下回报。

回报：最后一行 JSON 里 `report` 字段原文。

## G. 生成目录 + 本地核对 + 线上空号核对
```powershell
python tools/legacy-fix-publish/build_r2_v23.py --out $P --source-commit $C --render-root $R --media-root $P --voice-root $V
python tools/legacy-fix-publish/verify_lfx_media.py local  "$P\catalog.json" --media-root $P --voice-root $V
python tools/legacy-fix-publish/verify_lfx_media.py absent "$P\catalog.json" --plan "$P\plan.json"
(Get-FileHash -Algorithm SHA256 "$P\catalog.json").Hash.ToLower(); (Get-Item "$P\catalog.json").Length
Get-Content "$P\channels\dev.json"
```
- build 退出码 0，最后一行 `"ok":true`、`problemCount` 0、`uploadFiles` 214（= 192 成片 + 18 语音 + 4 目录文件）、`mediaFiles` 192、`voiceFiles` 18、`untouched` 221。
  不是：停下，回报 `$P\report.json` 里 `problems` 原文（前 50 条）。
- `$P\channels\` 里只能有 `dev.json` 和 `dev.rollback.json` 两个文件；多了任何文件（尤其 beta/stable）就停下回报。
- **catalog SHA 怎么来、怎么核**：build 把目录写成 `$P\catalog.json`（UTF-8、indent 1、末尾换行），它的 SHA-256 与字节数同时写进 `$P\report.json` 的 `catalog`、
  `$P\channels\dev.json` 的 `catalog_sha256` / `catalog_bytes`、`$P\plan.json` 里 `pack/r2-v23/catalog.json` 那一条。
  上面 `Get-FileHash` 打出的值必须与 `dev.json` 里 `catalog_sha256` 完全相同、字节数与 `catalog_bytes` 相同；不同就停下回报。
  上传后 I 步 online 核对会再从公网回读 `pack/r2-v23/catalog.json` 比 SHA；J 步 SDK 线上预检里 SDK 自己再按指针里的 SHA 校验一次。
- verify local 退出码 0（`checked` 210、`failed` 0）。
- verify absent 退出码 0（`checked` 214 = 214 个对象键线上都还不存在）。不是 0：停下回报最后一行 JSON，不上传。

回报：build 最后一行 JSON；两个 verify 的最后一行 JSON；Get-FileHash 值与字节数；`dev.json` 全文。

## H. 本地 SDK 预检（上传前，两个 SDK 版本）
在 ugk-3d-pose-sdk 仓库建两个临时 worktree（先 `git fetch origin`）：
- `<T1>` = `036b5fcdc8bbe3e7ed13e629accf2287c3004ad8`（SDK 0.8.0 = dev 指针 min_sdk）
- `<T2>` = `85b57fda632f1f25eb94514d44e00e214cf9f7f5`（SDK 1.0.1，tag ugk_trainer-v1.0.1，Hip/Flare 当前锁定）
```powershell
git worktree add --detach <T1> 036b5fcdc8bbe3e7ed13e629accf2287c3004ad8
git worktree add --detach <T2> 85b57fda632f1f25eb94514d44e00e214cf9f7f5
```
把 Pose-Hub 工作树里的 `tools\legacy-fix-publish\lfx_preflight_test.dart` 分别复制到 `<T1>\packages\ugk_trainer_runtime\test\` 和 `<T2>\packages\ugk_trainer_runtime\test\`，
各自 `cd` 到 `packages\ugk_trainer_runtime`，`flutter pub get`，然后：
```powershell
$env:LPF_MODE='local'; $env:LPF_PACK_DIR='F:\PoseHub-v3\app-pack\r2-v23'
$env:LPF_BASE_DIR='E:\AII-3D\3D-Pose-Hub-worktrees\human-polish-v3-20261110\tools\legacy-fix-publish\base-r2-v22'
flutter test test/lfx_preflight_test.dart
```
（只读本地文件，不联网、不读不写线上指针。）两个都必须 `All tests passed`，且 `LFX_PREFLIGHT` 行里 `outcome` = `updated`、`localPack` = `r2-v22`、`pack` = `r2-v23`、
`actions` = 285、`untouchedFieldDiff` = 0、`otherFieldDiff` = 0、`changedMediaFiles` = 192、`badMediaFiles` = 0、`missingClips` = 0、`textMismatch` = 0、`guideSentences` = 576、`problems` = []。
任一不通过：停下，原样回报 `LFX_PREFLIGHT` 整行和报错，**不上传**。临时 worktree 先留着，J 步还要用。

回报：两行 `LFX_PREFLIGHT`（原样）。

## I. 上传（限速、可续跑、只追加）
用与 r2-v18…r2-v22 相同的上传方式，按 `$P\plan.json` 的顺序逐条处理，一次一个对象，不并发（192 个成片 + 18 段语音 + 最后 4 个 `pack/r2-v23/` 目录文件，共 214）：
- 先 HEAD/GET 该 objectKey：不存在（404）→ 上传（Content-Type 用条目里的 `contentType`），再回读核验字节数和 SHA-256 与清单一致；
- 已存在且字节数和 SHA-256 一致 → 记为通过，跳过；
- 已存在但不一致 → 停下，原样回报该 objectKey，**不覆盖**；
- objectKey 以 `pack/channels/` 开头 → 停下回报（清单里不该有）；
- HTTP 429 或 5xx：依次等 2、4、8、16、32、60 秒重试，最多 6 次；都失败就停下回报（之后按同样规则从头重跑，已传的会被跳过）；
- 网络读错误与 5xx 同样处理：HEAD/GET（含上传后的回读）遇到 IncompleteRead、连接被重置、超时、读到的字节数与 Content-Length 不符 —— 不算「不一致」，按同一组退避**只重读、不重传、不覆盖**；
  6 次都读不完整就停下回报。只有完整读到正文后字节数或 SHA-256 不符，才按「已存在但不一致」停下；
- 每个对象之间间隔 0.2 秒；日志写 `$W\upload.log`。

全部上传后公网回读核对（串行、限速、带退避，只读）：
```powershell
python tools/legacy-fix-publish/verify_lfx_media.py online "$P\catalog.json" --plan "$P\plan.json"
```
退出码必须 0（`checked` 235 = 新上传 214 + 抽查 6 个未改动作的 18 个旧成片 + 1 个被换片动作在 r2-v22 的 3 个旧片，`failed` 0）。不是 0：停下回报最后一行 JSON，**不切指针**。

回报：新上传数 / 已存在跳过数 / 总数；online verify 最后一行 JSON。

## J. 只切 dev
1. 回滚文件：`Copy-Item "$P\channels\dev.rollback.json" "$W\pointer-rollback.json"`。它 = B 步读到的线上 dev 原字节（r2-v22），回滚 = 把这个文件原样写回 `pack/channels/dev.json`。
   核对：`$W\pointer-rollback.json` 的内容必须与 `$W\channels-before.json` 里 `dev` 那一项逐字相同，不同就停下回报，不切。
2. 只写一个对象：`pack/channels/dev.json`，内容原样用 `$P\channels\dev.json`（字节不改，Content-Type `application/json`），与 r2-v18 切 dev 时相同的方式。
   **不写 beta.json、stable.json。**
3. 回读核对（只读）：
```powershell
python tools/legacy-fix-publish/verify_lfx_media.py channels "$P\catalog.json" --before "$W\channels-before.json"
```
   退出码 0：dev = `$P\channels\dev.json` 原字节（pack r2-v23）；beta、stable 与 B 步读到的原文完全相同。
4. 线上 SDK 预检，在 H 步两个 worktree 里各跑一遍（共 2 遍）：
```powershell
$env:LPF_MODE='online'; $env:LPF_CHANNEL='dev'
$env:LPF_BASE_DIR='E:\AII-3D\3D-Pose-Hub-worktrees\human-polish-v3-20261110\tools\legacy-fix-publish\base-r2-v22'
flutter test test/lfx_preflight_test.dart
```
   两遍都必须 `All tests passed`、`outcome` = `updated`、`pack` = `r2-v23`，其余数字与 H 步相同。

3、4 任一不通过：停下，原样回报；dev 保持现状，**不要自己回滚**（hark-sk 决定是否用 `$W\pointer-rollback.json` 回滚）。

回报：channels 核对最后一行 JSON；两行 `LFX_PREFLIGHT`；`$W\pointer-rollback.json` 路径。

## K. 收尾
1. `git worktree remove <T1>`、`git worktree remove <T2>`（只删这两个临时 SDK worktree）。
2. Pose-Hub 工作树保持在本卡提交不动；`$R`、`$V`、`$P`、`$W` 全部保留。

最终回报：「旧动作修复 r1 r2-v23 已上传，dev 已切，beta/stable 未动」+ `$P\report.json` 里 `catalog.sha256` 与 `catalog.bytes` + 三个指针回读的 pack
（dev r2-v23、beta r2-v18、stable r2-v18）+ 回滚文件路径。

---

## 附：脚本与文件（本分支 `tools/legacy-fix-publish/`）
| 文件 | 作用 |
|---|---|
| `actions.json` | 发布名单：fixed 20（配方、spec、样片卡与样片 RENDER）+ crotchOnly 44（线上配方与 SHA）、renderOrder 64、crotchfix 权重 SHA |
| `produce-final.mjs` | D 步正式渲染（= produce-b5v.mjs 流程，64 个，`--final` 固定，不收 `--only`） |
| `voice_lfx.py` | F 步只合成文字变了的句子（Edge TTS + HipLab 处理与审核，同 r2-v22） |
| `build_r2_v23.py` | G 步生成 r2-v23 目录、plan.json、channels/dev.json + dev.rollback.json；逐字段核对 |
| `verify_lfx_media.py` | snapshot / --dry-run / local / absent / online / channels 核对（只读） |
| `lfx_preflight_test.dart` | H/J 步 SDK 预检（本地 / 线上 dev） |
| `base-r2-v22/` | 线上 r2-v22 目录两份 + dev 指针原字节（SHA 写死在 build 里） |
| `test_publish.py` | 沙箱端到端自测（小样数据，不联网） |
| `gitbytes.py` | 仓库文本/JSON 文件按 HEAD blob 原字节取（SHA 与 Windows CRLF / LF 检出无关；核对工作区与 HEAD 只差行尾） |
| `proposals/s-9090.text-fix-draft.json` + `apply_text_proposal.py` | 待定项 1 的修改稿和写入脚本（已定、已应用；修改稿里加了 doseRange） |

## 待定项（已全部定：hark-sk 2026-11-22 12:13）
1. **已定：s-9090 采用修改稿。** `training.phases` 改一侧 go 2.2 s + hold 1.8 s（×2 = 8 s = `voiceGuide.repSeconds`）；删第 3 句提醒「每边都落稳成 90/90 再翻回去」；
   第 1 句提醒「脚跟压稳，双膝一起翻过去」→「…翻到另一侧」（去掉「过去」）；相位中文「右腿在前」「左腿在前」（英文不变）。已用 `apply_text_proposal.py` 写进
   `catalog/production/legacy-fix-r1/text/s-9090.json`（过 text.py）。新语音 18 段（s-9090 14 + h-sumo-pry 2 + s-butterfly 2），C 步 `pendingVoice` 18、H 步 `guideSentences` 576。
2. **已定：s-9090 剂量范围 `{sets [1,2], reps [4,12], restSeconds [0,60]}`**（同 n-squat-shift，盖住默认 2×6 和 Flare 计划的 4 次）。写在文字稿 `doseRange`；
   `build_r2_v23.py` 遇到文字稿明写 `doseRange` 时整体替换目录与 semantic drill 的 `doseRange`（核对默认剂量落在范围内，不进 `poseHubText`）；
   次数类默认剂量而目录没有 reps 范围现在算问题（不再只记 note）。
3. **已定：s-9090 类别保持 stretch**（目录与 semantic drill 不改；文字稿 tags.category mobility 不进目录 category，同 apply_text 先例）。
4. **已定：64 个统一按 crotchfix r2 出**（含样片为无补丁/r1 的 h-short-side-plank、deltoids-B、s-9090、h-squat、adductors-A、n-squat-shift 6 个；姿势配方与样片逐字节相同，只换裆部权重）。
5. **已定：s-butterfly 文字稿 `sources` → `drill-anim/specs/s-butterfly-lfx2.js`；`phases.start`「握脚往前送 / Hold feet, lean in」→「扶脚往前送 / Hands on feet, lean in」（开哥 2026-11-22 批准，与 cue3「扶 / resting」一致）。**
   理由：lfx2 起始帧（f0，tuck=1 坐直段）两手平掌仍放在两脚上，手–同侧脚网格 4.3 / 4.6 mm（对侧脚 7.5 / 7.2 mm），不相交；与 lfx1 比只改手的高度与指向，
   没有离开脚（b5s 审计 `s-butterfly@lfx2` f0）。hold 类训练时不念相位句，但包里的 phase.start 录音要与文字一致，重合成中英 2 段（沙箱实测审核通过）；其余讲解句不变。
