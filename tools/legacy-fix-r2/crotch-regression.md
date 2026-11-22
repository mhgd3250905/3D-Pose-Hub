# V5 裆部补丁 crotchfix-v5-r2 全库回归（关 vs 开，只算网格）

- 进度：**27/285** 个动作已算（还差 258 个，导出未完成；pending 行见 CSV）
- 变差 **1** 个，待看 4 个，鼓包明显变小（> 3.0 mm）23 个
- 数据：每动作每 10 帧取一帧（dump-bones.mjs），同一组骨骼矩阵分别用原权重和 r2 补丁权重蒙皮（regress.py），所以关节/骨骼变化恒为 0。
- 明细：`tools/legacy-fix-r2/crotch-regression.csv`；脚本：`tools/legacy-fix-r2/crotch/{dump-bones.mjs,regress.py,summarize.py}`

## 「变差」判定阈值（任一条成立即算变差）

尺度：1080 母版全身约 900 px 对 1.8 m，1 px ≈ 2 mm。

| 指标 | 阈值 | 理由 |
|---|---|---|
| 鼓包增量 bumpOn − bumpOff（r1 crotch.bump 度量，最坏帧） | > 3.0 mm | 补丁要消的就是鼓包；增大超过 1.5 px 才在母版上看得出，也超出该指标本身（4 cm 邻域均值）的波动 |
| 尖刺 lapIncMm（补丁顶点一环 Laplacian 增量） | > 3.0 mm | 新出现 >1.5 px 的尖刺/凹坑；前 20 个动作实测 0.0–2.2 mm（权重平滑过渡），3 mm 与之拉开 |
| 入地 floorNewMm | > 2.0 mm | 补丁顶点比不开时多穿进地面/垫子 >1 px |

## 「待看」（不算变差，建议看裆部特写）

- 新折面 foldNew ≥ 20：某帧补丁区锐角面对（法线夹角 >~107°，r1 b2 folds.py 规则）比不开多 ≥20。这是代理指标：r1 第 2 批 s-9090 计数 130→200，特写里看不出折痕；前 20 个动作折痕只挪位置时为 0–14。所以 ≥20 只要求看图，不单独判变差。
- 鼓包 +1.5–3.0 mm、尖刺 2.0–3.0 mm。

## 变差动作

| 动作 | 原因 | 鼓包 关→开 mm | 尖刺 mm | 新折痕 | 入地 mm |
|---|---|---|---|---|---|
| erectors-B | bump +4.0mm | 10.2 → 14.2 | 1.1 | 1 | 0.0 |

## 待看

| 动作 | 原因 | 鼓包 关→开 mm | 尖刺 mm | 新折痕 | 入地 mm |
|---|---|---|---|---|---|
| forearms-A | +35 fold pairs @f0 | 44.8 → 16.7 | 1.2 | 35 | 0.0 |
| forearms-B | spike 2.2mm | 37.4 → 22.0 | 2.2 | 0 | 0.0 |
| glute-max-C | +33 fold pairs @f10 | 48.8 → 17.6 | 1.2 | 33 | 0.0 |
| h-9090-liftoff | +44 fold pairs @f20 | 37.2 → 17.2 | 1.2 | 44 | 0.0 |

## 开补丁后鼓包仍 ≥ 28 mm（r1 crotch.bump 阈值；不算变差，只是没修到阈值下）

（无）

## 未完成

h-band-biceps-curl、h-band-chest-fly、h-band-face-pull、h-band-hip-extension、h-band-hip-ir、h-band-leg-out、h-band-pallof、h-band-pull-apart、h-band-row、h-band-shoulder-ir、h-band-standing-abduction、h-band-standing-adduction、h-band-stepout、h-band-straight-leg-raise、h-band-triceps-pressdown、h-bear-plank、h-bent-knee-calf-raise、h-biceps-self、h-bilateral-farmer-hold-native、h-bilateral-upper-back-hug、h-bridge-march、h-bridge-overhead、h-bulgarian、h-butterfly-active、h-calf-raise、h-catcow-quad、h-chair-dip、h-chair-elbow-triceps-stretch、h-chair-kickback、h-chair-lat、h-chair-progressive-front-split-native、h-chair-single-leg-hip-thrust、h-chair-sit-to-stand、h-chair-step-up、h-chair-tspine、h-close-stance-forward-fold-native、h-cobra、h-couch-stretch、h-crossbody、h-crunch、h-db-calf-raise、h-db-curl、h-db-floor-fly、h-db-floor-press、h-db-front-raise、h-db-hammer-curl、h-db-kickback、h-db-lateral、h-db-overhead-shrug、h-db-overhead-triceps-extension、h-db-press、h-db-rdl、h-db-reverse-curl、h-db-reverse-fly、h-db-row、h-db-shrug、h-db-split-squat、h-db-supported-calf-raise、h-db-zottman-curl、h-dd-shoulder、h-donkey-kick、h-doorframe-forearms-pec-native-r3、h-fixed-bar-vertical-pull、h-floor-nordic-hand-reset、h-forearm-plank、h-forward-lunge、h-goblet-squat、h-good-morning、h-half-kneeling-quad-stretch、h-hip-gate、h-incline-pushup、h-inner-thigh、h-kb-swing、h-knee-hug、h-knee-wall-dorsiflexion-native、h-kneeling-instep-stretch、h-kneeling-pushup、h-kneeling-thread-needle、h-lateral-step-lunge、h-mountain-climber、h-open-book、h-overhead-triceps-stretch、h-pike-pushup、h-pike-scapular-elevation、h-plank-side-step、h-quad-cars、h-quadruped-open、h-quadruped-rockback、h-reverse-clam、h-reverse-crunch、h-reverse-lunge、h-russian-twist、h-seated-reachback、h-short-side-plank、h-side-er、h-side-leg-raise、h-slider-body-saw、h-squat、h-standing-arm-extension-stretch、h-standing-forearm-rotation、h-standing-wrist-deviation、h-standing-wrist-extensor-stretch、h-step-jack、h-straight-arm-hang-native、h-suitcase-hold、h-suitcase-march、h-sumo-pry、h-superman、h-supine-bilateral-leg-raise、h-supine-cactus-chest、h-supine-heel-slide、h-supine-twist、h-supported-single-leg-calf、h-tabletop、h-tib-raise、h-towel-behind、h-towel-isometric-curl、h-towel-pass、h-towel-pulldown、h-unsupported-star-reach-native、h-wall-angel、h-wall-calf、h-wall-calf-bent-knee、h-wall-palm-lift、h-wall-pec、h-wall-straddle、h-wall-wrist-flexor-stretch、hamstrings-A、hamstrings-B、hamstrings-C、hip-abductors-A、hip-abductors-B、hip-abductors-C、hip-flexors-A、hip-flexors-B、hip-flexors-C、lats-A、lats-B、lats-C、n-chair-wiper、n-half-split、n-leg-circles、n-pelvis-circle、n-prone-hip-ext、n-prone-ir、n-seated-ir-drop、n-seated-knee-lift、n-seated-squeeze、n-slider-lateral、n-squat-shift、n-straddle-fold、n-thomas-test、n-wide-fold、n-windshield、o-chair-knee-extension、o-seated-calf-raise、o-seated-catcow、o-seated-fig4、o-seated-ham、o-seated-hip-er、o-seated-sidebend、o-seated-twist、o-stand-crossreach、o-stand-ham、o-stand-lunge、o-stand-quad、o-stand-sidebend、o-supported-ankle-eversion、o-supported-ankle-inversion、o-supported-ankle-pump、o-supported-hip-airplane、o-supported-hip-hitch、o-supported-hip-ir、o-supported-knee-curl、o-supported-march、o-supported-mini-squat、o-supported-single-leg-rdl、o-supported-star-reach、o-wall-hip-hinge-stretch、obliques-A、obliques-B、obliques-C、quadriceps-A、quadriceps-B、quadriceps-C、rotator-cuff-A、rotator-cuff-B、rotator-cuff-C、s-9090、s-butterfly、s-figure4、s-frog、s-kneel-hipflex、s-lizard、s-pigeon、s-seated-fold、scapular-A、scapular-B、serratus-A、serratus-B、serratus-C、t-flare-side-hold、t-lsit-open-close、t-lsit-tuck、t-lsit-vsit-circles、t-lsit-wide、t-seated-straddle-ext、t-seated-straddle-lift-1leg、t-seated-straddle-lifts、t-straddle-hold、t-tuck-planche、t-vsit、triceps-A、triceps-B、triceps-C、w-bird-dog、w-chair-hip-thrust、w-clamshell、w-dead-bug、w-feet-on-chair-bridge、w-fire-hydrant、w-prone-swimmer、w-wall-sit、t-pushup-plus、t-kneeling-scap-pushup、t-frog-stand、t-planche-lean、t-straddle-planche、t-pbar-support-swing、t-hanging-leg-raise、t-straddle-active-lift、t-seated-shoulder-ext-slide、t-self-resisted-wrist-flexion、t-self-resisted-wrist-extension、t-seated-forearm-rotation、t-chair-support-hold、t-pseudo-planche-pushup、t-tuck-lsit-hold、t-wall-handstand-hold、t-wall-handstand-shift、t-elevated-pike-hold、t-pike-hold、t-kneeling-wrist-flexor-stretch、t-step-jack-arm-circles、t-neck-wrist-finger-wakeup、t-wide-side-squat-shift、t-standing-neck-side-stretch、t-standing-wrist-flexor-stretch、t-side-lying-straight-leg-abduction、t-kneeling-fist-plank、t-kneeling-wrist-pushup、t-planche-lean-hold、t-forearm-side-plank、t-straight-arm-side-plank-switch、t-prone-t-w、t-pseudo-planche-pushup-v2、t-supine-straddle-open-close、t-standing-clasp-chest-opener
