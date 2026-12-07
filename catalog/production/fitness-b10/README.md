# fitness-b10 · Pose-Hub 健身动作第十批（Hark 份，沙盒草稿，2026-12-04）

Hark 沙盒草稿：只出低分辨率预览（480px / 10 fps），未推送、未上传、未切指针、未合 main。人体 `training-human-v3-armfix/0.1.0-r2`，V5 外观。
未改 `drill-anim/models/current-approved-look.json` pinnedSources 中任何文件、未改 `drill-anim/page/props.js` 与工具（检查器 `tools/thomas-sup/check-b3.mjs`）。配方 `reviewed/releaseEligible=false`。

| id | 中文名 | spec | 时长 / 节奏 | 推荐机位 dir | 状态 |
|---|---|---|---|---|---|
| h-bear-shoulder-tap | 熊式支撑交替触肩 | h-bear-shoulder-tap.js | 5 s，每侧 2.5 s：0.45 静 / 0.75 抬手到对侧肩 / 0.55 触肩停 / 0.75 放回；先右手触左肩，2.5 s 起左手触右肩 | [0.6,0.35,1] | 预览通过 |
| h-skandasana-hold | 侧弓步深蹲停留 | h-skandasana-hold.js | 12 s：站 0.4 / 右侧下蹲 1.5 / 停 2.6 / 起 1.5 / 站 0.4 / 左侧下蹲 1.5 / 停 2.6 / 起 1.5 | [0.35,0.25,1] | 预览通过 |

- 熊式触肩：底座取 h-bear-plank-r4 的手、脚、膝中点约束与求解（文件未改），膝全程悬空不落地（小腿最低离垫约 35 mm，悬空高度比 r4 的 3 cm 稍高），
  肩中心钉在手上方（y 0.535，支撑臂肘 178–179° 伸直）；骨盆、胸由求解器定住，触肩时不晃。触肩手几何（palmAt 对侧肩顶、指向、掌法线、肘 pole、弧线、touch）沿用
  rotator-cuff-A（直臂平板触肩，已发布，文件未改），palmAt 稍外移/后移（x 0.20, z −0.015）。区别：rotator-cuff-A 是直腿平板，这里是屈膝 72°、膝离地的熊式底姿。
  手–垫 −4～−5 mm、脚尖–垫 −6 mm 为 h-bear-plank 底座原值。头随胸（无单独点头）。
- 侧弓步深蹲停留：姿态全部取 adductors-A-lfx1（哥萨克蹲 legacy-fix r1，文件未改）：髋侧移坐到下蹲脚上方、脚跟踩实、膝对脚尖；直腿膝 177°、脚跟着地以脚跟为轴勾脚（脚尖朝上）；
  双臂前平举（未改成胸前合掌，沿用已通过的手臂）。新的是节奏：把 lfx1 所有轨道按分段线性时间映射重采样，到底后停 2.6 s 再起、换侧（候选写 5 s，为保持循环 ≤12 s 缩为 2.6 s）。
  与 adductors-A（动态往返）区别在于到底停留。脚–地 0 mm。
