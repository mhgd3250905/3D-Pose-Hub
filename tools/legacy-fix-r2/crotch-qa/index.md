# 裆部补丁 crotchfix-v5-r2 待看动作特写（关/开同帧并排）

- 基于 codex/legacy-fix-r2 2ccc39ea 的全库回归（`tools/legacy-fix-r2/crotch-regression.csv`）。选帧 = 回归表里新锐角面对最多的采样帧（fFold）。
- 先做 s-9090、t-frog-stand，加按新折面数排序的前 10 个（共 12 个）。
- 图：离线渲染（`closeup.py`：同一组骨骼矩阵分别用原权重 / r2 权重蒙皮，平面着色正交投影，不经浏览器），只含短裤/腿网格 CoachV3r3_3 的裆部 20 cm 范围。
  行 = 骨盆坐标系里的三个视角（前下、后下、朝新折面中心）；列 = 关 | 开 | 开 + 新锐角面对标红。前下视角会看到裤管截口内壁，是裁剪所致。
- 「新折面数」= 回归表 foldNew（开减关的锐角面对净增）；括号里是开时才是锐角的面对个数（逐对比较，所以更大）。
- 结论：12 个都未见真折痕或尖刺，本轮不修。t-frog-stand 偏边界（腹股沟一条细折线），建议出母版时看一眼。

| 动作 | 帧 | 新折面数（关→开 锐角面对） | 初判 | 图 |
|---|---|---|---|---|
| s-9090 | f40 | +99（76→175；新出现 162） | 平滑可收。开补丁后裆部比关时平整（关时会阴有拉长的撕裂三角）；新增锐角面对是散在补丁区的细小雕刻噪点，加上腹股沟一条屈髋自然褶，看不出折痕或尖刺。 | [s-9090_f040.png](s-9090_f040.png) |
| t-frog-stand | f40 | +70（65→135；新出现 128） | 平滑可收（偏边界，建议母版确认）。关时腹股沟有大片拉长/翻折三角；开后平滑，但左腹股沟沿大腿内侧有一条细折线（新锐角面对连成线），属深屈髋+外展的自然褶，未见尖刺。 | [t-frog-stand_f040.png](t-frog-stand_f040.png) |
| h-catcow-quad | f110 | +50（21→71；新出现 63） | 平滑可收。新锐角面对集中在会阴内侧窄缝（只在朝内视角可见），外观比关时平整。 | [h-catcow-quad_f110.png](h-catcow-quad_f110.png) |
| h-9090-liftoff | f20 | +44（73→117；新出现 109） | 平滑可收。与 s-9090 同类：开后腹股沟拉伸三角消失，新增锐角面对为散点噪声。 | [h-9090-liftoff_f020.png](h-9090-liftoff_f020.png) |
| h-pike-pushup | f80 | +40（21→61；新出现 56） | 平滑可收。新增锐角面对在会阴内侧缝线一小段，外观平整。 | [h-pike-pushup_f080.png](h-pike-pushup_f080.png) |
| t-kneeling-wrist-flexor-stretch | f0 | +38（20→58；新出现 52） | 平滑可收。同 h-catcow-quad 类：会阴内侧窄缝，外观平整。 | [t-kneeling-wrist-flexor-stretch_f000.png](t-kneeling-wrist-flexor-stretch_f000.png) |
| h-fixed-bar-vertical-pull | f0 | +37（23→60；新出现 55） | 平滑可收。新增锐角面对在前裆内侧缝线一小段（朝内视角），外观平整。 | [h-fixed-bar-vertical-pull_f000.png](h-fixed-bar-vertical-pull_f000.png) |
| h-straight-arm-hang-native | f0 | +37（23→60；新出现 55） | 平滑可收。与 h-fixed-bar-vertical-pull 同一姿势（同数），同判。 | [h-straight-arm-hang-native_f000.png](h-straight-arm-hang-native_f000.png) |
| forearms-A | f0 | +35（20→55；新出现 49） | 平滑可收。会阴内侧窄缝，外观平整。 | [forearms-A_f000.png](forearms-A_f000.png) |
| h-good-morning | f90 | +35（21→56；新出现 52） | 平滑可收。会阴内侧一小段暗缝（朝内视角），后、前视角平整。 | [h-good-morning_f090.png](h-good-morning_f090.png) |
| o-wall-hip-hinge-stretch | f180 | +35（22→57；新出现 52） | 平滑可收。同 h-good-morning。 | [o-wall-hip-hinge-stretch_f180.png](o-wall-hip-hinge-stretch_f180.png) |
| t-hanging-leg-raise | f120 | +35（23→58；新出现 51） | 平滑可收。新增锐角面对在会阴内侧缝线，外观平整。 | [t-hanging-leg-raise_f120.png](t-hanging-leg-raise_f120.png) |

## 第 2 批：其余 23 个待看（2026-11-23）

- 基于 codex/legacy-fix-r2 22cf8d3f 回归表的待看 35 个里剩下的 23 个；做法与第 1 批相同（同一 `closeup.py`、同一选帧规则 fFold、同三视角三列）。
- 结论：22 个平滑可收；h-sumo-pry 前裆有一个小圆鼓（非折痕/尖刺），偏边界，建议出母版时看一眼。本轮不修。

| 动作 | 帧 | 新折面数（关→开 锐角面对） | 初判 | 图 |
|---|---|---|---|---|
| glute-max-C | f10 | +33（27→60；新出现 54） | 平滑可收。会阴内侧窄缝一小段（朝内视角），前/后视角平整；关时内侧有拉扯三角。 | [glute-max-C_f010.png](glute-max-C_f010.png) |
| h-band-hip-ir | f20 | +24（12→36；新出现 32） | 平滑可收。关时后视角会阴有挤出的小褶团，开后平整；新增锐角面对在会阴缝线。 | [h-band-hip-ir_f020.png](h-band-hip-ir_f020.png) |
| h-chair-elbow-triceps-stretch | f0 | +34（23→57；新出现 53） | 平滑可收。同 forearms-A 类：会阴内侧窄缝，外观平整。 | [h-chair-elbow-triceps-stretch_f000.png](h-chair-elbow-triceps-stretch_f000.png) |
| h-chair-sit-to-stand | f0 | +20（24→44；新出现 40） | 平滑可收。坐姿起始帧；会阴缝线一小段，外观平整。 | [h-chair-sit-to-stand_f000.png](h-chair-sit-to-stand_f000.png) |
| h-db-kickback | f0 | +21（25→46；新出现 42） | 平滑可收。会阴内侧窄缝，关时后视角的褶团消失。 | [h-db-kickback_f000.png](h-db-kickback_f000.png) |
| h-db-rdl | f50 | +31（19→50；新出现 46） | 平滑可收。同 h-good-morning 类：屈髋会阴内侧一小段暗缝，外观平整。 | [h-db-rdl_f050.png](h-db-rdl_f050.png) |
| h-db-reverse-fly | f0 | +30（19→49；新出现 45） | 平滑可收。屈髋站姿，会阴内侧窄缝，外观平整。 | [h-db-reverse-fly_f000.png](h-db-reverse-fly_f000.png) |
| h-donkey-kick | f0 | +22（31→53；新出现 48） | 平滑可收。单腿后踢；新增锐角面对沿会阴内侧缝线，外观平整。 | [h-donkey-kick_f000.png](h-donkey-kick_f000.png) |
| h-quad-cars | f60 | +27（42→69；新出现 66） | 平滑可收。关时前裆有撕裂/翻折三角；开后平整，腹股沟两条屈髋自然褶，红点为散在雕刻噪点。 | [h-quad-cars_f060.png](h-quad-cars_f060.png) |
| h-reverse-crunch | f0 | +24（15→39；新出现 35） | 平滑可收。仰卧屈髋；会阴缝线一小段，后视角比关时平整。 | [h-reverse-crunch_f000.png](h-reverse-crunch_f000.png) |
| h-sumo-pry | f20 | +21（50→71；新出现 67） | 疑似小鼓包（偏边界，建议母版确认）。关时前裆整片撕裂翻折；开后整体平整，但前下视角会阴正前方有一个小圆鼓（约 1–2 cm，未标红，不是锐角折痕或尖刺），深蹲大外展下可能在母版上看得见。 | [h-sumo-pry_f020.png](h-sumo-pry_f020.png) |
| h-tabletop | f20 | +30（31→61；新出现 53） | 平滑可收。四点支撑；会阴缝线一小段，外观平整。 | [h-tabletop_f020.png](h-tabletop_f020.png) |
| hip-abductors-C | f0 | +21（28→49；新出现 45） | 平滑可收。会阴内侧窄缝，外观平整。 | [hip-abductors-C_f000.png](hip-abductors-C_f000.png) |
| n-chair-wiper | f160 | +21（32→53；新出现 49） | 平滑可收。坐姿扭髋；新增锐角面对在会阴内侧缝线，外观平整。 | [n-chair-wiper_f160.png](n-chair-wiper_f160.png) |
| n-seated-knee-lift | f0 | +21（15→36；新出现 32） | 平滑可收。坐姿；会阴内侧窄缝，外观平整。 | [n-seated-knee-lift_f000.png](n-seated-knee-lift_f000.png) |
| o-seated-catcow | f20 | +20（15→35；新出现 29） | 平滑可收。坐姿；会阴缝线，外观平整。 | [o-seated-catcow_f020.png](o-seated-catcow_f020.png) |
| o-seated-ham | f0 | +20（20→40；新出现 36） | 平滑可收。坐姿；会阴缝线一小段，后视角比关时平整。 | [o-seated-ham_f000.png](o-seated-ham_f000.png) |
| quadriceps-C | f0 | +20（15→35；新出现 31） | 平滑可收。会阴内侧窄缝，外观平整。 | [quadriceps-C_f000.png](quadriceps-C_f000.png) |
| t-lsit-tuck | f80 | +23（11→34；新出现 30） | 平滑可收。L 坐团身；会阴缝线一小段，外观平整。 | [t-lsit-tuck_f080.png](t-lsit-tuck_f080.png) |
| t-lsit-vsit-circles | f40 | +24（13→37；新出现 33） | 平滑可收。新增锐角面对极少可见，外观平整。 | [t-lsit-vsit-circles_f040.png](t-lsit-vsit-circles_f040.png) |
| w-dead-bug | f210 | +30（32→62；新出现 58） | 平滑可收。仰卧；关时会阴有大片翻折，开后平整，新增在会阴缝线。 | [w-dead-bug_f210.png](w-dead-bug_f210.png) |
| w-fire-hydrant | f90 | +22（35→57；新出现 53） | 平滑可收。侧抬腿；会阴内侧一小段，外观平整。 | [w-fire-hydrant_f090.png](w-fire-hydrant_f090.png) |
| t-supine-straddle-open-close | f30 | +25（12→37；新出现 33） | 平滑可收。仰卧开合；会阴缝线一小段，外观比关时平整。 | [t-supine-straddle-open-close_f030.png](t-supine-straddle-open-close_f030.png) |
