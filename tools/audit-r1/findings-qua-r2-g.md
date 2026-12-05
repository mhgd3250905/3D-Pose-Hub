# 全库审核 r1 · 第二轮（全库口径）G 组 findings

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
