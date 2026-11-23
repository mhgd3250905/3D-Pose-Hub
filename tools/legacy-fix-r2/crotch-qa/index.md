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
