# 全库审核 r1 · 第二轮（全库口径）· qua E 组 findings（123 条，2026-12-05）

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
