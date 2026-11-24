# 任务卡：vision-fix-r1 正式发布 —— 收 21 个已审样片成片包 + 总览停顿 + 导出 + 新 pack r2-v25 + 上传 + 只切 dev（Windows 本机渲染机器人照抄）

依据：hark-sk 2026-11-24 17:29 派单「准备 r2-v25 发布分支和渲染机发布卡」。**本卡写成时没有任何执行批准**：出片、上传、发 pack、切 dev 都要开哥批准后由 hark-sk 派卡。
做法、红线照抄 r2-v24（`codex/legacy-fix-r2-publish` c3ca6145 的 `tools/legacy-fix-r2/publish/PUBLISH-LFX-R2.md`），只换名单、版本号和 D 步（复用已审样片运行，不重渲，理由见下）。

**派卡前提（hark-sk 核对，渲染机不用管）**：开哥已批准 vision-fix-r1 正式出片 / 上传 / 发 r2-v25 / 只切 dev；派卡消息里写明 `codex/vision-fix-r1-publish` 的分支头提交号。
A 步第 6 条语音核对不是 `"ok":true`、`"clips":0` 就不要往下做。

只照抄下面的命令，不判断画面好坏，不改任何代码、配方、配置、文字。遇到本卡没写的情况：停下，把最后一行输出原文贴到话题里。
每做完一步（A–K）在派任务的那条飞书话题里回复并 @hark-sk，正文 = 「vision-fix-r1 发布 第 X 步」+ 该步要求回报的内容（原样，不加评价）。
**任何一步报错或结果与本卡写的不一样，就停下，把完整报错原样回报，不要自己修、不要重试别的命令、不要回滚。**

## 固定值（仅供核对）
| 项 | 值 |
|---|---|
| 发布分支 | `codex/vision-fix-r1-publish`（从 `codex/vision-fix-r1` @ `394e6691`（PR #50 头）开出；`394e6691` = `d5df52f3` + 样片调度两个提交（只加 `tools/vision-fix-r1/` 和 `sample-card.md`，渲染内容不变）；之后只在 `tools/vision-fix-r1/publish/` 下加文件） |
| 渲染内容 / toon-r6 | `d5df52f34cf57a68d21c08ec132792ce5c3c1f7f`（toon-r6.js SHA-256 `0217d8d9feccf99e055253fd1222e23a2a20ea9bac5b055a76a496f177631fff`） |
| 渲染源（逐片，名单 `source` 字段） | fixed 9 个：`d5df52f3`；toonOnly 12 个：`db7454de2825ddf849d9cf768fe0d673c0aa0374` 9 个、`81e8ce3294187902845136b7794ef5c863c3b821` 3 个（= r2-v24 里这些动作的母版归档提交，只把 toon-r6.js 换成 d5df52f 版） |
| 已审样片运行（成片包来源） | `F:\PoseHub-v3\runs\2026-11-24_vision-fix-r1_d5df52f`（调度 `545c2de825d2ea5356a7bd172c2077bde543d732`）；QA `qa/vision-fix-r1-samples` @ `25925ce7183b7878905b79dbfb3376d4f89d949f`（21/21，5220 帧，总览 SHA `fe830266…fdfc1a`） |
| 线上基线 | `pack/r2-v24`：catalog.json 5,936,416 B、SHA-256 `71d0ba0ce429ee90dcbdc329758da3bf1345b012637b84f2f3bc07adbf4a8f4f`；semantic `catalog/catalog.json` 368,631 B `16f28ec1…903c`。指针：dev → r2-v24（published_at 2026-11-24 7:46 CST），beta / stable → r2-v23（2026-11-24 17:3x 只读核过；原字节在 `base-r2-v24/{dev,beta,stable}-pointer.json`） |
| QA 总览分支 | `qa/vision-fix-r1-publish`（孤立分支，D 步脚本自己推；`overview.jpg` + `qa.json`，21 行 × 首/中/末帧） |
| 新 pack | `r2-v25`（2026-11-24 核过 `pack/r2-v25`、`r2-v26`、`r2-v27` 的 catalog.json 都是 404；B 步再核 v25/v26） |
| dev 指针 | 线上 dev 原样（r2-v24 那份），只换 `pack / catalog / catalog_sha256 / catalog_bytes / published_at` 5 个键；`min_sdk` 0.8.0、`plans` 原样保留 |
| SDK 预检 | 0.8.0 `036b5fcdc8bbe3e7ed13e629accf2287c3004ad8`；1.0.1 `85b57fda632f1f25eb94514d44e00e214cf9f7f5`（tag `ugk_trainer-v1.0.1`）；1.0.2 `e23f3ba0eee763fa5fd00ac4b27ca177480a7d1b`（tag `ugk_trainer-v1.0.2`）；1.0.3 `473a42a6ac6f7376760428ee51513892e1c7a9d9`（「Bundle Pose-Hub r2-v24 in SDK 1.0.3」，分支 `codex/bundled-pack-r2-v24`，未打 tag、未合并；分支头 `c97e01b6` 与它同一棵树） |

内容（仅供记录）：渲染 / 收包 / 导出 21 个动作；r2-v25 = 线上 r2-v24（285 个动作）原样，只换其中 20 个动作的成片（h-good-morning 改判沿用，见下「沿用」与附 6；video `rgb-alpha.mp4` + cover + thumbnail 三个文件；SDK 的透明站姿首帧由 SDK 从视频第 0 帧抽，pack 里没有单独的首帧对象）：
- fixed 9 个（`catalog/production/vision-fix-r1/recipes/*`）：h-db-rdl、h-floor-nordic-hand-reset、h-kneeling-instep-stretch、h-kneeling-thread-needle、h-sumo-pry、h-supine-bilateral-leg-raise、o-stand-quad、t-chair-support-hold、t-straight-arm-side-plank-switch。换配方 / sourceRevision / latestOverrides / rhythm（帧数时长不变，coverFrame 只在原来有这个键的 5 个动作上更新为新 peak）/ evidence 配方条目 / 出处与成片。
- toonOnly 12 个（`docs/qa/vision-fix-r1/08-library.md` 命中表）：h-chair-lat、h-dd-shoulder、h-good-morning、hip-flexors-A、obliques-A、s-seated-fold、t-lsit-tuck、t-lsit-vsit-circles、t-pike-hold、t-seated-straddle-lifts、t-straddle-hold、t-vsit。配方、rhythm 与 r2-v24 逐字相同，只换成片和出处字段。
- 逐片配方 / 渲染源 / 渲染器 / 参数 / 帧数以 `tools/vision-fix-r1/sample-plan.json` 为准（名单 `actions-vfx.json` 由 `mk_actions_vfx.py` 从它生成，`--check` 与 produce_final 预检都核对一致）。裆部补丁：r2 17 个（cf2 `--crotchfix r2` 7、relaxed-hands 配方 r2 1、db7454d V5/V5r2 默认 r2 9；权重 SHA 都是 `d9cba301…`），无补丁 4 个（h-floor-nordic-hand-reset、h-kneeling-instep-stretch、t-chair-support-hold、t-straight-arm-side-plank-switch：渲染源 d5df52f 的 V5/V5r2 没有裆部开关，与它们在 r2-v24 里的旧片同样没有补丁）。
- **沿用 1 个（`actions-vfx.json` 的 `unchanged`）：h-good-morning**。它照样在 21 个里渲染、收包、导出过，但新 toon-r6 渲染导出的 rgb-alpha / cover / thumbnail 与 r2-v24 旧片逐字节相同（2026-11-24 第一次 G 步实测），所以 r2-v25 目录里它的条目 = r2-v24 原样，不上传；build 仍核 `$R` 母帧是已审样片、`$P` 里它的 r2-v25 文件（若在）与 r2-v24 逐字节相同。换片名单 = `replaceOrder` 20 个（fixed 9 + toonOnly 11）。
- 文字、voiceGuide、语音都不变：0 段新语音（`voice_vfx.py` 核对 21 个动作 288 句）。其余 265 个动作（含沿用的 h-good-morning）、共用词、taxonomy、状态标志、semantic drills 逐字节不变（脚本、核对、SDK 预检三处都查）。
- 新对象键只追加：成片 `pack/r2-v1/media/<id>/r2-v25/`（60 个）、目录 `pack/r2-v25/`（4 个文件），共 64。唯一覆盖写的对象是 J 步的 `pack/channels/dev.json`（回滚文件先存好）。

**D 步为什么不重渲、直接收样片运行的成片包（判断依据）**：
1. `samples\<id>.720.mp4` 本身**不符合**发布规格：它是 light 底 720×720 H.264 预览（无 alpha）；r2-v24 成片是 720×1440 yuv420p H.264 rgb-alpha（rgb 在上、alpha 在下，x264 crf27 slow）+ 640×640 cover alpha webp + 192×192 thumbnail alpha webp。所以不能直接拿样片文件上传。
2. 但样片运行对每片跑的就是生产渲染本身：`render_samples.py` 用名单渲染源 + 渲染器 + 参数，`--size 1080 --frames all --profile tools/v5/profile-v5.json` 出全长母帧，再 `compose.py --profile tools/v5/profile-v5.json` 出完整成片包——与 r2-v24 的 `produce-final-r2.mjs`（同 profile、同 compose、1080 / 30 fps / 全部循环帧）同一条路。发布文件本来就是 E 步导出器从成片包 `v5-toon\` 导出的，r2-v24 也一样。
3. 帧数、fps、时长：21 片 = 名单帧数（240×19、300、360，共 5220 帧 @30 fps），与 r2-v24 目录 rhythm 相同；样片卡逐片核过 complete / 1080 / 30 fps / 帧数 / 配方 SHA / toon-r6 SHA。
4. 因此 D 步 = 从 `_attempts\<id>\<尝试>\` 里找出 light 预览 SHA = 已审 QA（25925ce7 qa.json）那一次，再逐个核母帧出处（渲染器、配方 SHA、1080/30、帧数、toon-r6 SHA、裆部补丁版本与权重 SHA、profile v5、皮肤 v5-toon），复制进 `$R`；样片目录只读。上线像素 = hark-sk 看过的样片像素，省去约 60–80 分钟重渲。
5. 任一动作找不到或核对不过（退出码 3）：停下回报；**只有 hark-sk 回复要求重渲**，才跑附录的 `--render`（同一流程写新目录，再收进 `$R`，总览重推，D′ 重新等放行）。

## 红线
- **只写 `pack/channels/dev.json` 一个指针，只在 J 步写。** `beta.json`、`stable.json` 不写、不改、不删；本卡生成的文件里也没有它们（`$P\channels\` 里只有 `dev.json` 和回滚用的 `dev.rollback.json`，后者不上传）。
- 不删除、不覆盖任何已有东西：R2 上已有对象（`pack/r2-v1/` 下所有旧成片/语音、`pack/r2-v14`…`pack/r2-v24` 目录、plans、plan-voice）一律不动；
  `F:\PoseHub-v3\runs\` 下已有目录（**含样片运行 `2026-11-24_vision-fix-r1_d5df52f`，只读**）、`F:\PoseHub-v3\app-pack\r2-v24` 及更早目录、`F:\PoseHub-v3\work\vision-fix-r1-sample-sources\`、`vision-fix-r1-samples-driver` 不动。
- 不合并 PR（#50 不动）、不推 main、不推任何分支、不打 tag、不发 Release、不改仓库代码。唯一允许的推送：D 步 `produce_final.py` 自己把总览推到孤立分支 `qa/vision-fix-r1-publish`。
- **D 步后停顿点（D′）**：D 步跑完必须停下，在话题里 @hark-sk 回报总览链接；**没有 hark-sk 在话题里回复放行，不做 E 步及以后任何一步**。G 步 build 不带 `--release` 会拒绝（退出码 2、不写文件），I 步前的 `verify absent` 没有放行记录也会拒绝。
- **整机同时只跑这一个任务**：前面有渲染/上传在跑就等它跑完、回报之后再开始；本卡跑的时候有人派别的渲染/上传，回复「vision-fix-r1 发布占用中」。
- 每一步失败就停：退出码不是本卡写的值、`"ok"` 不是 `true`、数字与本卡写的不一样，都算失败。

## 依赖（渲染机已有，与 r2-v24 相同；卡里的命令不读任何沙箱路径、不设 PYTHONPATH）
Python 3.10+ + numpy + Pillow（`produce_final.py` / `sample_qa.py`）、ffmpeg / ffprobe 在 PATH 上、git；E 步导出器与 r2-v24 相同；H / J 步 Flutter（与 r2-v24 H 步同一套）。
python 不叫 `python` 时先 `$env:PYTHON='<python.exe 路径>'`，下面的 `python` 都换成该路径。只有附录 `--render` 才需要 Node / Playwright / Chromium（样片卡那一套）。

## A. 准备
```powershell
cd E:\AII-3D\3D-Pose-Hub-worktrees\human-polish-v3-20261110
git status --porcelain --untracked-files=no      # 必须没有输出，否则停下回报
git fetch origin
git fetch --no-tags origin qa/vision-fix-r1-samples
foreach ($c in @('d5df52f34cf57a68d21c08ec132792ce5c3c1f7f','db7454de2825ddf849d9cf768fe0d673c0aa0374','81e8ce3294187902845136b7794ef5c863c3b821','545c2de825d2ea5356a7bd172c2077bde543d732','25925ce7183b7878905b79dbfb3376d4f89d949f')) { git cat-file -e "$c^{commit}"; if ($LASTEXITCODE -ne 0) { git fetch --no-tags origin $c } }
git checkout --detach origin/codex/vision-fix-r1-publish
git log --oneline -1                             # 回报这一行，应为派卡消息里写的提交
git merge-base --is-ancestor d5df52f34cf57a68d21c08ec132792ce5c3c1f7f HEAD; echo $LASTEXITCODE     # 必须 0
$C = git rev-parse HEAD
$S = "F:\PoseHub-v3\runs\2026-11-24_vision-fix-r1_d5df52f"
$R = "F:\PoseHub-v3\runs\2026-11-24_vision-fix-r1-final_d5df52f"
$P = "F:\PoseHub-v3\app-pack\r2-v25"
$W = "F:\PoseHub-v3\work\vision-fix-r1-v25-upload"
New-Item -ItemType Directory -Force $W | Out-Null
python tools/vision-fix-r1/publish/voice_vfx.py --dry-run          # 第 6 条：最后一行 "ok":true、"clips":0、"textMismatch":0、"missingClips":0 才继续
```
- `$S` 必须存在且里面有 `state.json`、`samples\`（21 个 mp4）、`_attempts\`；不在就停下回报。
- F 盘剩余不少于 10 GB（21 个成片包复制 + 导出，约 1–2 GB，留余量），不够就停下回报。
- `$R`、`$P` 两个目录**都不应已存在**；已存在就停下回报（不要删、不要改名）。中断后续跑时例外：续跑从 D 步原命令重跑即可（已收的跳过）。

回报：`git log --oneline -1` 原文、`merge-base` 退出码、F 盘剩余 GB、`voice_vfx.py --dry-run` 最后一行里的 `ok`、`clips`、`checkedSentences`（应 288）、`report`。

## B. 回读线上（只读，不写任何线上东西）
```powershell
python tools/vision-fix-r1/publish/verify_vfx_media.py snapshot "$W\channels-before.json"
```
- 最后一行必须 `"ok":true`、`packs` = `{"dev":"r2-v24","beta":"r2-v23","stable":"r2-v23"}`、`r2v25Status` 404、`r2v26Status` 404：它读 dev/beta/stable 三个指针原文存进 `$W\channels-before.json`（回滚和 J 步核对用，存了就不要动它），
  并核对三个指针都与本分支 `tools\vision-fix-r1\publish\base-r2-v24\{dev,beta,stable}-pointer.json` 原字节相同。不是 `"ok":true`：停下回报（说明 2026-11-24 17:3x 之后有人动过指针，或 r2-v25 已被占用）。
- 另读 https://media.uuugk.win/pack/r2-v24/catalog.json：应 200、5936416 字节、SHA-256 = `71d0ba0ce429ee90dcbdc329758da3bf1345b012637b84f2f3bc07adbf4a8f4f`
  （= 本分支 `tools\vision-fix-r1\publish\base-r2-v24\catalog.json`）。不一样就停下回报。读正文遇到 IncompleteRead / 连接被重置 / 超时按 I 步退避规则重读。

回报：snapshot 最后一行；r2-v24 目录状态码/字节数/SHA-256 前 12 位。

## C. 干跑预检（不收包、不联网写任何东西）
```powershell
python tools/vision-fix-r1/publish/mk_actions_vfx.py --check
python -B tools/vision-fix-r1/publish/produce_final.py --dry-run
python tools/vision-fix-r1/publish/build_r2_v25.py --dry-run --out "$W\draft" --source-commit $C
python tools/vision-fix-r1/publish/verify_vfx_media.py --dry-run "$W\draft\catalog.draft.json"
```
四条最后一行都必须 `"ok":true`：
- mk_actions --check：`counts` = `total 21、fixed 9、toonOnly 12、sources d5df52f 9 / db7454d 9 / 81e8ce3 3、frames 5220、replaced 20、unchanged 1、replacedKinds fixed 9 / toonOnly 11`（total 等是渲染名单 21 个；换片 20 个）。
- produce_final 干跑：`render` = `d5df52f3…`、`producer` = `545c2de8…`、`sampleQa` = `25925ce7…`、`total` 21、`kinds` = `fixed 9，toonOnly 12`、
  `renderers` = `render-masters-v5-cf2.mjs 7，render-masters-v5.mjs 11，render-masters-v5-relaxed-hands-r1.mjs 1，flare2-moves-r3/v5/render-masters-v5r2.mjs 2`、
  `crotchFix` = `r2/cli 7，None/absent 4，r2/recipe 1，r2/default 9`、`mode` = `adopt-sample-run`、`qaBranch` = `qa/vision-fix-r1-publish`、`pythonDeps` true、`problems` []。
  预检核：名单 = sample-plan.json（SHA `5f40468a…`）；渲染源提交都在本地；每个配方在渲染源里的 blob SHA = 名单；toon-r6 SHA；名单样片 SHA = 25925ce7 qa.json；样片总览 SHA。
- build 干跑：`replaced` 20、`untouched` 265、`unchanged` ["h-good-morning"]、`fixed` 9、`toonOnly` 11、`problemCount` 0、`stats.pendingExport` 60。
- verify 干跑：`checked` 60（= 60 成片，没有新语音）。
- 所有仓库文件的 SHA 都按 git blob（`<提交>:<f>`）算，与检出行尾无关；工作区必须干净（A 步 `git status` 没有输出）。

回报：四条最后一行（produce_final 的只贴 `ok`、`render`、`producer`、`sampleQa`、`total`、`kinds`、`renderers`、`crotchFix`、`mode`、`qaBranch`）。

## D. 收已审成片包 + 总览（不渲染，可续跑）
```powershell
python -B tools/vision-fix-r1/publish/produce_final.py
```
- 从 `$S\_attempts\<id>\<尝试>\` 里找 light 预览 SHA = 名单 `sample.sha256` 的那次尝试，核母帧出处后把 `masters\<id>\layer-manifest.json` 和整个 `packages\<id>\` 复制进 `$R`（默认目录，就是上面的 `$R`）；`$S` 只读。
  收好后把 21 个 light 预览放 `$R\samples\`，出 `$R\_qa\overview.jpg` + `qa.json`，推孤立分支 `qa/vision-fix-r1-publish`。约 5–10 分钟（主要是复制）。
- 中途断电/重启/被关：重新打开 PowerShell，从 A 的 `cd` 那行起（跳过 `git checkout`，`git log -1` 仍应是同一提交；跳过「目录不应已存在」那条），再跑同一条命令，已收好的动作会跳过。
- 退出码：`0` 进入 D′；`4`（总览推送失败，成片包没问题）跑一次 `python -B tools/vision-fix-r1/publish/produce_final.py --overview-only`，仍是 4 就停下回报 `error`；
  `3`（有动作找不到已审尝试或出处核对不过）**停下回报 `problems` 原文**，不要自己重渲；`1` 停下。

回报：最后一行 JSON 里 `report` 原文、`stage`（应为 `awaiting-release`）、`qaCommit`、`sameAsSampleOverview`（应 true：总览与已审样片总览字节相同）。

## D′. 停顿点：等 hark-sk 放行（必须停）
- D 步退出码 0（或 `--overview-only` 补推后 0）、`stage` = `awaiting-release` 后，在话题里回复并 @hark-sk：
  「vision-fix-r1 发布 D 步完成，等放行」+ `report` 原文（总览 `https://github.com/mhgd3250905/3D-Pose-Hub/blob/<qaCommit>/overview.jpg`）。
- **然后停下，不做 E 步及以后任何一步。** 只有 hark-sk 在该话题里明确回复放行（如「vision-fix-r1 发布放行」）才继续；回复要求重渲 / 改名单 / 不发，就照原样停着回报，不要自己处理。
- 放行后先记下放行回复：`$REL = "<hark-sk 放行回复的时间（北京时间）+ 原文>"`，G 步 build 要用；之后从 E 步继续。

## E. 导出 63 个成片（可续跑，D′ 放行后）
用与 r2-v18（V5 发布第 C 步）、r2-v19…r2-v24（第 D/E 步）**同一个生产导出器、同一套参数**（x264 crf27 slow，720×1440 yuv420p，rgb 在上、alpha 在下；
cover 640 webp、thumbnail 192 webp、质量 80），只换输入、版本号和名单：
- 名单：`tools\vision-fix-r1\publish\actions-vfx.json` 里 `renderOrder` 的 21 个 id。
- 输入：`$R\packages\<id>\v5-toon\`（与 r2-v24 的输入同名同规格）。
- 输出（共 63 个文件）：
  - `$P\media\<id>\r2-v25\<id>.rgb-alpha.mp4`
  - `$P\media\<id>\r2-v25\<id>.cover.alpha.webp`
  - `$P\media\<id>\r2-v25\<id>.thumbnail.alpha.webp`
- 已存在且非空的输出跳过（中断后原命令重跑）。x264 报 malloc/内存错误：该动作线程 1 重试一次；仍失败停下。约 5–10 分钟。
- h-good-morning（沿用）也照常导出：它的 3 个文件留在 `$P\media\h-good-morning\r2-v25\`，**不删**；G 步 build 拿它们核「与 r2-v24 逐字节相同」，它们不进 plan.json、不上传。
- 任一动作缺 `$R\packages\<id>\package.json` 或 `v5-toon` 成片：停下，回报缺了哪些。

回报：导出文件数、耗时、失败数。

## F. 语音
本次没有文字改动，**不合成任何语音**（A 步 `voice_vfx.py --dry-run` 已确认 `clips` 0）。本步只回报「无新语音」。

## G. 生成目录 + 本地核对 + 线上空号核对
```powershell
python tools/vision-fix-r1/publish/build_r2_v25.py --out $P --source-commit $C --render-root $R --media-root $P --release $REL
python tools/vision-fix-r1/publish/verify_vfx_media.py local  "$P\catalog.json" --media-root $P
python tools/vision-fix-r1/publish/verify_vfx_media.py absent "$P\catalog.json" --plan "$P\plan.json"
(Get-FileHash -Algorithm SHA256 "$P\catalog.json").Hash.ToLower(); (Get-Item "$P\catalog.json").Length
Get-Content "$P\channels\dev.json"
```
- build 退出码 0，最后一行 `"ok":true`、`problemCount` 0、`release.text` = D′ 记下的放行回复、`uploadFiles` 64（= 60 成片 + 4 目录文件）、`mediaFiles` 60、`voiceFiles` 0、`replaced` 20、`untouched` 265、`unchanged` ["h-good-morning"]、`sameAsPrevFrames` 6、
  `notes` 7 条（h-good-morning「3/3 个文件存在且与 r2-v24 逐字节相同」1 条 + t-lsit-tuck / t-lsit-vsit-circles / t-straddle-hold 的 cover、thumbnail「与 r2-v24 旧片字节相同（toonOnly，取帧 peak = coverFrame …）」6 条）。
  首帧放行规则：只有 toonOnly 的 cover / thumbnail、且成片包 peak = r2-v24 coverFrame 时允许与旧片字节相同（同一帧、只换描边）；视频与旧片相同、fixed 任何文件与旧片相同都拒绝。
  退出码 2 + `awaitingRelease`：没带 `--release`（$REL 为空）——停下，回到 D′。
  它逐个核母帧：complete、皮肤 v5-toon、profile v5、1080 / 30 fps、帧数 = 名单、渲染器 = 名单、母帧配方 SHA = 名单配方、toon-r6 SHA = d5df52f 版、裆部补丁版本与权重 SHA = 名单（无补丁的 4 个必须没有补丁）、toonOnly 的 fps/时长/循环帧数与 r2-v24 相同。
  不是：停下，回报 `$P\report.json` 里 `problems` 原文（前 50 条）。
- `$P\channels\` 里只能有 `dev.json` 和 `dev.rollback.json` 两个文件；多了任何文件（尤其 beta/stable）就停下回报。
- **catalog SHA 怎么来、怎么核**（同 r2-v24）：build 把目录写成 `$P\catalog.json`（UTF-8、indent 1、末尾换行），它的 SHA-256 与字节数同时写进 `$P\report.json` 的 `catalog`、
  `$P\channels\dev.json` 的 `catalog_sha256` / `catalog_bytes`、`$P\plan.json` 里 `pack/r2-v25/catalog.json` 那一条。
  上面 `Get-FileHash` 打出的值必须与 `dev.json` 里 `catalog_sha256` 完全相同、字节数与 `catalog_bytes` 相同；不同就停下回报。
  `dev.json` 里 `min_sdk` 必须仍是 `0.8.0`、`plans` 必须与 `base-r2-v24\dev-pointer.json` 的 `plans` 逐字相同（build 已核，这里目视再看一眼）。
- verify local 退出码 0（`checked` 60、`failed` 0）。
- verify absent 退出码 0（`checked` 64 = 64 个对象键线上都还不存在；它也核 `$P\report.json` 里有放行记录）。不是 0：停下回报最后一行 JSON，不上传。

回报：build 最后一行 JSON；两个 verify 的最后一行 JSON；Get-FileHash 值与字节数；`dev.json` 全文。

## G 续跑（2026-11-24 第一次 G 步 build 退出码 1 之后）
第一次 G 步报 9 个文件与 r2-v24 旧片逐字节相同（h-good-morning 三个；t-lsit-tuck、t-lsit-vsit-circles、t-straddle-hold 的 cover、thumbnail）。查明不是导出读了旧源（见附 6），
分支已改：h-good-morning 改判沿用、首帧按上面规则放行。D、D′、E、F 的结果全部沿用，**不重跑 D / E、不删任何导出文件**，只换到新提交后从 G 步重来：
```powershell
cd E:\AII-3D\3D-Pose-Hub-worktrees\human-polish-v3-20261110
git status --porcelain --untracked-files=no      # 必须没有输出
git fetch origin codex/vision-fix-r1-publish
git checkout --detach origin/codex/vision-fix-r1-publish
git log --oneline -1                             # 应为续跑消息里写的新提交
git merge-base --is-ancestor e02c977d HEAD; echo $LASTEXITCODE   # 必须 0
python tools/vision-fix-r1/publish/mk_actions_vfx.py --check     # "ok":true，counts 里 replaced 20、unchanged 1
$C = git rev-parse HEAD
$R = "F:\PoseHub-v3\runs\2026-11-24_vision-fix-r1-final_d5df52f"
$P = "F:\PoseHub-v3\app-pack\r2-v25"
$W = "F:\PoseHub-v3\work\vision-fix-r1-v25-upload"
$REL = "<D′ 记下的同一条 hark-sk 放行回复（时间 + 原文）>"
```
然后照上面 G 步原样跑（build → verify local → verify absent → Get-FileHash → dev.json），数字按 G 步写的新值核；之后 H、I、J 照常（H 用本提交的 `vfx_preflight_test.dart` 重新复制到四个 SDK worktree）。

## H. 本地 SDK 预检（上传前，四个 SDK 版本）
在 ugk-3d-pose-sdk 仓库建四个临时 worktree（先 `git fetch origin --tags` 和 `git fetch origin codex/bundled-pack-r2-v24`）：
- `<T1>` = `036b5fcdc8bbe3e7ed13e629accf2287c3004ad8`（SDK 0.8.0 = dev 指针 min_sdk）
- `<T2>` = `85b57fda632f1f25eb94514d44e00e214cf9f7f5`（SDK 1.0.1，tag `ugk_trainer-v1.0.1`；线上 Hip 旧版还在用）
- `<T3>` = `e23f3ba0eee763fa5fd00ac4b27ca177480a7d1b`（SDK 1.0.2，tag `ugk_trainer-v1.0.2`）
- `<T4>` = `473a42a6ac6f7376760428ee51513892e1c7a9d9`（SDK 1.0.3 候选，内置 r2-v24；分支 `codex/bundled-pack-r2-v24`，未打 tag）
```powershell
git worktree add --detach <T1> 036b5fcdc8bbe3e7ed13e629accf2287c3004ad8
git worktree add --detach <T2> 85b57fda632f1f25eb94514d44e00e214cf9f7f5
git worktree add --detach <T3> e23f3ba0eee763fa5fd00ac4b27ca177480a7d1b
git worktree add --detach <T4> 473a42a6ac6f7376760428ee51513892e1c7a9d9
```
把 Pose-Hub 工作树里的 `tools\vision-fix-r1\publish\vfx_preflight_test.dart` 分别复制到四个 worktree 的 `packages\ugk_trainer_runtime\test\`，
各自 `cd` 到 `packages\ugk_trainer_runtime`，`flutter pub get`，然后（四个各跑一遍，共 4 遍）：
```powershell
$env:VPF_MODE='local'; $env:VPF_PACK_DIR='F:\PoseHub-v3\app-pack\r2-v25'
$env:VPF_BASE_DIR='E:\AII-3D\3D-Pose-Hub-worktrees\human-polish-v3-20261110\tools\vision-fix-r1\publish\base-r2-v24'
flutter test test/vfx_preflight_test.dart
```
（只读本地文件，不联网、不读不写线上指针；fake http 只给 dev 指针和 r2-v25 两份目录，SDK ≥1.0.2 去拿 plans 会失败，只记在 `unrouted` / `events` 里，不影响目录结果。）
四个都必须 `All tests passed`，且 `VFX_PREFLIGHT` 行里 `sdk` 依次 = `0.8.0` / `1.0.1` / `1.0.2` / `1.0.3`、`outcome` = `updated`、`localPack` = `r2-v24`、`pack` = `r2-v25`、
`actions` = 285、`untouchedFieldDiff` = 0、`otherFieldDiff` = 0、`changedMediaFiles` = 60、`badMediaFiles` = 0、`missingClips` = 0、`textMismatch` = 0、`guideSentences` = 576、`problems` = []。
SDK 0.8.0 和 1.0.1 的 `events` 只有 `pack.updated`、`unrouted` 为空；本地模式下 SDK 1.0.2 / 1.0.3 的 `events` 会多一条 `plans.update_failed`、`unrouted` = plans 地址，属正常
（沙箱 2026-11-24 用 test_publish 小样包实测：四版都 `All tests passed`，数字同上）。
任一不通过：停下，原样回报 `VFX_PREFLIGHT` 整行和报错，**不上传**。临时 worktree 先留着，J 步还要用。

回报：四行 `VFX_PREFLIGHT`（原样）。

## I. 上传（限速、可续跑、只追加；只在 D′ 放行之后）
前提：D′ hark-sk 已放行、G 步 build 带 `--release` 且 verify absent 通过、H 步四版 SDK 都通过。缺任何一条都不上传。
用与 r2-v18…r2-v24 相同的上传方式，按 `$P\plan.json` 的顺序逐条处理，一次一个对象，不并发（60 个成片 + 最后 4 个 `pack/r2-v25/` 目录文件，共 64）：
- 先 HEAD/GET 该 objectKey：不存在（404）→ 上传（Content-Type 用条目里的 `contentType`），再回读核验字节数和 SHA-256 与清单一致；
- 已存在且字节数和 SHA-256 一致 → 记为通过，跳过；
- 已存在但不一致 → 停下，原样回报该 objectKey，**不覆盖**；
- objectKey 以 `pack/channels/` 开头 → 停下回报（清单里不该有）；
- HTTP 429 或 5xx：依次等 2、4、8、16、32、60 秒重试，最多 6 次；都失败就停下回报（之后按同样规则从头重跑，已传的会被跳过）；
- 网络读错误与 5xx 同样处理：HEAD/GET（含上传后的回读）遇到 IncompleteRead、连接被重置、超时、读到的字节数与 Content-Length 不符 —— 不算「不一致」，按同一组退避**只重读、不重传、不覆盖**；
  6 次都读不完整就停下回报。只有完整读到正文后字节数或 SHA-256 不符，才按「已存在但不一致」停下；
- 每个对象之间间隔 0.2 秒；日志写 `$W\upload.log`。约 12 MB，3–5 分钟。

全部上传后公网回读核对（串行、限速、带退避，只读）：
```powershell
python tools/vision-fix-r1/publish/verify_vfx_media.py online "$P\catalog.json" --plan "$P\plan.json"
```
退出码必须 0（`checked` 85 = 新上传 64 + 抽查 6 个未改动作的 18 个旧成片 + 1 个被换片动作在 r2-v24 的 3 个旧片，`failed` 0）。不是 0：停下回报最后一行 JSON，**不切指针**。

回报：新上传数 / 已存在跳过数 / 总数；online verify 最后一行 JSON。

## J. 只切 dev
1. 回滚文件：`Copy-Item "$P\channels\dev.rollback.json" "$W\pointer-rollback.json"`。它 = B 步读到的线上 dev 原字节（r2-v24），回滚 = 把这个文件原样写回 `pack/channels/dev.json`。
   核对：`$W\pointer-rollback.json` 的内容必须与 `$W\channels-before.json` 里 `dev` 那一项逐字相同，不同就停下回报，不切。
2. 只写一个对象：`pack/channels/dev.json`，内容原样用 `$P\channels\dev.json`（字节不改，Content-Type `application/json`），与 r2-v24 切 dev 时相同的方式。
   **不写 beta.json、stable.json。**
3. 回读核对（只读）：
```powershell
python tools/vision-fix-r1/publish/verify_vfx_media.py channels "$P\catalog.json" --before "$W\channels-before.json"
```
   退出码 0：dev = `$P\channels\dev.json` 原字节（pack r2-v25）；beta、stable 与 B 步读到的原文完全相同（仍 r2-v23）。
4. 线上 SDK 预检，在 H 步四个 worktree（0.8.0 / 1.0.1 / 1.0.2 / 1.0.3）里各跑一遍（共 4 遍）：
```powershell
$env:VPF_MODE='online'; $env:VPF_CHANNEL='dev'
$env:VPF_BASE_DIR='E:\AII-3D\3D-Pose-Hub-worktrees\human-polish-v3-20261110\tools\vision-fix-r1\publish\base-r2-v24'
flutter test test/vfx_preflight_test.dart
```
   四遍都必须 `All tests passed`、`outcome` = `updated`、`pack` = `r2-v25`，其余数字与 H 步相同。

3、4 任一不通过：停下，原样回报；dev 保持现状，**不要自己回滚**（hark-sk 决定是否用 `$W\pointer-rollback.json` 回滚）。

回报：channels 核对最后一行 JSON；四行 `VFX_PREFLIGHT`；`$W\pointer-rollback.json` 路径。

## K. 收尾
1. `git worktree remove <T1>` … `<T4>`（只删这四个临时 SDK worktree）。
2. Pose-Hub 工作树保持在本卡提交不动；`$S`、`$R`、`$P`、`$W` 全部保留。

最终回报：「vision-fix-r1 r2-v25 已上传，dev 已切，beta/stable 未动」+ `$P\report.json` 里 `catalog.sha256` 与 `catalog.bytes` + 三个指针回读的 pack
（dev r2-v25、beta r2-v23、stable r2-v23）+ 回滚文件路径 `F:\PoseHub-v3\work\vision-fix-r1-v25-upload\pointer-rollback.json`。

## 续跑规则（速查）
| 中断在 | 怎么续 |
|---|---|
| A–C | 从 A 的 `cd` 起重跑（`$W` 已存在不算错；`channels-before.json` 已存在时 snapshot 会拒绝覆盖——**不要删它**，直接进 C） |
| D | 同一条 `produce_final.py` 重跑，已收的动作按 SHA 跳过；只差总览就 `--overview-only` |
| D′ | 等放行；放行前不做任何后续步骤 |
| E | 导出器原命令重跑，已存在且非空的跳过 |
| G | build 可重跑（覆盖 `$P` 里的目录文件，不碰成片）；verify 都只读。2026-11-24 第一次 G 退出码 1（9 个文件与 r2-v24 相同）的续跑见「G 续跑」 |
| H / J4 | 只读，可重跑 |
| I | 原规则从头重跑：已存在且一致的跳过，不覆盖 |
| J2 之后 | 不要重写 dev；只跑 J3 / J4 核对 |

## 附：只有 hark-sk 要求时 —— 正式重渲（D 步退出码 3 之后）
```powershell
python -B tools/vision-fix-r1/publish/produce_final.py --render            # 首次
python -B tools/vision-fix-r1/publish/produce_final.py --render --resume   # 断电/中断续跑
```
- 用样片调度同一流程（`tools/vision-fix-r1/produce.py` + `render_samples.py`：三棵渲染源 worktree、只替换 toon-r6、名单渲染器 / 参数、1080 全帧、compose），
  输出新目录 `F:\PoseHub-v3\runs\2026-11-24_vision-fix-r1-final-render_d5df52f`，渲染源 worktree 放 `F:\PoseHub-v3\work\vision-fix-r1-final-sources\`（不碰样片那三棵）；
  渲染完自动收进 `$R`（若 `$R` 里已有从样片收的包会拒绝混收：停下回报，由 hark-sk 定），总览推 `qa/vision-fix-r1-publish`，`sameAsSampleOverview` 多半为 false（像素重渲），回到 D′ 等放行。
- 需要 Node / Playwright / Chromium（与样片卡同一套，复用 `E:\AII-3D\3D-Pose-Hub-worktrees\human-polish-v3-20261110` 的依赖）。约 60–80 分钟（样片记录合计 59.45 分钟）。

## 附：脚本与文件（本分支 `tools/vision-fix-r1/publish/`）
| 文件 | 作用 |
|---|---|
| `actions-vfx.json` | 发布名单：渲染 21 个（renderOrder）、换片 20 个（replaceOrder）、沿用 1 个（unchanged：h-good-morning 及依据 SHA）；逐片（kind fixed/toonOnly、渲染源、渲染器、参数、帧数、配方与 SHA、spec 与 specSha256Lf、预期裆部补丁与权重 SHA、toon-r6 SHA、已审样片 SHA、r2-v24 旧值）、renderOrder、counts |
| `mk_actions_vfx.py` | 从 sample-plan.json + base-r2-v24 + 样片 QA + r2-v24 发布名单生成名单；`--check` 核对与当前提交一致 |
| `produce_final.py` | D 步：收已审样片成片包进 `$R` + 总览推 `qa/vision-fix-r1-publish`；`--overview-only`；`--render`（hark-sk 要求时正式重渲）；`--dry-run` 预检 |
| `build_r2_v25.py` | G 步生成 r2-v25 目录、plan.json、channels/dev.json + dev.rollback.json；逐字段核对；定稿必须 `--release`（没有 → 退出码 2、不写文件） |
| `verify_vfx_media.py` | snapshot / --dry-run / local / absent / online / channels 核对（只读）；absent 要求 report.json 有放行记录 |
| `voice_vfx.py` | A 步语音核对（只读）：21 个动作讲解句与录音一致、0 段新语音 |
| `vfx_preflight_test.dart` | H/J 步 SDK 预检（本地 / 线上 dev；0.8.0 / 1.0.1 / 1.0.2 / 1.0.3 四版各跑） |
| `base-r2-v24/` | 线上 r2-v24 目录两份 + dev/beta/stable 指针原字节（SHA 写死在 build 里） |
| `test_publish.py` | 沙箱端到端自测（小样数据，不联网） |
| `gitbytes.py` | 仓库文本/JSON 文件按 blob 原字节取（同 r2-v24） |

## 附：需要 hark-sk / 开哥知道的（发卡前看）
1. **发布分支从 PR #50 头 `394e6691` 开，不是派单写的 `d5df52f3`**：派单时 PR #50 已前进两个提交（545c2de 样片调度、394e669 样片卡文档），只加 `tools/vision-fix-r1/` 与 `docs/qa/vision-fix-r1/sample-card.md`；
   `tools/vision-fix-r1/sample-plan.json`（派单要求逐片配方以它为准）只在这两个提交里。渲染内容仍固定 `d5df52f3`（名单、预检、build 都按它核）。
2. D 步复用已审样片运行的成片包、不重渲（判断依据见上）。若 hark-sk 坚持全部正式重渲，D 步直接跑附录 `--render`。
3. 无裆部补丁的 4 个（h-floor-nordic-hand-reset、h-kneeling-instep-stretch、t-chair-support-hold、t-straight-arm-side-plank-switch）在 r2-v24 里也没有补丁；其余 17 个与 r2-v24 一样是 crotchfix-v5-r2（权重 SHA `d9cba301…`）。
4. fixed 9 个里 4 个在 r2-v24 目录 rhythm 没有 `coverFrame`（h-floor-nordic-hand-reset、h-kneeling-instep-stretch、h-kneeling-thread-needle、h-supine-bilateral-leg-raise），build 不新增这个键；其余 5 个更新为新成片包 peak。
6. **h-good-morning 沿用 + 三片首帧与旧片相同的依据（2026-11-24 查）**：
   - 渲染：r2-v24 这 4 片的母版都用旧 toon-r6（db7454de / 81e8ce3 里的 blob `84dd65b5`，SHA-256 `21ce3541…`）；本轮样片母帧 toon-r6 = d5df52f 版（blob `e8f16a56`，SHA-256 `0217d8d9…`），D 步收包时逐片核过（adopted：h-good-morning 尝试 `d89e65db0983`，light `32f48c4b…` = 25925ce7 qa.json）。所以导出器拿到的是新渲染，不是旧片。
   - toon-r6 改动只在「伸直的腿贴近上身」时按顶点收窄裤膝描边（倍率 1 − 膝带×伸膝×贴近×朝内），其余顶点倍率恰为 1、像素不变。08 全库扫描（`docs/qa/vision-fix-r1/08-library.csv`）：
     h-good-morning 命中 42 帧（左 59–78 / 179–198、右 58–78 / 178–198），08-collateral f72 实拍 50 个命中顶点、0 像素变化 → 整片像素不变，导出三个文件与 r2-v24 逐字节相同；
     t-lsit-tuck 命中只有 f71 / 94 / 161 / 184，t-lsit-vsit-circles 命中 f76–113 / 187–224 → 视频有变化帧、但 cover/thumbnail 取的 peak（= r2-v24 coverFrame 165 / 150，compose.py 与 peaks.json 三个渲染源同一 blob，peak 不变）不在命中帧，像素不变；
     t-straddle-hold 全片命中，但 08-collateral f120 只差 1 个抗锯齿像素，peak f150 导出到 640 / 192 webp 后字节相同。
   - 结论：上线像素就是审过的样片像素；h-good-morning 不换片（换了也是同样的字节，只多一个对象键）。
7. SDK 1.0.3 没有 tag：用 `473a42a6`（版本号提交，分支 `codex/bundled-pack-r2-v24`，未合并；分支头 `c97e01b6` 同一棵树）。
