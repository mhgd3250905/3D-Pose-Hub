# fitness-b14 · Pose-Hub 健身动作第十四批（Hark 份，沙盒草稿，2026-12-04）

Hark 沙盒草稿：只出低分辨率预览（480px / 10 fps），未推送、未上传、未切指针、未合 main。人体 `training-human-v3-armfix/0.1.0-r2`，V5 外观。
未改 `drill-anim/models/current-approved-look.json` pinnedSources 中任何文件、未改 `drill-anim/page/props.js` 与检查工具（`tools/thomas-sup/check-b3.mjs`）。配方 `reviewed/releaseEligible=false`。
候选来源：`candidates-r9.md` 余下两个徒手（#5、#6）+ `candidates-r10.md` 最稳两个（#1、#2，其余 4 个留给 qua/Anti）。

| id | 中文名 | spec | 时长 / 节奏 | 推荐机位 dir | 状态 |
|---|---|---|---|---|---|
| h-horse-stance-overhead-reach | 马步双臂上举 | h-horse-stance-overhead-reach.js | 11 s：下蹲 1.6 / 2 次上举（1.0 上、0.8 停、1.0 下、0.4 歇）/ 起身 1.6 | [0.6,0.2,1] | 预览通过 |
| h-chair-seated-arm-opener | 坐椅双臂开合 | h-chair-seated-arm-opener.js | 9 s：前平举 1.0 / 2 次开合（1.0 开、0.8 停、1.0 合、0.4 歇）/ 放下 0.8 | [0.35,0.3,1] | 预览通过 |
| h-chair-seated-overhead-reach | 坐椅双臂上举 | h-chair-seated-overhead-reach.js | 9 s：前平举 1.0 / 2 次上举（1.0 上、0.8 停、1.0 下、0.4 歇）/ 放下 0.8 | [0.6,0.2,1] | 预览通过 |
| h-standing-y-raise | 站姿 Y 字上举 | h-standing-y-raise.js | 8 s：2 次（1.2 上、0.8 停、1.2 下、0.4 歇） | [0.45,0.15,1] | 预览通过 |

- 马步双臂上举：底座 h-horse-stance（文件未改，复制设定，同 b13 马步双臂开合）；上举臂同 b13 侧屈上举臂（胸系 172° 屈 / 8° 外展、掌心相对）；上举时躯干前倾由 12° 减到 6°，不后仰。
  数值：肘 173–175°（全程直臂）；膝 177°（站立）/ 84°（马步）；脚–地 0 mm、逐帧滑移 0.0 mm；首尾 0 mm；无求解器警告。一轮通过。
- 坐椅双臂开合：坐姿底座复制 o-seated-sidebend-r3（文件未改）：骨盆 [0,0.52,0.02]、椅高 0.389 m、双脚距 0.28 m；垂臂（15° 屈 / 25° 外展，手在椅外侧）→前平举→水平外展 80° 成一字、掌心转前。
  数值：肘 173–174°；膝 78°（坐姿恒定）；大腿–椅面 0 mm（大腿最低 389.4 mm = 椅面高）；脚–地 0 mm、滑移 0.0 mm；首尾 0 mm；无求解器警告。一轮通过。
- 坐椅双臂上举：同上坐姿底座 + 马步双臂上举的上举臂；躯干直立不后仰。
  数值：肘 173–175°；膝 78°；大腿–椅面 0 mm；脚–地 0 mm、滑移 0.0 mm；首尾 0 mm；无求解器警告。一轮通过。
- 站姿 Y 字上举：h-horse-stance 站立相位改窄站（双脚 ±0.11 m、外转 6°、膝 176°）；直臂由体侧经前方上举到 Y（胸系 157° 屈 / 36° 外展、掌心相对）。
  数值：肘 173–175°；膝 176°（全程站直）；脚–地 0 mm、滑移 0.0 mm；首尾 0 mm；无求解器警告。一轮通过。
- 共同：检查器 selfClipWorst 报 forearm|torso、shin|thigh 81–108 mm（静止帧即有，坐姿为双腿胶囊互测），为胶囊粗测，按四视角图判定无穿插。
