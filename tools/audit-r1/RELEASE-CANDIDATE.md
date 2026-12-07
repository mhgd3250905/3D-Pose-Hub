# 全库审核 r1 · 发布候选（r2-v45 候选，未发布）

## 第 6 版候选（冻结）（h-breaking-six-step-slow 一下 12 s → 10 s，2026-12-05 23:00 后）——当前有效

分支 `qua/user-fix-r1`，数据提交 57011e90（在第 5 版 6a49d197 之上只改一处）。只在沙盒做：没有上传 R2、没有切指针、没有合 main、没有发飞书、没有重渲画面。

- 改动：h-breaking-six-step-slow 每次用时 12 s → **10 s**，跟演示循环 10 s 对齐（约 1.67 s 一步）。training.phases（v3-text / 包内 training、poseHubText.training、rhythm.execution）go 5.6 → 4.6、back 5.6 → 4.6、rest 0.8 不变；voiceGuide.repSeconds 12.0 → 10.0。剂量 2×4 休 30 不变；doseRange `{sets:[2,2], reps:[2,6], restSeconds:[30,30]}` 只看次数，不变。其他动作一律不动。脚本 `tools/audit-r1/user-fix-r1/apply_r6.py`。
- 语音：对照第 5 版包只有 g.rem.0 zh/en 两句节拍变（时间窗 11.28/11.21 → 9.28/9.21 s），Edge TTS 重录（zh Xiaoxiao / en Jenny，同一管线）2 句，HipLab 审计 **2/2 pass**（2.949 s / 2.554 s）；文本没变，出的音频与第 5 版逐字节一致，所以包里语音文件不变。明细 `tools/audit-r1/user-fix-r1/voice.md` 末尾，音频 `/workspace/work/user-fix-r1-voice/h-breaking-six-step-slow/`（第 5 版那两句备份在 `/workspace/work/user-fix-r1-voice.prev-v5/`）。
- 候选包 `/workspace/work/pack-r1-audit-rc/`（第 5 版移到 `/workspace/work/pack-r1-audit-rc.prev-6a49d197/`，包名仍占位 r2-v45）：**1,630 个文件、48,448,582 字节**；`SHA256SUMS` 其 SHA-256 **`053d9d373160bcb6edb66a9e189174f88f5de2fd732ec41e39a77a7752587aa2`**，`sha256sum -c` 通过。catalog.json 10,487,527 字节 `76c7d1cdb002e9e430696ef008196ce8a4e23d58023804cd70615c8a2e5d87e9`；语义目录 674,154 字节 `35abd66975f0a3a014e5381bb04a80f0b4ca0aff9f23ca02d992d0670833fc74`。
- 与第 5 版比：文件集合相同；变的只有 catalog.json、catalog/catalog.json（只 source.commit）、三个 channels/*.candidate.json（catalog_sha256）、plan.json（3 个 sha）、report.json。catalog.json 逐字段只差 h-breaking-six-step-slow 的上述秒数 / repSeconds 与随文本变的 sha（aiTags.source.textSha256Lf、rhythm.executionSource.sha256、trainingSemantics.evidence 的 v3-text 与 ai-tags 两项），外加 semanticCatalog.sha256、sourceCommit；其他 498 条无差异。
- 重跑：`python3 tools/audit-r1/build_rc.py --out /workspace/work/pack-r1-audit-rc --source-commit 57011e90 --published-at 2026-12-05T23:30:00+08:00`，其余命令同第 3 版。

校验（本版，全过）：text.py 498 条 0 失败 0 警告、`--tempo` 0；validate.py --strict OK（499/499）；check_rc.py --pack 499 项 0 错 0 警告（doseRange 查 498 条，只 breaking-airflare 未声明）；test_catalog_pointer 7/7；SDK Dart 预检（SDK main 5685891 / sdk 1.0.3）dev/beta/stable 三通道 r2-v44 → r2-v45 updated，catalog/语义 SHA 一致，499 项解析、498 AI、498 voiceGuide、4,034 句全部解析。

## 第 5 版候选（用户视角审阅修复 user-fix-r1，2026-12-05 23:30，mhgd 定夺）（已被第 6 版取代）

分支 `qua/user-fix-r1`（基于 45c76028，合入 qua/user-review-r1 @9b96d2e0 + hark/user-review-r1 @23495808），数据提交 b221d1e3。只在沙盒做：没有上传 R2、没有切指针、没有合 main、没有发飞书。画面文件不变。改动明细、没采纳的条目见 `tools/audit-r1/user-fix-r1/README.md`，逐条记录 `changes.json`，语音 `voice.md`。

- 候选包 `/workspace/work/pack-r1-audit-rc/`（上一版移到 `/workspace/work/pack-r1-audit-rc.prev-45c76028/`）：**1,630 个文件、48,448,582 字节**；`SHA256SUMS` 其 SHA-256 **`f8517e3273a549f38712d50a6a4112c25c67d72c15a91da870fdc0cb1c2d83f2`**，`sha256sum -c` 通过。catalog.json 10,487,527 字节 `e35ed92716ca5a17a65f13d5d36dc196b6de13d73bf1c4417ac3fb64fdc73fd4`；语义目录 674,154 字节 `3dd6f5c8ad857fd0022398fe702b7976ae326b3174639ec11a2982f7606c72be`。
- 改动：P1 7 条；共性 8 doseRange 281 条（单点 240、未声明 35、改默认值后重算 6，规则次数 [d//2, d+d//2]、秒数 [d//2, 2d]，组数/休息不动，必须固定的 0 条）；共性 9 卡片 2+2 50 条；P2 80 条。需重渲 0 条。
- 语音：新录 66 句（zh 34 / en 32，全部 HipLab 审计 pass），build 时 user-fix 目录优先（来源 `audit-r1-user-fix-r1`）。staged 语音 1,617 件 31,508,147 字节；待传 R2 媒体仍 408 件 39,771,771 字节。
- 51 条原先没有 v3-text 的 r2-v44 动作中 50 条移入 v3-text（只剩 breaking-airflare 在 release-text）。
- 重跑：`python3 tools/audit-r1/build_rc.py --out /workspace/work/pack-r1-audit-rc --source-commit b221d1e3 --published-at 2026-12-05T23:30:00+08:00`，其余命令同第 3 版。

校验（本版，全过）：text.py 498 条 0 失败 0 警告、`--tempo` 0；validate.py --strict OK（499/499）；check_rc.py --pack 499 项 0 错 0 警告（doseRange 查 498 条，只 breaking-airflare 未声明）；test_catalog_pointer 7/7；SDK Dart 预检（SDK main 5685891 / sdk 1.0.3）dev/beta/stable 三通道 r2-v44 → r2-v45 updated，catalog/语义 SHA 一致，499 项解析、498 AI、498 voiceGuide、4,034 句全部解析。

给开哥：breaking-airflare 本轮没动（availableForApp=true，但没有 defaultDose / purpose / cues / 错误 / 注意，App 里点开只有名字和视频）。


## 第 4 版候选（doseRange 对齐 + 渲染机封面帧，2026-12-05 22:00 后，mhgd 审）（已被第 5 版取代）

只在沙盒做：没有上传 R2、没有切指针、没有合 main、没有发飞书。语音、画面文件不变（语音 1,575 个 staged 对象与上一版逐字节相同）。

- 候选包 `/workspace/work/pack-r1-audit-rc/`（上一版移到 `/workspace/work/pack-r1-audit-rc.prev-2973d09e/`）：**1,588 个文件、47,463,159 字节**；`SHA256SUMS` 其 SHA-256 **`1a9db6c040c99b03667de428ae9c52b33ab6a41533fd5b35e265e1546ef7a32f`**，`sha256sum -c` 通过。catalog.json 10,472,331 字节 `803b8e54ce106820030029db73ccfafc2767b1d0e9941c04281602e1734d4ab2`；语义目录 666,725 字节 `84dbd2e849f95ab3518e0921a584eaa643f628108a8fc877467799b0d82bf5d8`。
- 与上一版 catalog 的差异只有：`rhythm.coverFrame` 99 条、`doseRange` 21 条、`doseRangeSource` 11 条（及 sourceCommit / 语义目录回执）。
- 重跑：`build_rc.py --out /workspace/work/pack-r1-audit-rc --source-commit 2973d09e --published-at 2026-12-05T22:00:00+08:00`，其余命令同上。

### doseRange 对齐（build_rc.py `DOSE_RANGE_ALIGN`，doseRangeSource → `audit-r1-mhgd-20261205-aligned-to-default-dose`）

规则：键 = defaultDose 去掉 mode；reps 取 [d//2, d+d//2]、seconds 取 [d//2, 2d]（r1 目录惯例）；sets/restSeconds 沿用 r1 范围（均已含默认值）。build 时先核对 r2-v44 旧值等于表内「改前」才改。

| id | defaultDose | 改前 | 改后 |
|---|---|---|---|
| deltoids-A | `{"mode":"reps","sets":3,"reps":8,"restSeconds":45}` | `{"sets":[1,4],"seconds":[15,45],"restSeconds":[0,60]}` | `{"sets":[1,4],"reps":[4,12],"restSeconds":[0,60]}` |
| erectors-A | `{"mode":"reps","sets":3,"reps":10,"restSeconds":45}` | `{"sets":[1,4],"seconds":[15,30],"restSeconds":[0,60]}` | `{"sets":[1,4],"reps":[5,15],"restSeconds":[0,60]}` |
| h-catcow-quad | `{"mode":"reps","sets":2,"reps":8,"restSeconds":20}` | `{"sets":[1,2],"seconds":[20,80],"restSeconds":[0,60]}` | `{"sets":[1,2],"reps":[4,12],"restSeconds":[0,60]}` |
| h-chair-tspine | `{"mode":"reps","sets":2,"reps":8,"restSeconds":20}` | `{"sets":[1,2],"seconds":[15,60],"restSeconds":[0,60]}` | `{"sets":[1,2],"reps":[4,12],"restSeconds":[0,60]}` |
| h-cobra | `{"mode":"reps","sets":2,"reps":8,"restSeconds":20}` | `{"sets":[1,2],"seconds":[15,60],"restSeconds":[0,60]}` | `{"sets":[1,2],"reps":[4,12],"restSeconds":[0,60]}` |
| h-knee-hug | `{"mode":"time","sets":2,"seconds":30,"restSeconds":15}` | `{"sets":[1,2],"reps":[3,9],"restSeconds":[0,60]}` | `{"sets":[1,2],"seconds":[15,60],"restSeconds":[0,60]}` |
| h-standing-wrist-extensor-stretch | `{"mode":"reps","sets":2,"reps":5,"restSeconds":15}` | `{"sets":[1,2],"seconds":[15,60],"restSeconds":[0,60]}` | `{"sets":[1,2],"reps":[2,7],"restSeconds":[0,60]}` |
| h-step-jack | `{"mode":"reps","sets":3,"reps":10,"restSeconds":30}` | `{"sets":[1,3],"seconds":[20,80],"restSeconds":[0,60]}` | `{"sets":[1,3],"reps":[5,15],"restSeconds":[0,60]}` |
| h-suitcase-march | `{"mode":"time","sets":3,"seconds":30,"restSeconds":30}` | `{"sets":[1,3],"reps":[5,15],"restSeconds":[0,60]}` | `{"sets":[1,3],"seconds":[15,60],"restSeconds":[0,60]}` |
| n-seated-ir-drop | `{"mode":"reps","sets":2,"reps":6,"restSeconds":30}` | `{"sets":[1,2],"seconds":[15,60],"restSeconds":[0,60]}` | `{"sets":[1,2],"reps":[3,9],"restSeconds":[0,60]}` |
| o-seated-catcow | `{"mode":"reps","sets":2,"reps":6,"restSeconds":20}` | `{"sets":[1,2],"seconds":[20,80],"restSeconds":[0,60]}` | `{"sets":[1,2],"reps":[3,9],"restSeconds":[0,60]}` |

⚠️ 我自己定的一处：全库检查还挂出另外 **10 条**（full-body-gaps r2，`doseRangeSource` 写明「= v3-text defaultDose」，范围是 [d,d]），audit-r1 改了 defaultDose 后范围没跟上，默认值落在范围外。按其来源规则从当前 defaultDose 重算（不是 mhgd 点名的 11 条，如不同意删掉 build_rc.py 里 `-v3-text-default-dose` 那段即可）：

- h-kneeling-ab-wheel-rollout：`{"sets":[2,2],"reps":[5,5],"restSeconds":[75,75]}` → `{"sets":[2,2],"reps":[5,5],"restSeconds":[60,60]}`
- h-long-lever-copenhagen-hold：`{"sets":[2,2],"seconds":[8,8],"restSeconds":[45,45]}` → `{"sets":[2,2],"seconds":[15,15],"restSeconds":[45,45]}`
- h-low-foot-assisted-elbow-support-shift：`{"sets":[2,2],"reps":[3,3],"restSeconds":[45,45]}` → `{"sets":[2,2],"reps":[4,4],"restSeconds":[45,45]}`
- h-prone-y-back-extension-hold：`{"sets":[2,2],"reps":[5,5],"restSeconds":[50,50]}` → `{"sets":[2,2],"reps":[5,5],"restSeconds":[45,45]}`
- h-shoulder-height-band-external-rotation：`{"sets":[2,2],"reps":[8,8],"restSeconds":[45,45]}` → `{"sets":[2,2],"reps":[10,10],"restSeconds":[45,45]}`
- h-straight-leg-table-inverted-row：`{"sets":[2,2],"reps":[5,5],"restSeconds":[75,75]}` → `{"sets":[2,2],"reps":[6,6],"restSeconds":[60,60]}`
- h-supine-active-straight-leg-raise：`{"sets":[2,2],"reps":[6,6],"restSeconds":[30,30]}` → `{"sets":[2,2],"reps":[8,8],"restSeconds":[30,30]}`
- h-wall-single-leg-tibialis-long-hold：`{"sets":[2,2],"reps":[6,6],"restSeconds":[45,45]}` → `{"sets":[2,2],"reps":[8,8],"restSeconds":[45,45]}`
- h-wall-supported-bent-knee-single-leg-calf-raise：`{"sets":[2,2],"reps":[8,8],"restSeconds":[45,45]}` → `{"sets":[3,3],"reps":[10,10],"restSeconds":[45,45]}`
- t-hollow-rock：`{"sets":[2,2],"reps":[6,6],"restSeconds":[50,50]}` → `{"sets":[2,2],"reps":[10,10],"restSeconds":[45,45]}`

另：36 条没有声明 doseRange（null 或 {}，含 3 条 r1 留下的空 {}），按「未声明」放过，未改。

### coverFrame（渲染机实际帧号）

`/workspace/work/fix-r1-media/cover-frames.json`（161 条，0 起算，sha256 `dddb703033e7883515107842c2c9ac2f1d12d713c12a8901b78863ac6f96d4f7`）：161 条 coverFrame 改取 `cover`；帧数与 `frames` 161/161 一致（0 条不一致）；poster 全是 0。与上一版（stillAt×30 推算）不同的 **99 条**（旧 → 新）：

h-alternating-heel-touch 28→146；h-archer-pushup 58→173；h-bear-foot-lift 6→117；h-bear-rock-back 6→75；h-bear-shoulder-tap 6→120；h-bear-to-pike 6→90；h-bird-dog-crunch 54→258；h-chair-lateral-leg-swing 54→45；h-chair-seated-arm-opener 84→174；h-chair-seated-db-concentration-curl 60→171；h-chair-seated-db-shoulder-press 72→74；h-chair-seated-heel-dig 60→168；h-chair-seated-hinge-reach 90→174；h-chair-seated-hinge-reverse-fly 96→180；h-chair-seated-overhead-reach 84→174；h-chair-seated-toe-raise 51→135；h-crab-toe-touch 78→80；h-cross-legged-sit-to-stand 90→102；h-db-arnold-press 48→84；h-db-cuban-press 90→158；h-db-floor-skull-crusher 75→156；h-db-glute-bridge 60→165；h-db-reverse-lunge 63→177；h-db-single-leg-rdl 75→76；h-db-staggered-stance-rdl 82→83；h-db-sumo-squat 60→174；h-decline-pushup 58→173；h-diamond-pushup 65→183；h-double-pigeon 60→555；h-frog-pump 51→156；h-frog-rock 66→83；h-hamstring-bridge-walkout 118→124；h-hollow-arch-roll 22→180；h-horse-stance-arm-opener 114→198；h-horse-stance-overhead-reach 114→198；h-horse-stance-side-bend 129→228；h-jefferson-curl 150→132；h-jumping-jack 20→120；h-lateral-plank-walk 90→98；h-lateral-squat-walk 24→138；h-march-in-place 10→130；h-overhead-reach-calf-raise 99→204；h-pause-pushup 64→163；h-pistol-box-squat 82→83；h-prone-alternating-leg-lift 60→159；h-quadruped-alternating-arm-reach 66→165；h-reverse-lunge-knee-drive 94→95；h-reverse-lunge-twist 3→207；h-rolling-like-a-ball 9→141；h-self-resisted-row 56→170；h-short-side-plank 0→120；h-single-leg-balance-hold 120→123；h-single-leg-pushup 58→173；h-skandasana-hold 0→276；h-skater-bound 30→150；h-sphinx 84→90；h-spiderman-pushup 58→173；h-split-stance-overhead-reach 45→60；h-staggered-pushup 65→183；h-standard-pushup 65→183；h-standing-arm-circles 100→201；h-standing-y-raise 60→156；h-step-back-squat-thrust 76→120；h-step-down-heel-tap 60→180；h-sumo-shoulder-twist 52→53；h-sumo-squat-calf-raise 114→198；h-supine-alternating-leg-lower 68→182；h-supine-bent-knee-fallout 75→210；h-supine-cross-knee-press 120→117；h-towel-slider-pike 90→89；h-toy-soldier-kick 40→41；h-wall-leg-swing-fb 93→150；h-wall-pushup 60→176；h-wall-triceps-extension 58→173；h-wide-pushup 65→183；n-passive-middle-split 72→82；o-bicycle-crunch 30→150；o-floor-glute-bridge 60→165；o-squat-jump-stick 53→156；s-9090 114→120；t-crab-reach 90→75；t-plyo-pushup 58→121；t-prone-y-raise 60→153；t-quadruped-neck-control 75→240；t-roll-chest-opener 120→143；t-roll-hamstrings 90→270；t-roll-lateral-thigh 90→270；t-roll-lats 90→270；t-roll-quads 90→270；t-roll-upper-back 90→270；t-spanish-squat 135→138；t-standing-chin-tuck 60→180；t-standing-levator-stretch 120→300；t-standing-neck-extensor-stretch 150→177；t-standing-scalene-stretch 120→300；t-standing-shrug-release 60→219；t-supine-chin-tuck-head-lift 90→231；t-supine-head-rotation 120→330；t-tabletop-leg-raise 84→83

### check_rc.py 新增

- 全 499 条：doseRange 键 = defaultDose 键（去 mode），且默认值在 [lo,hi] 内；语义目录 drill 的 doseRange/defaultDose 与动作一致。
- 161 条渲染件：coverFrame / frames 与 cover-frames.json 一致。

### 校验（本版，全过）

- text.py：448 条 0 失败 0 警告；`--tempo` 0 命中。
- validate.py --strict：499/499 OK，0 WARN。
- check_rc.py --pack：499 项，doseRange 查 463 条（36 条未声明），封面帧 161 条，**0 错 0 警告**。
- test_catalog_pointer：7/7。
- SDK Dart 预检（SDK main 5685891 / sdk 1.0.3）：dev/beta/stable 三通道 r2-v44 → r2-v45 updated，catalog/语义 SHA 一致，499 项解析、498 AI、498 voiceGuide、4,026 句全部解析。

## 第 3 版候选（fix-r1 收尾，2026-12-05 晚，mhgd 指令）（已被第 4 版取代）

只在沙盒做：**没有**上传 R2、没有切指针、没有合 main、没有发飞书。包名仍占位 `r2-v45`。

- 分支：`release/fitness-r1-audit` 合入 `qua/fix-r1 @d0a19015`（merge `ce1f9359`，0 冲突；含 anti/fix-r1 的 h-sphinx、h-frog-rock）。
- 媒体：凡有渲染回执的动作一律用 SDK 标准透明四件套，路径 `media/<id>/fitness-20261205/<id>.{rgb-alpha.mp4, cover.alpha.webp, thumbnail.alpha.webp, poster.alpha.webp}`（R2 key 前缀 `pack/r2-v1/`）。catalog `files` 只登记 video/cover/thumbnail（SDK 只认这三类，同 r2-v44），poster 只进上传计划。字节/SHA 取回执：`/workspace/work/fix-r1-media/g1-receipts.json`（Hark 43）、`g2-receipts.json`（meta-r1 59，已在 R2）、`g3-receipts.json`（s-9090、h-short-side-plank、h-pistol-box-squat）、`g4-receipts.json`（54 + h-sphinx、h-frog-rock）。
- meta-r1 59 条：不透明 `loop.720.mp4` 与沙盒第 0 帧封面/缩略图全部撤掉，换 g2 透明四件，`availableForApp/Training` 改回 true。
- 新并入 100 条（Hark 43 + h-pistol-box-squat + 54 + anti 2）：从 pending 挪进 `actions[]`，有媒体即 `availableForApp/Training: true`；`reviewed/releaseEligible` 仍 false。配方取 `tools/audit-r1/fix-r1/render-queue.md`，帧数用 spec 时间轴（`tools/audit-r1/spec_timing.mjs`，与清单帧数、g3 回执帧数逐条核对一致）。
- s-9090：解除 `ROLLBACK_V44`，启用新稿「90/90 坐姿拉胯」（静态计时，audit-r1 那 10 句语音）+ r7 新成片（g3）；`doseRange` 随剂量 reps→time 改为 `{sets:[1,2], seconds:[30,30], restSeconds:[0,60]}`；原 phase.*、g.rem.* 语音不再引用。
- h-short-side-plank：换 hl1 新成片（g3），文本/语音同上一版。
- h-band-pallof：`HIDE_FROM_APP`，`availableForApp/Training=false`（媒体不动）。
- 词表补映射（我定的）：文本 `traps` → 包词 `scapular`（包内没有 upper-traps，r2-v44 的 h-db-shrug/h-db-overhead-shrug 同样落 scapular；影响 t-prone-y-raise、t-standing-levator-stretch、t-standing-neck-extensor-stretch、t-standing-shrug-release）；`position: other` → `support`（t-crab-reach，同 r2-v44 的 POS 规则）。
- `coverFrame`（新 100 条 + 2 条换片）：回执没给封面帧，按 spec `stillAt`（无则配方 camera.at）×30 填，未与渲染机核对。
- t-roll-hamstrings、t-roll-quads 视窗重取景（1080→1260 / 1080→1392）记在各自 `qa.metrics.note`。

重跑：
```sh
python3 tools/audit-r1/build_rc.py --out /workspace/work/pack-r1-audit-rc --source-commit ce1f9359 --published-at 2026-12-05T16:00:00+08:00
python3 tools/audit-r1/check_rc.py --pack /workspace/work/pack-r1-audit-rc
(cd /workspace/work/pack-r1-audit-rc && find . -type f ! -name SHA256SUMS | LC_ALL=C sort | xargs sha256sum > SHA256SUMS)
# SDK 预检（SDK main 5685891，packages/ugk_trainer_runtime 下，NO_PROXY=127.0.0.1,localhost）：
#   cp tools/app-pack/r45_preflight_test.dart <sdk>/packages/ugk_trainer_runtime/test/_r45/
#   R45_BASE_DIR=<repo>/release/app-pack-r2-v44 R45_PACK_DIR=/workspace/work/pack-r1-audit-rc R45_CHANNEL=dev|beta|stable flutter test --no-pub test/_r45/r45_preflight_test.dart
```

| 项 | 数 |
|---|---|
| catalog.json actions | **499** = r2-v44 340 + meta-r1 103 + 早期未出包 54 + anti 2；pending **0**；缺媒体 **0** |
| availableForApp false | h-band-pallof（breaking-airflare 另有 availableForTraining false，同 r2-v44） |
| 换媒体的 r2-v44 条目 | s-9090、h-short-side-plank |
| 文本改了 / voiceGuide 重建 / 换语音（r2-v44 原有条目） | 273 / 67 / 62（比上一版各 +1：s-9090） |
| 语音 | catalog 6,000 句 90,849,063 字节，0 缺句；本次新对象 1,575 句 30,685,287 字节（全部被 catalog 引用） |
| 媒体 | catalog 1,497 个 132,769,252 字节；需新上传 **408** 件 **39,771,771** 字节（= g1 18,105,842 + g3 630,788 + g4 21,035,141），清单 `/workspace/work/fix-r1-media/upload-pending.txt`；g2 236 件 23,655,287 字节已在 R2 |
| 上传计划 plan.json | 2,224 项：语音 1,575 + 媒体 644（408 待传 + 236 已在 R2）+ JSON 5 |

候选包 `/workspace/work/pack-r1-audit-rc/`（上一版移到 `/workspace/work/pack-r1-audit-rc.prev-470f9787/`）：**1,588 个文件、47,449,234 字节**；`SHA256SUMS` 列其余 1,587 个文件，其 SHA-256 **`6dd546eba52c93db38316dd56e1f68fed4eb8126735e7448142980caab9ec407`**。catalog.json 10,471,996 字节 `7e6351ca47b6fa585347fe2904cee7572bd4fae1ae3e2726f0b77defd5b7bf7c`；语义目录 666,747 字节 `17abf71c2691fd64f6c312357ff2ef7cd3488bdb738b0aa4f898b5b4d09839f2`（498 drill）。

校验（本版）：text.py 448 条 0 失败 0 警告、`--tempo` 0；validate.py --strict 499/499 OK（0 WARN）；check_rc.py 499 项 0 错 0 警告；test_catalog_pointer 7/7；**SDK Dart 预检**（SDK main 5685891 / sdk 1.0.3，本沙盒 Flutter）dev/beta/stable 三通道都从 r2-v44 更新到 r2-v45，catalog/语义 SHA 一致，499 项解析、toAiCatalog 0 problem、498 个 voiceGuide 解析、4,026 个可念句全部能在 CatalogVoiceIndex 找到。
**本地验不了的**：102 条待传媒体文件不在沙盒，只按回执核字节/SHA（check_rc 独立重读四份回执）；尺寸/alpha/帧数没法对真文件解码，按渲染机回执说明（720×1440 上 RGB 下 alpha、30 fps）和 spec 帧数登记；g2 抽 1 条实测 720×1440 h264 300 帧、封面 640²/缩略图 192² RGBA，回执当日已逐文件回读 SHA。真机/App 播放没测。

---

以下为第 2 版候选记录（数字已被上面取代，留作历史）。

分支 `release/fitness-r1-audit`：从 `release/fitness-meta-r1 @c035e7b5` 开，合入 `qua/audit-r1 @bd1a99d5`（快进，0 冲突）。audit 只改了 `catalog/production/v3-text` 和 `catalog/ai-tags/actions`，**family.json / recipes 一个没动**，meta-r1 新增 103 条的 `reviewed:false`、`releaseEligible:false` 原样保留。

**第 2 版候选（2026-12-05，按 mhgd 新口径）**：① meta-r1 已渲 59 条循环成片（R2 `pack/r2-v1/media/<id>/fitness-20261205/<id>.loop.720.mp4`）逐条 HEAD + GET 取回执，59/59 返回 200，全部接进候选包，从 pending 挪进 `actions[]`（releaseEligible 仍 false）；② Hark 线 meta-r1 50 条新条目语音 398 句按当前文本生成，398/398 审计通过；③ s-9090 本次退回 r2-v44（文本+语音），新稿留下批；④ voiceGuide `none` 打包写 `first-2-reps`、h-short-side-plank 留下批、包名 r2-v45 不变；⑤ 重新出包并全部校验 0 错。

本次**没有**上传 R2、没有切指针、没有合 main、没有在飞书发消息。pack 候选在仓库外：`/workspace/work/pack-r1-audit-rc/`（上一版候选移到 `/workspace/work/pack-r1-audit-rc.prev-286d4c7e/`）。包名暂定 `r2-v45`（新语音 `voice/<id>/r2-v45/...`、共用词 `voice/_common/r2-v45/...`、新封面/缩略图 `media/<id>/r2-v45/...`）；若正式发布换名，需重跑出包脚本。

脚本：
- `tools/audit-r1/build_rc.py`：从不可变的 `release/app-pack-r2-v44` 出候选（append-only：旧对象路径不复用、旧语音按同文本沿用、只有新对象进上传计划）。本版新增：`ROLLBACK_V44`（s-9090 原样保留 r2-v44 记录）、meta-r1 已渲成片并入 actions[]（读 `meta_media.py` 的回执）。
- `tools/audit-r1/check_rc.py`：离线自检（SDK `pose_hub_voice_guide.dart` 解析规则 + `pose_hub_app_test_pack.dart` 结构规则 + 指针 + 字节/SHA）。本版新增：新动作媒体对回执、回退条目与 r2-v44 逐字节一致、totalCount/完成度汇总/审核与可用标志/videoLoopIsTrainingDose/媒体路径与 downloadUrl/语义目录一致。
- `tools/audit-r1/meta_media.py`（新增）：`fetch` 单线程逐条 HEAD→GET 写回执 `/workspace/work/meta-media-r1/receipts.json`；`stills` 用 ffmpeg 从循环第 0 帧出封面/缩略图（经 /workspace/bin/heavy）。
- `tools/audit-r1/gen_common.py`、`gen_extra.py`：上一版补生成的 9 句。Hark 线 50 条语音脚本 `/workspace/work/audit-r1-voice/gen_hark50.py`、`report_hark50.py`（同 117 条那套 plan/gen/report，不进 git）。

重跑：
```sh
/workspace/bin/heavy -- python3 tools/audit-r1/meta_media.py fetch     # 已有本地副本时只重做 HEAD 与回执
/workspace/bin/heavy -- python3 tools/audit-r1/meta_media.py stills
python3 tools/audit-r1/build_rc.py --out /workspace/work/pack-r1-audit-rc --source-commit 3e845e680de210632c60296d3082ab87f290550b --published-at 2026-12-05T16:00:00+08:00
python3 tools/audit-r1/check_rc.py --pack /workspace/work/pack-r1-audit-rc
(cd /workspace/work/pack-r1-audit-rc && find . -type f ! -name SHA256SUMS | LC_ALL=C sort | xargs sha256sum > SHA256SUMS)
```

## 数字一览（相对 r2-v44）

| 项 | 数 |
|---|---|
| catalog.json actions | **399** = r2-v44 的 340 + meta-r1 已渲成片 **59**（totalCount/readyCount 399，pendingCount 0；完成度 398 + breaking-airflare 1 条不完整，同 r2-v44） |
| 文本改了（catalog 里 poseHubText 与 r2-v44 不同，r2-v44 原有条目） | **272** 条（全部来自 audit-r1；s-9090 已退回，不在内）；另 16 条文本没变，51 条没有 v3-text 原样沿用 |
| 换了语音（r2-v44 原有条目） | **61** 条动作；另新增共用词 **8** 句（4 词 × 中英） |
| voiceGuide 从文本重建后与 r2-v44 不同 | 66 条 |
| 新并入 actions[] 的 59 条 | 媒体：视频沿用 R2 已有对象（不重传），封面/缩略图 118 个新对象；语音 476 句（中英各 238），0 缺句 |
| 仍缺媒体（pending-actions.json） | **98** 条 = 渲染中 44 + 更早就有文本、从没出过包 54 |
| 缺语音 | catalog 0 句；pending 0 句（`pending-missing-voice.json` 为空） |

**语音来源统计**（catalog + pending 全部句子）：沿用 r2-v44 同句 3615、audit-r1 新音频 713（上一版 723，减去 s-9090 的 10 句）、fitness-meta-r1（meta-r1-out）427、Hark 线本次新生成 398、上一版补生成 1（+ 共用词 8）。

## 1. meta-r1 成片接入（59/59）

- 回执：`/workspace/work/meta-media-r1/receipts.json`（单线程，逐条 HEAD 后 GET 下载；HTTP 状态、Content-Length、ETag、Last-Modified、字节、SHA-256、MD5 与 ETag 比对、ffprobe），本地副本 `/workspace/work/meta-media-r1/dl/`。**59 条 HEAD 全部 200，Content-Length 与 ETag(MD5) 全部和下载字节一致**，共 19,379,445 字节；全部 720×720 h264 yuv420p 30 fps、6–16 s、无音轨。包内 `media-receipts.json` 带全部回执和对象清单。
- 并入方式：`files.video` 直接指 R2 已有对象 `media/<id>/fitness-20261205/<id>.loop.720.mp4`（downloadUrl = baseUrl + path，上传计划里标 `alreadyOnR2:true`，不重传）。SDK 要求每条都有 video/cover/thumbnail，R2 上这批没有封面/缩略图（试过 cover/thumbnail/poster 等常见名都 404），所以从循环第 0 帧出了 640×640 封面和 192×192 缩略图（WebP q80，不透明），放 `media/<id>/r2-v45/<id>.{cover,thumbnail}.webp`，进上传计划。
- 字段：按 r2-v41 新增动作的同一套字段生成（`action_and_drill` 的副本），语义目录同步加 59 条 drill（tags `fitness-meta-r1`）。文本词表按 `normalize_r2_v1.py` 映射到 SDK 词：core→abs、glutes→glute-max、abductors→hip-abductors、upper-back→scapular、lower-back→erectors；stability→core；plank→prone、side-lying→side_lying、half-kneeling→kneeling；mini-band→band。`activeMuscles`/`synergistMuscles`/poseHubText 保留原文本词。
- 标志：`reviewed:false`、`releaseEligible:false`；`state` ready-test-unreviewed；`qa.metrics.status` = `unverified-no-render-receipt`（本沙盒没有渲染机的 source/layer manifest，只有 R2 回执）。
- ⚠️ **我自己定的一处**：这 59 条 `availableForApp:false`、`availableForTraining:false`、`assetStatus:"opaque-loop-no-alpha"`、`files.video.packing:"opaque-no-alpha"`。原因：r2-v44 的成片都是 720×1440「上 RGB 下 alpha」打包，HipLab `cached_exercise_media.dart` 取帧时对 PoseHub 目录视频一律按 `packedAlpha: true` 处理；这批是不透明 720×720，直接上 App 画面会被当成上下拆半。HipLab 目前不按 `availableForApp` 过滤（`posehub_media_repository` 遍历 allActions），所以**正式发布前要么让渲染机出 rgb-alpha 打包版，要么 App 端支持不透明循环**。这两个标志改回 true 只需改 build_rc.py 一处。

仍缺媒体（98 条，在 pending-actions.json，不进 actions[]）：
- 渲染中 44 条：h-bear-foot-lift、h-bear-rock-back、h-bear-shoulder-tap、h-bear-to-pike、h-bird-dog-crunch、h-chair-seated-arm-opener、h-chair-seated-db-concentration-curl、h-chair-seated-heel-dig、h-chair-seated-hinge-reach、h-chair-seated-hinge-reverse-fly、h-chair-seated-overhead-reach、h-chair-seated-toe-raise、h-crab-toe-touch、h-db-glute-bridge、h-db-sumo-squat、h-db-windmill、h-double-pigeon、h-frog-pump、h-hollow-arch-roll、h-horse-stance、h-horse-stance-arm-opener、h-horse-stance-overhead-reach、h-horse-stance-side-bend、h-jefferson-curl、h-kneel-to-squat、h-lateral-plank-walk、h-overhead-reach-calf-raise、h-pistol-box-squat、h-plank-to-down-dog、h-prone-alternating-leg-lift、h-quadruped-alternating-arm-reach、h-reverse-lunge-twist、h-rolling-like-a-ball、h-skandasana-hold、h-standing-arm-circles、h-standing-figure4-squat、h-standing-y-raise、h-sumo-squat-calf-raise、h-supine-bent-knee-fallout、h-supine-overhead-arm-raise、h-towel-slider-pike、h-wall-leg-swing-fb、t-kneeling-fingertip-plank、t-tabletop-leg-raise。其中 h-pistol-box-squat 是 qua 线，其余 43 条是 Hark 线。
- 更早就有文本、从没出过包的 54 条（pushup-library-r1、home-essentials-r3、t-roll-* 颈部/泡沫轴等；audit 给它们重录了全套语音）：h-alternating-heel-touch、h-archer-pushup、h-clap-pushup、h-decline-pushup、h-diamond-pushup、h-hamstring-bridge-walkout、h-hand-release-pushup、h-happy-baby、h-hindu-pushup、h-jumping-jack、h-lateral-squat-walk、h-march-in-place、h-pause-pushup、h-prone-pec-stretch、h-seated-towel-calf-stretch、h-self-resisted-row、h-side-lying-quad-stretch、h-single-leg-balance-hold、h-single-leg-pushup、h-skater-bound、h-spiderman-pushup、h-staggered-pushup、h-standard-pushup、h-step-back-squat-thrust、h-step-down-heel-tap、h-supine-active-hamstring-stretch、h-supine-cross-knee-press、h-supine-knee-to-opposite-shoulder、h-tempo-pushup、h-wall-pushup、h-wall-triceps-extension、h-wide-pushup、n-passive-middle-split、o-bicycle-crunch、o-floor-glute-bridge、o-squat-jump-stick、t-crab-reach、t-plyo-pushup、t-prone-y-raise、t-quadruped-neck-control、t-roll-chest-opener、t-roll-hamstrings、t-roll-lateral-thigh、t-roll-lats、t-roll-quads、t-roll-upper-back、t-spanish-squat、t-standing-chin-tuck、t-standing-levator-stretch、t-standing-neck-extensor-stretch、t-standing-scalene-stretch、t-standing-shrug-release、t-supine-chin-tuck-head-lift、t-supine-head-rotation

无「已渲但 R2 非 200」的条目。

## 2. Hark 线 meta-r1 50 条语音（398 句）

按当前 v3-text、同一管线（`voice_fill_r2_v42.checked_clip`，zh-CN-XiaoxiaoNeural +6%、en-US-JennyNeural +4%，-16 LUFS，HipLab 逐句审计），voiceGuide 从当前文本重建，phaseCues none / 计时条目的相位词不生成，一次一个经 /workspace/bin/heavy。**398 句（zh 199 / en 199）全部 pass，0 句审计不过，0 句需要换句末标点重试，0 条共用词放不下**。结果追加在 `tools/audit-r1/voice-regen.md` 末尾「追加：Hark 线 fitness-meta-r1 新条目 50 条」，音频 `/workspace/work/audit-r1-voice/<id>/<zh|en>/<clip>.m4a`，明细 `<id>/result.json`，计划 `plan-hark50.json`。其中 7 条（h-chair-seated-db-lateral-raise、h-chair-seated-db-shoulder-press、h-db-floor-skull-crusher、h-db-reverse-lunge、h-db-single-leg-rdl、h-db-staggered-stance-rdl、h-supine-alternating-leg-lower）随成片进了 catalog，另 43 条在 pending 里语音已齐。

## 3. s-9090 退回 r2-v44

- 包内 s-9090 整条记录与 r2-v44 **逐字节一致**（文本「90/90 坐姿换髋 / 90/90 Hip Switch」、voiceGuide、全部已发布语音含 phase.* 与 g.rem.0/1、成片 r2-v26 `s-9090-wu1`），check_rc 已核对。audit-r1 为新稿生成的 10 句不再引用。
- 仓库：`catalog/production/v3-text/s-9090.json` 与 `catalog/ai-tags/actions/s-9090.json` 恢复为 r2-v44 源提交 `9f22b132` 的版本（与 c035e7b5 相同），v3-text `review` 加 `audit-r1-rollback` 一项记「新稿与 s-9090-r4.js 重渲留下批」，ai-tags `textSha256Lf` 同步为 `e4189ec1…a78165`。注：r2-v44 的 s-9090 包内文本本来就取自 `catalog/production/legacy-fix-r1/text/s-9090.json`（换髋版），v3-text 一直是静态拉伸稿，所以恢复的是「r2-v44 发布时仓库里的版本」，包则原样沿用 r2-v44 记录。
- 新稿原样另存：`tools/audit-r1/next-batch/s-9090.v3-text.json`（audit-r1「90/90 坐姿拉胯」静态计时稿），ai-tags 一并存 `next-batch/s-9090.ai-tags.json`。

## 4. 其他口径

- voiceGuide `phaseCues: none` 打包时一律写 `first-2-reps`（SDK 计次 guide 只认 first-2-reps/steps；相位词只在 rhythm 带 `@phase.*` 标记时才念，本包 0 条带标记，check_rc 0 警告）。新并入 59 条里 55 条计次（first-2-reps）、4 条计时。
- 已定（mhgd 2026-12-05）：**17 条 voiceGuide 从文本重建**（qua-a 审出的 r2-v44 里仍是 first-2-reps 的那 17 条）：h-seated-band-hip-external-rotation、h-shoulder-height-band-external-rotation、h-side-er、h-side-leg-raise、h-single-leg-towel-slider-curl、h-slider-body-saw、h-split-stance-single-arm-band-row、h-squat、h-stair-single-leg-full-range-calf-raise、h-standing-arm-extension-stretch、h-standing-band-hip-adduction、h-standing-forearm-rotation、h-standing-single-arm-band-curl、h-standing-wrist-deviation、h-standing-wrist-extensor-stretch、h-step-jack、h-straight-leg-table-inverted-row。全部已按当前 v3-text 重编；其中 7 条节奏/提醒确有变化，新 guide 与 r2-v44 不同（h-shoulder-height-band-external-rotation、h-single-leg-towel-slider-curl、h-split-stance-single-arm-band-row、h-stair-single-leg-full-range-calf-raise、h-standing-band-hip-adduction、h-standing-single-arm-band-curl、h-straight-leg-table-inverted-row），其余 10 条重编后与 r2-v44 一致（h-seated-band-hip-external-rotation、h-side-er、h-side-leg-raise、h-slider-body-saw、h-squat、h-standing-arm-extension-stretch、h-standing-forearm-rotation、h-standing-wrist-deviation、h-standing-wrist-extensor-stretch、h-step-jack）。说明：v3-text 写的 `phaseCues: none` 在出包时按 build_r2_v42 规则编成 `first-2-reps`——SDK（ugk-3d-pose-sdk `pose_hub_voice_guide.dart`）计次 guide 只认 `first-2-reps`/`steps`，写 `none` 整个 guide 会被丢掉；而相位词只在 `rhythm.execution.phases` 带 `@phase.*` 标记时才念，本候选 399 条（r2-v44 也一样）0 条带标记，所以实际不念相位词，审核担心的「前 2 下念相位词拖拍」不会发生。
- h-short-side-plank：动画修改留下批，本候选沿用 r2-v44 成片，只更新文本/语音。
- 包名 r2-v45 不变。

## pack 候选目录与 manifest 摘要

目录 `/workspace/work/pack-r1-audit-rc/`（不进 git），**1678 个文件、46,215,965 字节**。`SHA256SUMS` 列其余 1677 个文件（200,786 字节），其 SHA-256 **`2b1d10b298328342c210addb654837205fbb52d7fa30d610065bffc5b205ff12`**，`sha256sum -c` 通过。

| 文件 | 字节 | SHA-256 |
|---|---|---|
| catalog.json | 8,400,632 | `590f27557e5b60a45fa28ee84e2043dbe98356a6296e4824ff23df457643242b` |
| catalog/catalog.json（语义目录） | 533,596 | `17ef1919d2a1db88c8ba909400d1861e47d65f00b6efd58438fe99260874d75e` |
| pending-actions.json | 1,460,838 | `f6762495a66561c81395f30a6d806b4f0c27a0dc7a5af49f26b1b0a02bec3c8a` |
| voice-manifest.json | 3,363,804 | `5d1a08dc33b45cb4baaa0f12cb3de083c96f26c622541780f0f81f1ba2d66ff9` |
| voice-receipts.json | 740,539 | `d4ff63f587a02624caa1333a56019bb69e4bb0bc32dad59e2680e681e3c5a0cb` |
| media-receipts.json | 138,538 | `dcc0a22cef71409980210069f92fe47bdf62d101bb0c53f41d2967ccc62d62ca` |
| plan.json | 561,305 | `2e2012c69bf46754a0f9849a3bf61d51ca5b64c1f66c3f5520b3ea3baf50e5c1` |
| report.json | 36,147 | `046cf1819e03bd2acc9126417cfd3c7601c036b9a2898f7c0c5d17492fd1bbaf` |

- catalog.json：399 项，voiceCommon 86 句，动作语音 5,074 句；mediaDistribution `mediaFiles` 1,197、`mediaBytes` 92,279,766，`voiceFiles` 5,160、`voiceBytes` 74,968,081。指针候选 `channels/{dev,beta,stable}.candidate.json` 指向 catalog 590f2755…（published_at 2026-12-05T16:00:00+08:00，未上传）。
- 语义目录：398 条 drill（r2-v44 339 + 新 59）；taxonomy 新增 `equipment/heavy-furniture`。
- plan.json（上传计划，未执行）：1729 项，其中 59 项是 R2 已有的视频（`alreadyOnR2:true`）；需上传 1670 个对象 40,627,633 字节，其中 catalog 引用的 844 个（721 语音 + 118 封面/缩略图 + 5 份 JSON）共 25,019,387 字节；其余 `inCatalog:false` 的是 pending 条目的语音，正式发布时可先不传。
- r2-v44 原有条目的元数据刷新规则同上一版（见 report.json `curatedFollowedText` / `curatedKeptDiffersFromText`：跟文本走 muscleGroups 2、equipment 3、equipmentEn 45；保留 r2-v44 值 equipment 14、muscleGroups 6）。

## 校验（本版，全部 0 错、无新增 WARN）

- `python3 tools/action-package-v3/text.py`：446 条，0 失败 0 警告（weakWords 1，与改动前同）；`--tempo`：0 命中。
- `python3 tools/ai-tags/validate.py --strict`：497 条 0 ERROR；1 条 WARN（h-supported-dumbbell-wrist-ulnar-deviation，旧条，与上一版相同，无新增）。
- `python3 tools/audit-r1/check_rc.py --pack /workspace/work/pack-r1-audit-rc`：399 项、398 个 voiceGuide、5,074 句动作语音 + 86 共用词，**0 错误 0 警告**。
- `cd tools/app-pack && python3 -m unittest test_catalog_pointer`：7/7 通过。
- **SDK Dart 预检没跑**：本沙盒没有可用的 Flutter；r44 预检写死了 r2-v44。正式上传前需在 Codex 机上按 r44 写法改一份 r45 预检跑过（本次 check_rc 已按 `pose_hub_app_test_pack.dart` 补了结构规则，但不是 Dart 实跑）。

## 待开哥定

1. **meta-r1 59 条成片是不透明 720×720**（见上 ⚠️）：要上 App 需渲染机出 rgb-alpha 打包版，或 App 支持不透明循环；之后再把 availableForApp/Training 改 true。
2. **疑似重复两对**：obliques-B 与 h-band-pallof（r2-v44 都已发布）；h-standing-trunk-rotation 与 h-horse-stance-twist-reach（meta-r1 新增，本版都已随成片进 actions[]）。原样保留。
3. 下批：s-9090 新稿 + s-9090-r4.js 重渲；h-short-side-plank 动画修改；pending 98 条成片出齐后另出一版。

## 问题 / 卡住的

- 无卡住两次以上的步骤。
- 新并入 59 条没有渲染机的 source/layer manifest，`qa` 只有 R2 回执；封面/缩略图是本沙盒从循环第 0 帧生成的，未人工挑帧。
- 新音频 398 + 上一版 723+9 句只有技术审核，未人工试听。

<details><summary>文本改动的 272 条 id（r2-v44 原有条目）</summary>

abs-A、abs-B、abs-C、adductors-A、adductors-B、adductors-C、chest-A、chest-B、chest-C、deltoids-A、deltoids-B、deltoids-C、erectors-B、erectors-C、forearms-A、forearms-B、forearms-C、g-cable-hip-abduction、g-cable-hip-extension、glute-max-A、glute-max-B、glute-max-C、h-9090-liftoff、h-adductor-rock、h-anchored-nordic-eccentric-pause、h-banana、h-band-biceps-curl、h-band-chest-fly、h-band-face-pull、h-band-hip-extension、h-band-hip-ir、h-band-leg-out、h-band-pallof、h-band-pull-apart、h-band-row、h-band-shoulder-ir、h-band-standing-abduction、h-band-standing-adduction、h-band-stepout、h-band-straight-leg-raise、h-band-triceps-pressdown、h-bear-plank、h-bent-knee-calf-raise、h-biceps-self、h-bilateral-farmer-hold-native、h-bilateral-upper-back-hug、h-breaking-six-step-slow、h-bridge-march、h-bridge-overhead、h-bulgarian、h-butterfly-active、h-calf-raise、h-catcow-quad、h-chair-elbow-triceps-stretch、h-chair-kickback、h-chair-lat、h-chair-progressive-front-split-native、h-chair-single-leg-hip-thrust、h-chair-sit-to-stand、h-close-stance-forward-fold-native、h-cobra、h-couch-stretch、h-countertop-wrist-weight-shift、h-crossbody、h-crunch、h-db-calf-raise、h-db-curl、h-db-floor-press、h-db-front-raise、h-db-hammer-curl、h-db-kickback、h-db-overhead-shrug、h-db-overhead-triceps-extension、h-db-press、h-db-reverse-curl、h-db-shrug、h-db-split-squat、h-db-supported-calf-raise、h-db-zottman-curl、h-dd-shoulder、h-donkey-kick、h-doorframe-assisted-pistol-squat、h-doorframe-forearms-pec-native-r3、h-doorway-bar-foot-assisted-full-pull-up、h-doorway-bar-full-chin-up、h-doorway-bar-negative-pull-up、h-feet-elevated-pike-pushup、h-fixed-bar-vertical-pull、h-forearm-plank、h-forward-lunge、h-full-bridge-controlled-hold、h-goblet-squat、h-half-kneeling-quad-stretch、h-half-kneeling-single-arm-band-pulldown、h-hands-free-active-9090-transfer、h-hip-gate、h-incline-pushup、h-inner-thigh、h-kb-swing、h-knee-hug、h-knee-wall-dorsiflexion-native、h-kneeling-ab-wheel-rollout、h-kneeling-instep-stretch、h-kneeling-pushup、h-lateral-step-lunge、h-long-lever-copenhagen-hold、h-low-foot-assisted-elbow-support-shift、h-mountain-climber、h-open-book、h-overhead-triceps-stretch、h-pike-pushup、h-pike-scapular-elevation、h-plank-side-step、h-prone-hand-behind-back-lift-off、h-prone-lat-pulldown、h-prone-y-back-extension-hold、h-quad-cars、h-quadruped-palm-lift、h-quadruped-rockback、h-reverse-clam、h-reverse-crunch、h-reverse-lunge、h-russian-twist、h-seated-band-ankle-eversion、h-seated-band-hip-external-rotation、h-seated-reachback、h-short-side-plank、h-shoulder-height-band-external-rotation、h-side-er、h-side-leg-raise、h-single-leg-towel-slider-curl、h-slider-body-saw、h-split-stance-single-arm-band-row、h-squat、h-stair-single-leg-full-range-calf-raise、h-standing-arm-extension-stretch、h-standing-band-hip-adduction、h-standing-forearm-rotation、h-standing-single-arm-band-curl、h-standing-wrist-deviation、h-standing-wrist-extensor-stretch、h-step-jack、h-straight-arm-hang-native、h-straight-leg-table-inverted-row、h-suitcase-hold、h-suitcase-march、h-sumo-pry、h-superman、h-supine-active-straight-leg-raise、h-supine-bilateral-leg-raise、h-supine-cactus-chest、h-supine-heel-slide、h-supine-straddle-upper-back-shift、h-supine-twist、h-supported-dumbbell-wrist-ulnar-deviation、h-supported-single-leg-calf、h-tib-raise、h-towel-behind、h-towel-isometric-curl、h-towel-pass、h-towel-pulldown、h-unsupported-star-reach-native、h-wall-angel、h-wall-calf、h-wall-calf-bent-knee、h-wall-forearm-slide-lift-off、h-wall-half-kneeling-thoracic-sweep、h-wall-palm-lift、h-wall-pec、h-wall-single-leg-tibialis-long-hold、h-wall-straddle、h-wall-supported-bent-knee-single-leg-calf-raise、h-wall-wrist-flexor-stretch、hamstrings-A、hamstrings-B、hamstrings-C、hip-abductors-A、hip-abductors-B、hip-abductors-C、hip-flexors-A、hip-flexors-B、hip-flexors-C、lats-A、lats-B、lats-C、n-chair-wiper、n-half-split、n-leg-circles、n-pelvis-circle、n-prone-hip-ext、n-prone-ir、n-seated-ir-drop、n-seated-knee-lift、n-seated-squeeze、n-seated-straddle-active-fold、n-slider-lateral、n-squat-shift、n-straddle-fold、n-thomas-test、n-wide-fold、n-windshield、o-chair-knee-extension、o-seated-calf-raise、o-seated-catcow、o-seated-fig4、o-seated-ham、o-seated-hip-er、o-seated-sidebend、o-seated-twist、o-stand-crossreach、o-stand-ham、o-stand-lunge、o-stand-quad、o-stand-sidebend、o-supported-ankle-eversion、o-supported-ankle-inversion、o-supported-ankle-pump、o-supported-hip-airplane、o-supported-hip-hitch、o-supported-hip-ir、o-supported-knee-curl、o-supported-march、o-supported-mini-squat、o-supported-single-leg-rdl、o-supported-star-reach、o-wall-hip-hinge-stretch、obliques-A、obliques-B、obliques-C、quadriceps-A、quadriceps-B、quadriceps-C、rotator-cuff-A、rotator-cuff-B、rotator-cuff-C、s-butterfly、s-figure4、s-frog、s-lizard、s-pigeon、s-seated-fold、scapular-A、scapular-B、serratus-A、serratus-B、serratus-C、t-flare-side-hold、t-hollow-flutter-kick、t-hollow-rock、t-lsit-open-close、t-lsit-tuck、t-lsit-tuck-planche-switch、t-lsit-vsit-circles、t-lsit-wide、t-seated-straddle-ext、t-seated-straddle-lift-1leg、t-seated-straddle-lifts、t-standing-neck-isometric、t-straddle-hold、t-tuck-planche、t-vsit、t-wall-handstand-straddle-lower、triceps-A、triceps-B、w-bird-dog、w-chair-hip-thrust、w-clamshell、w-dead-bug、w-feet-on-chair-bridge、w-fire-hydrant、w-prone-swimmer、w-wall-sit

</details>

<details><summary>换语音的 61 条 id（r2-v44 原有条目）</summary>

h-anchored-nordic-eccentric-pause、h-breaking-six-step-slow、h-bridge-march、h-chair-progressive-front-split-native、h-countertop-wrist-weight-shift、h-db-calf-raise、h-dd-shoulder、h-doorframe-assisted-pistol-squat、h-doorway-bar-negative-pull-up、h-feet-elevated-pike-pushup、h-full-bridge-controlled-hold、h-half-kneeling-single-arm-band-pulldown、h-hands-free-active-9090-transfer、h-hip-gate、h-kneeling-ab-wheel-rollout、h-long-lever-copenhagen-hold、h-low-foot-assisted-elbow-support-shift、h-prone-lat-pulldown、h-prone-y-back-extension-hold、h-seated-reachback、h-shoulder-height-band-external-rotation、h-single-leg-towel-slider-curl、h-split-stance-single-arm-band-row、h-stair-single-leg-full-range-calf-raise、h-standing-band-hip-adduction、h-standing-single-arm-band-curl、h-straight-leg-table-inverted-row、h-suitcase-hold、h-suitcase-march、h-sumo-pry、h-supine-active-straight-leg-raise、h-supine-straddle-upper-back-shift、h-supported-dumbbell-wrist-ulnar-deviation、h-towel-pulldown、h-wall-calf-bent-knee、h-wall-forearm-slide-lift-off、h-wall-half-kneeling-thoracic-sweep、h-wall-single-leg-tibialis-long-hold、h-wall-straddle、h-wall-supported-bent-knee-single-leg-calf-raise、hamstrings-B、n-seated-straddle-active-fold、n-thomas-test、o-seated-ham、o-stand-quad、o-stand-sidebend、quadriceps-C、s-butterfly、s-pigeon、scapular-A、serratus-A、t-hollow-flutter-kick、t-hollow-rock、t-lsit-open-close、t-lsit-tuck、t-seated-straddle-ext、t-seated-straddle-lifts、t-wall-handstand-straddle-lower、triceps-A、w-bird-dog、w-prone-swimmer

</details>

<details><summary>新并入 actions[] 的 59 条 id</summary>

h-band-bent-over-row、h-band-overhead-pull-apart、h-bear-bird-dog、h-bowler-squat、h-bridge-knee-open、h-camel-pose、h-carioca-walk、h-chair-lateral-leg-swing、h-chair-seated-db-lateral-raise、h-chair-seated-db-shoulder-press、h-chair-sissy-squat、h-cross-legged-sit-to-stand、h-db-arnold-press、h-db-cuban-press、h-db-farmer-walk、h-db-floor-pullover、h-db-floor-skull-crusher、h-db-horse-stance-lateral-raise、h-db-reverse-lunge、h-db-side-bend、h-db-single-leg-rdl、h-db-staggered-stance-rdl、h-db-standing-alternating-front-raise、h-db-upright-row、h-db-waiter-march、h-deep-squat-heel-raise、h-duck-walk、h-forearm-plank-hip-twist、h-forearm-plank-knee-tap、h-forearm-plank-rock、h-gate-pose、h-half-kneeling-hip-rock、h-half-kneeling-overhead-reach、h-horse-stance-twist-reach、h-pilates-saw、h-plank-alternating-arm-reach、h-prone-reverse-snow-angel、h-prone-scorpion、h-reverse-lunge-knee-drive、h-shin-box-get-up、h-shoulder-cars、h-side-lying-neck-lift、h-side-lying-oblique-v-up、h-side-plank-reach-through-straight、h-skater-squat、h-split-stance-overhead-reach、h-squat-to-stand、h-standing-knee-to-elbow、h-standing-trunk-rotation、h-sumo-shoulder-twist、h-supine-alternating-leg-lower、h-supine-band-march、h-supine-toe-reach-crunch、h-supine-toe-tap、h-tall-kneeling-hip-hinge、h-tall-kneeling-overhead-reach、h-towel-overhead-side-bend、h-toy-soldier-kick、h-typewriter-pushup

</details>

## 待办（fix-r1 审定后，mhgd 2026-12-05 16:34）
- HipLab 目前不读 `availableForApp`：h-band-pallof（与 obliques-B 重复，已标 false）及 59 条 meta-r1 的隐藏标记在 HipLab 里暂不生效。本批不改 App，留作 SDK/HipLab 后续接入项。
- fix-r1 审定：s-9090 用 r7（不回 r4）；h-short-side-plank hl1、h-pistol-box-squat r3、马步平举转体改名、ulnar 替代、54 条清单均通过；obliques-B 保留、h-band-pallof 隐藏已定。
