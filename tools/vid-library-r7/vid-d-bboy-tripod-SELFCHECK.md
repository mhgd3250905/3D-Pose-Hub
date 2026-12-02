# r7 沙箱自检：vid-d-bboy-tripod（Breaking 科普静态姿态 No.2：三角支撑 tripod freeze，收腿）

静态定格（1 秒循环同一姿态，帧 0 与帧 15 逐值相同），只出沙箱样帧：不派渲染机、不进线上 pack、不改任何已有文件。baby freeze 的文件（spec / 配方 / 工具 / 自检）全部未改；本姿态的文件都以 `vid-d-bboy-tripod` 开头（共用的 `README.md` 没动，避免与并行的其他姿态冲突）。

## 文件
| 文件 | 作用 |
|---|---|
| `drill-anim/specs/vid-d-bboy-tripod.js` | spec：从 `vid-d-baby-freeze-v5.js` 导入 makePose / makeSpec（未改），只换旋钮；覆盖 QA allowContact（膝—同侧上臂） |
| `catalog/production/vid-library-r7/recipes/vid-d-bboy-tripod-{q34,side}.json` | 配方（`vid-d-bboy-tripod-gen-recipes.py` 生成，= gen-recipes-v7.py 的拷贝：v11 WGS 配方骨架、无垫子；sampledOnly，四个审核标志 false） |
| `tools/vid-library-r7/vid-d-bboy-tripod-design.py` | 离线解算（同 spec 的刚体数学 + V5 头部顶点 calib-head.json）：P / PITCH / 腰屈 / 头，使前臂长度够到肘、上臂长度够到肩、头最低顶点 -0.5 mm、头接触点落在头顶—发际线之间、头到两掌连线 0.33 m、髋到膝目标 = 大腿长；再解两腿 |
| `tools/vid-library-r7/vid-d-bboy-tripod-selfcheck.py` | 自检：selfcheck-r7.py（重心 / 支撑多边形 / 腕 / 着地 / 网格穿插）+ 三角、头接触位置、肘 / 腕、膝—上臂、髋高、脚高、全部 mesh-clip |
| `tools/vid-library-r7/vid-d-bboy-tripod-deliver.py` | 交付：两机位透明 PNG、keypoints、预览拼图（支撑三角 + 接触中心 + 重心、髋高、中文数字） |
| `tools/vid-library-r7/vid-d-bboy-tripod.selfcheck.json` / `vid-d-bboy-tripod.keypoints.json` | 帧 0 自检原始输出 / 关键点（q34 / side，另含 front 自检机位关键点） |

## 复现（沙箱）
```
python3 tools/vid-library-r7/vid-d-bboy-tripod-gen-recipes.py
node tools/vid-library-r7/check-freeze-v7.mjs --recipe catalog/production/vid-library-r7/recipes/vid-d-bboy-tripod-q34.json --frames 0,15 --render 0 --size 480 \
  --view-radius 1.01155 --png-dir <dir> --mesh-dump <dir>/mesh --out <dir>/res.json --mesh-clip <下面 28 对> \
  --views "q34:-0.62,0.38,0.69;side:0,0.02,1;front:-1,0.05,0"
python3 tools/vid-library-r7/vid-d-bboy-tripod-selfcheck.py <dir>/res.json 0 > <dir>/sc0.json
python3 tools/vid-library-r7/vid-d-bboy-tripod-deliver.py <dir>/res.json <dir>/sc0.json <dir> <out> <font.otf>
```
meshpairs：`thighL:upperArmL,upperArmL:thighL,thighR:upperArmR,upperArmR:thighR,shinL:upperArmL,upperArmL:shinL,shinR:upperArmR,upperArmR:shinR,thighL:forearmL,forearmL:thighL,thighR:forearmR,forearmR:thighR,torso:thighL,torso:thighR,torso:shinL,torso:shinR,torso:upperArmL,torso:upperArmR,torso:forearmL,torso:forearmR,thighL:shinL,shinL:thighL,thighR:shinR,shinR:thighR,thighL:thighR,thighR:thighL,shinL:shinR,shinR:shinL`（脚不能作 B，torso:foot 报错，故未列；脚离地 0.52 m、离躯干 > 96 mm，见 `into`）。

## 姿态与坐标
地面 y = 0（无垫子）。身体倒立，前侧 / 脸 / 双手朝 -X（YAW 180），身体左侧 = -Z；左右对称（z = 0）。side 机位 (0, 0.02, 1) 看到右侧轮廓；q34 (-0.62, 0.38, 0.69) 从斜上方看正面 / 脸 / 膝搭臂。机位和取景半径 1.01155 m 与 baby freeze v7 相同（没改；整个姿态在框内）。front (-1, 0.05, 0) 只是自检机位，不交付。

## 数字（帧 0；帧 15 逐值相同，网格穿插差 0.0 mm）
| 项 | 值 |
|---|---|
| **重心投影在支撑三角内** | **121.1 mm**（重心高 0.462 m，世界 (-0.175, 0.462, 0)） |
| 支撑三角（地面接触中心） | 头 (-0.002, 0)，左掌 (-0.317, -0.225)，右掌 (-0.315, 0.221)；边长 头—左掌 0.388 / 头—右掌 0.383 / 两掌 0.446 m |
| 手在头前方 | 头到两掌连线 **0.314 m**（到两腕 0.268 m）；两掌中心距 0.446 m（两肩关节 0.376 m，约肩宽） |
| **头接触** | 156 个顶点在 4 mm 内，最低 -0.6 mm；接触中心在头骨坐标 (0.000, 0.158, 0.083) m = 头顶往前 **27.6°**（0° = 头顶，这个头约 45–50° 是发际线）：头顶—前额发际线之间，正中 |
| **双掌** | 平贴：4 mm 内 L 206 / R 189 个顶点，最低 0.7 / 1.1 mm（掌根、指根、手指都在 4 mm 内）；手指朝前（-X）外旋 15° |
| **腕背伸** | L / R **102.8°**（前臂与手指夹角，90° = 前臂垂直于手掌） |
| 前臂离竖直 | 15.3°（肘在腕的前上方，靠手指一侧） |
| 肘角 | **96.3°**；肘尖朝后（远离头）cos 0.89；上臂离水平 20.8°（肩高于肘） |
| **膝—上臂** | 网格最近 L shinL>upperArmL 1.6 / upperArmL>shinL 0.2 mm，R 0.6 / -0.3 mm（膝贴在上臂上，≤ 1.6 mm）；大腿—上臂 -16.6…-27.3（不碰）；膝关节在上臂上、距肘 51 mm（上臂 257 mm），从臂轴看朝上 0.86 / 朝外 0.39 = 上臂后外侧 |
| **髋高** | 髋关节 **0.717 m**，骨盆 0.688 m；髋投影在支撑三角内 94.7 mm、距三角重心 31 mm；躯干轴离竖直 16.7° |
| 屈髋 / 膝 | 屈髋 103.6°（大腿对骨盆下轴）；膝夹角 50°（L / R） |
| 脚 | 离地：脚最低顶点 0.517 m，踝 0.561 m，脚尖 0.519 m；脚尖绷（PF 40）；两脚分开约 0.4 m，向头一侧折回 |
| 非支撑部位着地 | 无（最低：前臂 43.5 mm、上臂 212 mm、躯干 257 mm） |
| 求解器告警 / 页面报错 | 0 / 0；V5 脊柱 fitSpine 拟合成功（a 1 / b 0.907，残差 0） |

## 穿模（网格 `--mesh-clip`，正值 = A 的顶点在 B 表面内；tB = 在 B 骨上的位置，远端 = tB 35 % 以外）
| 对 | 最深 | tB | 远端最深 | 说明 |
|---|---|---|---|---|
| **torso>thighL / torso>thighR（大腿根入腹）** | **80.7 / 74.2** | 0.04 / 0.03 | **25.6 / 26.0** | 屈髋 104° + 腰屈 56° 时腹股沟与大腿根混合区的蒙皮挤压；远端 26 mm 是腹部贴在大腿前侧（两机位都被大腿挡住） |
| torso>upperArmL / R（腋下） | 57.8 / 53.8 | 0.18 | -48.7 / -49.3 | 上臂根部混合区，远端不碰 |
| shinL>thighL / shinR>thighR（膝窝） | 61.8 / 61.3 | 0.88 / 0.85 | 同 | 膝夹角 50° 的正常屈膝挤压 |
| thighL>shinL / thighR>shinR | 56.2 / 58.9 | 0.16 / 0.15 | 1.8 / 2.8 | 同上（膝窝） |
| torso>shinL / torso>shinR（小腿—背） | 0.0 / -0.5 | 0.5 | 同 | 小腿中段贴着背侧边缘（径向 into 量法 shinL / R 3.3 / 2.5 mm @ 64 %） |
| 膝—上臂 | ≤ 1.6 | | | 接触（见上） |
| thighL>thighR / thighR>thighL | -41.7 / -55.7 | | | 不碰 |
| shinL>shinR | -288 | | | 不碰 |
| 腿—前臂 | 无接近 | | | 不碰 |
| torso>forearm | -162 | | | 不碰 |

## 怎么选的 / 取舍
1. **前臂离竖直 15°，不是 0°**。这个模型的前臂（肘—腕 0.228 m）比头顶—肩关节（倒立时 0.33–0.36 m）短很多：前臂完全竖直时肘高只有 0.257 m，肩比肘高约 0.10 m，肘角只能做到 110–112°（离线解算，头到两掌 0.33–0.35 m）。让肘在腕的前上方（靠手指一侧）倾 14–15°，肘角降到 96°，腕背伸 103°。这是「肘约 90°」与「前臂近竖直」之间的折中。
2. **腰屈 56°（圆背 / 收臀）**。髋关节要低到大腿长度够得到肘上方的膝点（膝在 0.33–0.36 m 高），躯干必须前屈；直背时髋在 0.79 m，大腿差 9.7 cm 够不着。代价：大腿根入腹 74–81 mm（根部），远端 26 mm。髋仍高叠在三角上方（0.717 m，投影在三角内 95 mm）。
3. **头接触在头顶往前 28°**（头顶与发际线之间），颈后伸 44°（v5r2 head 屈 -43.8°）。再往发际线（45°+）移需要颈后伸 > 50° 或躯干更斜，肩随之更低、手更远（> 0.4 m），没采用。
4. **小腿折向头一侧、两脚分开约 0.4 m**（膝夹角 50°，髋旋转参数 -158）。小腿竖直朝上与大腿几乎平行（不可能）；朝前（手的方向）会把脚伸到手外、重心前移；朝背侧时两脚并拢会穿过背部（实测 torso>shin 29–37 mm），所以两脚略分开，小腿中段贴着背侧边缘（0 mm）。
5. **手距**：两腕 z ±0.165（两掌中心 0.446 m，约肩宽）。腕 ±0.19 时两掌 0.50 m 偏宽，收窄后重解（膝点随上臂内移重解）。
6. 手指朝前（远离头）外旋 15°，与 b-boy tripod 的常见手型一致；左右手 4 mm 内顶点数 206 / 189 的差来自 V5 左右手网格与腕修正（baby freeze v7 同样 200 / 188）。
7. 迭代：离线解算 + 浏览器 5 轮探针（膝离臂轴偏移 × 髋旋转 × 膝屈 × 手距，共 20 个候选），选膝—上臂网格最近 ≤ 1.6 mm、小腿不入背、两掌约肩宽的那个。
8. 其余同 baby freeze：无垫子 / 无地面阴影；沙箱不装 crotchfix-v5-r2；重心为分段质量近似。
