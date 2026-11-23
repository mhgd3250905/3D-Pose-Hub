# 旧动作修复 r2 第 4 批续作 b4c 结果（2026-11-23，分支 codex/legacy-fix-r2-b4c）

本批放在新分支 **`codex/legacy-fix-r2-b4c`**（从 `codex/legacy-fix-r2-b4b` 头 32573288 开）。b4b 分支一个提交都没加（渲染机正在跑 b4b 卡）。
只修一个动作：**h-band-pull-apart**（b4b RESULTS ④ 的真实折腕）。另在 `b4b/RESULTS-b4b.md` ③ 补了 clasp 换量法的理由（hark-sk 要求写明）。

量法同 b4 / b4b：`b2/probe2.mjs`（V5 + crotchfix r2）导出 f0/40/80/120/160/200 的网格，然后
- 腕：`b2/measure.py` 的 ext / dev（腕偏 = |dev|）+ `b4b/wristfold.py` 的网格折角（前臂轴 vs 掌骨头方向）和 hub 关节折角；
- 带子离手：`b4/bandpen.py`（胶囊几何，penMm = 第 8 深顶点）；
- 带子与身体：本批新增 **`b4c/bandbody.py`**（同一胶囊拟合，量前臂 / 上臂 / 躯干 / 头的顶点有没有进带子）。

沙箱：`/workspace/work/lfx-b4/`（m/ 放量测结果，rc/ 放沙箱配方）。没有上传、发包、切指针、合并、打 tag，也没派渲染机。

## 病因
源 spec `h-band-pull-apart-r2.js` 用 `gripPose(side, fist, [s, 0, 0], [0, 1, 0])` 算手的朝向。这组参数让手骨的手指轴朝向身体（左手 finger ≈ (0.29, 0.36, −0.88)，每帧不变），而手臂是直臂前伸的，所以手往回折 115–150°，手掌压在前臂上，带子从前臂里穿过。r2-kn1 / r3 / lfx1 都继承了这个朝向（lfx1 只改手指和带子端点）。

## 做法：lfx2
新 spec `drill-anim/specs/h-band-pull-apart-lfx2.js`（基于 r3，r3 文件不动），一个文件做两步：
1. **手部朝向**：逐帧重写左右手的 finger / normal 轨（左 k6–k11、右 k15–k20；base 的 finger / normal 是 0，所以轨上就是世界向量）：
   - finger = 源 spec 自己的直臂方向 `armDir(side, 86, 12 + 56·pull(t))`（home-anim.mjs；腕点就在这条线上），手顺着前臂，**腕回中立**；
   - normal = 世界向下、对 finger 正交化：**掌心朝下（正握）**，掌侧包住带子（**掌心朝带**），拇指侧朝另一只手，带子往那边走。
   - 腕点轨、kn1 骨盆 / 手抬高、肘 / 上臂扭转、时间轴、镜头都不动。
2. **握带**：同 lfx1（`b4/bandgrip.mjs` 的输出内联进同一文件）：V5 grip 双手 32 mm 通道，带子端点按 lfx1 同样的 (dx, dy) 进通道，从通道直接走向另一只手（不加 --exit）。

**拉开的姿态保留**：hub 的肩 / 肘 / 腕关节在 6 个采样帧上与 lfx1 逐帧 **0.0 mm** 差别，肘角相同（170.0° / 172.2° / 172.6°），手臂从 12° 扫到 68° 的路径不变。变的只有手（palm 点前移 108–136 mm，因为手不再往回折）。

## 修前 → 修后（左 / 右对称，读数相同到 0.1）

| 量 | 修前 lfx1 | 修后 **lfx2** |
|---|---|---|
| **网格折角**（wristfold foldDeg） | f0/120 **150.2°**；f40/160 117.0°；f80/200 115.8° | f0/120 **23.7–23.8°**；f40/160 25.2–25.3°；f80/200 25.4° |
| hub 关节折角（wristfold hubDeg） | 152.3 / 110.3 / 109.1° | 34.3 / 34.4 / 34.2° |
| 手部顶点沿前臂轴 5/50/95%（mm，负 = 折回到前臂旁） | −124/−94/−23（f0）；−92/−54/+9（f80） | +15/+88/+109（f0）；+14/+86/+114（f80） |
| **measure 腕偏**（\|dev\|） | 25.6 / 68.5 / **69.6°** | **5.4 / 12.6 / 12.7°** |
| measure 背伸（ext） | −148.7 / −145.7 / −144.8°（>90°，无解剖意义） | −13.6 / −8.4 / −8.4° |
| **带子离手**（bandpen gapMm） | 5.6–5.9 mm | f0/120 **3.9 mm**；f40–200 **0**（带在拳内通道里贴皮） |
| 带子穿手（bandpen 第 8 顶点 / 最深 / 顶点数） | 0 / 0 / 0 | f0/120 0 / 0 / 0；f40–200 **≤0.2 / 2.2–2.3 mm / 9–11 个**（掌皮贴带，同其他握带动作） |
| **带子入前臂**（bandbody，L / R） | **87 / 57 个顶点，最深 10.3 / 9.3 mm（f0）；128 / 83 个、10.5 / 10.1 mm（f80）** | **0 个**；离前臂 87.6 mm（f0）、21.2 mm（f40）、**18.9 mm（f80，最近）** |
| 带子入上臂 / 躯干 / 头（bandbody） | — | 0；最近上臂 126 mm、躯干 189 mm |
| measure 带子读数（参考） | gap 5.3–6.9，pen 0 | gap 0，pen 23.5–24.8（**开口管伪读**：带子端点在拳内，b4 bandpen 说明的同一情况，以 bandpen 为准） |
| 入地 / 自穿 | 0 / 无 | 0 / 无 |
| 手到最近身体区域（measure worstBody） | 上臂 104–140 mm | 上臂 213–216 mm |

要求逐项：腕偏 ≤25°：**过**（measure 5.4–12.7°；网格折角 23.7–25.4°，它含手型本身的固定角，对照 face-pull lfx1 中立腕读 33°）。带子离手 ≤10 mm：**过**（0–3.9 mm）。带子不穿前臂：**过**（0 个顶点，最近 18.9 mm）。拉开姿态：**保留**（关节 0 mm）。≤35° 单列：无。

另试过一版（沙箱，没提交）：同 lfx2，但带子从拇指端出拳（bandgrip `--exit +0.045`）。各项也过线（离手 0–4.6 mm，穿手最深 0.9 mm，离前臂 ≥55 mm），但特写里带子在拳边折成 L 形，不如 lfx2 顺，不收。本批共 2 版，没用满 4 版。

## 特写
同 b4b 视角（视线垂直于 lfx1 f80 左前臂 / 手所在平面，view = ±(−0.300, 0.932, 0.203)，两面各一张；前臂半透明）：
- 修前：`tools/legacy-fix-r2/b4c/h-band-pull-apart-lfx1_f080_plane.png`（手折回压在前臂上，带子从前臂里穿过；与 `b4b/h-band-pull-apart_f080_wristfold.png` 同一帧同一情况）
- 修后：`tools/legacy-fix-r2/b4c/h-band-pull-apart-lfx2_f080_plane.png`（手顺着前臂，掌心朝下握带，带子从拳里走向另一只手，离前臂 19 mm）

补充（前臂坐标系 6 视图）：
- `tools/legacy-fix-r2/b4c/h-band-pull-apart-lfx2_f080_handL.png`（f80 拉开到底，左手）
- `tools/legacy-fix-r2/b4c/h-band-pull-apart-lfx2_f000_handR.png`（f0 起始，右手：带子横在掌心、手指包在上面）

## 配方
`catalog/production/legacy-fix-r2/recipes/h-band-pull-apart.json`（mkrecipe.py，基准 `remaining219-r1/recipes/h-band-pull-apart.json`）：spec 指向 lfx2，specSha256Lf 更新，legacyFixR2.history 追加 lfx1 → lfx2。其余字段与之前相同。沙箱量测用的配方（`rc/h-band-pull-apart.lfx2.json`）与它的 spec / sha 一致。

## 做不到 / 单列
无。

## 样片卡
`tools/legacy-fix-r2/produce-r2-b4c.mjs`：PLAN 只有 h-band-pull-apart（V5）。RENDER 固定在本文件所在的内容提交上（卡内 RENDER 常量）。默认输出 `F:/PoseHub-v3/runs/2026-11-23_legacy-fix-r2-b4c_<RENDER7>`，QA 孤儿分支 `qa/legacy-fix-r2-b4c`。BASE / ADDED_OK / MODIFIED 与 b4b 卡相同。
