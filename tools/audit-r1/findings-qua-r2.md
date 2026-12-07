# 全库审核 r1 · 第二轮（全库口径）findings 汇总

## 组 e

分支 qua/audit-r1-e（基于 qua/audit-r1 @b36e7f4d）。清单 /workspace/work/audit2-ids-e.txt（abs-A … h-db-single-leg-rdl）。
全部 123 条均为 r3 稿；本组改动只涉及屏幕文字（常见错误/注意事项）、tags 肌群与器械 id，**没有任何念出来的句子变化**（name、cues、voiceGuide 句子逐条比对未变，仅部分 voiceGuide `from` 出处序号顺移），本轮新增需重录语音：无。

## 待开哥定 / 备注
- h-band-pallof｜与 obliques-B 疑似重复（都是弹力带抗旋转推出）；两条都在已发布目录里（tools/r2-v40/publish/base-r2-v39/catalog.json 已含，v40–v44 逐版继承），按口径都不删，交开哥｜否
- 器械非 vocabulary id 且不是 aliases，未改：h-anchored-nordic-eccentric-pause 的 `sofa-bed-anchor`、h-countertop-wrist-weight-shift 的 `countertop`（ai-tags 侧已分别是 vocabulary id）；是否并入 heavy-furniture / table 请定｜否
- 新增的注意事项都选了不触发 validate「definition mentions discomfort」新警告的写法（如 glute-max-B 写膝盖垫毛巾而非手腕）。

## 逐条

id｜做了什么｜需重录语音
---|---|---
abs-A｜肌群 core→abs（去重）｜否
abs-B｜肌群 core→abs（去重）｜否
abs-C｜肌群 core→abs（去重）｜否
adductors-A｜肌群 core→abs（去重）｜否
adductors-B｜肌群 core→abs（去重）；注意事项 1→2：补「撑地的肩膀不舒服，就先少撑几秒」（不进语音）｜否
adductors-C｜肌群 core→abs（去重）；器械改正式 id：cable-machine→cable；注意事项 1→2：补「先用轻重量，站不稳就靠近器械扶住」（不进语音）｜否
chest-A｜肌群 core→abs（去重）｜否
chest-B｜肌群 core→abs（去重）｜否
chest-C｜肌群 core→abs（去重）；器械改正式 id：cable-machine→cable；注意事项 1→2：补「先用轻重量，推的时候身子被拽得转过去就减重」（不进语音）｜否
deltoids-A｜肌群 core→abs（去重）｜否
deltoids-B｜肌群 core→abs（去重）｜否
deltoids-C｜肌群 core→abs（去重）；注意事项 1→2：补「跪地的膝盖底下垫块软垫」（不进语音）｜否
erectors-A｜无需改动（已满足 2+2、无 core、器械为正式 id）｜否
erectors-B｜器械改正式 id：stability-ball→swiss-ball；注意事项 1→2：补「球要打足气，两脚先抵稳墙根再趴上去」（不进语音）｜否
erectors-C｜肌群 core→abs（去重）；注意事项 1→2：补「想加重就在胸前抱一个轻哑铃，先别抱太重」（不进语音）｜否
forearms-A｜注意事项 1→2：补「手腕压着太吃力，就把屁股往后坐一点，少压点重量」（不进语音）｜否
forearms-B｜注意事项 1→2：补「前臂底下垫条毛巾，手腕伸出膝盖外面」（不进语音）｜否
forearms-C｜肌群 core→abs（去重）；注意事项 1→2：补「手腕或手肘疼就停，改成正着拎壶铃走」（不进语音）｜否
g-cable-hip-abduction｜肌群 core→abs（去重）；器械改正式 id：cable-machine→cable；注意事项 1→2：补「先用最轻的重量，椅子要放稳」（不进语音）｜否
g-cable-hip-extension｜肌群 core→abs（去重）；器械改正式 id：cable-machine→cable；注意事项 1→2：补「先用最轻的重量，椅子要放稳」（不进语音）｜否
glute-max-A｜肌群 core→abs（去重）｜否
glute-max-B｜肌群 core→abs（去重）；注意事项 1→2：补「膝盖底下垫块毛巾，跪着不舒服就垫厚一点」（不进语音）｜否
glute-max-C｜注意事项 1→2：补「上下器械要慢，先抓稳把手再把腿放下来」（不进语音）｜否
h-9090-liftoff｜肌群 core→abs（去重）｜否
h-adductor-rock｜肌群 core→abs（去重）；注意事项 1→2：补「跪着的膝盖不舒服就垫块毛巾」（不进语音）｜否
h-alternating-heel-touch｜无需改动（已满足 2+2、无 core、器械为正式 id）｜否
h-anchored-nordic-eccentric-pause｜器械改正式 id：sofa-bed-anchor→heavy-furniture｜否
h-archer-pushup｜无需改动（已满足 2+2、无 core、器械为正式 id）｜否
h-banana｜肌群 core→abs（去重）；常见错误 3→2：删去「屁股翻离地面，身子侧过去了」（与其他条重复或较弱）；注意事项 1→2：补「腰不舒服就少弯一点，只挪上身」（不进语音）｜否
h-band-bent-over-row｜器械改正式 id：resistance-band→band；常见错误 3→2：删去「让弹力带把胳膊弹回去」（与其他条重复或较弱）｜否
h-band-biceps-curl｜器械改正式 id：resistance-band→band；注意事项 1→2：补「先看看弹力带有没有裂口，两脚踩稳再拉」（不进语音）｜否
h-band-chest-fly｜肌群 core→abs（去重）；器械改正式 id：resistance-band→band｜否
h-band-face-pull｜器械改正式 id：resistance-band→band｜否
h-band-hip-extension｜肌群 core→abs（去重）；器械改正式 id：resistance-band→band；常见错误 1→2：补「甩着腿往后踢，靠惯性带」｜否
h-band-hip-ir｜器械改正式 id：resistance-band→band｜否
h-band-leg-out｜器械改正式 id：resistance-band→band；常见错误 3→2：删去「憋气」（与其他条重复或较弱），引导句出处序号顺移（句子不变）；注意事项 1→2：补「大腿后面拉得太紧，就把膝盖稍微弯一点」（不进语音）｜否
h-band-overhead-pull-apart｜器械改正式 id：resistance-band→band；常见错误 3→2：删去「让弹力带把胳膊弹回头顶」（与其他条重复或较弱）｜否
h-band-pallof｜肌群 core→abs（去重）；器械改正式 id：resistance-band→band｜否
h-band-pull-apart｜器械改正式 id：resistance-band→band｜否
h-band-row｜器械改正式 id：resistance-band→band；注意事项 1→2：补「先看看弹力带有没有裂口，套稳在脚底再拉」（不进语音）｜否
h-band-shoulder-ir｜器械改正式 id：resistance-band→band｜否
h-band-standing-abduction｜肌群 core→abs（去重）；器械改正式 id：resistance-band→band；常见错误 1→2：补「抬得太快，靠甩腿」｜否
h-band-standing-adduction｜肌群 core→abs（去重）；器械改正式 id：resistance-band→band；常见错误 1→2：补「放回去时被带子一下拽走」｜否
h-band-stepout｜肌群 core→abs（去重）；器械改正式 id：resistance-band→band｜否
h-band-straight-leg-raise｜肌群 core→abs（去重）；器械改正式 id：resistance-band→band｜否
h-band-triceps-pressdown｜器械改正式 id：resistance-band→band｜否
h-bear-bird-dog｜无需改动（已满足 2+2、无 core、器械为正式 id）｜否
h-bear-foot-lift｜常见错误 3→2：删去「屁股撅得很高」（与其他条重复或较弱）｜否
h-bear-plank｜肌群 core→abs（去重）｜否
h-bear-rock-back｜常见错误 3→2：删去「往前时肩膀冲过手太多」（与其他条重复或较弱）｜否
h-bear-shoulder-tap｜注意事项 1→2：补「手腕压着疼就握拳撑」（不进语音）｜否
h-bear-to-pike｜常见错误 3→2：[0][1] 合并为「顶上去时手肘弯了，或者背弓着没把胸口往腿那边送」，引导句出处序号顺移（句子不变）｜否
h-bent-knee-calf-raise｜注意事项 1→2：补「站不稳就一只手扶墙」（不进语音）｜否
h-biceps-self｜注意事项 1→2：补「用八成力就够，别憋着气硬顶」（不进语音）｜否
h-bilateral-farmer-hold-native｜肌群 core→abs（去重）；注意事项 1→2：补「拿起和放下哑铃时屈膝蹲下，背挺平」（不进语音）｜否
h-bilateral-upper-back-hug｜注意事项 1→2：补「脖子别硬往下压，头自然垂着就行」（不进语音）｜否
h-bird-dog-crunch｜注意事项 1→2：补「膝盖底下垫软点；站不稳就先只动腿」（不进语音）｜否
h-bowler-squat｜无需改动（已满足 2+2、无 core、器械为正式 id）｜否
h-breaking-six-step-slow｜无需改动（已满足 2+2、无 core、器械为正式 id）｜否
h-bridge-knee-open｜无需改动（已满足 2+2、无 core、器械为正式 id）｜否
h-bridge-march｜肌群 core→abs（去重）；注意事项 1→2：补「胯掉得厉害就先练普通臀桥」（不进语音）｜否
h-bridge-overhead｜肌群 core→abs（去重）；注意事项 1→2：补「手臂贴不到地，就让手肘微弯放在地上」（不进语音）｜否
h-bulgarian｜肌群 core→abs（去重）｜否
h-butterfly-active｜注意事项 1→2：补「腰拱起来就把脚放得离屁股远一点」（不进语音）｜否
h-calf-raise｜注意事项 1→2：补「地面要平，光脚或穿防滑的鞋」（不进语音）｜否
h-camel-pose｜常见错误 3→2：删去「起身时猛一下弹起来」（与其他条重复或较弱）｜否
h-carioca-walk｜无需改动（已满足 2+2、无 core、器械为正式 id）｜否
h-catcow-quad｜肌群 core→abs（去重）｜否
h-chair-dip｜无需改动（已满足 2+2、无 core、器械为正式 id）｜否
h-chair-elbow-triceps-stretch｜常见错误 3→2：删去「憋气」（与其他条重复或较弱），引导句出处序号顺移（句子不变）｜否
h-chair-kickback｜肌群 core→abs（去重）｜否
h-chair-lat｜常见错误 3→2：删去「耸着肩，脑袋缩在两臂中间」（与其他条重复或较弱）｜否
h-chair-lateral-leg-swing｜无需改动（已满足 2+2、无 core、器械为正式 id）｜否
h-chair-progressive-front-split-native｜常见错误 3→2：删去「憋气」（与其他条重复或较弱），引导句出处序号顺移（句子不变）｜否
h-chair-seated-arm-opener｜无需改动（已满足 2+2、无 core、器械为正式 id）｜否
h-chair-seated-db-concentration-curl｜常见错误 3→2：删去「只弯一半就放，手臂没放直」（与其他条重复或较弱）；注意事项 1→2：补「坐稳的椅子，别用带轮子的转椅」（不进语音）｜否
h-chair-seated-db-lateral-raise｜常见错误 3→2：删去「手肘一会儿弯一会儿直」（与其他条重复或较弱）；注意事项 1→2：补「先用轻哑铃，矿泉水瓶也行」（不进语音）｜否
h-chair-seated-db-shoulder-press｜肌群 core→abs（去重）；常见错误 3→2：删去「耸着肩往上推」（与其他条重复或较弱）；注意事项 1→2：补「先用轻哑铃，推的时候腰往后仰就再减重」（不进语音）｜否
h-chair-seated-heel-dig｜常见错误 3→2：删去「脚尖没勾起来，整只脚拍在地上」（与其他条重复或较弱），引导句出处序号顺移（句子不变）；注意事项 1→2：补「坐稳的椅子，别用带轮子的转椅」（不进语音）｜否
h-chair-seated-hinge-reach｜常见错误 3→2：删去「手臂往下垂」（与其他条重复或较弱）｜否
h-chair-seated-hinge-reverse-fly｜常见错误 3→2：删去「手肘弯着甩上去」（与其他条重复或较弱）｜否
h-chair-seated-overhead-reach｜常见错误 3→2：删去「手肘弯着举不直」（与其他条重复或较弱）｜否
h-chair-seated-toe-raise｜常见错误 3→2：删去「身子往后仰借力」（与其他条重复或较弱）｜否
h-chair-single-leg-hip-thrust｜肌群 core→abs（去重）｜否
h-chair-sissy-squat｜无需改动（已满足 2+2、无 core、器械为正式 id）｜否
h-chair-sit-to-stand｜肌群 core→abs（去重）｜否
h-chair-step-up｜无需改动（已满足 2+2、无 core、器械为正式 id）｜否
h-chair-tspine｜无需改动（已满足 2+2、无 core、器械为正式 id）｜否
h-clap-pushup｜无需改动（已满足 2+2、无 core、器械为正式 id）｜否
h-close-stance-forward-fold-native｜常见错误 3→2：删去「憋气」（与其他条重复或较弱），引导句出处序号顺移（句子不变）｜否
h-cobra｜肌群 core→abs（去重）；注意事项 1→2：补「脖子别往后仰，眼睛看前下方」（不进语音）｜否
h-couch-stretch｜器械改正式 id：stool→chair；常见错误 3→2：删去「憋气」（与其他条重复或较弱），引导句出处序号顺移（句子不变）｜否
h-countertop-wrist-weight-shift｜肌群 core→abs（去重）；器械改正式 id：countertop→table；常见错误 1→2：「移的时候掌根抬起来、脚挪动，或者转胸口借力」拆成两条；注意事项 1→2：「台面要结实，不会滑也不会翻；手腕刺痛就停」拆成两条｜否
h-crab-toe-touch｜无需改动（已满足 2+2、无 core、器械为正式 id）｜否
h-cross-legged-sit-to-stand｜常见错误 3→2：删去「坐下时一屁股砸回垫子」（与其他条重复或较弱）｜否
h-crossbody｜常见错误 3→2：删去「憋气」（与其他条重复或较弱），引导句出处序号顺移（句子不变）；注意事项 1→2：补「肩膀后面有拉感就够，别硬拽」（不进语音）｜否
h-crunch｜肌群 core→abs（去重）；注意事项 1→2：补「腰离开垫子就卷低一点，脚踩得离屁股近一点」（不进语音）｜否
h-db-arnold-press｜肌群 core→abs（去重）；常见错误 3→2：删去「耸肩，肩膀快碰到耳朵」（与其他条重复或较弱）｜否
h-db-calf-raise｜肌群 core→abs（去重）｜否
h-db-cuban-press｜常见错误 3→2：删去「推过头时腰往后仰」（与其他条重复或较弱）｜否
h-db-curl｜注意事项 1→2：补「站不稳就坐在椅子上做」（不进语音）｜否
h-db-farmer-walk｜肌群 core→abs（去重）｜否
h-db-floor-fly｜无需改动（已满足 2+2、无 core、器械为正式 id）｜否
h-db-floor-press｜注意事项 1→2：补「躺下和坐起时先把哑铃抱在胸口」（不进语音）｜否
h-db-floor-pullover｜无需改动（已满足 2+2、无 core、器械为正式 id）｜否
h-db-floor-skull-crusher｜常见错误 3→2：删去「哑铃放得太快，差点碰到头」（与其他条重复或较弱）；注意事项 1→2：补「哑铃放得稳一点，离头一拳远就停」（不进语音）｜否
h-db-front-raise｜肌群 core→abs（去重）｜否
h-db-glute-bridge｜肌群 core→abs（去重）；常见错误 3→2：删去「膝盖往里倒」（与其他条重复或较弱），引导句出处序号顺移（句子不变）｜否
h-db-hammer-curl｜注意事项 1→2：补「手肘疼就停，换轻一点的哑铃再试」（不进语音）｜否
h-db-horse-stance-lateral-raise｜注意事项 1→2：补「肩膀上面夹着疼，就只举到胸口高」（不进语音）｜否
h-db-kickback｜肌群 core→abs（去重）｜否
h-db-lateral｜无需改动（已满足 2+2、无 core、器械为正式 id）｜否
h-db-overhead-shrug｜肌群 core→abs（去重）；注意事项 1→2：补「举过头前先站稳，胳膊举不直就换轻的」（不进语音）｜否
h-db-overhead-triceps-extension｜肌群 core→abs（去重）｜否
h-db-press｜肌群 core→abs（去重）｜否
h-db-rdl｜无需改动（已满足 2+2、无 core、器械为正式 id）｜否
h-db-reverse-curl｜注意事项 1→2：补「手背朝前握比普通弯举吃力，重量要更轻」（不进语音）｜否
h-db-reverse-fly｜无需改动（已满足 2+2、无 core、器械为正式 id）｜否
h-db-reverse-lunge｜常见错误 3→2：删去「蹲太猛，后膝磕到地上」（与其他条重复或较弱），引导句出处序号顺移（句子不变）｜否
h-db-row｜无需改动（已满足 2+2、无 core、器械为正式 id）｜否
h-db-shrug｜注意事项 1→2：补「别拿太重，重到耸不到顶就换轻的」（不进语音）｜否
h-db-side-bend｜注意事项 1→2：补「只拿一只哑铃，另一只手放在腰上或头后」（不进语音）｜否
h-db-single-leg-rdl｜常见错误 3→2：删去「支撑腿膝盖绷得死直」（与其他条重复或较弱）｜否

## 组 f

分支 qua/audit-r1-f（基于 b36e7f4d）。格式：id｜做了什么｜需重录语音。

本组没有改任何会念出来的句子（name / primary cue / voiceGuide）；删并常见错时只改了 voiceGuide.from 的下标。所以本轮新增需重录：无。

h-db-split-squat｜tags.synergistMuscles: core→abs（全库口径，去重）｜否
h-db-staggered-stance-rdl｜常见错 3→2（前膝前顶并入重心后坐）；注意事项 1→2（补轻重量/站不稳）（未改念的句子）｜否
h-db-standing-alternating-front-raise｜注意事项 1→2（补选重量）（未改念的句子）｜否
h-db-sumo-squat｜tags.synergistMuscles: core→abs（全库口径，去重）；常见错 3→2（前趴与脚跟抬起合并）（未改念的句子）｜否
h-db-supported-calf-raise｜注意事项 1→2（补脚跟上方扯疼的退法）（未改念的句子）｜否
h-db-upright-row｜常见错 3→2（折腕移到注意事项）；注意事项原第 2 条与常见错重复，换成手腕（未改念的句子）｜否
h-db-waiter-march｜常见错 3→2（哑铃前后跑并入手肘弯）（未改念的句子）｜否
h-db-windmill｜tags.synergistMuscles: core→abs（全库口径，去重）｜否
h-db-zottman-curl｜注意事项 1→2（补放不稳换轻）（未改念的句子）｜否
h-dd-shoulder｜常见错 3→2（弓背并入耸肩）（未改念的句子）｜否
h-donkey-kick｜tags.synergistMuscles: core→abs（全库口径，去重）｜否
h-doorframe-forearms-pec-native-r3｜常见错 3→2（两条「胸口没打开」合并）（未改念的句子）｜否
h-doorway-bar-foot-assisted-full-pull-up｜常见错 1→2（补下放）；注意事项 1→2（补退法）（未改念的句子）｜否
h-doorway-bar-full-chin-up｜常见错 1→2（补半程）；注意事项 1→2（补退阶）（未改念的句子）｜否
h-double-pigeon｜注意事项 1→2（补垫毛巾）（未改念的句子）｜否
h-feet-elevated-pike-pushup｜tags.synergistMuscles: core→abs（全库口径，去重）｜否
h-fixed-bar-vertical-pull｜tags.synergistMuscles: core→abs（全库口径，去重）；tags.equipment: ['pull-up-bar']→['pullup-bar']（按 vocabulary 正式 id）｜否
h-forearm-plank｜tags.activeMuscles: core→abs（全库口径，去重）；注意事项 1→2（补手肘垫毛巾）（未改念的句子）｜否
h-forward-lunge｜tags.synergistMuscles: core→abs（全库口径，去重）；常见错 3→2（后膝砸地移到注意事项）；注意事项 1→2（未改念的句子）｜否
h-frog-pump｜tags.synergistMuscles: core→abs（全库口径，去重）｜否
h-goblet-squat｜tags.synergistMuscles: core→abs（全库口径，去重）｜否
h-half-kneeling-overhead-reach｜注意事项 1→2（原一条两件事拆开）（未改念的句子）｜否
h-half-kneeling-quad-stretch｜常见错 3→2（删「憋气」，通用）；注意事项 1→2（原一条两件事拆开）（未改念的句子）｜否
h-half-kneeling-single-arm-band-pulldown｜tags.synergistMuscles: core→abs（全库口径，去重）｜否
h-hamstring-bridge-walkout｜tags.synergistMuscles: core→abs（全库口径，去重）｜否
h-hip-gate｜tags.synergistMuscles: core→abs（全库口径，去重）｜否
h-hollow-arch-roll｜注意事项 1→2（补拱背腰挤的退法）（未改念的句子）｜否
h-horse-stance｜tags.synergistMuscles: core→abs（全库口径，去重）；常见错 3→2（脚跟翘起并入前趴）（未改念的句子）｜否
h-horse-stance-arm-opener｜常见错 3→2（删开手挺腰，次要）（未改念的句子）｜否
h-horse-stance-overhead-reach｜常见错 3→2（删手肘弯，次要）（未改念的句子）｜否
h-horse-stance-side-bend｜常见错 3→2（腿站起并入手撑大腿）（未改念的句子）｜否
h-horse-stance-twist-reach｜注意事项 1→2（补膝盖酸的退法）（未改念的句子）｜否
h-incline-pushup｜tags.synergistMuscles: core→abs（全库口径，去重）；tags.equipment: ['stool']→['chair']（按 vocabulary 正式 id）｜否
h-inner-thigh｜tags.synergistMuscles: core→abs（全库口径，去重）；注意事项 1→2（补撑地肩酸的退法）（未改念的句子）｜否
h-kb-swing｜tags.synergistMuscles: core→abs（全库口径，去重）；常见错 3→2（下蹲与弓背合并）（未改念的句子）｜否
h-knee-hug｜常见错 3→2（删「憋气」）；注意事项 1→2（补单腿抱）（未改念的句子）｜否
h-knee-wall-dorsiflexion-native｜注意事项 1→2（补扶墙）（未改念的句子）｜否
h-kneel-to-squat｜tags.synergistMuscles: core→abs（全库口径，去重）；常见错 3→2（手撑地借力改成注意事项里的扶椅退阶）；注意事项 1→2（未改念的句子）｜否
h-kneeling-instep-stretch｜常见错 3→2（删「憋气」）（未改念的句子）｜否
h-kneeling-pushup｜tags.synergistMuscles: core→abs（全库口径，去重）｜否
h-lateral-plank-walk｜注意事项 1→2（补场地）（未改念的句子）｜否
h-lateral-squat-walk｜tags.synergistMuscles: core→abs（全库口径，去重）｜否
h-lateral-step-lunge｜tags.synergistMuscles: core→abs（全库口径，去重）；注意事项 1→2（补大腿内侧）（未改念的句子）｜否
h-low-foot-assisted-elbow-support-shift｜tags.synergistMuscles: core→abs（全库口径，去重）｜否
h-mountain-climber｜tags.activeMuscles: core→abs（全库口径，去重）｜否
h-open-book｜常见错 1→2；注意事项 1→2（未改念的句子）｜否
h-overhead-reach-calf-raise｜tags.synergistMuscles: core→abs（全库口径，去重）；常见错 3→2（删举手挺腰，次要）（未改念的句子）｜否
h-overhead-triceps-stretch｜常见错 3→2（删「憋气」）；注意事项 1→2（未改念的句子）｜否
h-pike-pushup｜tags.synergistMuscles: core→abs（全库口径，去重）｜否
h-pike-scapular-elevation｜tags.synergistMuscles: core→abs（全库口径，去重）；常见错 1→2（补屁股下掉）（未改念的句子）｜否
h-plank-side-step｜tags.activeMuscles: core→abs（全库口径，去重）｜否
h-plank-to-down-dog｜tags.synergistMuscles: core→abs（全库口径，去重）｜否
h-prone-alternating-leg-lift｜常见错 3→2（拱腰仰头并入胯骨翘起）；注意事项 1→2（未改念的句子）｜否
h-prone-hand-behind-back-lift-off｜常见错 1→2；注意事项 1→2（未改念的句子）｜否
h-prone-reverse-snow-angel｜常见错 3→2（删胸口抬太高，注意事项已讲）（未改念的句子）｜否
h-prone-scorpion｜常见错 3→2（甩腿并入伸直腿去够）（未改念的句子）｜否
h-quad-cars｜tags.synergistMuscles: core→abs（全库口径，去重）｜否
h-quadruped-alternating-arm-reach｜常见错 3→2（删塌腰抬头，提示里已讲背平）（未改念的句子）｜否
h-quadruped-palm-lift｜注意事项 1→2（补膝盖垫）（未改念的句子）｜否
h-quadruped-rockback｜tags.synergistMuscles: core→abs（全库口径，去重）；常见错 1→2（补手跟着挪）（未改念的句子）｜否
h-reverse-clam｜tags.synergistMuscles: core→abs（全库口径，去重）；注意事项 1→2（补手肘）（未改念的句子）｜否
h-reverse-crunch｜tags.activeMuscles: core→abs（全库口径，去重）；注意事项 1→2（原一条拆开）（未改念的句子）｜否
h-reverse-lunge｜tags.synergistMuscles: core→abs（全库口径，去重）；注意事项 1→2（原一条拆开）（未改念的句子）｜否
h-reverse-lunge-knee-drive｜tags.synergistMuscles: core→abs（全库口径，去重）｜否
h-reverse-lunge-twist｜注意事项 1→2（补膝盖）（未改念的句子）｜否
h-rolling-like-a-ball｜注意事项 1→2（补坐不起的退法）（未改念的句子）｜否
h-russian-twist｜tags.activeMuscles: core→abs（全库口径，去重）；注意事项 1→2（补坐垫）（未改念的句子）｜否
h-seated-band-ankle-eversion｜常见错 1→2；注意事项 1→2（未改念的句子）｜否

共改 68 条；其余 32 条已符合口径（肌群无 core、器械为正式 id、常见错/注意事项已各 2 条），未改。

## 待开哥定

- h-horse-stance-twist-reach（马步前平举转体）与 h-standing-trunk-rotation：疑似重复，交开哥。查 release/app-pack-r2-v44/catalog.json，两条都不在 r2-v44 已发布目录里；按说明未删。

## 备注

- ai-tags 的 bodyRegion 取值 `core` 是部位分区（upper/core/lower/full），不是肌群，未改；ai-tags notes[].existing 里引用的旧 v3 肌群（含 core）是历史记录，未改。
- 校验：text.py 0 错 / 0 警告 / tempoHits 0；validate.py --strict OK，WARN 仍只有 h-supported-dumbbell-wrist-ulnar-deviation 一条（基线已有，非本组）；--dupes 跨 ≥4 动作句子数 2（与改前相同）。

## 组 g

分支 qua/audit-r1-g（基于 qua/audit-r1 @b36e7f4d）。清单 /workspace/work/audit2-ids-g.txt 共 94 条，改动 56 条（v3-text + ai-tags 同步 textSha256Lf），其余 38 条已合口径未动。
每条改动都记在 v3-text review["audit-r1"].changes（前缀「r2 口径（全库审核第二轮 G 组 2026-12-05）」）。

## 口径执行概况
- core→abs：v3 tags 里 16 条有 core，已改 abs（已有 abs 的删 core）；ai-tags 肌群本无 core（bodyRegion 的 core 是部位维度，不动）。
- 器械别名改正式 id：h-slider-body-saw sliders→slider、h-straight-arm-hang-native pull-up-bar→pullup-bar、h-straight-leg-table-inverted-row stable-table→table。
- 常见错误/注意事项统一 2+2：多的删去与语音无关或最泛的一条（多为「憋气」），少的按动作实情补写；voiceGuide 的 from 下标随之重映射，念的句子没改。新写的注意事项都没进语音。
- 「X 疼就…还疼就停」：清单内无同条重复。禁词、「开髋」：用户可见文字里无（h-sumo-pry 只在 review 历史记录里有「打开髋部」字样，不动）。

## 逐条（id｜做了什么｜需重录语音）
h-seated-band-hip-external-rotation｜commonErrors 1→2 条；新写 「小腿甩出去，弹力带一下把腿弹回来」；cautions 1→2 条；新写 「膝盖里面或胯里扭着疼，就摆小一点」｜否
h-seated-reachback｜commonErrors 3→2 条｜否
h-short-side-plank｜tags.activeMuscles core→abs；cautions 1→2 条；新写 「手肘压在地上硌得疼，就在下面垫条毛巾」。findings：侧腰高亮问题按决定留 findings 不改（预览帧几乎看不到侧腰高亮，待看视频）｜否
h-side-leg-raise｜tags.synergistMuscles core→abs｜否
h-side-lying-neck-lift｜commonErrors 3→2 条；删 头一下砸回毛巾上｜否
h-side-lying-oblique-v-up｜commonErrors 3→2 条；删 下面那只手使劲推地，把身体撑起来｜否
h-side-plank-reach-through-straight｜commonErrors 3→2 条；删 甩着手穿过去，整个身子跟着晃；单条决定：startingSide 按动画先动的那侧——spec 左手撑地、右手先上举再穿，先动的是右侧 → 保持 right；flag 清除｜否
h-skandasana-hold｜tags.synergistMuscles core→abs；commonErrors 3→2 条；删 背弓成一团，头往下掉；单条决定：保持计时，每侧 30 s（2 组），计次方案的 flag 清除｜否
h-slider-body-saw｜tags.activeMuscles core→abs；tags.equipment 别名改正式 id：sliders→slider｜否
h-split-stance-overhead-reach｜cautions 1→2 条；新写 「换脚时站不稳，两脚左右再分开一点」；ai-tags laterality unilateral→alternating；单条决定：照动画每举一次换前脚 → rep_alternate（perSide alternate，repUnit left+right，一侧一下 4.7 s = 举 1.2/停 1.0/放 1.3/换脚 1.2，一左一右 9.4 s）；剂量仍 2 组×每侧 8 次；cue3 改写；voiceGuide repSeconds 9.4、去 sideDone/sides；startingSide left（先左脚在前）｜否
h-squat｜tags.synergistMuscles core→abs；cautions 1→2 条；新写 「站不稳就面对椅背，两手扶着蹲」｜否
h-squat-to-stand｜commonErrors 3→2 条；删 起身时手离开了鞋尖｜否
h-standing-arm-circles｜commonErrors 3→2 条；删 身子跟着晃；单条决定：改 2 s/圈（go 1.0 / back 1.0），repSeconds 2.0；一下 2 秒放不下自写讲解（≤ repSeconds−1），删 2 句引导，只留报数 + p.last_rep（只删不新录）｜否
h-standing-arm-extension-stretch｜cautions 1→2 条；新写 「站不稳就两脚分开一点，膝盖别锁死」｜否
h-standing-figure4-squat｜tags.synergistMuscles core→abs｜否
h-standing-forearm-rotation｜cautions 1→2 条；新写 「手肘外侧发酸发胀，就少转几下先歇歇」｜否
h-standing-trunk-rotation｜未改文本。findings：疑似重复（h-horse-stance-twist-reach 马步前平举转体），两条均未在 r2-v44 发布，不删，交开哥｜否
h-standing-wrist-deviation｜cautions 1→2 条；新写 「先空手摆，熟了再握个水瓶加点分量」｜否
h-standing-wrist-extensor-stretch｜cautions 1→2 条；新写 「手指发麻就松开手腕，甩一甩再来」｜否
h-standing-y-raise｜commonErrors 3→2 条；删 腰往前挺、肚子往前顶；单条决定：拇指朝向按动画写——spec 掌心一路朝里（相对）举到 Y，cue2「大拇指朝后上方」→「掌心朝里相对」（cue2 只显示不念）｜否
h-step-jack｜tags.synergistMuscles core→abs；cautions 1→2 条；新写 「膝盖或脚踝不舒服，就迈小一点，别踮着蹦」｜否
h-straight-arm-hang-native｜tags.equipment 别名改正式 id：pull-up-bar→pullup-bar｜否
h-straight-leg-table-inverted-row｜tags.equipment 别名改正式 id：stable-table→table｜否
h-suitcase-hold｜tags.activeMuscles core→abs；cautions 1→2 条；新写 「手快握不住了就先放下，别让哑铃滑着掉」｜否
h-suitcase-march｜tags.synergistMuscles core→abs；cautions 1→2 条；新写 「站不稳就把膝盖抬低一点，空着的手扶墙」；单条决定：改成左右手各走一次、每侧计时、两侧量一致——defaultDose 3 组×每侧 30 s 休 30；training hold / each-side-separately（站着原地换手，不加 sideSwitchSeconds）；cue4 改写；voiceGuide 改计时版。findings：App 的 perSide 只有「一侧全部组做完再换」和「一下一换」，没有「每组内左右手各一次」，按 each-side-separately 落地（两侧组数、时间一致）；若一定要每组换手需 App 支持｜是（改计时（hold）：voiceGuide 由次数类 reminders 改成计时 set 时间轴，3 句讲解（g.set.1–3）+ 新增「膝盖抬到半高就够，上身别晃」，需按新 key 重录/新录）
h-sumo-pry｜tags.synergistMuscles core→abs；cautions 1→2 条；新写 「大腿内侧扯得疼，两脚就收窄一点」｜否
h-sumo-squat-calf-raise｜commonErrors 3→2 条；删 脚踝往外翻，压在小脚趾那边｜否
h-superman｜cautions 1→2 条；新写 「趴着脖子难受，就在额头下面垫条毛巾」｜否
h-supine-alternating-leg-lower｜commonErrors 3→2 条；删 腿直接掉下去，脚跟砸地｜否
h-supine-band-march｜cautions 1→2 条；新写 「带子太紧拽得腿发抖，就换根轻一点的」｜否
h-supine-bent-knee-fallout｜commonErrors 3→2 条；新写 「腰拱离垫子，或者膝盖一下甩下去」｜否
h-supine-bilateral-leg-raise｜tags.activeMuscles core→abs｜否
h-supine-cactus-chest｜cautions 1→2 条；新写 「手发麻就把手臂往身体这边挪一点」｜否
h-supine-heel-slide｜tags.activeMuscles core→abs；cautions 1→2 条；新写 「脚后跟蹭不动，就穿袜子做或脚下垫张纸」｜否
h-supine-overhead-arm-raise｜tags.synergistMuscles core→abs；commonErrors 3→2 条；删 肩膀耸到耳朵边；cautions 1→2 条；新写 「手臂举过头发麻，就放下来歇一下」｜否
h-supine-straddle-upper-back-shift｜单条决定：中文名按 findings 建议改「仰卧分腿上背左右挪」（去「慢移重」），英文名保留；需重录名称语音｜是（中文名「仰卧分腿上背慢移重」→「仰卧分腿上背左右挪」，重录 name）
h-supine-twist｜commonErrors 3→2 条；删 憋气；cautions 1→2 条；新写 「膝盖倒下去胯里面夹着疼，就把膝盖往胸口收近一点」｜否
h-supported-dumbbell-wrist-ulnar-deviation｜cautions 1→2 条；新写 「小臂外侧发胀发疼，就换轻的哑铃或握水瓶」；单条决定核对：findings 的改名建议只针对英文名（Ulnar Deviation），本轮口径英文名保留；中文名「手腕哑铃下摆」本身无术语，不改；英文名术语 flag 保留交开哥。findings：改名决定落空：中文名本就无术语，findings 建议改的是英文名，而本轮口径保留英文名 → 名称未改、未重录，英文名 flag 留给开哥｜否
h-tall-kneeling-hip-hinge｜commonErrors 3→2 条；删 起身时肚子往前顶，腰往后折｜否
h-tall-kneeling-overhead-reach｜cautions 1→2 条；新写 「手臂贴不到耳朵边，就举到能举的高度，别挺腰去凑」｜否
h-tib-raise｜cautions 1→2 条；新写 「站着往前栽，就把两只脚往墙那边挪近一点」｜否
h-towel-behind｜cautions 1→2 条；新写 「上背发酸是对的；肩膀后面夹着疼就抬低一点」｜否
h-towel-isometric-curl｜cautions 1→2 条；新写 「毛巾从脚底往外滑，就两只脚一起踩住」｜否
h-towel-overhead-side-bend｜cautions 1→2 条；新写 「身体侧面扯着刺疼就弯小一点」｜否
h-towel-pass｜cautions 1→2 条；新写 「肩膀里面咔哒响还带疼，就只举到头顶，先不往后过」｜否
h-towel-pulldown｜cautions 1→2 条；新写 「毛巾太短两手握不宽，就换条长毛巾或弹力带」｜否
h-towel-slider-pike｜commonErrors 3→2 条；删 脚滑出去时腰塌下去｜否
h-unsupported-star-reach-native｜tags.synergistMuscles core→abs；cautions 1→2 条；新写 「站着那条腿膝盖疼，就点近一点、膝盖少弯」｜否
h-wall-angel｜tags.synergistMuscles core→abs；cautions 1→2 条；新写 「手背贴不到墙也正常，能贴多少贴多少，别硬往后压」｜否
h-wall-calf｜commonErrors 3→2 条；删 憋气；cautions 1→2 条；新写 「小腿抽筋就先停，勾起脚尖揉一揉」｜否
h-wall-calf-bent-knee｜commonErrors 3→2 条；删 憋气｜否
h-wall-forearm-slide-lift-off｜commonErrors 1→2 条；新写 「耸肩，肩膀挤到耳朵边」；cautions 1→2 条；新写 「肩膀前面夹着疼，就滑低一点，先不离墙」｜否
h-wall-leg-swing-fb｜tags.synergistMuscles core→abs；cautions 1→2 条；新写 「站不稳就离墙近一点，手扶牢了再摆」｜否
h-wall-palm-lift｜cautions 1→2 条；新写 「指尖顶着墙疼，就换指肚贴墙」｜否
h-wall-pec｜commonErrors 3→2 条；删 憋气；cautions 1→2 条；新写 「手肘伸太直肩膀不舒服，就让手肘微微弯着」｜否
h-wall-single-leg-tibialis-long-hold｜单条决定：中文名按 findings 建议改「靠墙单腿勾脚尖停留」（去「长停」），英文名保留；需重录名称语音｜是（中文名「靠墙单腿抬脚尖长停」→「靠墙单腿勾脚尖停留」，重录 name）
h-wall-straddle｜commonErrors 3→2 条；新写 「使劲往下压腿，或用手按着膝盖往下压」；cautions 1→2 条；新写 「腿麻了就并拢，弯起膝盖歇一下」｜否

## 待开哥定 / 跳过
- h-supported-dumbbell-wrist-ulnar-deviation：单条决定「按建议改中文名」落空——中文名「手腕哑铃下摆」本就无术语，findings 的建议针对英文名 Ulnar Deviation，而本轮口径英文名保留。名称未改，英文名 flag 保留。既有 validate WARN（家用场景要哑铃无替代）照旧，未新增。
- h-standing-trunk-rotation 与 h-horse-stance-twist-reach：疑似重复，两条都不在 r2-v44 已发布目录，不删，交开哥。
- h-short-side-plank：侧腰高亮问题按决定只记不改。
- h-suitcase-march：App 的 perSide 没有「每组内左右手各一次」，按 each-side-separately（一侧全部组做完再换手）落地，两侧组数、时间一致；若一定要每组换手需 App 支持。
- h-standing-arm-circles：2 s/圈后一下放不下自写讲解（STYLE §8），只留报数 + 最后一次，删掉的 2 句不用重录。

## 校验
- python3 tools/action-package-v3/text.py：checked 446，failed 0，warnings 0，weakWords 1（与改前相同）；--tempo 0。
- python3 tools/ai-tags/validate.py --strict：OK，497/497；WARN 仅既有 1 条 h-supported-dumbbell-wrist-ulnar-deviation，无新增。

## 本轮新增需重录语音
- h-suitcase-march：改计时（hold）：voiceGuide 由次数类 reminders 改成计时 set 时间轴，3 句讲解（g.set.1–3）+ 新增「膝盖抬到半高就够，上身别晃」，需按新 key 重录/新录
- h-supine-straddle-upper-back-shift：中文名「仰卧分腿上背慢移重」→「仰卧分腿上背左右挪」，重录 name
- h-wall-single-leg-tibialis-long-hold：中文名「靠墙单腿抬脚尖长停」→「靠墙单腿勾脚尖停留」，重录 name

## 组 h

基线 qua/audit-r1 @b36e7f4d，分支 qua/audit-r1-h；清单 129 条，改动 106 条。
口径：core→abs、r3 稿错误/注意各 2 条、同条内「还疼就停」去重、器械正式 id、review["audit-r1"] 记录、ai-tags textSha256Lf 同步。
本组所有改动都没有改动任何会被念出的句子（name、primary cue、voiceGuide 句子）；voiceGuide 只改了出处序号或共用词键，**本轮新增需重录语音：无**。

格式：id｜做了什么｜需重录语音

h-wall-wrist-flexor-stretch｜r3 稿统一错误/注意各 2 条（原 3 错 1 注意）；错误删/并到 2 条；注意事项按动作实情补写/拆分到 2 条｜否
hamstrings-A｜肌群 core→abs（去重）；r3 稿统一错误/注意各 2 条（原 2 错 1 注意）；注意事项按动作实情补写/拆分到 2 条｜否
hamstrings-B｜肌群 core→abs（去重）；器械改正式 id：sliders→slider；r3 稿统一错误/注意各 2 条（原 2 错 1 注意）；注意事项按动作实情补写/拆分到 2 条｜否
hamstrings-C｜肌群 core→abs（去重）｜否
hip-abductors-A｜肌群 core→abs（去重）；r3 稿统一错误/注意各 2 条（原 2 错 1 注意）；注意事项按动作实情补写/拆分到 2 条｜否
hip-abductors-B｜肌群 core→abs（去重）；r3 稿统一错误/注意各 2 条（原 2 错 1 注意）；注意事项按动作实情补写/拆分到 2 条｜否
hip-abductors-C｜器械改正式 id：hip-abduction-machine→hip-abductor-machine；r3 稿统一错误/注意各 2 条（原 2 错 1 注意）；注意事项按动作实情补写/拆分到 2 条｜否
hip-flexors-A｜肌群 core→abs（去重）；r3 稿统一错误/注意各 2 条（原 2 错 1 注意）；注意事项按动作实情补写/拆分到 2 条｜否
hip-flexors-B｜肌群 core→abs（去重）；器械改正式 id：resistance-band→band；r3 稿统一错误/注意各 2 条（原 2 错 1 注意）；注意事项按动作实情补写/拆分到 2 条｜否
hip-flexors-C｜肌群 core→abs（去重）；器械改正式 id：cable-machine→cable；r3 稿统一错误/注意各 2 条（原 2 错 1 注意）；注意事项按动作实情补写/拆分到 2 条｜否
lats-A｜肌群 core→abs（去重）；r3 稿统一错误/注意各 2 条（原 2 错 1 注意）；注意事项按动作实情补写/拆分到 2 条｜否
lats-B｜肌群 core→abs（去重）；器械改正式 id：resistance-band→band；r3 稿统一错误/注意各 2 条（原 2 错 1 注意）；注意事项按动作实情补写/拆分到 2 条｜否
lats-C｜r3 稿统一错误/注意各 2 条（原 2 错 1 注意）；注意事项按动作实情补写/拆分到 2 条｜否
n-chair-wiper｜r3 稿统一错误/注意各 2 条（原 2 错 1 注意）；注意事项按动作实情补写/拆分到 2 条｜否
n-half-split｜器械改正式 id：yoga-blocks→block；r3 稿统一错误/注意各 2 条（原 3 错 2 注意）；错误删/并到 2 条｜否
n-leg-circles｜肌群 core→abs（去重）；r3 稿统一错误/注意各 2 条（原 2 错 1 注意）；注意事项按动作实情补写/拆分到 2 条｜否
n-passive-middle-split｜剂量回退原 1×4 休 20（EP.02 课程在用，开哥 2026-12-05 定）；原非标准字段 holdSeconds 2 已由 training hold 相位 2 s 表达，不再写；voiceGuide 按 4 下重排：第 1 下后一句要领、第 3 下后「最后一次」，去掉第二句（句子未改，未发布稿首次合成照旧）｜否（未发布稿，上轮已标首次合成；本轮只按 4 下重排时间点、删一句）
n-pelvis-circle｜肌群 core→abs（去重）；r3 稿统一错误/注意各 2 条（原 1 错 1 注意）；错误补写 1 条具体错误；注意事项按动作实情补写/拆分到 2 条｜否
n-prone-hip-ext｜r3 稿统一错误/注意各 2 条（原 2 错 1 注意）；注意事项按动作实情补写/拆分到 2 条｜否
n-prone-ir｜r3 稿统一错误/注意各 2 条（原 2 错 1 注意）；注意事项按动作实情补写/拆分到 2 条｜否
n-seated-ir-drop｜r3 稿统一错误/注意各 2 条（原 2 错 1 注意）；注意事项按动作实情补写/拆分到 2 条｜否
n-seated-knee-lift｜肌群 core→abs（去重）；r3 稿统一错误/注意各 2 条（原 1 错 1 注意）；错误补写 1 条具体错误；注意事项按动作实情补写/拆分到 2 条｜否
n-seated-squeeze｜器械改正式 id：yoga-block→block；r3 稿统一错误/注意各 2 条（原 1 错 1 注意）；错误补写 1 条具体错误；注意事项按动作实情补写/拆分到 2 条｜否
n-seated-straddle-active-fold｜r3 稿统一错误/注意各 2 条（原 3 错 2 注意）；错误删/并到 2 条｜否
n-slider-lateral｜r3 稿统一错误/注意各 2 条（原 2 错 1 注意）；注意事项按动作实情补写/拆分到 2 条｜否
n-squat-shift｜肌群 core→abs（去重）；r3 稿统一错误/注意各 2 条（原 2 错 1 注意）；注意事项按动作实情补写/拆分到 2 条｜否
n-straddle-fold｜器械改正式 id：yoga-blocks→block；r3 稿统一错误/注意各 2 条（原 3 错 1 注意）；错误删/并到 2 条；注意事项按动作实情补写/拆分到 2 条｜否
n-thomas-test｜r3 稿统一错误/注意各 2 条（原 3 错 1 注意）；错误删/并到 2 条；注意事项按动作实情补写/拆分到 2 条；startingSide right→left：spec n-thomas-test-r3 先抱左膝（左腿先动），sides 顺序与换边词同步（p.switch_right 为已有共用词，不重录）｜否
n-wide-fold｜r3 稿统一错误/注意各 2 条（原 3 错 2 注意）；错误删/并到 2 条｜否
n-windshield｜r3 稿统一错误/注意各 2 条（原 2 错 1 注意）；注意事项按动作实情补写/拆分到 2 条｜否
o-chair-knee-extension｜r3 稿统一错误/注意各 2 条（原 2 错 1 注意）；注意事项按动作实情补写/拆分到 2 条｜否
o-seated-calf-raise｜r3 稿统一错误/注意各 2 条（原 2 错 1 注意）；注意事项按动作实情补写/拆分到 2 条｜否
o-seated-catcow｜肌群 core→abs（去重）；r3 稿统一错误/注意各 2 条（原 2 错 1 注意）；注意事项按动作实情补写/拆分到 2 条｜否
o-seated-fig4｜r3 稿统一错误/注意各 2 条（原 3 错 1 注意）；错误删/并到 2 条；注意事项按动作实情补写/拆分到 2 条｜否
o-seated-ham｜r3 稿统一错误/注意各 2 条（原 2 错 1 注意）；注意事项按动作实情补写/拆分到 2 条｜否
o-seated-hip-er｜r3 稿统一错误/注意各 2 条（原 2 错 1 注意）；注意事项按动作实情补写/拆分到 2 条｜否
o-seated-sidebend｜r3 稿统一错误/注意各 2 条（原 3 错 1 注意）；错误删/并到 2 条；注意事项按动作实情补写/拆分到 2 条；voiceGuide 出处随序号更新（句子不变，不重录）｜否
o-seated-twist｜r3 稿统一错误/注意各 2 条（原 3 错 1 注意）；错误删/并到 2 条；注意事项按动作实情补写/拆分到 2 条；voiceGuide 出处随序号更新（句子不变，不重录）｜否
o-stand-crossreach｜r3 稿统一错误/注意各 2 条（原 3 错 1 注意）；错误删/并到 2 条；注意事项按动作实情补写/拆分到 2 条｜否
o-stand-ham｜r3 稿统一错误/注意各 2 条（原 3 错 1 注意）；错误删/并到 2 条；注意事项按动作实情补写/拆分到 2 条｜否
o-stand-lunge｜r3 稿统一错误/注意各 2 条（原 3 错 1 注意）；错误删/并到 2 条；注意事项按动作实情补写/拆分到 2 条｜否
o-stand-quad｜r3 稿统一错误/注意各 2 条（原 3 错 1 注意）；错误删/并到 2 条；注意事项按动作实情补写/拆分到 2 条｜否
o-stand-sidebend｜r3 稿统一错误/注意各 2 条（原 3 错 1 注意）；错误删/并到 2 条；注意事项按动作实情补写/拆分到 2 条｜否
o-supported-ankle-eversion｜r3 稿统一错误/注意各 2 条（原 1 错 1 注意）；错误补写 1 条具体错误；注意事项按动作实情补写/拆分到 2 条｜否
o-supported-ankle-inversion｜r3 稿统一错误/注意各 2 条（原 1 错 1 注意）；错误补写 1 条具体错误；注意事项按动作实情补写/拆分到 2 条｜否
o-supported-ankle-pump｜r3 稿统一错误/注意各 2 条（原 1 错 1 注意）；错误补写 1 条具体错误；注意事项按动作实情补写/拆分到 2 条｜否
o-supported-hip-airplane｜肌群 core→abs（去重）；r3 稿统一错误/注意各 2 条（原 2 错 1 注意）；注意事项按动作实情补写/拆分到 2 条｜否
o-supported-hip-hitch｜肌群 core→abs（去重）｜否
o-supported-hip-ir｜肌群 core→abs（去重）；r3 稿统一错误/注意各 2 条（原 2 错 1 注意）；注意事项按动作实情补写/拆分到 2 条｜否
o-supported-knee-curl｜r3 稿统一错误/注意各 2 条（原 1 错 1 注意）；错误补写 1 条具体错误；注意事项按动作实情补写/拆分到 2 条｜否
o-supported-march｜肌群 core→abs（去重）；r3 稿统一错误/注意各 2 条（原 2 错 1 注意）；注意事项按动作实情补写/拆分到 2 条｜否
o-supported-mini-squat｜肌群 core→abs（去重）｜否
o-supported-single-leg-rdl｜肌群 core→abs（去重）｜否
o-supported-star-reach｜肌群 core→abs（去重）；r3 稿统一错误/注意各 2 条（原 2 错 1 注意）；注意事项按动作实情补写/拆分到 2 条｜否
o-wall-hip-hinge-stretch｜r3 稿统一错误/注意各 2 条（原 3 错 1 注意）；错误删/并到 2 条；注意事项按动作实情补写/拆分到 2 条｜否
obliques-A｜肌群 core→abs（去重）｜否
obliques-B｜肌群 core→abs（去重）；器械改正式 id：resistance-band→band｜否
obliques-C｜肌群 core→abs（去重）；器械改正式 id：cable-machine→cable；r3 稿统一错误/注意各 2 条（原 2 错 1 注意）；注意事项按动作实情补写/拆分到 2 条｜否
quadriceps-A｜肌群 core→abs（去重）；r3 稿统一错误/注意各 2 条（原 2 错 1 注意）；注意事项按动作实情补写/拆分到 2 条｜否
quadriceps-B｜器械改正式 id：resistance-band→band；r3 稿统一错误/注意各 2 条（原 1 错 1 注意）；错误补写 1 条具体错误；注意事项按动作实情补写/拆分到 2 条｜否
quadriceps-C｜r3 稿统一错误/注意各 2 条（原 1 错 2 注意）；错误补写 1 条具体错误｜否
rotator-cuff-A｜肌群 core→abs（去重）｜否
rotator-cuff-B｜器械改正式 id：resistance-band→band、foam-block→block；r3 稿统一错误/注意各 2 条（原 2 错 1 注意）；注意事项按动作实情补写/拆分到 2 条｜否
rotator-cuff-C｜器械改正式 id：cable-machine→cable；r3 稿统一错误/注意各 2 条（原 1 错 2 注意）；错误补写 1 条具体错误｜否
s-9090｜r3 稿统一错误/注意各 2 条（原 3 错 1 注意）；错误删/并到 2 条；注意事项按动作实情补写/拆分到 2 条；voiceGuide 出处随序号更新（句子不变，不重录）｜否
s-butterfly｜r3 稿统一错误/注意各 2 条（原 3 错 1 注意）；错误删/并到 2 条；注意事项按动作实情补写/拆分到 2 条｜否
s-figure4｜r3 稿统一错误/注意各 2 条（原 3 错 1 注意）；错误删/并到 2 条；注意事项按动作实情补写/拆分到 2 条｜否
s-frog｜肌群 core→abs（去重）｜否
s-lizard｜器械改正式 id：yoga-blocks→block；r3 稿统一错误/注意各 2 条（原 3 错 2 注意）；错误删/并到 2 条｜否
s-pigeon｜器械改正式 id：yoga-blocks→block；r3 稿统一错误/注意各 2 条（原 3 错 1 注意）；错误删/并到 2 条；注意事项按动作实情补写/拆分到 2 条｜否
s-seated-fold｜r3 稿统一错误/注意各 2 条（原 2 错 1 注意）；注意事项按动作实情补写/拆分到 2 条｜否
scapular-A｜r3 稿统一错误/注意各 2 条（原 2 错 1 注意）；注意事项按动作实情补写/拆分到 2 条｜否
scapular-B｜器械改正式 id：pull-up-bar→pullup-bar；r3 稿统一错误/注意各 2 条（原 1 错 2 注意）；错误补写 1 条具体错误｜否
serratus-A｜肌群 core→abs（去重）；r3 稿统一错误/注意各 2 条（原 2 错 1 注意）；注意事项按动作实情补写/拆分到 2 条｜否
serratus-B｜r3 稿统一错误/注意各 2 条（原 2 错 1 注意）；注意事项按动作实情补写/拆分到 2 条｜否
serratus-C｜肌群 core→abs（去重）；器械改正式 id：gymnastic-rings→rings｜否
t-crab-reach｜肌群 core→abs（去重）｜否
t-flare-side-hold｜肌群 core→abs（去重）｜否
t-kneeling-fingertip-plank｜肌群 core→abs（去重）；r3 稿统一错误/注意各 2 条（原 2 错 1 注意）；注意事项按动作实情补写/拆分到 2 条｜否
t-lsit-open-close｜肌群 core→abs（去重）｜否
t-lsit-tuck｜肌群 core→abs（去重）｜否
t-lsit-vsit-circles｜肌群 core→abs（去重）｜否
t-lsit-wide｜肌群 core→abs（去重）｜否
t-plyo-pushup｜肌群 core→abs（去重）｜否
t-seated-straddle-ext｜肌群 core→abs（去重）；r3 稿统一错误/注意各 2 条（原 2 错 1 注意）；注意事项按动作实情补写/拆分到 2 条｜否
t-seated-straddle-lift-1leg｜肌群 core→abs（去重）；r3 稿统一错误/注意各 2 条（原 2 错 1 注意）；注意事项按动作实情补写/拆分到 2 条｜否
t-seated-straddle-lifts｜肌群 core→abs（去重）；r3 稿统一错误/注意各 2 条（原 2 错 1 注意）；注意事项按动作实情补写/拆分到 2 条｜否
t-spanish-squat｜肌群 core→abs（去重）；器械改正式 id：resistance-band→band｜否
t-standing-levator-stretch｜颈部新名开哥接受（2026-12-05 全库审核 r2），去掉待确认 flag｜否（新名本就待首次合成，上轮已标）
t-standing-neck-isometric｜r3 稿统一错误/注意各 2 条（原 3 错 1 注意）；错误删/并到 2 条；注意事项按动作实情补写/拆分到 2 条｜否
t-standing-scalene-stretch｜颈部新名开哥接受（2026-12-05 全库审核 r2），去掉待确认 flag｜否（新名本就待首次合成，上轮已标）
t-straddle-hold｜肌群 core→abs（去重）｜否
t-supine-head-rotation｜颈部新名开哥接受（2026-12-05 全库审核 r2），去掉待确认 flag｜否（新名本就待首次合成，上轮已标）
t-tabletop-leg-raise｜肌群 core→abs（去重）｜否
t-tuck-planche｜肌群 core→abs（去重）｜否
t-vsit｜肌群 core→abs（去重）｜否
triceps-A｜肌群 core→abs（去重）｜否
triceps-B｜肌群 core→abs（去重）｜否
w-bird-dog｜肌群 core→abs（去重）；r3 稿统一错误/注意各 2 条（原 2 错 1 注意）；注意事项按动作实情补写/拆分到 2 条｜否
w-chair-hip-thrust｜肌群 core→abs（去重）｜否
w-clamshell｜肌群 core→abs（去重）；r3 稿统一错误/注意各 2 条（原 2 错 1 注意）；注意事项按动作实情补写/拆分到 2 条｜否
w-dead-bug｜肌群 core→abs（去重）｜否
w-feet-on-chair-bridge｜肌群 core→abs（去重）｜否
w-fire-hydrant｜肌群 core→abs（去重）；r3 稿统一错误/注意各 2 条（原 2 错 1 注意）；注意事项按动作实情补写/拆分到 2 条｜否
w-prone-swimmer｜r3 稿统一错误/注意各 2 条（原 2 错 1 注意）；注意事项按动作实情补写/拆分到 2 条｜否
w-wall-sit｜肌群 core→abs（去重）；r3 稿统一错误/注意各 2 条（原 2 错 1 注意）；注意事项按动作实情补写/拆分到 2 条｜否

## 未改 / 交开哥

h-wall-triceps-extension｜已符合全库口径（错误/注意已是 2+2、无 core、器械 id 正确），未改｜否
h-wide-pushup｜已符合全库口径（错误/注意已是 2+2、无 core、器械 id 正确），未改｜否
o-bicycle-crunch｜已符合全库口径（错误/注意已是 2+2、无 core、器械 id 正确），未改｜否
o-floor-glute-bridge｜已符合全库口径（错误/注意已是 2+2、无 core、器械 id 正确），未改｜否
o-squat-jump-stick｜已符合全库口径（错误/注意已是 2+2、无 core、器械 id 正确），未改｜否
s-kneel-hipflex｜已符合全库口径（错误/注意已是 2+2、无 core、器械 id 正确），未改｜否
t-hollow-flutter-kick｜已符合全库口径（错误/注意已是 2+2、无 core、器械 id 正确），未改｜否
t-hollow-rock｜已符合全库口径（错误/注意已是 2+2、无 core、器械 id 正确），未改｜否
t-lsit-tuck-planche-switch｜已符合全库口径（错误/注意已是 2+2、无 core、器械 id 正确），未改｜否
t-prone-y-raise｜已符合全库口径（错误/注意已是 2+2、无 core、器械 id 正确），未改｜否
t-quadruped-neck-control｜已符合全库口径（错误/注意已是 2+2、无 core、器械 id 正确），未改｜否
t-roll-chest-opener｜已符合全库口径（错误/注意已是 2+2、无 core、器械 id 正确），未改｜否
t-roll-hamstrings｜已符合全库口径（错误/注意已是 2+2、无 core、器械 id 正确），未改｜否
t-roll-lateral-thigh｜已符合全库口径（错误/注意已是 2+2、无 core、器械 id 正确），未改｜否
t-roll-lats｜已符合全库口径（错误/注意已是 2+2、无 core、器械 id 正确），未改｜否
t-roll-quads｜已符合全库口径（错误/注意已是 2+2、无 core、器械 id 正确），未改｜否
t-roll-upper-back｜已符合全库口径（错误/注意已是 2+2、无 core、器械 id 正确），未改｜否
t-standing-chin-tuck｜已符合全库口径（错误/注意已是 2+2、无 core、器械 id 正确），未改｜否
t-standing-neck-extensor-stretch｜已符合全库口径（错误/注意已是 2+2、无 core、器械 id 正确），未改｜否
t-standing-shrug-release｜已符合全库口径（错误/注意已是 2+2、无 core、器械 id 正确），未改｜否
t-supine-chin-tuck-head-lift｜已符合全库口径（错误/注意已是 2+2、无 core、器械 id 正确），未改｜否
t-wall-handstand-straddle-lower｜已符合全库口径（错误/注意已是 2+2、无 core、器械 id 正确），未改｜否
triceps-C｜已符合全库口径（错误/注意已是 2+2、无 core、器械 id 正确），未改｜否
obliques-B｜与 h-band-pallof 同名「弹力带抗旋转推」，两条都在 r2-v44 已发布（release/app-pack-r2-v44/catalog.json 均收录），按口径不删：疑似重复，交开哥｜否
n-seated-squeeze｜一下 7 s（夹 5 s）按单条决定保留，未动节奏｜否
s-kneel-hipflex｜按单条决定不改名（名称「髋」保留）｜否
n-thomas-test｜startingSide 已按 spec n-thomas-test-r3（先抱左膝）改 left；cue 文案本就不写方位，未动｜否

