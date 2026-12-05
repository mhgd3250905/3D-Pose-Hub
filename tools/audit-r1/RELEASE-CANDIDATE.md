# 全库审核 r1 · 发布候选（r2-v45 候选，未发布）

分支 `release/fitness-r1-audit`：从 `release/fitness-meta-r1 @c035e7b5` 开，合入 `qua/audit-r1 @bd1a99d5`。audit-r1 本身就是从 c035e7b5 往后提交，**快进合入，0 冲突**；audit 只改了 `catalog/production/v3-text`（403 个文件）、`catalog/ai-tags/actions`（402）和 `tools/audit-r1/` 文档，**family.json / recipes 一个没动**，所以 meta-r1 新增 103 条的 `reviewed:false`、`releaseEligible:false` 原样保留（103 条全部核对过：recipe 与 family 均为 false/false）。

本次**没有**上传 R2、没有切指针、没有合 main、没有在飞书发消息。pack 候选在仓库外：`/workspace/work/pack-r1-audit-rc/`。包名按下一版暂定 `r2-v45`（新语音路径 `voice/<id>/r2-v45/...`、共用词 `voice/_common/r2-v45/...`）；若正式发布换名，需重跑出包脚本。

出包脚本（本次新增）：
- `tools/audit-r1/build_rc.py`：从不可变的 `release/app-pack-r2-v44` 出候选（同 v42/v43/v44 的 append-only 规则：旧对象路径不复用、旧语音按同文本沿用、只有新音频进上传计划）。
- `tools/audit-r1/check_rc.py`：离线自检（按 SDK `pose_hub_voice_guide.dart` 的解析规则 + 指针校验 + 字节/SHA 核对）。
- `tools/audit-r1/gen_common.py`、`gen_extra.py`：本次补生成的 9 句（见下），同一管线 `voice_fill_r2_v42.checked_clip`。

重跑：
```sh
python3 tools/audit-r1/build_rc.py --out /workspace/work/pack-r1-audit-rc --source-commit bd1a99d5f776a4c1fe4b101a1e3502b80d0d2e20 --published-at 2026-12-05T16:00:00+08:00
python3 tools/audit-r1/check_rc.py --pack /workspace/work/pack-r1-audit-rc
```

## 数字一览（相对 r2-v44）

| 项 | 数 |
|---|---|
| catalog.json actions | 340（与 r2-v44 同一批，媒体一个没换） |
| 新增条目（有文本、不在 r2-v44） | **157** = fitness-meta-r1 新增 **103** + 更早就有文本但从没出过包的 **54** |
| 文本改了（catalog 里 poseHubText 与 r2-v44 不同） | **273** 条，全部来自 audit-r1（c035e7b5→bd1a99d5）；另 16 条文本没变，51 条没有 v3-text（50 条旧 t-* 等 + breaking-airflare）原样沿用 |
| 换了语音（catalog 内） | **62** 条动作、**247** 句换成新音频；另新增共用词 **8** 句（4 词 × 中英）；去掉 **154** 句旧音频（146 句 phase.* 文字已过期且从不念、8 句旧 guide 句已不在新 voiceGuide 里） |
| 缺媒体 | **157** 条（即全部新增条目），不进 catalog.json actions[]，放 `pending-actions.json` |
| voiceGuide 从文本重建后与 r2-v44 不同 | 67 条（含 17 条清单里的 7 条，见下） |

117 条新生成语音（724 句里 723 句 pass）全部用上：247 句进 catalog（62 条 r2-v44 动作），476 句给 54 条未出包条目（在 pending-actions.json 里）。117 条里 t-lsit-tuck-planche-switch 无变化句，只核对。

**t-seated-straddle-lifts 英文 g.rem.1「Both legs straight」**：audit 新合成的审计不过，按 mhgd 同意沿用 r2-v44 已发布 `voice/t-seated-straddle-lifts/r2-v16/en/g.rem.1.m4a`（同文本）；中文 g.rem.1 用新音频。

**通用语音 p.di / p.set / u.sets / p.last_set**：r2-v44 voiceCommon 没有；`/workspace/work/meta-r1-out` 里也没有（meta-r1 RELEASE.md 写的 `/workspace/work/ph-meta-voice/out` 在本沙盒不存在）。已按同一管线生成 8 句（zh-CN-XiaoxiaoNeural +6%、en-US-JennyNeural +4%、-16 LUFS），全部技术审核通过，加进 voiceCommon（78→86）：

| key | zh | en |
|---|---|---|
| p.di | 第 0.39s -16.1 LUFS | Set 0.58s -16.6 LUFS |
| p.set | 第 0.39s -16.1 LUFS | Set 0.58s -16.6 LUFS |
| u.sets | 组 0.44s -16.0 LUFS | sets 0.65s -16.1 LUFS |
| p.last_set | 最后一组 0.88s -16.2 LUFS | Last set 0.88s -16.0 LUFS |

另补 1 句：h-db-farmer-walk 中文 name「双哑铃原地农夫走」（meta-r1 发布分支改了名，meta-r1-out 里是旧名音频），同管线生成，pass。

**语音来源统计**（catalog + pending 全部句子）：沿用 r2-v44 同句 3615、audit-r1 新音频 723、fitness-meta-r1（meta-r1-out）427、本次补生成 1（+ 共用词 8）。

## pack 候选目录与 manifest 摘要

目录 `/workspace/work/pack-r1-audit-rc/`（不进 git），1171 个文件、36,831,082 字节。`SHA256SUMS` 列全部文件，其 SHA-256 `6fad1ba06c92842afe25ceeab3dc16d12454046d2e5d3842bb2dd280b1feea4e`。

| 文件 | 字节 | SHA-256 |
|---|---|---|
| catalog.json | 7,210,664 | `f3f683680c8da8c08de16c7a8c925c1909ba245ba19d75d5a6a405c6b8a6824f` |
| catalog/catalog.json（语义目录） | 453,493 | `7bcc68d3ae1fa2892f6ff1f2326eb6b830c606d47f7f07e59e02951c1a601b16` |
| pending-actions.json | 2,130,836 | `3cabe3d39959487dee21a52a190e753d2a43fd04c5de348cd9872c8c7a6bd46f` |
| voice-manifest.json | 3,133,819 | `e504a16669bd2a12b1884a4e25cbcb3119ba523153d0f9b19813aaac9488d52a` |
| voice-receipts.json | 552,888 | `3c9ae6c46a1518c01aee78815f3af29c2840c97686a9cb7aa8fb7e4b55a0d058` |
| plan.json | 368,664 | `89e243ff03ec5a7c4ae8c9ad4283820cf489098eef82f49216dca07e53955e18` |
| report.json | 32,047 | `7a1511fb12ddbac7a37ff80747ad5ee64caf5e52ca9ec56499ca0fe9f6bad00a` |

- catalog.json：340 项，voiceCommon 86 句，动作语音 4,594 句；mediaDistribution `voiceFiles` 4680、`voiceBytes` 65,075,823；media 1,020 个对象不变。指针候选 `channels/{dev,beta,stable}.candidate.json`（published_at 2026-12-05T16:00:00+08:00，未上传）。
- 语义目录：drills 文本字段跟着刷新；taxonomy 新增 `equipment/heavy-furniture`（取自 ai-tags vocabulary，audit 把 sofa-bed-anchor 并进来了）。
- voice-manifest.json：全部语音一览（common + 每条动作 + pending），带来源计数；voice-receipts.json：本次新音频 1159 个对象（22,756,747 字节），其中 255 个被 catalog 引用，其余给 pending 条目。
- plan.json（上传计划，未执行）：1163 个对象；catalog 引用的 259 个（255 语音 + 4 份 JSON）共 13,161,139 字节；`inCatalog:false` 的是 pending 条目的语音，正式发布时可先不传。
- 改动的元数据字段：每条按当前 v3-text 刷新 nameZh/En、purpose、cues/cuesEn、primaryCue、commonErrors、cautions、phases、training、defaultDose、unilateral/startingSide、reviewStatus、poseHubText、aiTags、证据 SHA、rhythm.executionSource；r2-v44 自己另行维护过的字段（muscleGroups、equipment、position、category、contraindications、alternative、rhythm.execution）只在 r2-v44 原本与旧文本一致时才跟新文本走（muscleGroups 2、equipment 3、equipmentEn 45 条跟了），仍与新文本不同而保留 r2-v44 值的：equipment 14 条、muscleGroups 6 条（明细见 report.json `curatedKeptDiffersFromText`）。

## 校验

- `python tools/action-package-v3/text.py`：446 条，0 失败 0 警告；`--tempo`：0 命中。
- `python tools/ai-tags/validate.py --strict`：497 条 0 ERROR；1 条 WARN（h-supported-dumbbell-wrist-ulnar-deviation 器械场景，旧条，meta-r1 时就有；meta-r1 记录 2 条 WARN，现在 1 条，无新增）。
- `python tools/audit-r1/check_rc.py`：0 错误 0 警告（339 个 voiceGuide 按 SDK 规则可解析；每句会念到的 name/primaryCue/g.*/共用词/报数在中英两语都有文件且文字与当前文本一致；每个语音路径要么是 r2-v44 已发布对象（字节/SHA 一致）要么在候选目录里；新对象不复用旧路径；媒体与 r2-v44 一致；总数对得上）。
- `python -m unittest tools/app-pack/test_catalog_pointer.py`：7/7 通过。
- **SDK Dart 预检（r44_preflight_test.dart 那套）没跑**：本沙盒没有装好的 Flutter（只有 flutter.tar.xz），而且 r44 预检是写死 r2-v44 单条改名的。正式上传前需在 Codex 机上按 r44 写法改一份 r45 预检（本地/候选指针两种模式）跑过。

## 缺媒体（157 条，全部在 pending-actions.json，不进 actions[]）

fitness-meta-r1 103 条：
- 已出成片但本沙盒没有 app-pack 导出回执（R2 fitness-20261205 的成片，没转成 `media/<id>/<rev>/*.rgb-alpha.mp4/cover/thumbnail` 也没有 bytes/SHA，可引用不了）59 条：h-band-bent-over-row、h-band-overhead-pull-apart、h-bear-bird-dog、h-bowler-squat、h-bridge-knee-open、h-camel-pose、h-carioca-walk、h-chair-lateral-leg-swing、h-chair-seated-db-lateral-raise、h-chair-seated-db-shoulder-press、h-chair-sissy-squat、h-cross-legged-sit-to-stand、h-db-arnold-press、h-db-cuban-press、h-db-farmer-walk、h-db-floor-pullover、h-db-floor-skull-crusher、h-db-horse-stance-lateral-raise、h-db-reverse-lunge、h-db-side-bend、h-db-single-leg-rdl、h-db-staggered-stance-rdl、h-db-standing-alternating-front-raise、h-db-upright-row、h-db-waiter-march、h-deep-squat-heel-raise、h-duck-walk、h-forearm-plank-hip-twist、h-forearm-plank-knee-tap、h-forearm-plank-rock、h-gate-pose、h-half-kneeling-hip-rock、h-half-kneeling-overhead-reach、h-horse-stance-twist-reach、h-pilates-saw、h-plank-alternating-arm-reach、h-prone-reverse-snow-angel、h-prone-scorpion、h-reverse-lunge-knee-drive、h-shin-box-get-up、h-shoulder-cars、h-side-lying-neck-lift、h-side-lying-oblique-v-up、h-side-plank-reach-through-straight、h-skater-squat、h-split-stance-overhead-reach、h-squat-to-stand、h-standing-knee-to-elbow、h-standing-trunk-rotation、h-sumo-shoulder-twist、h-supine-alternating-leg-lower、h-supine-band-march、h-supine-toe-reach-crunch、h-supine-toe-tap、h-tall-kneeling-hip-hinge、h-tall-kneeling-overhead-reach、h-towel-overhead-side-bend、h-toy-soldier-kick、h-typewriter-pushup
- 渲染机还在渲 44 条：h-bear-foot-lift、h-bear-rock-back、h-bear-shoulder-tap、h-bear-to-pike、h-bird-dog-crunch、h-chair-seated-arm-opener、h-chair-seated-db-concentration-curl、h-chair-seated-heel-dig、h-chair-seated-hinge-reach、h-chair-seated-hinge-reverse-fly、h-chair-seated-overhead-reach、h-chair-seated-toe-raise、h-crab-toe-touch、h-db-glute-bridge、h-db-sumo-squat、h-db-windmill、h-double-pigeon、h-frog-pump、h-hollow-arch-roll、h-horse-stance、h-horse-stance-arm-opener、h-horse-stance-overhead-reach、h-horse-stance-side-bend、h-jefferson-curl、h-kneel-to-squat、h-lateral-plank-walk、h-overhead-reach-calf-raise、h-pistol-box-squat、h-plank-to-down-dog、h-prone-alternating-leg-lift、h-quadruped-alternating-arm-reach、h-reverse-lunge-twist、h-rolling-like-a-ball、h-skandasana-hold、h-standing-arm-circles、h-standing-figure4-squat、h-standing-y-raise、h-sumo-squat-calf-raise、h-supine-bent-knee-fallout、h-supine-overhead-arm-raise、h-towel-slider-pike、h-wall-leg-swing-fb、t-kneeling-fingertip-plank、t-tabletop-leg-raise。其中 43 条就是 Hark 线（这 43 条连语音也没有）；h-pistol-box-squat 是 qua 线，语音齐。meta-r1 RELEASE.md 写「无成片 44 条」，与「Hark 线 43 条」差的就是这一条。

更早就有文本、从没出过包的 54 条（pushup-library-r1、home-essentials-r3、t-roll-* 颈部/泡沫轴等；audit 给它们重录了全套语音）：h-alternating-heel-touch、h-archer-pushup、h-clap-pushup、h-decline-pushup、h-diamond-pushup、h-hamstring-bridge-walkout、h-hand-release-pushup、h-happy-baby、h-hindu-pushup、h-jumping-jack、h-lateral-squat-walk、h-march-in-place、h-pause-pushup、h-prone-pec-stretch、h-seated-towel-calf-stretch、h-self-resisted-row、h-side-lying-quad-stretch、h-single-leg-balance-hold、h-single-leg-pushup、h-skater-bound、h-spiderman-pushup、h-staggered-pushup、h-standard-pushup、h-step-back-squat-thrust、h-step-down-heel-tap、h-supine-active-hamstring-stretch、h-supine-cross-knee-press、h-supine-knee-to-opposite-shoulder、h-tempo-pushup、h-wall-pushup、h-wall-triceps-extension、h-wide-pushup、n-passive-middle-split、o-bicycle-crunch、o-floor-glute-bridge、o-squat-jump-stick、t-crab-reach、t-plyo-pushup、t-prone-y-raise、t-quadruped-neck-control、t-roll-chest-opener、t-roll-hamstrings、t-roll-lateral-thigh、t-roll-lats、t-roll-quads、t-roll-upper-back、t-spanish-squat、t-standing-chin-tuck、t-standing-levator-stretch、t-standing-neck-extensor-stretch、t-standing-scalene-stretch、t-standing-shrug-release、t-supine-chin-tuck-head-lift、t-supine-head-rotation

## 缺语音（只在 pending 里）

Hark 线 meta-r1 50 条没有任何语音（本沙盒里没有 mhgd 那边的 voice 产物）：渲染中 43 条 + 已出片 7 条（h-chair-seated-db-lateral-raise、h-chair-seated-db-shoulder-press、h-db-floor-skull-crusher、h-db-reverse-lunge、h-db-single-leg-rdl、h-db-staggered-stance-rdl、h-supine-alternating-leg-lower）。等 mhgd 交语音或成片出齐后再补；明细 `pending-missing-voice.json`（398 句）。catalog.json 里的 340 条 **0 缺句**。

## 待开哥定

1. **疑似重复两对**：obliques-B（r2-v44 已发布）与 h-band-pallof（r2-v44 已发布）；h-standing-trunk-rotation 与 h-horse-stance-twist-reach（都是 meta-r1 新增、都已出片）。本候选两对都原样保留。
2. **s-9090**：r2-v44 已发布语音是旧动作「90/90 坐姿换髋」（次数、换边）。**本次已换成新语音**：zh/en 的 name「90/90 坐姿拉胯 / 90/90 Hip Stretch」、primaryCue、g.set.1–3 共 10 句是 audit-r1 新音频；旧的 phase.* 6 句和 g.rem.0/1 4 句去掉。⚠️ 但 **视频没换**：r2-v44 的 s-9090 成片还是 `s-9090-wu1.js`（Flare 热身那版「换髋」，媒体 r2-v26），新文本对应的是 `s-9090-r4.js`（静态拉伸、计时 2×30 s、每侧分开）。照本候选发出去，画面是来回换髋、语音说保持拉伸，对不上。要么先按 s-9090-r4 出片替换，要么这一条暂退回 r2-v44 文本+语音。请开哥定。
3. **17 条 voiceGuide 从文本重建**（qua-a 审出的 r2-v44 里仍是 first-2-reps 的那 17 条）：h-seated-band-hip-external-rotation、h-shoulder-height-band-external-rotation、h-side-er、h-side-leg-raise、h-single-leg-towel-slider-curl、h-slider-body-saw、h-split-stance-single-arm-band-row、h-squat、h-stair-single-leg-full-range-calf-raise、h-standing-arm-extension-stretch、h-standing-band-hip-adduction、h-standing-forearm-rotation、h-standing-single-arm-band-curl、h-standing-wrist-deviation、h-standing-wrist-extensor-stretch、h-step-jack、h-straight-leg-table-inverted-row。全部已按当前 v3-text 重编；其中 7 条节奏/提醒确有变化，新 guide 与 r2-v44 不同（h-shoulder-height-band-external-rotation、h-single-leg-towel-slider-curl、h-split-stance-single-arm-band-row、h-stair-single-leg-full-range-calf-raise、h-standing-band-hip-adduction、h-standing-single-arm-band-curl、h-straight-leg-table-inverted-row），其余 10 条重编后与 r2-v44 一致（h-seated-band-hip-external-rotation、h-side-er、h-side-leg-raise、h-slider-body-saw、h-squat、h-standing-arm-extension-stretch、h-standing-forearm-rotation、h-standing-wrist-deviation、h-standing-wrist-extensor-stretch、h-step-jack）。说明：v3-text 写的 `phaseCues: none` 在出包时按 build_r2_v42 规则编成 `first-2-reps`——SDK（ugk-3d-pose-sdk `pose_hub_voice_guide.dart`）计次 guide 只认 `first-2-reps`/`steps`，写 `none` 整个 guide 会被丢掉；而相位词只在 `rhythm.execution.phases` 带 `@phase.*` 标记时才念，本候选 340 条（r2-v44 也一样）0 条带标记，所以实际不念相位词，审核担心的「前 2 下念相位词拖拍」不会发生。
4. **h-short-side-plank**：高亮待改动画（本候选沿用 r2-v44 成片，只更新文本/语音）。
5. 包名 r2-v45、发布时 pending 的 157 条怎么并入（成片出齐后另出一版）。

## 问题 / 卡住的

- meta-r1 59 条已出片的成片无法引用：R2 fitness-20261205 的对象 key 与字节/SHA 回执不在本沙盒，`media.uuugk.win` 上按 `pack/r2-v1/media/<id>/...` 和 `fitness-20261205/...` 都是 404，所以全部按缺媒体处理。要并入需要渲染机那边的导出回执（同 export_r2_v43_media.py 的 source-receipt.json）。
- SDK Dart 预检未跑（见上）。
- 未发布也未人工试听：新音频 723+9 句只有技术审核。

<details><summary>文本改动的 273 条 id</summary>

abs-A、abs-B、abs-C、adductors-A、adductors-B、adductors-C、chest-A、chest-B、chest-C、deltoids-A、deltoids-B、deltoids-C、erectors-B、erectors-C、forearms-A、forearms-B、forearms-C、g-cable-hip-abduction、g-cable-hip-extension、glute-max-A、glute-max-B、glute-max-C、h-9090-liftoff、h-adductor-rock、h-anchored-nordic-eccentric-pause、h-banana、h-band-biceps-curl、h-band-chest-fly、h-band-face-pull、h-band-hip-extension、h-band-hip-ir、h-band-leg-out、h-band-pallof、h-band-pull-apart、h-band-row、h-band-shoulder-ir、h-band-standing-abduction、h-band-standing-adduction、h-band-stepout、h-band-straight-leg-raise、h-band-triceps-pressdown、h-bear-plank、h-bent-knee-calf-raise、h-biceps-self、h-bilateral-farmer-hold-native、h-bilateral-upper-back-hug、h-breaking-six-step-slow、h-bridge-march、h-bridge-overhead、h-bulgarian、h-butterfly-active、h-calf-raise、h-catcow-quad、h-chair-elbow-triceps-stretch、h-chair-kickback、h-chair-lat、h-chair-progressive-front-split-native、h-chair-single-leg-hip-thrust、h-chair-sit-to-stand、h-close-stance-forward-fold-native、h-cobra、h-couch-stretch、h-countertop-wrist-weight-shift、h-crossbody、h-crunch、h-db-calf-raise、h-db-curl、h-db-floor-press、h-db-front-raise、h-db-hammer-curl、h-db-kickback、h-db-overhead-shrug、h-db-overhead-triceps-extension、h-db-press、h-db-reverse-curl、h-db-shrug、h-db-split-squat、h-db-supported-calf-raise、h-db-zottman-curl、h-dd-shoulder、h-donkey-kick、h-doorframe-assisted-pistol-squat、h-doorframe-forearms-pec-native-r3、h-doorway-bar-foot-assisted-full-pull-up、h-doorway-bar-full-chin-up、h-doorway-bar-negative-pull-up、h-feet-elevated-pike-pushup、h-fixed-bar-vertical-pull、h-forearm-plank、h-forward-lunge、h-full-bridge-controlled-hold、h-goblet-squat、h-half-kneeling-quad-stretch、h-half-kneeling-single-arm-band-pulldown、h-hands-free-active-9090-transfer、h-hip-gate、h-incline-pushup、h-inner-thigh、h-kb-swing、h-knee-hug、h-knee-wall-dorsiflexion-native、h-kneeling-ab-wheel-rollout、h-kneeling-instep-stretch、h-kneeling-pushup、h-lateral-step-lunge、h-long-lever-copenhagen-hold、h-low-foot-assisted-elbow-support-shift、h-mountain-climber、h-open-book、h-overhead-triceps-stretch、h-pike-pushup、h-pike-scapular-elevation、h-plank-side-step、h-prone-hand-behind-back-lift-off、h-prone-lat-pulldown、h-prone-y-back-extension-hold、h-quad-cars、h-quadruped-palm-lift、h-quadruped-rockback、h-reverse-clam、h-reverse-crunch、h-reverse-lunge、h-russian-twist、h-seated-band-ankle-eversion、h-seated-band-hip-external-rotation、h-seated-reachback、h-short-side-plank、h-shoulder-height-band-external-rotation、h-side-er、h-side-leg-raise、h-single-leg-towel-slider-curl、h-slider-body-saw、h-split-stance-single-arm-band-row、h-squat、h-stair-single-leg-full-range-calf-raise、h-standing-arm-extension-stretch、h-standing-band-hip-adduction、h-standing-forearm-rotation、h-standing-single-arm-band-curl、h-standing-wrist-deviation、h-standing-wrist-extensor-stretch、h-step-jack、h-straight-arm-hang-native、h-straight-leg-table-inverted-row、h-suitcase-hold、h-suitcase-march、h-sumo-pry、h-superman、h-supine-active-straight-leg-raise、h-supine-bilateral-leg-raise、h-supine-cactus-chest、h-supine-heel-slide、h-supine-straddle-upper-back-shift、h-supine-twist、h-supported-dumbbell-wrist-ulnar-deviation、h-supported-single-leg-calf、h-tib-raise、h-towel-behind、h-towel-isometric-curl、h-towel-pass、h-towel-pulldown、h-unsupported-star-reach-native、h-wall-angel、h-wall-calf、h-wall-calf-bent-knee、h-wall-forearm-slide-lift-off、h-wall-half-kneeling-thoracic-sweep、h-wall-palm-lift、h-wall-pec、h-wall-single-leg-tibialis-long-hold、h-wall-straddle、h-wall-supported-bent-knee-single-leg-calf-raise、h-wall-wrist-flexor-stretch、hamstrings-A、hamstrings-B、hamstrings-C、hip-abductors-A、hip-abductors-B、hip-abductors-C、hip-flexors-A、hip-flexors-B、hip-flexors-C、lats-A、lats-B、lats-C、n-chair-wiper、n-half-split、n-leg-circles、n-pelvis-circle、n-prone-hip-ext、n-prone-ir、n-seated-ir-drop、n-seated-knee-lift、n-seated-squeeze、n-seated-straddle-active-fold、n-slider-lateral、n-squat-shift、n-straddle-fold、n-thomas-test、n-wide-fold、n-windshield、o-chair-knee-extension、o-seated-calf-raise、o-seated-catcow、o-seated-fig4、o-seated-ham、o-seated-hip-er、o-seated-sidebend、o-seated-twist、o-stand-crossreach、o-stand-ham、o-stand-lunge、o-stand-quad、o-stand-sidebend、o-supported-ankle-eversion、o-supported-ankle-inversion、o-supported-ankle-pump、o-supported-hip-airplane、o-supported-hip-hitch、o-supported-hip-ir、o-supported-knee-curl、o-supported-march、o-supported-mini-squat、o-supported-single-leg-rdl、o-supported-star-reach、o-wall-hip-hinge-stretch、obliques-A、obliques-B、obliques-C、quadriceps-A、quadriceps-B、quadriceps-C、rotator-cuff-A、rotator-cuff-B、rotator-cuff-C、s-9090、s-butterfly、s-figure4、s-frog、s-lizard、s-pigeon、s-seated-fold、scapular-A、scapular-B、serratus-A、serratus-B、serratus-C、t-flare-side-hold、t-hollow-flutter-kick、t-hollow-rock、t-lsit-open-close、t-lsit-tuck、t-lsit-tuck-planche-switch、t-lsit-vsit-circles、t-lsit-wide、t-seated-straddle-ext、t-seated-straddle-lift-1leg、t-seated-straddle-lifts、t-standing-neck-isometric、t-straddle-hold、t-tuck-planche、t-vsit、t-wall-handstand-straddle-lower、triceps-A、triceps-B、w-bird-dog、w-chair-hip-thrust、w-clamshell、w-dead-bug、w-feet-on-chair-bridge、w-fire-hydrant、w-prone-swimmer、w-wall-sit

</details>

<details><summary>换语音的 62 条 id</summary>

h-anchored-nordic-eccentric-pause、h-breaking-six-step-slow、h-bridge-march、h-chair-progressive-front-split-native、h-countertop-wrist-weight-shift、h-db-calf-raise、h-dd-shoulder、h-doorframe-assisted-pistol-squat、h-doorway-bar-negative-pull-up、h-feet-elevated-pike-pushup、h-full-bridge-controlled-hold、h-half-kneeling-single-arm-band-pulldown、h-hands-free-active-9090-transfer、h-hip-gate、h-kneeling-ab-wheel-rollout、h-long-lever-copenhagen-hold、h-low-foot-assisted-elbow-support-shift、h-prone-lat-pulldown、h-prone-y-back-extension-hold、h-seated-reachback、h-shoulder-height-band-external-rotation、h-single-leg-towel-slider-curl、h-split-stance-single-arm-band-row、h-stair-single-leg-full-range-calf-raise、h-standing-band-hip-adduction、h-standing-single-arm-band-curl、h-straight-leg-table-inverted-row、h-suitcase-hold、h-suitcase-march、h-sumo-pry、h-supine-active-straight-leg-raise、h-supine-straddle-upper-back-shift、h-supported-dumbbell-wrist-ulnar-deviation、h-towel-pulldown、h-wall-calf-bent-knee、h-wall-forearm-slide-lift-off、h-wall-half-kneeling-thoracic-sweep、h-wall-single-leg-tibialis-long-hold、h-wall-straddle、h-wall-supported-bent-knee-single-leg-calf-raise、hamstrings-B、n-seated-straddle-active-fold、n-thomas-test、o-seated-ham、o-stand-quad、o-stand-sidebend、quadriceps-C、s-9090、s-butterfly、s-pigeon、scapular-A、serratus-A、t-hollow-flutter-kick、t-hollow-rock、t-lsit-open-close、t-lsit-tuck、t-seated-straddle-ext、t-seated-straddle-lifts、t-wall-handstand-straddle-lower、triceps-A、w-bird-dog、w-prone-swimmer

</details>
