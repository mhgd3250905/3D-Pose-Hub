# 居家与 Breaking 动作补全 r2

2026-12-03，首批 8 项的定稿成片随 r2-v41 发布，中英语音随 r2-v42 补齐。以下保留复审阶段的提交、状态和证据。[r2-v41 发布卡](../../../release/app-pack-r2-v41/PUBLISH.md) · [r2-v42 语音发布卡](../../../release/app-pack-r2-v42/PUBLISH.md)

首批复审修订曾保存在独立工作树的 `drill/full-body-gaps-r2-review-20261203` 分支。复审阶段已通过的五项安排使用 `a2ceb951`。各动作配方固定 V5 人体、手型、机位和规格指纹。

## 首批样帧复审阶段

| 序号 | 动作与稳定 ID | 级别 | 前一级 | 后一级 | 源码提交 | 审核状态 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | [脚垫高派克俯卧撑](recipes/h-feet-elevated-pike-pushup.json)<br>`h-feet-elevated-pike-pushup` | L3 | 地面派克俯卧撑 `h-pike-pushup`。抬高脚位。 | 同样屈肘推起，提高稳固承台高度。 | `31fba2bf` | 上轮通过 |
| 2 | [长力臂哥本哈根侧撑](recipes/h-long-lever-copenhagen-hold.json)<br>`h-long-lever-copenhagen-hold` | L3 | 屈膝哥本哈根侧撑 `adductors-B`。膝支点改为踝支点。 | 保持支点和姿势，延长保持时间。 | `da0ce3eb` | r3 送复审 |
| 3 | [扶稳手枪蹲](recipes/h-doorframe-assisted-pistol-squat.json)<br>`h-doorframe-assisted-pistol-squat` | L3 | 同样扶门框，减小下蹲深度。单腿椅子坐站可作前置。 | 保持同深度，撤掉门框辅助。 | `c1740a4f` | 通过，按 a2ceb951 成片 |
| 4 | [仰卧主动直腿上抬](recipes/h-supine-active-straight-leg-raise.json)<br>`h-supine-active-straight-leg-raise` | L2 | 相同支点和腿型，减小主动抬腿角度。 | 相同支点和腿型，增加可控抬腿角度。 | `d07181b0` | r2 送复审 |
| 5 | [低位双脚辅助肘撑移重](recipes/h-low-foot-assisted-elbow-support-shift.json)<br>`h-low-foot-assisted-elbow-support-shift` | L3 | 双脚仍着地，只缩小前移幅度。 | 保持终点姿势，交替抬离一只脚。 | `2bc33d0e` | 通过，按 a2ceb951 成片 |
| 6 | [仰卧分腿上背慢移重](recipes/h-supine-straddle-upper-back-shift.json)<br>`h-supine-straddle-upper-back-shift` | L3 | 同样分腿和腿高，缩小上背换边幅度。 | 保持腿型和速度，只扩大上背范围内的换边幅度。 | `c1740a4f` | 通过，按 a2ceb951 成片 |
| 7 | [半跪单臂屈肘弹力带下拉](recipes/h-half-kneeling-single-arm-band-pulldown.json)<br>`h-half-kneeling-single-arm-band-pulldown` | L2 | 保持门锚、半跪姿和手肘路线，换更轻的弹力带。 | 保持门锚和动作路线，换更强的弹力带。 | `c1740a4f` | 通过，按 a2ceb951 成片 |
| 8 | [单腿毛巾滑行腿弯举](recipes/h-single-leg-towel-slider-curl.json)<br>`h-single-leg-towel-slider-curl` | L3 | 双腿滑行 `hamstrings-B` 本来就可用毛巾。使用相同设置，只把承重脚改为一只。 | 仍用同一只脚跟和相同骨盆姿势，只增加可控滑行距离。 | `c1740a4f` | 通过，按 a2ceb951 成片 |

## 统一复审

[首批复审数据表](REVIEW.md)包含最终源码提交、关节角度、地面净空和接触数据。

## 第二批制作顺序

[第二批样帧与来源](../full-body-gaps-r2-batch2/README.md)记录八项定稿顺序、级别、规格来源与关键数值。

## 校验记录

八项的模型路由、规格指纹、双语文案、标签和关键样帧均已核对。已有样帧、对照图、几何回执和过审预览保存在本机独立审阅目录。

仓库全量规格校验仍受主线历史辅助模块 `_thomas-sup-wrist-r2.mjs` 的指纹差异拦截。本批另用动作族校验核对八个配方和固定来源。
