# 旧动作修复 r2 第 4 批结果（b4，2026-11-23，分支 codex/legacy-fix-r2-b4）

量法同 b2/b3：`tools/legacy-fix-r2/b2/probe2.mjs`（V5 + crotchfix r2；t- 开头两个走 V5r2 扩展）导出网格，`tools/legacy-fix-r2/b2/measure.py` 逐帧量接触、穿入、|腕偏|、腕背伸、手入身体、自穿模、入地。
带子 / 毛巾另用 **`tools/legacy-fix-r2/b4/bandpen.py`**（胶囊几何）：measure.py 用最近三角形的伪法向判内外，带子末端在拳里是开口管，拳内顶点会被判成“在带子里”并读出 21–25 mm 的虚高（见下表 measure 列），所以带子 / 毛巾的穿入与离手一律以 bandpen 为准：penMm = 第 8 深的入带顶点深度（与 measure.py 同为第 8 顶点规则），max = 最深，gap = 手表面到带子最近距离（入带时为 0）。
握带改法：`tools/legacy-fix-r2/b4/bandgrip.mjs` 写薄 lfx spec（导入现行 spec，不改原文件）：握带手换 V5 原生 grip（v5.grip / v5.grip2，32 或 36 mm 通道，不显示哑铃），带子在该手上的端点整体平移进通道；`--exit z` 把单端带子拆成“通道内一小段 + 从拳端出去的一段”，带子从小指端（z<0）或拇指端（z>0）出拳，不再从手指里穿出。
特写：`tools/legacy-fix-r2/b4/closeup.py`（离线 PIL 网格特写）。

沙箱：`/workspace/work/lfx-b4/`（m/ 量测，rc/ 沙箱配方）。帧：一般 f0/40/80/120/160/200；clasp lfx1–5 为 f0/40/120/200；side-plank-switch 为 33 个过渡密帧。本批没有上传、发包、切指针、合并、打 tag、派渲染机。

## 1. 定稿与数值（前 = 现行 spec，lfx0）

### ① lats-B（D 把手，抓握手模）— lfx1 定稿
| 量 | 前（lats-B-r5） | 后 lfx1 |
|---|---|---|
| 手离把手 L/R | 0.8 / 1.4 mm | 0.0 / 0.0 mm |
| 把手穿入 | 0 | 0（最深 0.1） |
| 带子穿入（measure.py 第 8 顶点） | 2.1–2.5 / 2.4–3.5 mm | 3.5–3.8 / 3.7–3.9 mm |
| 带子穿入（bandpen 第 8 顶点 / 最深） | ≤3.3 / 4.3，最深 6.8 / 6.5 | ≤4.5 / 4.8，最深 6.8 / 5.9 |
| 腕偏 max | 10.1° | 10.1° |
| 显示 | V5 开掌压在把手上 | hub 固定拳（v5.hubGraspHands 左右） |

**审计疑点**：审计写“插入 20 mm”，用 r2 量法复现不出来——修前 V5 手离把手 0.8 / 1.4 mm、把手穿入 0，带子穿入也只有 ≤4.3 mm（6 帧都是）。20 mm 很可能是旧量法把带子开口管读成虚高（同上 21–25 mm 现象）。lfx1 修的是“开掌压把手 → 抓握手模握把手”。

### ② 弹力带 / 毛巾（标准：grip 手模握住，带子穿进拳 ≤10 mm，且不从手指里穿过）
| 动作 | 手 | 定稿 | 带子离手 mm 前→后（bandpen gap） | 穿入 mm 前→后（bandpen 第 8 / 最深） | measure.py 读数（参考，虚高） | 腕偏 | 结论 |
|---|---|---|---|---|---|---|---|
| h-band-face-pull | L/R | lfx1（32 mm 通道） | 20.9 / 22.0–23.1 → 0 | 0 → 3.6 / 3.5（最深 4.6） | — | 26.1° 不变 | 过 |
| h-band-pull-apart | L/R | lfx1（32 mm 通道） | 8.2–14.8 / 8.2–14.9 → 5.6–5.9（带在拳内通道中） | 0 → 0 | — | 69.6° 不变（疑点见 §3） | 过 |
| h-towel-behind | L/R | lfx1（36 mm 通道） | 12.7–13.4 → 0.6–2.7 / 0.4–2.6 | 0 → 0 | 后 penMax 24.9（开口管虚高） | 16.4° 不变 | 过 |
| h-band-row | L/R | **lfx2**（32 mm，`--exit -0.058` 小指端出拳） | 4.0–10.9 / 4.0–12.1 → 6.0（拳内通道） | 0 → 0（lfx1 无 exit：8.0 / 8.0，最深 8.8，带子从手指侧穿出） | 前 21.1/21.2、lfx1 21.7 | 26.9° 不变 | 过 |
| h-band-leg-out | R | **lfx2**（右手 32 mm，`--exit -0.058`） | 11.9–12.3 → 7.0–7.5（拳内通道） | 0 → 0 | 前 21.2、lfx1 21.9 | R 0.0°、L 15.9° 不变 | 过；左手不握拳，保持 V5 开掌（离带 >800 mm） |
| h-towel-pass | L/R | **lfx2**（36 mm，`--exit 0.055` 拇指端出拳） | 0–1.9 / 0–2.7（开掌贴毛巾）→ 0–1.7 | ≤0.3 → ≤1.7 / 1.7（最深 1.9）；lfx1 无 exit：10.4 / 10.5（最深 11.2，超线） | — | 42.3° 不变 | 过 |
| h-towel-pulldown | L/R | **lfx2**（36 mm，`--exit 0.055`） | 0.6–2.8 / 1.3–3.6（开掌贴毛巾）→ 0–0.9 | 0 → ≤0.4 / 0.5（最深 0.7）；lfx1 无 exit：9.2 / 9.1（最深 9.8，毛巾从手指侧穿出） | — | 34.3° 不变 | 过 |
| h-band-biceps-curl | L/R | **不收，配方不变（r6）** | 33.6–34.5（r6 开掌）→ lfx1 38.5–39.4（hub 拳，带子停在 U 形架接点） | 0 → 0（带子根本没进拳） | 前 39.2、lfx1 44.8 | 10.2° 不变 | **做不到**（§3） |

- 不从手指里穿过：bandpen 的入带顶点数 n 在 lfx2 各帧为 0（row / leg-out）或 ≤89 个浅层顶点（towel-pass，≤1.9 mm 的皮肤接触），没有手指顶点深入带子；row lfx2 f80 右手、towel-pass lfx2 f0 左手网格特写目视确认带子 / 毛巾在拳内通道里、从拳端出（沙箱 `/workspace/work/lfx-b4/cu/`，未提交）。
- h-band-leg-out 不只是标签问题：配方 hands 两侧都标 fixed-grasp，但动作里只有右手握带。lfx2 只给右手上 grip，左手保持 V5 开掌（不开拳）；配方 hands.left 的 fixed-grasp 标签保留原样（改它会改 hub 路径，V5 下左手本来就画开掌）。
- h-band-biceps-curl：spec id 保持 h-band-biceps-curl-r6（动作 corrective fixed-band-handles-r1 绑在这个 id 上），lfxId 记新文件名。lfx1（v5.hubGraspHands）显示 hub 固定拳，但带子仍停在 r6 的 U 形架接点上、离拳 38.5–39.4 mm，且 U 形架 / 握柄是 hub 手骨上的网格，V5 下不显示（导出网格里没有握柄）；lfx2（bandgrip 把带子端点移进 V5 grip 通道，`--exit -0.058`）在页面里被 fixed-band-handles-r1 的渲染闸门拒绝（"Expected exactly one handled band per hand"；闸门还要求带子起点与 U 形架接点重合 ≤1e-8 m），没出量测。

### ③ t-standing-clasp-chest-opener（背后十指交扣）— lfx4 定稿
| 版本 | 改法 | 两手互插（handL\|handR 最深） |
|---|---|---|
| 前（原 spec） | — | 18.6–19.2 mm |
| lfx1 | 半掌距 G 23.5 → 28.5 mm | 17.4 mm |
| lfx2 | 中、末指节加弯 +38/+22 → +20/+12° | 14.6 mm |
| lfx3 | G 23.5 → 26.5 mm + 指节加弯 +28/+16° | 16.1–16.5 mm |
| **lfx4** | lfx2 + 左拇指外展离开右手（tF -9 → -30，tI 19 → 10°） | **9.3–9.4 mm（过）** |
| lfx5 | lfx4 + 半掌距 G 23.5 → 25.5 mm | 11.0 mm（超线，不收） |

lfx4 其余读数与原 spec 相同：腕偏 L ≤6.5° / R ≤21.6°，腕背伸 20–36°，入地 0。measure.py 另报 handL|forearmR、handR|forearmL、handR|thighR 约 −29 mm（接近 30 mm 上限），原 spec 起就一样、各版不变，属于交扣手指搭到对侧腕部 / 臀侧的读数，不在本项目标内，单列待目视。

### ④ t-straight-arm-side-plank-switch（撑地手过渡帧）
**做不到，配方不变（保留原 spec）。** 读数为右手（上方换手的手）最低点离地 mm / 腕背伸°（≈90° = 撑地手型），左手 f180 起对称（+180 帧）：

| 版本 | 改法 | 抬手段 | 落手段 | 贴地 / 入地 |
|---|---|---|---|---|
| 前（原 spec） | 抬手 0.5 s、落手 5.0 s | f25 20.4 / 94；**f30 100 / 87–90（审计）**；f35 390 / 57 | **f135 137 / 87–90（审计）**；f140 23.4 / 94 | 撑地 1.9–2.7 mm，入地 ≤0.3 |
| lfx1 | 抬手推迟到 0.9 s、落手提前到 4.6 s | f30 2.7 / 92；**f35 129 / 91**；f40 323 / 81 | **f130 146 / 90；f135 70 / 93** | 同上 |
| lfx2 | 落手再提前到 4.45 s | **f35 129 / 91** | **f125 252 / 87；f130 140 / 90** | 同上 |
| lfx3 | lfx2 + v5r2 手指形状改按“手真正离地”切换（缓动后 w / 侧滚角 11→15°） | **f32–38 84–204 / 88–92** | **f125–130 138–252 / 87–90** | 撑地 ≤2.7；f312 左手入地 0.7 mm |

原因：撑地手型主要是腕背伸 ~90°，它来自引擎 `limbs()` 里手的朝向 `slerp(撑地 q, 空中 q, ease.smooth(w))`；手离地的高度却还受侧滚驱动——直臂够不着地，身体滚过约 11° 后手就被带离地面，而这时缓动后的 w 只有 0.00–0.05，朝向几乎还是撑地的。lfx1/lfx2 推迟抬手、提前落手，反而让“滚动已开始、w 仍≈0”的帧更多，悬空撑地手型更高（129–252 mm）；lfx3 只能改 v5r2 手指形状，改不了腕角，腕背伸读数与 lfx2 相同。三版都比原 spec 差或持平（原 spec 最高 137 mm），所以保留原 spec。要真正修好需要让手的朝向权重领先于离地（引擎里朝向与位置分开的权重，或按侧滚角重排滚动 / 抬手时间并整套重新求解），超出本批“每动作再补 1 版”的范围，留给 hark-sk 定。lfx1–3 spec 作为记录提交，不被任何配方引用。

### ⑤ 附加
- **h-knee-hug 特写**：`tools/legacy-fix-r2/b4/h-knee-hug_f000_handL.png`、`tools/legacy-fix-r2/b4/h-knee-hug_f000_handR.png`（f0 左右手网格特写，closeup.py）。
- **n-seated-squeeze 复量**：crotchfix r2s-squeeze 与 r2 下手部数据逐值相同——左右手接触大腿 1.5–1.8 / 2.5–2.9 mm，穿入 0，腕偏 48.5–48.8°，腕背伸 59°，入地 0；两版只有短裤网格不同。临时权重 `tools/v5/runtime/model/crotchfix-v5-r2s-squeeze.weights.json` 只在沙箱，不提交；配方不变。

## 2. 目录配方（`catalog/production/legacy-fix-r2/recipes/`，mkrecipe.py，legacyFixR2.history 追加一条）
lats-B（→ lfx1）、h-band-face-pull（→ lfx1）、h-band-pull-apart（→ lfx1）、h-towel-behind（→ lfx1）、h-band-row（→ lfx2）、h-band-leg-out（→ lfx2）、h-towel-pass（→ lfx2）、h-towel-pulldown（→ lfx2）、t-standing-clasp-chest-opener（→ lfx4），共 9 个。基准配方：remaining219-r1（lats-B、face-pull、pull-apart、row、leg-out）、remaining32-r4/groups/home（三个毛巾）、flare2-moves-r3（clasp）。spec / specSha256Lf 与沙箱量测用的配方逐字段一致。
不改：h-band-biceps-curl、t-straight-arm-side-plank-switch（做不到，保留原 spec），n-seated-squeeze、h-knee-hug（只复量 / 特写）。

## 3. 做不到 / 疑点
- **h-band-biceps-curl**（做不到，配方保持 r6）：要求 spec id 保持 h-band-biceps-curl-r6，这个 id 会让页面装上必需的动作 corrective fixed-band-handles-r1，它的渲染闸门要求每只手正好一根带子、且带子起点与 U 形架接点重合（≤1e-8 m）、带子与手留间隙；而 U 形架 / 握柄是挂在 hub 手骨上的网格，V5 不显示。所以在 r6 这个 id 下带子只能停在离拳 34–39 mm 的接点上：lfx1（hub 抓握拳）带子离拳 38.5–39.4 mm，lfx2（带子移进 V5 grip 通道）被闸门拒绝、没出量测。两版都没比 r6 好（r6 开掌离带 33.6–34.5 mm），保留 r6。可行的两条路需要 hark-sk 定：① V5 把 fixed-band-handles-r1 的握柄组按 V5 手骨显示出来（改 v5-hub，现有文件）；② 放弃 r6 id（不装 corrective），按 face-pull / row 的 bandgrip 做法让 V5 grip 直接握带。
- **t-straight-arm-side-plank-switch**（做不到，配方不变）：见 §1 ④。
- t-standing-clasp-chest-opener 的 handL|forearmR / handR|forearmL / handR|thighR ≈ −29 mm 读数自原 spec 起就有、各版不变，不在本项目标内，待目视。
- **h-band-pull-apart 腕偏 69.6° 原值疑点**：修前修后都是 69.6°、腕背伸 −149..−145°（6 帧几乎不变）。握带只动手指和带子端点，不动腕，所以读数不变在意料之中；但 −149° 的“背伸”解剖上不可能，69.6° 很可能是 measure.py 的腕坐标在这个举臂过头 / 前臂旋前的姿势上取反或换轴读出来的，不是真实腕偏。本批不按这个数修，留待目视或换腕量法复核。

## 4. 样片卡
`tools/legacy-fix-r2/produce-r2-b4.mjs`：PLAN 8 个代表动作，按渲染顺序 lats-B → h-band-face-pull → h-band-row → h-band-leg-out → h-towel-pass → h-towel-pulldown → t-standing-clasp-chest-opener（V5r2）→ h-towel-behind；RENDER 固定在本文件所在的内容提交（卡内 RENDER 常量）。默认输出 F:/PoseHub-v3/runs/2026-11-23_legacy-fix-r2-b4_<RENDER7>，QA 孤儿分支 qa/legacy-fix-r2-b4。
