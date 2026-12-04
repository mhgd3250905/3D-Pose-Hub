# fitness-b16 · Pose-Hub 健身动作第十六批（Hark 份，沙盒草稿，2026-12-04）

Hark 沙盒草稿：只出低分辨率预览（480px / 10 fps），未推送、未上传、未切指针、未合 main。人体 `training-human-v3-armfix/0.1.0-r2`，V5 外观。
未改 `drill-anim/models/current-approved-look.json` pinnedSources 中任何文件、未改 `drill-anim/page/props.js` 与检查工具（`tools/thomas-sup/check-b3.mjs`）。配方 `reviewed/releaseEligible=false`。
候选来源：`candidates-r11.md` #5、#6 + `candidates-r12.md` 最稳两个（#1、#2，其余 4 个留给 qua/Anti）。

| id | 中文名 | spec | 时长 / 节奏 | 推荐机位 dir | 状态 |
|---|---|---|---|---|---|
| h-toprock-charleston-step-slow | Toprock 查尔斯顿步慢练 | h-toprock-charleston-step-slow.js | 8 s，每点 2 s（0.6 出 / 0.5 停 / 0.6 回）：右前点 / 左后点 / 左前点 / 右后点 | [0.9,0.2,0.7] | 预览通过 |
| h-supine-bent-knee-fallout | 仰卧屈膝单腿外倒（开胯） | h-supine-bent-knee-fallout.js | 10 s，每侧 5 s：0.5 歇 / 1.5 外倒 / 1.0 停 / 1.5 收回 / 0.5 歇 | [1,0.55,0.12] | 预览通过 |
| h-chair-seated-toe-raise | 坐椅勾脚尖 | h-chair-seated-toe-raise.js | 7 s：2 次（1.0 勾、0.8 停、1.0 放、0.4 歇） | [1,0.12,0.45] | 预览通过 |
| h-supine-overhead-arm-raise | 仰卧直臂上举过头 | h-supine-overhead-arm-raise.js | 7 s：0.5 歇 / 2.2 上举过头 / 1.0 停 / 2.2 放回 / 1.1 歇 | [0.3,0.5,1] | 预览通过 |

- 查尔斯顿步：底座 b12 后撤点步 / b13 侧点步的脚模型与护手↔张开手臂（文件未改，复制改写）。前点 30 cm、后点 30 cm，前脚掌着地抬跟 32°，抬脚弧 5 cm；骨盆移向支撑脚 2 cm；髋随点地脚转 10°、胸反向 0.7 倍。
  数值：膝 113–155°（软膝动作，无伸直相位）；肘 88–132°（护手位，无伸直相位）；脚–地 0 mm、着地最低点逐帧位移 0.0 mm、趾关节 ≤3.9 mm；首尾 0 mm；无求解器警告。一轮通过。
- 仰卧屈膝单腿外倒：仰卧底座取 h-supine-cross-knee-press（文件未改），双手掌心贴垫放体侧（同 h-supine-heel-slide 手型）；膝极点绕髋–踝连线向外转 50°，脚滚到外缘 18°，踝点外移使外缘不动；骨盆不转。
  数值：膝 67°（全程屈膝）；肘 155°（手放垫上）；手–垫 4.7/4.9 mm、躯干 −3.6、头 4.2、前臂 −4.5/−2.6 mm；脚外缘着地点移动 ≤5 mm；膝外移 276 mm；首尾 0 mm；无求解器警告。第二轮通过（第一轮躯干入垫 8 mm、手悬 15 mm，调骨盆高度/腰角/手间隙后通过）。
- 坐椅勾脚尖：坐姿底座同 b15 坐椅系列（文件未改），双臂直臂自然垂于椅侧；脚绕脚跟上勾 30°，踝点后移使脚跟不动。
  数值：肘 174°；膝 72–78°；脚跟–地 0 mm、着地点移动 ≤3 mm；脚尖抬高 100 mm；首尾 0 mm；无求解器警告。一轮通过。
- 仰卧直臂上举过头：同 b16 仰卧外倒底座；双臂胸系 −8° → 178° 屈 / 8° 外展，掌心起始朝下贴垫、上举前 30% 转为相对；头后停在离垫约 4.4 cm。
  数值：肘 173–175°；膝 67°；手–垫 3.3/4.1 mm（起止）、滑移 0.0 mm；脚–垫 0 mm、0.0 mm；首尾 0 mm；无求解器警告。第二轮通过（第一轮掌心相对时手入垫 39 mm、过头离垫 10 cm）。
- 共同：检查器 selfClipWorst 报 forearm|torso、shin|thigh 胶囊粗测 67–120 mm（静止帧即有），按四视角图判定无穿插。仰卧两动作前臂/上臂离垫 13–21 mm（手为接触点）。
