# r7 沙箱自检：vid-d-bboy-onehand（Breaking 科普静态姿态 No.6：单手倒立 freeze）

新编静态定格（1 秒循环同一姿态，帧 0 与帧 15 复测：所有数差 0.0）。只出沙箱样帧：不派渲染机、不进 pack、不切指针。流程照双手倒立 / air chair A（spec + 配方 + check-freeze-v7 + 自检 + 交付），新文件全部以 `vid-d-bboy-onehand` 命名，其余文件未改。

- spec `drill-anim/specs/vid-d-bboy-onehand.js`（自带 makePose / makeSpec；骨盆基底 + 世界坐标自由手 + 腿参数化沿用 air chair A，骨盆位置由"右肩关节在右腕正上方、距离 = 臂长"反解）
- 配方 `catalog/production/vid-library-r7/recipes/vid-d-bboy-onehand-{q34,side}.json`（`vid-d-bboy-onehand-gen-recipes.py`，双手倒立 gen-recipes 的拷贝）
- 设计 `vid-d-bboy-onehand-design.mjs`（离线分段质量重心 + 牛顿迭代解 TILT / PITCH，用 spec 自己的 makePose）
- 自检 `vid-d-bboy-onehand-selfcheck.py`（原始输出 `vid-d-bboy-onehand.selfcheck.json`，汇总在 `onehand` 块）；交付 `vid-d-bboy-onehand-deliver.py`；关键点 `vid-d-bboy-onehand.keypoints.json`
- 机位 q34 (-0.62, 0.38, 0.69) / side (0, 0.02, 1)。**取景半径 1.205 m（与 No.5 双手倒立相同，两张同比例）**：No.6 的分腿放得下（alpha 框 q34 顶边 14 px、side 顶边 6 px、右边 19 px，480 px 图）。地面 y = 0，无垫子，透明底，光头 V5 平涂。

## 姿态（选择）
世界坐标：头朝下，胸 / 腹朝 +Z（side 机位一侧），背和手指朝 -Z，身体右侧朝 +X；右腕关节在 x = z = 0。
- **右手（唯一支撑）**：掌平贴（手指离地 -1.8°），五指张开（V5r2 SPREAD 手型），手指朝背侧、拇指在内侧（同双手倒立 / 墙倒立的手向约定），外旋 31.5°（FIN 20；V5 中指比要求再外 ~10°，同双手倒立）。腕关节高 26.5 mm（air chair A 是 29 mm；26.5 让 ≤4 mm 接触片更宽，最低顶点 -1.4 mm，在 -2 mm 地面容差内）。
- **右臂**：锁直，肘 178.4°；肩关节在腕关节正上方（水平偏差 0.1 mm），整臂离竖直 0.0°，前臂离竖直 0.9°；腕背伸 89.0°。
- **身体**：躯干整体向支撑手一侧倾 31.9°（前后 -3.6°，即髋略向手指 / 背侧），左肩比右肩高 31.9°，上臂与躯干 147.6°。这是让重心回到单掌上方必须的侧移：头和左臂都在支撑肩的左侧，只能靠髋 / 腿向右压过去。
- **左臂（自由手）**：向体侧伸出，肘 165.6°（微屈，不锁），高于水平 21.8°（略朝脚的方向），掌朝下五指张开；手最低点离地 858 mm。
- **腿：宽分腿（straddle）**，相对躯干左右各外展 40°、屈髋 10°（微 pike）、外旋 15°，膝 179.2° / 179.2° 伸直，脚背绷直（足与小腿 40.4°）。两腿夹角 78.5°；因为躯干侧倾，左腿接近竖直（离竖直 9.7°）、右腿接近水平（71.5°）。
  - **为什么选分腿**：①单手倒立训练的标准形——宽分腿降低重心、加大左右方向的转动惯量，最好平衡；②两条直腿在 q34 和正侧两个机位都清楚，一眼就是"定格"；③不需要肢体相互接触，没有 figure-4 那种脚 / 膝贴合的穿模风险（air chair B 的前小腿放脚两次压进 49–75 mm）；④屈髋 / 抱膝会把腿收在髋附近，仍然要同样的躯干侧倾，造型反而不如分腿舒展。
- **头**：V5r2 head [-60, 0, -20]（仰头到 V5r2 上限 60°，再向支撑手一侧转 20°），实测仰头 -58.7°，视线低于水平 54.6°，落在离右掌 485 mm 的地面；头最低点离地 335 mm，头与手臂间隙 ≥ 105 mm。

## 1. 重心 vs 右掌支撑多边形
| 项 | 值 |
|---|---|
| 着地部位 | 只有右掌（333 个顶点 ≤ 4 mm）；其余最低：右前臂 37.9 mm、头 334.7 mm |
| **重心投影在多边形内** | **16.5 mm**（帧 15 同）|
| 这个多边形能给出的最大余量 | 16.5 mm（多边形内切最深点；重心已放在这一点上）|
| 多边形 | 面积 30.5 cm²，掌跟到指尖边 ~11 cm，最宽处在掌跟（V5 掌面 ≤ 4 mm 的接触片是一条斜带：掌跟 → 拇指 / 食指根，小指侧翘起 2–5 mm）|
| 重心位置 | 沿手指方向 27 %（0 = 掌跟边，1 = 指尖边），离多边形质心向掌跟 18.9 mm、向小指侧 25.3 mm（最深点在掌跟宽处）|
| 重心高度 | 0.884 m |

重心按 Dempster / Winter 分段质量近似（同 selfcheck-r7.py）。16.5 mm 很小，但这是真实数：单掌、平掌、4 mm 接触片本来就窄（air chair A 单掌 10.0 / 最大 10.5 mm）。试过掌面绕手指轴滚 -8…+15°、腕高 26.5–33 mm：滚动只会让接触片更窄（+10° 只剩 31 个点、最大 11.8 mm；-6° 最大 6.2 mm），压低腕高超过 -2 mm 就算穿地，26.5 mm 是最好的一档。

## 2. 掌接触 / 腕 / 肘
| 项 | 值 |
|---|---|
| ≤4 mm 顶点（掌跟 / 掌指 / 手指）| 333（98 / 211 / 24）|
| 最低点 | -1.4 mm（掌跟；掌指 -1.0、手指 -0.4）|
| 腕背伸（前臂 vs 手）| **89.0°** |
| 前臂离竖直 / 整臂离竖直 | 0.9° / 0.0° |
| 肘 | **178.4°**（锁直；肘扭转 0，肘窝朝胸侧 6.7°）|
| 手指外旋 / 手指离地 | 31.5° / -1.8°（平贴）|

近景（沙箱 hr / hb 两个右手特写视角，不入库）：掌平、五指张开、腕 90°，前臂没有拧糖纸。

## 3. 穿模（网格级 `--mesh-clip` 28 对；正值 = A 的顶点在 B 表面内，tB = 沿 B 的位置）
| 对 | mm | 说明 |
|---|---|---|
| torso>thighL / R | 27.0 @ 0.07 / 23.1 @ 0.07 | 宽分腿的腹股沟根部混合（远端 65 % 无压入）；双手倒立并腿时 7.5 / 6.5 |
| torso>upperArmR / L | 17.7 @ 0.13 / 4.8 @ 0 | 肩根混合，远端无（双手倒立举臂过头是 62–63）|
| thighR>shinR / thighL>shinL / shinR>thighR / shinL>thighL | 3.8 / 4.1 / 0.5 / 0.2 | 直腿膝关节处骨段混合（tB 0 / 1）|
| forearmR>upperArmR / forearmL>upperArmL / upperArmL>forearmL | 4.9 / 4.9 / 0.2 | 肘关节处骨段混合（tB 0.97–0.99 / 0.01）|
| thighL>thighR / thighR>thighL | -13.5 / -20.8 | 两大腿不碰 |
| 其余 15 对 | 全部无交叠 | 腿—手臂、躯干—前臂、两小腿等 |

骨骼胶囊（qa.py 半径）非相邻对的最小间隙 221 mm（右前臂—躯干），没有胶囊交叠。头—手臂间隙 ≥ 105 mm。页面报错 0，posErr 0，求解器无警告。

## 4. 高度（m）
左脚尖 1.974、右脚尖 1.232；脚最低点 左 1.813 / 右 1.173；踝 左 1.853 / 右 1.214；左手最低点 0.858（左腕 0.888）；右肩 0.511；头最低 0.335；重心 0.884。

## 5. 怎么定的
离线设计（`vid-d-bboy-onehand-design.mjs`）+ 浏览器探针（check-freeze-v7，每轮一个浏览器、单帧多变体，串行）4 轮：
- v1：分腿 ±40 / 屈髋 10 或 5 / 非对称 50+30，三种都要躯干侧倾 29–31°；离线重心与实测差 < 4 mm。初版重心已在掌内 2 mm，但 4 mm 接触片很窄，最大只有 10.9 mm。左臂伸到 0.475 m 时肘 157°，改 0.481 m（165.6°）。
- v2：头 -45 → 视线落点离掌 0.97 m；V5r2 头部上限 60°，取 [-60, 0, -20]（落点 0.50 m，比 lat 15 / -15 更近）。掌面滚 +6 / +10 / +15° 接触点降到 38 / 31 / 54，放弃。
- v3 / v4：掌面滚 -2…-8° 配腕高 26.5–33 mm，比较最低点与最大余量，取滚 0°、腕高 26.5 mm（最大 16.5 mm、最低 -1.4 mm）。
- final：把重心放到该多边形最深点（离线目标 + 实测偏差修正），TILT -32.0、PITCH -4.44 → 余量 16.5 mm = 最大值。

## 6. 取舍 / 已知问题
1. **重心余量 16.5 mm**：单掌接触片是窄斜带，已经是这只手能给的最大值；数是真实的，不是放宽算法得来。
2. **躯干侧倾 32°**：为了让头 + 左臂这一侧的质量回到右掌上方，躯干要明显侧倾，所以分腿在世界坐标里不对称（左腿近竖直、右腿近水平）。对称的 V 字需要更大的侧倾（腿的质量更偏左），不采用。
3. **视线**：V5r2 头部最多仰 60°，看不到手边的地面，落点离掌 485 mm（"看支撑手附近的地面"只能做到这样）。
4. **腹股沟 23–27 mm**：宽分腿的根部混合（远端无压入），比并腿大。
5. 右掌最低 -1.4 mm（在 -2 mm 地面容差内），为了加宽接触片。
6. 无垫子 / 无地面阴影；沙箱不装 crotchfix-v5-r2；重心为分段质量近似。

## 复现（沙箱）
```
python3 tools/vid-library-r7/vid-d-bboy-onehand-gen-recipes.py
node tools/vid-library-r7/check-freeze-v7.mjs --recipe catalog/production/vid-library-r7/recipes/vid-d-bboy-onehand-q34.json --frames 0,15 --render 0 --size 480 \
  --view-radius 1.205 --png-dir <dir> --out <dir>/res.json --views "q34:-0.62,0.38,0.69;side:0,0.02,1" \
  --mesh-clip thighL:thighR,thighR:thighL,shinL:shinR,shinR:shinL,torso:thighR,torso:thighL,torso:shinR,torso:shinL,torso:upperArmR,torso:forearmR,torso:upperArmL,torso:forearmL,forearmL:thighL,thighL:forearmL,forearmL:shinL,upperArmL:thighL,forearmR:thighR,thighR:forearmR,upperArmR:thighR,thighR:upperArmR,thighR:shinR,shinR:thighR,thighL:shinL,shinL:thighL,upperArmR:forearmR,forearmR:upperArmR,upperArmL:forearmL,forearmL:upperArmL
python3 tools/vid-library-r7/vid-d-bboy-onehand-selfcheck.py <dir>/res.json 0 > <dir>/selfcheck.json
python3 tools/vid-library-r7/vid-d-bboy-onehand-deliver.py <dir>/res.json <dir>/selfcheck.json <dir> <out> <font.otf>
```
样帧 PNG 不入库（沙箱 `/workspace/work/vidr7/deliv/vid-d-bboy-onehand-{q34,side,preview}.png` + `.keypoints.json`）。
