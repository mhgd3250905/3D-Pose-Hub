# EP.06「俯卧撑+」视频素材（vid-ep06-serratus）

Breaking 科普 EP.06 的 3 个新动作素材（开哥 2026-12-07；动作由 Hark 在沙箱制作，整段由本机渲染机出片）。分支 `hark/vid-ep06-serratus`，从 `origin/main` `9626344` 开出；只新增文件，不改任何已有文件。**不合 main、不切指针、不上传 R2、不进 pack。**

| 素材 | spec | 内容 |
|---|---|---|
| N1 `vid-ep06-pushup-plus` | `drill-anim/specs/vid-ep06-pushup-plus.js` | 高位平板 → 1 次俯卧撑（下 1.2 s / 上 1.2 s）→ 顶端肘锁直不动「再推一下」：肩胛沿肋骨前伸（shoulders.shift +5 cm，胸廓前向），上背（两肩胛之间）抬高、胸椎微拱，停 1.0 s → 0.6 s 回中立。6 s 一节可循环 |
| N2 `vid-ep06-pushup-sag`（错误） | `drill-anim/specs/vid-ep06-pushup-sag.js` | 与 N1 逐帧相同，只在顶端相反：肩胛夹拢下沉（−5 cm）+ 耸肩（+2.5 cm 朝头），胸口从两肩之间往地面塌，停 1.0 s |
| N3 `vid-ep06-plus-kneel`（入门） | `drill-anim/specs/vid-ep06-plus-kneel.js` | 跪姿平板（膝着垫），肘全程锁直，只做肩胛：推开拱背 ↔ 塌肩夹拢（±5 cm），每次移动 1.0 s、两端各停 0.5 s，2 次 / 6 s |

共用构造器 `drill-anim/specs/_ep06-serratus.mjs`（基于 `_floor-pushup-r1.mjs` = h-standard-pushup、`t-kneeling-scap-pushup.js`，两者未改）。N4（前锯肌高亮）未做：V5 没有前锯肌分区。

**r2（2026-12-07 开哥「不够体现把背部拱起来」）**：N1 顶端改为拱背——肩胛前伸 8.5 cm（v1 5 cm）+ 躯干在骨盆处整体上旋 32°（hub `chest.body`，骨盆位置/朝向不动），求解器的腰弯 `c0` 再把胸廓向手压回 → V5 segmentedSpine 画成「腰→胸椎上鼓、到肩回落」的弧；上背离地 515 → 598 mm（+8.3 cm），停顿 1.0 s 内再顶推 +3 mm（`press` 轨，0.5 cm 前伸）；头颈额外后仰 38°（`v5r2.head`，随 plus 轨），视线落在手前方地面；`free` 轨在 plus 期间放开 `c0`（避免过渡段骨盆前倾）。N3 推开端加 `arch` 轨（前伸 +4 cm、躯干 −32°、头 −22°），上背 520 → 589 mm（+6.9 cm），肘 175.5°；再加大肘会 <175°。N2 与塌肩端未改。样帧 `ep06-samples-v2.png`（沙箱）。

## 模型 / 参数
- 外观：V5 = `tools/v5/runtime/model/coach-v3r3-wristfix.glb` + toon r6（`tools/v5/runtime/toon-r6.js`），profile `tools/v5/profile-v5.json`（id v5，skin v5-toon），光头、无特效、硬边地面投影；配方 model `training-human-v3-armfix 0.1.0-r2`，双手 `support`，带瑜伽垫。
- spec `v5: { scapulaShift: true, segmentedSpine: true, segmentedSpineAnchor: 'chest' }`：
  - `scapulaShift`：hub 的肩胛平移（`pose.shoulders.shift`，胸廓坐标 +Z = 胸前 = 朝地，+Y = 朝头）由 V5 肩胛骨逐帧跟随（`tools/v5/runtime/v5-hub.js`）；手臂从移动后的肩重新两骨求解到同一个撑地手腕。
  - `segmentedSpine`：hub 腰部弯曲（求解变量 `c0`）在 V5 上分到 spineUpper + torso 两节（胸椎），腰椎段保持骨盆朝向 → 拱/塌发生在上背，不塌腰、不撅臀。
- 顶端窗口（N1/N2 3.1–5.5 s）：骨盆用两个 `joint` 约束钉在俯卧撑顶端的求解值（x 389.64 / y 417.70 mm，权重随 `plus` 轨从 0 升到 40），腰弯 `c0` 正则从 1000 降到 0.01，肩胛平移导致的上胸升降全部由胸椎吸收；双肘保持 178.5° 伸直约束。N3 骨盆直接固定在中立求解值（x 436.51 / y 293.71 mm），只解 `h0`（膝贴垫）和 `c0`，臂约束权重 100。
- 机位：side `[0, 0.05, 1]`（人物左侧正侧），q34 `[-0.62, 0.38, 0.69]`（左前方略俯）。配方 camera.fit 只用 N1/N2 逐帧相同的关节（手掌、脚尖、骨盆），所以 N1/N2 同一机位的相机完全相同；合成时同一 cropGroup（`ep06-pair-side` / `ep06-pair-q34`）用同一个方窗 → 两版取景、比例逐帧一致。

## 文件
| 文件 | 作用 |
|---|---|
| `clips.json` | 6 个 render（3 动作 × side/q34）+ 6 个 clip（母帧 [1, 181) = 180 帧，loop） |
| `gen-recipes.py [--check]` | 生成 `catalog/production/vid-ep06-serratus/recipes/<render>.json` |
| `check.mjs` + `actions.json` + `v5/v5r2-ext.js` | 沙箱自检/低分辨率样帧（`tools/fitness-r14-qua/check.mjs` 的拷贝，传 segmentedSpine） |
| `keypoints-v5r2.mjs` | `tools/vid-library-r2/keypoints-v5r2.mjs` 的拷贝 + segmentedSpine + 关键点 upperBack / neck / head |
| `compose-vid.py` | `tools/vid-library-r2/compose-vid.py` 的拷贝，KP_JOINTS 多 upperBack / neck / head |
| `produce.mjs` | 渲染机一条命令：母帧 → 关键点 → 合成 → 交付进本分支 `deliver/ep06-serratus/` |
| `RENDER-CARD.md` | 渲染机任务卡 |
| `selfcheck.json` / `SELFCHECK.md` | 沙箱自检结果 |
