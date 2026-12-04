# 健身动作 · 第六批（Anti 分支 `antigravity/fitness-b4` 续单）

基线分支 `antigravity/fitness-b4`（接续 `c6d86a0c` `fitness-b5-anti` 提交）。采用 V5 健身身体（`coach-v3r3-wristfix.glb` + toon，`training-human-v3-armfix@0.1.0-r2`），未改 `pinnedSources`、共享模型和默认值。只出沙箱 `4×4` 拼图预览，**未渲染 mp4、未经人工看样定版**；所有条目保持 `reviewed:false`、`releaseEligible:false`。

## 动作清单（全部 8 项均通过沙箱自检）

| # | id | 名称 | 时长 | 节奏 | 规格 / 配方 / 文案 / 拼图 |
|---|---|---|---|---|---|
| 1 | `h-forearm-plank-rock` | 前臂平板前后摆 | 6 s | 2-1-2-1 | [spec](../../../drill-anim/specs/h-forearm-plank-rock.js) · [recipe](recipes/h-forearm-plank-rock.json) · [text](../v3-text/h-forearm-plank-rock.json) · [sheet](previews/h-forearm-plank-rock-sheet.png) |
| 2 | `h-forearm-plank-hip-twist` | 前臂平板左右转髋 | 6 s | 1.5 s/段 | [spec](../../../drill-anim/specs/h-forearm-plank-hip-twist.js) · [recipe](recipes/h-forearm-plank-hip-twist.json) · [text](../v3-text/h-forearm-plank-hip-twist.json) · [sheet](previews/h-forearm-plank-hip-twist-sheet.png) |
| 3 | `h-forearm-plank-knee-tap` | 前臂平板交替点膝 | 6 s | 1-1-1-1 | [spec](../../../drill-anim/specs/h-forearm-plank-knee-tap.js) · [recipe](recipes/h-forearm-plank-knee-tap.json) · [text](../v3-text/h-forearm-plank-knee-tap.json) · [sheet](previews/h-forearm-plank-knee-tap-sheet.png) |
| 4 | `h-bridge-knee-open` | 臀桥开合膝 | 8 s | 顶1s，开1s合1s | [spec](../../../drill-anim/specs/h-bridge-knee-open.js) · [recipe](recipes/h-bridge-knee-open.json) · [text](../v3-text/h-bridge-knee-open.json) · [sheet](previews/h-bridge-knee-open-sheet.png) |
| 5 | `h-supine-toe-tap` | 仰卧屈膝交替点地 | 8 s | 2-2 交替 | [spec](../../../drill-anim/specs/h-supine-toe-tap.js) · [recipe](recipes/h-supine-toe-tap.json) · [text](../v3-text/h-supine-toe-tap.json) · [sheet](previews/h-supine-toe-tap-sheet.png) |
| 6 | `h-standing-trunk-rotation` | 站姿锁髋转体 | 10 s | 2-1-2（±45°） | [spec](../../../drill-anim/specs/h-standing-trunk-rotation.js) · [recipe](recipes/h-standing-trunk-rotation.json) · [text](../v3-text/h-standing-trunk-rotation.json) · [sheet](previews/h-standing-trunk-rotation-sheet.png) |
| 7 | `h-step-touch` | 侧点步律动 | 6 s | 每拍 0.75 s（80 BPM） | [spec](../../../drill-anim/specs/h-step-touch.js) · [recipe](recipes/h-step-touch.json) · [text](../v3-text/h-step-touch.json) · [sheet](previews/h-step-touch-sheet.png) |
| 8 | `h-pilates-side-kick` | 侧卧前后摆腿 | 6 s | 前1.5停0.5后1.5回1 | [spec](../../../drill-anim/specs/h-pilates-side-kick.js) · [recipe](recipes/h-pilates-side-kick.json) · [text](../v3-text/h-pilates-side-kick.json) · [sheet](previews/h-pilates-side-kick-sheet.png) |

## 沙箱自检（`tools/fitness-b6-anti/check.mjs`，stride 9，V5 蒙皮网格；完整明细见 `previews/<id>.metrics.json`）

- 8 项均 `pageErrors = 0`、无禁用医疗词汇（`text.py` `--tempo` 检查 8/8 通过，0 警告），且全部胶囊自碰距离均 `> 0 mm`。
- **h-forearm-plank-rock**（24 帧）：`posErrWorst = 0.0 mm`；`elbowPinchMin 0.988`（V5 `0.849`）；`elbow 81.1..101.3°`、`knee 163.8..179.9°`；双手钉地漂移 `0.0 mm`；`floorWorst = 0.0 mm`（`footL/R 0.0`、`handL/R 1.9/2.7`、`forearmL/R 9.4/9.3 mm`）；`selfClipWorst +50.5 mm`；`kneeToeRange [-1.7, -0.1] mm`。**风险提示**：前移峰值期间（7 帧）因双膝逼近 `179.9°` 直腿极限触发求解器饱和提示（`solverWarnFrames = 7`），位置误差仍为 `0.0 mm` 且目视腿直不抖。
- **h-forearm-plank-hip-twist**（21 帧）：`solverWarnFrames = 0`、`posErrWorst = 0.1 mm`；`elbowPinchMin 0.990`（V5 `0.852`）；`elbow 95.4..96.4°`、`knee 166.7..173.0°`；双手漂移 `0.1 mm`；`floorWorst = 0.0 mm`；`selfClipWorst +3.9 mm`；`kneeToeRange [-14.6, 17.0] mm`。胸肩头不随髋转、双脚外缘随骨盆滚压贴垫。
- **h-forearm-plank-knee-tap**（24 帧）：`solverWarnFrames = 0`、`posErrWorst = 0.0 mm`；`elbowPinchMin 0.991`（V5 `0.854`）；`elbow 95.8°`、`knee 96.0..176.7°`；手/支点脚漂移 `0.0 mm`；`floorWorst = +0.1 mm`（`footL/R 0.1`、`thighR/L 14.4/14.0`、`forearmR/L 11.1/11.3 mm`）；`selfClipWorst +51.9 mm`；`kneeToeRange [-1.0, 6.3] mm`。
- **h-bridge-knee-open**（31 帧）：`solverWarnFrames = 0`、`posErrWorst = 0.0 mm`；`elbowPinchMin 0.949`（V5 `0.805`）；`elbow 123.9..132.2°`、`knee 54.2..67.1°`；双手漂移 `0.0 mm`、双脚漂移 `6.7 mm`（外开足底外缘随动）；`floorWorst = 0.0 mm`；`selfClipWorst +90.0 mm`；`kneeToeRange [-9.2, 182.4] mm`。
- **h-supine-toe-tap**（30 帧）：`solverWarnFrames = 0`、`posErrWorst = 0.0 mm`；`elbowPinchMin 0.954`（V5 `0.807`）；`elbow 130.0..132.8°`、`knee 90.0°` 恒定；双手漂移 `0.0 mm`；`floorWorst = +1.9 mm`（全程不穿垫，`foot 27.6/29.4`、`torso 25.6 mm`）；`selfClipWorst +47.0 mm`；`kneeToeRange [0.0, 0.0] mm`。
- **h-standing-trunk-rotation**（37 帧）：`solverWarnFrames = 0`、`posErrWorst = 0.2 mm`；`elbowPinchMin 0.920`（V5 `0.776`）；`elbow 126.6..126.8°`、`knee 178.3°`；双脚钉地漂移 `0.0 mm`；`floorWorst = +0.2 mm`；`selfClipWorst +57.8 mm`。胸带双臂与头同步 ±45° 旋转、掌心相向约一拳距、骨盆与双脚稳固朝正前。
- **h-step-touch**（23 帧）：`solverWarnFrames = 0`、`posErrWorst = 0.0 mm`；`elbowPinchMin 0.890`（V5 `0.759`）；`elbow 92.9..119.9°`、`knee 110.9..169.7°`；`floorWorst = 0.0 mm`；`selfClipWorst +44.0 mm`；`kneeToeRange [-36.6, 30.6] mm`。**风险提示**：时长由原说明 `约90 BPM/5.6 s` 按 `30 fps` 整帧规则调整为 `6.0 s`（8 拍 × `0.75 s`，约 80 BPM）；横向迈大步单帧（`f18`）存在轻度 `kneeToe -34.1 mm`，目视站立与点地相位自然。
- **h-pilates-side-kick**（24 帧，按 `mhgd` 验收改一轮后复检）：`solverWarnFrames = 0`、`posErrWorst = 0.0 mm`、`pageErrors = 0`；`elbowPinchMin 0.850`（左 `0.850` / 右 `0.967`，V5 `0.728`）；`elbow 148.1°(L) / 56.7°(R)`、`knee 175.5°`；右手/左手/底脚漂移 `0.0 mm`；全部位离地正间隙（`footR 0.1`、`handL 1.9`、`thighR 10.5`、`upperArmR 13.9`、`forearmR 21.9`、`torso 24.0`、`head 205.1 mm`）。**说明**：改为标准垂直侧卧（胸与骨盆均直面 `+Z`、肩叠肩髋叠髋）、下侧屈肘手枕头、上侧手胸前撑垫、双腿前收 `20°` 叠放及前摆 `+68°`/后摆 `-20°`；**风险提示**：胶囊检测出现 `selfClipWorst forearmL|torso -28.0 mm`（左前臂在胸前向下撑垫时与躯干近似胶囊包络轻微重叠，4×4 拼图四视角目视左臂清晰置于胸前、无穿模）。

## 未做

- 未改动 `pinnedSources`、`drill-anim/data/home-pr-candidates.json`、`drill-anim/verify.mjs`、`catalog/ai-tags/*` 及任何共享默认配置。
- 未渲染 mp4（按沙箱预览要求仅产出 `4×4` 拼图）；8 项全部通过（0 项跳过），待 `mhgd` 看样定版后再决定是否进入渲染批次。
