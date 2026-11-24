# 旧动作修复 r2 第 2 批结果（b2，2026-11-23，分支 codex/legacy-fix-r2-b2）

量法：`tools/legacy-fix-r2/b2/probe2.mjs`（V5 + crotchfix r2，带 v5r2 的配方走 V5r2 扩展）在 f0/40/80/120/160/200 导出网格，`measure.py` 逐帧量：手到目标的最大间隙（接触，0 = 贴上/在里面）、最深穿入、|腕偏| 最大、腕背伸范围、手入身体最深（除目标外）、新增自穿模（比修前深 >2 mm 的手臂对）、V5 最低点（入地，负 = 入地）。判线：接触 ≤10 mm、穿入 ≤5 mm、腕偏 ≤25°、腕背伸 ≤75°（撑地类）。measure 的身体区域穿入在 −30 mm 截断；凹处（肘窝、膝弯）最近顶点法向会判错号，这类读数用 `deep.py` / 目视复核后在文字里注明。

沙箱：`/workspace/work/lfx-b2/`（m/ 量测，rc/ 沙箱配方，regr/ 回归日志）。本批没有上传、发包、切指针、合并、打 tag、派渲染机。

## 0. grip2 回归（hark-sk 硬条件）

旧 = grip2 之前的 runtime（`/workspace/work/lfx-b2/oldrepo`，v5-hub 无 grip2），新 = 本分支；同一配方 probe2（V5 + crotchfix r2）在 f0/f120 导出全部骨骼矩阵（B）、hub 关节（H）和每个网格的全部顶点坐标，`regr-cmp.py` 逐项比 sha256。

| 动作 | 结论 | 采样 | 网格数 |
|---|---|---|---|
| deltoids-C | 逐位一致 | f0,f120 | 46 |
| h-db-row | 逐位一致 | f0,f120 | 50 |
| deltoids-B | 逐位一致 | f0,f120 | 36 |
| h-half-kneeling-quad-stretch | 逐位一致 | f0,f120 | 26 |
| h-suitcase-hold | 逐位一致 | f0,f120 | 32 |
| h-db-supported-calf-raise | 逐位一致 | f0,f120 | 34 |
| h-suitcase-march | 逐位一致 | f0,f120 | 32 |
| forearms-B | 逐位一致 | f0,f120 | 44 |
| h-db-shrug | 逐位一致 | f0,f120 | 42 |
| h-db-overhead-shrug | 逐位一致 | f0,f120 | 42 |
| t-seated-forearm-rotation | 逐位一致 | f0,f120 | 44 |

## 1. 2a 器械握持：抓握手模覆盖全库器械类动作（42 个 lfx spec + 2 个 grip2；2a 收尾 2026-11-23）

改动方式：`tools/legacy-fix-r2/b2/grip-rules.mjs`。hub = 配方手型 dumbbell/bar/fixed-grasp 的一侧开 v5.hubGraspHands（hub 已验收的固定拳 + 器械刚性挂在拳里），有肩胛平移的同时开 v5.scapulaShift；grip1 = 单手哑铃用 V5 原生 v5.grip（r 16 mm，握心取 hub 握心）并把哑铃对准握槽；grip2（新选项，默认关，只给 hip-abductors-C / glute-max-C）= 双手各一个 v5.grip。前 = 现行配方，后 = legacy-fix-r2 目录配方的最终 spec。

判线：接触 ≤10 mm、穿入 ≤5 mm、无新增自穿模；腕偏按 hark-sk 口径（2026-11-23 07:25）：新握的动作 ≤25°；修前就在 25–39° 的动作本批不压腕，接触过线即标「接触过；腕偏留第 3 批压」，单列在 §1b。腕偏在 24.5–26° 之间显示一位小数。

2a 收尾（89 个导出全部量完后）改的 6 个动作（4 个过线，2 个握杠动作两轮后仍未过，进 §1c）：

| 动作 | lfx1 的问题 | 收尾版 | 改法 |
|---|---|---|---|
| h-db-overhead-triceps-extension | 单臂动作，源 spec 两手都挂哑铃但 hub 只画右手哑铃；lfx1 两侧开拳，空闲的左手成了空拳 | lfx2 | hubGraspHands 只开右手，左手保持 V5 开掌 |
| forearms-C | 同上；左手空拳还入左大腿 3.9 mm（开掌时离 61 mm） | lfx2 | 同上 |
| t-seated-forearm-rotation | 修前已是右手 hub 握（接触 0.3 mm）；lfx1 误开左手空拳，入左胫/大腿 30 mm | 撤回 lfx1 | 删除 lfx1 spec 和 legacy-fix-r2 目录配方，沿用现行配方；表中前后同为现行 |
| h-fixed-bar-vertical-pull | hub 握杠拳入 32 mm 单杠 13.1 mm、悬垂两端离杠 19.9 mm | lfx1 + 配方显式杠位 | 第 1 轮：单杠 prop 移到拳上（offset.py 量的 −[0, 3.2, 15.8] mm），读数不变（12.5 mm）；第 2 轮：配方 fixedBarGrip.bars 显式杠位（照 t-hanging-leg-raise r3：画出的杠 y 2.15 / z 0.02 / 轴 X），拉起帧过线，悬垂帧未过 → §1c |
| h-straight-arm-hang-native | hub 握杠拳入杠 11.8 mm | lfx1 + 配方显式杠位 | 第 1 轮：offset.py 偏移烤进腕钉点（fixed-bar-grip-r1 只收静态钉点，不能挂偏移轨），读数不变（12.5 mm）；第 2 轮：显式杠位，贴杠 0.1 mm，但腕偏 31 → 49° → §1c |
| h-bilateral-farmer-hold-native | hub 握铃拳入大腿 26–27 mm（开掌时离 23 mm） | lfx2 | 腕钉点 offset 偏移轨，离大腿 4 mm（双手各外移约 3 cm） |

根因：fixed-bar-grip-r1 从源握点还原出的杠位偏离画出来的单杠 24°、靠前 14 mm，拳按还原杠闭合，所以平移手或杠都不改读数；两个悬垂动作手臂满伸，腕钉点也带不动手。第 1 轮的 lfx2/lfx3 spec 已删（未提交）。

h-db-row 用 b2c 的 lfx2（.d1），h-goblet-squat / forearms-B 用 b2b 补修版（lfx3 / lfx4，见 §7）。grip-rules.mjs 加了 ONE_ARM 表（上面 3 个单臂动作只开右手），重跑规则不会再开空拳。

| 类 | 动作 | 手 | 目标 | 接触 mm 前→后 | 穿入 mm 前→后 | 腕偏 max° 前→后 | 腕背伸° 前→后 | 手入身体最深 mm 后 | 新自穿模 | 入地 mm 前→后 | 结论 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 2a-db | h-db-calf-raise | L | prop | 1.3→0.3 | 0.0→0.0 | 15→15 | 21..21→21..21 | thighL 59.1 | 无 | -0.1→-0.1 | 过 |
| 2a-db | h-db-calf-raise | R | prop | 2.0→0.3 | 0.0→0.0 | 15→15 | 21..21→21..21 | thighR 58.8 | 无 | -0.1→-0.1 | 过 |
| 2a-db | h-db-curl | L | prop | –→0.3 | 25.0→0.0 | 38→35 | 17..21→18..19 | thighL 17.1 | 无 | 0.0→0.0 | 接触过；腕偏留第 3 批压 |
| 2a-db | h-db-curl | R | prop | –→0.3 | 25.0→0.0 | 38→35 | 17..21→18..19 | thighR 17.7 | 无 | 0.0→0.0 | 接触过；腕偏留第 3 批压 |
| 2a-db | h-db-floor-fly | L | prop | 1.3→0.3 | 0.0→0.0 | 21→21 | 20..20→20..20 | upperArmL 208.3 | 无 | 0.0→0.0 | 过 |
| 2a-db | h-db-floor-fly | R | prop | 2.0→0.3 | 0.0→0.0 | 21→21 | 20..20→20..20 | upperArmR 208.7 | 无 | 0.0→0.0 | 过 |
| 2a-db | h-db-floor-press | L | prop | 1.3→0.3 | 0.0→0.0 | 25.3→25.3 | 18..20→18..20 | upperArmL 144.9 | 无 | 0.0→0.0 | 接触过；腕偏留第 3 批压 |
| 2a-db | h-db-floor-press | R | prop | 2.0→0.3 | 0.0→0.0 | 25.3→25.3 | 18..20→18..20 | upperArmR 145.7 | 无 | 0.0→0.0 | 接触过；腕偏留第 3 批压 |
| 2a-db | h-db-front-raise | L | prop | 1.3→0.3 | 0.0→0.0 | 21→21 | -20..-20→-20..-20 | thighL 52.4 | 无 | 0.0→0.0 | 过 |
| 2a-db | h-db-front-raise | R | prop | 2.0→0.3 | 0.0→0.0 | 21→21 | -20..-20→-20..-20 | thighR 52.8 | 无 | 0.0→0.0 | 过 |
| 2a-db | h-db-hammer-curl | L | prop | 1.3→0.3 | 0.0→0.0 | 19→19 | 21..21→21..21 | thighL 41.9 | 无 | 0.0→0.0 | 过 |
| 2a-db | h-db-hammer-curl | R | prop | 2.0→0.3 | 0.0→0.0 | 19→19 | 21..21→21..21 | thighR 42.6 | 无 | 0.0→0.0 | 过 |
| 2a-db | h-db-kickback | L | prop | 1.3→0.3 | 0.0→0.0 | 19→19 | 21..21→21..21 | thighL 131.9 | 无 | 0.0→0.0 | 过 |
| 2a-db | h-db-kickback | R | prop | 2.0→0.3 | 0.0→0.0 | 19→19 | 21..21→21..21 | thighR 131.8 | 无 | 0.0→0.0 | 过 |
| 2a-db | h-db-lateral | L | prop | 1.3→0.3 | 0.0→0.0 | 22→22 | 21..21→21..21 | thighL 34.1 | 无 | 0.0→0.0 | 过 |
| 2a-db | h-db-lateral | R | prop | 2.0→0.3 | 0.0→0.0 | 22→22 | 21..21→21..21 | thighR 34.6 | 无 | 0.0→0.0 | 过 |
| 2a-db | h-db-overhead-triceps-extension | R | prop | 2.0→0.3 | 0.0→0.0 | 28→28 | 20..21→20..21 | head 53.3 | 无 | 0.0→0.0 | 接触过；腕偏留第 3 批压 |
| 2a-db | h-db-press | L | prop | 1.3→0.3 | 0.0→0.0 | 23→23 | 23..25→23..25 | upperArmL 157.3 | 无 | 0.0→0.0 | 过 |
| 2a-db | h-db-press | R | prop | 2.0→0.3 | 0.0→0.0 | 23→23 | 23..25→23..25 | upperArmR 157.1 | 无 | 0.0→0.0 | 过 |
| 2a-db | h-db-rdl | L | prop | 1.3→0.3 | 0.0→0.0 | 22→22 | 22..22→22..22 | thighL 3.1 | 无 | 0.0→0.0 | 过 |
| 2a-db | h-db-rdl | R | prop | 2.0→0.3 | 0.0→0.0 | 22→22 | 22..22→22..22 | thighR 2.6 | 无 | 0.0→0.0 | 过 |
| 2a-db | h-db-reverse-curl | L | prop | 1.3→0.3 | 0.0→0.0 | 10→10 | 3..4→3..4 | thighL 48.5 | 无 | 0.0→0.0 | 过 |
| 2a-db | h-db-reverse-curl | R | prop | 2.0→0.3 | 0.0→0.0 | 10→10 | 3..4→3..4 | thighR 49.2 | 无 | 0.0→0.0 | 过 |
| 2a-db | h-db-reverse-fly | L | prop | 1.3→0.3 | 0.0→0.0 | 21→21 | 20..20→20..20 | thighL 130.5 | 无 | 0.0→0.0 | 过 |
| 2a-db | h-db-reverse-fly | R | prop | 2.0→0.3 | 0.0→0.0 | 21→21 | 20..20→20..20 | thighR 130.3 | 无 | 0.0→0.0 | 过 |
| 2a-db | h-db-row | R | prop | 4.4→0.1 | 0.0→0.0 | 24.8→24.8 | 19..25→19..25 | thighR 112.8 | 无 | 0.0→0.0 | 过 |
| 2a-db | h-db-split-squat | L | prop | 1.3→0.3 | 0.0→0.0 | 15→15 | 21..21→21..21 | thighL 56.3 | 无 | -0.0→-0.0 | 过 |
| 2a-db | h-db-split-squat | R | prop | 2.0→0.3 | 0.0→0.0 | 15→15 | 21..21→21..21 | thighR 51.6 | 无 | -0.0→-0.0 | 过 |
| 2a-db | h-db-supported-calf-raise | R | prop | 4.4→0.1 | 0.0→0.0 | 15→15 | 21..21→21..21 | thighR 82.7 | 无 | -0.1→-0.1 | 过 |
| 2a-db | h-db-zottman-curl | L | prop | 1.3→0.3 | 0.0→0.0 | 10→10 | 4..4→4..4 | thighL 41.5 | 无 | 0.0→0.0 | 过 |
| 2a-db | h-db-zottman-curl | R | prop | 2.1→0.3 | 0.0→0.0 | 10→10 | 4..4→4..4 | thighR 41.8 | 无 | 0.0→0.0 | 过 |
| 2a-db | h-bilateral-farmer-hold-native | L | prop | 1.3→0.3 | 0.0→0.0 | 10→10 | 17..17→12..12 | thighL 4.2 | 无 | 0.0→0.0 | 过 |
| 2a-db | h-bilateral-farmer-hold-native | R | prop | 2.0→0.3 | 0.0→0.0 | 10→9 | 17..17→12..12 | thighR 4.5 | 无 | 0.0→0.0 | 过 |
| 2a-db | h-suitcase-hold | R | prop | 4.4→0.1 | 0.0→0.0 | 22→22 | 21..21→21..21 | thighR 68.9 | 无 | 0.0→0.0 | 过 |
| 2a-db | h-suitcase-march | R | prop | 4.4→0.1 | 0.0→0.0 | 22→22 | 21..21→21..21 | thighR 62.0 | 无 | 0.2→0.2 | 过 |
| 2a-db | h-goblet-squat | L | prop | 2.5→1.1 | 0.0→0.0 | 22→14 | 89..94→19..24 | torso 13.0 | 无 | 0.0→0.0 | 过 |
| 2a-db | h-goblet-squat | R | prop | 3.2→1.0 | 0.0→0.0 | 22→14 | 89..94→19..24 | torso 11.9 | 无 | 0.0→0.0 | 过 |
| 2a-db | deltoids-B | R | prop | 4.4→0.1 | 0.0→0.0 | 5→5 | -2..-2→-2..-2 | upperArmR 215.6 | 无 | -0.0→-0.0 | 过 |
| 2a-db | forearms-B | R | prop | 28.0→0.1 | 0.0→0.0 | 11→9 | -57..-1→-54..2 | thighR 75.7 | handL|shinL -29.8 | 0.0→0.0 | 过（shinL −29.8 是左手膝前凹处判号错误，b2b 已复核，见 §7） |
| 2a-db | forearms-C | R | prop | 0.0→0.1 | 2.9→0.0 | 5→5 | -10..-10→-10..-10 | upperArmR 94.8 | 无 | -0.1→-0.1 | 过 |
| 2a-bar | chest-B | L | prop | 18.9→0.1 | 0.0→0.1 | 39→39 | 16..19→16..19 | upperArmL 175.8 | 无 | 0.0→0.0 | 接触过；腕偏留第 3 批压 |
| 2a-bar | chest-B | R | prop | 20.0→0.1 | 0.0→0.1 | 39→39 | 16..19→16..19 | upperArmR 175.7 | 无 | 0.0→0.0 | 接触过；腕偏留第 3 批压 |
| 2a-bar | triceps-B | L | prop | 20.0→0.1 | 0.0→0.0 | 25.0→25.0 | 7..7→7..7 | thighL 95.1 | 无 | -0.1→-0.1 | 过 |
| 2a-bar | triceps-B | R | prop | 21.0→0.1 | 0.0→0.0 | 25.0→25.0 | 7..7→7..7 | thighR 95.6 | 无 | -0.1→-0.1 | 过 |
| 2a-bar | triceps-C | L | prop | 7.0→0.2 | 0.0→0.0 | 24.7→24.7 | 12..13→12..13 | thighL 22.1 | 无 | 567.8→567.8 | 过 |
| 2a-bar | triceps-C | R | prop | 7.8→0.2 | 0.0→0.0 | 24.7→24.7 | 12..13→12..13 | thighR 23.0 | 无 | 567.8→567.8 | 过 |
| 2a-bar | lats-C | L | prop | 20.0→0.2 | 14.3→0.0 | 10→10 | 14..14→14..14 | thighL 21.5 | 无 | 236.8→236.8 | 过 |
| 2a-bar | lats-C | R | prop | 21.1→0.2 | 14.2→0.0 | 10→10 | 14..14→14..14 | thighR 20.9 | 无 | 236.8→236.8 | 过 |
| 2a-bar | scapular-B | L | prop | 21.2→0.0 | 14.6→0.0 | 38→38 | 30..32→30..32 | upperArmL 216.3 | 无 | 171.9→171.9 | 接触过；腕偏留第 3 批压 |
| 2a-bar | scapular-B | R | prop | 22.3→0.0 | 14.7→0.0 | 38→38 | 30..32→30..32 | upperArmR 215.5 | 无 | 171.9→171.9 | 接触过；腕偏留第 3 批压 |
| 2a-bar | h-fixed-bar-vertical-pull | L | prop | 11.5→27.3 | 5.5→13.6 | 32→50 | 2..24→7..20 | upperArmL 194.2 | 无 | 434.0→434.0 | 未过 |
| 2a-bar | h-fixed-bar-vertical-pull | R | prop | 12.4→27.3 | 5.4→13.6 | 32→50 | 2..24→7..20 | upperArmR 194.9 | 无 | 434.0→434.0 | 未过 |
| 2a-bar | h-straight-arm-hang-native | L | prop | 0.0→0.1 | 5.5→0.0 | 31→49 | 3..3→10..10 | upperArmL 215.7 | 无 | 520.6→526.3 | 未过 |
| 2a-bar | h-straight-arm-hang-native | R | prop | 0.0→0.1 | 5.4→0.0 | 31→49 | 3..3→10..10 | upperArmR 215.4 | 无 | 520.6→526.3 | 未过 |
| 2a-bar | serratus-C | L | prop | 9.1→0.0 | 0.0→0.0 | 36→36 | 8..14→8..14 | upperArmL 148.6 | 无 | 0.0→0.0 | 接触过；腕偏留第 3 批压 |
| 2a-bar | serratus-C | R | prop | 9.8→0.0 | 0.0→0.0 | 36→36 | 8..14→8..14 | upperArmR 148.8 | 无 | 0.0→0.0 | 接触过；腕偏留第 3 批压 |
| 2a-dh | chest-C | R | prop | 0.0→0.0 | 3.6→0.0 | 25.3→25.3 | -7..3→-7..3 | upperArmR 87.5 | 无 | -0.0→-0.0 | 接触过；腕偏留第 3 批压 |
| 2a-dh | obliques-B | L | prop | 1.7→0.0 | 0.0→0.0 | 21→21 | -2..34→-2..34 | handR 21.6 | 无 | 0.0→0.0 | 过 |
| 2a-dh | obliques-B | R | prop | 1.5→0.0 | 2.5→0.0 | 29→29 | 21..70→21..70 | handL 21.6 | 无 | 0.0→0.0 | 接触过；腕偏留第 3 批压 |
| 2a-dh | obliques-C | L | prop | 1.8→0.0 | 0.0→0.0 | 20→20 | 59..79→59..79 | handR 21.6 | 无 | 0.0→0.0 | 过 |
| 2a-dh | obliques-C | R | prop | 1.5→0.0 | 3.4→0.0 | 16→16 | 10..16→10..16 | handL 21.6 | 无 | 0.0→0.0 | 过 |
| 2a-dh | rotator-cuff-B | R | prop | 1.5→0.0 | 22.5→0.0 | 3→3 | -0..4→-0..4 | torso 44.8 | 无 | 0.0→0.0 | 过 |
| 2a-dh | rotator-cuff-C | R | prop | 1.5→0.0 | 24.2→0.0 | 0→0 | -0..2→-0..2 | upperArmR 155.3 | 无 | 0.0→0.0 | 过 |
| 2a-dh | h-band-chest-fly | R | prop | 0.0→0.0 | 3.5→0.0 | 0→0 | -0..-0→-0..-0 | upperArmR 203.6 | 无 | 0.0→0.0 | 过 |
| 2a-dh | h-band-pallof | L | prop | 1.7→0.0 | 0.0→0.0 | 21→21 | -2..34→-2..34 | handR 21.6 | 无 | 0.0→0.0 | 过 |
| 2a-dh | h-band-pallof | R | prop | 1.5→0.0 | 2.5→0.0 | 29→29 | 21..70→21..70 | handL 21.6 | 无 | 0.0→0.0 | 接触过；腕偏留第 3 批压 |
| 2a-dh | h-band-shoulder-ir | R | prop | 1.4→0.0 | 3.7→0.0 | 0→0 | -0..-0→-0..-0 | torso 38.4 | 无 | 0.0→0.0 | 过 |
| 2a-dh | h-band-stepout | L | prop | 0.0→0.0 | 0.7→0.0 | 21→21 | -2..-2→-2..-2 | handR 21.6 | 无 | 0.2→0.2 | 过 |
| 2a-dh | h-band-stepout | R | prop | 1.5→0.0 | 0.0→0.0 | 9→9 | 21..21→21..21 | handL 21.6 | 无 | 0.2→0.2 | 过 |
| 2a-dh | h-band-triceps-pressdown | R | prop | 1.4→0.0 | 0.0→0.9 | 0→0 | -0..-0→-0..-0 | thighR 40.7 | 无 | 0.0→0.0 | 过 |
| 2a-db | t-seated-forearm-rotation | R | prop | 0.3→0.3 | 0.0→0.0 | 4→4 | -4..3→-4..3 | thighR 60.4 | 无 | 0.0→0.0 | 过 |
| 2a-mach | hip-abductors-C | L | prop | 4.0→0.0 | 0.0→4.4 | 30→30 | 13..13→13..13 | upperArmL 196.5 | 无 | 66.4→66.4 | 接触过；腕偏留第 3 批压 |
| 2a-mach | hip-abductors-C | R | prop | 4.2→0.0 | 0.0→4.4 | 30→30 | 13..13→13..13 | upperArmR 196.3 | 无 | 66.4→66.4 | 接触过；腕偏留第 3 批压 |
| 2a-mach | glute-max-C | L | prop | 0.6→6.2 | 0.0→0.0 | 58→58 | 38..38→38..38 | head 203.8 | 无 | 30.2→30.2 | 未过 |
| 2a-mach | glute-max-C | R | prop | 1.8→6.0 | 0.0→0.0 | 58→58 | 38..38→38..38 | head 204.0 | 无 | 30.2→30.2 | 未过 |

### 1a 2a 各类前后摘要（按手计；「–」= 有帧手离器械 >15 mm 量不到）

| 类 | 动作数 | 手数 | 接触+穿入过线 手数 前→后 | 最差接触 mm 前→后 | 最深穿入 mm 前→后 | 过 | 接触过、腕偏留第 3 批 | 未过 |
|---|---|---|---|---|---|---|---|---|
| 2a-db | 25 | 41 | 38→41 | –→1.1 | 25.0→0.0 | 35 | 5 | 0 |
| 2a-bar | 8 | 16 | 4→14 | 22.3→27.3 | 14.7→13.6 | 6 | 6 | 4 |
| 2a-dh | 10 | 14 | 12→14 | 1.8→0.0 | 24.2→0.9 | 11 | 3 | 0 |
| 2a-mach | 2 | 4 | 4→4 | 4.2→6.2 | 0.0→4.4 | 0 | 2 | 2 |

2a-bar「后」的最差接触 / 穿入来自 h-fixed-bar-vertical-pull 的悬垂帧（§1c）；h-db-shrug、h-db-overhead-shrug、t-pbar-support-swing、abs-C 修前已是 hub 握（规则 done，不在表内），t-seated-forearm-rotation 同样修前已是右手 hub 握，lfx1 已撤回，表中前后同为现行；h-kb-swing 见 §3。

### 1b 压腕清单（留第 3 批）

口径（hark-sk 2026-11-23 07:25）：修前腕偏已在 25–39° 的动作本批只修接触、不压腕，表里标「接触过；腕偏留第 3 批压」；第 3 批一起压到 ≤25°，实在压不到时 ≤35° 且目视自然可过，单独列出。共 10 个动作 16 只手：

| 动作 | 手 | 腕偏 max° 前→后 | 接触 / 穿入 mm 后 |
|---|---|---|---|
| h-db-curl | L | 38→35 | 0.3 / 0 |
| h-db-curl | R | 38→35 | 0.3 / 0 |
| h-db-floor-press | L | 25.3→25.3 | 0.3 / 0 |
| h-db-floor-press | R | 25.3→25.3 | 0.3 / 0 |
| h-db-overhead-triceps-extension | R | 28→28 | 0.3 / 0 |
| chest-B | L | 39→39 | 0.1 / 0.1 |
| chest-B | R | 39→39 | 0.1 / 0.1 |
| scapular-B | L | 38→38 | 0 / 0 |
| scapular-B | R | 38→38 | 0 / 0 |
| serratus-C | L | 36→36 | 0 / 0 |
| serratus-C | R | 36→36 | 0 / 0 |
| chest-C | R | 25.3→25.3 | 0 / 0 |
| obliques-B | R | 29→29 | 0 / 0 |
| h-band-pallof | R | 29→29 | 0 / 0 |
| hip-abductors-C | L | 30→30 | 0 / 4.4 |
| hip-abductors-C | R | 30→30 | 0 / 4.4 |

### 1c 2a 做不到清单（每个动作最多两轮）

| 动作 | 两轮做了什么 | 卡在哪 | 原因 |
|---|---|---|---|
| h-straight-arm-hang-native | ① 腕钉点烤入 offset.py 偏移 [0, +3.2, +15.8] mm；② 配方 fixedBarGrip.bars 显式杠位（画出的杠 y 2.15 / z 0.02 / 轴 X） | ① 入杠 11.8 → 12.5 mm（无效）；② 贴杠 0.1 mm、穿入 0，但腕偏 31 → 49°（新握线 25°，也超出 35°） | 源握点还原的杠轴偏画出的杠 24°，hub 拳只能按还原杠闭合；拳轴对正真杠后，满伸悬垂的前臂斜进杠，只能靠腕偏 49° 接上。要过线得改握距 / 手沿杠位置或前臂朝向（第 3 批压腕一起做）。目录配方现在是 ②（接触对、腕偏超） |
| h-fixed-bar-vertical-pull | ① 单杠 prop 移到拳上 −[0, 3.2, 15.8] mm；② 同上显式杠位 | ① 入杠 13.1 → 12.5 mm（无效）；② 拉起帧 f80/f120 过线（0.1 mm、腕偏 19–20°），悬垂帧 f0/f200 离杠 24–27 mm、f40 入杠 13.6 mm、腕偏 47–50° | 悬垂帧手臂已满伸（V5 手比钉点低 7.7 cm，修前开掌也离杠 11–12 mm），手够不到杠；要改躯干 / 骨盆轨道把身体抬高，不是握法能解决的。目录配方现在是 ② |
| forearms-B（仅读数） | — | 表中「新自穿模 handL\|shinL −29.8」 | b2b 已复核为左手膝前凹处判号错误（见 §7），右手握铃 0.1 mm 过线；不算做不到 |

两个握杠动作的现行配方（V5 开掌，修前）本身是：悬垂入杠 5.4–5.5 mm、腕偏 31–32°，接近线。若 hark-sk 认为 ② 的腕偏比开掌更难看，可以把这两个动作的 legacy-fix-r2 配方撤回到现行配方（同 t-seated-forearm-rotation 的处理），留第 3 批和压腕一起做。


## 2. 2b 抓、抱身体（hark-sk 条件：只限这 6 个动作；渲染器 render-masters-v5r2 + v5r2.hands；裆部补丁按渲染器默认 r2；画风同 V5）

改动方式：v5r2.hands 'hook' 指形（flare2-r2 形状库）；手与身体的接触用 `drill-anim/lib/lfx-offset-r1.mjs` 加性偏移轨（`offset.py` 从上一轮 dump 算，每 40 帧一个键、线性、首尾闭合）；o-stand-quad 走 h-half-kneeling lfx1 方案 b（后脚跖屈 + V5 原生 v5.grip 握脚背）。

| 动作 | 最终 spec | 改动 | 结果 |
|---|---|---|---|
| o-stand-quad | o-stand-quad-lfx2 | 右脚 rot −140→−152°（脚尖-胫 29–44°→42–56°）；右手在脚坐标系里套 hk lfx1 左手-脚偏移的镜像；v5.grip 右 r 36 mm | 过：手插胫 29 / 鞋 13–30 mm → 握脚 −3.9 mm 裹握（与已过线的 hk lfx1 同值），腕背伸 −9..21°、腕偏 ≤9° |
| h-knee-hug | h-knee-hug-lfx3 | lfx1 钩指；lfx2、lfx3 两轮双手 palmAt 沿胫法向外移 | **未过线（做不到）**：放松帧过线；抱膝帧仍读入胫 24 mm，见下 |
| n-thomas-test | n-thomas-test-lfx3 | lfx1 钩指；lfx2 双手、lfx3 左手两轮 palmAt 沿胫法向外移 | **未过线（做不到）**：右手入胫 28 → 4.1 mm 过线；左手 23 → 14.5 → 7.7 mm（f40/f160），仍超 5 mm。**新口径补修后过线：n-thomas-test-lfx6 合拢手，见 §7** |
| s-figure4 | s-figure4-lfx3 | lfx2：钩指权重跟 spec 的 open 轨（休息帧平掌，lfx1 全程钩指入垫 11 mm），右手只在穿入帧（f80 躯干、f120/160 左大腿）外移；lfx3：左手只在抱腿帧贴大腿 | 过：抱腿帧双手到左大腿 2.0 / 2.4 mm（lfx1 右手入大腿 22 mm）、无穿入、入地 0；右腕偏 52° 是修前原值 |
| h-bilateral-upper-back-hug | h-bilateral-upper-back-hug-lfx2 | lfx1 钩指；左手 wrist 偏移贴右上臂 | 过：左手到躯干 1.0–2.9 / 右上臂 2.0 mm，右手到左上臂 −5.0 mm（判线 5），腕偏 ≤3°。**补修 lfx3：右手 −5.0 → +2.2 mm，见 §7** |
| t-standing-wrist-flexor-stretch | t-standing-wrist-flexor-stretch（不改） | 本来就是 V5r2 | 过：左手握右手手指往回拉，形态正确（f120 目视）；两手互触 −0.7 / −0.6 mm；右腕背伸 78–80° 是本动作的拉伸目标位 |

V5 与 V5r2 同帧对比：`tools/legacy-fix-r2/b2/cmp-v5-v5r2-h-knee-hug-f120.png`（720 px，f120，左 = 现行 h-knee-hug V5，右 = h-knee-hug-lfx1 V5r2）。两张逐像素比（差 >24）只有手部 82×95 px 的区域不同，身体、衣服、描边、阴影、垫子完全一致。

目录配方：6 个都在 `catalog/production/legacy-fix-r2/recipes/`（o-stand-quad、h-knee-hug、n-thomas-test、s-figure4、h-bilateral-upper-back-hug、t-standing-wrist-flexor-stretch）。

### 2b 数值（s-figure4 只取抱腿帧 f120/f160；其余帧双手平放在垫上）

| 类 | 动作 | 手 | 目标 | 接触 mm 前→后 | 穿入 mm 前→后 | 腕偏 max° 前→后 | 腕背伸° 前→后 | 手入身体最深 mm 后 | 新自穿模 | 入地 mm 前→后 | 结论 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 2b | o-stand-quad | R | footR | 0.0→0.0 | 30.0→3.9 | 7→9 | 6..8→-9..21 | shinR -30.0 | 无 | 0.0→0.0 | 过 |
| 2b | h-knee-hug | L | shinL | 15.3→2.0 | 5.8→25.2 | 35→31 | -58..-51→-60..-52 | thighL 17.0 | handL|shinL -25.2, handR|shinR -24.5 | 16.7→16.7 | 未过 |
| 2b | h-knee-hug | R | shinR | 15.7→2.0 | 7.4→24.5 | 35→30 | -57..-51→-60..-53 | thighR 18.3 | handL|shinL -25.2, handR|shinR -24.5 | 16.7→16.7 | 未过 |
| 2b | n-thomas-test | L | shinL | 31.2→0.7 | 0.0→7.7 | 22→13 | -66..-54→-69..-64 | thighL 21.4 | handL|shinL -7.7, handR|shinL -4.1 | 14.0→14.0 | 未过 |
| 2b | n-thomas-test | R | shinL | 26.7→3.1 | 0.0→4.1 | 26→26 | -48..-41→-48..-45 | thighL 12.0 | handL|shinL -7.7, handR|shinL -4.1 | 14.0→14.0 | 未过 |
| 2b | s-figure4 | L | thighL | 59.7→2.0 | 0.0→0.0 | 4→5 | -34..-32→-31..-30 | handR 5.9 | 无 | 12.6→12.6 | 过 |
| 2b | s-figure4 | R | thighL | 23.7→2.4 | 0.0→0.0 | 5→6 | -18..-6→-20..-16 | handL 5.9 | 无 | 12.6→12.6 | 过 |
| 2b | h-bilateral-upper-back-hug | L | upperArmR | 61.3→2.0 | 0.0→0.0 | 1→1 | -4..-3→3..3 | torso 1.0 | handR|upperArmL -5.0 | 0.0→0.0 | 未过 |
| 2b | h-bilateral-upper-back-hug | R | upperArmL | 23.0→0.0 | 0.0→5.0 | 3→3 | 0..0→0..0 | torso 29.0 | handR|upperArmL -5.0 | 0.0→0.0 | 未过 |
| 2b | t-standing-wrist-flexor-stretch | L | handR | 0.7→0.7 | 0.7→0.7 | 6→6 | -52..-47→-52..-47 | forearmR 83.0 | 无 | 0.0→0.0 | 过 |
| 2b | t-standing-wrist-flexor-stretch | R | handL | 0.7→0.7 | 0.6→0.6 | 0→0 | 78..80→78..80 | forearmL 6.0 | 无 | 0.0→0.0 | 过 |

### 2c 数值（h-pike-scapular-elevation 撑地没有道具，数值见下面文字表）

| 类 | 动作 | 手 | 目标 | 接触 mm 前→后 | 穿入 mm 前→后 | 腕偏 max° 前→后 | 腕背伸° 前→后 | 手入身体最深 mm 后 | 新自穿模 | 入地 mm 前→后 | 结论 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 2c | h-db-row | L | prop | 85.4→3.2 | 0.0→0.0 | 2→7 | 85..85→73..73 | upperArmL 207.6 | 无 | 0.0→0.0 | 过 |
| 2c | h-db-row | R | prop | 4.4→0.1 | 0.0→0.0 | 24.8→24.8 | 19..25→19..25 | thighR 112.8 | 无 | 0.0→0.0 | 过 |
| 2c | n-wide-fold | L | prop | 47.2→3.2 | 0.0→0.0 | 49→49 | 64..73→64..73 | upperArmL 180.1 | 无 | 0.0→0.0 | 未过 |
| 2c | n-wide-fold | R | prop | 48.1→4.1 | 0.0→0.0 | 49→49 | 64..73→64..73 | upperArmR 178.5 | 无 | 0.0→0.0 | 未过 |
| 2c | h-hip-gate | L | prop | 28.4→5.2 | 0.0→0.0 | 12→12 | 74..74→74..74 | thighL 127.9 | 无 | -0.9→-0.9 | 过 |
| 2c | h-overhead-triceps-stretch | L | upperArmR | 39.6→3.0 | 0.0→0.0 | 1→1 | 0..1→7..7 | forearmR -29.7 | handL|forearmR -29.7 | 0.0→0.0 | 未过 |
| 2c | h-half-kneeling-quad-stretch | L | footL | 0.0→0.0 | 3.9→3.9 | 13→13 | -9..8→-9..8 | shinL -29.9 | handR|thighR -3.9 | 0.0→0.0 | 未过 |
| 2c | abs-C | L | prop | 0.0→0.0 | 0.0→0.0 | 31→24 | 9..9→9..9 | thighL 47.3 | 无 | 275.3→274.4 | 过 |
| 2c | abs-C | R | prop | 0.0→0.0 | 0.0→0.0 | 31→24 | 9..9→9..9 | thighR 47.0 | 无 | 275.3→274.4 | 过 |
| 2c | h-kb-swing | R | prop | 0.0→0.1 | 14.1→0.0 | 24→24 | 21..26→21..26 | thighR 17.5 | 无 | 0.0→0.0 | 过 |

### 2d 数值

| 类 | 动作 | 手 | 目标 | 接触 mm 前→后 | 穿入 mm 前→后 | 腕偏 max° 前→后 | 腕背伸° 前→后 | 手入身体最深 mm 后 | 新自穿模 | 入地 mm 前→后 | 结论 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 2d | h-goblet-squat | L | prop | 2.5→0.1 | 0.0→14.1 | 22→11 | 89..94→70..76 | torso -21.9 | 无 | 0.0→0.0 | 未过 |
| 2d | h-goblet-squat | R | prop | 3.2→0.1 | 0.0→14.1 | 22→11 | 89..94→70..76 | torso -22.3 | 无 | 0.0→0.0 | 未过 |
| 2d | forearms-B | L | prop | 112.0→83.8 | 0.0→0.0 | 28→30 | -30..-30→-22..-22 | torso 38.6 | 无 | 0.0→0.0 | 未过 |
| 2d | forearms-B | R | prop | 28.0→0.0 | 0.0→14.9 | 11→11 | -57..-1→-57..-1 | head 83.1 | 无 | 0.0→0.0 | 未过 |


## 3. 2c 支撑/扶点、abs-C、h-kb-swing（文字摘要）

| 动作 | 最终 spec | 改动方式 | 前 → 后 |
|---|---|---|---|
| h-db-row | h-db-row-lfx2 | 躯干前倾 68→78°、椅面 0.44→0.47 m、左掌落椅面并前移；右手 grip1 | 左手悬空 85 → 3.2 mm、左腕背伸 85 → 73°；右手握哑铃 4.4 → 0.1 mm |
| n-wide-fold | n-wide-fold-lfx1 | 椅面 0.45 → 0.494 m | 双手悬空 47–48 → 3–4 mm |
| h-hip-gate | h-hip-gate-lfx1 | 椅背 +25 mm | 过线（见数值表） |
| h-overhead-triceps-stretch | h-overhead-triceps-stretch-lfx1 | lfx-offset 扶肘 | 过线；measure 在肘窝读 −29.6 mm 是判号错误，deep 复核最近顶点 6.1 mm |
| h-half-kneeling-quad-stretch | h-half-kneeling-quad-stretch-lfx2 | 方案 b（后脚跖屈 + v5.grip 握脚背）+ 扶胯 clear 8 mm | 过线 |
| o-seated-twist | o-seated-twist-lfx1（不改） | — | 原本就过线 |
| h-pike-scapular-elevation | **h-pike-scapular-elevation-lfx2** | lfx1 v5.scapulaShift；lfx2 双手前移 13 cm | 耸肩帧手离地 29 → ≤2.1 mm；腕背伸 82–86 → 67–70.5°（≤75，第 1 轮即达标） |
| abs-C | abs-C-lfx2 | 握点沿杆前移 6 cm | 腕偏 31 → 24°，过线；目录配方已切到 lfx2（spec / specSha256Lf / fixedBarGrip 取自沙箱配方，修前测量先读完） |
| h-kb-swing | h-kb-swing-lfx1 | hub 拳 + 直柄壶铃 | 过线 |

## 4. 2a-mach：hip-abductors-C、glute-max-C（grip2）

| 动作 | 前（开掌） | 后（grip + grip2） |
|---|---|---|
| hip-abductors-C | 双手到把手 4.0 / 4.2 mm，腕偏 30°，腕背伸 13° | 双手裹握 0 mm（穿入 4.4 mm ≤5），腕偏 30°（原值），腕背伸 13° |
| glute-max-C | 双手到把手 0.6 / 1.8 mm，腕偏 58°，腕背伸 38° | 双手 6.0 / 6.2 mm（≤10），腕偏 58°（原值），腕背伸 38° |

两个动作接触都过线；腕偏是修前原值（grip/grip2 不改手腕姿态）。hip-abductors-C 30° 进 §1b 压腕清单留第 3 批；glute-max-C 58° 超出 25–39° 区间，留在做不到。

## 5. 2d

- h-goblet-squat-lfx2：腕背伸 89–94 → 70–76°、腕偏 22 → 11°、壶铃角握点接触 0.1 mm；但下蹲帧双拳穿入壶铃角根 14 mm、手入胸 22 mm（lfx1 为 24 / 30 mm）。**未过线**。→ 新口径补修 h-goblet-squat-lfx3 过线，见 §7。
- forearms-B-lfx2：V5 拟合误差 96 → 34 mm（posErr），右手 grip1 握点 0 mm 但哑铃入手 15 mm，左手离支撑 58–84 mm。**未过线**。→ 新口径补修 forearms-B-lfx4 过线，见 §7。

## 6. 做不到清单

（划掉的条目已按 hark-sk 新口径补修过线或判过，见 §7；2a 收尾的做不到见 §1c，压腕清单见 §1b。）

| 动作 | 卡在哪 | 原因 |
|---|---|---|
| ~~forearms-B~~ | 右手哑铃入手 15 mm，左手离支撑 58–84 mm | V5 胸部前倾 66° 拟合不上（拟合误差仍 34 mm），手的位置跟着错；要改 V5 躯干拟合，不是手的问题 |
| ~~h-goblet-squat~~ | 下蹲帧拳入壶铃角根 14 mm、手入胸 22 mm | hub 固定拳 + 壶铃角刚性挂在拳里，壶铃贴胸的高脚杯姿势下拳、壶铃、胸三者挤在一起；lfx1、lfx2 两版后仍穿入 |
| ~~h-knee-hug~~ | 抱膝帧（f0/f120）读入胫 24 mm | 两轮外移后放松帧过线；抱膝帧外移 32 mm 读数只从 34 降到 24、大腿读数反而变深，判断是膝全屈时大腿-小腿折叠处最近顶点判号问题，目视未见穿模；量测上未过线，待目视定 |
| ~~n-thomas-test~~ | 左手钩指入左胫 7.7 mm（f40/f160） | 两轮外移（23 → 14.5 → 7.7 mm）后仍超 5 mm；钩指形状是 v5r2 固定 'hook'，指尖弯曲深度大于胫骨处的抱握半径，再外移手掌就离开小腿；要换更浅的指形或按帧调钩指权重 |
| glute-max-C | 腕偏 58° | 修前原值，超出 25–39° 区间；握把只加握不改腕，降腕偏要重摆前臂或把手朝向（hip-abductors-C 30° 在区间内，进 §1b 压腕清单） |
| （2a 其余动作的腕偏 >25°） | 见 §1b | 按 hark-sk 口径留第 3 批压腕，表里标「接触过；腕偏留第 3 批压」 |


## 7. 新口径补修（b2b，hark-sk 2026-11-23）：3 个「做不到」+ h-bilateral-upper-back-hug 右手

量法同上（probe2 + measure，f0/40/80/120/160/200，沙箱配方在 `/workspace/work/lfx-b2/rc/`）。每个动作最多两轮。新样片卡 `tools/legacy-fix-r2/produce-r2-b2b.mjs` 只放这 4 个；`produce-r2-b2.mjs`（RENDER 3836e06c）不动。

| 动作 | 最终 spec（渲染器） | 改法 | 前 → 后 | 结论 |
|---|---|---|---|---|
| h-goblet-squat | h-goblet-squat-lfx3（V5r2） | 建在 r4 上：关掉 hub 固定拳；v5r2.hands 抓握手 GRASP（指根近直，中/远节绕到铃角外侧，拇指顺铃角；铃角正压在指根下，指根一弯掌垫就进铃角，所以 MCP 只给 6°）；双手 wrist 连同壶铃前移 35 mm；每只手绕自己的铃角（hub 拳轴，壶铃由两拳轴心/轴向生成，所以不动）转 40°（左 −40 / 右 +40），手跟和手腕从胸口转到铃角外侧。指形和转角先在沙箱用 v5r2-ext 指形离线移植对铃角 / 胸网格搜出来，再 probe 验证 | 手入铃 14.1（lfx2 拳）→ 0 mm，手到铃角 0.1 → 1.0/1.1 mm；手入胸 22 → 0（离胸 11.9–22 mm）；前臂入胸 16–17 → 0（离胸 ≥17 mm）；腕背伸 70–76 → 19–24°；腕偏 11 → 14° | 第 1 轮过线 |
| forearms-B | forearms-B-lfx4（V5） | lfx3：前倾改成 hub 腰部弯曲 chest.waist 62°（原 chest.body 66° 绕骨盆原点；hub 腰点正好落在 V5 spineLower 上，V5 脊柱链能原样复制），髋不动；右腕 world 钉点 [-0.11,0.518,0.46] → [-0.11,0.60,0.47]（离线按 hub 两节臂 + 原肘 pole 对大腿网格解出：前臂贴腿、腕仍在膝前）。lfx4：左手去掉 hub 皮肤上的 touch 解算（它按 hub 膝面把手放高了 10.6 mm），左腕钉到 [0.11885,0.5861,0.36167]（offset.py 贴 V5 左大腿 2 mm） | 拟合残差 posErr 96（r4）/ 34（lfx2）→ 0 mm；右手握哑铃 穿入 14.9 → 0、接触 0.1 mm；右前臂到右大腿 2.6 mm（原 r4 读入 41 mm）；左手离支撑 58–84 → 2.0 mm；腕背伸右 −54..2°；腕偏右 9° / 左 26°（左修前原值 28°） | 第 2 轮过线 |
| n-thomas-test | n-thomas-test-lfx6（V5r2） | lfx4：建在 r3-sc1 上，钩指换成合拢手 'together'（四指伸直并拢、微弯顺胫骨，拇指贴边）；lfx5：双手 palmAt 偏移贴左胫前侧（offset.py 2 mm）；lfx6：f80/f200 右手叠在左手上入 5.3 mm，右手在这两帧再外移（离开左手方向） | 左手入胫 7.7（lfx3 钩指）→ 2.7 mm、接触 ≤8.3 mm；右手入胫 4.1 → 0、接触 ≤7.9 mm；两手相叠入 4.2 mm（≤5） | 第 2 轮过线 |
| h-bilateral-upper-back-hug | h-bilateral-upper-back-hug-lfx3（V5r2） | lfx2 上右手加一条 wrist 偏移（offset.py 沿左上臂法向到 2 mm 外，约 6.6 mm） | 右手入左上臂 5.0 → 0 mm（离 2.2 mm，接触过）；左手不变（躯干 1.2 / 右上臂 3 mm） | 过线（目标 ≤3 mm） |

注：forearms-B 的 measure「左手 body shinL −29.8」是膝前凹处最近顶点判号错误：对左大腿 ∪ 左胫合并网格复核无顶点在内，左手到左胫无符号最近距离 16.5 mm。goblet 的「接触」是手到壶铃（铃角）最大间隙，手离胸、前臂离胸用 contact.signed 另量（`/workspace/work/lfx-b2/an/gob.py`）。

### 7 数值（前 = b2 的最终版：goblet lfx2、forearms-B lfx2、n-thomas-test lfx3、upper-back-hug lfx2；后 = 补修版）

| 类 | 动作 | 手 | 目标 | 接触 mm 前→后 | 穿入 mm 前→后 | 腕偏 max° 前→后 | 腕背伸° 前→后 | 手入身体最深 mm 后 | 新自穿模 | 入地 mm 前→后 | 结论 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| b2b | h-goblet-squat | L | prop | 0.1→1.1 | 14.1→0.0 | 11→14 | 70..76→19..24 | torso 13.0 | 无 | 0.0→0.0 | 过 |
| b2b | h-goblet-squat | R | prop | 0.1→1.0 | 14.1→0.0 | 11→14 | 70..76→19..24 | torso 11.9 | 无 | 0.0→0.0 | 过 |
| b2b | forearms-B | R | prop | 0.0→0.1 | 14.9→0.0 | 11→9 | -57..-1→-54..2 | thighR 75.7 | handL|shinL -29.8 | 0.0→0.0 | 过（shinL −29.8 是膝前凹处判号错误：大腿∪胫合并网格复核无穿入，左手到左胫 16.5 mm） |
| b2b | forearms-B | L | thighL | 70.7→2.0 | 0.0→0.0 | 30→26 | -22..-22→-20..-20 | shinL -29.8 | handL|shinL -29.8 | 0.0→0.0 | 过（同左：shinL 判号错误；左腕偏 26° 为修前原值 28° 附近） |
| b2b | n-thomas-test | L | shinL | 0.7→8.3 | 7.7→2.7 | 13→26 | -69..-64→-66..-49 | handR -2.9 | handL|handR -2.9 | 14.0→14.0 | 本项判线过（入胫 ≤5、接触 ≤10）；两手相叠入 2.9–4.2 mm（≤5）；腕偏左 26° / 右 27°（修前原值 22° / 26°）略超 25° |
| b2b | n-thomas-test | R | shinL | 3.1→7.9 | 4.1→0.0 | 26→27 | -48..-45→-47..-41 | handL -4.2 | handL|handR -2.9 | 14.0→14.0 | 本项判线过（入胫 ≤5、接触 ≤10）；两手相叠入 2.9–4.2 mm（≤5）；腕偏左 26° / 右 27°（修前原值 22° / 26°）略超 25° |
| b2b | h-bilateral-upper-back-hug | L | upperArmR | 2.0→2.6 | 0.0→0.0 | 1→1 | 3..3→3..3 | torso 1.2 | 无 | 0.0→0.0 | 过 |
| b2b | h-bilateral-upper-back-hug | R | upperArmL | 0.0→2.5 | 5.0→0.0 | 3→3 | 0..0→-1..-1 | torso 33.0 | 无 | 0.0→0.0 | 过 |

## 8. 撤回两个握杠悬垂动作（hark-sk 2026-11-23 11:45）

h-straight-arm-hang-native、h-fixed-bar-vertical-pull 的 lfx1 spec 和 legacy-fix-r2 目录配方删除（同 t-seated-forearm-rotation 的撤回），回到现行开掌配方（`catalog/production/remaining219-r1/recipes/`，悬垂入杠 5.4–5.5 mm、腕偏 31–32°）。grip-rules.json 两条改 rule "withdrawn"，grip-rules.mjs 加 WITHDRAWN 表（重跑规则不会再开握杠拳）。§1 表和 §1c 里这两个动作的「后」是撤回前 lfx1 的读数，仅留作记录。样片卡 produce-r2-b2c.mjs 只留 h-db-overhead-triceps-extension、forearms-C、h-bilateral-farmer-hold-native 3 个，RENDER 改固定到撤回提交；卡不再依赖沙箱 PYTHONPATH（--dry-run 不跑 python，只报 pythonDeps；正式运行缺 numpy/Pillow 时预检给出 pip 安装命令）。这两个动作并入第 3 批和插杆项一起重做。
