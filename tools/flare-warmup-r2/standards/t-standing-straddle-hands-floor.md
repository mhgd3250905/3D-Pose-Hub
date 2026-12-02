# t-standing-straddle-hands-floor 站姿分腿俯身双手撑地 — 可量化标准（Flare 练前热身第二版 r2，草稿，开哥待审）

## 动作（开哥 2026-11-26 14:57 定稿）
双脚大幅分开站立，俯身让双手撑地，靠重力下压被动开胯，静态保持 2 分钟；徒手、瑜伽垫，热身用。
catalog 核实（r2-v25 线上 285 个 + r2-v26 新增 5 个）：没有站姿、双手撑地的分腿体前屈。n-wide-fold 是扶椅版（双手在椅面上），n-straddle-fold 是坐姿，
h-close-stance-forward-fold-native 是并脚、手自然下垂，均不能代替。

## 编法（drill-anim/specs/t-standing-straddle-hands-floor.js）
- 新写 spec（n-wide-fold 的帧：面朝 +Z、头 +Y、身体左 = +X；不用椅子）：双脚踝 ±0.62 m（踝间距 124 cm），脚尖朝前；双膝 reach 177°（伸直不锁死）；
  双手掌心平贴垫面（手指 +Z）在脚连线前 38 cm、左右 ±0.21 m，双臂 reach 174°（伸长、不锁死）。
- 求解骨盆高 py 与俯身角 h0，使直腿够到定点双脚、手臂够到定点双手；腰屈 c0 与骨盆后移 pz 给定。
- 8 s 一个循环 = 保持中的一次呼吸：腰屈 16° → 19° → 16°（头只动约 3 mm），手脚全程不动；App 计时 2 分钟。
- V5 手指平贴（v5r2 flat）。

## 自检项（tools/flare-warmup-r2/precision.py，V5 身体上量；阶段时间窗见 actions.json phases）

| id | 检查 | 范围 |
|---|---|---|
| knees | 双膝伸直（膝角） | 170 ..  ° |
| stance | 双脚大幅分开（踝间距） | 110 ..  cm |
| fold | 从髋部俯身（躯干偏离竖直） | 80 ..  ° |
| hands | 双手掌心撑地（手最低点） | -2 .. 4 mm |
| hands_hi | 双手全程撑地（手最低点最大值） |  .. 4 mm |
| feet | 双脚踩实不穿垫（脚最低点） | -2 .. 3 mm |
| feet_hi | 双脚全程踩地（较高一只脚最低点） |  .. 4 mm |
| arms | 手臂伸长（肘角） | 165 ..  ° |
| still_hip | 静态：髋高度变化（呼吸下沉） |  .. 25 mm |
| still_head | 静态：头高度变化 |  .. 40 mm |
| pins | 手脚不滑（最大滑移） |  .. 3 mm |
| self | 自身不穿插（胶囊） | -5 ..  mm |

裆部（crotchfix-v5-r2）：鼓包最大 16.8 mm（< 28 mm）；手与身体 80 mm 内无接近；沙箱 audit.mjs --cf-compare 量。
沙箱结果见 README「沙箱自检结果」。
