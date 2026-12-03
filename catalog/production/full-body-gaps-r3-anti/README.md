# 居家与 Breaking 动作补全 · 第三批（Anti 协助项）

基于 `main` (`9a2e1594`) 在独立 worktree（`drill/full-body-gaps-r3-anti`）补齐 2 个主动柔韧/末端控制动作，使用 V5 生产人体（`training-human-v3-armfix@0.1.0-r2` + `v5r2-ext.js`）与 AI 词表 `0.2.0`。

## 动作与配方

| 序号 | 动作与稳定 ID | 级别 | 剂量 | 规格与配方 |
| --- | --- | --- | --- | --- |
| 1 | 四足跪撑掌根主动抬离<br>`h-quadruped-palm-lift` | L2–3（文本暂标 2） | 2 组 × 10 次，休 30 秒 | [spec](../../drill-anim/specs/h-quadruped-palm-lift.js) · [recipe](recipes/h-quadruped-palm-lift.json) · [text](../v3-text/h-quadruped-palm-lift.json) · [ai-tags](../ai-tags/actions/h-quadruped-palm-lift.json) |
| 2 | 半跪靠墙胸椎主动转体<br>`h-wall-half-kneeling-thoracic-sweep` | L2（文本标 2） | 2 组 × 每侧 6 次，休 45 秒 | [spec](../../drill-anim/specs/h-wall-half-kneeling-thoracic-sweep.js) · [recipe](recipes/h-wall-half-kneeling-thoracic-sweep.json) · [text](../v3-text/h-wall-half-kneeling-thoracic-sweep.json) · [ai-tags](../ai-tags/actions/h-wall-half-kneeling-thoracic-sweep.json) |

## V5 沙箱自检数值（`tools/neck-relief-r1/check.mjs --stride 3`）

- **四足跪撑掌根主动抬离（`h-quadruped-palm-lift`）**：30 fps / 10 s / 300 帧（采样 100 帧，`f0..f297`）
  - 锁肘：`leftElbow` / `rightElbow` 全程 `177.8°` / `178.3°`
  - 掌根抬离：掌骨线从平贴 `-2.6°` 抬至 `+51.4°`（对应腕背伸约 `90° → 141°–144°`）；手指水平偏角 `±1.6°–2.3°`
  - 地面净空：`handL ≥ 4.4 mm`，`handR ≥ 4.6 mm`，`shinL ≥ 4.0 mm`，`shinR ≥ 3.9 mm`，`footL/R = 0.0 mm`（0 mm 穿地）
  - 身体自穿：最差胶囊间隙 `47.2 mm`（`shinL|thighR`，0 mm 自穿）
  - 接触漂移：双脚、双膝、脚尖均 `0.0 mm`；首尾循环最大关节差 `0.052 mm`；`solverWarnFrames: 0`，`pageErrors: 0`
  - 关键帧预览：`output/r3-anti-check/palm-lift-r2/0057.png`（480×480）

- **半跪靠墙胸椎主动转体（`h-wall-half-kneeling-thoracic-sweep`）**：30 fps / 8 s / 240 帧（采样 80 帧，`f0..f237`）
  - 骨盆锁定：`pelvis_drift = 0.0 mm`，`pelvis_rot_max = 0.0°`（朝前不转）
  - 胸椎转体与目光跟手：胸廓水平转角 `0.0° → 55.0°`，头部随手转角 `0.0° → 87.0°`（中段上扬 `-18°` 看向过头手）
  - 肘与膝角：左/右肘 `171.5°–173.7°` / `172.0°–172.8°`；左膝 `84.3°`、右膝 `89.8°`
  - 地面与墙面净空：`footL = 0.0 mm`，`shinR ≥ 0.7 mm`，`footR ≥ 1.1 mm`（0 mm 穿地）；对墙最小间隙 `handL 20.9 mm`、`upperArmL 39.8 mm`、`forearmL 40.7 mm`、`torso 60.7 mm`（0 mm 穿墙）
  - 身体自穿：最差胶囊间隙 `134.6 mm`（`forearmL|torso`，0 mm 自穿）
  - 接触漂移：双脚、双膝、脚尖均 `0.0 mm`；首尾循环最大关节差 `0.0 mm`；`solverWarnFrames: 0`，`pageErrors: 0`
  - 关键帧预览：`output/r3-anti-check/wall-sweep-r2/0120.png`（480×480）

## 待确认项

1. `h-quadruped-palm-lift` 任务要求为 L2–3，目前 `v3-text` 与 `ai-tags` 均暂填 `difficulty: 2`（组数 `2 组×10 次` 休 `30 s`），若希望归为 `3` 级或改为 `3 组` 可按确认意见微调。
2. `h-wall-half-kneeling-thoracic-sweep` 目前采用「靠墙侧（左）腿前踩锁骨盆 + 靠墙侧（左）直臂贴墙画弧、目光跟手」；若更倾向「靠墙侧膝跪地夹砖 + 外侧（右）臂向无墙侧画弧打开」，回报确认后可切换。
