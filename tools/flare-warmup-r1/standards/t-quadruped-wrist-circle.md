# t-quadruped-wrist-circle 跪姿撑地上身绕圈（掌心） — 可量化标准（Flare 练前热身 r1，草稿，开哥待审）

## 动作（开哥定稿）
同起始姿势（跪姿四点支撑、掌心着地、手指朝前、手臂伸直），双手固定，上半身带重心画水平圆：一个方向 5 圈再反方向 5 圈。幅度由小到大，手腕持续承重。

## 编法（drill-anim/specs/t-quadruped-wrist-circle.js）
- 四点支撑、手、膝、求解器与 t-quadruped-wrist-shift 相同。
- 肩中心画椭圆（前后半径 7.5 cm、左右 6.5 cm）。前 8 s：先往身体左侧转（俯视逆时针）2 圈，第 1 圈半径从 0 长到满幅；在前沿点减速反向，后 8 s 反方向 2 圈，最后 1 圈缩回中心（循环接缝）。角度用 smoothstep 缓起缓停（平均 4 s 一圈，最快 1.5 倍）。
- App 每方向数 5 圈（动画只示意 2+2 圈）。

## 自检项（tools/flare-warmup-r1/precision.py，V5 身体上量；阶段时间窗见 actions.json phases）

| id | 检查 | 范围 |
|---|---|---|
| locked | 全程手臂伸直（两肘最小角） | 175 ..  ° |
| start_centre | 起止：肩在手腕正上方（水平偏移） |  .. 1.0 cm |
| fwd | 圆的前沿：肩超过手腕 | 6 .. 9 cm |
| back | 圆的后沿：肩退到手腕后方 | -9 .. -6 cm |
| left | 圆的左沿：肩移向左手 | 5 .. 8 cm |
| right | 圆的右沿：肩移向右手 | -8 .. -5 cm |
| grow | 幅度由小到大（第 1 圈前半最大偏移 − 第 2 圈最大偏移 < 0） |  .. -3 cm |
| full | 第 2 圈整圈满幅（最小偏移） | 5.5 ..  cm |
| pins | 手、膝、脚不动（最大滑移） |  .. 4 mm |
| knees | 膝盖不动（胫骨端点最大滑移） |  .. 4 mm |
| hand_floor | 手掌贴地不悬空/不穿垫（手最低点） | -2 .. 3 mm |
| palm_flat | 掌心平贴地面（手骨掌面法线偏离竖直，较大者） |  .. 5 ° |
| finger_fwd | 手指朝前、略外转（外转角最小） | 0 ..  ° |
| finger_fwd_hi | 外转不超过 20°（外转角最大） |  .. 20 ° |
| knee_floor | 膝盖贴垫（最低点） | -2 .. 4 mm |
| back_flat | 背保持平直（胸廓相对骨盆屈伸变化幅度） |  .. 8 ° |
| self | 自身不穿插（胶囊） | -5 ..  mm |

裆部（crotchfix-v5-r2，渲染默认开启）：鼓包最大 16.3 mm（< 28 mm），沙箱 tools/legacy-audit-r2/audit.mjs --cf-compare 量。
