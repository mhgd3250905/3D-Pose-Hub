# 旧动作修复 r1 · 变更记录（Hark-QUA，分支 codex/legacy-fix-r1，基于 codex/legacy-audit-r1 @45a1c48）

规则：只增不删。原 spec / recipe / 文字 / 标准文件一律未改；每个修复 = 新 spec（`drill-anim/specs/<base>-lfx1.js`，import 原 spec 后只改出问题的部位）
\+ 新 recipe（`catalog/production/legacy-fix-r1/recipes/<id>.json`，复制 remaining219-r1 recipe，只换 `spec`/`specSha256Lf`，加 `legacyFixR1` 说明；
`reviewed/userAccepted/releaseEligible` 未动）。动作 id 不变。

验收工具：`tools/legacy-audit-r1/audit.mjs`（stride 10，25/50/75% + 问题帧，正/侧/顶/背/裆部特写）+ `analyze.py`（默认按 `standards/<id>.json`）。
裆部鼓包（crotch-bulge）属 HANDOFF §3/§5 的 **M 模型级**问题，第 2 批在 V5 皮肤层统一修，本批不按姿势改，下表单列。

## 第 1 批（2026-11-21）

| # | id | 判断 | 修法（一句话） | S1 修前→修后 | S2 修前→修后 | 原问题数值 修前→修后 |
|---|---|---|---|---|---|---|
| 1 | h-short-side-plank | 属实 | 两脚改为小腿平放身后、脚背顺小腿方向放松跖屈（旋转 -90°→+150°），下侧脚外缘贴地、上侧脚叠在下侧脚上 | 4→0（修订标准）/ 4→1（原标准，见下） | 0→0 | 脚 vs 膝 -180°/-173° → 8°/3°；脚比膝高 0.08 m → 0.04 m；屈膝 67° → 86–87°；下侧脚离地 53 mm → 11 mm；上侧脚 175 mm → 94 mm（叠放） |
| 2 | h-floor-nordic-hand-reset | **误报** | 不修（见 false-positive.md） | — | — | — |
| 3 | s-9090 | 属实（P0 文不对题） | 按 Flare 文案重做为左右换髋往返：90/90 右前 → 双膝抬起翻转 → 镜像 90/90 左前 → 返回；上身坐直、双臂前平举 | 3→1（仅 M 裆部） | 2→1 | 换边：无（镜像差 76 cm）→ 有（镜像差 0.1 cm）；右膝髌骨 vs 屈膝 -66° → 0.6°；左小腿拧转 -54° → 7°；膝铰链偏离 46° → 5°；上身前屈/后仰 43°(源) → 坐直（<35°，不再报） |
| 4 | adductors-A | 属实（hark-sk 复核定） | 第 3 次（换思路）：站距 0.90→0.81 m（约 1.8 倍肩宽）+ 骨盆由横向目标主导沿伸直腿弧线坐到下蹲脚上方 + 到底髋转向下蹲膝 12° + 下蹲初段膝 pole 外移与大/小腿拧转修正 | 1→1（仅 M 裆部；修订标准）/ 1→2（原标准：+裆部升 S1，途中重心条见下） | 2→0 | 到底重心（膝角 ≤60° 帧）偏出 +0.073 m → 在脚内 0.030 m；膝在脚内侧 7.4 cm → 1.5 cm（stride 3 加密 ≤1.4 cm）；小腿拧转 -41° → -27°（加密最大）；伸直腿 176–177°、脚尖朝上 50°、脚跟 0 mm |
| 5 | h-squat | 属实 | 膝 pole 从髋坐标点改为沿脚尖方向的世界远点（骨盆前倾不再把 pole 带偏），脚尖外八 10°→20° | 6→1（仅 M 裆部） | 0→0 | 膝在脚外侧 15 cm → 0.5–2.7 cm（内侧）；髌骨 vs 屈膝 -70° → -34°；铰链偏离 52° → 27°；脚 vs 膝 -34° → -1°；膝 vs 脚尖 7.5–33° → -0.2–0.6° |
| 6 | deltoids-B | 属实 | 高桥撑地的右脚收到髋宽（z 0.14→0.00，向中线 14 cm）+ 右膝世界 pole，使小腿竖在脚上方、膝对脚 | 1→1（仅 M 裆部） | 2→0 | 膝在脚内侧 12 cm → 0.3 cm；膝 vs 脚尖 8° → 22°（阈 35°）；髌骨 vs 屈膝 46° → -34° |

裆部鼓包（M 模型级，第 2 批处理）修前→修后：h-squat 38→44 mm；s-9090 43→60 mm（换髋到底时髋外展更大）；deltoids-B 37 mm(S2)→34 mm(判 S1：两腿分开可见)；h-short-side-plank 9 mm 不变。
这几项都是姿势变正确后裆部蒙皮的共性鼓包，**不是本批引入的新姿势错误**；按 HANDOFF 不逐动作改姿势，交第 2 批。

### 1 h-short-side-plank 屈膝短杠杆侧平板
- 新文件：`drill-anim/specs/h-short-side-plank-lfx1.js`（base `h-short-side-plank-gc1-et1.js`）、recipe、`tools/legacy-fix-r1/standards/h-short-side-plank.json`。
- 看图确认：原片两脚脚尖指向膝侧、脚底朝上翻，上侧脚翘离地 175 mm；小腿向头侧折（屈膝 67°），脚比膝高 8 cm。属实。
- 改动：只改两只脚（踝目标 + 脚旋转）。踝 = 膝 + 0.417 m 正后方（小腿与大腿垂直、近水平；下侧踝抬 4 cm、上侧 2 cm 让鞋缘落在垫上/叠在下侧鞋上），
  脚绕腿的外侧轴 +150°（原 -90°）= 放松跖屈、脚尖顺小腿朝后。骨盆、躯干、手臂、pole、8 s 保持、镜头未动。
- **标准修订（新文件，原标准未改，待 hark-sk 复核）**：原 `sideplank-feet-off-floor` 用 max(左脚, 右脚) ≤45 mm，与它自己的依据「双脚叠放」矛盾——
  真叠放时上侧脚最低点必在下侧脚之上约一只鞋宽（V5 约 85–95 mm），正确姿态永远过不了。依据：ACE Exercise Library「Side Plank - modified」#100
  （"left leg lying directly over your right leg"，https://www.acefitness.org/resources/everyone/exercise-library/100/side-plank-modified/）与
  ACE Phase 1 教材「Side plank with bent knee: legs stacked on one another」（https://contentcdn.eacefitness.com/continuingeducation/courses/support_items/OLC-RESISTANCE-PHASE1-10/Content.pdf）。
  修订为：下侧脚 ≤45 mm（阈值不变）+ 新增上侧脚叠放 ≤130 mm。修订标准下原片仍 5 条 S1 全抓到（下侧脚 53 mm、上侧脚 175 mm 都判失败），修后 0 条。
  按原标准修后剩 1 条 S1 = 上侧脚 94 mm（叠放的正常高度）。
- 现在长什么样：前臂撑地，下侧膝和小腿外侧贴垫，两膝约 87° 屈，小腿平放在身后，两脚叠放、脚尖朝后放松，下侧鞋外缘贴垫，上侧鞋压在下侧鞋上；从正/侧/顶/背看脚都不再翻向上方。

### 3 s-9090 90/90 坐姿换髋
- 新文件：`drill-anim/specs/s-9090-lfx1.js`、recipe、文字 `catalog/production/legacy-fix-r1/text/s-9090.json`（开哥 2026-11-21 16:21 已选换髋版，文字已定稿，`reviewStatus: user-selected-legacy-fix-r1`，见第 2 批 §s-9090 文字）。
- 动作来源：仓库已有的 `drill-anim/revisions/hark-4080-v1/s-9090-switch/spec.js`（「90/90左右换髋」v1-local，README 记为用户 2026-10-11 确认可用，dab78b5 交付，文件未改）。
  适配：模型档/v2plus 同 s-9090-r7（V5 渲染路径）；12 s 源按 2/3 时间缩放到 s-9090 原时长 8 s（A 停 1.0 s、每半程翻转 1.0 s、B 停 1.33 s）。
  为符合 Flare 文案「上身尽量坐直」：源动作上身后仰 43°、双手撑在身后，改为后仰缩到 0.3 倍（停顿时 13°）、双手离地前平举（a-9090 的「A 松」坐直手型，随躯干动）。腿、脚、骨盆、髋转动、膝路径照源。
- recipe 的垫子 `output.matProp` 换成源 spec 自带的垫子（中心 0,0，1.5×1.6 m，yaw 0），原 recipe 的垫子是按旧单侧姿态自动算的脚印、对换边后的脚位不再覆盖。镜头块未改。
- ~~剩余：S2 `text-hold-moving`，用哪一版需开哥选~~ → **已定（2026-11-21 16:21）：开哥选换髋版**，文字定稿在 `catalog/production/legacy-fix-r1/text/s-9090.json`（原 `catalog/production/v3-text/s-9090.json` 单侧前倾版保留未改）；
  按定稿文字生成的修订标准 `tools/legacy-fix-r1/standards/s-9090.json` 下 `text-hold-moving` 消失（数值见第 2 批）。
- 现在长什么样：坐地 90/90，右小腿横在身前、左小腿朝后，上身坐直双臂前平举；两脚脚跟基本不动，双膝一起抬起翻到另一侧，落成镜像 90/90（左小腿在前），再翻回；膝始终 90° 只做铰链，髌骨朝屈膝方向。

### 4 adductors-A 哥萨克蹲（第 3 次换思路后修好，待 hark-sk 复核）
- 新文件：`drill-anim/specs/adductors-A-lfx1.js`（base `adductors-A-r2.js`，原 `adductors-A.js` 未改）、recipe、修订标准 `tools/legacy-fix-r1/standards/adductors-A.json`（原标准未改）。
- 属实：hark-sk 复核定为属实（到底重心没坐到下蹲脚上、早段膝在脚内侧、小腿拧转）。
- 前两次失败（试验文件留在沙箱 `/workspace/work/legacy-fix/b1/adductors-A/attempt/`，未进分支）：只调横移目标的大小/时序。原因：伸直腿 reach（权重 4）+ 高度目标（权重 1）决定骨盆位置，横移目标权重 0.2 不起作用。
- 换思路先做几何核算（沙箱模型 + 实测校对，误差 <1 cm）：伸直腿保持伸直时，骨盆只能在以伸直脚为圆心的弧线上走，能多靠近下蹲脚只由**站距和深度**决定。
  站距 0.90 m 时，即使加深到骨盆 0.36 m，骨盆中心仍差下蹲脚约 0.5 cm；早段（屈膝 45–70°）髋在下蹲脚内侧 21–28 cm，膝要在脚内侧 ≤3 cm 就得比脚尖外偏 35° 以上，
  而屈膝过 70° 后标准又要求膝 vs 脚尖 ≤15°，两头卡死。**加宽站距让伸直脚更远，两项都更差**（0.9→1.0 m：同屈膝 50° 时髋更靠内 6 cm）；收窄才有解。
- 改动（节奏 8 s 与关键时刻、手臂、伸直腿脚尖朝天与脚跟支点、镜头未动）：
  1. 站距：两踝 ±0.45 → ±0.405 m（0.81 m）。V5 肩关节间距 0.376 m、肩外缘约 0.45 m，0.81 m ≈ 1.8 倍肩宽（hark-sk 给的上限值）；脚尖外转 20°、脚跟支点轨道不变。
     **注意：这是比原片窄 9 cm，不是加宽**（hark-sk 写的是「允许加宽到约 1.8 倍肩宽」；按上面的几何，原片 0.90 m 已超过 1.8 倍肩宽）。请复核是否接受。
  2. 骨盆路径改由横向目标主导：横移目标 ±0.31/权重 0.2 → ±0.45/权重 1，高度目标 0.48/权重 1 → 0.47/权重 0.15；高度由伸直腿长度决定，骨盆沿弧线横移、到下蹲脚上方坐下（到底骨盆 0.483 m，与原深度 0.482 相同，未加深）。
  3. 到底时髋向下蹲膝方向转 12°（前倾随之朝向下蹲膝），把重心带到脚上。
  4. 下蹲早段 / 起身末段（squat 参数 0.02–0.45，屈膝过 70° 前回到原值）：下蹲腿膝 pole 向脚尖外侧 42° 的远点移 40%，大腿拧 22° 让髌骨跟着弯曲方向（hub 腿 IK 不随 pole 转大腿）；
     参数 0.02–0.75 时小腿拧转修正 28°，让小腿留在屈膝平面内。到底和站立时都不加。
- 修订标准（新文件）：hark-sk 定「重心只判下蹲腿屈膝 ≥60° 的帧」。本记录和审计表里的膝角都是关节夹角（180° = 伸直；原报告途中坏帧膝角 74–84°），
  按此读作**膝角 ≤60°**（屈曲 ≥120°，即到底附近），并把阈值从 0.08 m 收紧到 0（重心须在下蹲脚接触面内）；膝内侧容差 4→3 cm、小腿拧转 45°→30°（hark-sk 验收线）。只收紧/限定，未放宽。
  若 hark-sk 原意是屈曲 ≥60°（膝角 ≤120°），修后途中帧仍为 0.13–0.22 m（f24–f33，下表），任何伸直腿踩实的站距都做不到（见上面几何），需另定。
- 数值（stride 10，修前 = remaining219 recipe，修后 = legacy-fix-r1 recipe；右侧，左侧镜像相同）：

| 项 | 修前 | 修后 |
|---|---|---|
| 到底重心 vs 下蹲脚（f50–70，膝角 51–55°，+ = 在脚外） | +0.073 m | -0.030 m（在脚内 3 cm） |
| 屈曲 ≥60° 帧重心（字面读法，参考） | f20 0.277 / f30 0.142 / f40 0.085 | f30 0.132 / f40 0.006 / f80 0.037 / f90 0.177 |
| 膝在脚内侧（屈膝 ≥45° 帧最小，- = 内侧） | -7.4 cm | -1.5 cm（stride 3 加密：-0.0…+5.3 cm；屈膝 30° 帧 -7.7 cm 不在判定范围） |
| 膝 vs 脚尖方向 | 4–15° | -4.6…+32.8°（早段屈膝 30–63° 时膝比脚尖外偏 32°；屈膝 >70° 后 ≤13°） |
| 小腿拧转 shinFace（最大绝对值） | -41° | -25.6°（stride 3 加密 -26.8°） |
| 髌骨朝向 thighFace / 铰链偏离 | -35.5° / 40.9° | -29.1° / 29.8°（加密 -30.1° / 32.9°） |
| 伸直腿膝角 / 脚尖朝上 / 脚跟 | 175.5–179.9° / 50° / 0 mm | 175.9–177.3° / 50° / 0 mm |
| 下蹲腿最大屈曲 | 128.5° | 125.3° |
| 穿地 | 0 | 0 |
| 裆部鼓包（M，第 2 批） | 28.8 mm（S2） | 40.9 mm（S1，两腿分开；stride 3 同帧读数 28.1 mm，读数随采样有波动） |

- 判定（analyze.py）：修订标准 修前 S1 1（到底重心）/ S2 4（膝内扣 + 小腿拧转×2 + 裆部）→ 修后 S1 1（仅裆部 M）/ S2 0。
  原标准 修前 S1 1 / S2 2 → 修后 S1 2（裆部 M + 途中重心 f30/f90，即上面那条条件之争）/ S2 0。
- 对比图：沙箱 `/workspace/work/legacy-fix/b1/adductors-A_cmp2.jpg`（上 3 行修前 f20/f30/f60 到底，下 3 行修后同帧；正/侧/顶/背/裆部特写/成片机位）。
- 现在长什么样：站距略窄于原片，下蹲时骨盆横移、沿伸直腿的弧线坐到右脚正上方，到底时上身稍转向右膝、双手前平举，重心落在右脚掌内；右膝在第 2 趾上方、脚跟踩实，左腿伸直、脚跟着地脚尖朝天；左右镜像交替。
- 未做：Flare 风格自检 check.mjs（临时副本已清理，未重跑）；审计里穿地为 0。

### 5 h-squat 徒手深蹲
- 新文件：`drill-anim/specs/h-squat-lfx1.js`（base `h-squat-r2-sc1-kn1.js`）、recipe。
- 看图确认：到底两膝向外弓出脚外 15 cm，小腿斜向内。原因：膝 pole 是髋坐标系里的点 [±0.42,0.55,1]，下蹲骨盆前倾把它带向下外侧。
- 改动：pole 改为沿脚尖方向 2 m 远的世界点；脚尖外八 10°→20°（NSCA/ACE：双脚略外八 15–30°，膝同向）。只用 10° 时膝对脚尖也过了，但大腿收拢、裆部鼓包 38→51 mm，20° 降到 44 mm。脚位、骨盆路径、深度、手、时长、镜头未动。
- 现在长什么样：到底时两膝正对第 2–3 脚趾、在脚正上方，正面看小腿近竖直，全脚掌着地，躯干前倾与原片相同。

### 6 deltoids-B 哑铃半程土耳其起立（至高桥）
- 新文件：`drill-anim/specs/deltoids-B-lfx1.js`（base `deltoids-B-r4.js`）、recipe。
- 看图确认：高桥阶段撑地右脚在髋外 29 cm，膝落在脚长轴内侧 12 cm（小腿内斜约 17°）。下肢在高桥时确实负重（蹬脚跟顶髋），应膝对脚。属实。
- 试 1（只把膝 pole 外推）：膝到脚上方但与脚尖方向差 55°、S2 增到 5 条，弃用。试 2（只把脚内收 14 cm）：仍内侧 10 cm，弃用。
  终版（试 3）= 两者结合并按几何解出：右脚收到髋宽（z 0.14→0.00，x/朝向/平放不变）+ 世界 pole [0.88,0.95,0.15]。骨盆路径、左腿、手臂、哑铃、时长、镜头未动。
- 现在长什么样：坐起和高桥全程右脚全脚掌在髋宽位置踩实，高桥时右小腿竖在脚上方、膝对着脚尖方向（偏 22°，阈 35°内），不再向内倒。

## Flare 风格自检（tools/flare2-moves-r3/check.mjs）
沙箱跑法：原 `check.mjs` 假设所有 Vite 依赖同一个 `?v=` 哈希，在本沙箱报 504 Outdated Optimize Dep 起不来（audit.mjs 已按依赖分别取哈希）；
用一份只改了这 3 行取哈希逻辑的临时副本跑（未进分支），stride 6，修后 recipe：

| id | 穿地最低（mm，FLOOR_TOL -2） | 自碰最小间隙（mm，<0=重叠） | solver 警告帧 | 说明 |
|---|---|---|---|---|
| h-short-side-plank | 下侧小腿 -4.4 | -1.3（两小腿叠放 shinL|thighR） | 0 | 小腿贴垫压入 4.4 mm（审计容差 -8 mm 内，check.mjs 的 -2 mm 外）；试过下侧踝再抬 7 mm：小腿仍 -3.0、脚悬空升到 18 mm（S2），弃用，保留现版 |
| s-9090 | 0.4（脚） | 131（thighL|upperArmL） | 0 | 无穿地、无自碰；换髋中段手臂在膝上方，侧视图有明显间隙 |
| h-squat | 0（脚） | 63.2（forearmR|torso） | 6 | 与原 recipe 完全相同（原版同样 63.2 / 6 帧），手臂未改，非本次引入 |
| deltoids-B | -1.5（左大腿） | 77.7（shinR|thighL，f0） | 0 | 与原版穿地相同（-1.5）；起始仰卧右小腿与左大腿间隙 77.7 mm（原版最小间隙 114.8 为前臂-躯干），无重叠 |

抖动：四个动作的姿态都由连续曲线插值（h-short-side-plank 为静态保持），无逐帧求解切换，contact drift 无计划窗口（旧动作不在 flare2 actions.json），未单独报。


## 第 2 批（2026-11-21）· V5 裆部鼓包模型级修复 crotchfix-v5-r1

HANDOFF §3/§5 的 **M 模型级**问题（crotch-bulge），不按姿势逐个改，在 V5 皮肤层统一修。只增新文件；原 glb、`tools/v5/render-masters-v5.mjs`、`v5-hub.js`、所有 recipe/spec 一字未改。

### 原因
`coach-v3r3-wristfix.glb` 的短裤/腿网格 `CoachV3r3_3` 裆部蒙皮权重是硬分界且左右不对称（会阴中线相邻顶点 L/R 大腿权重在 0.06↔0.85 间跳），前裆/会阴一大块 100% 跟骨盆。
髋深屈或大外展时，这些顶点被单侧大腿或骨盆拖出，相对周围 4 cm 形成 33–70 mm 的局部鼓包（`audit.mjs` 的 crotch.bump；阈值 28/32 mm，`analyze.py` CROTCH_BUMP）。

### 方案（v2，采用）
- 只换权重，不动几何、不加骨骼、不做逐帧计算。以裆点（骨盆系 (0,-0.16,0)）为心、半径 **0.18 m** 的球内，对 `pelvis / spineLower / leftThigh / rightThigh` 四根骨的权重做**双调和（biharmonic）插值**：
  球外顶点权重逐个不变，球外两圈作为边界固定（C1 连续，不出棱）；球内不再钉中缝、不再钉大腿内侧，自由求解。离线解出，结果写成补丁。
- 文件：`tools/v5/runtime/crotchfix-v5-r1.js`（`applyCrotchFixV5({root,patch})`，在 installV5 之后、第一次 pose 前调用）+ `tools/v5/runtime/model/crotchfix-v5-r1.weights.json`
  （7193 个顶点，0..255 整数、每顶点和 = 255，与 glb 的 Uint8 归一化权重同精度；sha256 `9a130955…7061`）。安全检查：网格名、顶点数 39501、骨骼表、补丁前原权重校验和都必须与补丁记录一致，否则抛错，换模型不会误打。
- **开关**：渲染器 `tools/v5/render-masters-v5-cf1.mjs --crotchfix on|off`（= `render-masters-v5.mjs` 的拷贝 + 这一个开关，manifest 记 `v5.crotchFix` 与补丁 sha256）；审计 `tools/legacy-fix-r1/audit-cf1.mjs --crotchfix on|off`。
  **默认 off，与原版逐字节一致**：t-tuck-lsit-hold f180 360 px 母帧，`render-masters-v5.mjs` 与 `-cf1 --crotchfix off` 的全部 PNG 逐字节相同；`--crotchfix on` 只在裆部一小块（26×9 px 包围盒）不同。
  现有流水线（produce-v5、flare2 produce、第 1 批 produce.mjs）都不读这几个文件，行为不变；只有 `tools/legacy-fix-r1/produce-b2.mjs` 打开它。

### 试过、放弃的方案
| 方案 | 结果 | 放弃原因 |
|---|---|---|
| v1：同为双调和 R 0.18，另把会阴中缝钉成「骨盆 + 两腿各半」、大腿内侧钉成 100% 单腿（7383 顶点） | s-9090 鼓包 59.9 → 18.9 mm（比 v2 低 3.5 mm） | 裆部特写里中线出现一道硬折缝（钉死的约束本身就是分界），看图比原版还显眼 |
| 加大区域：椭球 R 0.24（心下移 4 cm）/ R 0.21（心下移 3 cm） | 离线代理鼓包再低 1–3 mm（t-tuck 27→24/25） | 离线折面计数大幅上升（h-chair-dip 39→138/64、h-squat 58→122/85、s-9090 200→273/256），大腿根前侧出现褶皱；半径越大越伤周边 |
| 按姿势逐个改（抬腿角/外展角） | — | 鼓包在 25+ 个动作里普遍存在，是模型权重问题；HANDOFF 规定不按姿势改 |

R 0.20 未试：全量 32 个动作在 R 0.18 下全部 < 28 mm、无新增 S1/S2，按约定不再加大半径（加大只会增加折面）。

### 验收（全量 32 个审计，stride 10；修前 = `audit.mjs` 原版，修后 = `audit-cf1.mjs --crotchfix on`，同一 recipe、同一 analyze.py）
审计键带 `@lfx` 的是第 1 批修好的 legacy-fix-r1 recipe（s-9090/adductors-A/h-short-side-plank 用修订标准），不带的是现行 remaining219 / flare2 recipe（原标准）。
组：第1批 lfx1 / 校准（开哥校准用的动作）/ M 名单（审计报 crotch-bulge 的动作）/ 站立对照。

| # | 动作（审计键） | 组 | 鼓包 修前→修后 mm（最坏帧） | S1 修前→修后 | S2 修前→修后 | 消失的条目 | 新增 |
|---|---|---|---|---|---|---|---|
| 1 | s-9090@lfx | 第1批 lfx1 | 59.9 (f40) → 22.4 (f80) | 1→0 | 0→0 | crotch-bulge:S1 | 无 |
| 2 | h-squat@lfx | 第1批 lfx1 | 43.7 (f180) → 18.9 (f190) | 1→0 | 0→0 | crotch-bulge:S1 | 无 |
| 3 | adductors-A@lfx | 第1批 lfx1 | 40.9 (f180) → 12.6 (f70) | 1→0 | 0→0 | crotch-bulge:S1 | 无 |
| 4 | deltoids-B@lfx | 第1批 lfx1 | 34.0 (f160) → 15.4 (f160) | 1→0 | 0→0 | crotch-bulge:S1 | 无 |
| 5 | h-short-side-plank@lfx | 第1批 lfx1 | 9.2 (f230) → 5.6 (f230) | 0→0 | 0→0 | — | 无 |
| 6 | s-9090 | 校准 | 43.1 (f120) → 19.1 (f120) | 3→2 | 2→2 | crotch-bulge:S1 | 无 |
| 7 | h-squat | 校准 | 37.7 (f170) → 16.5 (f200) | 6→5 | 0→0 | crotch-bulge:S1 | 无 |
| 8 | adductors-A | 校准 | 28.8 (f180) → 12.4 (f70) | 1→1 | 2→1 | crotch-bulge:S2 | 无 |
| 9 | h-short-side-plank | 校准 | 9.3 (f230) → 5.6 (f230) | 4→4 | 0→0 | — | 无 |
| 10 | t-wide-side-squat-shift | 校准+M | 41.6 (f180) → 13.9 (f70) | 1→0 | 0→0 | crotch-bulge:S1 | 无 |
| 11 | t-forearm-side-plank | 校准 | 6.9 (f230) → 4.0 (f230) | 0→0 | 0→0 | — | 无 |
| 12 | t-side-lying-straight-leg-abduction | 校准 | 7.5 (f180) → 4.0 (f180) | 0→0 | 0→0 | — | 无 |
| 13 | t-supine-straddle-open-close | 校准+M | 41.6 (f230) → 15.7 (f230) | 1→0 | 0→0 | crotch-bulge:S1 | 无 |
| 14 | t-tuck-lsit-hold | 校准 | 70.4 (f180) → 27.4 (f180) | 0→0 | 1→0 | crotch-bulge:S2 | 无 |
| 15 | h-chair-dip | M 名单 | 49.7 (f170) → 20.0 (f190) | 1→0 | 1→1 | crotch-bulge:S1 | 无 |
| 16 | h-bulgarian | M 名单 | 49.6 (f190) → 11.5 (f190) | 1→0 | 0→0 | crotch-bulge:S1 | 无 |
| 17 | h-chair-progressive-front-split-native | M 名单 | 46.8 (f140) → 14.2 (f230) | 1→0 | 1→1 | crotch-bulge:S1 | 无 |
| 18 | deltoids-C | M 名单 | 45.1 (f230) → 11.6 (f230) | 1→0 | 1→1 | crotch-bulge:S1 | 无 |
| 19 | h-couch-stretch | M 名单 | 44.0 (f120) → 12.9 (f230) | 1→0 | 2→2 | crotch-bulge:S1 | 无 |
| 20 | h-chair-step-up | M 名单 | 39.5 (f150) → 15.3 (f210) | 1→0 | 0→0 | crotch-bulge:S1 | 无 |
| 21 | h-adductor-rock | M 名单 | 37.5 (f200) → 15.0 (f200) | 1→0 | 0→0 | crotch-bulge:S1 | 无 |
| 22 | h-9090-liftoff | M 名单 | 37.2 (f230) → 17.2 (f210) | 3→2 | 1→1 | crotch-bulge:S1 | 无 |
| 23 | h-goblet-squat | M 名单 | 36.7 (f190) → 16.6 (f190) | 1→0 | 0→0 | crotch-bulge:S1 | 无 |
| 24 | h-donkey-kick | M 名单 | 36.6 (f190) → 14.0 (f230) | 1→0 | 0→0 | crotch-bulge:S1 | 无 |
| 25 | h-band-leg-out | M 名单 | 36.3 (f230) → 11.3 (f210) | 3→2 | 2→2 | crotch-bulge:S1 | 无 |
| 26 | h-db-row | M 名单 | 35.6 (f230) → 15.0 (f230) | 1→0 | 0→0 | crotch-bulge:S1 | 无 |
| 27 | glute-max-B | M 名单 | 33.0 (f190) → 11.7 (f190) | 1→0 | 0→0 | crotch-bulge:S1 | 无 |
| 28 | h-calf-raise | 站立对照 | 3.2 (f230) → 2.9 (f230) | 0→0 | 0→0 | — | 无 |
| 29 | h-db-curl | 站立对照 | 2.7 (f230) → 2.9 (f230) | 0→0 | 0→0 | — | 无 |
| 30 | h-band-pallof | 站立对照 | 5.0 (f0) → 3.3 (f0) | 0→0 | 0→0 | — | 无 |
| 31 | h-db-lateral | 站立对照 | 2.7 (f230) → 2.9 (f230) | 0→0 | 0→0 | — | 无 |
| 32 | h-bilateral-farmer-hold-native | 站立对照 | 3.1 (f230) → 2.9 (f230) | 0→0 | 0→0 | — | 无 |

- **鼓包**：非站立 27 个最坏 70.4 → **27.4 mm**（t-tuck-lsit-hold，阈值 28，余 0.6 mm），总和下降 62%；全部 < 28 mm。
- **S1/S2**：32 个动作合计 S1 37 → 16、S2 13 → 11；消失的**只有** crotch-bulge（21 条 S1 + 2 条 S2），**没有任何新增条目**。剩下的 S1/S2 全是修前就有的非裆部问题（原 recipe 的膝/髌骨/拧转等，第 1 批已用 lfx1 修的那几个在 `@lfx` 行里为 0）。
- **站立基线**（要求不变，3–4 mm）：h-calf-raise 3.2→2.9、h-db-curl 2.7→2.9、h-band-pallof 5.0→3.3、h-db-lateral 2.7→2.9、h-bilateral-farmer-hold-native 3.1→2.9 mm。站立时补丁不改变外形（±0.3 mm 为采样噪声），h-band-pallof 的 5.0 原本就偏高、修后回到基线。
- **看图**：32 个动作修后 25/50/75% 裆部特写（`camcr`）拼成缩略图看过，无撕裂、无尖刺、无新折缝。重点三个对比图（沙箱，上修前 / 下修后，英文标签）：
  - `/workspace/work/legacy-fix/b2/b2_cmp_t-tuck-lsit-hold.jpg`：修前从背后看臀下挂一个尖「水滴」，修后变成圆钝的小弧；App 机位下该处被腿遮住。
  - `/workspace/work/legacy-fix/b2/b2_cmp_s-9090.jpg`：修前 f80 正面特写裆下戳出一片尖角、f40 中线有缺口；修后平顺。
  - `/workspace/work/legacy-fix/b2/b2_cmp_h-squat.jpg`：修前正面特写裆中间吊一个带凹口的小包；修后是干净的 V 形。
- **风险点**：① t-tuck-lsit-hold 余量只有 0.6 mm，读数随采样有 ±1–2 mm 波动（第 1 批 adductors-A 见过 stride 3/10 差 13 mm 的情况），加密采样可能略超 28；但该处在 App 机位被腿挡住、背面看已是圆弧。
  ② s-9090 离线折面计数 130 → 200（区域内三角形翻折数，代理指标），特写图里看不出折痕，样片里请留意换髋到底时的裆部。③ 只修了 `CoachV3r3_3`（短裤/腿网格），其他网格未动。

### s-9090 文字（开哥 16:21 选换髋版，已定稿）
- 修前（`catalog/production/v3-text/s-9090.json`，原标准）：名称「90/90 坐姿拉胯」，静态保持（kind hold）。对换髋版动画审计：S2 `text-hold-moving`「文字是静态保持，视频里找不到静止段（最稳的 30% 时长内仍变化 20 cm）」。
- 修后（`catalog/production/legacy-fix-r1/text/s-9090.json`，修订标准 `tools/legacy-fix-r1/standards/s-9090.json`）：**`text-hold-moving` 消失**，修后 S1 0 / S2 0（裆部修复打开时）。
- 新文字要点：名称「90/90 坐姿换髋 / 90/90 Hip Switch」；`training.kind = rep_alternate`、`perSide alternate`、`repUnit left+right`，8 s 一个往返（右前停约 1 s → 双膝翻到左前约 2.2 s → 停约 1.4 s → 翻回 2.2 s → 停 1.2 s），默认 2 组 × 6 次、组间 15 s；
  步骤/阶段：右腿在前 90/90 → 双膝翻到另一侧 → 左腿在前 90/90；要点：脚跟压稳双膝一起翻、上身坐直双手前伸别后靠、两边都落成 90/90、膝跟着髋转别硬拧；
  常见错误新增「翻得太快，落地没停稳就往回翻」；语音引导（script-only）：第 1 下后「脚跟压稳，双膝一起翻过去」、第 3 下「上身坐直，双手往前伸，别往后靠」、第 4 下「每边都落稳成 90/90 再翻回去」、第 5 下共享词条 `p.last_rep`，开始前 `p.right_first`。
  `reviewStatus: user-selected-legacy-fix-r1`，`decision` 字段记开哥 2026-11-21 选定；原 v3-text 文件未改。

### 样片
`tools/legacy-fix-r1/produce-b2.mjs`（第 1 批 produce.mjs 的拷贝，母帧换成 `render-masters-v5-cf1.mjs --crotchfix on`），7 个：t-tuck-lsit-hold、s-9090、h-chair-dip、h-bulgarian、h-squat、t-supine-straddle-open-close（修前鼓包最大的 t-tuck/s-9090/h-chair-dip/h-bulgarian + 开哥校准过的 h-squat/t-supine）+ h-calf-raise（站立对照）。
QA 孤立分支 `qa/legacy-fix-r1-b2`。任务卡 `tools/legacy-fix-r1/SAMPLE-CARD-b2-draft.md`。只出样片，不上传、不切指针、不合并。

## 第 2 批补充：adductors-A 样片卡（2026-11-21）
- hark-sk 要求 adductors-A（lfx1，921c1b3）随裆部修复单独出样片。新增 `tools/legacy-fix-r1/produce-b2a.mjs`（由 produce-b2.mjs 复制，计划只有 adductors-A，RENDER 仍为 5ada6bc，母帧 render-masters-v5-cf1 --crotchfix on，QA 孤立分支 qa/legacy-fix-r1-b2a，默认输出 F:/PoseHub-v3/runs/2026-11-21_legacy-fix-r1-b2a-adductors-crotchfix_5ada6bc）与任务卡 `SAMPLE-CARD-b2a-draft.md`。不改任何渲染内容。

## 第 3 批（2026-11-21，Hark-QUA）· o-supported-march / n-squat-shift / 裆部验收扩到 52 个

先 `git merge origin/codex/legacy-audit-r1 @6ac5b21`（终版审计 REPORT.md / FINDINGS-LIVE / review.json / findings.json，只动 `tools/legacy-audit-r1/`，无冲突，合并提交 1be4c29）。
审计：`tools/legacy-fix-r1/audit-cf1.mjs --crotchfix on`（stride 10）+ `tools/legacy-audit-r1/analyze.py`；修前修后同一工具、同一开关。

| # | id | 判断 | 修法 | S1 修前→修后 | S2 修前→修后 | 关键数值 修前 → 修后 |
|---|---|---|---|---|---|---|
| 1 | o-supported-march | **误报**（不修） | — | 1→1（仅误报那条） | 0→0 | 右膝 f20–110、左膝 f140–230 交替抬起，高度镜像（膝 108°、脚离地 113.9 mm、大腿离竖直 49°）；text-no-switch 因左手全程扶椅、上身不对称而误判（见 false-positive.md） |
| 2 | n-squat-shift | 属实 | 负重侧膝 pole 按负重混到沿脚尖 +6° 的世界远点 + 大腿/小腿拧转 30°/15° | 6→2（剩下 2 条 = REPORT 已判误报的伸直侧腿 knee-valgus / knee-inside-foot） | 2→0 | 负重膝（峰值 f50–90）：髌骨 vs 屈膝 -74° → -25°；铰链偏离 64° → 28°；小腿拧转 -52° → -30°；膝 vs 脚尖 +17° → +4°；膝在脚长轴 外 5.2 cm → 内 2.1 cm；全程最坏（含过渡帧）thighFace -35°、shinFace -44°、kneeAxisDev 40°（阈 45/45/42）；裆部（cf on）15.5 → 16.4 mm |

### 1 o-supported-march 扶椅站姿交替抬膝 —— 误报
- 详见 `tools/legacy-fix-r1/false-positive.md`。原配方 / spec / 文字未动；样片卡仍按原配方出一条，供审片直接看换边。
- 现在长什么样（原片）：左手扶椅背、右臂自然下垂，身体直立；前 4 s 右膝慢抬到大腿前倾约 49° 停住再放下，后 4 s 左膝同样抬放；与文案「两条腿轮流慢慢抬膝 / 左膝一次右膝一次记 1 下」一致。

### 2 n-squat-shift 低位蹲姿左右移重心
- 新文件：`drill-anim/specs/n-squat-shift-lfx1.js`（运动代码从 `n-squat-shift.js` 原样复制 + `n-squat-shift-r2.js` 的 V2plus 外壳；两个原文件未改）、recipe `catalog/production/legacy-fix-r1/recipes/n-squat-shift.json`（由 remaining219-r1 recipe 复制，只换 spec/sha，加 legacyFixR1 记录）。
- 看图确认：重心挪到一侧（f30–100 左、f150–220 右）时，负重膝向外弓出、超出脚外 5 cm，髌骨朝内、小腿拧着，和 h-squat 同型。属实。
  原因：膝 pole 是髋坐标里的点 [±(0.95..1.10), 0.5, 0.85]，骨盆前倾 24–28° 并随移重心侧倾，把这个点带向下外，IK 把负重膝拧向外。
- 改动（只动负重侧，权重 = 该侧负重 0..1，中位蹲和伸直侧腿权重 0、与原片逐值相同）：
  1. 膝 pole 从原值混到「脚尖方向 +6°、2 m 外」的世界点（换算回髋坐标）。只用脚尖方向（试 a1/a2）时膝 vs 脚尖 -1.8°，但膝落在脚长轴内侧 5.7–6.1 cm（>4 cm）；外偏 6° 后膝在第 2–3 脚趾上方（内侧 2.1 cm、膝 vs 脚尖 +4°）。
  2. 大腿拧转 30°、小腿拧转 15°（引擎 thighTwist / kneeTwist，与 adductors-A-lfx1 同约定）：hub 腿 IK 不随 pole 转大腿，只换 pole 时（a1）髌骨仍偏 45°（S2）。
  脚位、外八 36°、站距、骨盆路径、深度、躯干、手、8 s 节奏（先左后右）、镜头、垫子均未动。轨道比对：与 r2 相比只有两侧 poleLow 三个轨道和新增的 4 个拧转轨道不同。
- 伸直侧腿的 knee-valgus（-35°）/ knee-inside-foot（-33 cm）是 REPORT 已判的误报，按派单未动，数值修前修后相同。
- 备注（未改，供复核）：中位蹲（f0/f120，两膝都屈约 105°）两膝 vs 脚尖 -14.9°（阈 15° 内）、膝在脚长轴内侧 18.6 cm、小腿拧转 -41.9°，都是原片数值、没有越阈的单项（knee-inside-foot 那条 S1 的帧里含这两帧，但它整体已判误报）；派单范围是「移重心时屈膝侧」，所以中位没动。若 hark-sk 认为中位也要膝对脚尖，可同法把权重下限设成中位也生效，另开一轮。
- 现在长什么样：宽站低蹲、双手胸前合十；重心挪到哪边，那边膝盖就弯在脚尖正上方、朝第 2–3 脚趾，正面看小腿接近竖直，不再向外弓出也不内倒；另一条腿和原片一样外展伸长；左右镜像。
- Flare 风格自检 check.mjs：本批未跑（沙箱需临时副本，见第 1 批说明）；姿态全由连续曲线插值，无逐帧求解切换，脚位/骨盆未动所以穿地与接触同原片。
- 对比图：沙箱 `/workspace/work/legacy-fix/b3/n-squat-shift_cmp.jpg`（修前/修后 f60、f180 × 正/侧/顶/背/裆部特写/产品镜头）。

### 3 裆部验收扩到 REPORT「模型级裆部严重级」52 个
- 跑法：`audit-cf1.mjs --crotchfix on --stride 10`（不出图，省时间）+ analyze.py；名单 = REPORT「模型级裆部严重级动作（52 个）」，recipe 按 `tools/v5/v5-actions.json`（线上当前 recipe，未用 lfx1）。
  其中 15 个已在第 2 批验收集里用**同一 recipe、同一 crotchfix 代码（5ada6bc 起未改）、同一开关**跑过（`b2 accq 复用`），直接取数；其余 37 个本批实测。
- 修前 = REPORT 审计已有值（findings.json 的 crotch-bulge 证据，原版渲染、无修复），未补跑。
- 结果：**50/52 < 28 mm**；最坏 52 个中位约 17 mm。**不达标 2 个**（≥28 mm，均为坐姿大分腿/蝴蝶坐，鼓包点在会阴后下方、坐地接触处）：

| # | id | 修前 mm（REPORT/审计，off） | 修后 mm（cf on，最坏帧） | 来源 | 修后 S1/S2（全部检查） |
|---|---|---|---|---|---|
| 1 | t-lsit-vsit-circles | 73.0 | 26.6 (f210) | b3 实测 | 0/0 |
| 2 | s-butterfly | 70.4 | 28.9 (f110) | b3 实测 | 2/1 |
| 3 | t-seated-straddle-ext | 69.8 | 35.2 (f220) | b3 实测 | 1/0 |
| 4 | o-seated-fig4 | 68.4 | 22.7 (f120) | b3 实测 | 0/1 |
| 5 | s-figure4 | 67.0 | 21.4 (f150) | b3 实测 | 0/2 |
| 6 | n-seated-ir-drop | 58.7 | 20.5 (f130) | b3 实测 | 4/0 |
| 7 | t-lsit-tuck | 57.1 | 21.5 (f230) | b3 实测 | 0/0 |
| 8 | n-thomas-test | 50.9 | 13.8 (f210) | b3 实测 | 0/0 |
| 9 | h-chair-dip | 49.7 | 20.0 (f190) | b2 accq 复用 | 0/1 |
| 10 | h-bulgarian | 49.6 | 11.5 (f190) | b2 accq 复用 | 0/0 |
| 11 | h-seated-reachback | 48.9 | 19.8 (f160) | b3 实测 | 0/2 |
| 12 | h-chair-progressive-front-split-native | 46.8 | 14.2 (f230) | b2 accq 复用 | 0/1 |
| 13 | obliques-A | 46.6 | 17.8 (f230) | b3 实测 | 0/2 |
| 14 | hip-abductors-B | 46.2 | 18.5 (f230) | b3 实测 | 0/0 |
| 15 | s-pigeon | 45.2 | 24.0 (f230) | b3 实测 | 9/2 |
| 16 | deltoids-C | 45.1 | 11.6 (f230) | b2 accq 复用 | 0/1 |
| 17 | h-couch-stretch | 44.0 | 12.9 (f230) | b2 accq 复用 | 0/2 |
| 18 | h-half-kneeling-quad-stretch | 43.5 | 11.7 (f230) | b3 实测 | 0/1 |
| 19 | h-kb-swing | 43.4 | 18.2 (f160) | b3 实测 | 0/0 |
| 20 | h-wall-straddle | 43.4 | 18.2 (f230) | b3 实测 | 2/4 |
| 21 | s-9090 | 43.1 | 19.1 (f120) | b2 accq 复用 | 2/2 |
| 22 | h-quad-cars | 43.0 | 17.4 (f200) | b3 实测 | 1/2 |
| 23 | s-kneel-hipflex | 42.8 | 11.7 (f130) | b3 实测 | 0/2 |
| 24 | hamstrings-A | 41.6 | 10.9 (f190) | b3 实测 | 0/1 |
| 25 | w-bird-dog | 41.0 | 15.6 (f130) | b3 实测 | 0/0 |
| 26 | w-fire-hydrant | 41.0 | 15.7 (f220) | b3 实测 | 0/2 |
| 27 | n-half-split | 40.2 | 22.8 (f140) | b3 实测 | 5/1 |
| 28 | w-wall-sit | 39.9 | 16.9 (f190) | b3 实测 | 0/0 |
| 29 | h-chair-step-up | 39.5 | 15.3 (f210) | b2 accq 复用 | 0/0 |
| 30 | h-mountain-climber | 38.5 | 11.8 (f180) | b3 实测 | 0/0 |
| 31 | s-frog | 38.5 | 18.3 (f170) | b3 实测 | 0/4 |
| 32 | w-dead-bug | 38.4 | 15.5 (f230) | b3 实测 | 0/0 |
| 33 | h-russian-twist | 37.9 | 17.3 (f220) | b3 实测 | 4/0 |
| 34 | t-seated-straddle-lifts | 37.9 | 19.7 (f230) | b3 实测 | 0/0 |
| 35 | h-sumo-pry | 37.8 | 17.3 (f210) | b3 实测 | 1/5 |
| 36 | n-straddle-fold | 37.8 | 20.6 (f150) | b3 实测 | 10/4 |
| 37 | h-reverse-lunge | 37.7 | 11.7 (f70) | b3 实测 | 0/1 |
| 38 | h-squat | 37.7 | 16.5 (f200) | b2 accq 复用 | 5/0 |
| 39 | h-adductor-rock | 37.5 | 15.0 (f200) | b2 accq 复用 | 0/0 |
| 40 | hip-flexors-B | 37.5 | 10.5 (f140) | b3 实测 | 0/0 |
| 41 | h-9090-liftoff | 37.2 | 17.2 (f210) | b2 accq 复用 | 2/1 |
| 42 | t-straddle-hold | 36.8 | 21.3 (f230) | b3 实测 | 0/0 |
| 43 | h-goblet-squat | 36.7 | 16.6 (f190) | b2 accq 复用 | 0/0 |
| 44 | h-donkey-kick | 36.6 | 14.0 (f230) | b2 accq 复用 | 0/0 |
| 45 | n-chair-wiper | 36.6 | 15.6 (f210) | b3 实测 | 2/0 |
| 46 | h-band-leg-out | 36.3 | 11.3 (f210) | b2 accq 复用 | 2/2 |
| 47 | hip-abductors-C | 36.3 | 15.4 (f230) | b3 实测 | 0/0 |
| 48 | h-db-row | 35.6 | 15.0 (f230) | b2 accq 复用 | 0/0 |
| 49 | n-wide-fold | 33.9 | 18.2 (f140) | b3 实测 | 0/0 |
| 50 | n-squat-shift | 33.8 | 15.5 (f100) | b3 实测 | 6/2 |
| 51 | glute-max-B | 33.0 | 11.7 (f190) | b2 accq 复用 | 0/0 |
| 52 | n-leg-circles | 32.3 | 14.1 (f190) | b3 实测 | 0/0 |

不达标 2 个（看裆部特写判断，**未改方案**，交 hark-sk 定）：
- **t-seated-straddle-ext 35.2 mm（f220，修前 69.8）**：坐地大分腿、双手撑在身前。鼓包点在会阴后下方（骨盆系 z -0.12 m）、坐地接触处。
  特写（f220，正面低位 / 背后 / 侧后 / 裆部）：修复前裆中线向下拖出尖楔、前后都有锯齿状 V 形；修复后变成一个平滑的圆鼓（正面低位可见一小团圆弧，背后/侧后是顺滑弧线），无尖角、无凹陷、无穿模。产品镜头里裆部在双臂之间、比例很小。
- **s-butterfly 28.9 mm（f110，修前 70.4；analyze 判 S2「幅度较小或两腿并拢遮挡」）**：蝴蝶坐，两脚掌并拢放在裆前。鼓包点同在会阴后下方坐地处。
  特写：正面被两只鞋完全挡住；背后/侧后看坐面轮廓顺滑，修复前后肉眼几乎无差别，看不出鼓包。
- 两个都是「坐姿 + 髋大外展 + 会阴后部压地」，当前补丁（R0.18 权重平滑）对坐地接触面后侧覆盖不足，属同一类残差。可选：扩大补丁后缘 / 加坐姿修正形状键 / 接受（视觉上已无尖角）。按派单不擅自改。
- 裆部特写拼图：沙箱 `/workspace/work/legacy-fix/b3/crotch_fail_cu.jpg`；52 个数值表原件 `/workspace/work/legacy-fix/b3/crotch52_table.md`。
- 修后 S1/S2 一列是该动作全部检查的条目数（裆部之外的条目都是修前就有的动作级问题，不是本批引入）；52 个里除上面 2 个外，**没有 crotch-bulge 条目**。

### 样片
- 脚本 `tools/legacy-fix-r1/produce-b3.mjs`（照 produce-b2.mjs）：计划 o-supported-march（原配方，误报复核）→ n-squat-shift（lfx1），母帧 `render-masters-v5-cf1 --crotchfix on`，
  RENDER = 991cbf6（修复提交），BASE = 6ac5b21（终版审计），QA 孤立分支 `qa/legacy-fix-r1-b3`，默认输出 `F:/PoseHub-v3/runs/2026-11-21_legacy-fix-r1-b3_991cbf6`。
- 任务卡草稿 `tools/legacy-fix-r1/SAMPLE-CARD-b3-draft.md`。

## 第 3 批补充 r2（2026-11-21，Hark-QUA）· 裆部补丁 crotchfix-v5-r2（只扩大补丁后缘）

### 原因
r1 未达标的两个（t-seated-straddle-ext 35.2 mm f220、s-butterfly 28.9 mm f110）鼓包点完全相同：骨盆系 (0.003, −0.028, −0.121) m，法线朝后，
即**臀沟上端、r1 球形补丁（中心 (0,−0.16,0)、R 0.18）后缘正好切过的位置**（到中心 0.179 m）。补丁内是调和后的权重，补丁外是原硬分界权重，
深屈髋大外展坐姿时两边在这条边上被拉开，形成一道 29–35 mm 的后缘棱。

### 方案（采用）
r1 的求解方法和数值一个不改；在它之上只加**一次局部后缘处理**：以臀沟上端（骨盆系 (0, −0.03, −0.12) m）为中心、半径 0.08 m 的小球内，
以 **r1 权重**为固定边界再做一次双调和插值（同 r1 的四根骨 pelvis / spineLower / 左右大腿）。小球外的顶点权重与 r1 逐字节相同。
- 补丁 `tools/v5/runtime/model/crotchfix-v5-r2.weights.json`（7569 顶点 = r1 的 7193 + 后缘新增 376；含 r1 区内被小球覆盖的一部分），
  仍是「对原 glb 权重」的补丁，同一个**未改动**的 applier `crotchfix-v5-r1.js` 加载（版本字段 crotchfix-v5-r2，原权重校验和照旧）。
- 生成：`tools/legacy-fix-r1/crotchfix-r2/build_r2.py`（先重算 r1 并断言与 `crotchfix-v5-r1.weights.json` 逐字节一致，再做后缘处理）；
  求解库 `wsolve2.py`（= b2 离线工具 wsolve + 区域形状参数）、`v5lib.py` / `geo.py` / `patch.py` / `dump.mjs`（b2 离线工具原样带进仓库）。
- 开关：新文件 `tools/v5/render-masters-v5-cf2.mjs`、`tools/legacy-fix-r1/audit-cf2.mjs`，`--crotchfix off|on|r1|r2`（on = r1），默认 off。
  cf1 渲染器/审计、r1 模块与补丁**一字未改**；不改姿势、不加形状键。
- 逐字节复核（s-butterfly f0/f110，540 px）：`render-masters-v5.mjs` 与 `cf2 --crotchfix off` 两帧 PNG sha256 相同（e5a68c2d…/81af7d4f…）；
  `cf1 --crotchfix on` 与 `cf2 --crotchfix on` 两帧相同（5f734f9f…/4b01482e…）。

### 试过、放弃
- 把整个求解区域往后/往上拉（椭球后半 z 方向 ×1.2–2.0、后上方 y ×1.2–1.5，含只限中线 |x|<5–10 cm 的版本）：两个失败动作能到 23–27 mm，
  但区域一变全区解都会变，glute-max-B、n-seated-ir-drop 各回退 1.2–1.6 mm（>1 mm），放弃。

### 验收（stride 10，与 r1 同一套 crotch.bump 度量）
- 「官方」= `audit-cf2.mjs --crotchfix r2` 实测（11 个：两个失败动作、变化最大的 5 个、5 个站立对照）；「离线」= 用各动作 r1 审计 JSON 里的
  V5 骨骼世界位姿离线蒙皮、按 audit 同一公式算（核对：52 个 off 值与 REPORT 全部一致，r1 值 51/52 与官方完全一致、1 个差 0.1 mm 舍入；
  两个失败动作离线 r2 = 官方 r2）。同一数值出现在多帧时离线取最早一帧，所以个别帧号与官方不同、数值相同。
- 结果：**52 个全部 <28 mm（最大 26.6，t-lsit-vsit-circles，与 r1 相同）**；**无回退**（r2−r1 最大 +0.1 mm 舍入，阈值 1 mm）；16 个变好，其余不变；
  站立基线 2.9–3.3 mm 与 r1 相同。
- analyze.py 复核（官方 11 个）：没有新增 S1/S2；t-seated-straddle-ext 的 S1 crotch-bulge、s-butterfly 的 S2 crotch-bulge 消失。
- 离线翻面计数（裆部 0.2 m 内相邻面法线夹角 >107°，全帧最坏）：t-seated-straddle-ext 215→214、n-half-split 96→95、s-pigeon 150→141、s-butterfly 66→76（后者特写看不出差别）。
- 特写（off / r1 / r2，失败帧）：t-seated-straddle-ext f220 侧后视 r1 腰后有一道折棱，r2 变成连续弧线，正面/裆部与 r1 相同（平滑圆鼓，无尖角、无穿模）；
  s-butterfly f110 背后腰带下缘 r2 略更平顺，正面被鞋挡住、与 r1 无差别。对比图（沙箱）：`/workspace/work/legacy-fix/b3r2/t-seated-straddle-ext_cmp.jpg`、
  `/workspace/work/legacy-fix/b3r2/s-butterfly_cmp.jpg`。

| # | id | off mm | r1 mm（帧） | r2 mm（帧） | r2−r1 | r2 来源 |
|---|---|---|---|---|---|---|
| 1 | t-lsit-vsit-circles | 73.0 | 26.6 (f210) | 26.6 (f90) | +0.0 | 离线 |
| 2 | s-butterfly | 70.4 | 28.9 (f110) | 22.8 (f100) | -6.1 | 官方 |
| 3 | t-seated-straddle-ext | 69.8 | 35.2 (f220) | 21.8 (f0) | -13.4 | 官方 |
| 4 | o-seated-fig4 | 68.4 | 22.7 (f120) | 20.7 (f100) | -2.0 | 官方 |
| 5 | s-figure4 | 67.0 | 21.4 (f150) | 21.4 (f110) | +0.0 | 离线 |
| 6 | n-seated-ir-drop | 58.7 | 20.5 (f130) | 20.5 (f0) | +0.0 | 离线 |
| 7 | t-lsit-tuck | 57.1 | 21.5 (f230) | 21.5 (f0) | +0.0 | 离线 |
| 8 | n-thomas-test | 50.9 | 13.8 (f210) | 13.3 (f70) | -0.5 | 离线 |
| 9 | h-chair-dip | 49.7 | 20.0 (f190) | 19.7 (f80) | -0.3 | 离线 |
| 10 | h-bulgarian | 49.6 | 11.5 (f190) | 11.5 (f60) | +0.0 | 离线 |
| 11 | h-seated-reachback | 48.9 | 19.8 (f160) | 19.8 (f90) | +0.0 | 离线 |
| 12 | h-chair-progressive-front-split-native | 46.8 | 14.2 (f230) | 12.3 (f0) | -1.9 | 离线 |
| 13 | obliques-A | 46.6 | 17.8 (f230) | 17.8 (f0) | +0.0 | 离线 |
| 14 | hip-abductors-B | 46.2 | 18.5 (f230) | 18.5 (f20) | +0.0 | 离线 |
| 15 | s-pigeon | 45.2 | 24.0 (f230) | 15.9 (f0) | -8.1 | 官方 |
| 16 | deltoids-C | 45.1 | 11.6 (f230) | 11.7 (f0) | +0.1 | 离线 |
| 17 | h-couch-stretch | 44.0 | 12.9 (f230) | 11.6 (f110) | -1.3 | 离线 |
| 18 | h-half-kneeling-quad-stretch | 43.5 | 11.7 (f230) | 11.0 (f110) | -0.7 | 离线 |
| 19 | h-kb-swing | 43.4 | 18.2 (f160) | 18.2 (f0) | +0.0 | 离线 |
| 20 | h-wall-straddle | 43.4 | 18.2 (f230) | 18.2 (f0) | +0.0 | 离线 |
| 21 | s-9090 | 43.1 | 19.1 (f120) | 19.1 (f110) | +0.0 | 离线 |
| 22 | h-quad-cars | 43.0 | 17.4 (f200) | 17.4 (f200) | +0.0 | 离线 |
| 23 | s-kneel-hipflex | 42.8 | 11.7 (f130) | 11.7 (f110) | +0.0 | 离线 |
| 24 | hamstrings-A | 41.6 | 10.9 (f190) | 10.9 (f60) | +0.0 | 离线 |
| 25 | w-bird-dog | 41.0 | 15.6 (f130) | 15.6 (f0) | +0.0 | 离线 |
| 26 | w-fire-hydrant | 41.0 | 15.7 (f220) | 15.7 (f90) | +0.0 | 离线 |
| 27 | n-half-split | 40.2 | 22.8 (f140) | 16.3 (f70) | -6.5 | 官方 |
| 28 | w-wall-sit | 39.9 | 16.9 (f190) | 16.9 (f60) | +0.0 | 离线 |
| 29 | h-chair-step-up | 39.5 | 15.3 (f210) | 15.3 (f210) | +0.0 | 离线 |
| 30 | h-mountain-climber | 38.5 | 11.8 (f180) | 11.8 (f170) | +0.0 | 离线 |
| 31 | s-frog | 38.5 | 18.3 (f170) | 18.0 (f110) | -0.3 | 离线 |
| 32 | w-dead-bug | 38.4 | 15.5 (f230) | 15.5 (f0) | +0.0 | 离线 |
| 33 | h-russian-twist | 37.9 | 17.3 (f220) | 17.3 (f90) | +0.0 | 离线 |
| 34 | t-seated-straddle-lifts | 37.9 | 19.7 (f230) | 18.1 (f30) | -1.6 | 离线 |
| 35 | h-sumo-pry | 37.8 | 17.3 (f210) | 17.3 (f60) | +0.0 | 离线 |
| 36 | n-straddle-fold | 37.8 | 20.6 (f150) | 19.2 (f80) | -1.4 | 离线 |
| 37 | h-reverse-lunge | 37.7 | 11.7 (f70) | 11.7 (f60) | +0.0 | 离线 |
| 38 | h-squat | 37.7 | 16.5 (f200) | 16.5 (f80) | +0.0 | 离线 |
| 39 | h-adductor-rock | 37.5 | 15.0 (f200) | 15.0 (f60) | +0.0 | 离线 |
| 40 | hip-flexors-B | 37.5 | 10.5 (f140) | 10.5 (f20) | +0.0 | 离线 |
| 41 | h-9090-liftoff | 37.2 | 17.2 (f210) | 17.2 (f50) | +0.0 | 离线 |
| 42 | t-straddle-hold | 36.8 | 21.3 (f230) | 18.0 (f50) | -3.3 | 官方 |
| 43 | h-goblet-squat | 36.7 | 16.6 (f190) | 16.6 (f60) | +0.0 | 离线 |
| 44 | h-donkey-kick | 36.6 | 14.0 (f230) | 14.0 (f0) | +0.0 | 离线 |
| 45 | n-chair-wiper | 36.6 | 15.6 (f210) | 15.6 (f210) | +0.0 | 离线 |
| 46 | h-band-leg-out | 36.3 | 11.3 (f210) | 9.9 (f30) | -1.4 | 离线 |
| 47 | hip-abductors-C | 36.3 | 15.4 (f230) | 15.4 (f0) | +0.0 | 离线 |
| 48 | h-db-row | 35.6 | 15.0 (f230) | 15.0 (f0) | +0.0 | 离线 |
| 49 | n-wide-fold | 33.9 | 18.2 (f140) | 15.8 (f80) | -2.4 | 离线 |
| 50 | n-squat-shift | 33.8 | 15.5 (f100) | 15.5 (f100) | +0.0 | 离线 |
| 51 | glute-max-B | 33.0 | 11.7 (f190) | 11.7 (f50) | +0.0 | 离线 |
| 52 | n-leg-circles | 32.3 | 14.1 (f190) | 14.1 (f180) | +0.0 | 离线 |

站立基线（裆部鼓包最坏帧 mm）：
| id | off | r1 | r2 | r2 来源 |
|---|---|---|---|---|
| h-calf-raise | 3.3 | 2.9 | 2.9 | 官方 |
| h-db-curl | 2.7 | 2.9 | 2.9 | 官方 |
| h-band-pallof | 5.0 | 3.3 | 3.3 | 官方 |
| h-db-lateral | 2.7 | 2.9 | 2.9 | 官方 |
| h-bilateral-farmer-hold-native | 3.1 | 2.9 | 2.9 | 官方 |

## 第 4 批（2026-11-21，Hark-QUA）· o-supported-march lfx1 抬膝加高

开哥看第 3 批样片后同意（hark-sk 20:18 派单）：抬膝太低（大腿离竖直约 49°、脚离地约 11 cm），改成抬膝侧大腿接近水平、膝约 90°、小腿自然下垂、脚尖略勾；
左右镜像，交替节奏、时长、缓动不变；支撑腿站直不动，左手扶椅、右手下垂不动，上身直立，重心不动。

### 改法
- 新 spec `drill-anim/specs/o-supported-march-lfx1.js`：导入并深拷贝 `o-supported-march-et1-kn1.js`（该文件及更早的 o-supported-march spec、原配方都**未改**），
  只重算两只脚的 14 条烘焙轨道（踝 xyz、脚俯仰、膝 pole xyz），同一时间网格逐行替换。用 hub 实测的 v3 腿（髋关节 (±0.0815, 0.9099, −0.0045)、
  大腿 0.4097 m、小腿 0.4168 m）做平面髋—膝链，原来的抬腿比例 f(t)（rightLift / leftLift 轨道，未改）驱动：
  大腿离竖直 2.3°→85°、屈膝 5.1°→90°（小腿在竖直后方约 5°，自然下垂）、脚世界俯仰 0→脚尖上翘 4°；pole = 膝点（同原 leg() 的做法）。
  f = 0 时踝目标与原站姿目标一致到 0.1 mm，所以支撑腿与两段站姿不变。骨盆、髋、胸、双手、椅子、镜头、高亮、keyFrames、qa pin 全部不变。
- 新配方 `catalog/production/legacy-fix-r1/recipes/o-supported-march.json`（复制 remaining219-r1 原配方，只把 spec 指向 lfx1 并更新 specSha256Lf，附 legacyFixR1 记录）。

### 验收（`audit-cf2.mjs --crotchfix r2`，stride 10；修前 = 第 3 批 `audit-cf1 --crotchfix on` 原配方；hub 关节）
| 项目（左右各一次，最高点 f50 右 / f170 左） | 修前 | lfx1 |
|---|---|---|
| 抬起侧大腿离竖直 | 49.3° | **85.0°** |
| 抬起侧膝角（180 = 伸直） | 107.9° | **90.0°** |
| 小腿离竖直（负 = 踝在膝后） | −22.8° | **−5.0°** |
| 抬起脚离地（鞋底最低点） | 113.9 mm | **372.3 mm** |
| 脚尖−脚跟高度差（正 = 脚尖上翘） | −51.7 mm（脚尖下垂） | **+13.0 mm（略勾）** |
| 支撑腿膝角 | 174.9° | 174.9°（不变） |
| 骨盆高度 / 躯干位置 | 0.9575 m / (0, −0.012) | 同（全程不动） |
| 重心到支撑脚中心水平距离（抬腿帧最大 / 最高点） | 11.3 / 10.3–10.8 cm | 11.6 / 9.4–10.0 cm |
| 重心出支撑脚范围（comOutsideMaxCm） | 4.2 cm | 4.3 cm |
| V5 posErr | 0 | 0 |
- 左右逐值镜像（两侧数值完全相同）。重心：原片骨盆就居中不往支撑脚移（扶椅分担），抬腿加高后重心向前多 1.4 cm（z −6.5→−5.1 cm，仍在脚中心之后）、
  到支撑脚中心距离基本不变；按「支撑腿/骨盆不动」没有另外移重心。
- analyze.py：S1/S2 只剩那条既定误报 text-no-switch（S1，见 `false-positive.md`），**无新增**。
- 看图（f60 右膝、f180 左膝；产品镜头 / 正 / 侧 / 背）：大腿抬到水平、小腿竖直下垂、脚尖略上翘；支撑腿伸直，上身直立不后仰，左手一直扶椅背、右手垂在体侧；
  左腿抬起时膝在椅座前方、高于椅座约 42 cm，横向离椅座内缘约 4 cm，不碰椅子。对比图（沙箱）：`/workspace/work/legacy-fix/b4/o-supported-march_cmp.jpg`。

### 第 4 批样片
- 脚本 `tools/legacy-fix-r1/produce-b4.mjs`（照 produce-b3.mjs）：计划 o-supported-march（lfx1）→ t-seated-straddle-ext → s-butterfly（后两个原配方），
  母帧 `render-masters-v5-cf2 --crotchfix r2`，RENDER = 6fd606e（第 4 批修复提交，含 r2 补丁 d2975b2），BASE = 6ac5b21，QA 孤立分支 `qa/legacy-fix-r1-b4`，
  默认输出 `F:/PoseHub-v3/runs/2026-11-21_legacy-fix-r1-b4_6fd606e`。任务卡草稿 `tools/legacy-fix-r1/SAMPLE-CARD-b4-draft.md`。

## 第 5 批（2026-11-21，Hark-QUA）· 蝴蝶坐平掌扶脚 + 耸肩两个（V5 肩胛平移）+ 膝对脚尖两个

分诊见 `TRIAGE-b5.md`（b5-1 耸肩、b5-2 膝对脚尖）；s-butterfly 来自开哥第 4 批样片意见（手压小腿、腕背伸过大）。
验收一律 `audit-cf2.mjs --crotchfix r2`（stride 10）+ `tools/legacy-audit-r1/analyze.py`；修前 = 同一工具跑原配方。修复提交 7c28fb7。

| id | 新 spec / 配方 | 关键数值 修前 → lfx1 | analyze S1/S2 |
|---|---|---|---|
| s-butterfly 蝴蝶坐 | `s-butterfly-lfx1.js`（基于 r2，未改原文件） | 腕背伸 82–113° → **11–20°**；尺桡偏 40–60° → **−10~+4°**；手离脚面 0.9–10.8 mm，掌心世界固定（前屈时手不滑） | 只有修前就有的 rom-thighFace −69/−70°（S1，盘坐外旋，既定误报），**无新增** |
| h-db-shrug 哑铃耸肩 | `h-db-shrug-lfx1.js`（基于 kn1，打开 `v5.scapulaShift`） | V5 肩上移 0 → **50 mm**（手/哑铃随动），头颈不动 | text-reps-static S2 消失，**无 S1/S2** |
| h-db-overhead-shrug 过头哑铃耸肩 | `h-db-overhead-shrug-lfx1.js`（同上） | V5 肩上移 0 → **40 mm** | text-reps-static S2 消失，**无 S1/S2** |
| h-sumo-pry 相扑深蹲肘推膝停留 | `h-sumo-pry-lfx1.js`（第 2 轮） | 膝在脚内侧 21 cm → **3.2 cm 内侧 ~ 0.8 cm 外侧**；膝 vs 脚尖 −20~−6°（内扣）→ **+15~+23°（略外）**；thighFace −43 → **−34°**；shinFace −48 → **−44°**；kneeAxisDev 47 → **38°** | 修前 S1 knee-inside-foot、S2 knee-valgus / shinFace / kneeAxisDev → **全无** |
| h-lateral-step-lunge 侧弓步 | `h-lateral-step-lunge-lfx1.js`（基于 sc1-et1-kn2） | 膝在脚内侧 7.0 cm → **3.9 cm（最外 +1.0 cm）**；膝 vs 脚尖 −12~+15° → **+7~+10°**；thighFace 14 → −11° | 修前 S2 knee-inside-foot → **全无** |

### h-sumo-pry 两轮
- 第 1 轮（上一个子代理的首版参数）：膝在脚内侧 21→11 cm、膝 vs 脚尖 −3~+4°，但膝盖朝向 thighFace −66°、kneeAxisDev 62°（新增 S1），弃用。
- 变体 v1（pole 沿脚尖 +26°、大腿/小腿滚转 30→45 / 15→20°）：膝在脚上方（−1.6~+3.0 cm），膝 vs 脚尖 +20~+28°，thighFace −56°（S2）、kneeAxisDev 53°（S1），弃用。
- 变体 v2（采用）：pole +22°（肘推再 +6°）、滚转 40→60 / 20→25°：analyze 零条；看图膝在脚尖方向上、肘推时略外展。

### 看图（沙箱对比图）
`/workspace/work/legacy-fix/b5/{s-butterfly_front_cmp,s-butterfly_top_cmp,h-db-shrug_cmp,h-db-overhead-shrug_cmp,h-sumo-pry_cmp,h-lateral-step-lunge_cmp}.jpg`。
- s-butterfly：两手平放在脚背上、手指朝脚尖，前臂沿小腿，肘在大腿内侧上方；修前是手掌竖压小腿、腕折起。
- 耸肩两个：f60 双肩连手明显上提；侧面肩颈处衣领有一道深色线（scapulaShift 时 V5 衣领边缘），样片里请留意。
- 相扑：正面看蹲底膝在脚尖方向上，不再内扣。侧弓步：负重腿小腿正面接近竖直。

### 腕背伸筛查
全库 254 个动作中背伸 >70° 的 82 个，结论见 `TRIAGE-b5.md`「腕背伸筛查」：真 4（o-seated-twist、o-stand-quad、deltoids-C、erectors-B，只列不修）、已修 1（s-butterfly）、其余误报/正常。

### 第 5 批样片
- 脚本 `tools/legacy-fix-r1/produce-b5.mjs`（照 produce-b4.mjs）：计划 s-butterfly → h-db-shrug → h-db-overhead-shrug → h-sumo-pry → h-lateral-step-lunge（全部 lfx1 配方），
  母帧 `render-masters-v5-cf2 --crotchfix r2`，RENDER = 7c28fb7（第 5 批修复提交），BASE = 6ac5b21，QA 孤立分支 `qa/legacy-fix-r1-b5`，
  默认输出 `F:/PoseHub-v3/runs/2026-11-21_legacy-fix-r1-b5_7c28fb7`。任务卡草稿 `tools/legacy-fix-r1/SAMPLE-CARD-b5-draft.md`。

## 第 5b 批（2026-11-22，Hark-QUA）· 肩胛平移手固定 + 支撑脚随髋 + 单腿站重心 + 腕中立

分诊见 `TRIAGE-b5.md`（b5-3、b5-4、腕背伸筛查）。验收 `audit-cf2` 同口径（沙箱网格审计，stride 10）+ `tools/legacy-audit-r1/analyze.py`。修复提交 026a351。

| id | 新 spec / 配方 | 关键数值 修前 → lfx1 | analyze S1/S2 |
|---|---|---|---|
| serratus-A 俯卧撑加强 | `serratus-A-lfx1.js`（基于 r2，打开 `v5.scapulaShift`） | 手随肩胛沉入垫子 22–28 mm / 抬离 18–31 mm → 手离垫最低 **1.2 / 2.1 mm**，全程贴垫 | **无** |
| obliques-A 野兽踢穿 | `obliques-A-lfx1.js`（基于 r2） | 支撑脚绕前脚掌随髋转；rom-footVsKnee −89° → **−35°** | 修前 S1 → **无** |
| h-side-leg-raise 站姿侧抬腿 | `h-side-leg-raise-lfx1.js`（基于 r5，第 2 轮） | 抬腿前重心移到左脚：骨盆横移 **9 cm**（x 4.0→13.0 cm），com 在站立脚外 4.5–5.6 cm → **脚内 2.9 cm** | 修前 com-outside-support → **无** |
| hamstrings-A 单腿 RDL | `hamstrings-A-lfx1.js`（基于 r3） | 骨盆移向站立脚：com 在站立脚外 3.3–4.5 cm → **脚内 1.5 cm** | 修前 com-outside-support → **无** |
| o-stand-quad 站姿拉股四头 | `o-stand-quad-lfx1.js`（基于 r1，第 2 轮） | 右手腕背伸 139–150°、偏 54–84° → **约 8°、不偏**（平掌扶在脚踝外侧，指朝下） | **无** |
| erectors-B 瑞士球背伸 | `erectors-B-lfx1.js`（基于 r3） | 双腕背伸 103–106°、偏 47–48° → **约 15°、不偏**（平掌贴头侧，指尖朝太阳穴） | **无** |

### h-side-leg-raise 骨盆横移 9 cm（hark-sk 2026-11-22 00:09 认可，条件已测）
- 条件 ① 躯干侧倾 ≤10°：全程 **0.0°**（骨盆→颈连线在正面内竖直），骨盆左右水平 0.0°。
- 条件 ② 支撑腿膝不内扣：左膝相对髋-踝连线 **±0.1 mm**（全程），支撑腿内收 7.4°（髋在脚外、脚在身体中线下，单腿站正常对线）。
- 正面特写（沙箱）：`/workspace/work/legacy-fix/b5b/h-side-leg-raise_front_cu.jpg`；对比图 `/workspace/work/legacy-fix/b5b/<id>_cmp.jpg`。

### 移出本批
- o-seated-twist（改按腕点定位）、deltoids-C（改握法几何 + hubGraspHands 拳握把）：hark-sk 00:09 定为下一张卡单独做，不挡本批。

### 第 5b 批样片
- 脚本 `tools/legacy-fix-r1/produce-b5b.mjs`（照 produce-b5.mjs）：计划 serratus-A → obliques-A → h-side-leg-raise → hamstrings-A → o-stand-quad → erectors-B（全部 lfx1），
  母帧 `render-masters-v5-cf2 --crotchfix r2`，RENDER = 026a351，BASE = 6ac5b21，QA 孤立分支 `qa/legacy-fix-r1-b5b`，
  默认输出 `F:/PoseHub-v3/runs/2026-11-22_legacy-fix-r1-b5b_026a351`。任务卡草稿 `tools/legacy-fix-r1/SAMPLE-CARD-b5b-draft.md`。

## 第 5r 批（2026-11-22，Hark-QUA）· 第 5 批样片返工（开哥 2026-11-21 23:42 三处）

修复提交 e12fb81。**本批取代第 5 批卡里的 h-db-shrug、h-db-overhead-shrug（lfx1 → lfx2）**：第 5 批卡 `produce-b5.mjs` 在 e12fb81 之后的分支头上预检会拒绝（配方变了），属预期；
第 5b 批卡固定在 `496ccf7` 上跑，不受影响。验收同口径（沙箱网格审计，stride 10）+ analyze。

### R2 耸肩握拳手（通过，进 b5r 卡）
| id | 新 spec | 修前 lfx1 → lfx2 | analyze S1/S2 |
|---|---|---|---|
| h-db-shrug 哑铃耸肩 | `h-db-shrug-lfx2.js`（基于 lfx1，加 `v5.hubGraspHands ['left','right']`） | 张开手、哑铃挂在手边 → **专用握拳手，把手在拳心**；肩上移 50 mm 不变；腕 20° / 20° 不变 | **无** |
| h-db-overhead-shrug 过头哑铃耸肩 | `h-db-overhead-shrug-lfx2.js`（同上） | 同上，过头握拳；肩上移 40 mm 不变；腕 4° / 10° 不变 | **无** |
- 原因：配方手型本来就是 dumbbell-grasp（hub 的固定拳 + 哑铃挂手骨），但 V5 只有 spec 打开 `v5.hubGraspHands` 才画拳；lfx1 只开了 scapulaShift。两者可同时用（双侧支持，t-hanging-leg-raise 已在用）。
- 看图（f0 / f60，手部正面/侧面特写）：四指包住把手、拇指扣在把手上，把手从拳中穿过、手指不穿把手；哑铃挂在手骨上，f0 与 f60 相对手的位置不变（不漂），f60 双肩连哑铃上提。
  对比图（沙箱）：`/workspace/work/legacy-fix/b5r/h-db-shrug_cmp.jpg`、`/workspace/work/legacy-fix/b5r/h-db-overhead-shrug_cmp.jpg`。

### R1 s-butterfly 手离脚 3–8 mm（未通过，不进 b5r 卡，配方仍为 lfx1）
目标：手与两只鞋/脚网格最小距离 3–8 mm、任何帧不相交，腕背伸 ≤25°、偏 ≤15°。各轮（基于 lfx1，只动掌心位置；静止段 = 坐直 f0–40 / f190–230，前屈段 f50–180）：
| 轮 | 静止段 掌心偏移 (x 外, y 上) | 前屈段 | 自侧脚 | 对侧脚（另一只脚的脚趾） | 腕 |
|---|---|---|---|---|---|
| lfx1 | — | — | −16 → −39 mm（相交） | −8 mm | 11–20° / −10~+4° |
| bf2a | +4, +12 mm | 同静止段 | 前屈 −32（无符号 1 mm，贴着） | +2 ~ +6 | 9–15° |
| bf2b | +6, +20 mm | 同静止段 | 静止 +2，前屈 +8.5 ~ +14 | 静止 −14（无符号 0.2，指尖贴对侧脚趾） | 7–13° |
| bf2c | +10, +26 | +25, +55 | 静止 +8，前屈 +38 ~ +47（离太远） | 静止 −9 | ≤10° |
| bf2d | +12, +31 | +30, +62 | 静止 +13，前屈 +44 ~ +54 | 静止 −5 | ≤9° |
| **bf2e（最后一轮）** | +24, +24 | +8, +15 | 静止 **7.8–8.6**，前屈 **4.7–6.1** ✓ | 前屈 **3.9–9.1** ✓；静止 **−12.5（无符号 0.2 mm）✗** | 背伸 9–15°、偏 −4~−11° ✓ |
- 卡点：坐直时（f0–40、f190–230）手指尖伸到两脚脚趾在中线相碰处，贴着对侧脚趾（接触点约 (±0.04, 0.11, 0.46)，无符号 0.2 mm）；掌心外移（x）对它无效（bf2c→bf2e 反而 −9 → −12.5）。
  前屈段已达标。下一步建议：只在静止段把掌心往后收约 15 mm（−z）或手指朝外转 10–15°，让指尖离开对侧脚趾；按「最多再调一轮」本次停在 bf2e。
- 另：f110–120 自侧脚带符号 −32 mm 但无符号 4.7–5.4 mm，是脚背薄壳处法线判反（同 bf2a），按无符号计不相交。
- 看图：`/workspace/work/legacy-fix/b5r/s-butterfly_bf2e_cmp.jpg`（lfx1 vs bf2e，f60 手部正面/俯视）。

### R3 h-sumo-pry（未做完，不进 b5r 卡，配方仍为 7c28fb7 的 lfx1）
hark-sk 00:09 选方案 c（合十放低到上腹/胸骨下缘，肘内侧贴两膝内侧外推），做不到退 a（胸前合十，肘朝膝推不贴）。几何核算（lfx1/lfx2 审计数据，蹲底 f60–90）：
- c 做不到：蹲底肩关节 (0.188, 0.831, 0.168)、膝关节 (0.457, 0.474, 0.11)，肩到膝 **0.45 m**；上臂只有 **0.257 m**，肘最低只能到 y≈0.64（外展到 x 0.36 时），离膝内侧还有约 **0.19 m**（中心距）。手放到上腹后前臂朝内上，更够不着。
- a 与腕角上限冲突：两掌在正中合十、指尖朝上时，前臂朝内的分量决定腕背伸。要背伸 ≤45°，肘必须在 x ≤ 0.20 m 以内（几乎贴肋、在肩正下方），肘离膝约 0.25–0.29 m，看不出「肘朝膝推」；
  而现有 lfx2（胸前合十、肘外展）腕背伸 **79–83°**、偏 17–28°，lfx1 91–92° / 31–40°。另外 lfx2 两掌掌心 >20 mm 没贴上（PX 0.0345 太宽）。
- 需要 hark-sk 再定其一：放宽合十腕背伸上限（解剖上合十本来 60–90°），或接受「肘夹在肋旁、不朝膝」的合十，或改文案（手不合十、肘推膝）。本次未改 h-sumo-pry。

### 第 5r 批样片
- 脚本 `tools/legacy-fix-r1/produce-b5r.mjs`（照 produce-b5b.mjs）：计划 h-db-shrug → h-db-overhead-shrug（lfx2），母帧 `render-masters-v5-cf2 --crotchfix r2`，
  RENDER = e12fb81，BASE = 6ac5b21，QA 孤立分支 `qa/legacy-fix-r1-b5r`，默认输出 `F:/PoseHub-v3/runs/2026-11-22_legacy-fix-r1-b5r_e12fb81`。任务卡草稿 `tools/legacy-fix-r1/SAMPLE-CARD-b5r-draft.md`。

## 第 5s 批（2026-11-22，Hark-QUA）· 第 5 批返工第二张：s-butterfly 手离脚 + h-sumo-pry 胸前合十
修复提交 d6bc7ba（s-butterfly lfx2）、9213177（h-sumo-pry lfx2，RENDER）。**本批取代第 5 批卡里的 s-butterfly、h-sumo-pry（lfx1 → lfx2）**：
第 5 批卡 `produce-b5.mjs`（RENDER 7c28fb7）在 9213177 之后的分支头上预检会拒绝（配方变了），属预期。
**改配方也会让第 5r 批卡 `produce-b5r.mjs`（RENDER e12fb81）在分支头上预检拒绝**（新 spec 不在它的排除列表里，已在沙箱 `--dry-run` 核实）：渲染机正在跑 b5b / b5r，两张卡文件不改；
b5r 卡要重跑时在 `ed30d67` 上跑（`git checkout --detach ed30d67` 后照 b5r 卡命令），b5b 卡本来就固定在 `496ccf7`，不受影响。写在 b5s 卡「与其他卡的关系」里。
验收同口径：沙箱网格审计 audit-cf2 r2 + 网格级最近距离（`_tmp-audit-pair.mjs`，带符号，负 = 相交；另记无符号）+ analyze + 腕角（b5 wrist.py）。

### R1 s-butterfly lfx2（通过，进 b5s 卡）
新 spec `drill-anim/specs/s-butterfly-lfx2.js`（基于 lfx1，lfx1 文件未改）：
- 掌心高度沿用 b5r 最后一轮 bf2e（坐直 +24 外 / +24 上 mm，前屈 +8 / +15 mm）。
- 新增 `tuck` 增量 + 轨道（坐直和前屈过渡段 = 1，深前屈 = 0）：掌心后移 15 mm、外移约 10 mm（右手低 0.7 mm 抵右鞋网格偏高），手指绕掌心法线外转 25°（离开两脚在中线相碰处），
  肘 pole 内收后移（让前臂跟手一起转，腕偏不超 15°；只转手指时腕偏 36–42°）。轨道 1 → 0 在 f57–78，0 → 1 在 f150–177。
- 卡点与取舍：只把掌心后移 15 mm（bf3a）对侧脚趾仍 0.2 mm 相交（指尖垂进中线，不是往前伸）；必须外转手指。另外前屈过渡段 open≈0.55–0.65（f43–47、f183–185）
  在 bf2e 本身就贴对侧脚趾（无符号 0.4–0.8 mm，b5r 按 stride 10 没采到），所以 tuck 要保持到 open≈0.85 才退，**f50–75 / f155–180 与 bf2e 不同**（仍在 3–8 mm）；f75–155 与 bf2e 逐帧一致。

| 指标（stride 2，120 帧） | lfx1（修前） | bf2e（b5r 最后一轮） | **lfx2（修后）** |
|---|---|---|---|
| 手–自侧脚 最近距离 | −16 ~ −39 mm（相交） | 坐直 7.8–8.6，前屈 4.7–6.1 | **4.3–7.9 mm** |
| 手–对侧脚 最近距离 | −8 mm（相交） | 坐直 −12.5（无符号 0.2，相交）；过渡 0.4–0.8 | **3.2–9.1 mm**（坐直 4.4–7.6；>8 只在 f75–155，即 bf2e 原样的前屈段 8.1 / 9.1） |
| 任一帧相交（无符号 <1 mm） | 是 | 是 | **否** |
| 腕背伸 / 偏 | 11–20° / −10 ~ +4° | 9–15° / −4 ~ −11° | **3–15° / −9 ~ +13°** |
| analyze | S1 rom-thighFace −69/−70°（原有） | 同左 | **同左，无新增 S1/S2** |
- f105–120 自侧脚带符号 −32 mm、无符号 4.7–5.4 mm：脚背薄壳处法线判反（同 b5r），按无符号计不相交。
- 看图：`/workspace/work/legacy-fix/b5s/s-butterfly_cmp.jpg`（沙箱；lfx1 vs lfx2，f0 / f60 / f114 俯视 + 手部正面特写，另 lfx2 过渡帧 f40 / f190）。

### R3 h-sumo-pry lfx2（通过，进 b5s 卡）
hark-sk 2026-11-22 定方案 ①+③：胸前合十、两掌真正贴合；腕背伸放宽到 ≤90°、偏 ≤20°；肘尽量外展朝膝；膝 v2 不动、不收站距；文案改口。
新 spec `drill-anim/specs/h-sumo-pry-lfx2.js`（lfx1 的拷贝，只改手；lfx1 文件未改）：PX 0.0345 → **0.005**（hub 掌心离中线距离，V5 手网格上两掌刚好贴住），
PY 1.22 → **1.30**、PZ 0.20 → **0.18**（胸骨前、不再在上腹），手指方向 FG [0, 0.94, 0.34] → **[0, 0.8, 0.6]**（并拢朝上、略前倾）；poleLow 不变。
| 指标（stride 10） | lfx1（修前） | b5r 草稿（PX 0.0345） | **lfx2（修后）** |
|---|---|---|---|
| 两掌网格最近距离 | >20 mm（手低在两膝间，指尖朝前） | >20 mm | **1.3 mm（每帧，不穿）** |
| 腕背伸 / 偏（绝对值） | 91–95° / 31–49° | 79–83° / 17–28° | **62–68° / 1–11°** |
| 肘离中线（x） | 0.21–0.26 m | 0.26–0.28 m | **0.23–0.24 m** |
| analyze | 无 | — | **无** |
- 试过的：PX 0.016 掌间 23 mm、0.004 相交 0.9 mm；FG [0, 1, 0] 腕偏 22–32°；poleLow 更外 / 更低，肘反而内收 1–2 cm。
- 肘：合十时手腕在中线 ±0.03 m、前臂 0.228 m，肘最多到离中线约 0.26 m（前臂已近乎水平朝内），够不到膝（蹲底膝在 0.46 m，见第 5r 批几何核算）；
  b5r 草稿两掌分开 7 cm 时肘更外（0.26–0.28 m），这是两掌贴合的代价。所以文案改成「膝盖主动往外撑」，不再写手肘推膝。
- 文字（未审，等开哥看）：新文件 `catalog/production/legacy-fix-r1/text/h-sumo-pry.json`（照 s-butterfly / s-9090 的做法：`reviewStatus: unreviewed-legacy-fix-r1`，`decision` 写明来由；
  原 `catalog/production/v3-text/h-sumo-pry.json` 未改）。cue1 zh「两手合十，用手肘把膝盖往外推」→「两手胸前合十，膝盖主动往外撑」；en 跟改草稿 "Palms together at your chest, actively press your knees out"。
  **没改、请一起看**：名称「相扑深蹲肘推膝停留」、phases.peak「手肘推膝」、cautions「手肘推轻点」仍提手肘推膝。
- 另：`catalog/production/legacy-fix-r1/text/s-butterfly.json` 的 `sources` 仍写 lfx1（只增新文件，未改；文字内容对 lfx2 同样适用）。
- 看图：`/workspace/work/legacy-fix/b5s/h-sumo-pry_cmp.jpg`（沙箱；lfx1 vs lfx2，f50 / f90 正面、侧面 + 双手特写）。

### 第 5s 批样片
- 脚本 `tools/legacy-fix-r1/produce-b5s.mjs`（照 produce-b5r.mjs）：计划 s-butterfly → h-sumo-pry（lfx2），母帧 `render-masters-v5-cf2 --crotchfix r2`，
  RENDER = 9213177，BASE = 6ac5b21，QA 孤立分支 `qa/legacy-fix-r1-b5s`，默认输出 `F:/PoseHub-v3/runs/2026-11-22_legacy-fix-r1-b5s_9213177`。任务卡草稿 `tools/legacy-fix-r1/SAMPLE-CARD-b5s-draft.md`。
- 自检：`node --check` 通过；沙箱分支头 `--dry-run` 返回 `"ok":true`。

## 第 5t 批（2026-11-22，Hark-QUA）· erectors-B 两肘向两侧 + o-seated-twist 按腕点扶椅背（deltoids-C 卡住）
修复提交 d2ece8f（erectors-B lfx2）、d91daad（o-seated-twist lfx1，RENDER）。**本批取代第 5b 批卡里的 erectors-B（lfx1 → lfx2）**：第 5b 批卡固定在 496ccf7，不改；
那张卡渲出的 erectors-B 是 lfx1，以本卡为准。
**改配方让第 5s 批卡 `produce-b5s.mjs`（RENDER 9213177）在分支头上预检拒绝**（沙箱 `--dry-run` 实测）：b5s 卡文件不改，要重跑时 `git checkout --detach 7d2c7ab`
（实测 `"ok":true`；9213177 里还没有 produce-b5s.mjs，不能用）。b5b 在 496ccf7、b5r 在 ed30d67 上实测仍 `"ok":true`。写在 b5t 卡「与其他卡的关系」里。
验收同口径：沙箱 audit-cf2 r2 + 网格级最近距离（`_tmp-audit-pair.mjs`，本批加了肘部伪区域 = 上臂/前臂距肘 7 cm 内的顶点、瑞士球球面距离、背部平面高度、
椅背长方体带符号距离）+ analyze + 腕角（b5 wrist.py，背伸 +、屈 −）。

### erectors-B lfx2（通过，进 b5t 卡）
开哥看 b5b 样片：人面朝下，肘却翘到背后朝天花板。原因：lfx1 沿用的肘 pole `poleUp [±0.8, 1.35, −1.6]` 在胸廓坐标的背后。
新 spec `drill-anim/specs/erectors-B-lfx2.js`（基于 lfx1，lfx1 文件未改；胸廓坐标、左右镜像、全程不随时间变）：
- 肘 pole → `[±1.0, 1.5, 0.25]`（体侧、耳高、略朝前 = 俯身时朝地面）；腕点 `[±0.14, 1.56, −0.05]` → `[±0.1721, 1.5491, −0.0688]`（耳后）。
- 手顺前臂的自然旋转（掌心朝后脑、手指朝中线），屈 18°，指尖落在后脑；touch 保持 clear 2 mm、pull 改 0。
- 两轮：a 屈 28° + hub 手 pull-in → V5 手指陷进头 29 mm；b 屈 18°、pull 0、腕点按网格量值回拉 → 4.7 / 6.0 mm；定稿再贴近 2 mm。

| 指标（stride 5–10，全程） | lfx1（修前） | **lfx2（修后）** |
|---|---|---|
| 上臂与肩线夹角 | 77° | **40°** |
| 其中：朝头 / 朝背（+）或朝地（−） | 19° / +66°（朝天花板） | **40° / −4°（略朝地）** |
| 肘关节相对背部平面 | **高出 +137 ~ +138 mm** | **低 116 mm**（肘部皮肤最高点低 53 mm） |
| 肘相对头骨（沿背法线 / 沿头向） | 背侧 250 mm | 与头骨齐平（−3 mm）/ 比头骨低 7 mm，不绕到头后上方 |
| 手到头 网格最近距离 | 7.5–11.6 mm | **2.8 / 4.1 mm（左 / 右，不穿）** |
| 腕背伸 / 偏 | 16° / 0° | **−18°（屈 18°）/ 9°** |
| 肘到头 / 肘到球 / 手臂到球 | >20 / ≥475 / ≥250 mm | **>20 / ≥352 / ≥242 mm** |
| 两手之间 | — | >20 mm |
| analyze | 无 | **无** |
- 背伸幅度、骨盆、腿、球、墙、时间轴、相机未动（只改双手目标）。
- 取舍：上臂与肩线仍有 40°（朝头）。这个身体肩关节到耳后约 0.21 m、前臂 0.228 m，肘要在体侧又要手到耳后，上臂再放平前臂就够不到头；
  要更平只能把手放到颈后更低处。现在指尖在后脑下部（枕部），特写里手看起来偏低、靠近颈后——请开哥看样片定是否可以。
- 看图：`/workspace/work/legacy-fix/b5t/erectors-B_cmp.jpg`（沙箱；lfx1 vs lfx2，侧视 / 俯视特写 f0、f60 = 顶点，另全身侧视 f0、俯视 f60）。

### o-seated-twist lfx1（通过，进 b5t 卡）
TRIAGE-b5 真问题：转体时右手按 palmAt 扶椅背右上角、手指朝后、肘 pole 在上后方 `[−0.7, 1.0, −0.5]`：肘抬到肩上方 137 mm，手向手背折 172–176°（f100–114）。
hark-sk：改按腕点定位，不行再重设扶椅背位置。新 spec `drill-anim/specs/o-seated-twist-lfx1.js`（基于 sc1，sc1 文件未改），新配方 `catalog/production/legacy-fix-r1/recipes/o-seated-twist.json`：
- 右手全程按腕点定位（删掉 palmAt）。起始腕点 = sc1 起始掌点解出的腕位置（大腿上的起始姿势不变）；sc1 的 scR0..2 偏移改加在腕点上。
- 只按腕点、原扶点（椅背右上角、肩后方）做不成（a 轮：腕 19–38°、手进椅背 12–20 mm、肘在肩前方），所以重设扶点：**右手掌平贴椅背右侧边外侧、手指朝下**，
  手臂向后垂、肘向外后屈（pole `[−0.7, 0.3, −0.5]`），掌心微屈 6.5°。扶点由沙箱扫描腕点 × 肘 pole（含椅背长方体避让）选出。
- 新轨道 `reachR`（0.6→2.2 s 到位，保持到 5.6 s，7.0 s 回位）代替 `open` 驱动右手：转体从 0.85 继续到 1 时手固定在椅背上不滑。
- `clearance` 绕行加抬腕 6 cm：按腕点定位后，转动的手在 f30 会把手指扫进右大腿 12 mm。
- 左手、腿、转体幅度、时间轴、相机、椅子不变。

| 指标（stride 6，全程） | sc1（修前） | **lfx1（修后）** |
|---|---|---|
| 右腕背伸 / 偏 | −179 ~ 177°（f100–114：172–176° / −51 ~ −54°） | **4–22° / −37 ~ 6°**（−37 是大腿上的起始姿势，与 sc1 相同） |
| 手到椅背（保持段 f66–168） | −2.6 ~ 16 mm（贴进 / 离开） | **4.3 mm 每帧，不穿** |
| 前臂 / 上臂到椅背 | 0.7 / −16.8 mm（上臂穿椅背） | **≥21 / ≥8 mm** |
| 肘相对肩 | 最高高出 137 mm | **全程低 64–252 mm** |
| 肘弯方向 | — | 全程在肩–腕连线后方（z 分量 −0.85 ~ −0.24），不前后翻 |
| 手到右大腿 | ≥9.3 mm | ≥7.8 mm（不穿） |
| analyze | 无 | **无** |
- 上臂–躯干（腋下）−57 mm 与 sc1 −56 mm 同类，是腋下皮肤重叠的老读数，不是新穿模。
- 看图：`/workspace/work/legacy-fix/b5t/o-seated-twist_cmp.jpg`（沙箱；sc1 vs lfx1，f114 全身、f66 / f114 / f30 右侧特写、f114 后方与俯视特写）。

### deltoids-C（卡住，不进卡，未建 lfx1）
要求：按 R2 抓握标准换 `v5.hubGraspHands` 拳握地雷杆把手。卡点：`v5.hubGraspHands` 只显示配方手型 `bar-grasp` / `dumbbell-grasp` / `fixed-grasp` 装上的 hub 握拳手
（`tools/v5/runtime/v5-hub.js` 第 336 行），而配方校验（`tools/action-completion-v3-r2/recipe.mjs`）对这个动作全部拒绝（沙箱 loadRecipe 实测）：
- 右手 `fixed-grasp`、左手 native：`Accepted wrist installer requires both hands; one-hand grasp needs a separate adapter`
- 两手 `fixed-grasp`：`Fixed grip without dumbbells currently supports explicit band actions only`
- 两手 `bar-grasp`：`bar-grasp needs a fixed bar prop: parallettes/dipBars/pullupBar/rings`（且 `bar-grasp cannot hold another implement` 明确排除 landmine）
- 两手 `dumbbell-grasp`：`Both hands must each have exactly one source dumbbell`
所以只改 spec 做不到；要做需新增「单手地雷杆握拳」适配（配方校验 + 握拳安装 + 杆跟拳），属于管线改动，等 hark-sk 定。
修前数值（sc1→r1 现状，沙箱 stride 10）：右腕背伸 114° / 偏 29°（f0），推起过程 61–114°；起止帧肘低于肩 196 mm（不过肩），推到顶肘高出肩 153 mm（手臂伸直上推，正常）；
analyze 只有原有 S2 knee-inside-foot（TRIAGE 已判误报）。手部特写：`/workspace/work/legacy-fix/b5t/deltoids-C_before.jpg`（f0 全身、f0 右手侧 / 正面、f48 顶点右手）。
可选的不改管线做法（未做，供定夺）：沿用 native 手，把 spec 的握把几何改用 `v2plus.handPose` 的 native `grasp-32mm` 握拳（recipe-scene 已支持），腕角重新对杆；但这不是 R2 的 hub 握拳手。

### 第 5t 批样片
- 脚本 `tools/legacy-fix-r1/produce-b5t.mjs`（照 produce-b5s.mjs）：计划 erectors-B（lfx2）→ o-seated-twist（lfx1），母帧 `render-masters-v5-cf2 --crotchfix r2`，
  RENDER = d91daad，BASE = 6ac5b21，QA 孤立分支 `qa/legacy-fix-r1-b5t`，默认输出 `F:/PoseHub-v3/runs/2026-11-22_legacy-fix-r1-b5t_d91daad`。任务卡草稿 `tools/legacy-fix-r1/SAMPLE-CARD-b5t-draft.md`。
- 自检：`node --check` 通过；沙箱分支头 `--dry-run` 返回 `"ok":true`。

## 第 5u 批（2026-11-22，Hark-QUA）· deltoids-C 地雷杆单臂推举右手握拳（V5 原生 32 mm 握拳）
修复提交 b880941（deltoids-C lfx1，RENDER）。hark-sk 02:01 定：不走 hub 握拳（第 5t 批卡点：配方手型校验拒绝单手握地雷杆），改用 native grasp-32mm 握拳，不动管线。
V5 渲染时 hub 身体和 hub 手都隐藏，画面上的手是 V5 手；V5 手唯一不改管线的握拳是 spec `v5.grip`（`tools/v5/runtime/v5-hub.js` 已有、按动作开启：把 V5 手的手指和拇指
在安装时绕一根圆柱弯好，不加骨骼）。本批用它绕 32 mm 圆柱（r 0.016 = hub 握把 `assets/grip-right.json` 的半径），不带哑铃。
**新增配方 `catalog/production/legacy-fix-r1/recipes/deltoids-C.json`（底本 remaining219-r1 同名配方，只改 spec/specSha256Lf + legacyFixR1 一条 history）让第 5t 批卡
`produce-b5t.mjs`（RENDER d91daad）在分支头上预检拒绝**（沙箱 `--dry-run` 实测）：b5t 卡文件不改，渲染机正在 detach `60e6a57` 上跑，不受影响；要重跑也用 `60e6a57`。写在 b5u 卡「与其他卡的关系」里。
b5s 在 7d2c7ab、b5r 在 ed30d67、b5b 在 496ccf7 照旧。

### deltoids-C lfx1（通过，进 b5u 卡）
新 spec `drill-anim/specs/deltoids-C-lfx1.js`（基于 deltoids-C-r1，r1 及其底本未改；腿、躯干、左手扶腿、节奏、相机不变）：
- 拳：`v5.grip = { side: 'right', dumbbell: false, cx: -0.09564, cy: -0.02992, r: 0.016, thumbXs: -0.06, thumbLift: 0.006 }`。圆柱轴 = 手骨 +Z（横过掌心），
  过 hub 烘焙握把中心（沙箱实测手骨坐标 (-0.09564, -0.02992, -0.00102)），地雷杆 prop 本来就过这个中心画杆，所以杆线就在拳轴上。
  默认拇指参数下拇指 0 个顶点碰杆，拇指包绕起点提前 15 mm、抬 6 mm 后 123 个顶点贴杆（沙箱 gripsim.py 离线复现 installGrip，与页面 info 逐项一致）。
- 杆：改沿手骨 +Z（拇指/食指侧朝人、小指侧朝枢轴），prop shift −0.03 → 0；套筒端出手 18–19 mm，杆帽再 25 mm。
- 手臂：起始腕点 (-0.16, 0.76, 0.23) → (-0.1486, 0.9066, 0.2324)（右肩前同高，原来在胸前 14 cm 低处只能肘外展、前臂横着）；
  起始肘 pole 低、外 (-0.428, 0.453, 0.207) → 前臂在杆下竖起；推顶方向 (0.0919, 0.7054, 0.8271)（更陡）；掌心提示从 N0 线性过渡到 N1（掌心朝内）；
  枢轴按起止握点等距重解 z 2.1451 → 1.9477（杆 2.03 → 1.91 m）。

| 项（沙箱 audit-cf2 r2，stride 10，25 帧） | r1（修前） | lfx1 |
|---|---|---|
| 右腕背伸 | 61–114°（f0 114°） | **−15~11°**（上限 40） |
| 右腕偏 | 5–33°（f0 29°，推顶 33°） | **−14~21°**（上限 30） |
| 起止帧肘相对肩 | −196 mm | **−193 mm**（不过肩） |
| 推顶肘相对肩 | +153 mm（手臂伸直） | +166 mm（手臂伸直，同前） |
| 手到杆面最近 | 3.6–4.2 mm，3 mm 内 0 个顶点（张手不握） | **−0.5~−0.2 mm**（落在杆面），3 mm 内 649–669 个顶点 |
| V5 握拳贴杆顶点（食/中/无名/小/拇） | — | 50 / 82 / 87 / 59 / **123**，最深 0.17 mm |
| 杆轴 vs 拳轴 | 夹角 12.3° | 偏 ≤0.01 mm、夹角 ≤0.65°；握点在手骨坐标恒定（杆随拳刚性，不漂） |
| 杆到前臂 / 躯干 / 头 | 67 / 68 / — mm | ≥87 / ≥71 / ≥39.7 mm（f0 杆帽在下巴前） |
| 左手到左大腿 | 19.9 mm | 19.9 mm |
| analyze | S2 knee-inside-foot（TRIAGE 误报） | 同一条，无新增 |
- 看图：`/workspace/work/legacy-fix/b5u/deltoids-C_cmp.jpg`（沙箱；r1 vs lfx1，f0 / f48 全身、右手侧面、右手俯视）。
- 注意：这是 V5 手的弯指握拳，不是 R2 认可的 hub 冻结握拳（webxr-dumbbell-wrist-r1 / hubGraspHands）；开哥以前说过握杆要用专门的抓握手模，样片请他确认这只拳能否接受。

### 第 5u 批样片
- 脚本 `tools/legacy-fix-r1/produce-b5u.mjs`（照 produce-b5t.mjs）：计划 deltoids-C（lfx1），母帧 `render-masters-v5-cf2 --crotchfix r2`，
  RENDER = b880941，BASE = 6ac5b21，QA 孤立分支 `qa/legacy-fix-r1-b5u`，默认输出 `F:/PoseHub-v3/runs/2026-11-22_legacy-fix-r1-b5u_b880941`。任务卡草稿 `tools/legacy-fix-r1/SAMPLE-CARD-b5u-draft.md`。
- 自检：`node --check` 通过；沙箱分支头 `--dry-run` 返回 `"ok":true`；`produce-b5t.mjs --dry-run` 在分支头拒绝（预期，见上）。

## 第 5v 批（2026-11-22，Hark-QUA）· deltoids-C 起止帧握点降到右肩前锁骨高（取代第 5u 批）
修复提交 81e8ce3（deltoids-C lfx2，RENDER）。开哥看 b5u 样片：握杆和腕角 OK，但起止帧杆头贴在嘴和下巴前，像在咬杆。
**b5v 取代 b5u**：deltoids-C 配方改指向 lfx2，第 5u 批卡 `produce-b5u.mjs`（RENDER b880941）在分支头上预检拒绝（沙箱 `--dry-run` 实测）；b5u 卡文件不改，
要跑 5u 用 detach `71d7b53`。b5t 在 60e6a57、b5s 在 7d2c7ab、b5r 在 ed30d67、b5b 在 496ccf7 照旧。

### deltoids-C lfx2（通过，进 b5v 卡）
新 spec `drill-anim/specs/deltoids-C-lfx2.js`（import deltoids-C-lfx1，lfx1 及其底本未改；只换起止帧右臂架杆位置，腿、躯干、左手扶腿、节奏、相机、v5.grip 拳、prop 不变）：
- 起止握点中心 (-0.068, 0.959, 0.260) → **(-0.188, 0.9255, 0.249)**：x = 右肩关节 x（右肩正前），y = 前侧锁骨线高度（胸骨上窝顶 0.962），比 lfx1 低 34 mm、向右肩移 120 mm。
- 枢轴 [-0.04, 0, 1.9477] 和握点到枢轴顶长度 1.9145 m **沿用 lfx1**（spec 直接读 lfx1 `_debug`，不重求），新握点放在同一球面上，
  所以推顶段（q = 1：腕点、手朝向、pole、杆）与 lfx1 完全相同（press delta 逐字节相同，f50–70 实测数值一致）。
- 起始掌向提示 N0 (0.9755, -0.2201, -0.9283) → (0.9786, -0.1733, -0.9338)，起始肘 pole (-0.4284, 0.388, 0.0827) → (-0.4962, 0.349, 0.1129)（沙箱 opt5v.py 拟合）。

| 项（沙箱 audit-cf2 r2，stride 10，24 帧） | lfx1（修前） | lfx2 |
|---|---|---|
| 起止帧杆帽到头部网格（含下巴、脸、颈）最近 | **26.4 mm**（最近点在下巴） | **114.6 mm**（要求 ≥100） |
| 全程杆到头最近 | 26.4 mm（杆帽）/ 39.7 mm（杆身径向） | **≥114.6 mm**（离线密采 41 点 ≥106.8；要求 ≥60） |
| 右腕背伸 | −15~11°（f0 −4.4°） | **−16.6~7.6°**（f0 −16.6°；上限 40） |
| 右腕偏 | −14~21°（f0 −8.8°） | **−5.6~20.5°**（f0 17.4°；上限 30） |
| 起止帧肘相对肩 | −193 mm | **−216 mm**（不过肩） |
| 推顶肘相对肩 | +166 mm | +166 mm（推顶姿势不变） |
| 手到杆面 / 3 mm 内顶点 | −0.5~−0.2 mm / 649–669 | −0.5~−0.2 mm / 649–669 |
| V5 握拳贴杆顶点（食/中/无名/小/拇） | 50 / 82 / 87 / 59 / 123 | 同（拳参数未改） |
| 杆轴 vs 拳轴 | 偏 ≤0.01 mm、夹角 ≤0.65° | 偏 ≤0.01 mm、夹角 ≤0.55°；握点在手骨坐标恒定（不漂） |
| 套筒端出手 | 18–19 mm | 18–19 mm |
| 杆到前臂 / 躯干 / 上臂 | ≥86.9 / ≥71.4 / ≥147.5 mm | ≥88.2 / ≥61.6 / ≥76.3 mm |
| 左手到左大腿 | 19.9 mm | 19.9 mm |
| analyze | S2 knee-inside-foot（TRIAGE 误报） | 同一条，无新增 S1/S2 |
- 杆帽距离 = 杆帽圆柱（k L+0.085~L+0.11，半径 1.15 r）到 head 区（head/neck 骨主导顶点）网格最近距离；lfx1 卡里「杆离头 ≥39.7 mm」只量杆身径向，没算杆帽端面，实际杆帽离下巴 26.4 mm。
- 看图：`/workspace/work/legacy-fix/b5v/deltoids-C_cmp.jpg`（沙箱；lfx1 vs lfx2，f0 / f60 右侧全身、f0 脸与杆帽特写、f0 / f60 右手特写）。
- 注意：11.5 cm 主要是横向（拳移到右肩前），杆帽高度比下巴低约 4 cm；纯侧视时拳和下颌线仍有投影重叠，产品相机（右前方）看是拳在右肩前、杆帽在下颌下方。

### 第 5v 批样片
- 脚本 `tools/legacy-fix-r1/produce-b5v.mjs`（照 produce-b5u.mjs）：计划 deltoids-C（lfx2），母帧 `render-masters-v5-cf2 --crotchfix r2`，
  RENDER = 81e8ce3，BASE = 6ac5b21，QA 孤立分支 `qa/legacy-fix-r1-b5v`，默认输出 `F:/PoseHub-v3/runs/2026-11-22_legacy-fix-r1-b5v_81e8ce3`。任务卡草稿 `tools/legacy-fix-r1/SAMPLE-CARD-b5v-draft.md`。
- 自检：`node --check` 通过；沙箱分支头 `--dry-run` 返回 `"ok":true`；`produce-b5u.mjs --dry-run` 在分支头拒绝（预期，见上）。

## 正式发布准备（2026-11-22，Hark-QUA 子任务 lfx-publish）· 分支 codex/legacy-fix-publish
- 开哥 2026-11-22 11:34 同意正式出片、上传、发新 pack，只切 dev。发布工具与任务卡在 `tools/legacy-fix-publish/`（卡 `PUBLISH-LFX-R1.md`），本分支不改任何渲染内容（RENDER 仍 81e8ce3）。
- 新 pack 号 r2-v23（线上最新 r2-v22 = dev；r2-v23…r2-v26 目录与 `media/*/r2-v23/` 键均 404；仓库无 r2-v23 准备）。
- 名单 64 个 = 修复 20（各配方/spec 与其样片卡 RENDER 提交逐字节相同）+ 裆部严重级 52 中其余 44（线上同一配方，只开 crotchfix-v5-r2），全部 `render-masters-v5-cf2 --crotchfix r2`；其余 221 个不渲染、目录逐字节沿用 r2-v22。
- 待定（见卡末）：s-9090 文字稿不过 text.py 规则（修改稿 `proposals/s-9090.text-fix-draft.json` 未应用）、s-9090 doseRange/category、6 个动作样片裆部补丁版本与正式不同。
