# fitness-b12 · Pose-Hub 健身动作第十二批（Hark 份，沙盒草稿，2026-12-04）

Hark 沙盒草稿：只出低分辨率预览（480px / 10 fps），未推送、未上传、未切指针、未合 main。人体 `training-human-v3-armfix/0.1.0-r2`，V5 外观。
未改 `drill-anim/models/current-approved-look.json` pinnedSources 中任何文件、未改 `drill-anim/page/props.js` 与检查工具（`tools/thomas-sup/check-b3.mjs`）。配方 `reviewed/releaseEligible=false`。
候选来源：`candidates-r8.md` 前 4 个（其余 4 个留给 qua/Anti）。

| id | 中文名 | spec | 时长 / 节奏 | 推荐机位 dir | 状态 |
|---|---|---|---|---|---|
| h-bear-rock-back | 熊式悬膝前后摇 | h-bear-rock-back.js | 5 s：0.5 静 / 1.5 后摇 / 1.0 停 / 1.5 前移 / 0.5 静 | [0.35,0.25,1] | 预览通过 |
| h-bear-foot-lift | 熊式交替抬脚 | h-bear-foot-lift.js | 5 s，每侧 2.5 s：0.4 静 / 0.6 抬 / 0.8 停 / 0.6 落；先右后左 | [0.35,0.25,1] | 预览通过 |
| h-sumo-squat-calf-raise | 马步提踵 | h-sumo-squat-calf-raise.js | 11 s：下蹲 1.6 / 2 次提踵（0.9 起、1.0 停、0.9 落）/ 起身 1.6 | [0.45,0.22,1] | 预览通过 |
| h-toprock-back-step-slow | Toprock 后撤点步慢练 | h-toprock-back-step-slow.js | 4 s，每侧 2 s：0.6 后撤 / 0.5 点地停 / 0.6 收回；先右后左 | [0.7,0.18,1] | 预览通过 |

- 熊式前后摇：底座 h-bear-plank-r4 / h-bear-shoulder-tap（文件未改，复制设定）。膝中点钉住悬空，肩目标后移 15 cm、降 3 cm，骨盆随之后移 10.7 cm 以上。
  数值：肘 178–179°（直臂全程）；膝 52–72°；膝悬空 shin 最低 35 mm；手–垫 −4.8/−3.9 mm，脚尖 −4 mm（双脚 lift 2 mm，底座原为 −6 mm）；手脚逐帧位移 0.0 mm；首尾 0 mm。
- 熊式交替抬脚：同底座；抬起脚 lift 7 cm（脚尖最高 151 mm），保持勾脚角。数值：肘 178–179°；手 0.0 mm 滑移；支撑脚 −4 mm、0.0 mm 滑移；首尾 0 mm。
  偏差：抬脚时同侧膝中点被拉后 3.4 cm（钉点与腿长冲突，膝仍悬空、髋不晃）。
- 马步提踵：底座 h-horse-stance（b1，文件未改，复制设定）。脚掌点固定，脚踝点 = 脚掌点 − L·cos(pitch)·朝向（b9/b11 toprock 脚模型），提踵 26°；求解器保膝角 84°，骨盆随脚跟升高。
  站立时双臂外展加 8° 离开大腿。数值：膝 177°（站立伸直）/ 84°（马步）；脚–地 −0.1 mm；脚掌点逐帧位移 ≤0.9 mm；首尾 0 mm；无求解器警告。
- Toprock 后撤点步：底座 b11 h-uprock-jerk-slow 脚模型（文件未改，复制改写）。撤步脚后移 30 cm、脚掌落地抬跟 32°、抬脚弧 5 cm；骨盆后移 6 cm、降 2 cm，髋随撤步侧转 10°，双臂由胸前护手位张开。
  数值：膝 112–155°（软膝动作，无伸直相位）；脚–地 0 mm；着地脚趾关节逐帧位移 ≤3.9 mm（抬跟转动所致）；首尾 0 mm；无求解器警告。护手位双手不相碰。
- 共同：检查器 selfClipWorst 报 shinR|thighL 47 mm（熊式底座静止帧即有）、forearm|torso 101–120 mm（站姿手臂离身，四视角图上无穿模），为胶囊粗测，按图判定无穿插。
  熊式两个的 solverWarn 为「躯干位置已限制以保持锁定手掌」，与 b10 底座相同。颈部中立、头胸刚性沿用底座。
