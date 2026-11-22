# 旧动作审计 r2 全库结果（r2-v23，285/285 个动作）

阈值：A 手接触 >25 mm 明显、>60 mm 严重；手插进身体 >10 mm 明显、>20 mm 严重（≥2 帧）；文字要抓/握而 V5 是张开普通手 = 抓脚/器械严重、其余明显；悬空腕背伸 >70° 明显、>90° 严重（≥2 帧）。
B 裆部 4 cm 邻域鼓包（r1 同一量法）≥28 mm 列出，≥32 mm 严重。C 落地脚：脚尖偏出膝-小腿平面中位 ≥25° 明显、≥40° 严重；脚掌内/外翻中位 ≥12° 明显、≥20° 严重。
量法：全部用 V5 网格的世界坐标几何（手-身体最近顶点距离与沿身体法线的穿入深度；手-道具三角形距离；脚掌滚转 = 脚骨世界旋转 × 绑定脚掌内侧轴；膝-小腿平面取 hub 髋-膝-踝）。

## A 手-身体 / 手-物体接触与抓握

涉及动作 102 个（含严重 57 个）

| 级别 | 动作 | 名称 | 问题与数字 |
|---|---|---|---|
| 严重 | abs-B | 平行杆团身 L 撑 | 左手持 parallettes（配方 bar-grasp），V5 普通张开手（未开 hubGraspHands/grip） |
| 严重 | abs-B | 平行杆团身 L 撑 | 右手持 parallettes（配方 bar-grasp），V5 普通张开手（未开 hubGraspHands/grip） |
| 严重 | abs-C | 双杠直臂支撑举腿 | 左手持 dipBars（配方 bar-grasp），V5 普通张开手（未开 hubGraspHands/grip） |
| 严重 | abs-C | 双杠直臂支撑举腿 | 右手持 dipBars（配方 bar-grasp），V5 普通张开手（未开 hubGraspHands/grip） |
| 严重 | chest-B | 平行杆深幅俯卧撑 | 左手持 parallettes（配方 bar-grasp），V5 普通张开手（未开 hubGraspHands/grip） |
| 严重 | chest-B | 平行杆深幅俯卧撑 | 右手持 parallettes（配方 bar-grasp），V5 普通张开手（未开 hubGraspHands/grip） |
| 严重 | chest-C | 绳索单臂站姿推胸 | 右手持 cable/dHandle（配方 fixed-grasp），V5 普通张开手（未开 hubGraspHands/grip） |
| 严重 | deltoids-B | 哑铃半程土耳其起立 | 右手持 dumbbell（配方 native），V5 普通张开手（未开 hubGraspHands/grip） |
| 严重 | forearms-B | 坐姿哑铃上下卷腕 | 右手持 dumbbell（配方 native），V5 普通张开手（未开 hubGraspHands/grip） |
| 严重 | forearms-C | 壶铃倒握行走 | 右手持 dumbbell（配方 dumbbell-grasp），V5 普通张开手（未开 hubGraspHands/grip） |
| 严重 | h-band-chest-fly | 站姿单臂弹力带夹胸 | 右手持 band/dHandle（配方 fixed-grasp），V5 普通张开手（未开 hubGraspHands/grip） |
| 严重 | h-band-pallof | 弹力带抗旋转推 | 右手持 band/dHandle（配方 fixed-grasp），V5 普通张开手（未开 hubGraspHands/grip） |
| 严重 | h-band-shoulder-ir | 弹力带站姿手臂内转 | 右手持 band/dHandle（配方 fixed-grasp），V5 普通张开手（未开 hubGraspHands/grip） |
| 严重 | h-band-stepout | 弹力带抗旋转侧步 | 右手持 band/dHandle（配方 fixed-grasp），V5 普通张开手（未开 hubGraspHands/grip） |
| 严重 | h-band-triceps-pressdown | 站姿单臂弹力带下压 | 右手持 band/dHandle（配方 fixed-grasp），V5 普通张开手（未开 hubGraspHands/grip） |
| 严重 | h-bilateral-farmer-hold-native | 双哑铃农夫站姿保持 | 左手持 dumbbell（配方 dumbbell-grasp），V5 普通张开手（未开 hubGraspHands/grip） |
| 严重 | h-bilateral-farmer-hold-native | 双哑铃农夫站姿保持 | 右手持 dumbbell（配方 dumbbell-grasp），V5 普通张开手（未开 hubGraspHands/grip） |
| 严重 | h-db-calf-raise | 双哑铃站姿提踵 | 左手持 dumbbell（配方 dumbbell-grasp），V5 普通张开手（未开 hubGraspHands/grip） |
| 严重 | h-db-calf-raise | 双哑铃站姿提踵 | 右手持 dumbbell（配方 dumbbell-grasp），V5 普通张开手（未开 hubGraspHands/grip） |
| 严重 | h-db-curl | 哑铃交替弯举 | 左手持 dumbbell（配方 dumbbell-grasp），V5 普通张开手（未开 hubGraspHands/grip） |
| 严重 | h-db-curl | 哑铃交替弯举 | 右手持 dumbbell（配方 dumbbell-grasp），V5 普通张开手（未开 hubGraspHands/grip） |
| 严重 | h-db-floor-fly | 哑铃地板飞鸟 | 左手持 dumbbell（配方 dumbbell-grasp），V5 普通张开手（未开 hubGraspHands/grip） |
| 严重 | h-db-floor-fly | 哑铃地板飞鸟 | 右手持 dumbbell（配方 dumbbell-grasp），V5 普通张开手（未开 hubGraspHands/grip） |
| 严重 | h-db-floor-press | 哑铃地板卧推 | 左手持 dumbbell（配方 dumbbell-grasp），V5 普通张开手（未开 hubGraspHands/grip） |
| 严重 | h-db-floor-press | 哑铃地板卧推 | 右手持 dumbbell（配方 dumbbell-grasp），V5 普通张开手（未开 hubGraspHands/grip） |
| 严重 | h-db-front-raise | 站姿双哑铃前平举 | 左手持 dumbbell（配方 dumbbell-grasp），V5 普通张开手（未开 hubGraspHands/grip） |
| 严重 | h-db-front-raise | 站姿双哑铃前平举 | 右手持 dumbbell（配方 dumbbell-grasp），V5 普通张开手（未开 hubGraspHands/grip） |
| 严重 | h-db-hammer-curl | 站姿双哑铃锤式弯举 | 左手持 dumbbell（配方 dumbbell-grasp），V5 普通张开手（未开 hubGraspHands/grip） |
| 严重 | h-db-hammer-curl | 站姿双哑铃锤式弯举 | 右手持 dumbbell（配方 dumbbell-grasp），V5 普通张开手（未开 hubGraspHands/grip） |
| 严重 | h-db-kickback | 俯身哑铃后伸臂 | 左手持 dumbbell（配方 dumbbell-grasp），V5 普通张开手（未开 hubGraspHands/grip） |
| 严重 | h-db-kickback | 俯身哑铃后伸臂 | 右手持 dumbbell（配方 dumbbell-grasp），V5 普通张开手（未开 hubGraspHands/grip） |
| 严重 | h-db-lateral | 哑铃侧平举 | 左手持 dumbbell（配方 dumbbell-grasp），V5 普通张开手（未开 hubGraspHands/grip） |
| 严重 | h-db-lateral | 哑铃侧平举 | 右手持 dumbbell（配方 dumbbell-grasp），V5 普通张开手（未开 hubGraspHands/grip） |
| 严重 | h-db-overhead-triceps-extension | 单臂哑铃过头臂屈伸 | 左手持 dumbbell（配方 dumbbell-grasp），V5 普通张开手（未开 hubGraspHands/grip） |
| 严重 | h-db-overhead-triceps-extension | 单臂哑铃过头臂屈伸 | 右手持 dumbbell（配方 dumbbell-grasp），V5 普通张开手（未开 hubGraspHands/grip） |
| 严重 | h-db-press | 站姿哑铃推举 | 左手持 dumbbell（配方 dumbbell-grasp），V5 普通张开手（未开 hubGraspHands/grip） |
| 严重 | h-db-press | 站姿哑铃推举 | 右手持 dumbbell（配方 dumbbell-grasp），V5 普通张开手（未开 hubGraspHands/grip） |
| 严重 | h-db-rdl | 哑铃罗马尼亚硬拉 | 左手持 dumbbell（配方 dumbbell-grasp），V5 普通张开手（未开 hubGraspHands/grip） |
| 严重 | h-db-rdl | 哑铃罗马尼亚硬拉 | 右手持 dumbbell（配方 dumbbell-grasp），V5 普通张开手（未开 hubGraspHands/grip） |
| 严重 | h-db-reverse-curl | 站姿哑铃反握弯举 | 左手持 dumbbell（配方 dumbbell-grasp），V5 普通张开手（未开 hubGraspHands/grip） |
| 严重 | h-db-reverse-curl | 站姿哑铃反握弯举 | 右手持 dumbbell（配方 dumbbell-grasp），V5 普通张开手（未开 hubGraspHands/grip） |
| 严重 | h-db-reverse-fly | 哑铃俯身飞鸟 | 左手持 dumbbell（配方 dumbbell-grasp），V5 普通张开手（未开 hubGraspHands/grip） |
| 严重 | h-db-reverse-fly | 哑铃俯身飞鸟 | 右手持 dumbbell（配方 dumbbell-grasp），V5 普通张开手（未开 hubGraspHands/grip） |
| 严重 | h-db-row | 扶椅单臂哑铃划船 | 右手持 dumbbell（配方 native），V5 普通张开手（未开 hubGraspHands/grip） |
| 严重 | h-db-row | 扶椅单臂哑铃划船 | 「扶椅」左手离目标 87 mm（中位，最近 87） |
| 严重 | h-db-split-squat | 双哑铃原地分腿蹲 | 左手持 dumbbell（配方 dumbbell-grasp），V5 普通张开手（未开 hubGraspHands/grip） |
| 严重 | h-db-split-squat | 双哑铃原地分腿蹲 | 右手持 dumbbell（配方 dumbbell-grasp），V5 普通张开手（未开 hubGraspHands/grip） |
| 严重 | h-db-supported-calf-raise | 扶墙哑铃提踵 | 右手持 dumbbell（配方 native），V5 普通张开手（未开 hubGraspHands/grip） |
| 严重 | h-db-zottman-curl | 站姿哑铃翻掌弯举 | 左手持 dumbbell（配方 dumbbell-grasp），V5 普通张开手（未开 hubGraspHands/grip） |
| 严重 | h-db-zottman-curl | 站姿哑铃翻掌弯举 | 右手持 dumbbell（配方 dumbbell-grasp），V5 普通张开手（未开 hubGraspHands/grip） |
| 严重 | h-fixed-bar-vertical-pull | 单杠半程引体向上 | 左手持 pullupBar（配方 bar-grasp），V5 普通张开手（未开 hubGraspHands/grip） |
| 严重 | h-fixed-bar-vertical-pull | 单杠半程引体向上 | 右手持 pullupBar（配方 bar-grasp），V5 普通张开手（未开 hubGraspHands/grip） |
| 严重 | h-goblet-squat | 壶铃高脚杯深蹲 | 左手持 dumbbell（配方 dumbbell-grasp），V5 普通张开手（未开 hubGraspHands/grip） |
| 严重 | h-goblet-squat | 壶铃高脚杯深蹲 | 右手持 dumbbell（配方 dumbbell-grasp），V5 普通张开手（未开 hubGraspHands/grip） |
| 严重 | h-half-kneeling-quad-stretch | 半跪手拉脚大腿前侧拉伸 | 文字要抓/握身体：手拉脚；抓后脚踝 — V5 两手都是普通张开手 |
| 严重 | h-kb-swing | 单臂壶铃摆荡 | 右手持 kettlebell（配方 native），V5 普通张开手（未开 hubGraspHands/grip） |
| 严重 | h-knee-hug | 仰卧抱膝 | 文字要抓/握身体：抱住膝盖；抱膝 — V5 两手都是普通张开手 |
| 严重 | h-straight-arm-hang-native | 单杠直臂悬垂 | 左手持 pullupBar（配方 bar-grasp），V5 普通张开手（未开 hubGraspHands/grip） |
| 严重 | h-straight-arm-hang-native | 单杠直臂悬垂 | 右手持 pullupBar（配方 bar-grasp），V5 普通张开手（未开 hubGraspHands/grip） |
| 严重 | h-suitcase-hold | 单手提哑铃站立 | 右手持 dumbbell（配方 native），V5 普通张开手（未开 hubGraspHands/grip） |
| 严重 | h-suitcase-march | 单手提哑铃踏步 | 右手持 dumbbell（配方 native），V5 普通张开手（未开 hubGraspHands/grip） |
| 严重 | hip-abductors-C | 坐姿器械开腿 | 左手持 grip（配方 native），V5 普通张开手（未开 hubGraspHands/grip） |
| 严重 | hip-abductors-C | 坐姿器械开腿 | 右手持 grip（配方 native），V5 普通张开手（未开 hubGraspHands/grip） |
| 严重 | lats-B | 弹力带直臂下拉 | 左手持 band/dHandle（配方 fixed-grasp），V5 普通张开手（未开 hubGraspHands/grip） |
| 严重 | lats-B | 弹力带直臂下拉 | 右手持 band/dHandle（配方 fixed-grasp），V5 普通张开手（未开 hubGraspHands/grip） |
| 严重 | lats-C | 双杠直臂肩下压 | 左手持 dipBars（配方 bar-grasp），V5 普通张开手（未开 hubGraspHands/grip） |
| 严重 | lats-C | 双杠直臂肩下压 | 右手持 dipBars（配方 bar-grasp），V5 普通张开手（未开 hubGraspHands/grip） |
| 严重 | n-thomas-test | 仰卧单膝抱胸（托马斯测试） | 文字要抓/握身体：抱住一边膝盖；抱住的膝盖 — V5 两手都是普通张开手 |
| 严重 | o-stand-quad | 扶椅站姿大腿前侧拉伸 | 文字要抓/握身体：抓脚踝；拽脚 — V5 两手都是普通张开手 |
| 严重 | obliques-B | 弹力带抗旋转推 | 右手持 band/dHandle（配方 fixed-grasp），V5 普通张开手（未开 hubGraspHands/grip） |
| 严重 | obliques-B | 弹力带抗旋转推 | 「手放在胸前」左手离目标 >80 mm（全程没碰到） |
| 严重 | obliques-C | 绳索高位伐木 | 右手持 cable/dHandle（配方 fixed-grasp），V5 普通张开手（未开 hubGraspHands/grip） |
| 严重 | rotator-cuff-B | 弹力带夹肘向外转 | 右手持 band/dHandle（配方 fixed-grasp），V5 普通张开手（未开 hubGraspHands/grip） |
| 严重 | rotator-cuff-C | 绳索90/90转肩 | 右手持 cable/dHandle（配方 fixed-grasp），V5 普通张开手（未开 hubGraspHands/grip） |
| 严重 | s-figure4 | 仰卧4字臀部拉伸 | 文字要抓/握身体：抱住下腿大腿 — V5 两手都是普通张开手 |
| 严重 | s-seated-fold | 坐姿体前屈 | 左手悬空腕背伸 102°（>90° 4/16 帧） |
| 严重 | s-seated-fold | 坐姿体前屈 | 右手悬空腕背伸 103°（>90° 4/16 帧） |
| 严重 | scapular-B | 单杠肩胛引体 | 左手持 pullupBar（配方 bar-grasp），V5 普通张开手（未开 hubGraspHands/grip） |
| 严重 | scapular-B | 单杠肩胛引体 | 右手持 pullupBar（配方 bar-grasp），V5 普通张开手（未开 hubGraspHands/grip） |
| 严重 | serratus-C | 吊环俯卧撑加推背 | 左手持 rings（配方 bar-grasp），V5 普通张开手（未开 hubGraspHands/grip） |
| 严重 | serratus-C | 吊环俯卧撑加推背 | 右手持 rings（配方 bar-grasp），V5 普通张开手（未开 hubGraspHands/grip） |
| 严重 | t-pseudo-planche-pushup | 伪俄挺俯卧撑 | 「手放在腰」左手离目标 >80 mm（全程没碰到） |
| 严重 | t-pseudo-planche-pushup-v2 | 伪俄挺俯卧撑（指尖朝外） | 「手放在腰」左手离目标 >80 mm（全程没碰到） |
| 严重 | t-seated-forearm-rotation | 坐姿哑铃翻手腕 | 左手离 dumbbell 363 mm（中位），器械悬空/没握住 |
| 严重 | t-seated-forearm-rotation | 坐姿哑铃翻手腕 | 右手离 dumbbell 361 mm（中位），器械悬空/没握住 |
| 严重 | t-standing-wrist-flexor-stretch | 站姿屈腕拉伸 | 文字要抓/握身体：握住手指 — V5 两手都是普通张开手 |
| 严重 | triceps-B | 平行杆直臂支撑 | 左手持 parallettes（配方 bar-grasp），V5 普通张开手（未开 hubGraspHands/grip） |
| 严重 | triceps-B | 平行杆直臂支撑 | 右手持 parallettes（配方 bar-grasp），V5 普通张开手（未开 hubGraspHands/grip） |
| 严重 | triceps-C | 双杠臂屈伸 | 左手持 dipBars（配方 bar-grasp），V5 普通张开手（未开 hubGraspHands/grip） |
| 严重 | triceps-C | 双杠臂屈伸 | 右手持 dipBars（配方 bar-grasp），V5 普通张开手（未开 hubGraspHands/grip） |
| 明显 | forearms-A | 跪姿多方向腕部摇摆 | 左手撑地手在 4/16 帧离地 78 mm（其余帧着地，支撑手应一直贴地） |
| 明显 | forearms-B | 坐姿哑铃上下卷腕 | 右手插进 thighR 14 mm（16/16 帧） |
| 明显 | forearms-B | 坐姿哑铃上下卷腕 | 右手插进 shinR 11 mm（2/16 帧） |
| 明显 | forearms-B | 坐姿哑铃上下卷腕 | 右手插进 dumbbell 20 mm（张开手模穿过把手/杆，随抓握手一起修） |
| 明显 | glute-max-C | 反向背伸机 | 文字要抓/握/拉器械：抓紧把手 — spec 无对应手持道具，V5 张开手 |
| 明显 | h-band-biceps-curl | 站姿踩带弹力带弯举 | 左手拉 band（配方 fixed-grasp），V5 普通张开手 |
| 明显 | h-band-biceps-curl | 站姿踩带弹力带弯举 | 右手拉 band（配方 fixed-grasp），V5 普通张开手 |
| 明显 | h-band-chest-fly | 站姿单臂弹力带夹胸 | 右手插进 dHandle 20 mm（张开手模穿过把手/杆，随抓握手一起修） |
| 明显 | h-band-face-pull | 站姿弹力带面拉 | 左手拉 band（配方 fixed-grasp），V5 普通张开手 |
| 明显 | h-band-face-pull | 站姿弹力带面拉 | 右手拉 band（配方 fixed-grasp），V5 普通张开手 |
| 明显 | h-band-leg-out | 仰卧弹力带单腿向外落 | 右手拉 band（配方 fixed-grasp），V5 普通张开手 |
| 明显 | h-band-pallof | 弹力带抗旋转推 | 右手插进 dHandle 20 mm（张开手模穿过把手/杆，随抓握手一起修） |
| 明显 | h-band-pull-apart | 弹力带水平拉开 | 左手拉 band（配方 fixed-grasp），V5 普通张开手 |
| 明显 | h-band-pull-apart | 弹力带水平拉开 | 右手拉 band（配方 fixed-grasp），V5 普通张开手 |
| 明显 | h-band-row | 弹力带坐姿划船 | 左手拉 band（配方 fixed-grasp），V5 普通张开手 |
| 明显 | h-band-row | 弹力带坐姿划船 | 右手拉 band（配方 fixed-grasp），V5 普通张开手 |
| 明显 | h-band-shoulder-ir | 弹力带站姿手臂内转 | 右手插进 dHandle 20 mm（张开手模穿过把手/杆，随抓握手一起修） |
| 明显 | h-band-stepout | 弹力带抗旋转侧步 | 右手插进 dHandle 20 mm（张开手模穿过把手/杆，随抓握手一起修） |
| 明显 | h-band-triceps-pressdown | 站姿单臂弹力带下压 | 右手插进 dHandle 20 mm（张开手模穿过把手/杆，随抓握手一起修） |
| 明显 | h-bent-knee-calf-raise | 屈膝踮脚 | 「手叉腰」左手离目标 31 mm（中位，最近 31） |
| 明显 | h-biceps-self | 双手对抗弯举 | 左手插进 forearmR 14 mm（8/16 帧） |
| 明显 | h-bilateral-farmer-hold-native | 双哑铃农夫站姿保持 | 左手插进 dumbbell 20 mm（张开手模穿过把手/杆，随抓握手一起修） |
| 明显 | h-bilateral-farmer-hold-native | 双哑铃农夫站姿保持 | 右手插进 dumbbell 20 mm（张开手模穿过把手/杆，随抓握手一起修） |
| 明显 | h-bilateral-upper-back-hug | 双臂环抱上背拉伸 | 文字要两手互扣/环抱：抱住自己；环抱 — V5 张开手，查两手接触/穿模 |
| 明显 | h-bilateral-upper-back-hug | 双臂环抱上背拉伸 | 「抱住自己」左手离目标 49 mm（中位，最近 49）（要求双手） |
| 明显 | h-chair-step-up | 椅子上步 | 「手叉腰」右手离目标 30 mm（中位，最近 30） |
| 明显 | h-db-curl | 哑铃交替弯举 | 左手插进 dumbbell 20 mm（张开手模穿过把手/杆，随抓握手一起修） |
| 明显 | h-db-curl | 哑铃交替弯举 | 右手插进 dumbbell 20 mm（张开手模穿过把手/杆，随抓握手一起修） |
| 明显 | h-db-row | 扶椅单臂哑铃划船 | 右手插进 dumbbell 20 mm（张开手模穿过把手/杆，随抓握手一起修） |
| 明显 | h-db-row | 扶椅单臂哑铃划船 | 左手悬空腕背伸 82°（>70° 16/16 帧） |
| 明显 | h-db-shrug | 双哑铃站姿耸肩 | 左手离 dumbbell 40 mm（中位），器械悬空/没握住 |
| 明显 | h-db-shrug | 双哑铃站姿耸肩 | 右手离 dumbbell 39 mm（中位），器械悬空/没握住 |
| 明显 | h-db-supported-calf-raise | 扶墙哑铃提踵 | 右手插进 dumbbell 20 mm（张开手模穿过把手/杆，随抓握手一起修） |
| 明显 | h-fixed-bar-vertical-pull | 单杠半程引体向上 | 左手插进 pullupBar 20 mm（张开手模穿过把手/杆，随抓握手一起修） |
| 明显 | h-fixed-bar-vertical-pull | 单杠半程引体向上 | 右手插进 pullupBar 20 mm（张开手模穿过把手/杆，随抓握手一起修） |
| 明显 | h-goblet-squat | 壶铃高脚杯深蹲 | 左手插进 torso 15 mm（16/16 帧） |
| 明显 | h-goblet-squat | 壶铃高脚杯深蹲 | 右手插进 torso 15 mm（16/16 帧） |
| 明显 | h-half-kneeling-quad-stretch | 半跪手拉脚大腿前侧拉伸 | 「扶胯」右手离目标 31 mm（中位，最近 29） |
| 明显 | h-hip-gate | 扶椅站姿开髋门 | 「扶椅」左手离目标 32 mm（中位，最近 32） |
| 明显 | h-kb-swing | 单臂壶铃摆荡 | 右手插进 kettlebell 20 mm（张开手模穿过把手/杆，随抓握手一起修） |
| 明显 | h-kneeling-thread-needle | 跪姿穿针 | 左手插进 forearmR 15 mm（7/16 帧） |
| 明显 | h-open-book | 侧卧开书式 | 右手撑地手在 2/16 帧离地 70 mm（其余帧着地，支撑手应一直贴地） |
| 明显 | h-overhead-triceps-stretch | 站姿过头手臂后侧拉伸 | 「扶肘」左手离目标 38 mm（中位，最近 37） |
| 明显 | h-pike-scapular-elevation | 派克位直臂耸肩 | 左手撑地手在 6/16 帧离地 32 mm（其余帧着地，支撑手应一直贴地） |
| 明显 | h-pike-scapular-elevation | 派克位直臂耸肩 | 右手撑地手在 6/16 帧离地 32 mm（其余帧着地，支撑手应一直贴地） |
| 明显 | h-straight-arm-hang-native | 单杠直臂悬垂 | 左手插进 pullupBar 20 mm（张开手模穿过把手/杆，随抓握手一起修） |
| 明显 | h-straight-arm-hang-native | 单杠直臂悬垂 | 右手插进 pullupBar 20 mm（张开手模穿过把手/杆，随抓握手一起修） |
| 明显 | h-suitcase-hold | 单手提哑铃站立 | 右手插进 dumbbell 20 mm（张开手模穿过把手/杆，随抓握手一起修） |
| 明显 | h-suitcase-march | 单手提哑铃踏步 | 右手插进 dumbbell 20 mm（张开手模穿过把手/杆，随抓握手一起修） |
| 明显 | h-sumo-pry | 相扑深蹲肘推膝停留 | 左手插进 torso 14 mm（16/16 帧） |
| 明显 | h-sumo-pry | 相扑深蹲肘推膝停留 | 右手插进 torso 15 mm（16/16 帧） |
| 明显 | h-towel-behind | 背后握毛巾抬臂 | 左手拉 band（配方 fixed-grasp），V5 普通张开手 |
| 明显 | h-towel-behind | 背后握毛巾抬臂 | 右手拉 band（配方 fixed-grasp），V5 普通张开手 |
| 明显 | h-towel-pass | 毛巾过头转肩 | 左手拉 band（配方 fixed-grasp），V5 普通张开手 |
| 明显 | h-towel-pass | 毛巾过头转肩 | 右手拉 band（配方 fixed-grasp），V5 普通张开手 |
| 明显 | h-towel-pulldown | 站姿毛巾下拉 | 左手拉 band（配方 fixed-grasp），V5 普通张开手 |
| 明显 | h-towel-pulldown | 站姿毛巾下拉 | 右手拉 band（配方 fixed-grasp），V5 普通张开手 |
| 明显 | lats-B | 弹力带直臂下拉 | 左手插进 dHandle 20 mm（张开手模穿过把手/杆，随抓握手一起修） |
| 明显 | lats-B | 弹力带直臂下拉 | 右手插进 dHandle 20 mm（张开手模穿过把手/杆，随抓握手一起修） |
| 明显 | lats-C | 双杠直臂肩下压 | 左手插进 dipBars 20 mm（张开手模穿过把手/杆，随抓握手一起修） |
| 明显 | lats-C | 双杠直臂肩下压 | 右手插进 dipBars 20 mm（张开手模穿过把手/杆，随抓握手一起修） |
| 明显 | n-pelvis-circle | 站姿转胯画圈 | 「手叉腰」右手离目标 30 mm（中位，最近 27） |
| 明显 | n-seated-squeeze | 坐姿夹砖（膝内夹） | 「手放在大腿」左手离目标 30 mm（中位，最近 29） |
| 明显 | n-slider-lateral | 滑垫侧向滑 | 左手悬空腕背伸 80°（>70° 16/16 帧） |
| 明显 | n-slider-lateral | 滑垫侧向滑 | 右手悬空腕背伸 80°（>70° 16/16 帧） |
| 明显 | n-squat-shift | 低位蹲姿左右移重心 | 左手悬空腕背伸 80°（>70° 16/16 帧） |
| 明显 | n-squat-shift | 低位蹲姿左右移重心 | 右手悬空腕背伸 80°（>70° 16/16 帧） |
| 明显 | n-wide-fold | 站姿宽距体前屈（扶椅） | 「扶椅」右手离目标 49 mm（中位，最近 49） |
| 明显 | n-wide-fold | 站姿宽距体前屈（扶椅） | 左手悬空腕背伸 75°（>70° 16/16 帧） |
| 明显 | n-wide-fold | 站姿宽距体前屈（扶椅） | 右手悬空腕背伸 76°（>70° 16/16 帧） |
| 明显 | o-seated-fig4 | 坐姿四字前压 | 右手悬空腕背伸 86°（>70° 14/16 帧） |
| 明显 | o-seated-ham | 坐姿大腿后侧拉伸 | 「手放在大腿」左手离目标 32 mm（中位，最近 24） |
| 明显 | o-seated-twist | 坐姿扶椅扭转 | 「扶椅」右手离目标 32 mm（中位，最近 5） |
| 明显 | o-stand-quad | 扶椅站姿大腿前侧拉伸 | 右手插进 footR 13 mm（16/16 帧） |
| 明显 | o-stand-quad | 扶椅站姿大腿前侧拉伸 | 右手插进 shinR 15 mm（7/16 帧） |
| 明显 | o-stand-sidebend | 站姿举手侧屈 | 「手放在大腿」左手离目标 32 mm（中位，最近 23） |
| 明显 | o-wall-hip-hinge-stretch | 扶墙俯身拉背 | 左手悬空腕背伸 87°（>70° 16/16 帧） |
| 明显 | o-wall-hip-hinge-stretch | 扶墙俯身拉背 | 右手悬空腕背伸 88°（>70° 16/16 帧） |
| 明显 | obliques-B | 弹力带抗旋转推 | 右手插进 dHandle 20 mm（张开手模穿过把手/杆，随抓握手一起修） |
| 明显 | obliques-C | 绳索高位伐木 | 右手插进 dHandle 20 mm（张开手模穿过把手/杆，随抓握手一起修） |
| 明显 | quadriceps-C | 器械坐姿伸腿（顶端停住） | 「扶住把手」右手离目标 41 mm（中位，最近 41） |
| 明显 | rotator-cuff-B | 弹力带夹肘向外转 | 右手插进 dHandle 20 mm（张开手模穿过把手/杆，随抓握手一起修） |
| 明显 | rotator-cuff-C | 绳索90/90转肩 | 右手插进 dHandle 20 mm（张开手模穿过把手/杆，随抓握手一起修） |
| 明显 | s-figure4 | 仰卧4字臀部拉伸 | 「抱住下腿大腿」右手离目标 39 mm（中位，最近 1） |
| 明显 | s-figure4 | 仰卧4字臀部拉伸 | 右手插进 thighL 15 mm（2/16 帧） |
| 明显 | scapular-B | 单杠肩胛引体 | 左手插进 pullupBar 20 mm（张开手模穿过把手/杆，随抓握手一起修） |
| 明显 | scapular-B | 单杠肩胛引体 | 右手插进 pullupBar 20 mm（张开手模穿过把手/杆，随抓握手一起修） |
| 明显 | serratus-C | 吊环俯卧撑加推背 | 左手插进 rings 20 mm（张开手模穿过把手/杆，随抓握手一起修） |
| 明显 | serratus-C | 吊环俯卧撑加推背 | 右手插进 rings 20 mm（张开手模穿过把手/杆，随抓握手一起修） |
| 明显 | t-hanging-leg-raise | 悬垂举腿 | 左手插进 pullupBar 20 mm |
| 明显 | t-hanging-leg-raise | 悬垂举腿 | 右手插进 pullupBar 20 mm |
| 明显 | t-kneeling-fist-plank | 跪姿拳面支撑 | 文字要握拳：拳头；拳面；握紧拳 — V5 手模无手指骨，只能是张开手（需看图） |
| 明显 | t-lsit-open-close | L撑开合 | 左手悬空腕背伸 90°（>70° 16/16 帧） |
| 明显 | t-lsit-open-close | L撑开合 | 右手悬空腕背伸 88°（>70° 16/16 帧） |
| 明显 | t-lsit-tuck | L撑收腿伸腿 | 左手悬空腕背伸 85°（>70° 8/16 帧） |
| 明显 | t-lsit-tuck | L撑收腿伸腿 | 右手悬空腕背伸 86°（>70° 8/16 帧） |
| 明显 | t-lsit-vsit-circles | L 撑到 V 撑画圈 | 左手悬空腕背伸 79°（>70° 18/20 帧） |
| 明显 | t-lsit-vsit-circles | L 撑到 V 撑画圈 | 右手悬空腕背伸 79°（>70° 20/20 帧） |
| 明显 | t-lsit-wide | 宽腿L撑 | 右手悬空腕背伸 88°（>70° 16/16 帧） |
| 明显 | t-neck-wrist-finger-wakeup | 站姿颈腕指唤醒 | 文字要握拳：握拳 — V5 手模无手指骨，只能是张开手（需看图） |
| 明显 | t-neck-wrist-finger-wakeup | 站姿颈腕指唤醒 | 文字要抓/握/拉器械：握拳再把手 — spec 无对应手持道具，V5 张开手 |
| 明显 | t-pbar-support-swing | 双杠支撑摆动 | 左手插进 dipBars 20 mm |
| 明显 | t-pbar-support-swing | 双杠支撑摆动 | 右手插进 dipBars 20 mm |
| 明显 | t-planche-lean | 俄挺前倾 | 文字要握拳：拳头 — V5 手模无手指骨，只能是张开手（需看图） |
| 明显 | t-standing-clasp-chest-opener | 背后十指交扣扩胸 | 文字要两手互扣/环抱：交扣 — V5 张开手，查两手接触/穿模 |
| 明显 | t-standing-clasp-chest-opener | 背后十指交扣扩胸 | 左手插进 handR 14 mm（16/16 帧） |
| 明显 | t-standing-clasp-chest-opener | 背后十指交扣扩胸 | 右手插进 handL 14 mm（16/16 帧） |
| 明显 | t-straight-arm-side-plank-switch | 直臂侧桥转换 | 左手悬空腕背伸 84°（>70° 2/24 帧） |
| 明显 | t-straight-arm-side-plank-switch | 直臂侧桥转换 | 右手悬空腕背伸 84°（>70° 2/24 帧） |
| 明显 | t-tuck-lsit-hold | 团身 L 撑 | 左手悬空腕背伸 84°（>70° 12/16 帧） |
| 明显 | t-tuck-lsit-hold | 团身 L 撑 | 右手悬空腕背伸 84°（>70° 12/16 帧） |
| 明显 | t-vsit | V撑 | 右手悬空腕背伸 80°（>70° 16/16 帧） |
| 明显 | triceps-B | 平行杆直臂支撑 | 左手插进 parallettes 20 mm（张开手模穿过把手/杆，随抓握手一起修） |
| 明显 | triceps-B | 平行杆直臂支撑 | 右手插进 parallettes 20 mm（张开手模穿过把手/杆，随抓握手一起修） |
| 明显 | triceps-C | 双杠臂屈伸 | 左手插进 dipBars 20 mm（张开手模穿过把手/杆，随抓握手一起修） |
| 明显 | triceps-C | 双杠臂屈伸 | 右手插进 dipBars 20 mm（张开手模穿过把手/杆，随抓握手一起修） |

## C 落地脚朝向

涉及动作 2 个（含严重 2 个）

| 级别 | 动作 | 名称 | 问题与数字 |
|---|---|---|---|
| 严重 | h-inner-thigh | 侧卧大腿内侧抬腿 | 右脚落地时脚尖偏出膝-小腿平面 50°（中位，最大 50°，16 帧；脚尖朝外/膝内扣） |
| 严重 | t-frog-stand | 蛙立 | 左脚脚掌外翻 27°（中位，7 帧前脚掌着地） |
| 严重 | t-frog-stand | 蛙立 | 右脚脚掌外翻 27°（中位，7 帧前脚掌着地） |

## B 裆部鼓包（出货配置，QUA 回归另算）

涉及动作 71 个（含严重 63 个）

| 级别 | 动作 | 名称 | 问题与数字 |
|---|---|---|---|
| 严重 | abs-B | 平行杆团身 L 撑 | 裆部鼓包 62 mm（出货未开补丁；关 62 / 开 r2 21） |
| 严重 | abs-C | 双杠直臂支撑举腿 | 裆部鼓包 42 mm（出货未开补丁；关 42 / 开 r2 17） |
| 严重 | erectors-C | 45° 罗马椅背伸 | 裆部鼓包 56 mm（出货未开补丁；关 56 / 开 r2 20） |
| 严重 | forearms-A | 跪姿多方向腕部摇摆 | 裆部鼓包 38 mm（出货未开补丁；关 38 / 开 r2 15） |
| 严重 | forearms-B | 坐姿哑铃上下卷腕 | 裆部鼓包 37 mm（出货未开补丁；关 37 / 开 r2 22） |
| 严重 | glute-max-C | 反向背伸机 | 裆部鼓包 49 mm（出货未开补丁；关 49 / 开 r2 18） |
| 严重 | h-band-hip-ir | 坐姿弹力带脚向外摆 | 裆部鼓包 42 mm（出货未开补丁；关 42 / 开 r2 16） |
| 严重 | h-band-row | 弹力带坐姿划船 | 裆部鼓包 48 mm（出货未开补丁；关 48 / 开 r2 18） |
| 严重 | h-bear-plank | 熊式支撑 | 裆部鼓包 35 mm（出货未开补丁；关 35 / 开 r2 15） |
| 严重 | h-catcow-quad | 跪撑猫牛式 | 裆部鼓包 42 mm（出货未开补丁；关 42 / 开 r2 15） |
| 严重 | h-chair-elbow-triceps-stretch | 扶椅屈肘手臂后侧拉伸 | 裆部鼓包 38 mm（出货未开补丁；关 38 / 开 r2 15） |
| 严重 | h-chair-lat | 扶椅侧背拉伸 | 裆部鼓包 54 mm（出货未开补丁；关 54 / 开 r2 19） |
| 严重 | h-chair-single-leg-hip-thrust | 肩靠椅单腿臀推 | 裆部鼓包 35 mm（出货未开补丁；关 35 / 开 r2 14） |
| 严重 | h-chair-sit-to-stand | 椅子坐下站起 | 裆部鼓包 54 mm（出货未开补丁；关 54 / 开 r2 20） |
| 严重 | h-chair-tspine | 跪姿扶椅开上背 | 裆部鼓包 56 mm（出货未开补丁；关 56 / 开 r2 20） |
| 严重 | h-close-stance-forward-fold-native | 并脚站立体前屈 | 裆部鼓包 50 mm（出货未开补丁；关 50 / 开 r2 18） |
| 严重 | h-db-kickback | 俯身哑铃后伸臂 | 裆部鼓包 37 mm（出货未开补丁；关 37 / 开 r2 15） |
| 严重 | h-db-rdl | 哑铃罗马尼亚硬拉 | 裆部鼓包 42 mm（出货未开补丁；关 42 / 开 r2 17） |
| 严重 | h-db-reverse-fly | 哑铃俯身飞鸟 | 裆部鼓包 37 mm（出货未开补丁；关 37 / 开 r2 15） |
| 严重 | h-dd-shoulder | 下犬式压肩 | 裆部鼓包 61 mm（出货未开补丁；关 61 / 开 r2 21） |
| 严重 | h-fixed-bar-vertical-pull | 单杠半程引体向上 | 裆部鼓包 34 mm（出货未开补丁；关 34 / 开 r2 14） |
| 严重 | h-good-morning | 徒手早安式 | 裆部鼓包 50 mm（出货未开补丁；关 50 / 开 r2 19） |
| 严重 | h-knee-hug | 仰卧抱膝 | 裆部鼓包 50 mm（出货未开补丁；关 50 / 开 r2 20） |
| 严重 | h-kneeling-thread-needle | 跪姿穿针 | 裆部鼓包 33 mm（出货未开补丁；关 33 / 开 r2 16） |
| 严重 | h-open-book | 侧卧开书式 | 裆部鼓包 47 mm（出货未开补丁；关 47 / 开 r2 17） |
| 严重 | h-pike-pushup | 派克俯卧撑 | 裆部鼓包 45 mm（出货未开补丁；关 45 / 开 r2 17） |
| 严重 | h-pike-scapular-elevation | 派克位直臂耸肩 | 裆部鼓包 47 mm（出货未开补丁；关 47 / 开 r2 17） |
| 严重 | h-quadruped-open | 跪撑单臂开胸 | 裆部鼓包 33 mm（出货未开补丁；关 33 / 开 r2 15） |
| 严重 | h-quadruped-rockback | 跪撑平背后坐 | 裆部鼓包 62 mm（出货未开补丁；关 62 / 开 r2 21） |
| 严重 | h-reverse-crunch | 反向卷腹 | 裆部鼓包 41 mm（出货未开补丁；关 41 / 开 r2 18） |
| 严重 | h-straight-arm-hang-native | 单杠直臂悬垂 | 裆部鼓包 34 mm（出货未开补丁；关 34 / 开 r2 14） |
| 严重 | h-supine-bilateral-leg-raise | 仰卧双直腿举腿 | 裆部鼓包 39 mm（出货未开补丁；关 39 / 开 r2 18） |
| 严重 | h-supine-twist | 仰卧屈膝扭转 | 裆部鼓包 41 mm（出货未开补丁；关 41 / 开 r2 16） |
| 严重 | h-tabletop | 桌面式后撑抬髋 | 裆部鼓包 52 mm（出货未开补丁；关 52 / 开 r2 18） |
| 严重 | hip-flexors-A | 坐姿直腿抬腿 | 裆部鼓包 58 mm（出货未开补丁；关 58 / 开 r2 20） |
| 严重 | n-seated-knee-lift | 坐姿抬膝悬停 | 裆部鼓包 44 mm（出货未开补丁；关 44 / 开 r2 17） |
| 严重 | n-seated-squeeze | 坐姿夹砖（膝内夹） | 裆部鼓包 38 mm（出货未开补丁；关 38 / 开 r2 16） |
| 严重 | o-chair-knee-extension | 坐椅徒手伸膝 | 裆部鼓包 36 mm（出货未开补丁；关 36 / 开 r2 16） |
| 严重 | o-seated-calf-raise | 坐椅提踵 | 裆部鼓包 53 mm（出货未开补丁；关 53 / 开 r2 19） |
| 严重 | o-seated-catcow | 坐姿猫牛式 | 裆部鼓包 53 mm（出货未开补丁；关 53 / 开 r2 18） |
| 严重 | o-seated-ham | 坐姿大腿后侧拉伸 | 裆部鼓包 57 mm（出货未开补丁；关 57 / 开 r2 20） |
| 严重 | o-seated-hip-er | 坐椅小腿向内摆 | 裆部鼓包 43 mm（出货未开补丁；关 43 / 开 r2 16） |
| 严重 | o-seated-sidebend | 坐椅单臂侧伸 | 裆部鼓包 46 mm（出货未开补丁；关 46 / 开 r2 18） |
| 严重 | o-wall-hip-hinge-stretch | 扶墙俯身拉背 | 裆部鼓包 39 mm（出货未开补丁；关 39 / 开 r2 16） |
| 严重 | quadriceps-C | 器械坐姿伸腿（顶端停住） | 裆部鼓包 53 mm（出货未开补丁；关 53 / 开 r2 19） |
| 严重 | s-seated-fold | 坐姿体前屈 | 裆部鼓包 66 mm（出货未开补丁；关 66 / 开 r2 22） |
| 严重 | t-elevated-pike-hold | 脚垫高派克支撑 | 裆部鼓包 44 mm（出货未开补丁；关 44 / 开 r2 17） |
| 严重 | t-floor-tuck-hold | 地面团身支撑 | 裆部鼓包 72 mm（出货未开补丁；关 72 / 开 r2 26） |
| 严重 | t-frog-stand | 蛙立 | 裆部鼓包 42 mm（出货未开补丁；关 42 / 开 r2 22） |
| 严重 | t-hanging-leg-raise | 悬垂举腿 | 裆部鼓包 43 mm（出货未开补丁；关 43 / 开 r2 16） |
| 严重 | t-kneeling-wrist-flexor-stretch | 跪姿前臂拉伸 | 裆部鼓包 46 mm（出货未开补丁；关 46 / 开 r2 17） |
| 严重 | t-pike-hold | 地面派克支撑 | 裆部鼓包 57 mm（出货未开补丁；关 57 / 开 r2 20） |
| 严重 | t-seated-forearm-rotation | 坐姿哑铃翻手腕 | 裆部鼓包 55 mm（出货未开补丁；关 55 / 开 r2 21） |
| 严重 | t-seated-shoulder-ext-slide | 后撑肩部滑行 | 裆部鼓包 51 mm（出货未开补丁；关 51 / 开 r2 21） |
| 严重 | t-self-resisted-wrist-extension | 自阻力手腕上抬 | 裆部鼓包 55 mm（出货未开补丁；关 55 / 开 r2 21） |
| 严重 | t-self-resisted-wrist-flexion | 自阻力手腕上卷 | 裆部鼓包 55 mm（出货未开补丁；关 55 / 开 r2 21） |
| 严重 | t-straddle-active-lift | 分腿坐姿抬腿 | 裆部鼓包 47 mm（出货未开补丁；关 47 / 开 r2 17） |
| 严重 | t-supine-straddle-open-close | 仰卧直腿大分腿慢开合 | 裆部鼓包 42 mm（出货未开补丁；关 42 / 开 r2 16） |
| 严重 | t-tuck-lsit-hold | 团身 L 撑 | 裆部鼓包 70 mm（出货未开补丁；关 70 / 开 r2 26） |
| 严重 | t-tuck-planche | 团身俄挺 | 裆部鼓包 60 mm（出货未开补丁；关 60 / 开 r2 21） |
| 严重 | t-vsit | V撑 | 裆部鼓包 58 mm（出货未开补丁；关 58 / 开 r2 20） |
| 严重 | t-wide-side-squat-shift | 宽距侧蹲左右移重心 | 裆部鼓包 42 mm（出货未开补丁；关 42 / 开 r2 14） |
| 严重 | triceps-B | 平行杆直臂支撑 | 裆部鼓包 68 mm（出货未开补丁；关 68 / 开 r2 22） |
| 明显 | h-hip-gate | 扶椅站姿开髋门 | 裆部鼓包 31 mm（出货未开补丁；关 31 / 开 r2 10） |
| 明显 | hip-flexors-C | 绳索站姿直腿前抬 | 裆部鼓包 31 mm（出货未开补丁；关 31 / 开 r2 10） |
| 明显 | n-windshield | 仰卧雨刷式 | 裆部鼓包 30 mm（出货未开补丁；关 30 / 开 r2 12） |
| 明显 | o-supported-hip-airplane | 扶椅单腿髋飞机 | 裆部鼓包 30 mm（出货未开补丁；关 30 / 开 r2 10） |
| 明显 | o-supported-single-leg-rdl | 扶椅单腿前倾 | 裆部鼓包 28 mm（出货未开补丁；关 28 / 开 r2 10） |
| 明显 | s-lizard | 蜥蜴式低弓步 | 裆部鼓包 30 mm（出货未开补丁；关 30 / 开 r2 14） |
| 明显 | t-lsit-open-close | L撑开合 | 裆部鼓包 29 mm（出货未开补丁；关 29 / 开 r2 15） |
| 明显 | w-chair-hip-thrust | 椅子臀推 | 裆部鼓包 30 mm（出货未开补丁；关 30 / 开 r2 12） |

## 误报 / 不计

| 动作 | 名称 | 原始条目 | 原因 |
|---|---|---|---|
| forearms-C | 壶铃倒握行走 | 左手持 dumbbell（配方 dumbbell-grasp），V5 普通张开手（未开 hubGraspHands/grip） | 渲染时该手离任何手持器械 ≥999 mm（spec 道具运行时被替换/另一只手拿），不算 |
| t-seated-forearm-rotation | 坐姿哑铃翻手腕 | 左手持 dumbbell（配方 dumbbell-grasp），V5 普通张开手（未开 hubGraspHands/grip） | 渲染时该手离任何手持器械 ≥363 mm（spec 道具运行时被替换/另一只手拿），不算 |

