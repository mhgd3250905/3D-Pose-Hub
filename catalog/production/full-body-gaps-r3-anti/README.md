# 居家与 Breaking 动作补全 · 第三批（Anti 协助项）

基于 `main` (`9a2e1594`) 在独立 worktree（`drill/full-body-gaps-r3-anti`）补齐 2 个主动柔韧/末端控制动作，使用 V5 生产人体（`training-human-v3-armfix@0.1.0-r2` + `v5r2-ext.js`）与 AI 词表 `0.2.0`。

## 动作与配方

| 序号 | 动作与稳定 ID | 级别 | 剂量 | 规格与配方 |
| --- | --- | --- | --- | --- |
| 1 | 四足跪撑掌根主动抬离<br>`h-quadruped-palm-lift` | L2（已确认定版） | 2 组 × 10 次，休 30 秒 | [spec](../../../drill-anim/specs/h-quadruped-palm-lift.js) · [recipe](recipes/h-quadruped-palm-lift.json) · [text](../v3-text/h-quadruped-palm-lift.json) · [ai-tags](../../ai-tags/actions/h-quadruped-palm-lift.json) |
| 2 | 半跪靠墙胸椎主动转体<br>`h-wall-half-kneeling-thoracic-sweep` | L2（已确认定版） | 2 组 × 每侧 6 次，休 45 秒 | [spec](../../../drill-anim/specs/h-wall-half-kneeling-thoracic-sweep.js) · [recipe](recipes/h-wall-half-kneeling-thoracic-sweep.json) · [text](../v3-text/h-wall-half-kneeling-thoracic-sweep.json) · [ai-tags](../../ai-tags/actions/h-wall-half-kneeling-thoracic-sweep.json) |

## V5 蒙皮网格（Skinned Mesh）接地审计与沙箱自检数值

- **四足跪撑掌根主动抬离（`h-quadruped-palm-lift`）**：30 fps / 10 s / 300 帧（`tools/neck-relief-r1/check.mjs --stride 3`，采样 100 帧 `f0..f297`）
  - 锁肘：`leftElbow` / `rightElbow` 全程 `177.8°` / `178.3°`
  - 掌根抬离：`f0`（平放）`lift = -6.0°` → `f57`（峰值）`lift = +51.4°`；`maxPosErrMm = 0.13 mm`，`solverWarnFrames = 0`，`pageErrors = 0`
  - V5 蒙皮网格分部位接地净空（相对地面 `floorY = 0`）：
    - 平放落地（`f0`）：掌跟 `palmHeelL/R = 1.60 / 1.46 mm`，指关节 `mcpL/R = 0.02 / 0.87 mm`，指尖 `tipL/R = 0.10 / 1.22 mm`，双膝 `shinL/R = 1.85 / 1.84 mm`，双脚脚尖 `footL/R = 0.00 / 0.00 mm`
    - 抬掌峰值（`f57`）：掌跟抬高 `palmHeelL/R = 33.87 / 33.87 mm`，指关节贴地 `mcpL/R = 1.40 / 1.37 mm`，指尖贴地 `tipL/R = 0.52 / 1.60 mm`，双膝 `shinL/R = 0.47 / 0.37 mm`，双脚脚尖 `footL/R = 0.00 / 0.00 mm`
    - 落回过渡（`f120`）：指关节 `mcpL/R = 0.90 / 1.77 mm`，指尖 `tipL/R = 0.33 / 1.54 mm`，双膝 `shinL/R = 1.52 / 1.52 mm`
    - 全周期（`--stride 3`）：`handL >= -0.1 mm`（数值舍入级 `0` 穿地）、`handR >= 0.8 mm`、`shinL >= 0.5 mm`、`shinR >= 0.4 mm`、`footL/R = 0.0 mm`
  - 身体自穿：最差胶囊间隙 `47.2 mm`（`shinL|thighR`，无自穿）
  - 1080 px V5 渲染样张：[f0000 平放](samples/h-quadruped-palm-lift-f0000.png) · [f0057 抬掌峰值](samples/h-quadruped-palm-lift-f0057.png)

- **半跪靠墙胸椎主动转体（`h-wall-half-kneeling-thoracic-sweep`）**：30 fps / 8 s / 240 帧（保留靠墙侧左腿前踩 + 靠墙侧左臂贴墙扫弧定版）
  - V5 蒙皮网格分部位接地净空（`f0`、`f60`、`f120` 全致密一致）：
    - 前脚全掌 `footL = 0.00 mm`
    - 跪地右膝 `shinR = 0.67 mm`
    - 后脚脚尖 `footR = 1.15 mm`
  - 无地面穿模（全程均在 `0.00–1.15 mm`），`maxPosErr = 0.0 mm`，`wristWraps = 0`
  - 1080 px V5 渲染样张：[f0000 起始](samples/h-wall-half-kneeling-thoracic-sweep-f0000.png) · [f0120 旋转终点](samples/h-wall-half-kneeling-thoracic-sweep-f0120.png)

## 确认状态

1. `h-quadruped-palm-lift` 已定版为 `difficulty: 2`、`2 组 × 10 次`、`restSeconds: 30`。
2. `h-wall-half-kneeling-thoracic-sweep` 保留靠墙侧左腿前踩 + 靠墙侧左臂贴墙扫弧当前版本。
