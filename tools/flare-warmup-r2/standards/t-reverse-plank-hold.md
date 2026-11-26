# t-reverse-plank-hold 直腿后撑静态（反向平板） — 可量化标准（Flare 练前热身第二版 r2，草稿，开哥待审）

## 动作（开哥 2026-11-26 14:57 定稿）
坐地、双手撑在身后、双腿伸直，抬臀让身体成一直线并保持，30 秒；徒手、瑜伽垫，热身用。
不是 erectors-A（反复抬落髋，8 s 两次）。

## 编法（drill-anim/specs/t-reverse-plank-hold.js）
- 身体沿用 erectors-A-r3.js（import，原文件不改；= 线上 erectors-A）：双手掌心平贴在肩下、手指朝脚、双臂伸直（r3 整臂外旋，肘部不拧），
  脚跟着垫、双腿伸直；时间轴 lift 全程 = 1（肩—髋—脚跟一直线），整个 8 s 循环都在顶端保持；App 计时 30 秒。
- V5 手指平贴（v5r2 flat）；高亮竖脊肌、臀大肌、腘绳肌，常亮。

## 自检项（tools/flare-warmup-r2/precision.py，V5 身体上量；阶段时间窗见 actions.json phases）

| id | 检查 | 范围 |
|---|---|---|
| elbows | 双臂伸直（肘角） | 170 ..  ° |
| knees | 双腿伸直（膝角） | 170 ..  ° |
| line | 肩—髋—脚跟一直线（髋偏离连线） | -30 .. 30 mm |
| line_hi | 不顶髋过高（髋偏离连线最大值） |  .. 30 mm |
| line_deg | 身体直线（胸—髋—踝夹角） | 168 ..  ° |
| hands | 双手掌心贴垫（手最低点） | -2 .. 4 mm |
| hands_hi | 双手全程贴垫 |  .. 4 mm |
| heels | 脚跟着地不穿垫（脚最低点） | -2 .. 4 mm |
| heels_hi | 双脚跟全程着地 |  .. 4 mm |
| seat | 臀部离垫（躯干最低点） | 80 ..  mm |
| still | 静态保持：髋不动（髋偏离变化） |  .. 3 mm |
| pins | 手脚不滑（最大滑移） |  .. 3 mm |
| self | 自身不穿插（胶囊） | -5 ..  mm |

裆部（crotchfix-v5-r2）：鼓包最大 2.9 mm（< 28 mm）；手与身体 80 mm 内无接近；沙箱 audit.mjs --cf-compare 量。
沙箱结果见 README「沙箱自检结果」。
