# t-quadruped-backhand-press 跪姿手背撑地挤压 — 可量化标准（Flare 练前热身 r1，草稿，开哥待审）

## 动作（开哥定稿）
跪姿，双手手背着地（屈腕位）、手指朝向膝盖方向。手腕几乎不动，轻轻向地面方向施压后放松算 1 次，共 10 次。不做前后左右移重。

## 编法（drill-anim/specs/t-quadruped-backhand-press.js）
- 四点支撑同上；双手为 world free 手：手指朝后（-X，指向膝盖）、掌心朝上，手腕在垫上方 21.5 mm（手背平贴垫面，手最低点 ≈0 mm），屈腕约 94°，双臂伸直。
- 「施压」不做移重（开哥明确不做前后左右移重）：画成肩胛推地（shoulders.shift 沿胸前轴 16 mm，V5 v5.scapulaShift 按动作开启，同 t-kneeling-scap-pushup），胸口在原地上抬约 1.6 cm，再放松。手、腕、膝、脚全程不动。
- 8 s 循环 = 2 次（1.2 s 压、0.8 s 停、1.2 s 放、0.8 s）。

## 自检项（tools/flare-warmup-r1/precision.py，V5 身体上量；阶段时间窗见 actions.json phases）

| id | 检查 | 范围 |
|---|---|---|
| locked | 全程手臂伸直（两肘最小角） | 175 ..  ° |
| back_down | 手背贴地不悬空/不穿垫（手最低点） | -2 .. 3 mm |
| back_down_hi | 手背全程贴地（手最低点最大值） |  .. 3 mm |
| palm_up | 掌心朝上＝手背朝下（掌面法线偏离竖直向上，较大者） |  .. 25 ° |
| flexed_lo | 屈腕位（前臂与手背夹角，较小者） | 80 ..  ° |
| flexed_hi | 屈腕不过度（较大者） |  .. 100 ° |
| wrist_still | 手腕几乎不动（屈腕角变化幅度） |  .. 5 ° |
| finger_knee | 手指朝膝盖方向（偏差较大者） |  .. 20 ° |
| press | 施压：肩胛推地、胸口上抬（施压 − 放松，胸廓高度） | 8 .. 25 mm |
| no_shift_fb | 不前后移重（肩相对手腕前后变化幅度） |  .. 1.0 cm |
| no_shift_lr | 不左右移重（肩左右变化幅度） |  .. 0.5 cm |
| pins | 手、膝、脚不动（最大滑移） |  .. 4 mm |
| knees | 膝盖不动（胫骨端点最大滑移） |  .. 4 mm |
| knee_floor | 膝盖贴垫（最低点） | -2 .. 4 mm |
| back_flat | 背保持平直（胸廓相对骨盆屈伸变化幅度） |  .. 8 ° |
| self | 自身不穿插（胶囊） | -5 ..  mm |

裆部（crotchfix-v5-r2，渲染默认开启）：鼓包最大 14.2 mm（< 28 mm），沙箱 tools/legacy-audit-r2/audit.mjs --cf-compare 量。
