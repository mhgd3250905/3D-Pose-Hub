# audit-r1 · Hark A 组审核记录（111 条：abs-A … h-db-kickback）

分支 `hark/audit-r1-a`，基于 `origin/release/fitness-meta-r1 @c035e7b5`。逐条核对介绍、打标、训练量、节奏、语音时长（中文 4.5 字/秒、英文 2.8 词/秒估算；沙盒 `ph-meta-voice/out/packages/` 有清单的 15 条按实测 durationSeconds）。
结论：105 条 r3 已审条目整体合格，没有医疗词、没有「开髋」，所有引导句都放得进各自时间窗（最长 4.7 s，落在 8 s 窗口里），计数与 repSeconds 一致。问题集中在 6 条 `draft-ai` 旧稿和少数重复句。

## 口径问题

### 1. draft-ai 旧稿没按 r3 规范（6 条）
`h-alternating-heel-touch`、`h-anchored-nordic-eccentric-pause`、`h-archer-pushup`、`h-clap-pushup`、`h-countertop-wrist-weight-shift`、`h-breaking-six-step-slow`。
共同问题：purpose/cues 是书面描述（「把重量移向屈肘侧」「肩胛离垫，左右侧弯」），不是教练口吻；缺 cautions 或 voiceGuide；ai-tags 难度用了 4（STYLE §5b 是 1–3、两边同值）；rep_alternate 缺 `repUnit: left+right` 或计数口径不是「左右各一次算 1 次」；phases 用动画时长（`source: draft training cadence`）。
建议口径：这 6 条按 r3 全套重写（教练口吻、cautions 1–2 条带退阶、voiceGuide、real-tempo r3 节奏、难度 1–3 两边同值），`reviewStatus` 改 `ai-reviewed-r3-needs-user-review`。
已示范 3 条：`h-archer-pushup`、`h-clap-pushup`、`h-countertop-wrist-weight-shift`（见下表）；nordic 只改了 ai 难度 4→3。剩下 3 条待定。

### 2. 一下超过 4.5 秒的动作（7 条，建议保留）
h-biceps-self 6.0、h-bridge-knee-open 6.0、h-band-stepout 6.0、h-db-cuban-press 6.0、h-cross-legged-sit-to-stand 6.0、h-anchored-nordic-eccentric-pause 8.6、h-breaking-six-step-slow 10.0（另外 h-catcow-quad、h-cobra 各 5.0）。
除 h-biceps-self 外都是「一下」里包含好几个动作（开合两次、迈两步、提肘+转+推、坐到站），按真实节奏说得过去，建议保留。h-biceps-self 是自己给阻力的慢弯举，2.5 上 + 2.5 下也算合理，要不要压到 4.5 s 请开哥定。

## 逐条

| id | 问题 | 建议 | 已改? | 需重录语音? |
|---|---|---|---|---|
| h-crossbody | cue3 和 cue2 几乎同一句（手扣手肘上方、肩别耸） | cue3 改为「手臂抬到跟肩膀差不多高，身子别跟着转」 | 是 | 否 |
| h-chair-elbow-triceps-stretch | cue3 重复主提示 | cue3 改为头/脖子要领；at20 引导句出处改指 cue1（句子不变） | 是 | 否 |
| h-bridge-march | commonErrors 两条同义；交替每侧 2.0 s 偏快 | err[1] 改「脚抬太高、腰拱起来」；每侧 3.0 s（1.0/0.8/1.0/0.2），repSeconds 6.0 | 是 | 否 |
| h-chair-progressive-front-split-native | 动画只有一把椅子，cautions 写「两边椅子」；错误重复；「腹股沟」 | 改「椅子要放稳」、err[2] 改后腿膝盖外翻、「大腿根」 | 是 | **是**：at20 英文「Hands on the chairs take some weight; legs relax」→ 建议「Your hand on the chair takes some weight; legs relax」 |
| h-db-calf-raise | commonErrors 两条都是「身子晃」；两句引导也都在说别晃 | err[1] 改「只踮一半」（已改）；afterRep5 引导建议换成「踮到最高再放」/「Rise all the way up」 | 部分 | 是（可选） |
| h-archer-pushup | draft：书面腔、无 cautions、无 voiceGuide、缺 repUnit、ai 难度 4 | 全套按 r3 重写，难度 3 | 是 | **是**：新 voiceGuide 2 句需新录 |
| h-clap-pushup | draft：书面腔、无 cautions、无 voiceGuide、节奏用动画 2+2 s、ai 难度 4 | 全套按 r3 重写，rep_updown 3.0 s，难度 3 | 是 | **是**：新 voiceGuide 1 句需新录 |
| h-countertop-wrist-weight-shift | draft：书面腔；每移一侧算 1 次，与「左右各一次算 1 次」口径不符；缺 perSide/repUnit/startingSide；每侧 4.0 s 偏慢 | 计数改左右算 1 次，startingSide left，每侧 3.0 s | 是 | 否（引导句没改；计数节奏变了，旧包需按新文本重跑） |
| h-anchored-nordic-eccentric-pause | draft：书面腔（「缓缓前倾」「协助恢复跪姿」）、purpose 不是「练哪里+有什么用」、只有 1 条 caution；ai 难度 4 | ai 难度已改 3；文字按口径 1 重写 | 难度已改 | 改文字后视情况 |
| h-alternating-heel-touch | draft：书面腔，无 voiceGuide；交替每侧 2.0 s | 按口径 1 重写；摸脚跟幅度小，每侧 2.0 s 可保留 | 否 | 新增 voiceGuide 需新录 |
| h-breaking-six-step-slow | draft：书面腔，主提示 26 字超 24 字上限，cue3 太长；Breaking 动作放健身库是否合适 | 按口径 1 重写；是否收进健身库请开哥定 | 否 | 改主提示后是 |
| abs-C / abs-B | v3 协同肌 triceps/deltoids 与 ai secondaryMuscles（obliques / triceps+lats）不完全对应 | 小出入，不影响筛选，暂不改 | 否 | 否 |
