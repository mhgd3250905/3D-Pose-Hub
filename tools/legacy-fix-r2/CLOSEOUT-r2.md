# 旧动作修复 r2 周期收尾（CLOSEOUT-r2）

2026-11-23 · 只写文档：本提交不渲染、不上传、不发 pack、不切指针、不合并、不打 tag。

## 0. 证据来源

| 来源 | 分支 @ 提交 | 用到的文件 |
|---|---|---|
| 审计 r2（285/285） | `codex/legacy-audit-r2` @ 13a8ff75 | `tools/legacy-audit-r2/findings/FINDINGS-r2.json`（280 条 findings + 2 条工具自判误报）、`FINDINGS-r2.md`、`REVIEW-r2-closeout.md`、`FINDINGS-A-static.md` |
| 第 1 批（裆部补丁默认开、abs-B/abs-C）+ 裆部回归 | `codex/legacy-fix-r2` @ 1f95801e（本提交之前） | `CHANGES.md`、`crotch-regression.md/.csv`、`crotch/applied.json`、`produce-r2-b1.mjs` |
| 第 1 批 hk | `codex/legacy-fix-r2-hk` @ b80768c5 | `produce-r2-b1hk.mjs`、h-half-kneeling-quad-stretch lfx1 |
| 第 2 批 b2 / b2b / b2c | `codex/legacy-fix-r2-b2` @ 2136542d | `tools/legacy-fix-r2/b2/RESULTS-b2.md`、`grip-rules.json`、`produce-r2-b2{,b,c}.mjs` |
| 第 3 批 b3a / b3b / §3c | `codex/legacy-fix-r2-b3` @ c0b64929 | `tools/legacy-fix-r2/b3/RESULTS-b3.md`、`produce-r2-b3{a,b}.mjs`、`catalog/production/legacy-fix-r2/recipes/`（80 个目录配方） |
| 裆部特写 | `codex/legacy-fix-r2-crotch-qa` @ bd308a4d | `tools/legacy-fix-r2/crotch-qa/index.md` |
| 误报记录 | `codex/legacy-fix-r2`（及审计分支）`tools/legacy-fix-r1/false-positive.md` | 只有 r1 的误报（h-floor-nordic、o-supported-march、b5 分诊）；r2 的误报结论在 REVIEW-r2-closeout「判误报 / 不计」和 RESULTS-b2/b3「只复核」里，本文件按这两处归类 |

样片批次（hark-sk 判过）：b1 @ 2e176f6b、hk(b1hk) @ b66d6316、b2 @ 3836e06c、b2b @ 024f36ec、b2c @ d012c966、b3a @ 887aa53d、b3b @ 2fee8b15。b3a、b3b 今天由渲染机出片（F 盘 `2026-11-23_legacy-fix-r2-b3a_887aa53`、`…_b3b_2fee8b1`），hark-sk 已判。

归类口径：
- **已修并有样片**：目录配方现在指向的 spec（b3 头上）就是某个样片卡里的 spec；裆部（B 类）条目只要该动作出现在任一样片卡里就算（裆部补丁是渲染器级，各卡都按默认 r2 出片）。
- **已修无样片**：有修复（目录配方 / 裆部补丁默认开）并有量测，但最终 spec 没出过样片；样片是旧版 spec 的，在备注里写明。
- **判误报**：审计工具自判、REVIEW 判误报、或修复批次复核为误报 / 原本过线。
- **接受现状**：审计条目本身按 hark-sk 定法不再改。修后仍有残留但条目已修的，条目记「已修」，残留单列在 §3。
- **尚未处理**：r2 各批都没派过的。

## 1. 数量

> **集成分支补记（2026-11-23，codex/legacy-fix-r2-int）**：本节是第 4 批之前（0b1638f4）的口径。b4 / b4b / b4c 之后「尚未处理」清零，新数量见 **§6.2**；§5 逐条表已按 b4 后改了 27 行的归类。

按 findings 条目计（一只手一条），282 = FINDINGS-r2.json 的 280 条 + 工具自判误报 2 条：

| 归类 | 条目数 | 其中 严重 / 明显 | 其中 A / B / C | 涉及动作数 |
|---|---|---|---|---|
| 已修并有样片 | 81 | 39 / 42 | 65 / 14 / 2 | 31 |
| 已修无样片 | 155 | 108 / 47 | 98 / 57 / 0 | 98 |
| 判误报 | 21 | 9 / 12 | 20 / 0 / 1 | 15 |
| 接受现状 | 1 | 0 / 1 | 1 / 0 / 0 | 1 |
| 尚未处理 | 24 | 2 / 22 | 24 / 0 / 0 | 11 |
| 合计 | 282 | 158 / 124 | 208 / 71 / 3 | 147（去重） |

同一动作可能分属多类（如 h-band-row 的裆部已修、手握弹力带未处理），所以动作数相加 > 147。

- 已修并有样片（31 个动作）：abs-B、abs-C、forearms-B、forearms-C、glute-max-C、h-biceps-self、h-bilateral-farmer-hold-native、h-bilateral-upper-back-hug、h-chair-step-up、h-db-curl、h-db-row、h-fixed-bar-vertical-pull、h-goblet-squat、h-pike-scapular-elevation、h-straight-arm-hang-native、h-sumo-pry、n-pelvis-circle、n-squat-shift、n-thomas-test、n-wide-fold、o-seated-ham、o-stand-quad、quadriceps-C、s-figure4、s-seated-fold、t-floor-tuck-hold、t-frog-stand、t-hanging-leg-raise、t-lsit-wide、t-vsit、triceps-C
  - 按样片批次：b1 = t-floor-tuck-hold、abs-B、abs-C（裆部）；b2 = h-db-row、n-wide-fold、h-pike-scapular-elevation、s-figure4、o-stand-quad、triceps-C（forearms-B 裆部）；b2b = h-goblet-squat、forearms-B、n-thomas-test、h-bilateral-upper-back-hug；b2c = forearms-C、h-bilateral-farmer-hold-native；b3a = t-lsit-wide、t-vsit、h-db-curl、s-seated-fold、t-frog-stand、t-hanging-leg-raise、h-fixed-bar-vertical-pull、h-straight-arm-hang-native；b3b = glute-max-C、h-chair-step-up、n-pelvis-circle、o-seated-ham、h-sumo-pry、h-biceps-self、n-squat-shift、quadriceps-C。
  - hk 样片（h-half-kneeling-quad-stretch lfx1）只覆盖握脚背；目录配方已是 lfx2（加扶胯），所以该动作的审计条目记在「已修无样片」。
- 已修无样片（98 个动作）：abs-C、chest-B、chest-C、deltoids-B、erectors-C、forearms-A、h-band-chest-fly、h-band-hip-ir、h-band-pallof、h-band-row、h-band-shoulder-ir、h-band-stepout、h-band-triceps-pressdown、h-bear-plank、h-bent-knee-calf-raise、h-catcow-quad、h-chair-elbow-triceps-stretch、h-chair-lat、h-chair-single-leg-hip-thrust、h-chair-sit-to-stand、h-chair-tspine、h-close-stance-forward-fold-native、h-db-calf-raise、h-db-floor-fly、h-db-floor-press、h-db-front-raise、h-db-hammer-curl、h-db-kickback、h-db-lateral、h-db-overhead-triceps-extension、h-db-press、h-db-rdl、h-db-reverse-curl、h-db-reverse-fly、h-db-split-squat、h-db-supported-calf-raise、h-db-zottman-curl、h-dd-shoulder、h-good-morning、h-half-kneeling-quad-stretch、h-hip-gate、h-kb-swing、h-knee-hug、h-kneeling-thread-needle、h-open-book、h-overhead-triceps-stretch、h-pike-pushup、h-quadruped-open、h-quadruped-rockback、h-reverse-crunch、h-suitcase-hold、h-suitcase-march、h-supine-bilateral-leg-raise、h-supine-twist、h-tabletop、hip-abductors-C、hip-flexors-A、hip-flexors-C、lats-C、n-seated-knee-lift、n-seated-squeeze、n-slider-lateral、n-windshield、o-chair-knee-extension、o-seated-calf-raise、o-seated-catcow、o-seated-fig4、o-seated-hip-er、o-seated-sidebend、o-stand-sidebend、o-supported-hip-airplane、o-supported-single-leg-rdl、o-wall-hip-hinge-stretch、obliques-B、obliques-C、rotator-cuff-B、rotator-cuff-C、s-lizard、scapular-B、serratus-C、t-elevated-pike-hold、t-kneeling-wrist-flexor-stretch、t-lsit-open-close、t-lsit-tuck、t-lsit-vsit-circles、t-pbar-support-swing、t-pike-hold、t-seated-forearm-rotation、t-seated-shoulder-ext-slide、t-self-resisted-wrist-extension、t-self-resisted-wrist-flexion、t-straddle-active-lift、t-supine-straddle-open-close、t-tuck-lsit-hold、t-tuck-planche、t-wide-side-squat-shift、triceps-B、w-chair-hip-thrust
  - 其中 57 条是只靠裆部补丁默认开修的 B 类（数据见 crotch-regression.md；看过特写的在证据栏注明 crotch-qa）。
  - 最终 spec 比样片新的：abs-C（样片 lfx1 → 配方 lfx2）、h-band-pallof（lfx1 → lfx2）、hip-abductors-C（lfx1 → lfx2）、h-db-overhead-triceps-extension（b2c lfx2 → lfx3）、h-half-kneeling-quad-stretch（hk lfx1 → lfx2）。
  - **h-knee-hug 要留意**：lfx3 钩指，抱膝帧量测仍读入胫 24 mm（RESULTS-b2 判断为折叠处判号问题、目视未见穿模），§6 已划掉，但找不到单独的 hark-sk 目视记录，也没出过样片；建议合并前补看一眼。
- 判误报（15 个动作）：forearms-C、h-db-shrug、h-inner-thigh、h-open-book、o-seated-twist、o-wall-hip-hinge-stretch、obliques-B、t-kneeling-fist-plank、t-neck-wrist-finger-wakeup、t-planche-lean、t-pseudo-planche-pushup、t-pseudo-planche-pushup-v2、t-seated-forearm-rotation、t-standing-wrist-flexor-stretch、t-tuck-lsit-hold
- 接受现状（1 个动作）：h-kneeling-thread-needle（见 §3）
- 尚未处理（11 个动作，24 条）：见 §2

## 2. 尚未处理（全列）

> **集成分支补记（2026-11-23，codex/legacy-fix-r2-int）：b4 / b4b / b4c 之后本节清零。** 原来的 11 个动作（24 条）逐个归类如下；下面的原表留作记录。

| 动作 | 条目 | 现在归类 | 定稿 spec | 样片 | 依据 |
|---|---|---|---|---|---|
| lats-B | 4（2 严重 + 2 明显） | 已修并有样片 | lats-B-lfx1 | b4 @ e8243072 | RESULTS-b4 §1①：开掌压把手 → hub 抓握拳，手离把手 0.8/1.4 → 0 mm；审计的「插入 20 mm」r2 量法复现不出 |
| h-band-biceps-curl | 2 | 已修并有样片 | h-band-biceps-curl-lfx3 | b4b @ 6bcb5da0 | RESULTS-b4b ①：放弃 r6 id，V5 grip 直接握带，离手 33.6–34.5 → 0–7.8 mm，穿入 0 |
| h-band-face-pull | 2 | 已修并有样片 | h-band-face-pull-lfx1 | b4 @ e8243072 | RESULTS-b4 §1②：离手 20.9–23.1 → 0，穿入 ≤3.6 mm |
| h-band-leg-out | 1 | 已修并有样片 | h-band-leg-out-lfx2 | b4 @ e8243072 | RESULTS-b4 §1②：右手 grip，离手 11.9–12.3 → 7.0–7.5（拳内），穿入 0 |
| h-band-pull-apart | 2 | 已修并有样片 | h-band-pull-apart-lfx2 | **b4c @ a5f7722b** | RESULTS-b4c：b4 lfx1 带真实折腕 115–150°（b4b ④），lfx2 腕回中立，网格折角 23.7–25.4°、腕偏 ≤12.7°、带子不穿前臂、离手 0–3.9 mm |
| h-band-row | 2 | 已修并有样片 | h-band-row-lfx2 | b4 @ e8243072 | RESULTS-b4 §1②：离手 4.0–12.1 → 6.0（拳内），穿入 0 |
| h-towel-behind | 2 | 已修并有样片 | h-towel-behind-lfx1 | b4 @ e8243072 | RESULTS-b4 §1②：离手 12.7–13.4 → 0.4–2.7，穿入 0 |
| h-towel-pass | 2 | 已修并有样片 | h-towel-pass-lfx2 | b4 @ e8243072 | RESULTS-b4 §1②：穿入 ≤1.7 mm，拇指端出拳 |
| h-towel-pulldown | 2 | 已修并有样片 | h-towel-pulldown-lfx2 | b4 @ e8243072 | RESULTS-b4 §1②：离手 0–0.9，穿入 ≤0.4 mm |
| t-standing-clasp-chest-opener | 3 | 已修并有样片 | t-standing-clasp-chest-opener-lfx4 | b4 @ e8243072 | RESULTS-b4 §1③ + b4b ③：两手互插 18.6–19.2 → 9.3–9.4 mm；前臂 / 大腿 −29 mm 是切口伪读，合并表面 ≤9.4 mm |
| t-straight-arm-side-plank-switch | 2 | **接受现状（单列 §3）** | 原 spec 不变 | — | RESULTS-b4 §1④：lfx1–lfx3 都不如原 spec（腕角跟引擎缓动 w，侧滚先把手带离地） |

同时归类变了的（不在原 11 个里）：
- **h-knee-hug**（2 条：A 抱膝开掌、B 裆部）：已修无样片 → **已修并有样片**，lfx5，样片 b4b @ 6bcb5da0（RESULTS-b4b ②：抱膝帧入胫 −25 → ≤4.0 mm）。§1 里「h-knee-hug 要留意」一条到此解决。
- **h-band-row 裆部**（B 类 1 条）：已修无样片 → 已修并有样片（该动作在 b4 卡里，裆部补丁按渲染器默认 r2 出片）。
- h-kneeling-thread-needle、o-seated-fig4、≤35° 腕偏清单：仍是接受现状单列，见 §3，不变。

原表（第 4 批之前）：

全部是 A 类（手握持 / 互扣 / 撑地），r2 各批都没派过。2 条严重（lats-B），其余 22 条明显。

| 动作 | 类 | 级别 | 问题（审计原文） |
|---|---|---|---|
| lats-B | A | 严重 | 左手持 band/dHandle（配方 fixed-grasp），V5 普通张开手（未开 hubGraspHands/grip） |
| lats-B | A | 严重 | 右手持 band/dHandle（配方 fixed-grasp），V5 普通张开手（未开 hubGraspHands/grip） |
| h-band-biceps-curl | A | 明显 | 左手拉 band（配方 fixed-grasp），V5 普通张开手 |
| h-band-biceps-curl | A | 明显 | 右手拉 band（配方 fixed-grasp），V5 普通张开手 |
| h-band-face-pull | A | 明显 | 左手拉 band（配方 fixed-grasp），V5 普通张开手 |
| h-band-face-pull | A | 明显 | 右手拉 band（配方 fixed-grasp），V5 普通张开手 |
| h-band-leg-out | A | 明显 | 右手拉 band（配方 fixed-grasp），V5 普通张开手 |
| h-band-pull-apart | A | 明显 | 左手拉 band（配方 fixed-grasp），V5 普通张开手 |
| h-band-pull-apart | A | 明显 | 右手拉 band（配方 fixed-grasp），V5 普通张开手 |
| h-band-row | A | 明显 | 左手拉 band（配方 fixed-grasp），V5 普通张开手 |
| h-band-row | A | 明显 | 右手拉 band（配方 fixed-grasp），V5 普通张开手 |
| h-towel-behind | A | 明显 | 左手拉 band（配方 fixed-grasp），V5 普通张开手 |
| h-towel-behind | A | 明显 | 右手拉 band（配方 fixed-grasp），V5 普通张开手 |
| h-towel-pass | A | 明显 | 左手拉 band（配方 fixed-grasp），V5 普通张开手 |
| h-towel-pass | A | 明显 | 右手拉 band（配方 fixed-grasp），V5 普通张开手 |
| h-towel-pulldown | A | 明显 | 左手拉 band（配方 fixed-grasp），V5 普通张开手 |
| h-towel-pulldown | A | 明显 | 右手拉 band（配方 fixed-grasp），V5 普通张开手 |
| lats-B | A | 明显 | 左手插进 dHandle 20 mm（张开手模穿过把手/杆，随抓握手一起修） |
| lats-B | A | 明显 | 右手插进 dHandle 20 mm（张开手模穿过把手/杆，随抓握手一起修） |
| t-standing-clasp-chest-opener | A | 明显 | 文字要两手互扣/环抱：交扣 — V5 张开手，查两手接触/穿模 |
| t-standing-clasp-chest-opener | A | 明显 | 左手插进 handR 14 mm（16/16 帧） |
| t-standing-clasp-chest-opener | A | 明显 | 右手插进 handL 14 mm（16/16 帧） |
| t-straight-arm-side-plank-switch | A | 明显 | 左手悬空腕背伸 84°（>70° 2/24 帧） |
| t-straight-arm-side-plank-switch | A | 明显 | 右手悬空腕背伸 84°（>70° 2/24 帧） |

说明：
- lats-B 是唯一的严重级：配方 fixed-grasp + dHandle，V5 张开手且插进把手 20 mm；不在 b2 的 grip-rules.json（62 个动作）里，属漏派。按 2a 的 hub 规则（同 h-band-* D 把手）处理应该是一轮的事。
- 弹力带 / 毛巾 8 个（h-band-biceps-curl、h-band-face-pull、h-band-leg-out、h-band-pull-apart、h-band-row、h-towel-behind、h-towel-pass、h-towel-pulldown）：静态规则只看配方 fixed-grasp + 「拉 band」，没有渲染接触数据；其中 h-band-leg-out 也在 FINDINGS-A-static「提示（只是配方标签）」名单里，可能只要看图判误报。
- t-standing-clasp-chest-opener：「十指交扣」两手互插 14 mm（16/16 帧），需要 v5r2 手形（同 t-standing-wrist-flexor-stretch 的做法）。
- t-straight-arm-side-plank-switch：撑地手 2/24 帧悬空腕背伸 84°（转换瞬间），先看图再定。

## 3. 接受现状（单列，报开哥）

| 动作 | 残留 | 数值（修后） | 定法 / 出处 |
|---|---|---|---|
| t-straight-arm-side-plank-switch（int 补记） | 换手撑地的转换瞬间 2/24 帧悬空、腕背伸 84–94°（撑地手型） | 原 spec 不变 | b4 试 lfx1–lfx3：推迟抬手 / 提前落手反而让悬空撑地手型更高（129–252 mm），lfx3 只能改 v5r2 手指形状、改不了腕角；三版都不如原版（RESULTS-b4 §1④ / §3）。int 收尾按 hark-sk 定接受现状 |
| h-kneeling-thread-needle | 穿针手插进右前臂（审计 15 mm / 修前探针 −30 mm） | 现行 spec 不变 | lfx1 改到 −6.3 mm 但入地 −4.7 mm；lfx2 穿入修到 +1.6 mm 但膝胫入地 −1.7 → −8.0 mm；按「接触变差不收」两轮用完。hark-sk 16:47 定接受现状（RESULTS-b3 §3c） |
| o-seated-fig4 | 右手腕偏 39.3°（>35） | lfx4：腕背伸 68–80 → 47.5–60.3°，腕偏 39.9 → 39.3° | 收下 lfx4，腕偏单列（RESULTS-b3 §3c）；审计条目（腕背伸 86°）记「已修无样片」 |
| h-straight-arm-hang-native | 腕偏 31.4° | 接触 0.1 / 穿入 0 | ≤35° 目视自然（RESULTS-b3 §4），样片 b3a |
| t-hanging-leg-raise | 腕偏 30–32°（修前 48–50） | 0.1 / 0 | 同上，样片 b3a |
| h-fixed-bar-vertical-pull | 腕偏 28.8°（悬垂帧；拉起帧 ≤20°） | 0.1 / 0 | 同上，样片 b3a |
| scapular-B | 腕偏 28.6°（修前 37.8） | 0 / 0 | 同上，无样片 |
| t-pbar-support-swing | 腕偏 32–33° | 0 / 0 | 只复核未改（b2 dipbar32 lfx1），无样片 |
| n-thomas-test | 腕偏 左 26.2 / 右 26.6°（b2 §7 取整 26/27） | ≤8.3 / 2.7（lfx6） | lfx7 能压到 16–17° 但右手接触 7.9 → 14.2 mm 不收；样片 b2b |
| forearms-B | 左腕偏 26.2°（修前 28） | 2.0 / 0（lfx4） | lfx5 能压到 17.6° 但左手入大腿 1.9 mm 不收；样片 b2b |

其他残留（修前原值，没有单独定法，供 hark-sk 决定要不要并进接受现状）：
- t-seated-forearm-rotation 左腕偏 49°、左手开掌入腿 3.8 mm（RESULTS-b3 §2「另记一笔」）。
- s-figure4 右腕偏 52°（RESULTS-b2 §2b）。
- n-wide-fold 腕偏 49°、腕背伸 64–73°（手已落椅面；RESULTS-b2 §2c 表结论列写「未过」，§3 文字为过线，样片 b2 已判）。
- L 撑 5 个（t-lsit-wide / -tuck / -open-close / -vsit-circles、t-vsit）腕背伸 79–90°；s-seated-fold 静止帧腕偏 −39 到 −49°（RESULTS-b3 §2「不在本批范围」）。
- t-frog-stand 前脚掌 4 帧抬高 3–8.6 mm（lfx3 能贴地但入垫 6 mm，未选）。

## 4. 最终要合并的分支与头 SHA

| 分支 | 头 | 与 codex/legacy-fix-r2 的 merge-base | 包含关系 |
|---|---|---|---|
| codex/legacy-fix-r2 | 本提交（父 1f95801e） | — | 不含 hk / b2 / b3 的任何提交 |
| codex/legacy-fix-r2-hk | b80768c5 | 6914afb9（main，PR #48） | 已被 b2、b3 包含（b2 在 1dc717cc 合入 hk） |
| codex/legacy-fix-r2-b2 | 2136542d | 2e4ed204 | 含 hk；已被 b3 包含 |
| codex/legacy-fix-r2-b3 | c0b64929 | 2e4ed204 | 含 hk、b2；**不含** r2 在 2e4ed204 之后的 2ccc39ea、22cf8d3f、1f95801e 和本提交 |

链条：hk ⊂ b2 ⊂ b3；r2 与 b3 从 2e4ed204 分叉。所以只需要把 **b3 和 r2 两个头**合起来，hk、b2 自动带上（`git merge-base --is-ancestor` 已核对）。

本地试合并（`origin/codex/legacy-fix-r2-b3` 上 `git merge --no-ff origin/codex/legacy-fix-r2`，未推送、已丢弃）：**无冲突**。2e4ed204 之后两边改过的文件没有交集（r2 侧只动了 tools/legacy-fix-r2/{CHANGES.md,crotch-regression.*,crotch/*,produce-r2-b1.mjs} 和 tools/v5/crotchfix-{default.mjs,off.json,variants.json} + 两个 r2s 权重；b3 侧不碰这些）。

**建议**：先合成一条集成分支 `codex/legacy-fix-r2-int`，r2 和各批分支保持原样当记录：
1. `codex/legacy-fix-r2-int` 从 `codex/legacy-fix-r2-b3` 头（c0b64929）开出。
2. `git merge --no-ff codex/legacy-fix-r2`（带上裆部回归结项、按动作关补丁 / 变体、本收尾文档）。
3. 在 int 上补一个只改记录的提交：abs-C 配方 history（见下）、需要的话统一 legacyFixR2.branch。
4. int 上重做预检 / 量测（见下「样片卡」），再决定要不要出一张 int 头的总样片卡。
5. int → main 开 PR（合并、上传、切指针、打 tag 照旧先问开哥）。

已知注意点：
- **样片卡都固定在各自 RENDER 提交上**，离开自己那一格就过不了预检（本地 `--dry-run` 实测）：
  - b1 卡在 r2 头（1f95801e）上已不过：`渲染内容与 2e176f6 不一致`（22cf8d3f 改了 tools/v5/crotchfix-off.json 等 5 个渲染器读的文件）。
  - b3a 卡在 b3 头上不过：`当前提交除本分支新增/改动的旧动作修复文件外与基准 6914afb 不一致`（b3b 改了 drill-anim/page/props-reversehyper.js，不在 b3a 的 MODIFIED 里）；b3b 卡在 b3 头上通过。
  - 试合并头上 b2b / b2c / b3a / b3b 四张卡都直接报 `added paths outside the allowed new-file areas: tools/v5/crotchfix-variants.json, crotchfix-v5-r2s-squeeze.weights.json, crotchfix-v5-r2s-straddle1.weights.json`（r2 侧新增文件不在它们的 ADDED_OK 里）。
  - 所以：重出某批样片要 checkout 该卡的 RENDER 提交；不要改旧卡。int 头要出图就新写一张卡（照 b3b，ADDED_OK 加上 r2 的 crotchfix 变体文件）。
- **合并后渲染结果和样片不完全同一份**：int 上 erectors-B 关补丁、n-seated-squeeze 用 r2s-squeeze、t-seated-straddle-lift-1leg 用 r2s-straddle1，而 b3b 的 n-seated-squeeze lfx1 是在普通 r2 下量的（只改臀部接座面权重，手部接触应不受影响，但未复量）。三者都不在任何样片卡里。
- **legacyFixR2.branch 写死**：`tools/legacy-fix-r2/mkrecipe.py` 把 branch 写死为 `codex/legacy-fix-r2`，80 个目录配方里 79 个是这个值，唯一例外 h-half-kneeling-quad-stretch 写的是 `codex/legacy-fix-r2-hk`。实际改动分散在 r2 / hk / b2 / b3；只有 mkrecipe.py 读这个块，渲染器和校验不读。合并时要么保留（当「r2 周期」标签），要么在 int 上统一改成 int 并注明来源提交。另外 80 个配方 `legacyFixR2.reviewed` 都是 false。
- **abs-C 配方记录不全**：spec 已是 `drill-anim/specs/abs-C-lfx2.js`（b2 7b5bfe34 切换），但 `legacyFixR2.to` 仍是 abs-C-lfx1，history 只有 r2 → lfx1 一条，缺 lfx1 → lfx2（握点沿杆前移 6 cm，腕偏 31 → 24°）。在 int 上用 mkrecipe.py 的同样格式补一条并改 to。其余 79 个配方的 to、history 末条都和 spec 一致（脚本核对）。
- 撤回过的：t-seated-forearm-rotation lfx1（b2c 撤回，沿用现行配方）；h-straight-arm-hang-native / h-fixed-bar-vertical-pull 的 b2 lfx1 已撤回，b3 重做为 lfx2 / lfx3。
- 不合并的分支：`codex/legacy-fix-r2-crotch-qa`（特写图）、`qa/legacy-fix-r2-*`（样片孤儿分支）、`codex/legacy-audit-r2`（审计，另行处理）。

## 5. 逐条 findings（282 条）

「证据」里的提交短号都在 `codex/legacy-fix-r2-b3` 上（b1 的 2e176f6b 在 r2 上）；「配方」= `catalog/production/legacy-fix-r2/recipes/<动作>.json`。

| # | 动作 | 类 | 级别 | 问题（审计原文） | 归类 | 证据 | 备注 |
|---|---|---|---|---|---|---|---|
| 1 | abs-B | A | 严重 | 左手持 parallettes（配方 bar-grasp），V5 普通张开手（未开 hubGraspHands/grip） | 已修并有样片 | 配方 → abs-B-lfx1.js（b3 头上最后改于 2e176f6b）；样片 b1@2e176f6b |  |
| 2 | abs-B | A | 严重 | 右手持 parallettes（配方 bar-grasp），V5 普通张开手（未开 hubGraspHands/grip） | 已修并有样片 | 配方 → abs-B-lfx1.js（b3 头上最后改于 2e176f6b）；样片 b1@2e176f6b |  |
| 3 | abs-B | B | 严重 | 裆部鼓包 62 mm（出货未开补丁；关 62 / 开 r2 21） | 已修并有样片 | crotchfix-v5-r2 渲染器默认开（codex/legacy-fix-r2 @ 2e176f6b）；回归表 关→开 61.6→20.9 mm；样片 b1@2e176f6b |  |
| 4 | abs-C | B | 严重 | 裆部鼓包 42 mm（出货未开补丁；关 42 / 开 r2 17） | 已修并有样片 | crotchfix-v5-r2 渲染器默认开（codex/legacy-fix-r2 @ 2e176f6b）；回归表 关→开 41.6→17.0 mm；样片 b1@2e176f6b |  |
| 5 | forearms-B | A | 严重 | 右手持 dumbbell（配方 native），V5 普通张开手（未开 hubGraspHands/grip） | 已修并有样片 | 配方 → forearms-B-lfx4.js（b3 头上最后改于 024f36ec）；样片 b2b@024f36ec | 左腕偏 26.2° 进接受现状清单 |
| 6 | forearms-B | A | 明显 | 右手插进 thighR 14 mm（16/16 帧） | 已修并有样片 | 配方 → forearms-B-lfx4.js（b3 头上最后改于 024f36ec）；样片 b2b@024f36ec | 左腕偏 26.2° 进接受现状清单 |
| 7 | forearms-B | A | 明显 | 右手插进 shinR 11 mm（2/16 帧） | 已修并有样片 | 配方 → forearms-B-lfx4.js（b3 头上最后改于 024f36ec）；样片 b2b@024f36ec | 左腕偏 26.2° 进接受现状清单 |
| 8 | forearms-B | A | 明显 | 右手插进 dumbbell 20 mm（张开手模穿过把手/杆，随抓握手一起修） | 已修并有样片 | 配方 → forearms-B-lfx4.js（b3 头上最后改于 024f36ec）；样片 b2b@024f36ec | 左腕偏 26.2° 进接受现状清单 |
| 9 | forearms-B | B | 严重 | 裆部鼓包 37 mm（出货未开补丁；关 37 / 开 r2 22） | 已修并有样片 | crotchfix-v5-r2 渲染器默认开（codex/legacy-fix-r2 @ 2e176f6b）；回归表 关→开 37.4→22.0 mm；样片 b2@3836e06c、b2b@024f36ec |  |
| 10 | forearms-C | A | 严重 | 右手持 dumbbell（配方 dumbbell-grasp），V5 普通张开手（未开 hubGraspHands/grip） | 已修并有样片 | 配方 → forearms-C-lfx2.js（b3 头上最后改于 3449cec0）；样片 b2c@d012c966 |  |
| 11 | glute-max-C | A | 明显 | 文字要抓/握/拉器械：抓紧把手 — spec 无对应手持道具，V5 张开手 | 已修并有样片 | 配方 → glute-max-C-lfx4.js（b3 头上最后改于 2fee8b15）；样片 b3b@2fee8b15 |  |
| 12 | glute-max-C | B | 严重 | 裆部鼓包 49 mm（出货未开补丁；关 49 / 开 r2 18） | 已修并有样片 | crotchfix-v5-r2 渲染器默认开（codex/legacy-fix-r2 @ 2e176f6b）；回归表 关→开 48.8→17.6 mm；裆部特写 crotch-qa @ bd308a4d；样片 b3b@2fee8b15 |  |
| 13 | h-biceps-self | A | 明显 | 左手插进 forearmR 14 mm（8/16 帧） | 已修并有样片 | 配方 → h-biceps-self-lfx1.js（b3 头上最后改于 2fee8b15）；样片 b3b@2fee8b15 |  |
| 14 | h-bilateral-farmer-hold-native | A | 严重 | 左手持 dumbbell（配方 dumbbell-grasp），V5 普通张开手（未开 hubGraspHands/grip） | 已修并有样片 | 配方 → h-bilateral-farmer-hold-native-lfx2.js（b3 头上最后改于 3449cec0）；样片 b2c@d012c966 |  |
| 15 | h-bilateral-farmer-hold-native | A | 严重 | 右手持 dumbbell（配方 dumbbell-grasp），V5 普通张开手（未开 hubGraspHands/grip） | 已修并有样片 | 配方 → h-bilateral-farmer-hold-native-lfx2.js（b3 头上最后改于 3449cec0）；样片 b2c@d012c966 |  |
| 16 | h-bilateral-farmer-hold-native | A | 明显 | 左手插进 dumbbell 20 mm（张开手模穿过把手/杆，随抓握手一起修） | 已修并有样片 | 配方 → h-bilateral-farmer-hold-native-lfx2.js（b3 头上最后改于 3449cec0）；样片 b2c@d012c966 |  |
| 17 | h-bilateral-farmer-hold-native | A | 明显 | 右手插进 dumbbell 20 mm（张开手模穿过把手/杆，随抓握手一起修） | 已修并有样片 | 配方 → h-bilateral-farmer-hold-native-lfx2.js（b3 头上最后改于 3449cec0）；样片 b2c@d012c966 |  |
| 18 | h-bilateral-upper-back-hug | A | 明显 | 文字要两手互扣/环抱：抱住自己；环抱 — V5 张开手，查两手接触/穿模 | 已修并有样片 | 配方 → h-bilateral-upper-back-hug-lfx3.js（b3 头上最后改于 024f36ec）；样片 b2b@024f36ec |  |
| 19 | h-bilateral-upper-back-hug | A | 明显 | 「抱住自己」左手离目标 49 mm（中位，最近 49）（要求双手） | 已修并有样片 | 配方 → h-bilateral-upper-back-hug-lfx3.js（b3 头上最后改于 024f36ec）；样片 b2b@024f36ec |  |
| 20 | h-chair-step-up | A | 明显 | 「手叉腰」右手离目标 30 mm（中位，最近 30） | 已修并有样片 | 配方 → h-chair-step-up-lfx1.js（b3 头上最后改于 2fee8b15）；样片 b3b@2fee8b15 |  |
| 21 | h-db-curl | A | 严重 | 左手持 dumbbell（配方 dumbbell-grasp），V5 普通张开手（未开 hubGraspHands/grip） | 已修并有样片 | 配方 → h-db-curl-lfx3.js（b3 头上最后改于 6a6fbc29）；样片 b3a@887aa53d |  |
| 22 | h-db-curl | A | 严重 | 右手持 dumbbell（配方 dumbbell-grasp），V5 普通张开手（未开 hubGraspHands/grip） | 已修并有样片 | 配方 → h-db-curl-lfx3.js（b3 头上最后改于 6a6fbc29）；样片 b3a@887aa53d |  |
| 23 | h-db-curl | A | 明显 | 左手插进 dumbbell 20 mm（张开手模穿过把手/杆，随抓握手一起修） | 已修并有样片 | 配方 → h-db-curl-lfx3.js（b3 头上最后改于 6a6fbc29）；样片 b3a@887aa53d |  |
| 24 | h-db-curl | A | 明显 | 右手插进 dumbbell 20 mm（张开手模穿过把手/杆，随抓握手一起修） | 已修并有样片 | 配方 → h-db-curl-lfx3.js（b3 头上最后改于 6a6fbc29）；样片 b3a@887aa53d |  |
| 25 | h-db-row | A | 严重 | 右手持 dumbbell（配方 native），V5 普通张开手（未开 hubGraspHands/grip） | 已修并有样片 | 配方 → h-db-row-lfx2.js（b3 头上最后改于 a7d95dfc）；样片 b2@3836e06c |  |
| 26 | h-db-row | A | 严重 | 「扶椅」左手离目标 87 mm（中位，最近 87） | 已修并有样片 | 配方 → h-db-row-lfx2.js（b3 头上最后改于 a7d95dfc）；样片 b2@3836e06c |  |
| 27 | h-db-row | A | 明显 | 右手插进 dumbbell 20 mm（张开手模穿过把手/杆，随抓握手一起修） | 已修并有样片 | 配方 → h-db-row-lfx2.js（b3 头上最后改于 a7d95dfc）；样片 b2@3836e06c |  |
| 28 | h-db-row | A | 明显 | 左手悬空腕背伸 82°（>70° 16/16 帧） | 已修并有样片 | 配方 → h-db-row-lfx2.js（b3 头上最后改于 a7d95dfc）；样片 b2@3836e06c |  |
| 29 | h-fixed-bar-vertical-pull | A | 严重 | 左手持 pullupBar（配方 bar-grasp），V5 普通张开手（未开 hubGraspHands/grip） | 已修并有样片 | 配方 → h-fixed-bar-vertical-pull-lfx3.js（b3 头上最后改于 922e7c23）；样片 b3a@887aa53d | 腕偏 28.8° 进接受现状清单 |
| 30 | h-fixed-bar-vertical-pull | A | 严重 | 右手持 pullupBar（配方 bar-grasp），V5 普通张开手（未开 hubGraspHands/grip） | 已修并有样片 | 配方 → h-fixed-bar-vertical-pull-lfx3.js（b3 头上最后改于 922e7c23）；样片 b3a@887aa53d | 腕偏 28.8° 进接受现状清单 |
| 31 | h-fixed-bar-vertical-pull | A | 明显 | 左手插进 pullupBar 20 mm（张开手模穿过把手/杆，随抓握手一起修） | 已修并有样片 | 配方 → h-fixed-bar-vertical-pull-lfx3.js（b3 头上最后改于 922e7c23）；样片 b3a@887aa53d | 腕偏 28.8° 进接受现状清单 |
| 32 | h-fixed-bar-vertical-pull | A | 明显 | 右手插进 pullupBar 20 mm（张开手模穿过把手/杆，随抓握手一起修） | 已修并有样片 | 配方 → h-fixed-bar-vertical-pull-lfx3.js（b3 头上最后改于 922e7c23）；样片 b3a@887aa53d | 腕偏 28.8° 进接受现状清单 |
| 33 | h-fixed-bar-vertical-pull | B | 严重 | 裆部鼓包 34 mm（出货未开补丁；关 34 / 开 r2 14） | 已修并有样片 | crotchfix-v5-r2 渲染器默认开（codex/legacy-fix-r2 @ 2e176f6b）；回归表 关→开 33.5→13.8 mm；裆部特写 crotch-qa @ bd308a4d；样片 b3a@887aa53d |  |
| 34 | h-goblet-squat | A | 严重 | 左手持 dumbbell（配方 dumbbell-grasp），V5 普通张开手（未开 hubGraspHands/grip） | 已修并有样片 | 配方 → h-goblet-squat-lfx3.js（b3 头上最后改于 024f36ec）；样片 b2b@024f36ec |  |
| 35 | h-goblet-squat | A | 严重 | 右手持 dumbbell（配方 dumbbell-grasp），V5 普通张开手（未开 hubGraspHands/grip） | 已修并有样片 | 配方 → h-goblet-squat-lfx3.js（b3 头上最后改于 024f36ec）；样片 b2b@024f36ec |  |
| 36 | h-goblet-squat | A | 明显 | 左手插进 torso 15 mm（16/16 帧） | 已修并有样片 | 配方 → h-goblet-squat-lfx3.js（b3 头上最后改于 024f36ec）；样片 b2b@024f36ec |  |
| 37 | h-goblet-squat | A | 明显 | 右手插进 torso 15 mm（16/16 帧） | 已修并有样片 | 配方 → h-goblet-squat-lfx3.js（b3 头上最后改于 024f36ec）；样片 b2b@024f36ec |  |
| 38 | h-pike-scapular-elevation | A | 明显 | 左手撑地手在 6/16 帧离地 32 mm（其余帧着地，支撑手应一直贴地） | 已修并有样片 | 配方 → h-pike-scapular-elevation-lfx2.js（b3 头上最后改于 73702aa1）；样片 b2@3836e06c |  |
| 39 | h-pike-scapular-elevation | A | 明显 | 右手撑地手在 6/16 帧离地 32 mm（其余帧着地，支撑手应一直贴地） | 已修并有样片 | 配方 → h-pike-scapular-elevation-lfx2.js（b3 头上最后改于 73702aa1）；样片 b2@3836e06c |  |
| 40 | h-pike-scapular-elevation | B | 严重 | 裆部鼓包 47 mm（出货未开补丁；关 47 / 开 r2 17） | 已修并有样片 | crotchfix-v5-r2 渲染器默认开（codex/legacy-fix-r2 @ 2e176f6b）；回归表 关→开 46.7→17.2 mm；样片 b2@3836e06c |  |
| 41 | h-straight-arm-hang-native | A | 严重 | 左手持 pullupBar（配方 bar-grasp），V5 普通张开手（未开 hubGraspHands/grip） | 已修并有样片 | 配方 → h-straight-arm-hang-native-lfx2.js（b3 头上最后改于 922e7c23）；样片 b3a@887aa53d | 腕偏 31.4° 进接受现状清单 |
| 42 | h-straight-arm-hang-native | A | 严重 | 右手持 pullupBar（配方 bar-grasp），V5 普通张开手（未开 hubGraspHands/grip） | 已修并有样片 | 配方 → h-straight-arm-hang-native-lfx2.js（b3 头上最后改于 922e7c23）；样片 b3a@887aa53d | 腕偏 31.4° 进接受现状清单 |
| 43 | h-straight-arm-hang-native | A | 明显 | 左手插进 pullupBar 20 mm（张开手模穿过把手/杆，随抓握手一起修） | 已修并有样片 | 配方 → h-straight-arm-hang-native-lfx2.js（b3 头上最后改于 922e7c23）；样片 b3a@887aa53d | 腕偏 31.4° 进接受现状清单 |
| 44 | h-straight-arm-hang-native | A | 明显 | 右手插进 pullupBar 20 mm（张开手模穿过把手/杆，随抓握手一起修） | 已修并有样片 | 配方 → h-straight-arm-hang-native-lfx2.js（b3 头上最后改于 922e7c23）；样片 b3a@887aa53d | 腕偏 31.4° 进接受现状清单 |
| 45 | h-straight-arm-hang-native | B | 严重 | 裆部鼓包 34 mm（出货未开补丁；关 34 / 开 r2 14） | 已修并有样片 | crotchfix-v5-r2 渲染器默认开（codex/legacy-fix-r2 @ 2e176f6b）；回归表 关→开 33.5→13.8 mm；裆部特写 crotch-qa @ bd308a4d；样片 b3a@887aa53d |  |
| 46 | h-sumo-pry | A | 明显 | 左手插进 torso 14 mm（16/16 帧） | 已修并有样片 | 配方 → h-sumo-pry-lfx4.js（b3 头上最后改于 2fee8b15）；样片 b3b@2fee8b15 |  |
| 47 | h-sumo-pry | A | 明显 | 右手插进 torso 15 mm（16/16 帧） | 已修并有样片 | 配方 → h-sumo-pry-lfx4.js（b3 头上最后改于 2fee8b15）；样片 b3b@2fee8b15 |  |
| 48 | n-pelvis-circle | A | 明显 | 「手叉腰」右手离目标 30 mm（中位，最近 27） | 已修并有样片 | 配方 → n-pelvis-circle-lfx2.js（b3 头上最后改于 2fee8b15）；样片 b3b@2fee8b15 |  |
| 49 | n-squat-shift | A | 明显 | 左手悬空腕背伸 80°（>70° 16/16 帧） | 已修并有样片 | 配方 → n-squat-shift-lfx2.js（b3 头上最后改于 2fee8b15）；样片 b3b@2fee8b15 |  |
| 50 | n-squat-shift | A | 明显 | 右手悬空腕背伸 80°（>70° 16/16 帧） | 已修并有样片 | 配方 → n-squat-shift-lfx2.js（b3 头上最后改于 2fee8b15）；样片 b3b@2fee8b15 |  |
| 51 | n-thomas-test | A | 严重 | 文字要抓/握身体：抱住一边膝盖；抱住的膝盖 — V5 两手都是普通张开手 | 已修并有样片 | 配方 → n-thomas-test-lfx6.js（b3 头上最后改于 024f36ec）；样片 b2b@024f36ec | 腕偏 26.2/26.6° 进接受现状清单 |
| 52 | n-wide-fold | A | 明显 | 「扶椅」右手离目标 49 mm（中位，最近 49） | 已修并有样片 | 配方 → n-wide-fold-lfx1.js（b3 头上最后改于 ff8e894b）；样片 b2@3836e06c | 残留：腕偏 49°（修前原值）、腕背伸 64–73°（手已落椅面） |
| 53 | n-wide-fold | A | 明显 | 左手悬空腕背伸 75°（>70° 16/16 帧） | 已修并有样片 | 配方 → n-wide-fold-lfx1.js（b3 头上最后改于 ff8e894b）；样片 b2@3836e06c | 残留：腕偏 49°（修前原值）、腕背伸 64–73°（手已落椅面） |
| 54 | n-wide-fold | A | 明显 | 右手悬空腕背伸 76°（>70° 16/16 帧） | 已修并有样片 | 配方 → n-wide-fold-lfx1.js（b3 头上最后改于 ff8e894b）；样片 b2@3836e06c | 残留：腕偏 49°（修前原值）、腕背伸 64–73°（手已落椅面） |
| 55 | o-seated-ham | A | 明显 | 「手放在大腿」左手离目标 32 mm（中位，最近 24） | 已修并有样片 | 配方 → o-seated-ham-lfx1.js（b3 头上最后改于 2fee8b15）；样片 b3b@2fee8b15 |  |
| 56 | o-seated-ham | B | 严重 | 裆部鼓包 57 mm（出货未开补丁；关 57 / 开 r2 20） | 已修并有样片 | crotchfix-v5-r2 渲染器默认开（codex/legacy-fix-r2 @ 2e176f6b）；回归表 关→开 56.8→19.8 mm；裆部特写 crotch-qa @ bd308a4d；样片 b3b@2fee8b15 |  |
| 57 | o-stand-quad | A | 严重 | 文字要抓/握身体：抓脚踝；拽脚 — V5 两手都是普通张开手 | 已修并有样片 | 配方 → o-stand-quad-lfx2.js（b3 头上最后改于 7b5bfe34）；样片 b2@3836e06c |  |
| 58 | o-stand-quad | A | 明显 | 右手插进 footR 13 mm（16/16 帧） | 已修并有样片 | 配方 → o-stand-quad-lfx2.js（b3 头上最后改于 7b5bfe34）；样片 b2@3836e06c |  |
| 59 | o-stand-quad | A | 明显 | 右手插进 shinR 15 mm（7/16 帧） | 已修并有样片 | 配方 → o-stand-quad-lfx2.js（b3 头上最后改于 7b5bfe34）；样片 b2@3836e06c |  |
| 60 | quadriceps-C | A | 明显 | 「扶住把手」右手离目标 41 mm（中位，最近 41） | 已修并有样片 | 配方 → quadriceps-C-lfx1.js（b3 头上最后改于 2fee8b15）；样片 b3b@2fee8b15 |  |
| 61 | quadriceps-C | B | 严重 | 裆部鼓包 53 mm（出货未开补丁；关 53 / 开 r2 19） | 已修并有样片 | crotchfix-v5-r2 渲染器默认开（codex/legacy-fix-r2 @ 2e176f6b）；回归表 关→开 53.2→18.9 mm；裆部特写 crotch-qa @ bd308a4d；样片 b3b@2fee8b15 |  |
| 62 | s-figure4 | A | 严重 | 文字要抓/握身体：抱住下腿大腿 — V5 两手都是普通张开手 | 已修并有样片 | 配方 → s-figure4-lfx3.js（b3 头上最后改于 c704b69d）；样片 b2@3836e06c | 残留：右腕偏 52°（修前原值） |
| 63 | s-figure4 | A | 明显 | 「抱住下腿大腿」右手离目标 39 mm（中位，最近 1） | 已修并有样片 | 配方 → s-figure4-lfx3.js（b3 头上最后改于 c704b69d）；样片 b2@3836e06c | 残留：右腕偏 52°（修前原值） |
| 64 | s-figure4 | A | 明显 | 右手插进 thighL 15 mm（2/16 帧） | 已修并有样片 | 配方 → s-figure4-lfx3.js（b3 头上最后改于 c704b69d）；样片 b2@3836e06c | 残留：右腕偏 52°（修前原值） |
| 65 | s-seated-fold | A | 严重 | 左手悬空腕背伸 102°（>90° 4/16 帧） | 已修并有样片 | 配方 → s-seated-fold-lfx1.js（b3 头上最后改于 6a6fbc29）；样片 b3a@887aa53d | 残留：静止帧腕偏 −39 到 −49°（修前原值） |
| 66 | s-seated-fold | A | 严重 | 右手悬空腕背伸 103°（>90° 4/16 帧） | 已修并有样片 | 配方 → s-seated-fold-lfx1.js（b3 头上最后改于 6a6fbc29）；样片 b3a@887aa53d | 残留：静止帧腕偏 −39 到 −49°（修前原值） |
| 67 | s-seated-fold | B | 严重 | 裆部鼓包 66 mm（出货未开补丁；关 66 / 开 r2 22） | 已修并有样片 | crotchfix-v5-r2 渲染器默认开（codex/legacy-fix-r2 @ 2e176f6b）；回归表 关→开 65.6→21.7 mm；样片 b3a@887aa53d |  |
| 68 | t-floor-tuck-hold | B | 严重 | 裆部鼓包 72 mm（出货未开补丁；关 72 / 开 r2 26） | 已修并有样片 | crotchfix-v5-r2 渲染器默认开（codex/legacy-fix-r2 @ 2e176f6b）；回归表 关→开 71.7→26.1 mm；样片 b1@2e176f6b |  |
| 69 | t-frog-stand | B | 严重 | 裆部鼓包 42 mm（出货未开补丁；关 42 / 开 r2 22） | 已修并有样片 | crotchfix-v5-r2 渲染器默认开（codex/legacy-fix-r2 @ 2e176f6b）；回归表 关→开 42.0→22.4 mm；裆部特写 crotch-qa @ bd308a4d；样片 b3a@887aa53d |  |
| 70 | t-frog-stand | C | 严重 | 左脚脚掌外翻 27°（中位，7 帧前脚掌着地） | 已修并有样片 | t-frog-stand-lfx2（b3 @ 6a6fbc29）外翻 27.5→8.6–10.1°；样片 b3a@887aa53d | 前脚掌 4 帧抬高 3–8.6 mm（lfx3 入垫 6 mm 未选） |
| 71 | t-frog-stand | C | 严重 | 右脚脚掌外翻 27°（中位，7 帧前脚掌着地） | 已修并有样片 | t-frog-stand-lfx2（b3 @ 6a6fbc29）外翻 27.5→8.6–10.1°；样片 b3a@887aa53d | 前脚掌 4 帧抬高 3–8.6 mm（lfx3 入垫 6 mm 未选） |
| 72 | t-hanging-leg-raise | A | 明显 | 左手插进 pullupBar 20 mm | 已修并有样片 | 配方 → t-hanging-leg-raise-lfx1.js（b3 头上最后改于 922e7c23）；样片 b3a@887aa53d | 腕偏 30–32° 进接受现状清单 |
| 73 | t-hanging-leg-raise | A | 明显 | 右手插进 pullupBar 20 mm | 已修并有样片 | 配方 → t-hanging-leg-raise-lfx1.js（b3 头上最后改于 922e7c23）；样片 b3a@887aa53d | 腕偏 30–32° 进接受现状清单 |
| 74 | t-hanging-leg-raise | B | 严重 | 裆部鼓包 43 mm（出货未开补丁；关 43 / 开 r2 16） | 已修并有样片 | crotchfix-v5-r2 渲染器默认开（codex/legacy-fix-r2 @ 2e176f6b）；回归表 关→开 43.3→16.3 mm；裆部特写 crotch-qa @ bd308a4d；样片 b3a@887aa53d |  |
| 75 | t-lsit-wide | A | 明显 | 右手悬空腕背伸 88°（>70° 16/16 帧） | 已修并有样片 | 配方 → t-lsit-wide-lfx1.js（b3 头上最后改于 6a6fbc29）；样片 b3a@887aa53d | 手悬空已修；腕背伸 79–90° 为修前原值，未在本批处理 |
| 76 | t-vsit | A | 明显 | 右手悬空腕背伸 80°（>70° 16/16 帧） | 已修并有样片 | 配方 → t-vsit-lfx1.js（b3 头上最后改于 6a6fbc29）；样片 b3a@887aa53d | 同 t-lsit-wide |
| 77 | t-vsit | B | 严重 | 裆部鼓包 58 mm（出货未开补丁；关 58 / 开 r2 20） | 已修并有样片 | crotchfix-v5-r2 渲染器默认开（codex/legacy-fix-r2 @ 2e176f6b）；回归表 关→开 58.2→19.9 mm；样片 b3a@887aa53d |  |
| 78 | triceps-C | A | 严重 | 左手持 dipBars（配方 bar-grasp），V5 普通张开手（未开 hubGraspHands/grip） | 已修并有样片 | 配方 → triceps-C-lfx1.js（b3 头上最后改于 404199a8）；样片 b2@3836e06c |  |
| 79 | triceps-C | A | 严重 | 右手持 dipBars（配方 bar-grasp），V5 普通张开手（未开 hubGraspHands/grip） | 已修并有样片 | 配方 → triceps-C-lfx1.js（b3 头上最后改于 404199a8）；样片 b2@3836e06c |  |
| 80 | triceps-C | A | 明显 | 左手插进 dipBars 20 mm（张开手模穿过把手/杆，随抓握手一起修） | 已修并有样片 | 配方 → triceps-C-lfx1.js（b3 头上最后改于 404199a8）；样片 b2@3836e06c |  |
| 81 | triceps-C | A | 明显 | 右手插进 dipBars 20 mm（张开手模穿过把手/杆，随抓握手一起修） | 已修并有样片 | 配方 → triceps-C-lfx1.js（b3 头上最后改于 404199a8）；样片 b2@3836e06c |  |
| 82 | abs-C | A | 严重 | 左手持 dipBars（配方 bar-grasp），V5 普通张开手（未开 hubGraspHands/grip） | 已修无样片 | 配方 → abs-C-lfx2.js（b3 头上最后改于 7b5bfe34） | 目录配方现为 abs-C-lfx2（b2 握点沿杆前移 6 cm，腕偏 31→24°）；b1 样片是 lfx1，lfx2 无样片 |
| 83 | abs-C | A | 严重 | 右手持 dipBars（配方 bar-grasp），V5 普通张开手（未开 hubGraspHands/grip） | 已修无样片 | 配方 → abs-C-lfx2.js（b3 头上最后改于 7b5bfe34） | 目录配方现为 abs-C-lfx2（b2 握点沿杆前移 6 cm，腕偏 31→24°）；b1 样片是 lfx1，lfx2 无样片 |
| 84 | chest-B | A | 严重 | 左手持 parallettes（配方 bar-grasp），V5 普通张开手（未开 hubGraspHands/grip） | 已修无样片 | 配方 → chest-B-lfx5.js（b3 头上最后改于 3ee2626a） |  |
| 85 | chest-B | A | 严重 | 右手持 parallettes（配方 bar-grasp），V5 普通张开手（未开 hubGraspHands/grip） | 已修无样片 | 配方 → chest-B-lfx5.js（b3 头上最后改于 3ee2626a） |  |
| 86 | chest-C | A | 严重 | 右手持 cable/dHandle（配方 fixed-grasp），V5 普通张开手（未开 hubGraspHands/grip） | 已修无样片 | 配方 → chest-C-lfx2.js（b3 头上最后改于 887aa53d） |  |
| 87 | deltoids-B | A | 严重 | 右手持 dumbbell（配方 native），V5 普通张开手（未开 hubGraspHands/grip） | 已修无样片 | 配方 → deltoids-B-lfx2.js（b3 头上最后改于 404199a8） |  |
| 88 | erectors-C | B | 严重 | 裆部鼓包 56 mm（出货未开补丁；关 56 / 开 r2 20） | 已修无样片 | crotchfix-v5-r2 渲染器默认开（codex/legacy-fix-r2 @ 2e176f6b）；回归表 关→开 56.0→19.5 mm |  |
| 89 | forearms-A | A | 明显 | 左手撑地手在 4/16 帧离地 78 mm（其余帧着地，支撑手应一直贴地） | 已修无样片 | 配方 → forearms-A-lfx1.js（b3 头上最后改于 2fee8b15） |  |
| 90 | forearms-A | B | 严重 | 裆部鼓包 38 mm（出货未开补丁；关 38 / 开 r2 15） | 已修无样片 | crotchfix-v5-r2 渲染器默认开（codex/legacy-fix-r2 @ 2e176f6b）；回归表 关→开 44.8→16.7 mm；裆部特写 crotch-qa @ bd308a4d |  |
| 91 | h-band-chest-fly | A | 严重 | 右手持 band/dHandle（配方 fixed-grasp），V5 普通张开手（未开 hubGraspHands/grip） | 已修无样片 | 配方 → h-band-chest-fly-lfx1.js（b3 头上最后改于 404199a8） |  |
| 92 | h-band-chest-fly | A | 明显 | 右手插进 dHandle 20 mm（张开手模穿过把手/杆，随抓握手一起修） | 已修无样片 | 配方 → h-band-chest-fly-lfx1.js（b3 头上最后改于 404199a8） |  |
| 93 | h-band-hip-ir | B | 严重 | 裆部鼓包 42 mm（出货未开补丁；关 42 / 开 r2 16） | 已修无样片 | crotchfix-v5-r2 渲染器默认开（codex/legacy-fix-r2 @ 2e176f6b）；回归表 关→开 41.6→16.1 mm；裆部特写 crotch-qa @ bd308a4d |  |
| 94 | h-band-pallof | A | 严重 | 右手持 band/dHandle（配方 fixed-grasp），V5 普通张开手（未开 hubGraspHands/grip） | 已修无样片 | 配方 → h-band-pallof-lfx2.js（b3 头上最后改于 887aa53d） | 最终 lfx2（b3 压腕 28.8→23.6°）无样片；b2 样片是 lfx1 |
| 95 | h-band-pallof | A | 明显 | 右手插进 dHandle 20 mm（张开手模穿过把手/杆，随抓握手一起修） | 已修无样片 | 配方 → h-band-pallof-lfx2.js（b3 头上最后改于 887aa53d） | 最终 lfx2（b3 压腕 28.8→23.6°）无样片；b2 样片是 lfx1 |
| 96 | h-band-row | B | 严重 | 裆部鼓包 48 mm（出货未开补丁；关 48 / 开 r2 18） | 已修并有样片 | crotchfix-v5-r2 渲染器默认开（codex/legacy-fix-r2 @ 2e176f6b）；回归表 关→开 48.1→17.8 mm；样片 b4@e8243072（该动作在 b4 卡里，裆部补丁按渲染器默认 r2 出片） |  |
| 97 | h-band-shoulder-ir | A | 严重 | 右手持 band/dHandle（配方 fixed-grasp），V5 普通张开手（未开 hubGraspHands/grip） | 已修无样片 | 配方 → h-band-shoulder-ir-lfx1.js（b3 头上最后改于 404199a8） |  |
| 98 | h-band-shoulder-ir | A | 明显 | 右手插进 dHandle 20 mm（张开手模穿过把手/杆，随抓握手一起修） | 已修无样片 | 配方 → h-band-shoulder-ir-lfx1.js（b3 头上最后改于 404199a8） |  |
| 99 | h-band-stepout | A | 严重 | 右手持 band/dHandle（配方 fixed-grasp），V5 普通张开手（未开 hubGraspHands/grip） | 已修无样片 | 配方 → h-band-stepout-lfx1.js（b3 头上最后改于 404199a8） |  |
| 100 | h-band-stepout | A | 明显 | 右手插进 dHandle 20 mm（张开手模穿过把手/杆，随抓握手一起修） | 已修无样片 | 配方 → h-band-stepout-lfx1.js（b3 头上最后改于 404199a8） |  |
| 101 | h-band-triceps-pressdown | A | 严重 | 右手持 band/dHandle（配方 fixed-grasp），V5 普通张开手（未开 hubGraspHands/grip） | 已修无样片 | 配方 → h-band-triceps-pressdown-lfx1.js（b3 头上最后改于 404199a8） |  |
| 102 | h-band-triceps-pressdown | A | 明显 | 右手插进 dHandle 20 mm（张开手模穿过把手/杆，随抓握手一起修） | 已修无样片 | 配方 → h-band-triceps-pressdown-lfx1.js（b3 头上最后改于 404199a8） |  |
| 103 | h-bear-plank | B | 严重 | 裆部鼓包 35 mm（出货未开补丁；关 35 / 开 r2 15） | 已修无样片 | crotchfix-v5-r2 渲染器默认开（codex/legacy-fix-r2 @ 2e176f6b）；回归表 关→开 35.2→14.8 mm |  |
| 104 | h-bent-knee-calf-raise | A | 明显 | 「手叉腰」左手离目标 31 mm（中位，最近 31） | 已修无样片 | 配方 → h-bent-knee-calf-raise-lfx1.js（b3 头上最后改于 2fee8b15） |  |
| 105 | h-catcow-quad | B | 严重 | 裆部鼓包 42 mm（出货未开补丁；关 42 / 开 r2 15） | 已修无样片 | crotchfix-v5-r2 渲染器默认开（codex/legacy-fix-r2 @ 2e176f6b）；回归表 关→开 42.2→15.2 mm；裆部特写 crotch-qa @ bd308a4d |  |
| 106 | h-chair-elbow-triceps-stretch | B | 严重 | 裆部鼓包 38 mm（出货未开补丁；关 38 / 开 r2 15） | 已修无样片 | crotchfix-v5-r2 渲染器默认开（codex/legacy-fix-r2 @ 2e176f6b）；回归表 关→开 38.2→15.4 mm；裆部特写 crotch-qa @ bd308a4d |  |
| 107 | h-chair-lat | B | 严重 | 裆部鼓包 54 mm（出货未开补丁；关 54 / 开 r2 19） | 已修无样片 | crotchfix-v5-r2 渲染器默认开（codex/legacy-fix-r2 @ 2e176f6b）；回归表 关→开 54.1→19.4 mm |  |
| 108 | h-chair-single-leg-hip-thrust | B | 严重 | 裆部鼓包 35 mm（出货未开补丁；关 35 / 开 r2 14） | 已修无样片 | crotchfix-v5-r2 渲染器默认开（codex/legacy-fix-r2 @ 2e176f6b）；回归表 关→开 35.1→13.7 mm |  |
| 109 | h-chair-sit-to-stand | B | 严重 | 裆部鼓包 54 mm（出货未开补丁；关 54 / 开 r2 20） | 已修无样片 | crotchfix-v5-r2 渲染器默认开（codex/legacy-fix-r2 @ 2e176f6b）；回归表 关→开 53.3→19.7 mm；裆部特写 crotch-qa @ bd308a4d |  |
| 110 | h-chair-tspine | B | 严重 | 裆部鼓包 56 mm（出货未开补丁；关 56 / 开 r2 20） | 已修无样片 | crotchfix-v5-r2 渲染器默认开（codex/legacy-fix-r2 @ 2e176f6b）；回归表 关→开 56.1→19.5 mm |  |
| 111 | h-close-stance-forward-fold-native | B | 严重 | 裆部鼓包 50 mm（出货未开补丁；关 50 / 开 r2 18） | 已修无样片 | crotchfix-v5-r2 渲染器默认开（codex/legacy-fix-r2 @ 2e176f6b）；回归表 关→开 50.5→17.9 mm |  |
| 112 | h-db-calf-raise | A | 严重 | 左手持 dumbbell（配方 dumbbell-grasp），V5 普通张开手（未开 hubGraspHands/grip） | 已修无样片 | 配方 → h-db-calf-raise-lfx1.js（b3 头上最后改于 404199a8） |  |
| 113 | h-db-calf-raise | A | 严重 | 右手持 dumbbell（配方 dumbbell-grasp），V5 普通张开手（未开 hubGraspHands/grip） | 已修无样片 | 配方 → h-db-calf-raise-lfx1.js（b3 头上最后改于 404199a8） |  |
| 114 | h-db-floor-fly | A | 严重 | 左手持 dumbbell（配方 dumbbell-grasp），V5 普通张开手（未开 hubGraspHands/grip） | 已修无样片 | 配方 → h-db-floor-fly-lfx1.js（b3 头上最后改于 404199a8） |  |
| 115 | h-db-floor-fly | A | 严重 | 右手持 dumbbell（配方 dumbbell-grasp），V5 普通张开手（未开 hubGraspHands/grip） | 已修无样片 | 配方 → h-db-floor-fly-lfx1.js（b3 头上最后改于 404199a8） |  |
| 116 | h-db-floor-press | A | 严重 | 左手持 dumbbell（配方 dumbbell-grasp），V5 普通张开手（未开 hubGraspHands/grip） | 已修无样片 | 配方 → h-db-floor-press-lfx2.js（b3 头上最后改于 6a6fbc29） |  |
| 117 | h-db-floor-press | A | 严重 | 右手持 dumbbell（配方 dumbbell-grasp），V5 普通张开手（未开 hubGraspHands/grip） | 已修无样片 | 配方 → h-db-floor-press-lfx2.js（b3 头上最后改于 6a6fbc29） |  |
| 118 | h-db-front-raise | A | 严重 | 左手持 dumbbell（配方 dumbbell-grasp），V5 普通张开手（未开 hubGraspHands/grip） | 已修无样片 | 配方 → h-db-front-raise-lfx1.js（b3 头上最后改于 404199a8） |  |
| 119 | h-db-front-raise | A | 严重 | 右手持 dumbbell（配方 dumbbell-grasp），V5 普通张开手（未开 hubGraspHands/grip） | 已修无样片 | 配方 → h-db-front-raise-lfx1.js（b3 头上最后改于 404199a8） |  |
| 120 | h-db-hammer-curl | A | 严重 | 左手持 dumbbell（配方 dumbbell-grasp），V5 普通张开手（未开 hubGraspHands/grip） | 已修无样片 | 配方 → h-db-hammer-curl-lfx1.js（b3 头上最后改于 404199a8） |  |
| 121 | h-db-hammer-curl | A | 严重 | 右手持 dumbbell（配方 dumbbell-grasp），V5 普通张开手（未开 hubGraspHands/grip） | 已修无样片 | 配方 → h-db-hammer-curl-lfx1.js（b3 头上最后改于 404199a8） |  |
| 122 | h-db-kickback | A | 严重 | 左手持 dumbbell（配方 dumbbell-grasp），V5 普通张开手（未开 hubGraspHands/grip） | 已修无样片 | 配方 → h-db-kickback-lfx1.js（b3 头上最后改于 404199a8） |  |
| 123 | h-db-kickback | A | 严重 | 右手持 dumbbell（配方 dumbbell-grasp），V5 普通张开手（未开 hubGraspHands/grip） | 已修无样片 | 配方 → h-db-kickback-lfx1.js（b3 头上最后改于 404199a8） |  |
| 124 | h-db-kickback | B | 严重 | 裆部鼓包 37 mm（出货未开补丁；关 37 / 开 r2 15） | 已修无样片 | crotchfix-v5-r2 渲染器默认开（codex/legacy-fix-r2 @ 2e176f6b）；回归表 关→开 37.0→15.4 mm；裆部特写 crotch-qa @ bd308a4d |  |
| 125 | h-db-lateral | A | 严重 | 左手持 dumbbell（配方 dumbbell-grasp），V5 普通张开手（未开 hubGraspHands/grip） | 已修无样片 | 配方 → h-db-lateral-lfx1.js（b3 头上最后改于 404199a8） |  |
| 126 | h-db-lateral | A | 严重 | 右手持 dumbbell（配方 dumbbell-grasp），V5 普通张开手（未开 hubGraspHands/grip） | 已修无样片 | 配方 → h-db-lateral-lfx1.js（b3 头上最后改于 404199a8） |  |
| 127 | h-db-overhead-triceps-extension | A | 严重 | 左手持 dumbbell（配方 dumbbell-grasp），V5 普通张开手（未开 hubGraspHands/grip） | 已修无样片 | 配方 → h-db-overhead-triceps-extension-lfx3.js（b3 头上最后改于 3ee2626a） | 最终 lfx3（b3 压腕 28.4→18°）无样片；b2c 样片是 lfx2 |
| 128 | h-db-overhead-triceps-extension | A | 严重 | 右手持 dumbbell（配方 dumbbell-grasp），V5 普通张开手（未开 hubGraspHands/grip） | 已修无样片 | 配方 → h-db-overhead-triceps-extension-lfx3.js（b3 头上最后改于 3ee2626a） | 最终 lfx3（b3 压腕 28.4→18°）无样片；b2c 样片是 lfx2 |
| 129 | h-db-press | A | 严重 | 左手持 dumbbell（配方 dumbbell-grasp），V5 普通张开手（未开 hubGraspHands/grip） | 已修无样片 | 配方 → h-db-press-lfx1.js（b3 头上最后改于 404199a8） |  |
| 130 | h-db-press | A | 严重 | 右手持 dumbbell（配方 dumbbell-grasp），V5 普通张开手（未开 hubGraspHands/grip） | 已修无样片 | 配方 → h-db-press-lfx1.js（b3 头上最后改于 404199a8） |  |
| 131 | h-db-rdl | A | 严重 | 左手持 dumbbell（配方 dumbbell-grasp），V5 普通张开手（未开 hubGraspHands/grip） | 已修无样片 | 配方 → h-db-rdl-lfx1.js（b3 头上最后改于 404199a8） |  |
| 132 | h-db-rdl | A | 严重 | 右手持 dumbbell（配方 dumbbell-grasp），V5 普通张开手（未开 hubGraspHands/grip） | 已修无样片 | 配方 → h-db-rdl-lfx1.js（b3 头上最后改于 404199a8） |  |
| 133 | h-db-rdl | B | 严重 | 裆部鼓包 42 mm（出货未开补丁；关 42 / 开 r2 17） | 已修无样片 | crotchfix-v5-r2 渲染器默认开（codex/legacy-fix-r2 @ 2e176f6b）；回归表 关→开 42.5→16.6 mm；裆部特写 crotch-qa @ bd308a4d |  |
| 134 | h-db-reverse-curl | A | 严重 | 左手持 dumbbell（配方 dumbbell-grasp），V5 普通张开手（未开 hubGraspHands/grip） | 已修无样片 | 配方 → h-db-reverse-curl-lfx1.js（b3 头上最后改于 404199a8） |  |
| 135 | h-db-reverse-curl | A | 严重 | 右手持 dumbbell（配方 dumbbell-grasp），V5 普通张开手（未开 hubGraspHands/grip） | 已修无样片 | 配方 → h-db-reverse-curl-lfx1.js（b3 头上最后改于 404199a8） |  |
| 136 | h-db-reverse-fly | A | 严重 | 左手持 dumbbell（配方 dumbbell-grasp），V5 普通张开手（未开 hubGraspHands/grip） | 已修无样片 | 配方 → h-db-reverse-fly-lfx1.js（b3 头上最后改于 404199a8） |  |
| 137 | h-db-reverse-fly | A | 严重 | 右手持 dumbbell（配方 dumbbell-grasp），V5 普通张开手（未开 hubGraspHands/grip） | 已修无样片 | 配方 → h-db-reverse-fly-lfx1.js（b3 头上最后改于 404199a8） |  |
| 138 | h-db-reverse-fly | B | 严重 | 裆部鼓包 37 mm（出货未开补丁；关 37 / 开 r2 15） | 已修无样片 | crotchfix-v5-r2 渲染器默认开（codex/legacy-fix-r2 @ 2e176f6b）；回归表 关→开 36.6→15.0 mm；裆部特写 crotch-qa @ bd308a4d |  |
| 139 | h-db-split-squat | A | 严重 | 左手持 dumbbell（配方 dumbbell-grasp），V5 普通张开手（未开 hubGraspHands/grip） | 已修无样片 | 配方 → h-db-split-squat-lfx1.js（b3 头上最后改于 404199a8） |  |
| 140 | h-db-split-squat | A | 严重 | 右手持 dumbbell（配方 dumbbell-grasp），V5 普通张开手（未开 hubGraspHands/grip） | 已修无样片 | 配方 → h-db-split-squat-lfx1.js（b3 头上最后改于 404199a8） |  |
| 141 | h-db-supported-calf-raise | A | 严重 | 右手持 dumbbell（配方 native），V5 普通张开手（未开 hubGraspHands/grip） | 已修无样片 | 配方 → h-db-supported-calf-raise-lfx1.js（b3 头上最后改于 404199a8） |  |
| 142 | h-db-supported-calf-raise | A | 明显 | 右手插进 dumbbell 20 mm（张开手模穿过把手/杆，随抓握手一起修） | 已修无样片 | 配方 → h-db-supported-calf-raise-lfx1.js（b3 头上最后改于 404199a8） |  |
| 143 | h-db-zottman-curl | A | 严重 | 左手持 dumbbell（配方 dumbbell-grasp），V5 普通张开手（未开 hubGraspHands/grip） | 已修无样片 | 配方 → h-db-zottman-curl-lfx1.js（b3 头上最后改于 404199a8） |  |
| 144 | h-db-zottman-curl | A | 严重 | 右手持 dumbbell（配方 dumbbell-grasp），V5 普通张开手（未开 hubGraspHands/grip） | 已修无样片 | 配方 → h-db-zottman-curl-lfx1.js（b3 头上最后改于 404199a8） |  |
| 145 | h-dd-shoulder | B | 严重 | 裆部鼓包 61 mm（出货未开补丁；关 61 / 开 r2 21） | 已修无样片 | crotchfix-v5-r2 渲染器默认开（codex/legacy-fix-r2 @ 2e176f6b）；回归表 关→开 60.8→20.6 mm |  |
| 146 | h-good-morning | B | 严重 | 裆部鼓包 50 mm（出货未开补丁；关 50 / 开 r2 19） | 已修无样片 | crotchfix-v5-r2 渲染器默认开（codex/legacy-fix-r2 @ 2e176f6b）；回归表 关→开 50.6→18.6 mm；裆部特写 crotch-qa @ bd308a4d |  |
| 147 | h-half-kneeling-quad-stretch | A | 严重 | 文字要抓/握身体：手拉脚；抓后脚踝 — V5 两手都是普通张开手 | 已修无样片 | 配方 → h-half-kneeling-quad-stretch-lfx2.js（b3 头上最后改于 90208289） | 最终 lfx2（扶胯 clear 8 mm）无样片；hk 样片是 lfx1（只覆盖握脚背） |
| 148 | h-half-kneeling-quad-stretch | A | 明显 | 「扶胯」右手离目标 31 mm（中位，最近 29） | 已修无样片 | 配方 → h-half-kneeling-quad-stretch-lfx2.js（b3 头上最后改于 90208289） | 最终 lfx2（扶胯 clear 8 mm）无样片；hk 样片是 lfx1（只覆盖握脚背） |
| 149 | h-hip-gate | A | 明显 | 「扶椅」左手离目标 32 mm（中位，最近 32） | 已修无样片 | 配方 → h-hip-gate-lfx1.js（b3 头上最后改于 97c25d30） |  |
| 150 | h-hip-gate | B | 明显 | 裆部鼓包 31 mm（出货未开补丁；关 31 / 开 r2 10） | 已修无样片 | crotchfix-v5-r2 渲染器默认开（codex/legacy-fix-r2 @ 2e176f6b）；回归表 关→开 31.8→9.8 mm |  |
| 151 | h-kb-swing | A | 严重 | 右手持 kettlebell（配方 native），V5 普通张开手（未开 hubGraspHands/grip） | 已修无样片 | 配方 → h-kb-swing-lfx1.js（b3 头上最后改于 ff8e894b） |  |
| 152 | h-kb-swing | A | 明显 | 右手插进 kettlebell 20 mm（张开手模穿过把手/杆，随抓握手一起修） | 已修无样片 | 配方 → h-kb-swing-lfx1.js（b3 头上最后改于 ff8e894b） |  |
| 153 | h-knee-hug | A | 严重 | 文字要抓/握身体：抱住膝盖；抱膝 — V5 两手都是普通张开手 | 已修并有样片 | 配方 → h-knee-hug-lfx5.js（int 上最后改于 6bcb5da0）；RESULTS-b4b；样片 b4b@6bcb5da0 | b4b lfx5：抱膝帧入胫 −25 → ≤4.0 mm（原「要留意」项已解决） |
| 154 | h-knee-hug | B | 严重 | 裆部鼓包 50 mm（出货未开补丁；关 50 / 开 r2 20） | 已修并有样片 | crotchfix-v5-r2 渲染器默认开（codex/legacy-fix-r2 @ 2e176f6b）；回归表 关→开 50.4→20.5 mm；样片 b4b@6bcb5da0（该动作在 b4b 卡里，裆部补丁按渲染器默认 r2 出片） |  |
| 155 | h-kneeling-thread-needle | B | 严重 | 裆部鼓包 33 mm（出货未开补丁；关 33 / 开 r2 16） | 已修无样片 | crotchfix-v5-r2 渲染器默认开（codex/legacy-fix-r2 @ 2e176f6b）；回归表 关→开 33.4→16.0 mm |  |
| 156 | h-open-book | B | 严重 | 裆部鼓包 47 mm（出货未开补丁；关 47 / 开 r2 17） | 已修无样片 | crotchfix-v5-r2 渲染器默认开（codex/legacy-fix-r2 @ 2e176f6b）；回归表 关→开 46.7→16.7 mm |  |
| 157 | h-overhead-triceps-stretch | A | 明显 | 「扶肘」左手离目标 38 mm（中位，最近 37） | 已修无样片 | 配方 → h-overhead-triceps-stretch-lfx1.js（b3 头上最后改于 90208289） |  |
| 158 | h-pike-pushup | B | 严重 | 裆部鼓包 45 mm（出货未开补丁；关 45 / 开 r2 17） | 已修无样片 | crotchfix-v5-r2 渲染器默认开（codex/legacy-fix-r2 @ 2e176f6b）；回归表 关→开 45.0→16.8 mm；裆部特写 crotch-qa @ bd308a4d |  |
| 159 | h-quadruped-open | B | 严重 | 裆部鼓包 33 mm（出货未开补丁；关 33 / 开 r2 15） | 已修无样片 | crotchfix-v5-r2 渲染器默认开（codex/legacy-fix-r2 @ 2e176f6b）；回归表 关→开 33.4→14.8 mm |  |
| 160 | h-quadruped-rockback | B | 严重 | 裆部鼓包 62 mm（出货未开补丁；关 62 / 开 r2 21） | 已修无样片 | crotchfix-v5-r2 渲染器默认开（codex/legacy-fix-r2 @ 2e176f6b）；回归表 关→开 62.1→20.7 mm |  |
| 161 | h-reverse-crunch | B | 严重 | 裆部鼓包 41 mm（出货未开补丁；关 41 / 开 r2 18） | 已修无样片 | crotchfix-v5-r2 渲染器默认开（codex/legacy-fix-r2 @ 2e176f6b）；回归表 关→开 41.3→18.3 mm；裆部特写 crotch-qa @ bd308a4d |  |
| 162 | h-suitcase-hold | A | 严重 | 右手持 dumbbell（配方 native），V5 普通张开手（未开 hubGraspHands/grip） | 已修无样片 | 配方 → h-suitcase-hold-lfx1.js（b3 头上最后改于 404199a8） |  |
| 163 | h-suitcase-hold | A | 明显 | 右手插进 dumbbell 20 mm（张开手模穿过把手/杆，随抓握手一起修） | 已修无样片 | 配方 → h-suitcase-hold-lfx1.js（b3 头上最后改于 404199a8） |  |
| 164 | h-suitcase-march | A | 严重 | 右手持 dumbbell（配方 native），V5 普通张开手（未开 hubGraspHands/grip） | 已修无样片 | 配方 → h-suitcase-march-lfx1.js（b3 头上最后改于 404199a8） |  |
| 165 | h-suitcase-march | A | 明显 | 右手插进 dumbbell 20 mm（张开手模穿过把手/杆，随抓握手一起修） | 已修无样片 | 配方 → h-suitcase-march-lfx1.js（b3 头上最后改于 404199a8） |  |
| 166 | h-supine-bilateral-leg-raise | B | 严重 | 裆部鼓包 39 mm（出货未开补丁；关 39 / 开 r2 18） | 已修无样片 | crotchfix-v5-r2 渲染器默认开（codex/legacy-fix-r2 @ 2e176f6b）；回归表 关→开 38.8→17.5 mm |  |
| 167 | h-supine-twist | B | 严重 | 裆部鼓包 41 mm（出货未开补丁；关 41 / 开 r2 16） | 已修无样片 | crotchfix-v5-r2 渲染器默认开（codex/legacy-fix-r2 @ 2e176f6b）；回归表 关→开 40.8→15.6 mm |  |
| 168 | h-tabletop | B | 严重 | 裆部鼓包 52 mm（出货未开补丁；关 52 / 开 r2 18） | 已修无样片 | crotchfix-v5-r2 渲染器默认开（codex/legacy-fix-r2 @ 2e176f6b）；回归表 关→开 52.3→18.4 mm；裆部特写 crotch-qa @ bd308a4d |  |
| 169 | hip-abductors-C | A | 严重 | 左手持 grip（配方 native），V5 普通张开手（未开 hubGraspHands/grip） | 已修无样片 | 配方 → hip-abductors-C-lfx2.js（b3 头上最后改于 887aa53d） | 最终 lfx2（b3 肘 pole 内移，腕偏 29.7→17.0°）无样片；b2 样片是 lfx1 |
| 170 | hip-abductors-C | A | 严重 | 右手持 grip（配方 native），V5 普通张开手（未开 hubGraspHands/grip） | 已修无样片 | 配方 → hip-abductors-C-lfx2.js（b3 头上最后改于 887aa53d） | 最终 lfx2（b3 肘 pole 内移，腕偏 29.7→17.0°）无样片；b2 样片是 lfx1 |
| 171 | hip-flexors-A | B | 严重 | 裆部鼓包 58 mm（出货未开补丁；关 58 / 开 r2 20） | 已修无样片 | crotchfix-v5-r2 渲染器默认开（codex/legacy-fix-r2 @ 2e176f6b）；回归表 关→开 57.6→20.5 mm |  |
| 172 | hip-flexors-C | B | 明显 | 裆部鼓包 31 mm（出货未开补丁；关 31 / 开 r2 10） | 已修无样片 | crotchfix-v5-r2 渲染器默认开（codex/legacy-fix-r2 @ 2e176f6b）；回归表 关→开 30.8→10.5 mm |  |
| 173 | lats-C | A | 严重 | 左手持 dipBars（配方 bar-grasp），V5 普通张开手（未开 hubGraspHands/grip） | 已修无样片 | 配方 → lats-C-lfx1.js（b3 头上最后改于 404199a8） |  |
| 174 | lats-C | A | 严重 | 右手持 dipBars（配方 bar-grasp），V5 普通张开手（未开 hubGraspHands/grip） | 已修无样片 | 配方 → lats-C-lfx1.js（b3 头上最后改于 404199a8） |  |
| 175 | lats-C | A | 明显 | 左手插进 dipBars 20 mm（张开手模穿过把手/杆，随抓握手一起修） | 已修无样片 | 配方 → lats-C-lfx1.js（b3 头上最后改于 404199a8） |  |
| 176 | lats-C | A | 明显 | 右手插进 dipBars 20 mm（张开手模穿过把手/杆，随抓握手一起修） | 已修无样片 | 配方 → lats-C-lfx1.js（b3 头上最后改于 404199a8） |  |
| 177 | n-seated-knee-lift | B | 严重 | 裆部鼓包 44 mm（出货未开补丁；关 44 / 开 r2 17） | 已修无样片 | crotchfix-v5-r2 渲染器默认开（codex/legacy-fix-r2 @ 2e176f6b）；回归表 关→开 43.9→17.0 mm；裆部特写 crotch-qa @ bd308a4d |  |
| 178 | n-seated-squeeze | A | 明显 | 「手放在大腿」左手离目标 30 mm（中位，最近 29） | 已修无样片 | 配方 → n-seated-squeeze-lfx1.js（b3 头上最后改于 2fee8b15） |  |
| 179 | n-seated-squeeze | B | 严重 | 裆部鼓包 38 mm（出货未开补丁；关 38 / 开 r2 16） | 已修无样片 | crotchfix-v5-r2 渲染器默认开（codex/legacy-fix-r2 @ 2e176f6b）；回归表 关→开 38.2→16.0 mm |  |
| 180 | n-slider-lateral | A | 明显 | 左手悬空腕背伸 80°（>70° 16/16 帧） | 已修无样片 | 配方 → n-slider-lateral-lfx1.js（b3 头上最后改于 2fee8b15） |  |
| 181 | n-slider-lateral | A | 明显 | 右手悬空腕背伸 80°（>70° 16/16 帧） | 已修无样片 | 配方 → n-slider-lateral-lfx1.js（b3 头上最后改于 2fee8b15） |  |
| 182 | n-windshield | B | 明显 | 裆部鼓包 30 mm（出货未开补丁；关 30 / 开 r2 12） | 已修无样片 | crotchfix-v5-r2 渲染器默认开（codex/legacy-fix-r2 @ 2e176f6b）；回归表 关→开 29.9→11.6 mm |  |
| 183 | o-chair-knee-extension | B | 严重 | 裆部鼓包 36 mm（出货未开补丁；关 36 / 开 r2 16） | 已修无样片 | crotchfix-v5-r2 渲染器默认开（codex/legacy-fix-r2 @ 2e176f6b）；回归表 关→开 36.2→15.5 mm |  |
| 184 | o-seated-calf-raise | B | 严重 | 裆部鼓包 53 mm（出货未开补丁；关 53 / 开 r2 19） | 已修无样片 | crotchfix-v5-r2 渲染器默认开（codex/legacy-fix-r2 @ 2e176f6b）；回归表 关→开 52.6→19.3 mm |  |
| 185 | o-seated-catcow | B | 严重 | 裆部鼓包 53 mm（出货未开补丁；关 53 / 开 r2 18） | 已修无样片 | crotchfix-v5-r2 渲染器默认开（codex/legacy-fix-r2 @ 2e176f6b）；回归表 关→开 53.3→18.0 mm；裆部特写 crotch-qa @ bd308a4d |  |
| 186 | o-seated-fig4 | A | 明显 | 右手悬空腕背伸 86°（>70° 14/16 帧） | 已修无样片 | 配方 → o-seated-fig4-lfx4.js（b3 头上最后改于 2fee8b15） | lfx4 背伸 68–80→47.5–60.3°；腕偏 39.3° 进接受现状清单（§3c） |
| 187 | o-seated-hip-er | B | 严重 | 裆部鼓包 43 mm（出货未开补丁；关 43 / 开 r2 16） | 已修无样片 | crotchfix-v5-r2 渲染器默认开（codex/legacy-fix-r2 @ 2e176f6b）；回归表 关→开 42.6→16.2 mm |  |
| 188 | o-seated-sidebend | B | 严重 | 裆部鼓包 46 mm（出货未开补丁；关 46 / 开 r2 18） | 已修无样片 | crotchfix-v5-r2 渲染器默认开（codex/legacy-fix-r2 @ 2e176f6b）；回归表 关→开 45.5→17.5 mm |  |
| 189 | o-stand-sidebend | A | 明显 | 「手放在大腿」左手离目标 32 mm（中位，最近 23） | 已修无样片 | 配方 → o-stand-sidebend-lfx1.js（b3 头上最后改于 2fee8b15） |  |
| 190 | o-supported-hip-airplane | B | 明显 | 裆部鼓包 30 mm（出货未开补丁；关 30 / 开 r2 10） | 已修无样片 | crotchfix-v5-r2 渲染器默认开（codex/legacy-fix-r2 @ 2e176f6b）；回归表 关→开 30.3→9.6 mm |  |
| 191 | o-supported-single-leg-rdl | B | 明显 | 裆部鼓包 28 mm（出货未开补丁；关 28 / 开 r2 10） | 已修无样片 | crotchfix-v5-r2 渲染器默认开（codex/legacy-fix-r2 @ 2e176f6b）；回归表 关→开 28.0→9.5 mm |  |
| 192 | o-wall-hip-hinge-stretch | B | 严重 | 裆部鼓包 39 mm（出货未开补丁；关 39 / 开 r2 16） | 已修无样片 | crotchfix-v5-r2 渲染器默认开（codex/legacy-fix-r2 @ 2e176f6b）；回归表 关→开 38.7→15.6 mm；裆部特写 crotch-qa @ bd308a4d |  |
| 193 | obliques-B | A | 严重 | 右手持 band/dHandle（配方 fixed-grasp），V5 普通张开手（未开 hubGraspHands/grip） | 已修无样片 | 配方 → obliques-B-lfx2.js（b3 头上最后改于 887aa53d） |  |
| 194 | obliques-B | A | 明显 | 右手插进 dHandle 20 mm（张开手模穿过把手/杆，随抓握手一起修） | 已修无样片 | 配方 → obliques-B-lfx2.js（b3 头上最后改于 887aa53d） |  |
| 195 | obliques-C | A | 严重 | 右手持 cable/dHandle（配方 fixed-grasp），V5 普通张开手（未开 hubGraspHands/grip） | 已修无样片 | 配方 → obliques-C-lfx1.js（b3 头上最后改于 404199a8） |  |
| 196 | obliques-C | A | 明显 | 右手插进 dHandle 20 mm（张开手模穿过把手/杆，随抓握手一起修） | 已修无样片 | 配方 → obliques-C-lfx1.js（b3 头上最后改于 404199a8） |  |
| 197 | rotator-cuff-B | A | 严重 | 右手持 band/dHandle（配方 fixed-grasp），V5 普通张开手（未开 hubGraspHands/grip） | 已修无样片 | 配方 → rotator-cuff-B-lfx1.js（b3 头上最后改于 404199a8） |  |
| 198 | rotator-cuff-B | A | 明显 | 右手插进 dHandle 20 mm（张开手模穿过把手/杆，随抓握手一起修） | 已修无样片 | 配方 → rotator-cuff-B-lfx1.js（b3 头上最后改于 404199a8） |  |
| 199 | rotator-cuff-C | A | 严重 | 右手持 cable/dHandle（配方 fixed-grasp），V5 普通张开手（未开 hubGraspHands/grip） | 已修无样片 | 配方 → rotator-cuff-C-lfx1.js（b3 头上最后改于 404199a8） |  |
| 200 | rotator-cuff-C | A | 明显 | 右手插进 dHandle 20 mm（张开手模穿过把手/杆，随抓握手一起修） | 已修无样片 | 配方 → rotator-cuff-C-lfx1.js（b3 头上最后改于 404199a8） |  |
| 201 | s-lizard | B | 明显 | 裆部鼓包 30 mm（出货未开补丁；关 30 / 开 r2 14） | 已修无样片 | crotchfix-v5-r2 渲染器默认开（codex/legacy-fix-r2 @ 2e176f6b）；回归表 关→开 29.9→13.7 mm |  |
| 202 | scapular-B | A | 严重 | 左手持 pullupBar（配方 bar-grasp），V5 普通张开手（未开 hubGraspHands/grip） | 已修无样片 | 配方 → scapular-B-lfx4.js（b3 头上最后改于 3ee2626a） | 腕偏 28.6° 进接受现状清单 |
| 203 | scapular-B | A | 严重 | 右手持 pullupBar（配方 bar-grasp），V5 普通张开手（未开 hubGraspHands/grip） | 已修无样片 | 配方 → scapular-B-lfx4.js（b3 头上最后改于 3ee2626a） | 腕偏 28.6° 进接受现状清单 |
| 204 | scapular-B | A | 明显 | 左手插进 pullupBar 20 mm（张开手模穿过把手/杆，随抓握手一起修） | 已修无样片 | 配方 → scapular-B-lfx4.js（b3 头上最后改于 3ee2626a） | 腕偏 28.6° 进接受现状清单 |
| 205 | scapular-B | A | 明显 | 右手插进 pullupBar 20 mm（张开手模穿过把手/杆，随抓握手一起修） | 已修无样片 | 配方 → scapular-B-lfx4.js（b3 头上最后改于 3ee2626a） | 腕偏 28.6° 进接受现状清单 |
| 206 | serratus-C | A | 严重 | 左手持 rings（配方 bar-grasp），V5 普通张开手（未开 hubGraspHands/grip） | 已修无样片 | 配方 → serratus-C-lfx4.js（b3 头上最后改于 3ee2626a） |  |
| 207 | serratus-C | A | 严重 | 右手持 rings（配方 bar-grasp），V5 普通张开手（未开 hubGraspHands/grip） | 已修无样片 | 配方 → serratus-C-lfx4.js（b3 头上最后改于 3ee2626a） |  |
| 208 | serratus-C | A | 明显 | 左手插进 rings 20 mm（张开手模穿过把手/杆，随抓握手一起修） | 已修无样片 | 配方 → serratus-C-lfx4.js（b3 头上最后改于 3ee2626a） |  |
| 209 | serratus-C | A | 明显 | 右手插进 rings 20 mm（张开手模穿过把手/杆，随抓握手一起修） | 已修无样片 | 配方 → serratus-C-lfx4.js（b3 头上最后改于 3ee2626a） |  |
| 210 | t-elevated-pike-hold | B | 严重 | 裆部鼓包 44 mm（出货未开补丁；关 44 / 开 r2 17） | 已修无样片 | crotchfix-v5-r2 渲染器默认开（codex/legacy-fix-r2 @ 2e176f6b）；回归表 关→开 44.3→16.7 mm |  |
| 211 | t-kneeling-wrist-flexor-stretch | B | 严重 | 裆部鼓包 46 mm（出货未开补丁；关 46 / 开 r2 17） | 已修无样片 | crotchfix-v5-r2 渲染器默认开（codex/legacy-fix-r2 @ 2e176f6b）；回归表 关→开 45.8→17.0 mm；裆部特写 crotch-qa @ bd308a4d |  |
| 212 | t-lsit-open-close | A | 明显 | 左手悬空腕背伸 90°（>70° 16/16 帧） | 已修无样片 | 配方 → t-lsit-open-close-lfx1.js（b3 头上最后改于 6a6fbc29） | 同 t-lsit-wide |
| 213 | t-lsit-open-close | A | 明显 | 右手悬空腕背伸 88°（>70° 16/16 帧） | 已修无样片 | 配方 → t-lsit-open-close-lfx1.js（b3 头上最后改于 6a6fbc29） | 同 t-lsit-wide |
| 214 | t-lsit-open-close | B | 明显 | 裆部鼓包 29 mm（出货未开补丁；关 29 / 开 r2 15） | 已修无样片 | crotchfix-v5-r2 渲染器默认开（codex/legacy-fix-r2 @ 2e176f6b）；回归表 关→开 29.1→15.4 mm |  |
| 215 | t-lsit-tuck | A | 明显 | 左手悬空腕背伸 85°（>70° 8/16 帧） | 已修无样片 | 配方 → t-lsit-tuck-lfx1.js（b3 头上最后改于 6a6fbc29） | 同 t-lsit-wide |
| 216 | t-lsit-tuck | A | 明显 | 右手悬空腕背伸 86°（>70° 8/16 帧） | 已修无样片 | 配方 → t-lsit-tuck-lfx1.js（b3 头上最后改于 6a6fbc29） | 同 t-lsit-wide |
| 217 | t-lsit-vsit-circles | A | 明显 | 左手悬空腕背伸 79°（>70° 18/20 帧） | 已修无样片 | 配方 → t-lsit-vsit-circles-lfx1.js（b3 头上最后改于 6a6fbc29） | 同 t-lsit-wide |
| 218 | t-lsit-vsit-circles | A | 明显 | 右手悬空腕背伸 79°（>70° 20/20 帧） | 已修无样片 | 配方 → t-lsit-vsit-circles-lfx1.js（b3 头上最后改于 6a6fbc29） | 同 t-lsit-wide |
| 219 | t-pbar-support-swing | A | 明显 | 左手插进 dipBars 20 mm | 已修无样片 | 配方 → t-pbar-support-swing-lfx1.js（b3 头上最后改于 a7d95dfc） | b2 dipbar32 lfx1（40→32 mm 杆），贴杠 0；腕偏 32–33° 进接受现状清单 |
| 220 | t-pbar-support-swing | A | 明显 | 右手插进 dipBars 20 mm | 已修无样片 | 配方 → t-pbar-support-swing-lfx1.js（b3 头上最后改于 a7d95dfc） | b2 dipbar32 lfx1（40→32 mm 杆），贴杠 0；腕偏 32–33° 进接受现状清单 |
| 221 | t-pike-hold | B | 严重 | 裆部鼓包 57 mm（出货未开补丁；关 57 / 开 r2 20） | 已修无样片 | crotchfix-v5-r2 渲染器默认开（codex/legacy-fix-r2 @ 2e176f6b）；回归表 关→开 57.4→19.9 mm |  |
| 222 | t-seated-forearm-rotation | B | 严重 | 裆部鼓包 55 mm（出货未开补丁；关 55 / 开 r2 21） | 已修无样片 | crotchfix-v5-r2 渲染器默认开（codex/legacy-fix-r2 @ 2e176f6b）；回归表 关→开 54.7→21.0 mm |  |
| 223 | t-seated-shoulder-ext-slide | B | 严重 | 裆部鼓包 51 mm（出货未开补丁；关 51 / 开 r2 21） | 已修无样片 | crotchfix-v5-r2 渲染器默认开（codex/legacy-fix-r2 @ 2e176f6b）；回归表 关→开 51.1→20.7 mm |  |
| 224 | t-self-resisted-wrist-extension | B | 严重 | 裆部鼓包 55 mm（出货未开补丁；关 55 / 开 r2 21） | 已修无样片 | crotchfix-v5-r2 渲染器默认开（codex/legacy-fix-r2 @ 2e176f6b）；回归表 关→开 54.8→21.1 mm |  |
| 225 | t-self-resisted-wrist-flexion | B | 严重 | 裆部鼓包 55 mm（出货未开补丁；关 55 / 开 r2 21） | 已修无样片 | crotchfix-v5-r2 渲染器默认开（codex/legacy-fix-r2 @ 2e176f6b）；回归表 关→开 54.8→21.1 mm |  |
| 226 | t-straddle-active-lift | B | 严重 | 裆部鼓包 47 mm（出货未开补丁；关 47 / 开 r2 17） | 已修无样片 | crotchfix-v5-r2 渲染器默认开（codex/legacy-fix-r2 @ 2e176f6b）；回归表 关→开 47.0→16.6 mm |  |
| 227 | t-supine-straddle-open-close | B | 严重 | 裆部鼓包 42 mm（出货未开补丁；关 42 / 开 r2 16） | 已修无样片 | crotchfix-v5-r2 渲染器默认开（codex/legacy-fix-r2 @ 2e176f6b）；回归表 关→开 41.6→15.7 mm；裆部特写 crotch-qa @ bd308a4d |  |
| 228 | t-tuck-lsit-hold | B | 严重 | 裆部鼓包 70 mm（出货未开补丁；关 70 / 开 r2 26） | 已修无样片 | crotchfix-v5-r2 渲染器默认开（codex/legacy-fix-r2 @ 2e176f6b）；回归表 关→开 70.4→25.7 mm |  |
| 229 | t-tuck-planche | B | 严重 | 裆部鼓包 60 mm（出货未开补丁；关 60 / 开 r2 21） | 已修无样片 | crotchfix-v5-r2 渲染器默认开（codex/legacy-fix-r2 @ 2e176f6b）；回归表 关→开 60.1→20.9 mm |  |
| 230 | t-wide-side-squat-shift | B | 严重 | 裆部鼓包 42 mm（出货未开补丁；关 42 / 开 r2 14） | 已修无样片 | crotchfix-v5-r2 渲染器默认开（codex/legacy-fix-r2 @ 2e176f6b）；回归表 关→开 41.6→13.9 mm |  |
| 231 | triceps-B | A | 严重 | 左手持 parallettes（配方 bar-grasp），V5 普通张开手（未开 hubGraspHands/grip） | 已修无样片 | 配方 → triceps-B-lfx1.js（b3 头上最后改于 404199a8） |  |
| 232 | triceps-B | A | 严重 | 右手持 parallettes（配方 bar-grasp），V5 普通张开手（未开 hubGraspHands/grip） | 已修无样片 | 配方 → triceps-B-lfx1.js（b3 头上最后改于 404199a8） |  |
| 233 | triceps-B | A | 明显 | 左手插进 parallettes 20 mm（张开手模穿过把手/杆，随抓握手一起修） | 已修无样片 | 配方 → triceps-B-lfx1.js（b3 头上最后改于 404199a8） |  |
| 234 | triceps-B | A | 明显 | 右手插进 parallettes 20 mm（张开手模穿过把手/杆，随抓握手一起修） | 已修无样片 | 配方 → triceps-B-lfx1.js（b3 头上最后改于 404199a8） |  |
| 235 | triceps-B | B | 严重 | 裆部鼓包 68 mm（出货未开补丁；关 68 / 开 r2 22） | 已修无样片 | crotchfix-v5-r2 渲染器默认开（codex/legacy-fix-r2 @ 2e176f6b）；回归表 关→开 67.5→21.9 mm |  |
| 236 | w-chair-hip-thrust | B | 明显 | 裆部鼓包 30 mm（出货未开补丁；关 30 / 开 r2 12） | 已修无样片 | crotchfix-v5-r2 渲染器默认开（codex/legacy-fix-r2 @ 2e176f6b）；回归表 关→开 30.0→12.4 mm |  |
| 237 | forearms-C | A | 严重 | 左手持 dumbbell（配方 dumbbell-grasp），V5 普通张开手（未开 hubGraspHands/grip） | 判误报 | 审计工具自判误报：渲染时该手离任何手持器械 ≥999 mm（spec 道具运行时被替换/另一只手拿），不算 |  |
| 238 | h-db-shrug | A | 明显 | 左手离 dumbbell 40 mm（中位），器械悬空/没握住 | 判误报 | RESULTS-b3 §2 只复核：40 mm 是误报（修前已是 hub 握） |  |
| 239 | h-db-shrug | A | 明显 | 右手离 dumbbell 39 mm（中位），器械悬空/没握住 | 判误报 | RESULTS-b3 §2 只复核：40 mm 是误报（修前已是 hub 握） |  |
| 240 | h-inner-thigh | C | 严重 | 右脚落地时脚尖偏出膝-小腿平面 50°（中位，最大 50°，16 帧；脚尖朝外/膝内扣） | 判误报 | REVIEW §C 按明显待复核；RESULTS-b3 §2 只复核：侧卧量法读数偏大，目视自然 |  |
| 241 | h-open-book | A | 明显 | 右手撑地手在 2/16 帧离地 70 mm（其余帧着地，支撑手应一直贴地） | 判误报 | REVIEW-r2-closeout「判误报」：撑地手离地是动作本身 |  |
| 242 | o-seated-twist | A | 明显 | 「扶椅」右手离目标 32 mm（中位，最近 5） | 判误报 | RESULTS-b2 §3：o-seated-twist-lfx1（legacy-fix-r1）原本就过线，不改 |  |
| 243 | o-wall-hip-hinge-stretch | A | 明显 | 左手悬空腕背伸 87°（>70° 16/16 帧） | 判误报 | REVIEW「判误报」：扶墙，墙接触没测，腕背伸 88° 属正常推墙角度 |  |
| 244 | o-wall-hip-hinge-stretch | A | 明显 | 右手悬空腕背伸 88°（>70° 16/16 帧） | 判误报 | REVIEW「判误报」：扶墙，墙接触没测，腕背伸 88° 属正常推墙角度 |  |
| 245 | obliques-B | A | 严重 | 「手放在胸前」左手离目标 >80 mm（全程没碰到） | 判误报 | REVIEW「判误报」：「手放在胸前」是位置描述，不要求接触 |  |
| 246 | t-kneeling-fist-plank | A | 明显 | 文字要握拳：拳头；拳面；握紧拳 — V5 手模无手指骨，只能是张开手（需看图） | 判误报 | REVIEW 握拳 4 个看图：全程握拳（v5r2 手指曲度），静态 text-fist 规则误报 |  |
| 247 | t-neck-wrist-finger-wakeup | A | 明显 | 文字要握拳：握拳 — V5 手模无手指骨，只能是张开手（需看图） | 判误报 | REVIEW 握拳 4 个看图：帧 464 握拳、540 张开，按文字交替，正确 |  |
| 248 | t-neck-wrist-finger-wakeup | A | 明显 | 文字要抓/握/拉器械：握拳再把手 — spec 无对应手持道具，V5 张开手 | 判误报 | REVIEW 握拳 4 个看图：帧 464 握拳、540 张开，按文字交替，正确 |  |
| 249 | t-planche-lean | A | 明显 | 文字要握拳：拳头 — V5 手模无手指骨，只能是张开手（需看图） | 判误报 | REVIEW 握拳 4 个看图：「拳头」是距离描述，张手撑地正确 |  |
| 250 | t-pseudo-planche-pushup | A | 严重 | 「手放在腰」左手离目标 >80 mm（全程没碰到） | 判误报 | REVIEW「判误报」：「手放在腰两侧」是位置描述，不要求接触 |  |
| 251 | t-pseudo-planche-pushup-v2 | A | 严重 | 「手放在腰」左手离目标 >80 mm（全程没碰到） | 判误报 | REVIEW「判误报」：同 t-pseudo-planche-pushup |  |
| 252 | t-seated-forearm-rotation | A | 严重 | 左手离 dumbbell 363 mm（中位），器械悬空/没握住 | 判误报 | RESULTS-b3 §2 只复核：360 mm 是误报（右手 hub 握 0.3 mm；b2 lfx1 已撤回，沿用现行配方） |  |
| 253 | t-seated-forearm-rotation | A | 严重 | 右手离 dumbbell 361 mm（中位），器械悬空/没握住 | 判误报 | RESULTS-b3 §2 只复核：360 mm 是误报（右手 hub 握 0.3 mm；b2 lfx1 已撤回，沿用现行配方） |  |
| 254 | t-seated-forearm-rotation | A | 严重 | 左手持 dumbbell（配方 dumbbell-grasp），V5 普通张开手（未开 hubGraspHands/grip） | 判误报 | 审计工具自判误报：渲染时该手离任何手持器械 ≥363 mm（spec 道具运行时被替换/另一只手拿），不算 |  |
| 255 | t-standing-wrist-flexor-stretch | A | 严重 | 文字要抓/握身体：握住手指 — V5 两手都是普通张开手 | 判误报 | RESULTS-b2 §2：本来就是 V5r2，左手握右手手指，两手互触 −0.7/−0.6 mm，形态正确；目录配方只收录、spec 不改 |  |
| 256 | t-tuck-lsit-hold | A | 明显 | 左手悬空腕背伸 84°（>70° 12/16 帧） | 判误报 | REVIEW「判误报」：手在瑜伽砖上（102 mm = 砖高），腕背伸正常 |  |
| 257 | t-tuck-lsit-hold | A | 明显 | 右手悬空腕背伸 84°（>70° 12/16 帧） | 判误报 | REVIEW「判误报」：手在瑜伽砖上（102 mm = 砖高），腕背伸正常 |  |
| 258 | h-kneeling-thread-needle | A | 明显 | 左手插进 forearmR 15 mm（7/16 帧） | 接受现状 | RESULTS-b3 §3b 做不到（lfx1/lfx2 均以膝胫入地加深换穿入）；§3c hark-sk 16:47 定：接受现状，单列报开哥 |  |
| 259 | h-band-biceps-curl | A | 明显 | 左手拉 band（配方 fixed-grasp），V5 普通张开手 | 已修并有样片 | 配方 → h-band-biceps-curl-lfx3.js（int 上最后改于 6bcb5da0）；RESULTS-b4b；样片 b4b@6bcb5da0 | b4 做不到（r6 id 闸门），b4b 放弃 r6 id 改 lfx3：离手 0–7.8 mm、穿入 0 |
| 260 | h-band-biceps-curl | A | 明显 | 右手拉 band（配方 fixed-grasp），V5 普通张开手 | 已修并有样片 | 配方 → h-band-biceps-curl-lfx3.js（int 上最后改于 6bcb5da0）；RESULTS-b4b；样片 b4b@6bcb5da0 | b4 做不到（r6 id 闸门），b4b 放弃 r6 id 改 lfx3：离手 0–7.8 mm、穿入 0 |
| 261 | h-band-face-pull | A | 明显 | 左手拉 band（配方 fixed-grasp），V5 普通张开手 | 已修并有样片 | 配方 → h-band-face-pull-lfx1.js（int 上最后改于 e8243072）；RESULTS-b4；样片 b4@e8243072 |  |
| 262 | h-band-face-pull | A | 明显 | 右手拉 band（配方 fixed-grasp），V5 普通张开手 | 已修并有样片 | 配方 → h-band-face-pull-lfx1.js（int 上最后改于 e8243072）；RESULTS-b4；样片 b4@e8243072 |  |
| 263 | h-band-leg-out | A | 明显 | 右手拉 band（配方 fixed-grasp），V5 普通张开手 | 已修并有样片 | 配方 → h-band-leg-out-lfx2.js（int 上最后改于 e8243072）；RESULTS-b4；样片 b4@e8243072 |  |
| 264 | h-band-pull-apart | A | 明显 | 左手拉 band（配方 fixed-grasp），V5 普通张开手 | 已修并有样片 | 配方 → h-band-pull-apart-lfx2.js（int 上最后改于 a5f7722b）；RESULTS-b4c；样片 b4c@a5f7722b | b4 lfx1 带折腕 115–150°（b4b ④），b4c lfx2 腕回中立：网格折角 24–25°、腕偏 ≤12.7°、带子不穿前臂 |
| 265 | h-band-pull-apart | A | 明显 | 右手拉 band（配方 fixed-grasp），V5 普通张开手 | 已修并有样片 | 配方 → h-band-pull-apart-lfx2.js（int 上最后改于 a5f7722b）；RESULTS-b4c；样片 b4c@a5f7722b | b4 lfx1 带折腕 115–150°（b4b ④），b4c lfx2 腕回中立：网格折角 24–25°、腕偏 ≤12.7°、带子不穿前臂 |
| 266 | h-band-row | A | 明显 | 左手拉 band（配方 fixed-grasp），V5 普通张开手 | 已修并有样片 | 配方 → h-band-row-lfx2.js（int 上最后改于 e8243072）；RESULTS-b4；样片 b4@e8243072 |  |
| 267 | h-band-row | A | 明显 | 右手拉 band（配方 fixed-grasp），V5 普通张开手 | 已修并有样片 | 配方 → h-band-row-lfx2.js（int 上最后改于 e8243072）；RESULTS-b4；样片 b4@e8243072 |  |
| 268 | h-towel-behind | A | 明显 | 左手拉 band（配方 fixed-grasp），V5 普通张开手 | 已修并有样片 | 配方 → h-towel-behind-lfx1.js（int 上最后改于 e8243072）；RESULTS-b4；样片 b4@e8243072 |  |
| 269 | h-towel-behind | A | 明显 | 右手拉 band（配方 fixed-grasp），V5 普通张开手 | 已修并有样片 | 配方 → h-towel-behind-lfx1.js（int 上最后改于 e8243072）；RESULTS-b4；样片 b4@e8243072 |  |
| 270 | h-towel-pass | A | 明显 | 左手拉 band（配方 fixed-grasp），V5 普通张开手 | 已修并有样片 | 配方 → h-towel-pass-lfx2.js（int 上最后改于 e8243072）；RESULTS-b4；样片 b4@e8243072 |  |
| 271 | h-towel-pass | A | 明显 | 右手拉 band（配方 fixed-grasp），V5 普通张开手 | 已修并有样片 | 配方 → h-towel-pass-lfx2.js（int 上最后改于 e8243072）；RESULTS-b4；样片 b4@e8243072 |  |
| 272 | h-towel-pulldown | A | 明显 | 左手拉 band（配方 fixed-grasp），V5 普通张开手 | 已修并有样片 | 配方 → h-towel-pulldown-lfx2.js（int 上最后改于 e8243072）；RESULTS-b4；样片 b4@e8243072 |  |
| 273 | h-towel-pulldown | A | 明显 | 右手拉 band（配方 fixed-grasp），V5 普通张开手 | 已修并有样片 | 配方 → h-towel-pulldown-lfx2.js（int 上最后改于 e8243072）；RESULTS-b4；样片 b4@e8243072 |  |
| 274 | lats-B | A | 严重 | 左手持 band/dHandle（配方 fixed-grasp），V5 普通张开手（未开 hubGraspHands/grip） | 已修并有样片 | 配方 → lats-B-lfx1.js（int 上最后改于 e8243072）；RESULTS-b4；样片 b4@e8243072 | 审计的「插入 20 mm」r2 量法复现不出（修前离把手 0.8/1.4 mm、穿入 0），见 RESULTS-b4 §1① |
| 275 | lats-B | A | 严重 | 右手持 band/dHandle（配方 fixed-grasp），V5 普通张开手（未开 hubGraspHands/grip） | 已修并有样片 | 配方 → lats-B-lfx1.js（int 上最后改于 e8243072）；RESULTS-b4；样片 b4@e8243072 | 审计的「插入 20 mm」r2 量法复现不出（修前离把手 0.8/1.4 mm、穿入 0），见 RESULTS-b4 §1① |
| 276 | lats-B | A | 明显 | 左手插进 dHandle 20 mm（张开手模穿过把手/杆，随抓握手一起修） | 已修并有样片 | 配方 → lats-B-lfx1.js（int 上最后改于 e8243072）；RESULTS-b4；样片 b4@e8243072 | 审计的「插入 20 mm」r2 量法复现不出（修前离把手 0.8/1.4 mm、穿入 0），见 RESULTS-b4 §1① |
| 277 | lats-B | A | 明显 | 右手插进 dHandle 20 mm（张开手模穿过把手/杆，随抓握手一起修） | 已修并有样片 | 配方 → lats-B-lfx1.js（int 上最后改于 e8243072）；RESULTS-b4；样片 b4@e8243072 | 审计的「插入 20 mm」r2 量法复现不出（修前离把手 0.8/1.4 mm、穿入 0），见 RESULTS-b4 §1① |
| 278 | t-standing-clasp-chest-opener | A | 明显 | 文字要两手互扣/环抱：交扣 — V5 张开手，查两手接触/穿模 | 已修并有样片 | 配方 → t-standing-clasp-chest-opener-lfx4.js（int 上最后改于 e8243072）；RESULTS-b4；样片 b4@e8243072 | 两手互插 18.6–19.2 → 9.3–9.4 mm；前臂/大腿 −29 mm 为切口伪读（b4b ③ 合并表面 ≤9.4 mm） |
| 279 | t-standing-clasp-chest-opener | A | 明显 | 左手插进 handR 14 mm（16/16 帧） | 已修并有样片 | 配方 → t-standing-clasp-chest-opener-lfx4.js（int 上最后改于 e8243072）；RESULTS-b4；样片 b4@e8243072 | 两手互插 18.6–19.2 → 9.3–9.4 mm；前臂/大腿 −29 mm 为切口伪读（b4b ③ 合并表面 ≤9.4 mm） |
| 280 | t-standing-clasp-chest-opener | A | 明显 | 右手插进 handL 14 mm（16/16 帧） | 已修并有样片 | 配方 → t-standing-clasp-chest-opener-lfx4.js（int 上最后改于 e8243072）；RESULTS-b4；样片 b4@e8243072 | 两手互插 18.6–19.2 → 9.3–9.4 mm；前臂/大腿 −29 mm 为切口伪读（b4b ③ 合并表面 ≤9.4 mm） |
| 281 | t-straight-arm-side-plank-switch | A | 明显 | 左手悬空腕背伸 84°（>70° 2/24 帧） | 接受现状 | b4 派单：lfx1–lfx3 三版都不如原 spec（腕角跟引擎缓动 w，侧滚先把手带离地），配方不变（RESULTS-b4 §1④ / §3）；int 收尾按 hark-sk 定接受现状，单列 §3 | 撑地手转换瞬间 2/24 帧悬空腕背伸 84–94° |
| 282 | t-straight-arm-side-plank-switch | A | 明显 | 右手悬空腕背伸 84°（>70° 2/24 帧） | 接受现状 | b4 派单：lfx1–lfx3 三版都不如原 spec（腕角跟引擎缓动 w，侧滚先把手带离地），配方不变（RESULTS-b4 §1④ / §3）；int 收尾按 hark-sk 定接受现状，单列 §3 | 撑地手转换瞬间 2/24 帧悬空腕背伸 84–94° |

## 6. 第 4 批 b4 / b4b / b4c 与集成分支（2026-11-23 追加，codex/legacy-fix-r2-int）

本节随集成分支的记录提交写入：只改记录（本文件、abs-C 配方的 legacyFixR2 记录、int 样片卡），不渲染、不上传、不发 pack、不切指针、不合并 main、不打 tag。

### 6.1 第 4 批结果摘要（详见各批 RESULTS）
| 批 | 分支 @ 头 | 样片卡 / RENDER | 动作与结果 |
|---|---|---|---|
| b4 | `codex/legacy-fix-r2-b4` @ 5fdf838c | `produce-r2-b4.mjs` / e8243072（8 个） | lats-B lfx1（hub 抓握拳）；h-band-face-pull / h-towel-behind lfx1、h-band-row / h-band-leg-out / h-towel-pass / h-towel-pulldown lfx2（V5 grip 握带，带子穿入 ≤3.6 mm、不穿手指）；t-standing-clasp-chest-opener lfx4（两手互插 18.6–19.2 → 9.3–9.4 mm）；h-band-pull-apart lfx1（目录配方，未进卡）。做不到：h-band-biceps-curl（r6 闸门，b4b 解决）、t-straight-arm-side-plank-switch。`tools/legacy-fix-r2/b4/RESULTS-b4.md` |
| b4b | `codex/legacy-fix-r2-b4b` @ 32573288 | `produce-r2-b4b.mjs` / 6bcb5da0（2 个） | h-band-biceps-curl lfx3（放弃 r6 id，V5 grip 直接握带：离手 33.6–34.5 → 0–7.8 mm）；h-knee-hug lfx5（抱膝帧入胫 −25 → ≤4.0 mm，V5r2）；clasp lfx4 复核（−29 mm 为切口伪读，合并表面 ≤9.4 mm，换量法理由见 RESULTS-b4b ③）；查明 pull-apart 折腕 115–150° 是真实姿态。`tools/legacy-fix-r2/b4b/RESULTS-b4b.md` |
| b4c | `codex/legacy-fix-r2-b4c` @ 3b682d47 | `produce-r2-b4c.mjs` / a5f7722b（1 个） | h-band-pull-apart lfx2：源 spec 手部朝向改成手指顺直臂、掌心朝下包带，腕回中立；网格折角 115–150° → 23.7–25.4°，measure 腕偏 25.6–69.6 → 5.4–12.7°；带子入前臂 ≤10.6 mm → 0（离前臂 ≥18.9 mm），离手 0–3.9 mm；肩 / 肘 / 腕关节逐帧不变。`tools/legacy-fix-r2/b4c/RESULTS-b4c.md` |

### 6.2 数量（b4 后，按 §5 逐条表重算）
| 归类 | 条目数 | 其中 严重 / 明显 | 其中 A / B / C | 涉及动作数 |
|---|---|---|---|---|
| 已修并有样片 | 106 | 44 / 62 | 88 / 16 / 2 | 42 |
| 已修无样片 | 152 | 105 / 47 | 97 / 55 / 0 | 96 |
| 判误报 | 21 | 9 / 12 | 20 / 0 / 1 | 15 |
| 接受现状 | 3 | 0 / 3 | 3 / 0 / 0 | 2 |
| 尚未处理 | **0** | 0 / 0 | 0 / 0 / 0 | 0 |
| 合计 | 282 | 158 / 124 | 208 / 71 / 3 | 147（去重） |

变化（相对 §1）：尚未处理 24 → 0；其中 22 条进「已修并有样片」（lats-B、弹力带 / 毛巾 8 个、clasp），2 条进「接受现状」（side-plank-switch）；另有 3 条从「已修无样片」进「已修并有样片」（h-knee-hug A + B、h-band-row B）。接受现状按条目只有 thread-needle 1 条 + side-plank-switch 2 条；o-seated-fig4 和 ≤35° 腕偏清单是「条目已修、残留单列」，条目记在已修类里，残留仍在 §3。

### 6.3 样片批次清单
b1 @ 2e176f6b、hk (b1hk) @ b66d6316、b2 @ 3836e06c、b2b @ 024f36ec、b2c @ d012c966、b3a @ 887aa53d、b3b @ 2fee8b15、**b4 @ e8243072、b4b @ 6bcb5da0、b4c @ a5f7722b**，以及集成分支的 **int 卡**（§6.7）。各卡固定在自己的 RENDER 上，旧卡不改（§4「已知注意点」）。

### 6.4 集成分支的构成
- `codex/legacy-fix-r2-int` 从 b4c 头 3b682d47 开出（b4c ⊃ b4b ⊃ b4 ⊃ b3 ⊃ b2 ⊃ hk，`git merge-base --is-ancestor` 逐个核对过），再 `git merge --no-ff origin/codex/legacy-fix-r2`（0b1638f4），**无冲突**。改动文件与 §4 试合并时一样不相交（r2 侧只有 tools/legacy-fix-r2 下的记录 / 回归文件和 tools/v5/crotchfix-{default.mjs,off.json,variants.json} + 两个 r2s 权重）。
- 这比 §4 的建议（从 b3 头开）多带了 b4 / b4b / b4c。合并后再补本记录提交，然后出 int 样片卡。

### 6.5 legacyFixR2.branch 字段（不改）
90 个目录配方里 89 个的 `legacyFixR2.branch` 是 `codex/legacy-fix-r2`，h-half-kneeling-quad-stretch 是 `codex/legacy-fix-r2-hk`。这个字段是 `mkrecipe.py` 写死的「r2 周期」标签，不是实际提交所在的分支（实际分散在 r2 / hk / b2 / b3 / b4 / b4b / b4c）；**只有 mkrecipe.py 读它**（重跑时保留 history），渲染器、样片卡、校验都不读。所以 int 上不统一改，保持原值；要追溯某条修复在哪个分支，看各条 history 的 why 和 `git log -- <配方>`。90 个配方的 `legacyFixR2.reviewed` 仍都是 false。

### 6.6 n-seated-squeeze 在 int 上走 r2s-squeeze 变体
int 带上了 r2 的 `tools/v5/crotchfix-variants.json`，所以 n-seated-squeeze 在 int 上按渲染器默认解析为 **r2s-squeeze**（variant-list），不是 b3b 量测时的普通 r2。手部已在 b4 复量（RESULTS-b4 §1⑤）：r2s-squeeze 与 r2 下手部数据**逐值相同**（左右手接触大腿 1.5–1.8 / 2.5–2.9 mm，穿入 0，腕偏 48.5–48.8°，腕背伸 59°，入地 0），两版只有短裤网格不同。同理 t-seated-straddle-lift-1leg 走 r2s-straddle1，erectors-B 关补丁（off-list）。三者都放进了 int 样片卡（§6.7），补上 §4「合并后渲染结果和样片不完全同一份」那一条。

### 6.7 abs-C 记录已补；int 样片卡
- abs-C：`catalog/production/legacy-fix-r2/recipes/abs-C.json` 的 legacyFixR2.history 追加 lfx1 → lfx2（握点沿杆前移 6 cm，腕偏 31 → 24°，RESULTS-b2 §2c / §3），`to` / `why` 改成 lfx2；spec、specSha256Lf、fixedBarGrip 等其余字段不动（b2 @ 7b5bfe34 已切好）。90 个配方的 `to` 与 history 末条现在都和 spec 一致（脚本核对）。
- int 样片卡 `tools/legacy-fix-r2/produce-r2-int.mjs`：RENDER 固定在本节所在的记录提交（卡内常量）；ADDED_OK 加了 r2 的 `tools/v5/crotchfix-variants.json` 和 `tools/v5/runtime/model/crotchfix-v5-r2s-*.weights.json`。动作 8 个：abs-C（b1/b2 代表，lfx2 首次出片）、h-band-pallof（b2/b3 代表，lfx2 首次出片）、lats-B（b4）、h-band-pull-apart（b4c）、n-seated-squeeze（r2s-squeeze）、t-seated-straddle-lift-1leg（r2s-straddle1）、erectors-B（关补丁）、h-knee-hug（b4b，V5r2）。默认输出 `F:/PoseHub-v3/runs/2026-11-23_legacy-fix-r2-int_<RENDER7>`，QA 孤儿分支 `qa/legacy-fix-r2-int`。

### 6.8 下一步（都要先问开哥）
int → main 的 PR 只开 Draft。合并、上传、发 pack、切指针、打 tag、派渲染机出 int 卡，都等开哥批准。
