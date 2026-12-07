# 全库动作审核 r1 · qua 方 B 组 findings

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
