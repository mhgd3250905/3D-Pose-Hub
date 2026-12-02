# h-tabletop-fingers-out 桌面式后撑抬髋（手指朝外） — 可量化标准（手指朝外变体 r1，草稿，开哥待审）

## 动作（开哥 2026-11-26 19:07 提出、19:10 确认做成变体）
h-tabletop 的新 id 变体，原动作（spec h-tabletop-r4.js、配方 remaining219-r1/recipes/h-tabletop.json）一字不改。
唯一改动：撑在身后的双手各绕手腕（竖直轴）向外转约 90°，手指朝身体两侧（左手指向左外、右手指向右外）；掌根仍在原位置（腕点不变）、
掌心全贴垫、手臂伸直不锁死。身体轨迹、时间（8 s 两次）、剂量、高亮、文字/语音与原动作完全相同。

## 编法（drill-anim/specs/h-tabletop-fingers-out.js）
import h-tabletop-r4.js（不改），只把 `pose.base.hands.left.finger` 从 [1,0]（朝脚 +X）改为 [0,-1]（左外 -Z）、右手改为 [0,1]（右外 +Z）；
floor 手的腕点 `at`、肘极向、上臂/前臂滚转（upperArmTwist/elbowTwist）都沿用原值。

## 自检项（tools/fingers-out-r1/precision.py，V5 身体上量）
原动作同一套 V5 量：手指朝外 13.5°（腕→中指根的固有偏置），掌面法线 18.3°，手最低点 1.2 mm。

| id | 检查 | 范围 |
|---|---|---|
| elbows | 双臂伸直（肘角） | ≥ 170° |
| hands / hands_hi | 双手掌心贴垫（手最低点） | -2 .. 4 mm |
| fingers_out / fingers_out_hi | 手指朝外（相对朝脚向外转） | 93.5 .. 113.5°（= 原 13.5 + 90 ± 10） |
| fingers_sym | 左右手外转对称 | ≤ 10° |
| palm_flat | 掌面法线偏离竖直向下 | ≤ 20°（不劣于原动作 18.3°） |
| pins | 手脚不滑 | ≤ 3 mm |
| self | 自身不穿插（胶囊） | ≥ -5 mm |

沙箱结果：肘 176°；手最低点 1.2 mm；手指朝外 103.5°/103.5°（对称 0°）；掌面 18.3°；滑移 0 mm；自身最近 36 mm；9/9 通过（stride 3）。
ROM 预检见 `../rom/ROM-RESULT.md`。
