# r7 沙箱自检：vid-d-baby-freeze（Breaking baby freeze，右侧着地，静态）

量测都在渲染机要画的 V5 身体上（`check-freeze.mjs`，配方 `vr7-baby-freeze-q34`，帧 0；帧 15 复测数字相同，差 ≤ 0.1 mm）；数字由 `selfcheck-r7.py` 算出，原始输出 `selfcheck-r7.json`。沙箱 480 预览，地面 y = 0（无垫子），4 mm 内算接触。

## 支撑与接触
| 项 | 数值 |
|---|---|
| 左掌（掌根 / 掌指 / 手指最低点，4 mm 内顶点数） | 1.1 / 0.7 / 1.1 mm（51 / 142 / 15），共 208 个贴地顶点，最低 0.7 mm（不穿地不悬空） |
| 右掌（同上） | 1.1 / 1.5 / 2.1 mm（56 / 123 / 10），共 189 个，最低 1.1 mm |
| 腕背伸（前臂轴与掌指方向夹角） | 左 90.4°（前臂离竖直 6.1°）、右 91.7°（7.7°）；掌指方向离水平 -1.8° |
| 前臂扭转（V5，wristfix 沿前臂分散） | 左 +0.8°、右 -50.1°；肘部扭转 0° / 0°（alignBendPlanes，肘纯铰链）；腕部网格半径比 0.86（与 v11 WGS 撑地手相同基线） |
| 肘角 | 左 100°、右 63° |
| 头侧接触 | 最低 **-0.4 mm**（压入 0.4 mm，< 2 mm 容差），4 mm 内 110 个顶点；接触中心在头骨坐标 (-0.070, 0.123, 0.043) m（右 7 cm、上、前 4 cm）= 右额角 / 右颞侧 |
| 右肘—右侧腹 | V5 肘部顶点与躯干顶点最近 **1.5 mm**，径向压入 **1.2 mm**，4 mm 内肘部顶点 13 个；接触点在骨盆坐标 (-0.137, 0.149, 0.126) m = 右侧、骨盆关节上方 15 cm、前 12.6 cm（髋关节上方约 20 cm 的侧腹前侧，见取舍 1） |
| 全身最低点 | 头 -0.4 mm；其次左掌 0.7、右掌 1.1；其余部位都 ≥ 40 mm（前臂 40 / 40.5、躯干 64、右上臂 75 mm） |
| 非支撑部位着地 | 无（只有双手 + 头在 4 mm 内） |
| 双脚离地 | 右脚 372 mm、左脚 377 mm；右小腿 174 mm、左小腿 275 mm；膝角右 55° / 左 55° |

## 重心
- 分段质量模型（Dempster / Winter 比例，头 8.1 % 以 V5 头部顶点中心计）：重心 (-0.089, 0.329, -0.103) m，离地 0.33 m。
- 支撑多边形 = 双手 + 头 4 mm 内顶点的凸包（XZ），接触中心：左掌 (-0.335, 0.091)、右掌 (-0.039, -0.167)、头 (-0.504, -0.064)。
- **重心地面投影在多边形内，离最近边 50.6 mm**（最近边 = 两手连线，即向后翻的方向）。

## 穿模（网格级，`--mesh-clip`，正值 = A 的顶点在 B 表面内）
| 对 | 最深 | 说明 |
|---|---|---|
| thighL>thighR / thighR>thighL | -0.6 / -0.4 mm | 两大腿贴住（叠腿接触，不穿） |
| forearmR>thighR / upperArmR>thighR / thighR>forearmR | -8.6 / -12.8 / -24.2 mm | 右大腿与右臂不碰 |
| shinL>shinR、shinL>thighR、thighL>shinR | -73 / -52 / -161 mm | 不碰 |
| upperArmL>thighL、forearmL↔upperArmR | -89 / -262 mm | 不碰 |
| torso>upperArmR / torso>upperArmL（上臂远端 65 %） | 31.9 / 37.4 mm | 腋下 / 肩部蒙皮混合区；v11 WGS 已验收平板帧同量为 31.6 / 32.6 mm |
| torso>thighR / torso>thighL（远端 65 %） | 7.5 / 67.2 mm | 髋深屈时腹股沟皮肤混合；v11 WGS 弓步帧 48–99 mm |
| shinR>thighR / shinL>thighL（膝窝） | 61.9 / 65.9 mm | 膝深屈（55°）小腿后侧与大腿后侧压在一起；v11 WGS P5（膝 60°）49.8 mm |
| torso>forearmR / torso>forearmL | -51 / -112 mm | 不碰 |
- 胶囊自穿（qa.py 半径）报 forearmR|torso 重叠，是右肘顶腹的设定接触（spec allowContact）。
- 求解器告警 0 帧，页面报错 0。

用到的 `--mesh-clip` 对：`thighL:thighR,thighR:thighL,shinL:shinR,shinR:shinL,shinL:thighR,thighL:shinR,forearmR:thighR,upperArmR:thighR,thighR:forearmR,thighR:upperArmR,forearmL:thighL,thighL:forearmL,upperArmL:thighL,forearmL:shinL,shinL:forearmL,upperArmR:forearmL,forearmL:upperArmR,torso:upperArmR,torso:forearmR,torso:upperArmL,torso:forearmL,torso:thighR,torso:thighL,thighR:shinR,shinR:thighR,thighL:shinL,shinL:thighL`

## 取舍 / 已知问题
1. **肘顶的位置**：V5 上臂 0.257 m，从肩够不到髋关节 / 髂前上棘高度；肘落在右侧腹前侧、髂嵴上方（髋关节上方约 20 cm），靠腰部右侧屈 20.5° + 前屈 21.5° 把侧腹卷到肘上。默认按「腹侧」交付；要顶到更低的髋前侧需更大的躯干卷曲或换臂长比例。
2. **侧身 55° 而不是完全侧躺**：胸口朝左下。完全侧躺（70–90°）时竖直的右前臂需要肩外旋约 90°（肘扭转 / 糖纸风险），55° 时约 45°。
3. **颈部侧屈 -38°**（左耳向左肩，相对躯干）：躯干头端下倾时，只有把头顶抬起来，右额角 / 颞侧才会是头的最低点；-38° 接近常人颈侧屈上限（约 45°）。
4. **手指外旋**：右手指向前外 50°、左手 30°。手指正前时右前臂需约 100° 旋前（超过自然范围）；现右前臂仍带 -50° 扭转（wristfix 沿前臂分散），近景看腕部平顺、无凹陷 / 糖纸。
5. **alignBendPlanes 开启**（仅本 spec）：肘、膝按纯铰链摆，肘部扭转 0；不影响其他动作。
6. 关节蒙皮混合区的「穿模」数值（腋下、腹股沟、膝窝）与 v11 已验收动作同量级，480 预览看不出；膝窝 62–66 mm 略高于 v11 P5（50 mm），因膝更屈（55°）。
7. **无垫子、无地面阴影**（spec v5.groundShadow false），透明底上人物悬空；预览拼图侧视图画了地面线、支撑范围和重心投影。如需垫子 / 阴影可加。
8. 两机位样帧用同一取景半径（同比例），但不是渲染机配方的取景：配方 `fitTimeline` 每机位各自取景，正式渲染若要同比例需在合成时统一取景。沙箱检查不装渲染机默认的 crotchfix-v5-r2（裆部权重补丁），正式渲染裆部皮肤可能略有不同。
9. 重心为分段质量近似（V5 大头按常人 8.1 % 计）；安全余量 50.6 mm 在向后（两手连线）方向。
10. 左右腿叠放靠大腿贴住（0.4–0.6 mm 间隙）；两小腿分开约 7 cm，没有「小腿压小腿」。
