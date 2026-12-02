# 居家与 Breaking 动作补全 r2

源码保存在独立工作树的 `drill/full-body-gaps-r2` 分支。此处记录首批八项的样帧、复审和当前选中的规格。各动作配方固定 V5 人体、手型、机位和规格指纹。

## 首批动作

| 序号 | 动作与稳定 ID | 级别 | 前一级 | 后一级 | 源码提交 | 审核状态 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | [脚垫高派克俯卧撑](recipes/h-feet-elevated-pike-pushup.json)<br>`h-feet-elevated-pike-pushup` | L3 | 地面派克俯卧撑 `h-pike-pushup`。抬高脚位。 | 同样屈肘推起，提高稳固承台高度。 | `31fba2bf` | 已通过 |
| 2 | [长力臂哥本哈根侧撑](recipes/h-long-lever-copenhagen-hold.json)<br>`h-long-lever-copenhagen-hold` | L3 | 屈膝哥本哈根侧撑 `adductors-B`。膝支点改为踝支点。 | 保持支点和姿势，延长保持时间。 | `2bc33d0e` | 已通过 |
| 3 | [扶稳手枪蹲](recipes/h-doorframe-assisted-pistol-squat.json)<br>`h-doorframe-assisted-pistol-squat` | L3 | 同样扶门框，减小下蹲深度。单腿椅子坐站可作前置。 | 保持同深度，撤掉门框辅助。 | `c1740a4f` | r3 送复审 |
| 4 | [仰卧主动直腿上抬](recipes/h-supine-active-straight-leg-raise.json)<br>`h-supine-active-straight-leg-raise` | L2 | 相同支点和腿型，减小主动抬腿角度。 | 相同支点和腿型，增加可控抬腿角度。 | `67a1ed20` | 已通过 |
| 5 | [低位双脚辅助肘撑移重](recipes/h-low-foot-assisted-elbow-support-shift.json)<br>`h-low-foot-assisted-elbow-support-shift` | L3 | 双脚仍着地，只缩小前移幅度。 | 保持终点姿势，交替抬离一只脚。 | `2bc33d0e` | 已通过 |
| 6 | [仰卧分腿上背慢移重](recipes/h-supine-straddle-upper-back-shift.json)<br>`h-supine-straddle-upper-back-shift` | L3 | 同样分腿和腿高，缩小上背换边幅度。 | 保持腿型和速度，只扩大上背范围内的换边幅度。 | `c1740a4f` | 数值已通过，默认斜上约45° |
| 7 | [半跪单臂屈肘弹力带下拉](recipes/h-half-kneeling-single-arm-band-pulldown.json)<br>`h-half-kneeling-single-arm-band-pulldown` | L2 | 保持门锚、半跪姿和手肘路线，换更轻的弹力带。 | 保持门锚和动作路线，换更强的弹力带。 | `c1740a4f` | r2 送复审 |
| 8 | [单腿毛巾滑行腿弯举](recipes/h-single-leg-towel-slider-curl.json)<br>`h-single-leg-towel-slider-curl` | L3 | 双腿滑行 `hamstrings-B` 本来就可用毛巾。使用相同设置，只把承重脚改为一只。 | 仍用同一只脚跟和相同骨盆姿势，只增加可控滑行距离。 | `c1740a4f` | r2 送复审 |

## 统一复审

[首批复审数据表](REVIEW.md)包含最终源码提交、关节角度、地面净空、接触数据和预览顺序。

## 第二批制作顺序

按飞书确认的顺序执行。逐项核对样帧，全部制作完后集中验收。

1. 站姿单臂踩带弯举 L2
2. 分腿站姿单臂弹力带划船 L2
3. 俯卧屈肘下拉 L1
4. 低位门锚站姿弹力带髋内收 L2
5. 肩高 90/90 弹力带外旋 L2
6. 扶墙屈膝单腿提踵 L2
7. 扶稳台直臂左右移重 L1
8. Breaking 六步慢练 L3

## 校验记录

八项的模型路由、规格指纹、双语文案、标签和关键样帧均已核对。已有样帧、对照图、几何回执和过审预览保存在本机独立审阅目录。

仓库全量规格校验仍受主线历史辅助模块 `_thomas-sup-wrist-r2.mjs` 的指纹差异拦截。本批另用动作族校验核对八个配方和固定来源。
