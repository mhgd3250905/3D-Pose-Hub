# 全库审核 r1 · qua 半（223 条，h-seated-band-hip-external-rotation … w-wall-sit）

分四组审，原文各组保留在 findings-qua-{a,b,c,d}.md。

---

## audit-r1 · qua A 组 findings（46 条，2026-12-05）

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

---

## 全库动作审核 r1 · qua 方 B 组 findings

范围：/workspace/work/audit-ids-b.txt 共 48 条（h-suitcase-march … h-wall-supported-bent-knee-single-leg-calf-raise）。分支 qua/audit-r1-b，基于 release/fitness-meta-r1 @c035e7b5。
语音时长来源：release/app-pack-r2-v44/catalog.json（v44 已发布条目的 durationSeconds 与通用词时长）、/workspace/work/meta-r1-out/packages/<id>/voice*-manifest.json（qua meta-r1 批次）。两处都没有的按 4 字/秒、2.5 词/秒估算，下表注明。
口径按 mhgd 2026-12-05 13:49 六条执行（难度封顶 3、draft 旧稿整条重写、节奏、去重、改了念的句子标重录、pull-up-bar 拼写只记录）。

## 口径问题（多条重复，未批量改）
- tags.activeMuscles / synergistMuscles 仍用 `core`（brief 要求腹部统一 abs）｜涉及：h-suitcase-march(syn)、h-sumo-pry(syn)、h-supine-bilateral-leg-raise(active)、h-supine-heel-slide(active)、h-supine-overhead-arm-raise(syn)、h-unsupported-star-reach-native(syn)、h-wall-angel(syn)、h-wall-leg-swing-fb(syn)｜建议全库统一 core→abs（ai-tags 已是 abs，只改 v3 tags，需同步 sha）｜否｜否
- 找不到语音产物、时长只能估算（估算均放得下）｜涉及：h-sumo-squat-calf-raise、h-supine-alternating-leg-lower、h-supine-bent-knee-fallout、h-supine-overhead-arm-raise、h-towel-slider-pike、h-wall-leg-swing-fb（v44 与 meta-r1-out 都没有，疑在 hark 批次产物里）｜语音统一重跑时一并出包后再核｜否｜待出包
- 纯拉伸/活动类 ai-tags primaryMuscles 为空、只填 stretchedMuscles（vocab 允许）｜涉及：h-sumo-pry(mobility)、h-supine-cactus-chest、h-supine-twist、h-towel-behind、h-towel-pass、h-wall-calf、h-wall-calf-bent-knee、h-wall-pec、h-wall-straddle、h-supine-active-hamstring-stretch、h-supine-knee-to-opposite-shoulder｜h-sumo-pry、h-towel-pass 是主动发力的活动类，建议 primary 填 adductors / deltoids，其余保持｜否｜否
- 换手负重动作写「下一组换手」但组数为奇数，两侧量不等｜涉及：h-suitcase-march（3 组）｜建议改成 each-side 计或组数改偶数，请定｜否｜否
- pull-up-bar / pullup-bar 拼写：B 组 48 条均未涉及。

## 逐条
id｜问题｜建议｜是否已改｜是否需重录语音
h-suitcase-march｜无硬伤；见口径（core、奇数组换手）｜—｜否｜否
h-sumo-pry｜两句引导句都讲「胸口挺起」重复；v44 已发布语音的 primaryCue 还是旧句「两手胸前合十，膝盖主动往外撑」，与现文本「两手合十，用手肘把膝盖往外推」不符｜引导句 1 改讲站距+脚后跟｜已改｜是（primaryCue 旧音频与文本不符 + g.rem.0/1 改）
h-sumo-shoulder-twist｜无问题｜—｜否｜否
h-sumo-squat-calf-raise｜无问题；无语音产物，估算放得下｜—｜否｜否
h-superman｜无问题（ai-tags movementPattern 空，可补 hinge/extension 类，非必需）｜—｜否｜否
h-supine-active-hamstring-stretch｜draft 旧稿、无 voiceGuide、写死右/左、sideSwitchSeconds 8 不合规（仰卧原地换腿）｜按 r3 整条重写，补 hold voiceGuide，去 sideSwitchSeconds｜已改｜是（全新语音）
h-supine-active-straight-leg-raise｜draft 旧稿；节奏 8 s 照动画｜重写；节奏 4.0 s rep_hold；每侧 6→8 次｜已改｜是
h-supine-alternating-leg-lower｜无问题；无语音产物，估算放得下｜—｜否｜否
h-supine-band-march｜无问题｜—｜否｜否
h-supine-bent-knee-fallout｜cautions[1]「在膝盖下多屈一点」语句不通｜改「两只脚往屁股这边收近一点」｜已改｜否（屏显）
h-supine-bilateral-leg-raise｜一条 caution 塞三件事｜拆成两条（难度 3 退阶单列）｜已改｜否
h-supine-cactus-chest｜一下 6.0 s（滑 1.5/停 3/回 1.5），拉伸停留型可接受｜—｜否｜否
h-supine-cross-knee-press｜draft 旧稿，写死左掌/右膝｜重写；10 s 组只放得下 1 句引导｜已改｜是
h-supine-heel-slide｜r2/r3 遗留 flag：动画高亮大腿、tags 主练写 core｜开哥定｜否｜否
h-supine-knee-to-opposite-shoulder｜draft 旧稿、无 voiceGuide、写死右膝左肩、sideSwitchSeconds 8 不合规｜重写｜已改｜是（全新语音）
h-supine-overhead-arm-raise｜无问题；无语音产物｜—｜否｜否
h-supine-straddle-upper-back-shift｜draft 旧稿；节奏 source 照动画；中文名「慢移重」拗口｜重写，一侧 5.0 s（大幅，理由写 review）；改名待定（flag）｜已改（名未改）｜是
h-supine-toe-reach-crunch｜无问题｜—｜否｜否
h-supine-toe-tap｜无问题｜—｜否｜否
h-supine-twist｜cue3 与 cue1 重复、commonErrors[2] 与 [0] 重复｜改 cue3（两膝并拢）、err2（拿手压膝）｜已改｜否（非念句）
h-supported-dumbbell-wrist-ulnar-deviation｜难度 3 偏高；只有 1 条常见错误；voiceGuide 无引导句；英文名含 Ulnar Deviation 术语；validate WARN 家用场景配哑铃无替代｜难度 3→2、补错误、补 1 句引导；英文名改名待定；替代器械（矿泉水瓶）待加｜已改（名与替代未改）｜是（新增 g.rem.0）
h-supported-single-leg-calf｜一条 caution 两件事｜拆两条｜已改｜否
h-tabletop｜无问题｜—｜否｜否
h-tall-kneeling-hip-hinge｜无问题｜—｜否｜否
h-tall-kneeling-overhead-reach｜无问题｜—｜否｜否
h-tempo-pushup｜draft 旧稿；8 s/下；难度 v3 2 ≠ ai 3；2×4 量过少｜重写，6.0 s（慢放 4）、3×6、难度两边 3｜已改｜是（全新语音）
h-tib-raise｜无问题｜—｜否｜否
h-towel-behind｜无问题｜—｜否｜否
h-towel-isometric-curl｜r3 flag 手肘角度待看视频｜开哥定｜否｜否
h-towel-overhead-side-bend｜无问题｜—｜否｜否
h-towel-pass｜r2 flag 节奏派生；现 4.5 s 合理｜—｜否｜否
h-towel-pulldown｜两句引导都讲「毛巾拉紧」｜第 2 句改「往下拉时肚子别挺」｜已改｜是
h-towel-slider-pike｜无问题；无语音产物｜—｜否｜否
h-toy-soldier-kick｜无问题｜—｜否｜否
h-typewriter-pushup｜5.0 s/下（含左右平移），合理｜—｜否｜否
h-unsupported-star-reach-native｜无问题（每侧 6 次=三方向各 2 次）｜—｜否｜否
h-wall-angel｜r2/r3 遗留 flag（高亮位置）｜渲染侧｜否｜否
h-wall-calf｜cue2 与 cue3 都讲后脚尖朝墙｜cue2 改讲扶墙后撤一步｜已改｜否
h-wall-calf-bent-knee｜commonErrors[2] 与 [0] 重复；20 s 引导句与 4 s 句重复｜改 err2、改 20 s 句讲拉伸位置｜已改｜是（g.set.3）
h-wall-forearm-slide-lift-off｜voiceGuide 无引导句；cue2 书面｜补 1 句、cue2 口语化｜已改｜是（新增 g.rem.0）
h-wall-half-kneeling-thoracic-sweep｜主提示带句号；caution 两件事｜去句号、拆 caution｜已改｜是（primaryCue 标点，文字未变，可只核对）
h-wall-leg-swing-fb｜rep_cycle 2.4 s 一次往返合理；无引导句（一下太短）；无语音产物｜—｜否｜否
h-wall-palm-lift｜无问题｜—｜否｜否
h-wall-pec｜commonErrors[2] 与 [0] 都是耸肩｜改「手掌从墙上滑下去」｜已改｜否
h-wall-pushup｜draft 旧稿、无 voiceGuide、只有 2 条 cue 1 条错误｜重写，3×10 休息 45｜已改｜是（全新语音）
h-wall-single-leg-tibialis-long-hold｜draft 旧稿；7.5 s/下；中文名「长停」拗口｜重写 5.0 s rep_hold、每侧 8 次；改名待定（flag）｜已改（名未改）｜是
h-wall-straddle｜20 s 引导句与 4 s 句意思重复｜改讲发抖就收拢｜已改｜是（g.set.3）
h-wall-supported-bent-knee-single-leg-calf-raise｜draft 旧稿；2×8 偏少｜重写，3×10 每侧｜已改｜是

## 校验
- text.py：446 checked / 0 failed / 0 tempo；--dupes 本组无句子 ≥4 个动作。
- ai-tags validate --strict：OK；全库 2 条 WARN：h-seated-band-hip-external-rotation（非本组）、h-supported-dumbbell-wrist-ulnar-deviation（本组，见上，未改）。

---

## audit-r1 findings — qua C 组（64 条，清单 /workspace/work/audit-ids-c.txt）

基于 release/fitness-meta-r1 @c035e7b5，分支 qua/audit-r1-c。
语音时长依据：release/app-pack-r2-v44/catalog.json 里各动作 voice.files 与 voiceCommon 的 durationSeconds（58 条已发布动作逐句对照：已录文本与当前文本一致，名称/主提示 ≤ 6.5 s，引导句「报数 + 句子 + 0.3 s」都放得进一下，计时组句间不叠，0 处超时）。
6 条未发布 draft（h-wall-triceps-extension、h-wide-pushup、n-passive-middle-split、o-bicycle-crunch、o-floor-glute-bridge、o-squat-jump-stick）没有已录音频，只按 4 字/秒、2.5 词/秒估算（text.py 同口径），未臆测实测时长。

## 口径问题（未批量改，等定）
1. **r3 稿错误/注意条数不是「2+2」**：新口径「常见错误 2 条、注意事项 2 条」只用于 draft 重写，我只对 draft 执行。已是 r3 的稿多为 3 错 1 注意或 2 错 1 注意（STYLE §3 允许 1–3 / 1–2）。涉及：h-wall-wrist-flexor-stretch、hamstrings-A/B、hip-abductors-A/B/C、hip-flexors-A/B/C、lats-A/B/C、n-chair-wiper、n-half-split、n-leg-circles、n-pelvis-circle、n-prone-hip-ext、n-prone-ir、n-seated-ir-drop、n-seated-knee-lift、n-seated-squeeze、n-slider-lateral、n-squat-shift、n-straddle-fold、n-thomas-test、n-wide-fold、n-windshield、o-chair-knee-extension、o-seated-calf-raise、o-seated-catcow、o-seated-fig4、o-seated-ham、o-seated-hip-er、o-seated-sidebend、o-seated-twist、o-stand-crossreach、o-stand-ham、o-stand-lunge、o-stand-quad、o-stand-sidebend、o-supported-ankle-eversion/inversion/pump、o-supported-hip-airplane、o-supported-hip-ir、o-supported-knee-curl、o-supported-march、o-supported-star-reach、o-wall-hip-hinge-stretch、obliques-C、quadriceps-A。要不要 r3 稿也统一补齐到 2+2？
2. **v3 tags 肌群仍用 core**（meta-r1 口径「腹部统一 abs」）：本组 26 条已 r3 的 tags.activeMuscles/synergistMuscles 含 core（hamstrings-A/B/C、hip-abductors-A/B、hip-flexors-A/B/C、lats-A/B、n-leg-circles、n-pelvis-circle、n-seated-knee-lift、n-squat-shift、o-seated-catcow、o-supported-hip-airplane、o-supported-hip-hitch、o-supported-hip-ir、o-supported-march、o-supported-mini-squat、o-supported-single-leg-rdl、o-supported-star-reach、obliques-A/B/C、quadriceps-A）。ai-tags 已细分为 abs，v3 粗标签是否统一改 abs 未动；本组重写的 3 条 draft 已改。
3. **注意事项套句「X 疼就…，还疼就停」**：本组 20 多条注意事项是同一句式（STYLE §9.7 说安全提醒要说具体退法）。逐条改写量大、不影响语音，未批量改。
4. **过时 flags 没清**：r3 已解决的 r2 flag 还挂着：hamstrings-A、n-slider-lateral（rep_hold/updown 已定 rep_updown）、obliques-C、quadriceps-A（0.8 s 阈值）；hip-abductors-A 的 r3 flag「画面直臂、文字小臂」——spec hip-abductors-A-r2.js semantics 写的是 "left forearm support"，文字与 spec 一致，建议关。是否统一清旧 flag 待定。
5. **已发布包 phaseCues 与源不一致**：r2-v44 目录里本组已发布动作 voiceGuide.phaseCues 仍是 first-2-reps，源 v3-text 已是 none（voice-no-tempo-r1）。属下一版出包口径，非本组文本问题。
6. **器械拼写**：本组未出现 pull-up-bar / pullup-bar；v3 tags 的 hip-abduction-machine 与 ai-tags 词表 hip-abductor-machine 是两套词表各自的写法（hip-abductors-C），未统一。

## 逐条（id｜问题｜建议｜是否已改｜是否需重录语音）
hamstrings-B｜引导句 rem[1]「脚后跟稳稳往外滑，不滑远」与动作矛盾（要推到腿快伸直）｜改「往外推要匀，别冲出去」｜已改｜是
hamstrings-C｜purpose「少拉伤」、注意事项「先问医生或康复师」属医疗/防伤词｜purpose 改练力量；注意拆两条：先浅后深、先做满滑盘腿弯举｜已改｜否（不念）
hamstrings-C｜一下 6 s（慢放 4 s）超 3–4 s｜北欧弯举真实做法，保留，review 写了理由｜否｜否
n-half-split｜常见错误 [1][2] 重复（前膝硬伸直/锁死）｜[2] 改前脚尖外倒｜已改｜否
n-chair-wiper、n-seated-ir-drop、n-seated-knee-lift、n-squat-shift、n-windshield、o-supported-march｜cue4 计数说明写死左/右（STYLE §4）｜换成不带方位、各不相同的说法｜已改｜否（cue4 不念）
n-thomas-test｜引导句 @20 与 @4 重复（另一条腿放松）｜@20 改抱膝贴胸要点（cue3）｜已改｜是
n-thomas-test｜spec 抱的是左膝（测右侧胯前），startingSide/sides 先 right：先做哪侧按抱膝侧还是被测侧没定｜定口径后再改｜否｜否
o-seated-fig4｜常见错误 [1][2] 重复（用手压膝盖）｜[2] 改脚踝滑到大腿上｜已改｜否
o-seated-ham｜引导句 @20「脚尖勾起来」与 @12 重复｜@20 改「伸直的那条膝盖别往下压死」｜已改｜是
o-seated-sidebend｜常见错误 [0][2] 重复（往前塌）｜[0] 只写扭转，@12 出处改 [2]｜已改｜否（句子未变）
o-stand-crossreach｜常见错误 [0][2] 重复（往前倒）｜[2] 改腿没交叉到后面｜已改｜否
o-stand-quad｜常见错误 [1][2] 重复；引导句 @4/@12 都说两膝并拢｜[2] 改弯腰够脚；@12 改「肚子收着，别往前挺」｜已改｜是
o-stand-sidebend｜常见错误 [1][2] 重复；引导句 @20「胯不动」与 @4 重复｜[2] 改手臂前掉；@20 改 cue4 加深要点｜已改｜是
h-wall-triceps-extension｜draft 旧稿（书面腔、主提示带句号、错/注各 1、无 voiceGuide）｜按 STYLE r3 整条重写，3×10 休 45，3.5 s/下，core→abs｜已改｜是（新录）
h-wide-pushup｜draft 旧稿（1 条错误、无注意、相位套话、无 voiceGuide）｜整条重写，3×8 休 60，3.5 s/下｜已改｜是（新录）
n-passive-middle-split｜draft 旧稿；剂量 1×4 + 非标准字段 holdSeconds｜整条重写，2×6 休 20，6 s/下（滑开 2/停 2/收回 2，口径 3 的 4.5–6 s，review 写了理由）。EP.02 若要沿用原 1×4 请回退剂量｜已改｜是（新录）
o-bicycle-crunch｜draft 旧稿，主提示写死「右肩/左膝」｜整条重写，3×每侧 10 休 45，一侧 2 s（一对 4 s）｜已改｜是（新录）
o-floor-glute-bridge｜draft 旧稿（书面「抬髋」、带句号）｜整条重写，3×12 休 45，3.5 s/下 rep_hold，core→abs｜已改｜是（新录）
o-squat-jump-stick｜draft 旧稿，无 voiceGuide｜整条重写，3×5 休 60，3.5 s/下（落地停稳 1 s → rep_hold），core→abs｜已改｜是（新录）
n-seated-straddle-active-fold｜r3 状态但书面腔、注意事项「尖锐疼痛」、voiceGuide 只有「最后一次」｜润色 purpose/cue1/3/4、注意拆两条、补 2 句引导；主提示改写｜已改｜是
n-seated-squeeze｜一下 7 s（夹住 5 s），超口径 3 的 6 s 上限、未到 8 s｜保留（静力夹紧真实做法）或改夹 3 s→一下 5 s 并改 cue3｜否｜改则是
obliques-B｜与 h-band-pallof 同名「弹力带抗旋转推」，动作、站姿、剂量（3×10 休 45）几乎一样｜合并或改名其一（如 obliques-B 改「站姿弹力带抗旋转推」）｜否｜改名则是
o-supported-ankle-eversion｜tags.activeMuscles 写 calves（实为小腿外侧腓骨肌，v3 词表没有；ai-tags 已是 peroneals）｜沿用 r2/r3 flag，待定｜否｜否
o-supported-ankle-pump｜先绷后勾按 spec 推断（r2/r3 flag）｜看动画确认｜否｜若对调则是
o-seated-calf-raise、hip-abductors-B/C、n-chair-wiper、n-slider-lateral、n-straddle-fold、o-seated-fig4、o-seated-hip-er、o-supported-ankle-eversion｜r3 flag：预览帧高亮淡/位置疑似不对｜渲染侧复核，非文本问题｜否｜否

## 校验
- text.py：全库 446 条 0 failed / 0 warnings，--tempo 0；本组改过的条目 --dupes 无自写句 ≥4。
- validate.py --strict：OK，497/497 tagged；仅剩与本组无关的既有 WARN 2 条（h-seated-band-hip-external-rotation、h-supported-dumbbell-wrist-ulnar-deviation：非健身房场景要求健身房器械且无替代）。

---

## audit-r1 findings — qua D 组（65 条，2026-12-05）

分支 qua/audit-r1-d（基于 release/fitness-meta-r1 @c035e7b5）。清单 /workspace/work/audit-ids-d.txt。
按 mhgd 13:49 口径：难度封顶 3、draft 旧稿整条按 STYLE r3 重写、节奏 3–4 s（多动作 4.5–6 写理由）、同条内重复改掉、改了 voiceGuide/主提示/名称/节奏的标「需重录 是」、pull-up-bar 拼写不统一。

语音时长来源：release/app-pack-r2-v44/catalog.json 的 `voice.files[].durationSeconds`（r2-v14/v42/v43 实录）+ `voiceCommon`；
用 /workspace/work/audit-d-tmp/audio_check.py 对照（报数 + 句子 + 0.3 s 间隔放进一下；hold 句不压下一句）。
清单里 20 条 t-*（颈部/泡沫轴/b-boy，见口径 3）任何发布包都没有语音，只能按 text.py 语速估算（中 4 字/s、英 2.5 词/s）。

## 口径问题（未批量改，涉及 id）
1. activeMuscles/synergistMuscles 用 `core`（brief 要求腹部统一 abs）：rotator-cuff-A, s-frog, serratus-A, serratus-C, t-crab-reach, t-flare-side-hold, t-kneeling-fingertip-plank, t-lsit-open-close, t-lsit-tuck, t-lsit-vsit-circles, t-lsit-wide, t-plyo-pushup, t-seated-straddle-ext, t-seated-straddle-lift-1leg, t-seated-straddle-lifts, t-spanish-squat, t-straddle-hold, t-tabletop-leg-raise, t-tuck-planche, t-vsit, triceps-A, triceps-B, w-bird-dog, w-chair-hip-thrust, w-clamshell, w-dead-bug, w-feet-on-chair-bridge, w-fire-hydrant, w-wall-sit（全库 164 处，建议发布分支统一换）。
2. 器械拼写：scapular-B v3 `pull-up-bar` / ai-tags `pullup-bar`（按口径 6 未统一）。
3. 无语音的 20 条：t-crab-reach, t-kneeling-fingertip-plank, t-plyo-pushup, t-prone-y-raise, t-quadruped-neck-control, t-roll-chest-opener, t-roll-hamstrings, t-roll-lateral-thigh, t-roll-lats, t-roll-quads, t-roll-upper-back, t-spanish-squat, t-standing-chin-tuck, t-standing-levator-stretch, t-standing-neck-extensor-stretch, t-standing-scalene-stretch, t-standing-shrug-release, t-supine-chin-tuck-head-lift, t-supine-head-rotation, t-tabletop-leg-raise —— r2-v41…v44 发布包与 voice-receipts 都没有，需整条首次合成；音频时限只做了语速估算。
4. 旧 phase.start/peak/end 音频文字与现文本不符（s-9090、s-butterfly 等）：voice-no-tempo-r1 起不念，不影响训练，统一重跑时顺带覆盖即可。
5. r3 条目注意事项只有 1 条（口径 2 只要求 draft 补到 2 条，未动）：quadriceps-B, rotator-cuff-B, s-9090, s-butterfly, s-figure4, s-pigeon, s-seated-fold, scapular-A, serratus-A, serratus-B, t-kneeling-fingertip-plank, t-seated-straddle-ext, t-seated-straddle-lift-1leg, t-seated-straddle-lifts, t-standing-neck-isometric, w-bird-dog, w-clamshell, w-fire-hydrant, w-prone-swimmer, w-wall-sit。
6. 「X 疼就 Y，还疼就停」句式在 cautions 里很多（quadriceps-B, s-9090, s-butterfly, s-kneel-hipflex, s-lizard, serratus-B, w-bird-dog, w-chair-hip-thrust, w-prone-swimmer, w-wall-sit, t-lsit-* 等），--dupes 不报（每句词不同），但听着像模板（STYLE §9.7）。
7. 泡沫轴滚压（t-roll-hamstrings/-lateral-thigh/-lats/-quads/-upper-back）是连续来回滚，按计时（hold）保留而非计次；与 brief 口径 7「动态动作按次数」字面冲突，按真实做法（按时间滚）定，请确认。

## 逐条
id｜问题｜建议/处理｜是否已改｜是否需重录语音
quadriceps-B｜ai-tags aiSummary「膝盖恢复或跑步预防」功效词｜改成跑步前热身/膝盖伸不直时选｜是｜否
quadriceps-C｜一下 5.0 s 偏慢；5 下后英文句 10 词放不进｜节奏 1.0/2.0/1.5=4.5 s（含顶端停 2 s，写理由）；英文缩短｜是｜是
rotator-cuff-A｜cue4 写死「左手/右手」；cautions 两条都写跪着做｜cue4 改两只手各摸一次；cautions[0] 改先活动手腕｜是｜否
rotator-cuff-B｜无问题（flag：预览高亮淡，原有）｜—｜否｜否
rotator-cuff-C｜无问题｜—｜否｜否
s-9090｜已发布语音（r2-v14）是旧动作「换髋」：name/primaryCue 音频文字与现文本不符，g.set.1–3 无音频；cue2/cue3、errors[1]/[2] 内容重复｜文本去重已改；整条重录｜是｜是
s-butterfly｜errors[1]/[2] 都是压膝盖；cue2/cue3 重复；vg 12 s 与 20 s 句都说别压膝盖｜分别改写，vg 20 s 句改只说往前送｜是｜是
s-figure4｜errors[0]/[2] 都是抬头耸肩｜[2] 改搭腿的脚没勾住｜是｜否
s-frog｜难度 3（深幅青蛙）合理；无改动｜—｜否｜否
s-kneel-hipflex｜名称「半跪髋前侧拉伸」带「髋」（STYLE 口语用「胯」）｜可改「半跪胯前侧拉伸」，改名要重录，未改，待定｜否｜（改名则是）
s-lizard｜cue2/cue3 重复；errors[0]/[2] 都是前膝往里倒；ai-tags aiSummary「开髋」｜各改一件事；aiSummary 改「开胯」｜是｜否
s-pigeon｜errors[0]/[2] 都是胯歪；vg 英文「Keep both hips level」库内重复 ≥4｜[2] 改后腿没往正后方伸；英文改写｜是｜是（英文 g.set.0）
s-seated-fold｜无问题｜—｜否｜否
scapular-A｜一下 2.5 s 偏快｜1.2/0.6/1.2=3.0 s｜是｜是
scapular-B｜器械拼写 pull-up-bar/pullup-bar（口径 2）｜不改｜否｜否
serratus-A｜一下 2.5 s；v3 tags 主动肌写 chest/core 不是 serratus｜3.0 s；activeMuscles→serratus｜是｜是
serratus-B｜v3 主动肌 chest/deltoids｜activeMuscles→serratus｜是｜否
serratus-C｜v3 主动肌缺 serratus；一下 4.5 s｜补 serratus；4.5 s 保留（俯卧撑+推背两个动作）｜是｜否
t-crab-reach｜draft 旧稿（书面腔、写死「左手」、无 voiceGuide、phases 6 s/侧含 rest）｜整条 r3 重写；rep_alternate 3.5 s/侧（7 s/次）｜是｜是（首次合成）
t-flare-side-hold｜cautions[0]/[1] 都写疼就停/别做｜[0] 改先活动手腕｜是｜否
t-hollow-flutter-kick｜draft 旧稿；rep_alternate 无 perSide/repUnit；一下 2 s｜重写；rep_cycle 3.0 s；补 2 句引导｜是｜是
t-hollow-rock｜draft 旧稿；一下 2 s；休息 50 s 无共用词｜重写；rep_cycle 3.0 s；2×10、休息 45 s｜是｜是
t-kneeling-fingertip-plank｜无问题（flag：15 s 时长待确认，原有）｜—｜否｜否（无语音，见口径 3）
t-lsit-open-close｜一下 2.5 s 偏快｜3.0 s｜是｜是
t-lsit-tuck｜一下 2.5 s；cautions 两条都写手腕疼｜3.0 s；[0] 改先活动手腕｜是｜是
t-lsit-tuck-planche-switch｜draft；ai-tags 难度 4；errors 3 条｜难度 4→3、cautions[1] 写前提；errors 2 条；6.0 s/次保留（多个动作，写理由）。原 flags（握拳撑退法、spec 在 df026007）保留待定｜是｜是
t-lsit-vsit-circles｜一下 5.0 s｜保留（一整圈大幅画圈，写理由）｜是（仅 review 记录）｜否
t-lsit-wide｜cautions[0]/[1] 重复｜[0] 改先活动手腕｜是｜否
t-plyo-pushup｜draft 旧稿，无 voiceGuide｜重写；rep_updown 3.0 s｜是｜是（首次合成）
t-prone-y-raise｜draft 旧稿；医疗式通用 caution｜重写；rep_hold 4.0 s；activeMuscles 补 upper-back｜是｜是（首次合成）
t-quadruped-neck-control｜draft 旧稿；名称带「控制」（WEAK）｜重写；4.0 s；名称未改｜是｜是（首次合成）
t-roll-chest-opener｜draft 旧稿；1×30 s；category mobility（实为静止打开）｜重写；2×30 s、category stretch｜是｜是（首次合成）
t-roll-hamstrings｜draft 旧稿｜重写；2×60 s 计时，6 句引导｜是｜是（首次合成）
t-roll-lateral-thigh｜draft；写死「左侧卧」｜重写；startingSide left 保留｜是｜是（首次合成）
t-roll-lats｜draft；purpose 只写体位；写死「左」｜重写｜是｜是（首次合成）
t-roll-quads｜draft 旧稿｜重写｜是｜是（首次合成）
t-roll-upper-back｜draft 旧稿｜重写｜是｜是（首次合成）
t-seated-straddle-ext｜一下 2.5 s｜3.0 s｜是｜是
t-seated-straddle-lift-1leg｜无问题（3.5 s/侧）｜—｜否｜否
t-seated-straddle-lifts｜一下 2.5 s｜3.0 s｜是｜是
t-spanish-squat｜draft；caution「防止松脱」功效说法｜重写｜是｜是（首次合成）
t-standing-chin-tuck｜draft｜重写；rep_hold 4.0 s｜是｜是（首次合成）
t-standing-levator-stretch｜draft；名称用肌肉学名；写死左右；1×30 s；原地换边却写 sideSwitchSeconds｜改名「站姿转头低头拉后颈」（flag 待开哥确认）；2×30 s；去 sideSwitchSeconds｜是｜是（首次合成）
t-standing-neck-extensor-stretch｜draft｜重写｜是｜是（首次合成）
t-standing-neck-isometric｜r3 但 purpose/cue 书面腔、caution 通用套话｜改写（不念的文字）｜是｜否
t-standing-scalene-stretch｜draft；肌肉学名；写死左右｜改名「站姿歪头拉侧颈」（flag 待确认）；2×30 s；去 sideSwitchSeconds｜是｜是（首次合成）
t-standing-shrug-release｜draft；主提示喊吸气/呼气；rep_cycle 6 s｜重写；rep_hold 4.0 s；2×10｜是｜是（首次合成）
t-straddle-hold｜无问题｜—｜否｜否
t-supine-chin-tuck-head-lift｜draft｜重写；3×10 s｜是｜是（首次合成）
t-supine-head-rotation｜draft；名称带「缓慢」；rep_alternate + repUnit per-side；休息 0｜改名「仰卧左右转头」（flag）；rep_cycle 5.0 s（一下含左右两次转头）；2×6、休息 15 s｜是｜是（首次合成）
t-tabletop-leg-raise｜无问题（3.8 s/侧，7.6 s/次 < 8）｜—｜否｜否（无语音，见口径 3）
t-tuck-planche｜cautions 两条都写疼就停｜[0] 改先活动手腕｜是｜否
t-vsit｜无问题｜—｜否｜否
t-wall-handstand-straddle-lower｜draft；ai-tags 难度 4；一下 6 s；errors 3 条｜难度 4→3、cautions[0] 写前提；5.0 s（分+合两个动作）；errors 2 条。原 flag（主要肌群待确认）保留｜是｜是
triceps-A｜一下 4.3 s｜4.0 s｜是｜是
triceps-B｜无问题（flag：高亮，原有）｜—｜否｜否
triceps-C｜无问题｜—｜否｜否
w-bird-dog｜一下 4.5 s｜4.0 s（1.2/1.5/1.3）｜是｜是
w-chair-hip-thrust｜无问题｜—｜否｜否
w-clamshell｜无问题｜—｜否｜否
w-dead-bug｜cue4 写死「左手右腿」｜改两组手脚各一次｜是｜否
w-feet-on-chair-bridge｜无问题｜—｜否｜否
w-fire-hydrant｜无问题｜—｜否｜否
w-prone-swimmer｜vg 2 下后句中英不一致（zh 肩膀不耸 / en Keep your neck long）｜英文改肩膀不耸｜是｜是（英文 g.rem.0）
w-wall-sit｜无问题｜—｜否｜否

## 校验
- `python3 tools/action-package-v3/text.py`：446 条 0 失败；`--tempo` 0；`--dupes` 本组无 ≥4 动作的重复句。
- `python3 tools/ai-tags/validate.py --strict`：OK；全库仅 2 条与本组无关的既有 WARN（h-seated-band-hip-external-rotation、h-supported-dumbbell-wrist-ulnar-deviation：non-gym scene but requires gym-only equipment）。
