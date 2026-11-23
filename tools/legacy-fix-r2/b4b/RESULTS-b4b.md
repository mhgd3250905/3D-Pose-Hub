# 旧动作修复 r2 第 4 批续作结果（b4b，2026-11-23，分支 codex/legacy-fix-r2-b4b）

本批续作放在新分支 **`codex/legacy-fix-r2-b4b`**（从 `codex/legacy-fix-r2-b4` 头 5fdf838c 开）。b4 分支一个提交都没加。
原因：b4 卡要求 `git diff RENDER(e8243072) HEAD` 在 `tools/legacy-fix-r2/` 与 `catalog/production/legacy-fix-r2/text` 以外为空，而 b4b 要新增 `drill-anim/specs/*-lfx*.js`，还要改 `catalog/production/legacy-fix-r2/recipes/` 下的两个配方。这两类都在 b4 卡的排除范围以外，提交到 b4 上 b4 卡的 dry-run 就会被拒。

量法同 b4：`tools/legacy-fix-r2/b2/probe2.mjs`（V5 + crotchfix r2；h-knee-hug 用 V5r2 扩展）导出网格，然后用 `b2/measure.py` 量，带子另用 `b4/bandpen.py`。本批新增两个工具：
- `b4b/unionpen.py`：A 区域对 B1+B2… **合并表面**的带符号距离（规则同 contact.py）。原因：measure.py 一次只对一个区域判符号，而 V5 的每个区域都是一块开口的皮，A 的顶点贴在 B 的切口边缘时（比如手贴在另一只手前臂的腕部切口、骨盆与大腿的交界），会按到切口的距离读成 −25 到 −30 mm，其实它在闭合的体表之外。把前臂和它那只手、大腿和骨盆合起来量，切口闭上了，读数才是真的。
- `b4b/wristfold.py`：不依赖 measure.py 的标定手轴，直接用网格量腕部折角：前臂轴（V5 forearm → hand 骨原点）与“腕点 → 离腕 60–90 mm 的手部顶点均值”（掌骨头处）之间的夹角。另给出手部顶点沿前臂轴的位置（5/50/95 百分位，负值表示手在前臂旁边，也就是手往回折），以及 hub 关节上的同一个角。

沙箱目录：`/workspace/work/lfx-b4/`（m/ 放量测结果，rc/ 放沙箱配方）。本批没有上传、发包、切指针、合并、打 tag，也没派渲染机。

## ① h-band-biceps-curl：lfx3 定稿（过线）
做法：放弃 r6 的 id，按 face-pull / row 的做法来。`bandgrip.mjs` 以 **r5**（没有 U 形架，带子端点在原握柄中心）为底，生成 `drill-anim/specs/h-band-biceps-curl-lfx3.js`，spec id 就是 `h-band-biceps-curl-lfx3`。不再带 `actionCorrective` / `fixedBandHandles`，所以页面不装 fixed-band-handles-r1。V5 grip 双手握带（32 mm 通道），`--exit -0.058`：带子在通道里走一小段，从小指端出拳，然后去脚底。

| 量 | 前（r6，开掌，带子停在 U 形架接点） | 后 lfx3 |
|---|---|---|
| 带子离手（bandpen gap，L/R） | 33.6–34.5 mm | 0–7.8 mm（f0/120 为 0 / 1.6，f40–80 为 6.5–7.8，带子在拳内通道里，与 row lfx2 的 6.0 同理） |
| 带子穿入（bandpen 第 8 顶点 / 最深） | 0（带子没进拳） | **0 / 0.2 mm** |
| 手指顶点在带内（bandpen n） | 0 | f0/120 左手 3 个（≤0.2 mm 的皮肤接触），其余帧 0：不从手指里穿过 |
| measure.py 带子读数（参考） | gap 35.2–39.2 | gap 1.0–8.0，pen 0 |
| **腕偏**（\|dev\|） | 10.1–10.2° | **10.1–10.2°（不变）**；背伸 3.6–3.7°（不变） |
| 其他 | — | 入地 0；手离大腿 33.8 / 34.1 mm（前 29.9 / 29.5） |

特写（沙箱，没提交）：f80 左手。带子在 grip 钩形通道里，从小指端出来往下走，和 row lfx2 的样子一致。
**配方** `catalog/production/legacy-fix-r2/recipes/h-band-biceps-curl.json`（mkrecipe.py，基准 `remaining32-r4/groups/gap/h-band-biceps-curl.json`）做了这些改动：
- spec 指向 lfx3；
- 删掉 `actionCorrective`（fixed-band-handles-r1）、`dependencies`（fixed-band-handles-r1）、`specId`（r6）；
- `source.files` 去掉 r6 和 fixed-band-handles 的文件锁定（只留 r5），去掉 `source.candidateReason`；
- `nameZh` 去掉“（带握柄）”，改成“站姿踩带弹力带弯举”。理由：现在已经没有握柄。这一条是我自己定的，hark-sk 不同意可以恢复。
- 删掉的内容逐项记在 `legacyFixR2.dropped` 里。

## ② h-knee-hug：lfx5 定稿（过线）
| 版本 | 改法 | 抱膝帧 f0/20/120/140 入胫（L / R） | 放开帧 f40/60/80 离胫 | 结论 |
|---|---|---|---|---|
| 前 lfx3 | hook 手指权重 1 | **−25.2/−24.5、−24.5/−23.9、−23.9/−24.3、−24.5/−24.9 mm** | −3.8..+7.7 mm | — |
| lfx4 | 全程 hook 0.45 | −4.0/−1.5、−1.4/+1.9、−3.9/−0.9、+1.0/+1.4 | **+20.3..+26.0（手指离开小腿）** | 不收 |
| **lfx5** | hook 权重跟随 spec 自带的 hug 轨：w = 0.45 + 0.55·hug（hug 0 = 抱紧，1 = 放开） | **−4.0/−1.5、−3.0/−2.9、−3.9/−0.9、−3.0/−2.8 mm** | +2.0..+8.2 mm（仍贴着小腿） | **过** |

lfx5 其余读数与 lfx3 相同：腕偏 15.8–30.7°、背伸 −52.5..−60.1°（掌屈），手离大腿 25–53 mm，入地 0。用合并表面（shin+thigh，unionpen.py）复核，lfx5 读数与单区域相同（f0 −4.0 mm）；lfx3 合并读数为 −21.8 mm，说明原来那 −25 mm 是真穿模，不是切口伪读。
掌位（lfx2/lfx3 的偏移）、姿态、时间轴、镜头都没动，抱膝的样子保留：抱紧时指腹贴在胫骨面上，放开时照旧钩握。
**特写（同 b4 视角：沿 knee→ankle 轴 6 视图，胫 / 大腿半透明，红 = measure 判在胫内的手部顶点）**：
- `tools/legacy-fix-r2/b4b/h-knee-hug-lfx5_f000_handL.png`（读数 −4.0 mm，只有两个指尖指腹的一点点红）
- `tools/legacy-fix-r2/b4b/h-knee-hug-lfx5_f000_handR.png`（读数 −1.5 mm）
- 修前对照：`tools/legacy-fix-r2/b4/h-knee-hug_f000_handL.png` / `_handR.png`

**配方** `catalog/production/legacy-fix-r2/recipes/h-knee-hug.json`：spec 指向 lfx5，legacyFixR2.history 追加 lfx3 → lfx5。渲染器仍是 V5r2（render-masters-v5r2）。

## ③ t-standing-clasp-chest-opener：保持 lfx4（复核后已过线，没有新版）
lfx4 的 handL|forearmR、handR|forearmL ≈ −29 mm 和 handR|thighR −29.8 mm（f0），**都是 measure.py 单区域判号在切口边缘的伪读数**。对闭合表面量：

| 量（lfx4，f0/40/120/200） | measure.py 单区域 | unionpen 合并表面 |
|---|---|---|
| 左手 → 右手 + 右前臂 | forearmR −28.4..−29.7 | **−9.3..−9.4 mm**（就是两手互插那一处） |
| 右手 → 左手 + 左前臂 | forearmL −29.0..−29.9 | **−6.8 mm** |
| 右手 → 右大腿 + 骨盆（f0） | thighR −29.8 | **+0.7 mm**（手背轻贴骶部） |
| 两手互插 | 9.3–9.4 mm | 9.3–9.4 mm |

特写（沙箱）：lfx4 f120 被标红的是左手腕根贴着右手腕的几个顶点；lfx6 f0 被标红的是右手指节贴在骨盆（绿）中间的顶点，离大腿区域还远。两处都在对方的闭合体表上或很浅（≤9.4 mm）。
试过一版 lfx6（`drill-anim/specs/t-standing-clasp-chest-opener-lfx6.js`，作为记录提交，没有配方引用）：两手绕指节附近的支点各转 8°，腕部张开成小 V 形。结果单区域的前臂读数变成 +41..+46 mm，但两手互插从 9.3 升到 **12.4 mm**（超线），thighR 仍读 −29.9（合并表面 −4.1）。所以不收，配方仍指向 lfx4，不改。
**为什么 clasp 换量法（b4c 补记，hark-sk 要求写明）**：原量法（measure.py / contact.py）一次只对一个身体区域判符号，把每个区域当成一块**开口的皮**来量。V5 的前臂、手、大腿、骨盆在模型里是分开的区域，交界处是切口。手贴到另一区域的切口边时（这里是手腕根贴着对侧前臂的腕部切口、指节贴着大腿与骨盆的交界），最近的顶点在切口边上，判号会把它读成“在里面”，深度就是到切口的距离，所以出现约 −29 到 −30 mm 的伪读，其实那些顶点在闭合体表之外。`b4b/unionpen.py` 改成对**闭合表面**量：把前臂和它那只手、大腿和骨盆合起来当一个面，切口闭上了，读数才是真的穿入深度。按闭合表面量，左手 → 右手 + 右前臂 9.3 mm、右手 → 左手 + 左前臂 6.8 mm（也就是两手互插那一处），都 ≤10 mm。同一个工具对 h-knee-hug lfx3 量出 −21.8 mm（真穿模，见 ②），说明它不会把真穿模量没。

**结论**：clasp 在 r2 量法（合并表面）下两手互插 ≤9.4 mm、入对侧前臂 ≤9.4 mm、入大腿 / 骨盆 ≤0.7 mm，都 ≤10 mm。没有新版。b4b 样片卡因此不含 clasp，它由 b4 卡渲染 lfx4。

## ④ h-band-pull-apart 腕偏 69.6° / 背伸 −145°：**不是量法问题，是真的折腕**
measure.py 的轴定义（contact.py `wrist()`）：
- f = 前臂单位向量（V5 forearm 骨原点 → hand 骨原点）；
- h、n = hand 骨的手指轴和掌法向，在 serratus-A 掌心贴地的 f0 上标定（左手 h = (0.9825, 0.0548, 0.1778)，n = (0.0607, −0.9978, −0.0276)，右手 x 镜像）；
- ext = atan2(f·n, f·h)，dev = asin(f·(h×n))。

公式在手与前臂夹角 < 90° 时成立。超过 90° 后 ext 用 atan2 绕到 ±180° 一侧，ext 和 dev 就不能分开当成“背伸 / 偏斜”来读了。所以 −145° 这个“背伸”读数本身没有解剖意义，但它对应的大折角是真的。三项独立复核（`b4b/wristfold.py`，lfx0 与 lfx1 相同）：

| 帧 | 网格折角（前臂轴 vs 掌骨头方向） | 手部顶点沿前臂轴位置 5/50/95%（mm，负 = 在前臂旁边） | hub 关节折角（elbow→wrist vs wrist→palm） | measure ext / dev |
|---|---|---|---|---|
| f0 / f120 | **150°** | −124 / −94 / −23 | 152° | −148.7 / −25.6 |
| f40 / f160 | **117°** | −93 / −55 / +7 | 110° | −145.7 / −68.5 |
| f80 / f200 | **116°** | −92 / −54 / +9 | 109° | −144.8 / −69.6 |
| 对照 face-pull lfx1 f0 | 33° | +12 / +83 / +119 | 25° | 13.2 / −23.8 |

- 前臂网格确实沿 f 方向（离腕 40–80 mm 的前臂顶点与 −f 只差 0.3°），骨骼和网格一致，前臂轴没有翻。
- 手的网格大半在腕点**后面**、前臂旁边（中位 −54 mm），hub 源姿态的 palm 点也在腕后面（f80：腕 z 0.290，palm z 0.222）。所以手是真的往回折了 115–150°，源 spec（h-band-pull-apart-r2 → r2-kn1 → r3）就是这样，V5 照着画了。lfx1 只改手指和带子端点，所以修前修后完全一样。
- 特写：`tools/legacy-fix-r2/b4b/h-band-pull-apart_f080_wristfold.png`（lfx1 f80 左臂，视线垂直于前臂和手所在的平面）。手掌折回来压在前臂上，带子也从前臂里穿过。

**结论**：这不是量法错误，读数如实。ext / dev 这两个数在 > 90° 时不能分开读，应该看总折角：f0/120 为 150°，f40–200 为 115–117°。这是解剖上不可能的折腕，需要单独修 pull-apart 的手部朝向（源 spec 的 hand finger / normal 目标），本批没有修，留给 hark-sk 定。另外 b4 已经定稿的 h-band-pull-apart lfx1 也带着这个问题。它不在 b4 卡里（没渲染），但目录配方已经指向 lfx1。

## 做不到 / 单列
- 本批要求的三项修复都过线，或复核后已过线（clasp）。
- **h-band-pull-apart 折腕 115–150°**（见 ④）：真实姿态问题，本批不修。
- h-band-biceps-curl `nameZh` 改名是我自己定的（见 ①），可以恢复。

## 样片卡
`tools/legacy-fix-r2/produce-r2-b4b.mjs`：PLAN 两个动作，按渲染顺序是 h-band-biceps-curl（V5）→ h-knee-hug（V5r2）。RENDER 固定在本文件所在的内容提交上（卡内 RENDER 常量）。默认输出 `F:/PoseHub-v3/runs/2026-11-23_legacy-fix-r2-b4b_<RENDER7>`，QA 孤儿分支 `qa/legacy-fix-r2-b4b`。BASE / ADDED_OK / MODIFIED 与 b4 卡相同。
