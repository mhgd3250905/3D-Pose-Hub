# fitness-meta-r1 批次 D（qua）— Anti 线 b7–b9，11 条

分支 qua/fitness-meta-r1-D（基于 origin/qua/fitness-meta-r1 @0a540fae）。元数据记录 meta-D.json；写入脚本 write_text-D.py / write_ai_tags-D.py；自查 meta_check-D.py（meta_check.py 的副本，只换 COVER_AT 表和输出文件 meta-D.json）。共享脚本未改。

## 来源
- h-chest-slide-isolation：origin/antigravity/fitness-b7-anti @9fadc78e
- h-chair-lateral-leg-swing、h-half-kneeling-hip-rock：origin/antigravity/fitness-b8-anti（b37a3496）
- b9 八条：origin/antigravity/fitness-b9-anti @e3b1ff3f（分支头）。h-sumo-shoulder-twist 为复修版 6.5 s / 195 帧；h-supine-toe-reach-crunch、h-plank-alternating-arm-reach 含 44d0b9c5 复修。
- h-bowler-squat、h-chair-sissy-squat 正在 Anti 退修：spec 可能随退修更新，若更新需重跑 definition/语音（已写进各自 review.flags）。
- helper drill-anim/specs/_fb4a-body.mjs 与 main/meta-r1 同一 blob（b697b6de），无需另行检出。

## 查重（开哥 10:43：同一动作只留一条）
11 条均未与全库（origin/main + 全部远端分支 v3-text）重复，全部照常做。相近但动作不同的已写 review.flags：
- h-half-kneeling-hip-rock ↔ s-kneel-hipflex（同一跪姿；旧条静态保持 30 s，本条是动态摇动、按次数）← 最接近，请定夺
- h-chair-lateral-leg-swing ↔ t-wall-leg-arc-swing（面墙、高位新月弧）/ h-wall-leg-swing-fb（前后摆）
- h-skater-squat ↔ h-shrimp-squat（虾式，手握后脚）
- h-plank-alternating-arm-reach ↔ h-quadruped-alternating-arm-reach（跪撑版）
- h-bear-bird-dog ↔ w-bird-dog（膝盖着地）
- h-supine-toe-reach-crunch ↔ h-crunch
- 跨批次未查：B 批的 h-horse-stance-twist-reach 可能和 h-sumo-shoulder-twist 相近，合并时请对一下。

## 改名
- h-half-kneeling-hip-rock：半跪髋前推摇 → 半跪前后摇胯
- h-bear-bird-dog：熊式悬膝对侧伸展 → 熊式悬膝鸟狗
（都已查重，无重名）

## 10:50 追加检查
单侧/交替动作的 cue、voiceGuide 里不写死左右（startingSide 只记在字段里）；flags 只留需要拍板的；计数单位都是「次」；腹肌用 abs；没有 mobility 静态停留类；--dupes 未出现本批句子在 ≥4 个动作。

## 校验
text.py 0 报错 0 警告，--tempo 0；ai-tags validate 本批 0 报错 0 警告（全库唯一 ERROR 为新 id 未登记 production family，属预期）；meta_check-D 11/11 definitionComplete、missingRequiredFields 为空；语音 11×(10+4) 段，均 technical-passed，auditFailed 为空，产出根 /workspace/work/meta-r1-out/packages/<id>/。

## mhgd 审改（2026-12-05）
- 剔除 h-chest-slide-isolation：按「舞步不收」规矩，删 v3-text、ai-tags、recipe（fitness-b7-anti）、spec，以及只有它用的 tools/fitness-b7-anti/v5/v5r2-ext.js；_fb4a-body.mjs 仍有其它动作在用，保留；语音包移到 /workspace/work/meta-r1-out/removed/。
