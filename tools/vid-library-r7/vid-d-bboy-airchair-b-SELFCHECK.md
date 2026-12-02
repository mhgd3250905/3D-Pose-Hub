# r7 沙箱自检：vid-d-bboy-airchair-b（Breaking 科普静态定格 No.4：air chair B 版 = 开腿 4 字版）

新编静态定格（1 秒循环同一姿态，帧 0 与帧 15 复测：所有 mm 数差 0.0）。只出沙箱样帧：不派渲染机、不进 pack、不切指针。流程照 air chair A（spec + 配方 + check-freeze-v7 + 自检 + 交付），新文件全部以 `vid-d-bboy-airchair-b` 命名，A 和其余文件未改。

- spec `drill-anim/specs/vid-d-bboy-airchair-b.js`（A 的 makePose / makeSpec 拷贝；探针变量名 `__acbVariants`；只改 BF 与 qa.allowContact）
- 配方 `catalog/production/vid-library-r7/recipes/vid-d-bboy-airchair-b-{q34,side}.json`（`vid-d-bboy-airchair-b-gen-recipes.py`）
- 离线解算 `vid-d-bboy-airchair-b-design.py`（直接 import A 的解算器，另加 4 字腿解算）；自检 `vid-d-bboy-airchair-b-selfcheck.py`（= A 的自检 + `figure4` 块，原始输出 `vid-d-bboy-airchair-b.selfcheck.json`）；交付 `vid-d-bboy-airchair-b-deliver.py`；关键点 `vid-d-bboy-airchair-b.keypoints.json`
- 机位 q34 (-0.62, 0.38, 0.69) / side (0, 0.02, 1)，取景半径 **1.01155 m**（同 baby freeze v7 / air chair A，没改，没有裁切）。地面 y = 0，无垫子，透明底，光头 V5 平涂。

## 姿态（B 和 A 的区别）
世界坐标同 A：头朝 -X、右侧朝下、身体前侧朝 +Z / 上，右腕关节在原点。
- **支撑 / 右臂 / 头**：同 A 的做法。只有右掌着地，掌平贴，手指朝 -Z；肘 90°，肘尖顶右侧腰（髂嵴上方）；头后仰 10°、向天转 25°。
- **身体**：骨盆前侧朝上 48.7°，躯干头端抬高 1.5°，腰右侧屈 28.0°（A 21.8°）。长左腿把重心推向脚端，解算器加大侧屈、减小滚转（ROLL 138.0，A 141.5），把重心拉回掌上。脸朝上 68.0°。
- **左腿（上）**：伸直，膝 176.9°；屈髋 45 + 外展 28（spec 参数），整条腿斜向上、远离身体（离地 36.2°，偏离身体长轴 14.9°）。
- **右腿（下）**：弯曲，膝夹角 73.9°；屈髋 76，外旋 45（spec 参数）。膝朝前上，小腿从左膝下面穿过，右脚勾在左膝后侧（踝关节离左膝关节 111 mm，正好在左腿 50 % 处 = 膝的位置）→ 4 字。
- **左臂**：向头侧伸长（离地 14°，肘 154°），给长左腿做配重。A 的左臂是往后上方 37°。
- 剪影跟 A 明显不同：A 是两条腿并拢折成「椅子」，B 是一条长斜线加一个三角。

## 1. 重心 vs 右掌接触多边形
| 项 | 值 |
|---|---|
| 着地部位 | 只有右掌：190 个顶点 ≤ 4 mm，最低 1.1 mm。其余部位最低：右前臂 38.7 mm、躯干 202 mm、头 240 mm、右大腿 242 mm |
| 接触多边形 | 面积 22.0 cm²；沿手指 -8.2…68.8 mm、横向 -14.6…88.1 mm（腕关节为原点）|
| **重心投影在多边形内** | **11.9 mm**（帧 15 相同）|
| 这个多边形能给的最大余量 | 12.1 mm（切比雪夫中心，重心离它 0.5 mm）|
| 重心高度 | 0.421 m |

重心按 Dempster / Winter 分段质量近似（selfcheck-r7.py）。

## 2. 腕 / 掌
- 腕背伸 **87.2°**，前臂离竖直 6.2°。
- 手指方向 (0.24, 0, -0.97)，离地 -1.8°（平贴）。
- 掌跟 / 掌指 / 手指最低 1.1 / 1.5 / 2.1 mm，各有 57 / 123 / 10 个顶点 ≤ 4 mm。
- 手相对前臂扭转 53.8°（A 42.1°）；腕网格最小半径比 0.86（同 A）。

## 3. 右肘—右侧腰
- 皮肤最近 **0.9 mm**，最深压入 **4.6 mm**，**38 个肘部顶点在 4 mm 内**。
- 肘 90.0°。
- 接触点在骨盆系 (-0.157, 0.142, 0.016)：右侧腰正侧、髂嵴上方。

## 4. 穿模（网格级 `--mesh-clip`；正值 = A 的顶点在 B 表面内）
| 对 | mm | 说明 |
|---|---|---|
| **torso>upperArmR** | **65.5 @ tB 0.29（远端 42.5）** | 同 A：上臂贴体侧顶腰，hub 没有肩胛下沉；右侧朝下，两个机位大部分看不到 |
| torso>upperArmL | 54.4 @ 0.13 | 左腋下混合区（A 49.6）|
| shinR>thighR / thighR>shinR | 39.8 / 39.4 | 右膝窝：膝夹角 74° 的屈膝挤压（A 90° 时 28）|
| torso>thighR / torso>thighL | 32.6 / 16.7 | 腹股沟混合区（A 63 / 65）|
| thighL>shinL / shinL>thighL | 3.8 / 0.8 | 左膝伸直的混合区 |
| **thighL>shinR / shinR>thighL** | **0.1 / 0.1** | 右小腿贴着左膝下方：皮肤相贴，没有穿进去 |
| thighL>thighR / thighR>thighL | -4.9 / -5.6 | 两条大腿根不碰 |
| **右脚 ↔ 左腿**（自检算，check-freeze 没有脚区）| 离左小腿 **18.7 mm**、离左大腿 **19.3 mm**；最深 -17.3 / -19.5 mm；10 mm 内 0 个顶点 | 右脚在左膝后侧（左腿 49–50 % 处），不穿 |
| 其余各对 | 全部 < 0 | 腿—臂、臂—臂、躯干—小腿 / 前臂都不碰 |

求解器告警 0 帧，页面报错 0，posErr 0。

## 5. 高度（m）
- 头：关节 0.353，最低点 0.240。骨盆 0.362。右肩关节 0.234，右肘关节 0.256。
- 膝：右 0.566 / 左 0.649。踝：右 0.573 / 左 0.890。
- **脚（皮肤最低点）：右 0.503 / 左 0.851**。脚尖：右 0.682 / 左 1.013。
- 左手 0.602。

## 6. 怎么解的
1. 先用和 A 一样的身体跑一次探针（`--mesh-dump`），标定躯干皮肤和掌印。
2. 左腿固定为 [45, 3, -28, 0]。
3. 右腿在骨盆系里解：踝靠近左膝、和左膝在同一高度；右小腿和右脚离左腿要留够距离。
4. 用 A 的最小二乘把身体重新平衡到掌上，重心目标 = 掌印的切比雪夫中心（手系 12.5 / 8.5 mm）。
5. 浏览器实测 5 轮：
   - p1：右脚放在左小腿**前面**（朝镜头一侧），右脚压进左小腿 57.8 mm。
   - p3：再试一次前面放法，让开 85 mm 轴距，还是压进 49–75 mm。鞋比估算大，左小腿前面放不下。**连续两次同样的问题，放弃这个方向。**
   - p2：右脚改放**左膝后侧**，脚不穿了（离皮肤 14–15 mm），但右小腿压进左大腿 17.6–30.3 mm。
   - p4：给右小腿加让距，不再穿，但右脚离左腿 29–41 mm，太远，读不出「脚在膝旁」。
   - p5：取中间值。定稿 = p5 第 0 帧：小腿和左膝皮肤相贴（0.1 mm），右脚离左腿 18.7 mm。

复现定稿 knobs：
```
python3 tools/vid-library-r7/vid-d-bboy-airchair-b-design.py <calib res.json> <calib mesh.json> '<BF with LEG_R [76.3,106.1,0.9,-45]>' '{"KEEP_LEGS":1,"COM_IN":[0.0125,0.0085]}'
```
标定探针 = 早一版 B 身体的帧 0。

## 7. 取舍 / 已知问题
1. **右脚在左膝后侧，不在前面**：放前面会和左小腿 / 鞋穿模，试了两次。两个机位里都只露出右鞋，挂在左腿下面。4 字主要靠「右大腿朝前上 + 右小腿横过左膝下面」读出来。
2. **右髋外旋 45°**：这是解算器的上限，是右小腿能横过左膝下面的原因。在正常活动范围的上端。
3. **右上臂压进体侧 65.5 mm**：同 A，是上臂顶腰的代价。
4. **右膝窝 39.8 mm**：膝夹角 74°，比 A 的 90° 屈得更深。
5. **腰右侧屈 28°**（A 22°）：长左腿把重心推向脚端，靠侧屈拉回来。重心余量 11.9 mm，已经接近这个掌印的上限 12.1 mm。
6. 手相对前臂扭转 53.8°（A 42°），腕网格最小半径比 0.86，和 A 一样轻微收细。
7. 无垫子 / 无地面阴影；沙箱不装 crotchfix-v5-r2；重心为分段质量近似。

## 复现（沙箱）
```
python3 tools/vid-library-r7/vid-d-bboy-airchair-b-gen-recipes.py
node tools/vid-library-r7/check-freeze-v7.mjs --recipe catalog/production/vid-library-r7/recipes/vid-d-bboy-airchair-b-q34.json --frames 0,15 --render 0 --size 480 \
  --view-radius 1.01155 --png-dir <dir> --mesh-dump <dir>/mesh --out <dir>/res.json --views "q34:-0.62,0.38,0.69;side:0,0.02,1" \
  --mesh-clip thighL:thighR,thighR:thighL,shinL:shinR,shinR:shinL,thighL:shinR,shinR:thighL,shinL:thighR,thighR:shinL,thighR:shinR,shinR:thighR,thighL:shinL,shinL:thighL,torso:thighR,torso:thighL,torso:shinR,torso:shinL,torso:upperArmR,torso:forearmR,torso:upperArmL,torso:forearmL,forearmR:thighR,thighR:forearmR,upperArmR:thighR,thighR:upperArmR,shinR:forearmR,forearmR:shinR,forearmL:thighL,thighL:forearmL,upperArmL:thighL,thighL:upperArmL,forearmL:shinL,shinL:forearmL,upperArmL:shinL,forearmL:thighR,thighR:forearmL,forearmL:upperArmR,upperArmR:forearmL,upperArmL:upperArmR
python3 tools/vid-library-r7/vid-d-bboy-airchair-b-selfcheck.py <dir>/res.json 0 <dir>/mesh/0000-mesh.json > <dir>/selfcheck.json
python3 tools/vid-library-r7/vid-d-bboy-airchair-b-deliver.py <dir>/res.json <dir>/selfcheck.json <dir> <out> <font.otf>
```
样帧 PNG 不入库（沙箱 `/workspace/work/vidr7/deliv/vid-d-bboy-airchair-b-{q34,side,preview}.png` + `.keypoints.json`）。
