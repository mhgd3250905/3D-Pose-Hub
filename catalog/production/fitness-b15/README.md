# fitness-b15 · Pose-Hub 健身动作第十五批（Hark 份，沙盒草稿，2026-12-04）

Hark 沙盒草稿：只出低分辨率预览（480px / 10 fps），未推送、未上传、未切指针、未合 main。人体 `training-human-v3-armfix/0.1.0-r2`，V5 外观。
未改 `drill-anim/models/current-approved-look.json` pinnedSources 中任何文件、未改 `drill-anim/page/props.js` 与检查工具（`tools/thomas-sup/check-b3.mjs`）。配方 `reviewed/releaseEligible=false`。
候选来源：`candidates-r10.md` 余下两个（#5、#6）+ `candidates-r11.md` 最稳两个（#1、#2，其余 4 个留给 qua/Anti）。

| id | 中文名 | spec | 时长 / 节奏 | 推荐机位 dir | 状态 |
|---|---|---|---|---|---|
| h-overhead-reach-calf-raise | 双臂上举提踵 | h-overhead-reach-calf-raise.js | 11 s：上举 1.2 / 2 次提踵（1.2 起、1.0 停、1.4 落、0.4 歇）/ 放下 1.2 | [1,0.12,0.35] | 预览通过 |
| h-chair-seated-hinge-reach | 坐椅前倾直臂前伸 | h-chair-seated-hinge-reach.js | 9 s：前平举 1.0 / 2 次前倾（1.0 倾、0.8 停、1.0 回、0.4 歇）/ 放下 0.8 | [1,0.2,0.3] | 预览通过 |
| h-chair-seated-hinge-reverse-fly | 坐椅前倾直臂后展 | h-chair-seated-hinge-reverse-fly.js | 10 s：前倾 1.2 / 2 次后展（1.0 开、0.8 停、1.0 合、0.4 歇）/ 坐起 1.2 | [0.5,0.45,1] | 预览通过 |
| h-standing-arm-circles | 站姿直臂绕环 | h-standing-arm-circles.js | 12 s：侧举 1.2 / 向前 3 圈 4.2 / 向后 3 圈 4.2 / 放下 1.2 | [1,0.2,0.55] | 预览通过 |

- 双臂上举提踵：站姿同 b14 站姿 Y 字上举（窄站，文件未改）；上举臂同 b14 上举（胸系 172° 屈 / 8° 外展、掌心相对）；提踵脚模型同 h-calf-raise（脚绕前脚掌转 30°，踝前移 0.18(1−cos)）。
  数值：肘 173–175°；膝 176°（全程直腿）；前脚掌–地 0 mm（最低 −0.1 mm）、逐帧滑移 0.4 mm；脚跟抬高 100 mm；首尾 0 mm；无求解器警告。一轮通过。
- 坐椅前倾直臂前伸：坐姿底座同 b14 坐椅系列（o-seated-sidebend-r3，文件未改）；以髋为轴背直前倾 30°，骨盆根点补偿使髋关节不离椅面；双臂随前倾保持水平前伸。
  数值：肘 173–175°；膝 78°；大腿–椅面 0–1.8 mm；脚–地 0 mm、滑移 0.0 mm；首尾 0 mm；无求解器警告。第二轮通过（第一轮未补偿，前倾时大腿离椅 11 mm）。
- 坐椅前倾直臂后展：同上前倾补偿，前倾 35°；垂臂在膝外侧（外展 25°）→直臂侧展 80°、掌心由内转下；腰段不弯、颈部中立。
  数值：肘 173–174°；膝 78°；大腿–椅面 0–1.9 mm（臀部区最低比椅面低 4 mm，在 ±5 mm 内）；脚–地 0 mm、滑移 0.0 mm；首尾 0 mm；无求解器警告。一轮通过。
- 站姿直臂绕环：站姿同 b14 站姿 Y 字上举；侧举成 T（掌心向下）后手臂方向绕侧向轴画锥，半角由 0 缓入到 30°，向前 3 圈、过 T 后向后 3 圈。
  数值：肘 173–174°；膝 176°；脚–地 0 mm、滑移 0.0 mm；首尾 0 mm；无求解器警告。第二轮通过（第一轮 25° 半角在推荐机位前后幅度不明显，改 30° 并换侧前机位）。
- 共同：检查器 selfClipWorst 报 shin|thigh 81–106 mm（静止帧即有，双腿胶囊互测），为胶囊粗测，按四视角图判定无穿插。
