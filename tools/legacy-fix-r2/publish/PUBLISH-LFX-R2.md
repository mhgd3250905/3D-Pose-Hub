# 任务卡：旧动作修复 r2 正式发布 —— 正式渲染 139 个 + 总览停顿 + 导出 + 新 pack r2-v24 + 上传 + 只切 dev（Windows 本机渲染机器人照抄）

依据：hark-sk 2026-11-23 21:50 派单「准备发布分支和渲染卡」。**本卡写成时没有任何执行批准**：正式渲染、上传、发 pack、切 dev 都要开哥批准后由 hark-sk 派卡。
做法、红线照抄 r1（`codex/legacy-fix-publish` 69e9cd27 的 `tools/legacy-fix-publish/PUBLISH-LFX-R1.md`，r2-v23），只换名单、版本号和渲染器。
hark-sk 2026-11-23 22:15 定法：名单加 erectors-B（关补丁）、t-seated-straddle-lift-1leg（r2s-straddle1）；**D 步后加停顿点**（总览推 `qa/legacy-fix-r2-publish`，@hark-sk 等放行）；SDK 预检三个版本（0.8.0 / 1.0.1 / 1.0.2）。

**派卡前提（hark-sk 核对，渲染机不用管）**：开哥已批准 r2 正式出片 / 上传 / 发 r2-v24 / 只切 dev；派卡消息里写明 `codex/legacy-fix-r2-publish` 的分支头提交号。
A 步第 5 条语音核对不是 `"ok":true`、`"clips":0` 就不要往下做。

只照抄下面的命令，不判断画面好坏，不改任何代码、配方、配置、文字。遇到本卡没写的情况：停下，把最后一行输出原文贴到话题里。
每做完一步（A–K）在派任务的那条飞书话题里回复并 @hark-sk，正文 = 「旧动作修复 r2 发布 第 X 步」+ 该步要求回报的内容（原样，不加评价）。
**任何一步报错或结果与本卡写的不一样，就停下，把完整报错原样回报，不要自己修、不要重试别的命令、不要回滚。**

## 固定值（仅供核对）
| 项 | 值 |
|---|---|
| 发布分支 | `codex/legacy-fix-r2-publish`（从 `codex/legacy-fix-r2-int` @ 57711729 开出；之后只在 `tools/legacy-fix-r2/publish/` 下加文件） |
| RENDER（渲染内容提交，卡与渲染脚本都固定在它上） | `db7454de2825ddf849d9cf768fe0d673c0aa0374`（= int 样片卡 RENDER `26ebc791` 的渲染内容 + 本目录发布工具；预检两样都核）。22:15 改名单 / 停顿点只动了 `tools/legacy-fix-r2/publish/`（渲染器不读），渲染内容与 db7454d 逐字节相同，RENDER 沿用不重固定；两个新动作的配方、spec、补丁权重在 db7454d 和 int 卡 26ebc79 里都已有 |
| 基准（未动动作） | main `6914afb9`（含 r2-v23 上线 PR #46 b61e5676） |
| 线上基线 | `pack/r2-v23`：catalog.json 5,933,097 B、SHA-256 `2d917caf4bdd4db33162ece69aceb238be311eaa27b851afba3b4a2e3db51b6d`；dev / beta / stable 三个指针都指向它（2026-11-23 21:5x 只读核过） |
| QA 总览分支 | `qa/legacy-fix-r2-publish`（孤立分支，D 步脚本自己推；每页最多 24 个动作，`overview-01.jpg`…`overview-06.jpg` + `README.md` 索引） |
| 新 pack | `r2-v24`（2026-11-23 核过 `pack/r2-v24…r2-v26/catalog.json` 都是 404；B 步再核） |
| dev 指针 | 线上 dev 原样，只换 `pack / catalog / catalog_sha256 / catalog_bytes / published_at` 5 个键；`min_sdk` 0.8.0、`plans`（flare-plans-r2，min_sdk 1.0.2）原样保留 |

内容（仅供记录）：r2-v24 = 线上 r2-v23（285 个动作）为基线：
- 重渲 139 个（名单 `tools/legacy-fix-r2/publish/actions-r2.json`，`mk_actions.py` 从 `tools/legacy-fix-r2/CLOSEOUT-r2.md` §5 生成）= CLOSEOUT 里「已修并有样片」「已修无样片」涉及的全部动作 137 个 + hark-sk 22:15 加的 2 个（名单 `listedBy` 字段区分）：
  - fixed 89 个：有 r2 目录配方 `catalog/production/legacy-fix-r2/recipes/<id>.json`（与线上配方不同）；换配方 / 节奏 / 出处字段与成片。
  - crotchOnly 50 个：只靠裆部补丁修的，配方 = 线上 r2-v23 同一配方（SHA 相同），只换成片和出处字段，节奏必须不变：
    - 48 个默认开 r2 的 B 类（CLOSEOUT 说的「57 条只靠裆部补丁」按动作去重、扣掉同时有 A 类修复的）；
    - erectors-B：裆部补丁按动作关（`tools/v5/crotchfix-off.json`；开 r2 鼓包 10.2 → 14.2 mm，关后 10.2 mm），线上 r2-v23 是 r1 的 crotchfix r2 成片；
    - t-seated-straddle-lift-1leg：变体 r2s-straddle1（`tools/v5/crotchfix-variants.json`；鼓包 23.1 → 15.3 mm，臀部入垫 +7.6 → +1.0 mm），线上是无补丁成片。
    这两个都在 int 样片卡（RENDER `26ebc791`）出过样片，名单 `sample` 按 int 卡记录。
  - 渲染器：样片卡用过的生产渲染器；没样片的按 spec 带 `v5r2` / 线上出自 Flare 发布 → V5r2，否则 V5。V5 125 个、V5r2 14 个。不传 `--crotchfix`：
    渲染器按 `tools/v5/crotchfix-default.mjs` 解析 → r2（默认）136 个、n-seated-squeeze `r2s-squeeze`（变体名单）1 个、t-seated-straddle-lift-1leg `r2s-straddle1`（变体名单）1 个、erectors-B 关（关闭名单）1 个。
  - 46 个的 spec 出过样片（各批样片卡 b1…b4c / int；spec 与样片卡 RENDER 里逐字节相同，预检核）；其余 93 个没有最终 spec 的样片（裆部 47 + 修复 46）。
- 文字、voiceGuide、语音都不变（r2 没有文字稿目录）：0 段新语音。h-band-biceps-curl 配方 nameZh 去掉「（带握柄）」——目录 nameZh 和 name 录音在 r2-v23 里早就是「站姿踩带弹力带弯举」，不用改（`voice_lfx2.py` 核对）。
- 其余 146 个动作、共用词、taxonomy、状态标志、semantic drills 逐字节不变（脚本、核对、SDK 预检三处都查）。
- 新对象键只追加：成片 `pack/r2-v1/media/<id>/r2-v24/`（417 个）、目录 `pack/r2-v24/`（4 个文件）。唯一覆盖写的对象是 J 步的 `pack/channels/dev.json`（回滚文件先存好）。

## 红线
- **只写 `pack/channels/dev.json` 一个指针，只在 J 步写。** `beta.json`、`stable.json` 不写、不改、不删；本卡生成的文件里也没有它们（`$P\channels\` 里只有 `dev.json` 和回滚用的 `dev.rollback.json`，后者不上传）。
- 不删除、不覆盖任何已有东西：R2 上已有对象（`pack/r2-v1/` 下所有旧成片/语音、`pack/r2-v14`…`pack/r2-v23` 目录、plans、plan-voice）一律不动；
  `F:\PoseHub-v3\runs\` 下已有母帧和成片（含旧动作修复 r2 各批样片目录）、`F:\PoseHub-v3\app-pack\r2-v23` 及更早目录不动。
- 不合并 PR（#49 不动）、不推 main、不推任何分支、不打 tag、不发 Release、不改仓库代码。唯一允许的推送：D 步 `produce-final-r2.mjs` 自己把总览图推到孤立分支 `qa/legacy-fix-r2-publish`。
- **D 步后停顿点（D′）**：D 步跑完必须停下，在话题里 @hark-sk 回报总览链接；**没有 hark-sk 在话题里回复放行，不做 E 步及以后任何一步**（导出、生成目录、上传、切 dev）。G 步 build 不带 `--release` 会拒绝（退出码 2、不写文件），I 步前的 `verify absent` 没有放行记录也会拒绝。
- 2000 / Air Flare（PR #45）不在本卡范围，不碰。
- **整机同时只跑这一个任务**：前面有渲染/上传在跑就等它跑完、回报之后再开始；本卡跑的时候有人派别的渲染/上传，回复「旧动作修复 r2 发布占用中」。
- 每一步失败就停：退出码不是本卡写的值、`"ok"` 不是 `true`、数字与本卡写的不一样，都算失败。

## 依赖（渲染机一次性；卡里的命令不读任何沙箱路径、不设 PYTHONPATH）
1. 仓库根目录 `npm ci`（vite 等，node 22.x）。
2. Playwright 1.48.x + chromium：`npm i --no-save playwright@1.48.2; npx playwright install chromium`（chromium-1140，与历次渲染相同；`drill-anim\config.json` 按本机填，模板 `drill-anim\config.example.json`）。
3. Python 3 + numpy + Pillow：`python -m pip install numpy pillow`（compose.py / batch-sheet.py；ffprobe 给 build 用）。不需要 edge_tts（本次没有语音合成）。
4. ffmpeg、ffprobe 在 PATH 上。H/J 步：Flutter（与 r2-v23 H 步同一套）。
python 不叫 `python` 时先 `$env:PYTHON='<python.exe 路径>'`，下面的 `python` 都换成该路径。

## A. 准备
```powershell
cd E:\AII-3D\3D-Pose-Hub-worktrees\human-polish-v3-20261110
git status --porcelain --untracked-files=no      # 必须没有输出，否则停下回报
git fetch origin
git checkout --detach origin/codex/legacy-fix-r2-publish
git log --oneline -1                             # 回报这一行，应为派卡消息里写的提交
git merge-base --is-ancestor db7454de2825ddf849d9cf768fe0d673c0aa0374 HEAD; echo $LASTEXITCODE     # 必须 0
$C = git rev-parse HEAD
$R = "F:\PoseHub-v3\runs\2026-11-23_legacy-fix-r2-final_db7454d"
$P = "F:\PoseHub-v3\app-pack\r2-v24"
$W = "F:\PoseHub-v3\work\legacy-fix-r2-v24-upload"
New-Item -ItemType Directory -Force $W | Out-Null
python tools/legacy-fix-r2/publish/voice_lfx2.py --dry-run          # 第 5 条：最后一行 "ok":true、"clips":0、"textMismatch":0、"missingClips":0 才继续
```
- F 盘剩余不少于 30 GB（139 个动作母帧 + 成片包约 4.5 GB，留余量），不够就停下回报。
- `$R`、`$P` 两个目录**都不应已存在**；已存在就停下回报（不要删、不要改名）。中断后续跑时例外：续跑从 D 步原命令重跑即可。

回报：`git log --oneline -1` 原文、`merge-base` 退出码、F 盘剩余 GB、`voice_lfx2.py --dry-run` 最后一行里的 `ok`、`clips`、`checkedSentences`、`report`。

## B. 回读线上（只读，不写任何线上东西）
```powershell
python tools/legacy-fix-r2/publish/verify_lfx2_media.py snapshot "$W\channels-before.json"
```
- 最后一行必须 `"ok":true`：它读 dev/beta/stable 三个指针原文存进 `$W\channels-before.json`（回滚和 J 步核对用，存了就不要动它），
  并核对 ① dev 原文 = 本分支 `tools\legacy-fix-r2\publish\base-r2-v23\dev-pointer.json`（pack r2-v23、catalog_sha256 `2d917caf…`、带 plans），② `pack/r2-v24/catalog.json` 是 404。
  不是 `"ok":true`：停下回报（说明 r2-v23 之后有人动过 dev，或 r2-v24 已被占用）。`packs` 应为 dev/beta/stable 都是 r2-v23。
- 另读 https://media.uuugk.win/pack/r2-v23/catalog.json：应 200、5933097 字节、SHA-256 = `2d917caf4bdd4db33162ece69aceb238be311eaa27b851afba3b4a2e3db51b6d`
  （= 本分支 `tools\legacy-fix-r2\publish\base-r2-v23\catalog.json`）。不一样就停下回报。读正文遇到 IncompleteRead / 连接被重置 / 超时按 I 步退避规则重读。

回报：snapshot 最后一行（含三个指针的 pack）；r2-v23 目录状态码/字节数/SHA-256 前 12 位。

## C. 干跑预检（不渲染、不联网写任何东西）
```powershell
node tools/legacy-fix-r2/publish/produce-final-r2.mjs --dry-run
python tools/legacy-fix-r2/publish/build_r2_v24.py --dry-run --out "$W\draft" --source-commit $C
python tools/legacy-fix-r2/publish/verify_lfx2_media.py --dry-run "$W\draft\catalog.draft.json"
```
三条最后一行都必须 `"ok":true`：
- produce-final：`renderCommit` = `db7454de…`、`intRender` = `26ebc791…`、`total` 139、`kinds` = `fixed 89，crotchOnly 50`、
  `renderers` = `tools/v5/render-masters-v5.mjs 125，tools/flare2-moves-r3/v5/render-masters-v5r2.mjs 14`、
  `crotchFix` = `r2/default 136，r2s-squeeze/variant-list 1，off/off-list 1，r2s-straddle1/variant-list 1`、`qaBranch` = `qa/legacy-fix-r2-publish`、`overviewPages` 6、`pythonDeps.ok` true。
  预检核：工作区干净；除本分支新增文件外与基准 6914afb 一致；渲染内容 = RENDER db7454d 且 = int 样片卡 26ebc79；139 个配方 HEAD blob SHA = 名单；
  crotchOnly 配方 = 线上 r2-v23 记录的配方；46 个有样片动作的 spec 与样片卡 RENDER 里 blob 相同；渲染器解析出的裆部补丁版本 / 权重 SHA = 名单（erectors-B 关、两个变体）；带 v5r2 的 spec 走 V5r2。
- build 干跑：`replaced` 139、`untouched` 146、`fixed` 89、`crotchOnly` 50、`problemCount` 0、`stats.pendingExport` 417。
- verify 干跑：`checked` 417（= 417 成片，没有新语音）。
- 行尾：同 r1（`* text=auto`，Windows 检出 `.js` 是 CRLF）。所有仓库文件的 SHA 与样片一致核对都按 git blob（`HEAD:<f>`），与检出行尾无关；工作区必须干净（A 步 `git status` 没有输出）。

回报：三条最后一行（produce-final 的 `plan` 很长，只贴 `ok`、`renderCommit`、`intRender`、`total`、`kinds`、`renderers`、`crotchFix`、`qaBranch`、`overviewPages`、`report`）。

## D. 正式渲染（139 个，可续跑）
```powershell
node tools/legacy-fix-r2/publish/produce-final-r2.mjs
```
- 每个动作用名单里的生产渲染器（`render-masters-v5.mjs` 或 `render-masters-v5r2.mjs`，不传 `--crotchfix`）→ `compose.py --profile tools/v5/profile-v5.json`，输出到 `$R`（默认目录）。
  预检同 C 步，任一不符退出码 1。不接受 `--only`。
- 单动作约 2–3 分钟，139 个约 5–7 小时。单动作 25 分钟超时 / 6 分钟无输出判卡死，被杀后自动重试一次。
- 中途断电/重启/卡死被关：重新打开 PowerShell，从 A 的 `cd` 那行起（跳过 `git checkout`，`git log -1` 仍应是同一提交；跳过「目录不应已存在」那条），再跑同一条命令，已完成的动作会跳过。
- Vite 报 504（某动作日志 `$R\_run\logs\<id>.log` 里有 `504` / `Outdated Optimize Dep`）：只重试一次
  `Remove-Item -Recurse -Force node_modules\.vite` 后 `node tools/legacy-fix-r2/publish/produce-final-r2.mjs --vite-force`；再失败停下。
- 渲染跑完后脚本自己出总览：按渲染顺序每页最多 24 个动作（139 个 = 6 页：`overview-01.jpg` 1–24 … `overview-06.jpg` 121–139，每行 light start/peak/end + dark cover，
  缺的动作标红 `FAILED / missing`），连同索引 `README.md` 推到孤立分支 `qa/legacy-fix-r2-publish`。
- 退出码：`0` 进入 D′；`4`（总览推送失败，成片没问题）跑一次 `node tools/legacy-fix-r2/publish/produce-final-r2.mjs --overview-only`（不渲染，只重出总览并推送），
  仍是 4 就停下回报 `error`；`3`（个别动作失败）先原命令重跑一次，仍是 3 就停下；`1` 停下。

回报：最后一行 JSON 里 `report` 字段原文（含总览索引和 6 页链接）、`stage`（应为 `awaiting-release`）。

## D′. 停顿点：等 hark-sk 放行（必须停）
- D 步退出码 0（或 `--overview-only` 补推后 0）、`stage` = `awaiting-release` 后，在话题里回复并 @hark-sk：
  「旧动作修复 r2 发布 D 步完成，等放行」+ `report` 原文（总览索引 `https://github.com/mhgd3250905/3D-Pose-Hub/blob/qa/legacy-fix-r2-publish/README.md` + 6 页链接）。
- **然后停下，不做 E 步及以后任何一步。** 只有 hark-sk 在该话题里明确回复放行（如「r2 发布放行」）才继续；回复要求重渲 / 改名单 / 不发，就照原样停着回报，不要自己处理。
- 等待期间要重看或补推总览：`node tools/legacy-fix-r2/publish/produce-final-r2.mjs --overview-only`（不渲染、不起 Vite、只读 `$R` 里已完成的成片包）。
- 放行后先记下放行回复：`$REL = "<hark-sk 放行回复的时间（北京时间）+ 原文>"`，G 步 build 要用；之后从 E 步继续。

## E. 导出 417 个成片（可续跑，D′ 放行后）
用与 r2-v18（V5 发布第 C 步）、r2-v19…r2-v23（第 D/E 步）**同一个生产导出器、同一套参数**（x264 crf27 slow，720×1440 yuv420p，rgb 在上、alpha 在下；
cover 640 webp、thumbnail 192 webp、质量 80），只换输入、版本号和名单：
- 名单：`tools\legacy-fix-r2\publish\actions-r2.json` 里 `renderOrder` 的 139 个 id。
- 输入：`$R\packages\<id>\v5-toon\`（与 r2-v23 的输入同名同规格）。
- 输出（共 417 个文件）：
  - `$P\media\<id>\r2-v24\<id>.rgb-alpha.mp4`
  - `$P\media\<id>\r2-v24\<id>.cover.alpha.webp`
  - `$P\media\<id>\r2-v24\<id>.thumbnail.alpha.webp`
- 已存在且非空的输出跳过（中断后原命令重跑）。x264 报 malloc/内存错误：该动作线程 1 重试一次；仍失败停下。
- 任一动作缺 `$R\packages\<id>\package.json` 或 `v5-toon` 成片：停下，回报缺了哪些。

回报：导出文件数、耗时、失败数。

## F. 语音
本次没有文字改动，**不合成任何语音**（A 步 `voice_lfx2.py --dry-run` 已确认 `clips` 0）。本步只回报「无新语音」。

## G. 生成目录 + 本地核对 + 线上空号核对
```powershell
python tools/legacy-fix-r2/publish/build_r2_v24.py --out $P --source-commit $C --render-root $R --media-root $P --release $REL
python tools/legacy-fix-r2/publish/verify_lfx2_media.py local  "$P\catalog.json" --media-root $P
python tools/legacy-fix-r2/publish/verify_lfx2_media.py absent "$P\catalog.json" --plan "$P\plan.json"
(Get-FileHash -Algorithm SHA256 "$P\catalog.json").Hash.ToLower(); (Get-Item "$P\catalog.json").Length
Get-Content "$P\channels\dev.json"
```
- build 退出码 0，最后一行 `"ok":true`、`problemCount` 0、`release.text` = D′ 记下的放行回复、`uploadFiles` 421（= 417 成片 + 4 目录文件）、`mediaFiles` 417、`voiceFiles` 0、`untouched` 146。
  退出码 2 + `awaitingRelease`：没带 `--release`（$REL 为空）——停下，回到 D′。
  它逐个核母帧：complete、皮肤 v5-toon、profile v5、母帧配方 SHA = 名单配方、裆部补丁版本与权重 SHA = 名单（n-seated-squeeze 必须 r2s-squeeze、t-seated-straddle-lift-1leg 必须 r2s-straddle1、erectors-B 必须关）、crotchOnly 的 fps/时长/循环帧数与 r2-v23 相同。
  不是：停下，回报 `$P\report.json` 里 `problems` 原文（前 50 条）。
- `$P\channels\` 里只能有 `dev.json` 和 `dev.rollback.json` 两个文件；多了任何文件（尤其 beta/stable）就停下回报。
- **catalog SHA 怎么来、怎么核**（同 r1）：build 把目录写成 `$P\catalog.json`（UTF-8、indent 1、末尾换行），它的 SHA-256 与字节数同时写进 `$P\report.json` 的 `catalog`、
  `$P\channels\dev.json` 的 `catalog_sha256` / `catalog_bytes`、`$P\plan.json` 里 `pack/r2-v24/catalog.json` 那一条。
  上面 `Get-FileHash` 打出的值必须与 `dev.json` 里 `catalog_sha256` 完全相同、字节数与 `catalog_bytes` 相同；不同就停下回报。
  `dev.json` 里 `min_sdk` 必须仍是 `0.8.0`、`plans` 必须与 `base-r2-v23\dev-pointer.json` 的 `plans` 逐字相同（build 已核，这里目视再看一眼）。
- verify local 退出码 0（`checked` 417、`failed` 0）。
- verify absent 退出码 0（`checked` 421 = 421 个对象键线上都还不存在；它也核 `$P\report.json` 里有放行记录）。不是 0：停下回报最后一行 JSON，不上传。

回报：build 最后一行 JSON；两个 verify 的最后一行 JSON；Get-FileHash 值与字节数；`dev.json` 全文。

## H. 本地 SDK 预检（上传前，三个 SDK 版本）
在 ugk-3d-pose-sdk 仓库建三个临时 worktree（先 `git fetch origin --tags`）：
- `<T1>` = `036b5fcdc8bbe3e7ed13e629accf2287c3004ad8`（SDK 0.8.0 = dev 指针 min_sdk）
- `<T2>` = `85b57fda632f1f25eb94514d44e00e214cf9f7f5`（SDK 1.0.1，tag `ugk_trainer-v1.0.1`；线上 Hip 旧版还在用）
- `<T3>` = `e23f3ba0eee763fa5fd00ac4b27ca177480a7d1b`（SDK 1.0.2，tag `ugk_trainer-v1.0.2`，内置 r2-v23 + 渠道 plans）
```powershell
git worktree add --detach <T1> 036b5fcdc8bbe3e7ed13e629accf2287c3004ad8
git worktree add --detach <T2> 85b57fda632f1f25eb94514d44e00e214cf9f7f5
git worktree add --detach <T3> e23f3ba0eee763fa5fd00ac4b27ca177480a7d1b
```
把 Pose-Hub 工作树里的 `tools\legacy-fix-r2\publish\lfx2_preflight_test.dart` 分别复制到 `<T1>`、`<T2>`、`<T3>` 的 `packages\ugk_trainer_runtime\test\`，
各自 `cd` 到 `packages\ugk_trainer_runtime`，`flutter pub get`，然后（三个各跑一遍，共 3 遍）：
```powershell
$env:LPF_MODE='local'; $env:LPF_PACK_DIR='F:\PoseHub-v3\app-pack\r2-v24'
$env:LPF_BASE_DIR='E:\AII-3D\3D-Pose-Hub-worktrees\human-polish-v3-20261110\tools\legacy-fix-r2\publish\base-r2-v23'
flutter test test/lfx2_preflight_test.dart
```
（只读本地文件，不联网、不读不写线上指针；fake http 只给 dev 指针和 r2-v24 两份目录，SDK 1.0.2 去拿 plans 会失败，只记在 `unrouted` / `events` 里，不影响目录结果。）
三个都必须 `All tests passed`，且 `LFX2_PREFLIGHT` 行里 `sdk` 依次 = `0.8.0` / `1.0.1` / `1.0.2`、`outcome` = `updated`、`localPack` = `r2-v23`、`pack` = `r2-v24`、
`actions` = 285、`untouchedFieldDiff` = 0、`otherFieldDiff` = 0、`changedMediaFiles` = 417、`badMediaFiles` = 0、`missingClips` = 0、`textMismatch` = 0、`guideSentences` = 576、`problems` = []。
SDK 0.8.0 和 1.0.1 的 `events` 只有 `pack.updated`、`unrouted` 为空；本地模式下 SDK 1.0.2 的 `events` 会多一条 `plans.update_failed`、`unrouted` = plans 地址，属正常
（沙箱 2026-11-23 用 test_publish 小样包实测：三版都 `All tests passed`，数字同上）。
任一不通过：停下，原样回报 `LFX2_PREFLIGHT` 整行和报错，**不上传**。临时 worktree 先留着，J 步还要用。

回报：三行 `LFX2_PREFLIGHT`（原样）。

## I. 上传（限速、可续跑、只追加；只在 D′ 放行之后）
前提：D′ hark-sk 已放行、G 步 build 带 `--release` 且 verify absent 通过、H 步三版 SDK 都通过。缺任何一条都不上传。
用与 r2-v18…r2-v23 相同的上传方式，按 `$P\plan.json` 的顺序逐条处理，一次一个对象，不并发（417 个成片 + 最后 4 个 `pack/r2-v24/` 目录文件，共 421）：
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
python tools/legacy-fix-r2/publish/verify_lfx2_media.py online "$P\catalog.json" --plan "$P\plan.json"
```
退出码必须 0（`checked` 442 = 新上传 421 + 抽查 6 个未改动作的 18 个旧成片 + 1 个被换片动作在 r2-v23 的 3 个旧片，`failed` 0）。不是 0：停下回报最后一行 JSON，**不切指针**。

回报：新上传数 / 已存在跳过数 / 总数；online verify 最后一行 JSON。

## J. 只切 dev
1. 回滚文件：`Copy-Item "$P\channels\dev.rollback.json" "$W\pointer-rollback.json"`。它 = B 步读到的线上 dev 原字节（r2-v23），回滚 = 把这个文件原样写回 `pack/channels/dev.json`。
   核对：`$W\pointer-rollback.json` 的内容必须与 `$W\channels-before.json` 里 `dev` 那一项逐字相同，不同就停下回报，不切。
2. 只写一个对象：`pack/channels/dev.json`，内容原样用 `$P\channels\dev.json`（字节不改，Content-Type `application/json`），与 r2-v23 切 dev 时相同的方式。
   **不写 beta.json、stable.json。**
3. 回读核对（只读）：
```powershell
python tools/legacy-fix-r2/publish/verify_lfx2_media.py channels "$P\catalog.json" --before "$W\channels-before.json"
```
   退出码 0：dev = `$P\channels\dev.json` 原字节（pack r2-v24）；beta、stable 与 B 步读到的原文完全相同（仍 r2-v23）。
4. 线上 SDK 预检，在 H 步三个 worktree（0.8.0 / 1.0.1 / 1.0.2）里各跑一遍（共 3 遍）：
```powershell
$env:LPF_MODE='online'; $env:LPF_CHANNEL='dev'
$env:LPF_BASE_DIR='E:\AII-3D\3D-Pose-Hub-worktrees\human-polish-v3-20261110\tools\legacy-fix-r2\publish\base-r2-v23'
flutter test test/lfx2_preflight_test.dart
```
   三遍都必须 `All tests passed`、`outcome` = `updated`、`pack` = `r2-v24`，其余数字与 H 步相同。

3、4 任一不通过：停下，原样回报；dev 保持现状，**不要自己回滚**（hark-sk 决定是否用 `$W\pointer-rollback.json` 回滚）。

回报：channels 核对最后一行 JSON；三行 `LFX2_PREFLIGHT`；`$W\pointer-rollback.json` 路径。

## K. 收尾
1. `git worktree remove <T1>`、`git worktree remove <T2>`、`git worktree remove <T3>`（只删这三个临时 SDK worktree）。
2. Pose-Hub 工作树保持在本卡提交不动；`$R`、`$P`、`$W` 全部保留。

最终回报：「旧动作修复 r2 r2-v24 已上传，dev 已切，beta/stable 未动」+ `$P\report.json` 里 `catalog.sha256` 与 `catalog.bytes` + 三个指针回读的 pack
（dev r2-v24、beta r2-v23、stable r2-v23）+ 回滚文件路径 `F:\PoseHub-v3\work\legacy-fix-r2-v24-upload\pointer-rollback.json`。

---

## 附：停顿点怎么用（命令速查）
```powershell
node tools/legacy-fix-r2/publish/produce-final-r2.mjs                    # D：渲染 139 个 + 分页总览推 qa/legacy-fix-r2-publish，最后一行 stage=awaiting-release
node tools/legacy-fix-r2/publish/produce-final-r2.mjs --overview-only    # D / D′：不渲染，只重出总览并推送（推送失败或要重推时）
# D′：话题里 @hark-sk 贴 report（总览链接），停。hark-sk 回复放行后：
$REL = "<放行回复时间 + 原文>"
#   E 导出 → G build（--release $REL 必填，否则退出码 2）→ verify local / absent（absent 无放行记录拒绝）→ H 三版 SDK → I 上传 → J 只切 dev
```

## 附：脚本与文件（本分支 `tools/legacy-fix-r2/publish/`）
| 文件 | 作用 |
|---|---|
| `actions-r2.json` | 发布名单：139 个（kind fixed/crotchOnly、配方与 SHA、spec 与 specSha256Lf、线上配方、渲染器及理由、预期裆部补丁与权重 SHA、样片卡 / RENDER）、renderOrder、counts |
| `mk_actions.py` | 从 CLOSEOUT-r2.md §5 + base-r2-v23 + 各样片卡生成名单（渲染机不用跑；`--check` 核对名单与当前提交一致）；`EXTRA` = hark-sk 22:15 加的 2 个，`MUST_CROTCH` 核 erectors-B 关 / straddle1 / squeeze |
| `produce-final-r2.mjs` | D 步正式渲染（= produce-r2-int.mjs 流程，139 个，FINAL 固定，不收 `--only`；RENDER 固定 db7454d）+ 分页总览推 `qa/legacy-fix-r2-publish`（每页 ≤ 24）；`--overview-only` 只重出 / 补推总览不渲染；最后一行 `stage` = `awaiting-release` |
| `build_r2_v24.py` | G 步生成 r2-v24 目录、plan.json、channels/dev.json + dev.rollback.json；逐字段核对；定稿必须 `--release "<hark-sk 放行回复>"`（没有 → 退出码 2、不写文件），写进 report.json `release` |
| `verify_lfx2_media.py` | snapshot / --dry-run / local / absent / online / channels 核对（只读）；absent 要求 report.json 有放行记录 |
| `voice_lfx2.py` | A 步语音核对（只读）：名单动作讲解句与录音一致、0 段新语音、h-band-biceps-curl 名称 |
| `lfx2_preflight_test.dart` | H/J 步 SDK 预检（本地 / 线上 dev；0.8.0 / 1.0.1 / 1.0.2 三版各跑） |
| `base-r2-v23/` | 线上 r2-v23 目录两份 + dev 指针原字节（SHA 写死在 build 里） |
| `test_publish.py` | 沙箱端到端自测（小样数据，不联网） |
| `gitbytes.py` | 仓库文本/JSON 文件按 HEAD blob 原字节取（同 r1） |

## 附：需要 hark-sk / 开哥知道的（发卡前看）
1. **erectors-B 关补丁、t-seated-straddle-lift-1leg 的 r2s-straddle1 随本包上线**（hark-sk 2026-11-23 22:15 定法加入名单，各 +3 个成片）：两者不在 CLOSEOUT「已修」名单里，名单 `listedBy` 记派单。
   线上 erectors-B 现为 r1 的 crotchfix r2 成片（鼓包 14.2 mm）→ 关补丁 10.2 mm；t-seated-straddle-lift-1leg 现为无补丁成片（鼓包 23.1 mm）→ r2s-straddle1 15.3 mm、入垫 +1.0 mm。两者 int 卡出过同 spec 样片。
2. 93 个动作没有出过最终 spec 的样片（只靠裆部补丁 47 + 修复 46），修复里 hip-abductors-C、h-db-overhead-triceps-extension、h-half-kneeling-quad-stretch 出过旧版 spec 的样片、最终 spec 没出过（abs-C、h-band-pallof 的最终 spec 已在 int 卡出过）。正式渲染后看 D 步总览图。
3. t-standing-wrist-flexor-stretch 有 r2 目录配方，但 CLOSEOUT 只记「判误报」，不在名单里（线上维持 r2-v23）。
4. 32 个修复配方的 nameZh 与目录不同（配方沿用旧名），都与线上 r2-v23 配方相同、不进目录；只有 h-band-biceps-curl 是 r2 新改的，且与目录一致。
5. H / J 步 SDK 预检三版：0.8.0（036b5fc，min_sdk）、1.0.1（85b57fda，线上 Hip 旧版还在用）、1.0.2（e23f3ba0，最新 tag）。
