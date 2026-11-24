# V5 裆部补丁 crotchfix-v5-r2 全库回归（关 vs 开，只算网格）

- 进度：**285/285** 个动作已算（全部完成）
- 变差 **0** 个（另有已处理 3 个，见「已处理」），待看 35 个已全部看图收下（特写见 codex/legacy-fix-r2-crotch-qa @ bd308a4d；h-sumo-pry 经 b3b 样片确认后收；另有阈值内收下 3 个）
- **状态：裆部回归结项（2026-11-23 16:50 hark-sk；最后一项 h-sumo-pry 于 17:1x hark-sk 看 b3b 样片后改「收」，已无待定项）**，鼓包明显变小（> 3.0 mm）195 个
- 数据：每动作每 10 帧取一帧（dump-bones.mjs），同一组骨骼矩阵分别用原权重和 r2 补丁权重蒙皮（regress.py），所以关节/骨骼变化恒为 0。
- 明细：`tools/legacy-fix-r2/crotch-regression.csv`；脚本：`tools/legacy-fix-r2/crotch/{dump-bones.mjs,regress.py,summarize.py}`

## 「变差」判定阈值（任一条成立即算变差）

尺度：1080 母版全身约 900 px 对 1.8 m，1 px ≈ 2 mm。

| 指标 | 阈值 | 理由 |
|---|---|---|
| 鼓包增量 bumpOn − bumpOff（r1 crotch.bump 度量，最坏帧） | > 3.0 mm | 补丁要消的就是鼓包；增大超过 1.5 px 才在母版上看得出，也超出该指标本身（4 cm 邻域均值）的波动 |
| 尖刺 lapIncMm（补丁顶点一环 Laplacian 增量） | > 3.0 mm | 新出现 >1.5 px 的尖刺/凹坑；前 20 个动作实测 0.0–2.2 mm（权重平滑过渡），3 mm 与之拉开 |
| 入地 floorNewMm | > 2.0 mm | 补丁顶点比不开时多穿进地面/垫子 >1 px |

## 「待看」（不算变差，建议看裆部特写）

- 新折面 foldNew ≥ 20：某帧补丁区锐角面对（法线夹角 >~107°，r1 b2 folds.py 规则）比不开多 ≥20。这是代理指标：r1 第 2 批 s-9090 计数 130→200，特写里看不出折痕；前 20 个动作折痕只挪位置时为 0–14。所以 ≥20 只要求看图，不单独判变差。
- 鼓包 +1.5–3.0 mm、尖刺 2.0–3.0 mm。

## 变差动作

（无）

## 已处理（2026-11-23 hark-sk 定法；`tools/legacy-fix-r2/crotch/applied.json`）

| 动作 | 现用补丁 | r2 时 鼓包 关→开 / 尖刺 / 新折痕 / 入地 | 现在 鼓包 关→开 / 尖刺 / 新折痕 / 入地 | 处理 |
|---|---|---|---|---|
| erectors-B | off | 10.2→14.2 / 1.1 / 1 / 0.0 | 10.2→10.2 / 0.0 / 0 / 0.0 | 按动作关补丁（关时鼓包 10.2 mm，远低于 28 mm 阈值；开 r2 反而 +4.0 mm） |
| n-seated-squeeze | r2s-squeeze | 38.2→16.0 / 1.0 / 20 / 2.2 | 38.2→18.3 / 1.3 / 16 / 1.0 | 保留补丁，臀部接座面区域按高斯收边回原权重（seatedge.py, sigma 0.08 m） |
| t-seated-straddle-lift-1leg | r2s-straddle1 | 23.1→14.4 / 1.6 / 0 / 7.6 | 23.1→15.3 / 2.3 / 17 / 1.0 | 保留补丁，臀部接垫区域按高斯收边回原权重（seatedge.py, sigma 0.05 m） |

收下（阈值内，不改）：forearms-B（尖刺 2.2 mm 在 3 mm 阈值内，收下）；h-bridge-march（鼓包 +2.7 mm 在 3 mm 阈值内，收下）；t-seated-straddle-ext（尖刺 2.1 mm 在 3 mm 阈值内，收下）

## 待看（已全部看图收下）

35 个均已出三联特写（关 / 开 / 开+新折面标红，三个角度），见 `codex/legacy-fix-r2-crotch-qa` @ bd308a4d 的 `tools/legacy-fix-r2/crotch-qa/index.md`。新增锐角面都在会阴内侧窄缝或缝线上，前后视角平整，均收下。h-sumo-pry f20 会阴正前方约 1–2 cm 小圆鼓（无折痕/尖刺，远好于关补丁的撕面）：**收**——hark-sk 17:1x 看过 b3b 样片（F 盘 `2026-11-23_legacy-fix-r2-b3b_2fee8b1`，h-sumo-pry-lfx4，渲染器默认 crotchfix r2），裆部看不出鼓包，不动。

| 动作 | 原因 | 鼓包 关→开 mm | 尖刺 mm | 新折痕 | 入地 mm |
|---|---|---|---|---|---|
| forearms-A | +35 fold pairs @f0 | 44.8 → 16.7 | 1.2 | 35 | 0.0 |
| glute-max-C | +33 fold pairs @f10 | 48.8 → 17.6 | 1.2 | 33 | 0.0 |
| h-9090-liftoff | +44 fold pairs @f20 | 37.2 → 17.2 | 1.2 | 44 | 0.0 |
| h-band-hip-ir | +24 fold pairs @f20 | 41.6 → 16.1 | 1.1 | 24 | 0.0 |
| h-catcow-quad | +50 fold pairs @f110 | 42.2 → 15.2 | 1.2 | 50 | 0.0 |
| h-chair-elbow-triceps-stretch | +34 fold pairs @f0 | 38.2 → 15.4 | 1.0 | 34 | 0.0 |
| h-chair-sit-to-stand | +20 fold pairs @f0 | 53.3 → 19.7 | 1.3 | 20 | 0.0 |
| h-db-kickback | +21 fold pairs @f0 | 37.0 → 15.4 | 1.0 | 21 | 0.0 |
| h-db-rdl | +31 fold pairs @f50 | 42.5 → 16.6 | 1.1 | 31 | 0.0 |
| h-db-reverse-fly | +30 fold pairs @f0 | 36.6 → 15.0 | 1.0 | 30 | 0.0 |
| h-donkey-kick | +22 fold pairs @f0 | 36.6 → 14.0 | 1.1 | 22 | 0.0 |
| h-fixed-bar-vertical-pull | +37 fold pairs @f0 | 33.5 → 13.8 | 1.0 | 37 | 0.0 |
| h-good-morning | +35 fold pairs @f90 | 50.6 → 18.6 | 1.3 | 35 | 0.0 |
| h-pike-pushup | +40 fold pairs @f80 | 45.0 → 16.8 | 1.2 | 40 | 0.0 |
| h-quad-cars | +27 fold pairs @f60 | 43.0 → 17.4 | 1.1 | 27 | 0.0 |
| h-reverse-crunch | +24 fold pairs @f0 | 41.3 → 18.3 | 1.4 | 24 | 0.0 |
| h-straight-arm-hang-native | +37 fold pairs @f0 | 33.5 → 13.8 | 1.0 | 37 | 0.0 |
| h-sumo-pry | +21 fold pairs @f20 | 47.4 → 21.2 | 1.6 | 21 | 0.0 |
| h-tabletop | +30 fold pairs @f20 | 52.3 → 18.4 | 1.3 | 30 | 0.0 |
| hip-abductors-C | +21 fold pairs @f0 | 36.3 → 15.4 | 1.0 | 21 | 0.0 |
| n-chair-wiper | +21 fold pairs @f160 | 36.6 → 15.6 | 1.1 | 21 | 0.0 |
| n-seated-knee-lift | +21 fold pairs @f0 | 43.9 → 17.0 | 1.2 | 21 | 0.0 |
| o-seated-catcow | +20 fold pairs @f20 | 53.3 → 18.0 | 1.4 | 20 | 0.0 |
| o-seated-ham | +20 fold pairs @f0 | 56.8 → 19.8 | 1.6 | 20 | 0.0 |
| o-wall-hip-hinge-stretch | +35 fold pairs @f180 | 38.7 → 15.6 | 1.0 | 35 | 0.0 |
| quadriceps-C | +20 fold pairs @f0 | 53.2 → 18.9 | 1.3 | 20 | 0.0 |
| s-9090 | +99 fold pairs @f40 | 59.9 → 22.4 | 1.8 | 99 | 0.0 |
| t-lsit-tuck | +23 fold pairs @f80 | 57.1 → 21.5 | 1.3 | 23 | 0.0 |
| t-lsit-vsit-circles | +24 fold pairs @f40 | 73.0 → 26.6 | 1.7 | 24 | 0.0 |
| w-dead-bug | +30 fold pairs @f210 | 38.4 → 15.5 | 1.1 | 30 | 0.0 |
| w-fire-hydrant | +22 fold pairs @f90 | 41.0 → 15.7 | 1.1 | 22 | 0.0 |
| t-frog-stand | +70 fold pairs @f40 | 42.0 → 22.4 | 1.7 | 70 | 0.0 |
| t-hanging-leg-raise | +35 fold pairs @f120 | 43.3 → 16.3 | 1.2 | 35 | 0.0 |
| t-kneeling-wrist-flexor-stretch | +38 fold pairs @f0 | 45.8 → 17.0 | 1.2 | 38 | 0.0 |
| t-supine-straddle-open-close | +25 fold pairs @f30 | 41.6 → 15.7 | 1.1 | 25 | 0.0 |

## 开补丁后鼓包仍 ≥ 28 mm（r1 crotch.bump 阈值；不算变差，只是没修到阈值下）

（无）
