# 旧动作审计 r2 全库结果（r2-v23，118/285 个动作）

未完成：abs-A、adductors-A、chest-A、deltoids-A、erectors-A、forearms-A、glute-max-A、glute-max-B、h-9090-liftoff、h-adductor-rock、h-banana、h-band-hip-extension、h-bear-plank、h-bent-knee-calf-raise、h-biceps-self、h-bridge-march、h-bulgarian、h-butterfly-active、h-calf-raise、h-catcow-quad、h-chair-single-leg-hip-thrust、h-chair-sit-to-stand、h-chair-step-up、h-close-stance-forward-fold-native、h-couch-stretch、h-db-shrug、h-dd-shoulder、h-floor-nordic-hand-reset、h-forearm-plank、h-forward-lunge、h-good-morning、h-incline-pushup、h-inner-thigh、h-knee-wall-dorsiflexion-native、h-kneeling-instep-stretch、h-kneeling-thread-needle、h-lateral-step-lunge、h-mountain-climber、h-open-book、h-quadruped-rockback、h-reverse-crunch、h-reverse-lunge、h-russian-twist、h-seated-reachback、h-short-side-plank、h-side-er、h-side-leg-raise、h-slider-body-saw、h-squat、h-standing-arm-extension-stretch、h-standing-wrist-deviation、h-standing-wrist-extensor-stretch、h-step-jack、h-sumo-pry、h-superman、h-supine-bilateral-leg-raise、h-tabletop、h-tib-raise、h-unsupported-star-reach-native、h-wall-angel、h-wall-calf、h-wall-palm-lift、h-wall-straddle、hamstrings-A、hamstrings-B、hamstrings-C、hip-abductors-A、hip-abductors-B、hip-flexors-C、n-chair-wiper、n-half-split、n-pelvis-circle、n-prone-hip-ext、n-seated-knee-lift、n-seated-squeeze、n-slider-lateral、n-squat-shift、n-straddle-fold、n-windshield、o-seated-calf-raise、o-seated-catcow、o-seated-fig4、o-seated-ham、o-seated-hip-er、o-seated-sidebend、o-stand-sidebend、o-wall-hip-hinge-stretch、obliques-A、obliques-B、obliques-C、quadriceps-A、quadriceps-B、quadriceps-C、rotator-cuff-A、rotator-cuff-B、rotator-cuff-C、s-9090、s-butterfly、s-figure4、s-frog、s-kneel-hipflex、s-lizard、s-pigeon、s-seated-fold、scapular-A、scapular-B、serratus-A、serratus-B、serratus-C、t-flare-side-hold、t-lsit-open-close、t-lsit-tuck、t-lsit-vsit-circles、t-lsit-wide、t-seated-straddle-ext、t-seated-straddle-lift-1leg、t-seated-straddle-lifts、t-straddle-hold、t-tuck-planche、t-vsit、triceps-A、triceps-B、triceps-C、w-bird-dog、w-chair-hip-thrust、w-clamshell、w-dead-bug、w-feet-on-chair-bridge、w-fire-hydrant、w-prone-swimmer、w-wall-sit、t-pushup-plus、t-kneeling-scap-pushup、t-frog-stand、t-planche-lean、t-straddle-planche、t-pbar-support-swing、t-hanging-leg-raise、t-straddle-active-lift、t-seated-shoulder-ext-slide、t-self-resisted-wrist-flexion、t-self-resisted-wrist-extension、t-seated-forearm-rotation、t-chair-support-hold、t-pseudo-planche-pushup、t-tuck-lsit-hold、t-wall-handstand-hold、t-wall-handstand-shift、t-elevated-pike-hold、t-pike-hold、t-kneeling-wrist-flexor-stretch、t-step-jack-arm-circles、t-neck-wrist-finger-wakeup、t-wide-side-squat-shift、t-standing-neck-side-stretch、t-standing-wrist-flexor-stretch、t-side-lying-straight-leg-abduction、t-kneeling-fist-plank、t-kneeling-wrist-pushup、t-planche-lean-hold、t-forearm-side-plank、t-straight-arm-side-plank-switch、t-prone-t-w、t-pseudo-planche-pushup-v2、t-floor-tuck-hold、t-supine-straddle-open-close、t-standing-clasp-chest-opener

阈值：A 手接触 >25 mm 明显、>60 mm 严重；手插进身体 >10 mm 明显、>20 mm 严重（≥2 帧）；文字要抓/握而 V5 是张开普通手 = 抓脚/器械严重、其余明显；悬空腕背伸 >70° 明显、>90° 严重（≥2 帧）。
B 裆部 4 cm 邻域鼓包（r1 同一量法）≥28 mm 列出，≥32 mm 严重。C 落地脚：脚尖偏出膝-小腿平面中位 ≥25° 明显、≥40° 严重；脚掌内/外翻中位 ≥12° 明显、≥20° 严重。
量法：全部用 V5 网格的世界坐标几何（手-身体最近顶点距离与沿身体法线的穿入深度；手-道具三角形距离；脚掌滚转 = 脚骨世界旋转 × 绑定脚掌内侧轴；膝-小腿平面取 hub 髋-膝-踝）。

## A 手-身体 / 手-物体接触与抓握

涉及动作 58 个（含严重 43 个）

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
| 明显 | h-bilateral-upper-back-hug | 双臂环抱上背拉伸 | 文字要两手互扣/环抱：抱住自己；环抱 — V5 张开手，查两手接触/穿模 |
| 明显 | h-bilateral-upper-back-hug | 双臂环抱上背拉伸 | 「抱住自己」左手离目标 49 mm（中位，最近 49）（要求双手） |
| 明显 | h-db-row | 扶椅单臂哑铃划船 | 右手插进 dumbbell 20 mm（张开手模穿过把手/杆，随抓握手一起修） |
| 明显 | h-db-row | 扶椅单臂哑铃划船 | 左手悬空腕背伸 82°（>70° 16/16 帧） |
| 明显 | h-db-supported-calf-raise | 扶墙哑铃提踵 | 右手插进 dumbbell 20 mm（张开手模穿过把手/杆，随抓握手一起修） |
| 明显 | h-fixed-bar-vertical-pull | 单杠半程引体向上 | 左手插进 pullupBar 20 mm（张开手模穿过把手/杆，随抓握手一起修） |
| 明显 | h-fixed-bar-vertical-pull | 单杠半程引体向上 | 右手插进 pullupBar 20 mm（张开手模穿过把手/杆，随抓握手一起修） |
| 明显 | h-goblet-squat | 壶铃高脚杯深蹲 | 左手插进 torso 15 mm（16/16 帧） |
| 明显 | h-goblet-squat | 壶铃高脚杯深蹲 | 右手插进 torso 15 mm（16/16 帧） |
| 明显 | h-half-kneeling-quad-stretch | 半跪手拉脚大腿前侧拉伸 | 「扶胯」右手离目标 31 mm（中位，最近 29） |
| 明显 | h-hip-gate | 扶椅站姿开髋门 | 「扶椅」左手离目标 32 mm（中位，最近 32） |
| 明显 | h-kb-swing | 单臂壶铃摆荡 | 右手插进 kettlebell 20 mm（张开手模穿过把手/杆，随抓握手一起修） |
| 明显 | h-overhead-triceps-stretch | 站姿过头手臂后侧拉伸 | 「扶肘」左手离目标 38 mm（中位，最近 37） |
| 明显 | h-pike-scapular-elevation | 派克位直臂耸肩 | 左手撑地手在 6/16 帧离地 32 mm（其余帧着地，支撑手应一直贴地） |
| 明显 | h-pike-scapular-elevation | 派克位直臂耸肩 | 右手撑地手在 6/16 帧离地 32 mm（其余帧着地，支撑手应一直贴地） |
| 明显 | h-straight-arm-hang-native | 单杠直臂悬垂 | 左手插进 pullupBar 20 mm（张开手模穿过把手/杆，随抓握手一起修） |
| 明显 | h-straight-arm-hang-native | 单杠直臂悬垂 | 右手插进 pullupBar 20 mm（张开手模穿过把手/杆，随抓握手一起修） |
| 明显 | h-suitcase-hold | 单手提哑铃站立 | 右手插进 dumbbell 20 mm（张开手模穿过把手/杆，随抓握手一起修） |
| 明显 | h-suitcase-march | 单手提哑铃踏步 | 右手插进 dumbbell 20 mm（张开手模穿过把手/杆，随抓握手一起修） |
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
| 明显 | n-wide-fold | 站姿宽距体前屈（扶椅） | 「扶椅」右手离目标 49 mm（中位，最近 49） |
| 明显 | n-wide-fold | 站姿宽距体前屈（扶椅） | 左手悬空腕背伸 75°（>70° 16/16 帧） |
| 明显 | n-wide-fold | 站姿宽距体前屈（扶椅） | 右手悬空腕背伸 76°（>70° 16/16 帧） |
| 明显 | o-seated-twist | 坐姿扶椅扭转 | 「扶椅」右手离目标 32 mm（中位，最近 5） |
| 明显 | o-stand-quad | 扶椅站姿大腿前侧拉伸 | 右手插进 footR 13 mm（16/16 帧） |
| 明显 | o-stand-quad | 扶椅站姿大腿前侧拉伸 | 右手插进 shinR 15 mm（7/16 帧） |

## C 落地脚朝向

涉及动作 0 个（含严重 0 个）

| 级别 | 动作 | 名称 | 问题与数字 |
|---|---|---|---|

## B 裆部鼓包（出货配置，QUA 回归另算）

涉及动作 25 个（含严重 22 个）

| 级别 | 动作 | 名称 | 问题与数字 |
|---|---|---|---|
| 严重 | abs-B | 平行杆团身 L 撑 | 裆部鼓包 62 mm（出货未开补丁；关 62 / 开 r2 21） |
| 严重 | abs-C | 双杠直臂支撑举腿 | 裆部鼓包 42 mm（出货未开补丁；关 42 / 开 r2 17） |
| 严重 | erectors-C | 45° 罗马椅背伸 | 裆部鼓包 56 mm（出货未开补丁；关 56 / 开 r2 20） |
| 严重 | forearms-B | 坐姿哑铃上下卷腕 | 裆部鼓包 37 mm（出货未开补丁；关 37 / 开 r2 22） |
| 严重 | glute-max-C | 反向背伸机 | 裆部鼓包 49 mm（出货未开补丁；关 49 / 开 r2 18） |
| 严重 | h-band-hip-ir | 坐姿弹力带脚向外摆 | 裆部鼓包 42 mm（出货未开补丁；关 42 / 开 r2 16） |
| 严重 | h-band-row | 弹力带坐姿划船 | 裆部鼓包 48 mm（出货未开补丁；关 48 / 开 r2 18） |
| 严重 | h-chair-elbow-triceps-stretch | 扶椅屈肘手臂后侧拉伸 | 裆部鼓包 38 mm（出货未开补丁；关 38 / 开 r2 15） |
| 严重 | h-chair-lat | 扶椅侧背拉伸 | 裆部鼓包 54 mm（出货未开补丁；关 54 / 开 r2 19） |
| 严重 | h-chair-tspine | 跪姿扶椅开上背 | 裆部鼓包 56 mm（出货未开补丁；关 56 / 开 r2 20） |
| 严重 | h-db-kickback | 俯身哑铃后伸臂 | 裆部鼓包 37 mm（出货未开补丁；关 37 / 开 r2 15） |
| 严重 | h-db-rdl | 哑铃罗马尼亚硬拉 | 裆部鼓包 42 mm（出货未开补丁；关 42 / 开 r2 17） |
| 严重 | h-db-reverse-fly | 哑铃俯身飞鸟 | 裆部鼓包 37 mm（出货未开补丁；关 37 / 开 r2 15） |
| 严重 | h-fixed-bar-vertical-pull | 单杠半程引体向上 | 裆部鼓包 34 mm（出货未开补丁；关 34 / 开 r2 14） |
| 严重 | h-knee-hug | 仰卧抱膝 | 裆部鼓包 50 mm（出货未开补丁；关 50 / 开 r2 20） |
| 严重 | h-pike-pushup | 派克俯卧撑 | 裆部鼓包 45 mm（出货未开补丁；关 45 / 开 r2 17） |
| 严重 | h-pike-scapular-elevation | 派克位直臂耸肩 | 裆部鼓包 47 mm（出货未开补丁；关 47 / 开 r2 17） |
| 严重 | h-quadruped-open | 跪撑单臂开胸 | 裆部鼓包 33 mm（出货未开补丁；关 33 / 开 r2 15） |
| 严重 | h-straight-arm-hang-native | 单杠直臂悬垂 | 裆部鼓包 34 mm（出货未开补丁；关 34 / 开 r2 14） |
| 严重 | h-supine-twist | 仰卧屈膝扭转 | 裆部鼓包 41 mm（出货未开补丁；关 41 / 开 r2 16） |
| 严重 | hip-flexors-A | 坐姿直腿抬腿 | 裆部鼓包 58 mm（出货未开补丁；关 58 / 开 r2 20） |
| 严重 | o-chair-knee-extension | 坐椅徒手伸膝 | 裆部鼓包 36 mm（出货未开补丁；关 36 / 开 r2 16） |
| 明显 | h-hip-gate | 扶椅站姿开髋门 | 裆部鼓包 31 mm（出货未开补丁；关 31 / 开 r2 10） |
| 明显 | o-supported-hip-airplane | 扶椅单腿髋飞机 | 裆部鼓包 30 mm（出货未开补丁；关 30 / 开 r2 10） |
| 明显 | o-supported-single-leg-rdl | 扶椅单腿前倾 | 裆部鼓包 28 mm（出货未开补丁；关 28 / 开 r2 10） |

## 误报 / 不计

| 动作 | 名称 | 原始条目 | 原因 |
|---|---|---|---|
| forearms-C | 壶铃倒握行走 | 左手持 dumbbell（配方 dumbbell-grasp），V5 普通张开手（未开 hubGraspHands/grip） | 渲染时该手离任何手持器械 ≥999 mm（spec 道具运行时被替换/另一只手拿），不算 |

