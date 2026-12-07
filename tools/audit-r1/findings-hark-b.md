# audit-r1 · Hark-B 待定与口径问题（h-db-lateral … h-seated-band-ankle-eversion，112 条）

分支 `hark/audit-r1-b`，基于 `origin/release/fitness-meta-r1@c035e7b5`。审核时间 2026-12-05。
已直接改的 13 条在各自 JSON 的 `review.audit-r1.changes` 里有记录；本文件只列口径问题和需要开哥/录音/动画定的事。

音频时限：沙盒语音包（`ph-meta-voice/out/packages`）里本名单有 21 条（h-db-reverse-lunge、h-db-single-leg-rdl、h-db-staggered-stance-rdl、h-db-sumo-squat、h-db-windmill、h-double-pigeon、h-frog-pump、h-hollow-arch-roll、h-horse-stance 及 -arm-opener/-overhead-reach/-side-bend、h-jefferson-curl、h-kneel-to-squat、h-lateral-plank-walk、h-overhead-reach-calf-raise、h-plank-to-down-dog、h-prone-alternating-leg-lift、h-quadruped-alternating-arm-reach、h-reverse-lunge-twist、h-rolling-like-a-ball）有实测时长，均按 durationSeconds 核过；其余按中文 4.5 字/秒、英文 2.8 词/秒估算。**112 条里没有引导句放不进时间窗（次数类 ≤ repSeconds−1 s，计时类句尾到下一句 ≥ 0.3 s）的情况**，报数位置（p.last_rep = 倒数第 2 下、计时倒数在最后 3 秒）全部正确。

## 口径问题

### 1. 草稿动作仍是旧稿口吻，没过 r3（22 条，已示范改 3 条）
名单里 22 条 `reviewStatus: draft-ai-needs-user-review`（来自 flare-warmup / 第三批草稿），共同问题：
- 书面腔和术语：「腹部收紧」「髋往后坐」「保持脚、髋、肩连成一线」「以胸口压垫代替主动停住」「肩关节前面」等；
- 主提示带句号、像说明书；常见错只有 1 条；6 条缺 `cautions`；9 条缺 `voiceGuide`；
- 单侧动作写死「右手/右肘/左膝」（违反 STYLE §4）：h-half-kneeling-single-arm-band-pulldown、h-prone-pec-stretch，另 h-lateral-squat-walk、h-march-in-place、h-hamstring-bridge-walkout 的讲解写死「往右/右脚先」；
- `training.source` 不是 `real-tempo r3`，节奏沿用动画切分（见下表个别过慢的）。

**建议口径**：草稿一律按 STYLE r3 全量重写——教练口语、主提示 ≤24 字不加句号、常见错 2 条、cautions 1–2 条「X 时 Y」、单侧去方位词、节奏按真实带练（source real-tempo r3）、补/改 voiceGuide（phaseCues none、≤2 句讲解），reviewStatus 升 `ai-reviewed-r3-needs-user-review`。**凡补了或改了 voiceGuide、主提示、名称的都要重新合成语音。**

已示范（已提交，需新合成语音）：h-pause-pushup、h-diamond-pushup、h-decline-pushup。

待按此口径改的 19 条：h-doorframe-assisted-pistol-squat、h-doorway-bar-negative-pull-up、h-feet-elevated-pike-pushup、h-full-bridge-controlled-hold、h-half-kneeling-single-arm-band-pulldown、h-hamstring-bridge-walkout、h-hand-release-pushup、h-hands-free-active-9090-transfer、h-happy-baby、h-hindu-pushup、h-jumping-jack、h-kneeling-ab-wheel-rollout、h-lateral-squat-walk、h-long-lever-copenhagen-hold、h-low-foot-assisted-elbow-support-shift、h-march-in-place、h-prone-lat-pulldown、h-prone-pec-stretch、h-prone-y-back-extension-hold。
（h-doorway-bar-foot-assisted-full-pull-up、h-doorway-bar-full-chin-up 已是 r3，但讲解也偏书面、只有 1 条常见错、voiceGuide 只有「最后一次」，可一并顺手过。）

### 2. 难度档位：v3 文本最多 3，ai-tags 用到 4
STYLE §5b 要求两边同值（1–3），但最难的动作 ai-tags 写了 4、文本写 3。全库 10 条，本名单 3 条：h-doorway-bar-full-chin-up、h-doorway-bar-negative-pull-up、h-full-bridge-controlled-hold（另有 h-pause-pushup 文本 2 / ai 3，不是封顶问题，是真不一致）。
**建议**：开哥定一个——（a）把 4 当「3+ 进阶」写进 STYLE §5b，允许 ai-tags=4 对应文本 3；或（b）ai-tags 统一压到 3。h-pause-pushup 建议两边都定 2（比标准俯卧撑难，但入门者能做）——都没改。

## 逐条待定

| id | 问题 | 建议 | 已改? | 需重录语音? |
|---|---|---|---|---|
| h-hip-gate | 名称「扶椅站姿开髋门」，不符「开胯类写开胯」 | 改「扶椅站姿开胯门」（en 不变） | 否 | 是（名称） |
| h-dd-shoulder | 计时引导 @12「胸口往大腿靠」和 @20「胸口沉向大腿」意思一样，听着像重复 | @20 改「腿后面紧就弯点膝盖」/"Tight legs? Bend your knees a bit"（from cautions[0]） | 否（只改了屏幕上的常见错） | 是（1 句） |
| h-hands-free-active-9090-transfer | `kind: rep_alternate`，但没有 perSide/repUnit；phases go 3.33/hold 1/back 3.33/rest 1.4 其实是一去一回 = 1 次完整往返（9.06 s，每次转换约 4.5 s，节奏合理），类型标错 | 改 `rep_cycle`（计数和时长不变），或改成 alternate：每侧约 4.5 s + repUnit left+right | 否 | 否 |
| h-hindu-pushup | 一下 8.0 s（rep_cycle），真实带练约 4.5–5 s；也缺 voiceGuide/cautions（草稿） | phases 约 go 2.0 / hold 0.5 / back 2.0 = 4.5 s，并入草稿重写 | 否 | 是（补 VG） |
| h-kneeling-ab-wheel-rollout | 一下 6.6 s 偏慢（真实约 4–5 s）；afterSet 只有 p.rest，没有 sec.75 共用词 | phases 约 go 2.0 / hold 0.5 / back 1.5 = 4.0；休息改 60 用 sec.60，或在 script.json 补 sec.75 | 否 | 视做法（补 sec.75 要合成） |
| h-prone-y-back-extension-hold | afterSet 只有 p.rest，休息 50 秒没有 sec.50 共用词 | 休息改 45 或 60，用现成 sec 词 | 否 | 否 |
| h-full-bridge-controlled-hold | 一下 10 s（含名字里的停 3 秒），节奏本身合理，但超过 text.py 8 s 上限，升 r3 后会报警告 | 升 r3 时加进 `LONG_REP_OK` 或停顿改计时 | 否 | 否 |
| h-pause-pushup | 难度文本 2 / ai-tags 3 | 见口径 2，建议两边都定 2 | 否 | 否 |
| h-fixed-bar-vertical-pull | 文本器械写 `pull-up-bar`，门框单杠 3 条写 `pullup-bar`（全库各 3 条：pull-up-bar = h-fixed-bar-vertical-pull、h-straight-arm-hang-native、scapular-B）；ai-tags 都是 pullup-bar | 文本统一成 `pullup-bar`（先确认 App 按哪个值筛选器械） | 否 | 否 |
| h-half-kneeling-hip-rock | ai-tags primaryMuscles 写 glute-max（屁股是发力的那块），文本 activeMuscles 写的是被拉开的 hip-flexors/quadriceps；两边口径不一样 | 低优先级：按 ai-tags 的惯例（拉伸/活动类主肌群写目标还是发力肌）统一 | 否 | 否 |
| h-db-shrug / h-pike-scapular-elevation | spec 注释写「1 组轻松 6–8 / 4–6 次」，剂量是 3×12 / 2×6 | 剂量按真实训练定，合理，不改；h-pike-scapular-elevation 里和剂量打架的注意事项已改 | 部分 | 否 |

## 已直接改（屏幕文字，无需重录）
h-db-reverse-curl、h-dd-shoulder、h-doorframe-forearms-pec-native-r3、h-incline-pushup、h-kneeling-pushup、h-mountain-climber、h-pike-scapular-elevation、h-russian-twist、h-db-windmill、h-quadruped-palm-lift（明细见各 JSON `review.audit-r1`）。
