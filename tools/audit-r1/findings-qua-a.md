# audit-r1 · qua A 组 findings（46 条，2026-12-05）

分支 qua/audit-r1-a（基于 release/fitness-meta-r1 @c035e7b5）。清单 /workspace/work/audit-ids-a.txt。
语音时长来源：release/app-pack-r2-v44/catalog.json 的 voice.files / voiceCommon（durationSeconds），fitness-meta-r1 新条目用 /workspace/work/meta-r1-out/packages/<id>/voice*-manifest.json。逐条核对脚本 /workspace/work/ph-audit-a-tools/vcheck.py（实测时长：讲解句 + 下一个报数 + 0.3 s ≤ 一下；计时组 at + 时长 + 0.3 ≤ 下一事件）。改前全部 46 条里有语音的 31 条实测全部放得下、文本与音频一致；无语音的 15 条见下表「无语音」。
实测参考：小晓 +6% 中文约 4.3–4.5 字/秒，Jenny +4% 英文约 2.7 词/秒，比 STYLE 估算（4 字/2.5 词）略快，text.py 的估算偏保守。

## 口径问题（多条重复，先不批量改，待定）

1. **v44 已发布目录里 voiceGuide 仍是 phaseCues first-2-reps**，v3-text 早已是 none（voice-no-tempo-r1）。涉及：h-seated-band-hip-external-rotation、h-shoulder-height-band-external-rotation、h-side-er、h-side-leg-raise、h-single-leg-towel-slider-curl、h-slider-body-saw、h-split-stance-single-arm-band-row、h-squat、h-stair-single-leg-full-range-calf-raise、h-standing-arm-extension-stretch、h-standing-band-hip-adduction、h-standing-forearm-rotation、h-standing-single-arm-band-curl、h-standing-wrist-deviation、h-standing-wrist-extensor-stretch、h-step-jack、h-straight-leg-table-inverted-row。若 App 照 v44 念前 2 下相位词，phase.peak 音频 0.6–0.95 s 都超过 hold 0.5 s（如 h-squat 0.60、h-seated-band-hip-external-rotation 0.95 / go 1.0 s 时 phase.start 1.21 s），会拖拍。建议：下一版出包按 v3-text 重出 voiceGuide（phaseCues none），不用改文本。
2. **念出来的名称里有术语「外旋/内收」**（text.py 只查 phase/primaryCue，不查 name）：h-seated-band-hip-external-rotation「坐椅弹力带髋外旋」、h-shoulder-height-band-external-rotation「肩高 90/90 弹力带外旋」、h-standing-band-hip-adduction「低位门锚站姿弹力带髋内收」（库内同类还有 h-band-hip-ir 等，未在本组）。建议统一改口语名（如「坐椅弹力带小腿往里摆」「肩高弹力带小臂上转」「低位弹力带腿往里并」），改名需查重 + 重录 name。
3. **器械 id 两套拼写**（按 mhgd 口径先不统一）：v3-text `pull-up-bar` vs ai-tags `pullup-bar`（h-straight-arm-hang-native）；v3 `sliders` vs ai `slider`（h-slider-body-saw）；v3 `stable-table` vs ai `table`（h-straight-leg-table-inverted-row）。
4. **v3 tags 肌群仍用 `core`**（meta-r1 口径改 abs）：h-short-side-plank、h-side-leg-raise、h-skandasana-hold、h-slider-body-saw、h-squat、h-standing-figure4-squat、h-step-jack、h-suitcase-hold。ai-tags 已是 abs/obliques/erectors，只是 v3 粗标签没统一。本组重写的 draft 条目已顺手改 abs。
5. **r3 旧条只有 1 条常见错误/注意事项**（STYLE 允许 1–3 / 1–2；mhgd 口径 2+2 只针对 draft 重写）：h-seated-band-hip-external-rotation（1/1）、h-short-side-plank、h-split-stance-overhead-reach、h-squat、h-standing-arm-extension-stretch、h-standing-forearm-rotation、h-standing-wrist-deviation、h-standing-wrist-extensor-stretch、h-step-jack、h-suitcase-hold（cautions 1）。是否也补到 2 条请定。
6. **侧撑/单侧 startingSide 指哪只手**：h-side-plank-reach-through-straight 写 right=穿手的上侧手（撑地左手），既有 flag 未结；meta 口径「侧撑类指发力的手臂」对这条有歧义（撑地手也发力）。

## 逐条

id｜问题｜建议｜是否已改｜是否需重录语音
---|---|---|---|---
h-seated-band-hip-external-rotation｜validate WARN：ankle-strap 为 gym-only 且无替代｜补替代 band（打环套脚踝），同 h-standing-band-hip-adduction｜已改（ai-tags）｜否
h-seated-reachback｜commonErrors[0]「耸肩」与 [2] 重复；voiceGuide 第 2、3 句都说胸口往上挺｜err[0] 改「手肘弯了，胸口跟着塌下去」；第 3 句改 cue3「挪到有拉感就够，别硬挪」｜已改｜是（g.set.3）
h-seated-towel-calf-stretch｜draft 旧稿：书面腔、写死右脚、无 voiceGuide、sideSwitch 8 不合（坐姿原地换脚）｜按 r3 整条重写，去 sideSwitch｜已改｜是（无语音，需新录全部）
h-self-resisted-row｜draft 旧稿：写死左右、书面腔；节奏 4.0 含动画 rest｜整条重写；2×10、3.5 s｜已改｜是（无语音，需新录全部）
h-shin-box-get-up｜无问题（4.5 s 含跪起到跪直，合理）｜—｜否｜否
h-short-side-plank｜无错；既有 flag「预览帧几乎看不到侧腰高亮」仍待看视频｜—｜否｜否
h-shoulder-cars｜一圈 6.0 s 未写理由｜review 补理由（大范围整圈）｜已改（只加记录）｜否
h-shoulder-height-band-external-rotation｜draft：cues 写死右手、主提示带句号且长；名称含「外旋」（口径 2）｜整条重写；名称未改｜已改｜是（primaryCue + 两句讲解）
h-side-er｜cautions[0]「换轻哑铃」但器械只有垫子（可选水瓶）｜改「手里先别拿东西」｜已改｜否
h-side-leg-raise｜两条 cautions 都写扶椅子｜[0] 改为抬低到不疼｜已改｜否
h-side-lying-neck-lift｜无问题｜—｜否｜否
h-side-lying-oblique-v-up｜无问题｜—｜否｜否
h-side-lying-quad-stretch｜draft：写死左右、无 voiceGuide；sideSwitch 8（侧卧换边要翻身应 10）｜整条重写，sideSwitch 10｜已改｜是（无语音，需新录全部）
h-side-plank-reach-through-straight｜startingSide 含义既有 flag（口径 6）｜待定｜否｜否
h-single-leg-balance-hold｜draft；静站 2×10 s 偏短｜整条重写；每侧 2×20 s 休 20｜已改｜是（无语音，需新录全部）
h-single-leg-pushup｜draft；每侧 8 次（共 16 个）难度 3 偏多；无 voiceGuide；仅 1 条 cue/err｜整条重写；rep_alternate 每侧 5 次、一侧 3.5 s（一左一右 7.0 s）｜已改｜是（无语音，需新录全部）
h-single-leg-towel-slider-curl｜draft；一下 8.0 s（含 2.4 s 动画停顿）；sideSwitch 10 不合（仰卧原地换腿）｜整条重写；4.5 s、去 sideSwitch｜已改｜是（全部）
h-skandasana-hold｜无错；既有 flag（计时 vs 次数、合掌）仍待定｜—｜否｜否
h-skater-bound｜draft；每侧 4 次偏少；phases 是动画切分（0.27/0.53）；无 voiceGuide｜整条重写；每侧 6 次，一侧 1.8 s（跳 1.0 + 落稳 0.8）｜已改｜是（无语音，需新录全部）
h-skater-squat｜无问题｜—｜否｜否
h-slider-body-saw｜无错（cautions「先做 1 组 4 次」与剂量 2×6 是新手建议，可接受）；器械拼写见口径 3｜—｜否｜否
h-spiderman-pushup｜draft；每侧 8 次偏多；只有 2 cue/1 err；无 voiceGuide｜整条重写；rep_alternate 每侧 5 次、一侧 3.8 s｜已改｜是（无语音，需新录全部）
h-split-stance-overhead-reach｜无错；既有 flag（动画每下换前脚，文本按一侧做完）仍待定｜—｜否｜否
h-split-stance-single-arm-band-row｜draft；cues 写死右肘/左脚｜整条重写｜已改｜是（全部）
h-squat｜无问题（core 见口径 4）｜—｜否｜否
h-squat-to-stand｜5.0 s 未写理由｜review 补理由（两段大幅动作）｜已改（只加记录）｜否
h-staggered-pushup｜draft；只有 1 err/0 caution；动画「下一组换前手」｜整条重写；each-side-separately 每侧 2×6｜已改｜是（无语音，需新录全部）
h-stair-single-leg-full-range-calf-raise｜r3 但书面腔重（「在舒服的范围内经过踏面下方」），1 err/1 caution，无讲解句｜文字全部按 §9 重写，补讲解 2 句；名称未改（「全幅」偏书面，可一并定）｜已改｜是（primaryCue + 两句讲解）
h-standard-pushup｜draft；1 err/0 caution；4.0 s 含 1.05 s 动画 rest｜整条重写；3.2 s｜已改｜是（无语音，需新录全部）
h-standing-arm-circles｜无错；既有 flag（真实 1–2 s/圈，本稿 3 s）仍待开哥测｜—｜否｜否
h-standing-arm-extension-stretch｜cautions「两手握松点」与动画不符（spec 注明两手不接触）｜改「抬低一点，别硬往后掰」；6 s 补理由｜已改｜否
h-standing-band-hip-adduction｜draft；写死左右；换脚踝绑带要转身但没 sideSwitch；名称含「内收」（口径 2）｜整条重写；sideSwitch 10；名称未改｜已改｜是（全部）
h-standing-figure4-squat｜无问题｜—｜否｜否
h-standing-forearm-rotation｜无问题｜—｜否｜否
h-standing-knee-to-elbow｜无问题｜—｜否｜否
h-standing-single-arm-band-curl｜draft；写死右手｜整条重写｜已改｜是（全部）
h-standing-trunk-rotation｜无错；既有查重 flag 仍待定｜—｜否｜否
h-standing-wrist-deviation｜无问题｜—｜否｜否
h-standing-wrist-extensor-stretch｜caution「少按一点」与 cue2「不用另一只手压」矛盾｜改「手腕少弯一点」；6 s 补理由｜已改｜否
h-standing-y-raise｜无错；既有 flag（拇指朝向 vs 动画掌心相对）仍待定｜—｜否｜否
h-step-back-squat-thrust｜draft；一下 8.0 s（含 0.98 s 停顿）｜整条重写；6.0 s（6 个动作，写理由）｜已改｜是（无语音，需新录全部）
h-step-down-heel-tap｜draft；每侧 6 次偏少；写死左右；无 voiceGuide｜整条重写；每侧 8 次｜已改｜是（无语音，需新录全部）
h-step-jack｜无问题｜—｜否｜否
h-straight-arm-hang-native｜无错；器械拼写见口径 3｜—｜否｜否
h-straight-leg-table-inverted-row｜draft；休息 75 s 无 sec.75 共用词（r2 flag）｜整条重写；休息 60 s、2×6｜已改｜是（全部）
h-suitcase-hold｜voiceGuide 第 1、2 句都说别往哑铃那边歪/沉｜第 2 句改「两边肩膀一样高，头顶往上长」｜已改｜是（g.set.2）

## 无语音的条目（原本就没有语音产物，未臆测时长）
h-seated-towel-calf-stretch、h-self-resisted-row、h-side-lying-quad-stretch、h-single-leg-balance-hold、h-single-leg-pushup、h-skater-bound、h-spiderman-pushup、h-staggered-pushup、h-standard-pushup、h-step-back-squat-thrust、h-step-down-heel-tap（均为 draft，已重写）；h-skandasana-hold、h-standing-arm-circles、h-standing-figure4-squat、h-standing-y-raise（r3 但属 RELEASE.md「无成片 44 条」，语音未生成）。这些条目只按 text.py 估算核对了时间窗。

## 校验
- text.py：446 条 0 失败 0 警告，--tempo 0；--dupes 本组无 ≥4 动作的自写句。
- validate.py --strict：OK；全库仅剩 1 条与本组无关的既有 WARN：h-supported-dumbbell-wrist-ulnar-deviation（non-gym scene 但 gym-only 器械无替代）。
