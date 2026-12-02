# 视频素材库 r3 · 沙箱自检（2026-12-01）

沙箱演练：`node tools/vid-library-r3/produce.mjs --sandbox --size 360 --out <run>`（母帧 360 px，只用于自检；渲染机按 1080 出正式样片），9 套母帧 + 9 套关键点 + 16 段合成全跑通（39 分钟，Linux arm64 / Chromium SwiftShader）。姿态：`probe-move.mjs`（同一渲染页 + 只读探针，逐动画帧）→ `selfcheck-move.py`。沙箱产物（低清 mp4、总览图）不进 Git。

本批 **16 段 / 9 套母帧**，全部 breaking 动画渲染（`tools/vid-library-r1/breaking/render-vid-move.mjs` 原样），光头、只留投影。无撤出项。

## 1. 片段（compose-vid.py）

| 片段 | render | 类别 | 机位 | 帧 / 秒 | 循环 | 接缝 / 衔接（px >8） | 取景边距（px / 360） | 关键点 |
|---|---|---|---|---|---|---|---|---|
| `vid-d-thomas-prep-q34` | `vr3-thomas-prep-q34` | D | q34 | 86 / 2.867 | 衔接段 | 衔接 → `vid-d-thomas-drive-q34` 6419（限 12534） | 8 | 有 |
| `vid-d-thomas-prep-q34-slow` | `vr3-thomas-prep-q34` | D | q34（慢放） | 172 / 5.733 | 衔接段 | 衔接 → `vid-d-thomas-drive-q34-slow` 4615（限 9130） | 8 | 有 |
| `vid-d-thomas-drive-q34` | `vr3-thomas-drive-q34` | D | q34 | 119 / 3.967 | 衔接段 | 衔接 → `vid-d-thomas-hold-q34` 9819（限 18586） | 8 | 有 |
| `vid-d-thomas-drive-q34-slow` | `vr3-thomas-drive-q34` | D | q34（慢放） | 238 / 7.933 | 衔接段 | 衔接 → `vid-d-thomas-hold-q34-slow` 6754（限 13188） | 8 | 有 |
| `vid-d-thomas-hold-q34` | `vr3-thomas-hold-q34` | D | q34 | 120 / 4.0 | 衔接段 | 衔接 → `vid-d-thomas-prep-q34` 0（限 4） | 8 | 有 |
| `vid-d-thomas-hold-q34-slow` | `vr3-thomas-hold-q34` | D | q34（慢放） | 240 / 8.0 | 衔接段 | 衔接 → `vid-d-thomas-prep-q34-slow` 0（限 4） | 8 | 有 |
| `vid-d-thomas-prep-side` | `vr3-thomas-prep-side` | D | side | 86 / 2.867 | 衔接段 | 衔接 → `vid-d-thomas-drive-side` 4960（限 9570） | 33 | 有 |
| `vid-d-thomas-prep-side-slow` | `vr3-thomas-prep-side` | D | side（慢放） | 172 / 5.733 | 衔接段 | 衔接 → `vid-d-thomas-drive-side-slow` 3526（限 6970） | 33 | 有 |
| `vid-d-thomas-drive-side` | `vr3-thomas-drive-side` | D | side | 119 / 3.967 | 衔接段 | 衔接 → `vid-d-thomas-hold-side` 5854（限 12272） | 33 | 有 |
| `vid-d-thomas-drive-side-slow` | `vr3-thomas-drive-side` | D | side（慢放） | 238 / 7.933 | 衔接段 | 衔接 → `vid-d-thomas-hold-side-slow` 3978（限 8194） | 33 | 有 |
| `vid-d-thomas-hold-side` | `vr3-thomas-hold-side` | D | side | 120 / 4.0 | 衔接段 | 衔接 → `vid-d-thomas-prep-side` 1（限 4） | 33 | 有 |
| `vid-d-thomas-hold-side-slow` | `vr3-thomas-hold-side` | D | side（慢放） | 240 / 8.0 | 衔接段 | 衔接 → `vid-d-thomas-prep-side-slow` 1（限 4） | 33 | 有 |
| `vid-b-thomas-sagtuck-wrong-side` | `vr3-thomas-sagtuck-side` | B | side | 162 / 5.4 | 是 | 接缝 0 | 13 | 有 |
| `vid-b-thomas-sagtuck-right-side` | `vr3-thomas-loop-side` | B | side | 162 / 5.4 | 是 | 接缝 0 | 13 | 有 |
| `vid-b-thomas-hipclosed-wrong-side` | `vr3-thomas-hipclosed-side` | B | side | 162 / 5.4 | 是 | 接缝 0 | 13 | 有 |
| `vid-b-thomas-hipclosed-right-side` | `vr3-thomas-loop-side` | B | side | 162 / 5.4 | 是 | 接缝 0 | 13 | 有 |

- 16 段全部 ok；ffprobe 720×1440、yuv420p、30 fps（沙箱 360 母帧 → 720 片段）。
- 取景窗（cropGroup，360 母帧坐标）：`thomas3-q34` [-8, -10, 380]（3 套共用）；`thomas3-side` [15, 16, 330]（3 套共用）；`thomas-b-side` [8, 2, 358]（3 套共用）。三段同一机位共用一个窗，所以三段可以直接首尾拼接；错对 3 套母帧共用一个窗，逐帧对齐。
- 衔接：本段末帧 → 下一段首帧的像素变化都不大于本段正常一步的 2 倍 + 4 px；定格末帧 → 准备首帧 0–1 px（同一站姿）。q34 取景边距 8 px / 360（≈ 24 px / 1080，与 r1 托马斯 q34 相同）。

## 2. 姿态（probe-move.mjs → selfcheck-move.py，逐动画帧全量）

| 动画 | 帧 | 最低接地（mm：身体 / 左脚 / 右脚 / 左手 / 右手） | 自穿模最差（mm，<0 = 穿） | 结论 |
|---|---|---|---|---|
| prep | 172 | 34.0 / 2.5 / 0.9 / -6.0 / -1.7 | 149.0（forearmL\|torso） | 过 |
| drive | 238 | 33.9 / 7.7 / 3.9 / -6.1 / -1.8 | 142.1（forearmR\|torso） | 过 |
| hold | 240 | 34.8 / 2.5 / 2.5 / -2.7 / -1.7 | 142.2（forearmR\|torso） | 过 |
| loop | 162 | 33.9 / 7.7 / 3.9 / -6.1 / -1.8 | 142.1（forearmR\|torso） | 过 |
| sagtuck | 162 | 33.9 / 37.2 / 29.4 / -6.1 / -1.8 | 142.1（forearmR\|torso） | 过 |
| hipclosed | 162 | 33.9 / 83.2 / 51.1 / -6.1 / -1.8 | 142.1（forearmR\|torso） | 过 |

- 无自穿模：最差胶囊间隙 ≥ 142 mm（任何一帧都没有负间隙），无页面错误。
- 接地：脚 / 身体最低 ≥ 0.9 mm（准备段甩腿时右脚最低 0.9 mm，分腿站姿脚掌 2.5 mm）。撑地手最低 -6.1 mm 是**线上托马斯循环自己的**（第 5 帧左手离地时掌根压地 6 mm；r1 已出的托马斯循环同样），本批上身 / 双手全部取循环原样，没有更深。
- 准备段 `lift_legs`：右腿最多抬 3.07°（擦地处），左腿 0°；定格段 0°。

## 3. 三段衔接（姿态步长，mm = 相邻两帧所有关节最大位移）

- 正常速度（隔帧）：线上循环最大一步 159.7；衔接步 prep->drive 143.1、drive->hold 154.6、hold->prep 0.0；段内最大一步 prep 137.8、drive 159.7、hold 156.4 → 过（都不大于循环本身的一步）。
- 慢放（逐帧）：线上循环最大一步 80.2；衔接步 prep->drive 72.9、drive->hold 78.0、hold->prep 0.0；段内最大一步 prep 70.3、drive 80.2、hold 78.3 → 过（都不大于循环本身的一步）。

## 4. 错对（只差一个设定点）

- `vid-b-thomas-sagtuck`（错 `vr3-thomas-sagtuck-side` / 对 `vr3-thomas-loop-side`，162 帧逐帧）：骨盆以上（脊柱、头、双臂、撑地手）最大差 0.006 mm；改动的骨骼 pelvis 20.0°（随时间变化 0.0°）、spineLower 20.0°（随时间变化 0.0°）、leftShin 45.0°（随时间变化 0.0°）、rightShin 45.0°（随时间变化 0.0°）；腿部差（mm）pelvis 40.1、leftThigh 56.3、leftShin 186.5、leftFoot 292.4、rightThigh 56.3、rightShin 186.6、rightFoot 292.5 → 过。
- `vid-b-thomas-hipclosed`（错 `vr3-thomas-hipclosed-side` / 对 `vr3-thomas-loop-side`，162 帧逐帧）：骨盆以上（脊柱、头、双臂、撑地手）最大差 0.0 mm；改动的骨骼 leftThigh 25.0°（随时间变化 0.0°）、rightThigh 25.0°（随时间变化 0.0°）；腿部差（mm）leftShin 177.4、leftFoot 357.6、rightShin 177.4、rightFoot 357.6 → 过。
  - 塌腰缩腿里 pelvis −20° 与 spineLower +20° 是同一个设定点（骨盆绕腰椎根转、脊柱反向补回，上身世界姿态不变）。

## 5. 关键点

- 16 段都有 `<clip>.keypoints.json`（r2 `keypoints-move.mjs` 原样，同一相机 + 同一窗口投影，再按片段裁切缩放），帧数 = 视频帧数；index.json 每段有 `keypoints` 字段。
- 关节落点：每段每 10 帧抽样，10 个关键点（左右髋膝踝肩腕）落在成片 alpha 剪影内（±2 px）的比例 16 段全部 100%。

## 6. 看图（低清总览，人工）

- 准备：分腿撑地站定（双手撑地、双腿伸直分开、脚掌平踩）清楚，甩腿起势顺进循环；定格：减速后双腿落回同一站姿，末帧与准备首帧相同。
- 错对：塌腰缩腿错 = 膝弯、腿低；髋不展错 = 两腿夹得近、圈小；平视机位下与对版一眼可分，撑地手 / 上身完全重合。
- 总览图沙箱生成，不入库；渲染机正式出片后由 produce.mjs 交付到 `qa/vid-library-r1` 的 `deliver/r3/qa/clips-overview.jpg`。
