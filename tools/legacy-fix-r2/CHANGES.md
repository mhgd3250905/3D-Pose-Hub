# 旧动作修复 r2（分支 codex/legacy-fix-r2，基线 origin/main 6914afb9）

## 第 1 批（2026-11-23）

### 1. V5 裆部补丁 crotchfix-v5-r2 改为渲染器默认开启

- `tools/v5/crotchfix-default.mjs`（`CROTCHFIX_DEFAULT = 'r2'`）+ `tools/v5/crotchfix-off.json`（按动作关的名单，目前为空）。
- 两个生产渲染器 `tools/v5/render-masters-v5.mjs`、`tools/flare2-moves-r3/v5/render-masters-v5r2.mjs` 在 installV5 之后按默认套补丁；
  开关优先级：CLI `--crotchfix off|r1|r2|default` > 配方 `v5CrotchFix` > spec `v5.crotchFix` > 关闭名单 > 全局默认。
  manifest 记录 `v5.crotchFix = {version, by, module, patch, patchSha256}`。`render-masters-v5-cf2.mjs` 未改。
- 只改蒙皮权重：骨骼、关节、骨骼矩阵开关前后完全相同。

**t-floor-tuck-hold 验证**（坐姿起始帧两腿间鼓包）：
- 渲染器解析：`render-masters-v5r2.mjs` 不带 `--crotchfix` 时 manifest 为 `crotchFix: {version: 'r2', by: 'default', patch: tools/v5/runtime/model/crotchfix-v5-r2.weights.json}`。
- 网格（regress.py，同一组骨骼矩阵分别用原权重 / r2 权重蒙皮，r1 的 crotch.bump 度量）：f0 鼓包 **71.7 → 26.1 mm**，
  全程最坏帧 71.7 → 26.1 mm（f0 / f230），已低于 r1 阈值 28 mm；新尖刺 ≤ 1.7 mm；补丁顶点最低点离地 1.0 → 21.1 mm（没有新的入地）。
- 沙箱里没出成图：这台机器的 Vite 给每个依赖各自的 `?v=` 哈希，渲染器按 three.js 的哈希拼 GLTFLoader 地址 → 504 Outdated Optimize Dep
  （环境问题，与补丁无关；Windows 渲染机历次正常；probe.mjs 已按文件取哈希）。

### 2. 全库回归（关 vs 开）

`crotch/dump-bones.mjs`（每 10 帧导出骨骼矩阵）→ `crotch/regress.py`（离线两套权重蒙皮）→ `crotch/summarize.py`（阈值与理由见脚本头和
`crotch-regression.md`）。结果：`tools/legacy-fix-r2/crotch-regression.csv` / `.md`。

### 3. abs-B / abs-C：杠上双手改用 hub 抓握手模

| 动作 | 改动（只在 lfx1 spec） | 修前 | 修后 |
|---|---|---|---|
| abs-B 平行杆团身 L 撑 | v5.hubGraspHands 双手 + v5.scapulaShift | 张开手悬空 19.8 / 20.9 mm；腕背伸 6.3–6.7°、腕偏 17.9–21.1° | 到杆 −0.2 mm（贴合），111 顶点在 3 mm 内，包杆 280°；腕角不变 |
| abs-C 双杠直臂支撑举腿 | 同上 + 杆 40 → 32 mm、腕目标内移 4 mm | 张开手悬空 15.8 / 16.9 mm；腕背伸 9.4°、腕偏 30.8–31.0° | 到杆 −0.2 mm（贴合），111 顶点在 3 mm 内，包杆 280°；腕角不变 |

- 只开 hubGraspHands 时拳偏 3 cm（源动作沉肩 3 cm，V5 不拷肩胛平移）：abs-B 入杆 15.6 mm、abs-C 19.6 mm；开 scapulaShift 后 V5 与 hub 关节误差 30 → 0 mm。
- abs-C 开 scapulaShift 后仍入杆 4.2 mm：hub 抓握拳按 32 mm 杆烘焙，双杠是 40 mm。已验收的 t-pbar-support-swing（同一副 40 mm 双杠、同一组开关）
  用同一探针量也是入杆 4.2 mm（包杆 320°），本批未动它。
- abs-C 腕偏 31° 偏大（接近尺偏上限），姿势未改，留待后续。
- 详细数值写在配方 `catalog/production/legacy-fix-r2/recipes/abs-{B,C}.json` 的 `legacyFixR2.why`。

### 4. 样片卡

`tools/legacy-fix-r2/produce-r2-b1.mjs`：t-floor-tuck-hold、abs-B、abs-C（h-half-kneeling-quad-stretch 待定方向，未放）。
每个动作用各自的生产渲染器、不传 `--crotchfix`（= 渲染器默认 r2）；文本 SHA 和比较一律按 git blob。
