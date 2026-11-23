# 旧动作修复 r2 第 3 批结果（b3，2026-11-23，分支 codex/legacy-fix-r2-b3）

量法同 b2：`tools/legacy-fix-r2/b2/probe2.mjs`（V5 + crotchfix r2，带 v5r2 的配方走 V5r2 扩展）在 f0/40/80/120/160/200 导出网格，`measure.py` 逐帧量接触、穿入、|腕偏|、腕背伸、手入身体、新增自穿模、入地；压腕用 `tools/legacy-fix-r2/b3/probeb.mjs` 骨骼探针（逐 10 帧或逐 20 帧）先量再出 spec。判线：接触 ≤10 mm、穿入 ≤5 mm、腕偏 ≤25°；压不到 25° 时 ≤35° 且目视自然可过（单独列 §4）；**接触或穿入比修前变差的一律不收**。每项最多再补一轮。

压腕的三种改法：
- **finger 轨**（`/workspace/work/lfx-b3/wrauto.py` → `drill-anim/lib/lfx-offset-r1.mjs` 加性 'finger' 轨）：手位置不动，手指方向绕掌法线逐帧转骨骼探针量到的腕偏量。用于 h-db-curl / floor-press / overhead-triceps / chest-C / obliques-B / h-band-pallof。
- **握点沿器械移**（配方 `fixedBarGrip.bars` 显式杠位，必要时同步 prop 握点）：直臂帧肘 pole 带不动前臂，只能让手落到肩下。用于 chest-B、serratus-C、scapular-B 和 3 个插杆悬垂动作。
- **肘 pole 变体**（`mkpole.py`，静态 pole 侧移 ±0.25 m）：用于 hip-abductors-C、glute-max-C。

沙箱：`/workspace/work/lfx-b3/`（m/ 量测，rc/ 沙箱配方，fin/ 本文件的表）。本批没有上传、发包、切指针、合并、打 tag、派渲染机。

## 1. 前后数值表（网格探针）

前 = 第 2 批最终 spec（RESULTS-b2.md）；插杆 3 个的「前」= 现行开掌版（h-fixed-bar-vertical-pull 用 b2 修前测量）。腕偏取 6 帧采样；逐 10 帧骨骼探针的读数在 §2 文字里注明。

| 类 | 动作 | 手 | 目标 | 接触 mm 前→后 | 穿入 mm 前→后 | 腕偏 max° 前→后 | 腕背伸° 前→后 | 手入身体最深 mm 后 | 新自穿模 | 入地 mm 前→后 | 结论 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 3-wrist | h-db-curl | L | prop | 0.3→0.3 | 0.0→0.0 | 35→23 | 18..19→15..17 | thighL 28.3 | 无 | 0.0→0.0 | 过 |
| 3-wrist | h-db-curl | R | prop | 0.3→0.3 | 0.0→0.0 | 35→23 | 18..19→15..17 | thighR 29.1 | 无 | 0.0→0.0 | 过 |
| 3-wrist | h-db-floor-press | L | prop | 0.3→0.3 | 0.0→0.0 | 25.3→18 | 18..20→18..19 | upperArmL 145.3 | 无 | 0.0→0.0 | 过 |
| 3-wrist | h-db-floor-press | R | prop | 0.3→0.3 | 0.0→0.0 | 25.3→18 | 18..20→18..19 | upperArmR 146.1 | 无 | 0.0→0.0 | 过 |
| 3-wrist | h-db-overhead-triceps-extension | R | prop | 0.3→0.3 | 0.0→0.0 | 28→18 | 20..21→19..19 | head 53.1 | 无 | 0.0→0.0 | 过 |
| 3-wrist | chest-B | L | prop | 0.1→0.0 | 0.1→0.1 | 39→23 | 16..19→13..15 | upperArmL 183.1 | 无 | 0.0→0.0 | 过 |
| 3-wrist | chest-B | R | prop | 0.1→0.0 | 0.1→0.1 | 39→23 | 16..19→13..15 | upperArmR 182.7 | 无 | 0.0→0.0 | 过 |
| 3-wrist | serratus-C | L | prop | 0.0→0.0 | 0.0→0.0 | 36→23 | 8..14→7..12 | upperArmL 154.0 | 无 | 0.0→0.0 | 过 |
| 3-wrist | serratus-C | R | prop | 0.0→0.0 | 0.0→0.0 | 36→24 | 8..14→7..12 | upperArmR 154.0 | 无 | 0.0→0.0 | 过 |
| 3-wrist | scapular-B | L | prop | 0.0→0.0 | 0.0→0.0 | 38→29 | 30..32→27..29 | head 163.6 | 无 | 171.9→160.7 | 过（≤35 目视自然） |
| 3-wrist | scapular-B | R | prop | 0.0→0.0 | 0.0→0.0 | 38→29 | 30..32→27..29 | head 165.2 | 无 | 171.9→160.7 | 过（≤35 目视自然） |
| 3-wrist | chest-C | R | prop | 0.0→0.0 | 0.0→0.0 | 25.3→18 | -7..3→-6..3 | upperArmR 87.2 | 无 | -0.0→-0.0 | 过 |
| 3-wrist | obliques-B | R | prop | 0.0→0.0 | 0.0→0.0 | 29→24 | 21..70→21..65 | handL 21.6 | 无 | 0.0→0.0 | 过 |
| 3-wrist | h-band-pallof | R | prop | 0.0→0.0 | 0.0→0.0 | 29→24 | 21..70→21..65 | handL 21.6 | 无 | 0.0→0.0 | 过 |
| 3-wrist | hip-abductors-C | L | prop | 0.0→0.0 | 4.4→4.4 | 30→17 | 13..13→-1..-1 | upperArmL 192.4 | 无 | 66.4→66.4 | 过 |
| 3-wrist | hip-abductors-C | R | prop | 0.0→0.0 | 4.4→4.4 | 30→17 | 13..13→-1..-1 | upperArmR 192.3 | 无 | 66.4→66.4 | 过 |
| 3-bar | t-hanging-leg-raise | L | prop | 0.1→0.1 | 0.0→0.0 | 50→32 | -7..22→-6..16 | head 173.4 | 无 | 199.9→167.9 | 过（≤35 目视自然） |
| 3-bar | t-hanging-leg-raise | R | prop | 0.1→0.1 | 0.0→0.0 | 50→32 | -7..22→-6..16 | head 174.5 | 无 | 199.9→167.9 | 过（≤35 目视自然） |
| 3-bar | h-straight-arm-hang-native | L | prop | 0.0→0.1 | 5.5→0.0 | 31→31 | 3..3→6..6 | head 185.1 | 无 | 520.6→494.1 | 过（≤35 目视自然） |
| 3-bar | h-straight-arm-hang-native | R | prop | 0.0→0.1 | 5.4→0.0 | 31→31 | 3..3→6..6 | head 186.7 | 无 | 520.6→494.1 | 过（≤35 目视自然） |
| 3-bar | h-fixed-bar-vertical-pull | L | prop | 11.5→0.1 | 5.5→0.0 | 32→29 | 2..24→7..15 | head 111.5 | 无 | 434.0→495.0 | 过（≤35 目视自然） |
| 3-bar | h-fixed-bar-vertical-pull | R | prop | 12.4→0.1 | 5.4→0.0 | 32→29 | 2..24→7..15 | head 111.8 | 无 | 434.0→495.0 | 过（≤35 目视自然） |
| 3-wrist | n-thomas-test (lfx7 未收) | L | shinL | 8.3→9.4 | 2.7→2.7 | 26→16 | -66..-49→-66..-47 | handR -4.5 | 无 | 14.0→14.0 | 不收：右手接触 7.9 → 14.2 mm（超线、变差），两手相叠 −4.2 → −5.9 mm；保留 lfx6 |
| 3-wrist | n-thomas-test (lfx7 未收) | R | shinL | 7.9→14.2 | 0.0→0.0 | 27→16 | -47..-41→-46..-40 | handL -5.9 | 无 | 14.0→14.0 | 不收：右手接触 7.9 → 14.2 mm（超线、变差），两手相叠 −4.2 → −5.9 mm；保留 lfx6 |
| 3-wrist | forearms-B (lfx5 未收) | L | thighL | 2.0→0.0 | 0.0→1.9 | 26→18 | -20..-20→-19..-19 | shinL -29.7 | 无 | 0.0→0.0 | 不收：左手入左大腿 0 → 1.9 mm（穿入变差）；保留 lfx4 |

表里「腕偏」整数显示；精确值：h-straight-arm-hang-native 31.4°、h-fixed-bar-vertical-pull 28.8°、scapular-B 28.6°、chest-B 22.6°、serratus-C 23.4/23.5°、obliques-B / h-band-pallof 23.6°、hip-abductors-C 17.0°。t-hanging-leg-raise 的入地 168–200 mm 是悬垂（离地），不是问题。

## 2. 各项改法与结果

| 动作 | 最终 spec | 改法 | 前 → 后 | 结论 |
|---|---|---|---|---|
| t-lsit-wide / t-lsit-tuck / t-lsit-open-close / t-lsit-vsit-circles / t-vsit | 各自 -lfx1 | v5.scapulaShift 降肩，手压实地面 | 手最低点离地 57–62 → 1.2 / 2.1 mm；臀和大腿按 hark-sk 13:07 保持悬空 | 过 |
| h-db-curl | h-db-curl-lfx3 | 压腕（finger 轨）+ 铃片离腿（腕钉点沿大腿法向外移） | 腕偏 35 → 18°（下垂帧 23.1°）；握铃 0.3 mm；铃片入腿见 §3 | 过 |
| h-db-floor-press | h-db-floor-press-lfx2 | finger 轨 | 腕偏 25.3 → 18°，握铃 0.3 mm | 过 |
| h-db-overhead-triceps-extension | h-db-overhead-triceps-extension-lfx3 | 右手 finger 轨 | 右腕偏 28.4 → 18°；握铃 0.3 mm；铃片入躯干 3.3 → 0 | 过 |
| s-seated-fold | s-seated-fold-lfx1 | 手平放、腕背伸改正 | 腕背伸 103 → −21° | 过 |
| t-frog-stand | t-frog-stand-lfx2 | 脚外翻改正 | 外翻 27.5 → 8.6–10.1°；前脚掌有 4 帧抬高 3–8.6 mm（lfx3 能贴地但入垫 6 mm，未选） | 过 |
| t-hanging-leg-raise | t-hanging-leg-raise-lfx1 | 插杆：拳移到肩宽 x ±0.19 | 握杠 0.1 mm；腕偏 48–50 → 30–32° | 过（≤35 自然） |
| h-straight-arm-hang-native | h-straight-arm-hang-native-lfx2 | 插杆：肩宽握 | 入杠 5.5 → 0.1 mm（穿入 0）；腕偏 31.4° | 过（≤35 自然） |
| h-fixed-bar-vertical-pull | h-fixed-bar-vertical-pull-lfx3 | 插杆：肩宽握 + 悬垂帧骨盆高度钳在 ≥1.196 m | 离杠 11–12 → 0.1 mm，穿入 5.5 → 0；腕偏 32 → 28.8° | 过（≤35 自然） |
| chest-B | **chest-B-lfx5** | 双拳沿俯卧撑架往脚移 0.14 m（lfx4 移 0.10 m：27.1°）；架子不动 | 腕偏 39.3 → 22.6°；接触 0，穿入 0.1 | 过 |
| serratus-C | serratus-C-lfx4 | 两只吊环握点往脚移 0.10 m（吊带偏垂直 <2°）+ 配方 bars 同步 | 腕偏 35.5 → 23.5°；接触 0 / 穿入 0 | 过 |
| scapular-B | scapular-B-lfx4 | 画出的单杠显式杠位，拳从 ±0.27 移到肩宽 ±0.19 | 腕偏 37.8 → 28.6°；接触 0 / 穿入 0 | 过（≤35 自然） |
| chest-C | chest-C-lfx2 | 右手 finger 轨 | 右腕偏 35.0（逐 10 帧；6 帧采样 25.3）→ 17.6°；接触 0 / 穿入 0 | 过 |
| obliques-B | obliques-B-lfx2 | 右手 finger 轨 | 右腕偏 28.8 → 23.6°（逐 10 帧同值）；接触 0 / 穿入 0 | 过 |
| h-band-pallof | h-band-pallof-lfx2 | 右手 finger 轨 | 右腕偏 28.8 → 23.6°；接触 0 / 穿入 0 | 过 |
| hip-abductors-C | hip-abductors-C-lfx2 | 肘 pole 往内移 0.25 m（lfx3 往外：36.1°，未选） | 腕偏 29.7 → 17.0°；接触 0 / 穿入 4.4 不变 | 过 |
| glute-max-C | glute-max-C-lfx1（不改） | pole −0.25 / +0.25 两个变体 | 腕偏 58.7 / 57.3°（修前 58°），几乎不动 | 做不到（§5） |
| n-thomas-test | n-thomas-test-lfx6（不改） | 试 lfx7 双手 finger 轨 | 腕偏 26.2/27.0 → 17.4/16.4°，但右手接触 7.9 → 14.2 mm、两手相叠加深 1.7 mm | lfx7 不收；腕偏进 §4 |
| forearms-B | forearms-B-lfx4（不改） | 试 lfx5 左手 finger 轨 | 左腕偏 26.2 → 17.6°，但左手从离大腿 2.0 mm 变成入 1.9 mm | lfx5 不收；腕偏进 §4 |

只复核、不改（误报或可接受）：
- h-inner-thigh：侧卧时量法读数偏大，目视自然。
- t-seated-forearm-rotation：b1 的 360 mm 是误报；左手开掌入腿 3.8 mm（≤5）、左腕偏 49°（修前原值，另记一笔，不在本批改）。
- h-db-shrug：40 mm 是误报。
- t-pbar-support-swing：贴杠 0，腕偏 32–33°，进 §4。

修前原值、不在本批范围：L 撑腕背伸 79–90°；s-seated-fold 静止帧腕偏 −39 到 −49°。

## 3. h-db-curl 铃片与大腿（改前、改后分开）

**改前**（b2 最终 h-db-curl-lfx1，下垂帧）：铃片入左 / 右大腿 **14.7 / 15.1 mm**。
中间版 lfx2（只压腕）：入腿 16.4 / 16.6 mm（压腕让铃片更贴腿，所以 lfx3 加了外移）。

**改后**（h-db-curl-lfx3）：
- 6 帧采样（f0/40/80/120/160/200）：铃片离左 / 右大腿 **6.0 / 6.9 mm**，不入腿。
- 过渡帧复核（f10/20/30/130/150/170，`propbody` 法，铃片顶点到同侧大腿的有符号距离）：

| 帧 | 左铃片→左大腿 mm | 右铃片→右大腿 mm | 腕偏 L / R ° | 握铃接触 mm |
|---|---|---|---|---|
| f10 | 6.5 | 6.4 | 23.1 / 23.1 | 0.3 |
| f20 | 6.5 | 6.2 | 23.1 / 16.9 | 0.3 |
| f30 | 6.5 | >60（已举起） | 23.1 / 17.0 | 0.3 |
| f130 | 5.7 | 7.2 | 23.1 / 23.1 | 0.3 |
| f150 | >60（已举起） | 7.2 | 17.0 / 23.1 | 0.3 |
| f170 | >60（已举起） | 7.2 | 17.5 / 23.1 | 0.3 |

过渡帧最近 5.7 mm（左 f130），全程不入腿；铃杆离腿 ≥30 mm。

## 4. ≤35° 目视自然清单（压不到 25°，接触 / 穿入过线）

| 动作 | 手 | 腕偏 ° 后 | 接触 / 穿入 mm | 说明 |
|---|---|---|---|---|
| h-straight-arm-hang-native | L/R | 31.4 | 0.1 / 0 | 满伸悬垂，肩宽握后前臂仍略斜进杠 |
| t-hanging-leg-raise | L/R | 30–32 | 0.1 / 0 | 同上（修前 48–50°） |
| h-fixed-bar-vertical-pull | L/R | 28.8 | 0.1 / 0 | 悬垂帧（拉起帧 ≤20°） |
| scapular-B | L/R | 28.6 | 0 / 0 | 全程直臂悬垂（修前 37.8°） |
| t-pbar-support-swing | L/R | 32–33 | 0 / 0 | 只复核未改 |
| n-thomas-test | L / R | 26.2 / 26.6 | ≤8.3 / 2.7（lfx6） | lfx7 能压到 16–17°，但接触变差不收；修前原值 |
| forearms-B | L | 26.2 | 2.0 / 0（lfx4） | 撑膝的手；lfx5 能压到 17.6°，但入大腿 1.9 mm 不收；修前 28° |

## 5. 做不到清单

| 动作 | 卡在哪 | 原因 |
|---|---|---|
| glute-max-C | 腕偏 58°（修前原值） | 肘 pole 往内 / 往外各 0.25 m 后仍 58.7 / 57.3°：双手钉在把手上、把手朝向决定了前臂-手的夹角，pole 只转肘不改这个夹角；要改把手朝向或手在把手上的位置（器械模型），超出本批每项一轮的范围。接触 6.0 / 6.2 mm 仍按 b2 过线 |

## 6. 目录配方与样片卡

本批写进 `catalog/production/legacy-fix-r2/recipes/` 的配方（spec / specSha256Lf / fixedBarGrip 取自沙箱配方，legacyFixR2.history 追加一条）：t-lsit-wide、t-lsit-tuck、t-lsit-open-close、t-lsit-vsit-circles、t-vsit、h-db-curl、h-db-floor-press、h-db-overhead-triceps-extension、s-seated-fold、t-frog-stand、t-hanging-leg-raise、h-straight-arm-hang-native、h-fixed-bar-vertical-pull、chest-B、serratus-C、scapular-B、chest-C、obliques-B、h-band-pallof、hip-abductors-C（共 20 个）。glute-max-C、n-thomas-test、forearms-B 配方不变。

探针 spec 也一起提交（只增不删）：chest-B-lfx2/3/4、scapular-B-lfx2/3、serratus-C-lfx2/3、hip-abductors-C-lfx3、glute-max-C-lfx2/3、t-frog-stand-lfx1/3、h-fixed-bar-vertical-pull-lfx2、n-thomas-test-lfx7、forearms-B-lfx5 —— 没有配方指向它们。

样片卡：`tools/legacy-fix-r2/produce-r2-b3a.mjs`（照 produce-r2-b2c.mjs；不读 PYTHONPATH，--dry-run 在最后一行报 pythonDeps），8 个代表动作：t-lsit-wide、t-vsit、h-db-curl、s-seated-fold、t-frog-stand、t-hanging-leg-raise、h-fixed-bar-vertical-pull、h-straight-arm-hang-native，全部 V5 渲染器。

## 3b. 第 3 批 b3b（手扶到位 / touch.clear / 合十 / 穿入 / 中立握把手 / 空手离地 / 腕背伸）

量法同 §1（`probe2.mjs` + `measure.py`，V5 + crotchfix r2，f0/40/80/120/160/200；forearms-A 用逐帧密集 dump）。判线同前：接触 ≤10 mm、穿入 ≤5 mm、腕偏 ≤25°（≤35 目视自然），**接触或穿入比修前变差的一律不收**，每项最多再补一轮。改法：
- **加性腕偏移**（`/workspace/work/lfx-b3/mkoff2.py` → `drill-anim/lib/lfx-offset-r1.mjs`）：按 V5 网格探针每帧量到的掌–目标距离移手，留 2 mm。
- **touch.clear 下调**：hub 的 touch 解算会把偏移抵消掉，只能把 hands.<side>.touch.clear 调小（n-pelvis-circle、n-seated-squeeze）。
- **中立握把手**（glute-max-C）：手绕掌法线转 50°，把手随手转；`drill-anim/page/props-reversehyper.js` 新增可选 `handles.seg`（显式把手端点），不设时与原来逐字节同形。
- **free.wrist y 轨**（forearms-A）、**绕掌法线转手**（o-seated-fig4）。

| 动作 | 版本 | 改法 | 前 → 后 | 结论 |
|---|---|---|---|---|
| glute-max-C | lfx4 | 中立握，手绕掌法线转 50°，把手随手转（handles.seg） | 腕偏 57.8 → 12.9°；握把接触 6.2/6.0 → 6.1/5.9 mm；穿入 0 → 0；裁图目视：双手握住把手，把手顺前臂方向，自然 | 过 |
| h-bent-knee-calf-raise | lfx1 | 加性腕偏移 | 手离目标 30.5/31.3 → 2.0/2.0 mm；大腿接触 −4.8 mm（≤5；右手有符号读数 −29.9 是符号翻转，无符号 2.0、入 >5 mm 顶点 0） | 过 |
| h-chair-step-up | lfx1 | 加性腕偏移 | 30 → 2.0 mm；腕偏 25.6 → 20.9° | 过 |
| n-pelvis-circle | lfx2 | touch.clear 0.034 → 0.009（lfx1 偏移被 touch 解算抵消，无效） | 26–33 → 2.5–7.6 mm（髋折痕 −28 是符号翻转，无符号 5.7） | 过 |
| n-seated-squeeze | lfx1 | touch.clear 0.0328 → 0.006 | 29 → 1.5–2.9 mm | 过 |
| o-seated-ham | lfx1 | 加性腕偏移 | 25–38 → 2.0 mm | 过 |
| o-stand-sidebend | lfx1 | 加性腕偏移 | 23–33 → 2.0 mm | 过 |
| h-biceps-self | lfx1 | 加性腕偏移；spec id 仍为 h-biceps-self-r8（native-action-hand-pose-r2 锁定此 id），`lfxId` 字段指新文件 | 手入身体 18.5 → ≤3.7 mm | 过 |
| h-sumo-pry | lfx4 | 双掌共同 z 偏移（lfx3 只移 z 不够） | 穿入 19–30 → 0；手离胸 1.4–4.6 mm，前臂 ≤3.6 mm | 过 |
| n-slider-lateral | lfx1 | 双掌各移半个间隙 | 合十间隙 60.3 → 2.0 mm | 过 |
| n-squat-shift | lfx2 | 同上（基础 spec 已是 legacy-fix-r1 的 n-squat-shift-lfx1） | 合十间隙 60.3 → 2.0 mm | 过 |
| quadriceps-C | lfx1 | 加性腕偏移到侧把手 | 扶把差距 39.5/40.6 → 2.0/2.0 mm；穿入 0 → 0；离大腿 37.2/38.0 → 39.7/38.8 mm（不变差）；腕偏 12.7 → 6.0° | 过 |
| forearms-A | lfx1 | free.wrist y 加性轨，只在接缝窗口（左 f202→f10、右 f192→f0） | 空手（停在 free 目标的手）最低点 11.4 / 12.0 → 3.0–3.3 mm（密集帧 f0/1/2/10/202/210/220/230/238，左 f0–f10、右 f202–f238）；手不入地；其余帧（f40/80/120/160/188/190）手最低点 1.2 / 2.1 与修前相同；入地读数 f40/f160 −1.5 mm 与修前相同（非手部），f210/f220 −1.6/−1.4 mm 修前密集 dump 未采这两帧、手在 3 mm，不是本改动带来的 | 过 |
| o-seated-fig4 | lfx4 | lfx2（绕桡尺轴屈 12° + 抬 10 mm）再绕掌法线转 −4°（lfx3 转 +4° 腕偏变差 46.8°，未选） | 右手腕背伸 68–80 → 47.5–60.3°；|腕偏| max 39.9 → 39.3°；右手离大腿 18.4 → 12.2 mm（空手，不接触）；左手扶脚 −2.9…−3.2 不变 | 过（本项口径：背伸 ≤70° 且腕偏不比修前 39.9° 差） |
| h-kneeling-thread-needle | lfx1/lfx2（探针，不收） | 见下 | — | 做不到 |

### 3b 做不到清单

| 动作 | 卡在哪 | 原因 |
|---|---|---|
| h-kneeling-thread-needle | 穿针手入身体（修前 −30 mm） | lfx1 改到 −6.3 mm 但右腕偏 +4°、入地 −4.7 mm；lfx2（只把左手外移 60 mm）能把穿入修到 +1.6 mm 离体，但膝和小腿入地从 −1.7 加深到 −8.0 mm（接触变差，按规则不收）。两轮用完，spec 保持现行 |

### glute-max-C（更正 §5）

§5 把 glute-max-C 记为做不到（肘 pole ±0.25 m 腕偏仍 58°）。b3b 改器械：lfx4 让双手绕各自掌法线转 50°（中立握，掌心仍朝中线；腕点、pole、扭转不变），把手绕腕点随手转（手坐标系里的握点不变，V5 grip / grip2 常数照用）。把手用 `props-reversehyper.js` 新增的可选 `handles.seg` 显式给端点（0.20 m 杆，握点下 0.13 m / 上 0.07 m，立柱从低端接机架）；不设 seg 的动作把手与原来相同。结果：腕偏 57.8 → 12.9°，握把接触 6.2/6.0 → 6.1/5.9 mm，穿入 0。V5 裁图（`/tmp/g4crop.png`，m/png.g4）目视：两手握住把手，把手斜向下前、与前臂同向，自然。glute-max-C 从 §5 移出。

### 3b 目录配方与样片卡

写进 `catalog/production/legacy-fix-r2/recipes/`（`tools/legacy-fix-r2/mkrecipe.py`，legacyFixR2.history 追加一条）：glute-max-C（lfx1 → lfx4）、h-bent-knee-calf-raise、h-chair-step-up、n-pelvis-circle、n-seated-squeeze、o-seated-ham、o-stand-sidebend、h-biceps-self、h-sumo-pry、n-slider-lateral、n-squat-shift、quadriceps-C、o-seated-fig4、forearms-A（共 14 个）。

探针 spec 一起提交（只增不删，没有配方指向）：h-kneeling-thread-needle-lfx1/2、h-sumo-pry-lfx3、n-pelvis-circle-lfx1、o-seated-fig4-lfx1/2/3。

样片卡：`tools/legacy-fix-r2/produce-r2-b3b.mjs`（照 produce-r2-b3a.mjs；不读 PYTHONPATH，--dry-run 最后一行报 pythonDeps；MODIFIED 加 `drill-anim/page/props-reversehyper.js`），8 个代表动作：glute-max-C、h-chair-step-up、n-pelvis-circle、o-seated-ham、h-sumo-pry、h-biceps-self、n-squat-shift、quadriceps-C，全部 V5 渲染器。本批没有上传、发包、切指针、合并、打 tag、派渲染机。

## §3c hark-sk 定法（2026-11-23 16:47 CST）— 单列报开哥

| 动作 | 现状 | 定法 |
|---|---|---|
| h-kneeling-thread-needle | 现行 spec 不变（手插身体约 30 mm）；lfx1/lfx2 均以膝胫入地加深换穿入 | 接受现状，不再改；单列报开哥 |
| o-seated-fig4 | lfx4：腕背伸 68–80 → 47.5–60.3°，腕偏 39.9 → 39.3°（仍 >35） | 收下 lfx4；腕偏单列报开哥 |
