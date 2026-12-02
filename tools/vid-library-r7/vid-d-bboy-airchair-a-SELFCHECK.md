# r7 沙箱自检：vid-d-bboy-airchair-a（Breaking 科普静态定格 No.3：经典 air chair A 版）

新编静态定格（1 秒循环同一姿态，帧 0 与帧 15 复测：所有数差 ≤ 0.1 mm）。只出沙箱样帧：不派渲染机、不进 pack、不切指针。流程照 baby freeze v7（spec + 配方 + check-freeze-v7 + 自检 + 交付），新文件全部以 `vid-d-bboy-airchair-a` 命名，其余文件未改。

- spec `drill-anim/specs/vid-d-bboy-airchair-a.js`（makePose / makeSpec 由 -v5.js 改写：左手悬空，头不着地，腰部弯曲用骨盆系 [屈, 侧屈, 旋]）
- 配方 `catalog/production/vid-library-r7/recipes/vid-d-bboy-airchair-a-{q34,side}.json`（`vid-d-bboy-airchair-a-gen-recipes.py`，gen-recipes-v7.py 的拷贝）
- 离线解算 `vid-d-bboy-airchair-a-design.py`；自检 `vid-d-bboy-airchair-a-selfcheck.py`（原始输出 `vid-d-bboy-airchair-a.selfcheck.json`）；交付 `vid-d-bboy-airchair-a-deliver.py`；关键点 `vid-d-bboy-airchair-a.keypoints.json`
- 机位 q34 (-0.62, 0.38, 0.69) / side (0, 0.02, 1)，取景半径 **1.01155 m**（同 baby freeze v7，没改，没有裁切）。地面 y = 0，无垫子，透明底，光头 V5 平涂。

## 姿态（b-boy 选择）
世界坐标：头朝 -X、右侧朝下、身体前侧朝 +Z / 上（朝两个机位），右腕关节在原点。
- **支撑**：只有右手。掌平贴，手指朝 -Z（向背后、远离身体前侧 = "out / away"），腕关节高 29 mm，正在肘下方（前臂离竖直 2.1°）。
- **右臂**：肘 90.0°，上臂沿体侧（与躯干线夹 14.7°），肘尖顶在右侧腰、髂嵴上方（骨盆系高度 0.155 m，在 L3 与 T12 之间偏下，髋关节上方 0.20 m）。
- **身体**：骨盆前侧朝上 52°（侧上方），头端抬高 4.9°（"后仰"），腰右侧屈 21.8°（右侧腰压到肘上）+ 屈 5°；头后仰 10°、向天转 25°，脸朝上 73°。头离地 0.276 m。
- **左臂**：自由，伸向头侧后上方（与地面 37°，肘 154°），平衡 + 造型。
- **双腿 A 版 椅子形**：屈髋 85.9° / 85.9°，膝夹角 90.0° / 90.0°；两大腿平行（夹角 0.7°）、皮肤贴住（-0.1 / -0.3 mm，不穿）；大腿朝上前（离地 51°），小腿朝脚端近水平略下垂（-6° / -10°），双脚离地 0.56 m 以上。

## 1. 重心 vs 右掌接触多边形
| 项 | 值 |
|---|---|
| 着地部位 | 只有右掌（190 个顶点 ≤ 4 mm，最低 1.1 mm）；其余最低：右前臂 40 mm、躯干 214 mm、右大腿 219 mm、头 275.5 mm、左手 747 mm |
| 接触多边形 | 面积 19.5 cm²；沿手指 -6.6…68.8 mm、横向 -16.3…88.1 mm（以腕关节为原点，+ = 拇指侧）；掌跟 57 / 掌指 123 / 手指 10 个顶点 ≤ 4 mm |
| **重心投影在多边形内** | **10.0 mm**（帧 15 同）|
| 这个多边形能给的最大余量 | 10.5 mm（切比雪夫中心，重心离它 3.5 mm）|
| 重心高度 | 0.423 m |

余量天生小：单掌接触多边形最窄处只有约 2 cm 宽（手掌两侧边缘 4 mm 内的顶点少）。重心按 Dempster / Winter 分段质量近似（selfcheck-r7.py）。

## 2. 腕 / 掌
腕背伸 **88.7°**；前臂离竖直 2.1°；手指方向 (0.24, 0, -0.97)，离地 -1.8°（平贴）；腕部扭转（手相对前臂）42.1°，腕网格最小半径比 0.86；肘扭转 0。

## 3. 右肘—右侧腰
皮肤最近 **2.4 mm**，最深压入 **0.8 mm**，**13 个肘部顶点在躯干皮肤 4 mm 内**（贴上、不深压）；肘 90.0°；接触点骨盆系 (-0.153, 0.155, 0.023)：右侧腰正侧、髂嵴上方。

## 4. 穿模（网格级 `--mesh-clip`；正值 = A 的顶点在 B 表面内，tB = 沿 B 的位置，mmBeyond35 = B 远端 65 % 内最大值）
| 对 | mm | 说明 |
|---|---|---|
| **torso>upperArmR** | **65.1 @ tB 0.29（远端 39.4）** | 右上臂沿体侧压进腋下 / 背阔肌皮肤；limb-into-torso 59.8 mm @ 躯干 69 %。肘要顶腰、上臂只能贴着体侧，hub 无肩胛下沉，躯干皮肤不会被挤开。两个机位里大部分被躯干挡住（右侧朝下） |
| torso>thighL / torso>thighR | 64.5 @ 0.19 / 63.1 @ 0.15 | 屈髋 86° 的腹股沟混合区（远端 35 % 以外 -46.8 / -39.5，不碰）|
| torso>upperArmL | 49.6 @ 0.13 | 左腋下混合区 |
| 膝窝 thighR>shinR / shinR>thighR / thighL>shinL / shinL>thighL | 28.6 / 28.1 / 27.9 / 26.9 | 膝 90° 的正常屈膝挤压 |
| thighR>thighL / thighL>thighR | -0.1 / -0.3 | 两大腿皮肤相贴，不穿 |
| 其余 32 对（腿—腿、腿—臂、臂—臂、躯干—小腿 / 前臂）| 全部 < 0（最近 shin—shin -37 mm、torso>forearmR -43.8）| |

求解器告警 0 帧，页面报错 0，posErr 0。

## 5. 高度（m）
头关节 0.381、头最低点 0.276；骨盆 0.347；右肩关节 0.251、右肘关节 0.257；膝 右 0.602 / 左 0.705；踝 0.562 / 0.629；脚尖 0.674 / 0.735；左手 0.777。

## 6. 怎么解的
`vid-d-bboy-airchair-a-design.py`：同 spec 的刚体数学 + hub 两骨 IK + V5 头部标定（calib-head.json）+ 分段重心；从一次沙箱探针（`check-freeze-v7.mjs --mesh-dump`）取 V5 躯干皮肤（骨盆系）和右掌接触面（手系）。约束：肘关节 = 右侧腰皮肤 + 32.5 mm（肘部皮肤半径），|右肩−肘| = 上臂长，前臂与上臂垂直（肘 90°）、腕高 29 mm，腕背伸 90°，重心投影 = 接触面中心；软目标 ROLL≈140、前臂竖直、左臂方向。浏览器实测 4 轮（a0 起始 / b1 / c3 两种滚转 / d4 三种肘位），定稿按实测：
- ROLL 126（侧屈 12.6°）：重心余量 11.0 mm，但脸只朝上约 60°、大腿更多朝镜头，"脸朝上"读不出来；没用。
- 肘位往背侧 35°：肘压入 39.6 mm、上臂入体 95.6 mm；往腹侧 -20°：变化不大（上臂入体 60.6 mm），身体又侧回去。都没用。
- 肘部皮肤半径 31 / 34 / 32.5 mm：压入 6.4 / 0.9 / 0.8 mm、≤4 mm 顶点 33 / 10 / 13；取 32.5。

## 7. 取舍 / 已知问题
1. **右上臂压进体侧 65 mm（远端 39 mm）**：上臂贴体侧顶腰的代价，换肘位或侧屈都降不下来（见第 6 节）；右侧朝下，两个机位基本看不到。
2. **腰右侧屈 22°**：上臂长度只够让肘落在腰侧（髂嵴上方）而不是髋骨上，要靠侧屈把右侧腰"缩"到肘上；属 b-boy air chair 的正常收腹侧屈。
3. **重心余量 10.0 mm**：已接近这个掌印能给的上限 10.5 mm。
4. **手指朝背后 (-Z)**：取"远离身体"的理解；腕部扭转 42°、腕网格最小半径比 0.86（轻微收细）。
5. 小腿近水平（略下垂 6–10°），不是竖直下垂：躯干近水平时，膝 90° 的"侧放椅子"就是这样；side 机位里大腿部分朝镜头（身体前侧朝 +Z / 上）。
6. 左肘 154°（不是完全伸直），读作伸展的造型手。
7. 无垫子 / 无地面阴影；沙箱不装 crotchfix-v5-r2；重心为分段质量近似；alignBendPlanes 只在本 spec 生效。

## 复现（沙箱）
```
python3 tools/vid-library-r7/vid-d-bboy-airchair-a-gen-recipes.py
node tools/vid-library-r7/check-freeze-v7.mjs --recipe catalog/production/vid-library-r7/recipes/vid-d-bboy-airchair-a-q34.json --frames 0,15 --render 0 --size 480 \
  --view-radius 1.01155 --png-dir <dir> --mesh-dump <dir>/mesh --out <dir>/res.json --views "q34:-0.62,0.38,0.69;side:0,0.02,1" \
  --mesh-clip thighL:thighR,thighR:thighL,shinL:shinR,shinR:shinL,thighL:shinR,shinR:thighL,shinL:thighR,thighR:shinL,thighR:shinR,shinR:thighR,thighL:shinL,shinL:thighL,torso:thighR,torso:thighL,torso:shinR,torso:shinL,torso:upperArmR,torso:forearmR,torso:upperArmL,torso:forearmL,forearmR:thighR,thighR:forearmR,upperArmR:thighR,thighR:upperArmR,shinR:forearmR,forearmR:shinR,forearmL:thighL,thighL:forearmL,upperArmL:thighL,thighL:upperArmL,forearmL:shinL,shinL:forearmL,upperArmL:shinL,forearmL:thighR,thighR:forearmL,forearmL:shinR,shinR:forearmL,forearmL:upperArmR,upperArmR:forearmL,upperArmL:upperArmR
python3 tools/vid-library-r7/vid-d-bboy-airchair-a-selfcheck.py <dir>/res.json 0 > <dir>/selfcheck.json
python3 tools/vid-library-r7/vid-d-bboy-airchair-a-deliver.py <dir>/res.json <dir>/selfcheck.json <dir> <out> <font.otf>
```
样帧 PNG 不入库（沙箱 `/workspace/work/vidr7/deliv/vid-d-bboy-airchair-a-{q34,side,preview}.png` + `.keypoints.json`）。
