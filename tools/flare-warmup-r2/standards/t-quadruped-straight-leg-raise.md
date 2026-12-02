# t-quadruped-straight-leg-raise 四足直腿后上抬 — 可量化标准（Flare 练前热身第二版 r2，草稿，开哥待审）

## 动作（开哥 2026-11-26 14:57 定稿）
跪姿四点支撑，一条腿伸直向后，再往后上方抬起后放下；每侧 10 次；徒手、瑜伽垫，热身用（慢、幅度适中）。
不是弹力带版 glute-max-B、不是屈膝驴踢 h-donkey-kick、不是鸟狗式 w-bird-dog（不抬手）。

## 编法（drill-anim/specs/t-quadruped-straight-leg-raise.js）
- 身体沿用 glute-max-B.js（import，原文件不改；线上 glute-max-B 用的 -bf1 只改了弹力带端点）：h-catcow-quad 四点支撑帧（头 +X、面朝下、身体左 = -Z），
  双手掌心平贴在肩下、双臂伸直，左膝和左脚尖着垫；右腿全程伸直（膝 ~178°），绕求解出的右髋走圆弧。
- 改动：去掉弹力带（2 个 band 道具）；热身慢速：8 s 两次，每次 0.2 s 脚尖点垫 → 1.4 s 抬起 → 0.7 s 顶端 → 1.5 s 放下 → 0.2 s；
  顶端 = 直腿高于髋线 12°（腰不塌）；起落 = 低于髋线 12.15°（V5 上脚尖贴垫，原 11.62° 悬空 8.5 mm）；
  支撑膝点 +2.5 mm（V5 膝贴垫，原 -2.4 mm 微穿）；双臂 reach 权重 1 → 20 并放开骨盆绕脊柱微转 h1（原右肘被拉到 171.8°，现两侧 178.5°）；
  V5 手指平贴（v5r2 flat，同 r1 跪撑热身）；高亮右侧臀大肌。
- 动画为右腿，App 镜像做左侧（文字稿 startingSide: right）。

## 自检项（tools/flare-warmup-r2/precision.py，V5 身体上量；阶段时间窗见 actions.json phases）

| id | 检查 | 范围 |
|---|---|---|
| leg_straight | 工作腿全程伸直（右膝角） | 170 ..  ° |
| lift_top | 顶端：直腿抬到略高于髋（髋→踝仰角） | 5 .. 20 ° |
| lift_rest | 起落：脚尖轻点垫面（右脚最低点） | -2 .. 15 mm |
| foot_no_clip | 工作脚不穿垫 | -2 ..  mm |
| lift_range | 抬起幅度（仰角变化） | 18 .. 35 ° |
| elbows | 双臂伸直（肘角） | 175 ..  ° |
| hands | 双手掌心贴垫（手最低点） | -2 .. 4 mm |
| hands_hi | 双手不离垫（手最低点最大值） |  .. 4 mm |
| knee_down | 支撑膝贴垫（左小腿/膝最低点） | -2 .. 6 mm |
| knee_down_hi | 支撑膝全程不离垫 |  .. 6 mm |
| hips_square | 骨盆不翻转（髋线倾斜变化） |  .. 8 ° |
| no_arch | 腰不过度塌（躯干相对骨盆伸展） | -15 ..  ° |
| hand_pin | 双手不滑（最大滑移） |  .. 3 mm |
| knee_pin | 支撑膝不滑（最大滑移） |  .. 5 mm |
| slow | 慢速：抬起/放下 10%→90% 用时 | 0.7 ..  s |
| self | 自身不穿插（胶囊） | -5 ..  mm |

裆部（crotchfix-v5-r2，渲染默认开启）：鼓包最大 11.7 mm（< 28 mm）；手与身体 80 mm 内无接近；沙箱 tools/legacy-audit-r2/audit.mjs --cf-compare 量。
沙箱结果见 README「沙箱自检结果」。
