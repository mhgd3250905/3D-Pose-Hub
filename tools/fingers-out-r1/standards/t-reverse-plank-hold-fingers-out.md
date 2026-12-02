# t-reverse-plank-hold-fingers-out 直腿后撑静态（反向平板）（手指朝外） — 可量化标准（手指朝外变体 r1，草稿，开哥待审）

## 动作（开哥 2026-11-26 19:07 提出、19:10 确认做成变体）
t-reverse-plank-hold 的新 id 变体，原动作（spec t-reverse-plank-hold.js → erectors-A-r3.js、配方 flare-warmup-r2/recipes/t-reverse-plank-hold.json）一字不改。
唯一改动：撑在身后的双手各绕手腕（竖直轴）向外转约 90°，手指朝身体两侧（左手指向左外、右手指向右外）；掌根仍在肩下略靠后（腕点不变，腕在肩后 93 mm）、
掌心全贴垫、手臂伸直不锁死。身体（顶端全程保持）、时间（8 s）、剂量（30 秒）、高亮、文字/语音与原动作完全相同。

## 编法（drill-anim/specs/t-reverse-plank-hold-fingers-out.js）
import t-reverse-plank-hold.js（不改），只把 `pose.base.hands.left.finger` 从 [1,0]（朝脚 +X）改为 [0,-1]（左外 -Z）、右手改为 [0,1]（右外 +Z）；
腕点、肘极向、整臂滚转（erectors-A-r3 的 upperArmTwist ±105 / elbowTwist ±75）、V5 平掌手型都沿用原值。

## 自检项（tools/fingers-out-r1/precision.py，V5 身体上量）
原 t-reverse-plank-hold 的 13 项（见 tools/flare-warmup-r2/standards/t-reverse-plank-hold.md）全部保留，另加：

| id | 检查 | 范围 |
|---|---|---|
| fingers_out / fingers_out_hi | 手指朝外（相对朝脚向外转） | 93.5 .. 113.5°（= 原 13.5 + 90 ± 10） |
| fingers_sym | 左右手外转对称 | ≤ 10° |
| palm_flat | 掌面法线偏离竖直向下 | ≤ 20°（不劣于原动作 16.1°） |

沙箱结果：肘 178.5°、膝 178.0°；髋偏离连线 5.1 mm（变化 0）；胸—髋—踝 179°；手 1.9 mm、脚跟 0 mm；臀离垫 258 mm；滑移 0 mm；自身最近 65 mm；
手指朝外 103.5°/103.6°（对称 0.1°）；掌面 16.1°；17/17 通过（stride 3）。ROM 预检见 `../rom/ROM-RESULT.md`。
