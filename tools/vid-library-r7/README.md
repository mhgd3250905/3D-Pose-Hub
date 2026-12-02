# 视频素材库 r7（vid-library-r7）——Breaking baby freeze 静态样帧

视频素材库新增 1 个**静态姿态样帧**：Breaking 的 baby freeze（右侧着地）。只在 Pose-Hub 本地建档，**只出沙箱样帧**：不派渲染机、不进线上 pack、不改任何训练动作 / 共用代码 / 已有 spec 与 r1–r6 工具。分支 `codex/vid-library-r7-bboy-freeze`，从 main `21272aa` 开出。合并 main、tag、发 pack、切指针、派渲染机仍先问开哥。

## 姿态（spec `drill-anim/specs/vid-d-baby-freeze.js`）
静态定格（1 秒循环，同一姿态，帧 0 与帧 15 逐值相同），坐标：头朝 -X、身体右侧朝下、地面 y = 0（无垫子）。
- 侧身：骨盆由俯卧绕身体长轴向右滚 55°（胸口朝左下），头端下倾 22.7°；腰部前屈 21.5° + 向右侧屈 20.5°（把右侧腹卷到肘上）。
- 双手撑地约肩宽（掌心中心距 0.37 m）：两掌平贴、手指张开（v5r2 张开手型），手指外旋（右 50°、左 30°，见取舍 4），腕背伸约 90°（左 90.4°、右 91.7°）。
- 右肘顶在右侧腹前侧（髂嵴上方的腹侧，见取舍 1）作支点，右前臂近竖直（偏 7.7°）。
- 右额角 / 右颞侧轻触地（v5r2 头部侧屈 -38°，见取舍 3）。
- 双脚离地（约 0.37 m）：下侧右腿屈膝收（髋屈 100°、膝角 55°），上侧左腿屈膝叠在上方（髋屈 125°、膝角 55°，两大腿贴住）。
- 重心投影落在双手 + 头的支撑多边形内 50.6 mm。

数字见 `SELFCHECK-R7.md` / `selfcheck-r7.json`。

## 第二版：open baby（spec `drill-anim/specs/vid-d-baby-freeze-open.js`，2026-12-02）
开哥反馈上一版「膝盖放胳膊肘的缩成一团」，要舒展、轮廓清楚、适合科普视频演示。上肢 / 头 / 手 / 肘点旋钮与上一版完全相同，只改腿型（两腿都不搁在肘上）：
- 下侧右腿：向前下方伸出接近伸直（髋屈 50°、外展 20°、膝角 165°），脚尖绷。
- 上侧左腿：屈膝 90°，膝向上 / 后提起（伸髋 10°、外展 45°、外旋 55°），侧视是「膝向上、小腿横搭在下侧腿上方」。
- 两大腿夹角 82.3°（侧视 89.6°）；双脚离地（右脚尖 81 mm、左脚 844 mm）；重心投影在支撑多边形内 37.5 mm。
数字见 `SELFCHECK-R7-OPEN.md` / `selfcheck-r7-open.json`。上一版文件均未改。

## 第三版：crossed-knee baby（spec `drill-anim/specs/vid-d-baby-freeze-cross.js` + `-cross-alt.js`，2026-12-02）
开哥看 open baby 后：「如果是腿放在肘部的话 那么好看一点的freeze是 右手主支撑的话 就是右腿膝盖放在左手的支撑肘部」。按字面做：右手主撑、右肘顶右侧腹、右颞侧着地、双掌平贴（右臂 / 头 / 躯干旋钮同 v1/v2），**右膝搭在左肘外后侧**（网格 0.0 mm 接触），左腿不搭任何东西。
- 沿用 v2 左臂时右髋—左肘 515.8 mm，大腿 + 膝肘皮肤只有 476.2 mm，够不到；最近改法：左腕向髋部移 40 mm、向背侧 20 mm，左肘绕肩—腕线外摆 15°，左手指外旋 17°（`design-cross.py`）。
- 默认 `cross`：左腿屈膝叠放在右腿上方（不碰）；备选 `cross-alt`：左腿伸直向上后打开（`LEG_L` 不同，其余同）。
- 重心投影在支撑多边形内：默认 67.3 mm、备选 46.7 mm。
- 已知：右髋屈 ~124° 时右大腿压进腹部网格 88 mm（两机位被大腿挡住，看不到）；两轮尝试降不下来，按规则停下报告。数字见 `SELFCHECK-R7-CROSS.md`。

## 第四版：高臀 crossed-knee baby（spec `drill-anim/specs/vid-d-baby-freeze-v4.js`，2026-12-02）
开哥发了两张参考图，以图 1 为目标：保留 v3 的支撑（右手主撑、右肘顶右侧腹、右颞侧着地、双掌平贴、右膝搭左肘外后侧），臀部抬高叠在手 / 头上方，左腿伸直高举，右脚折回臀部附近。spec 从 `-cross.js` 引入 `makeSpec`，只换旋钮（`design-v4.py` 解算）。
- 骨盆头端下倾 65.2°（v3 22.7°）、侧滚 45°（v3 55°），腰基本伸直；躯干侧视离地 54.8°（v3 42.9°），骨盆 0.555 m（v3 0.483 m），骨盆投影在支撑多边形内 26.4 mm（v3 在外 13.2 mm）；重心余量 56.1 mm。
- 左腿膝 170°，侧视离地 65.0°，左踝 1.37 m；右膝搭左肘（网格间隙 0.5 mm，肘后侧 cos 0.87），右膝 50°，右踝 0.587 m（臀部高度）。
- 右肘顶的位置上移到腰 / 最下肋（躯干这么陡时够不到髂嵴）；右大腿入腹 79 mm（v3 88 mm），仍不合格；数字与取舍见 `SELFCHECK-R7-V4.md`。
- 交付：q34 / side 透明 PNG、keypoints、预览、与参考图 1 的对比图（`ref` 机位 0, 0.05, -1，只用于对比）。v1–v3 文件均未改。

## 第五版：折腰 crossed-knee baby（spec `drill-anim/specs/vid-d-baby-freeze-v5.js`，2026-12-02）
开哥对 v4 的反馈：腰部内折，右膝才放得到左肘上；左腿在后上方屈膝勾起。上半身（胸、双臂、双手、头及其着地点）与 v4 逐点相同；骨盆相对胸部按「屈 20° + 右侧屈 25° + 旋 15°」重新定向（V5 脊柱链：L3 关节约 87 %、T12/L1 约 13 %、T7 0 %，受 V5 运行时 fitSpine 与 hub 只有两个转点的限制），右腿重解（右膝贴左肘外后侧，间隙 0.7 mm），左腿髋后伸 30° + 外展 45°、膝 85°、脚勾起。spec 自带 makePose / makeSpec（-cross.js 的拷贝，加 YAW、LUMBAR、THORAX、PF_L），`design-v5.py` 解算。
- 已知：右大腿入腹 67.9 mm（远端，v4 79.0），没有「去掉 / 大幅降低」；新增裆部 thighR>thighL 28.8 mm、左膝窝 31 mm。数字、原因与可选方向见 `SELFCHECK-R7-V5.md`。
- 交付：q34 / side 透明 PNG、keypoints、预览、与参考图 1 的对比（ref 机位）、与 v4 的 side 对比。v1–v4 文件均未改。

## 第六版：左腿屈髋朝前（spec `drill-anim/specs/vid-d-baby-freeze-v6.js`，2026-12-02）
开哥对 v5 的反馈：右腿对，左膝折角对，左大腿朝向错，整个左腿应朝镜头方向。v6 只改 LEG_L（其余从 -v5.js 导入，逐点同 v5）：左髋由后伸 48° / 外展 38° 改为屈 58.7° / 外展 46.0° / 内旋 13.6°（大腿朝身体前侧 = q34 / side 镜头方向），膝 85°、勾脚不变。`design-v6.py` 给候选的离线几何与重心代理，定稿按浏览器实测。
- 代价：重心余量 14.6 mm（v5 52.1，仍在支撑多边形内）；左大腿根入腹 torso>thighL 26.9 mm（v5 10.8，腹股沟混合区）；裆部 thighR>thighL 降到 8.1 mm（v5 28.8）。ref 对比机位从背侧看，左大腿朝远离镜头一侧。见 `SELFCHECK-R7-V6.md`。
- 交付：同 v5 + 与 v5 的 ref 机位对比、左大腿两种理解（身体前侧 / 朝 ref 镜头）的并排图。v1–v5 文件均未改。

## 第七版：左大腿前侧正对正面机位（spec `drill-anim/specs/vid-d-baby-freeze-v7.js`，2026-12-02）
开哥对 v6 的反馈：方向对；从正面看，左大腿前侧应正对镜头、小腿几乎被大腿挡住。v7 只改 LEG_L（其余从 -v6.js 导入，逐点同 v6）：`[40, 95, -70, -20]` → `[27, 120, 24, -54]`，左髋屈 20.1° / 内收 21.2° / 外旋 61.6°，左膝夹角 60°，勾脚不变。正面机位 = 骨盆前向去掉朝下分量（腹面朝地）：(0.388, 0.02, 0.921)，与 side 夹 22.8°，另交 `-front.png`。`design-v7.py` 按「大腿轴在画面平面内、膝弯背离镜头」求解（front 与 side 的角平分方向），定稿按浏览器实测。
- 结果：front 里左小腿+脚被左大腿挡住 92.8 %（side 82.8 %），大腿前侧法向·镜头 front / side 0.98；重心余量 37.4 mm（v6 14.6）。
- 代价：髋外旋 61.6°；屈髋降到 20°、内收 21°；左大腿根入腹 45.9 mm、裆部 23.6 / 17.2 mm（均在大腿根混合区）；左膝窝挤压 50 mm（夹角 60°）。见 `SELFCHECK-R7-V7.md`。
- 交付：q34 / side / front 透明图、预览、关键点、与参考图 1 的 ref 机位对比、与 v6 的 front 机位对比（标出看得见 / 被大腿挡住的小腿+脚）。v1–v6 文件均未改。

## 文件
| 文件 | 作用 |
|---|---|
| `design.py` + `calib-head.json` | 离线解算 BF 里的 P / PITCH / FLEX / LAT / HEAD（同 spec 的刚体数学 + V5 头部顶点，`calib-head.json` 为沙箱实测的 V5 头部顶点、颈 / 头枢轴） |
| `gen-recipes.py [--check]` | 生成 `catalog/production/vid-library-r7/recipes/vr7-baby-freeze-{q34,side}.json`（v11 WGS q34 配方骨架：模型 / V5 原生手 / 关节修正；只换 id、spec、机位、无垫子） |
| `check-freeze.mjs` | `tools/vid-library-r5/check-wgs.mjs` 的拷贝（原文件未改）+ 静态定格自检（第三版加 `--view-radius <m>`：固定取景半径，不传时行为不变）：地面接触点（支撑多边形）、头部接触在头骨坐标中的位置、肘—躯干距离 / 压入、肢体入躯干深度；`--views` 多机位共用同一取景半径（同比例）并输出 2D 关键点；`--mesh-clip` 可用 torso 作 A |
| `selfcheck-r7.py` | 由 check-freeze 输出算交付自检数字（含重心：Dempster / Winter 分段质量模型） |
| `still-deliver.py` | 由 check-freeze 输出生成交付：两机位透明 PNG、keypoints.json、浅色底预览拼图 |
| `selfcheck-r7.json` / `SELFCHECK-R7.md` | 沙箱自检结果 |
| `vid-d-baby-freeze.keypoints.json` | 两机位 2D 关键点（0..1，原点左上）+ 相机 + 3D 世界坐标 |
| `gen-recipes-open.py [--check]` | 第二版配方 `vr7-baby-freeze-open-{q34,side}.json`（gen-recipes.py 的拷贝，只换 spec / id / 名称） |
| `selfcheck-r7-open.py` | `selfcheck-r7.py` + 腿型数字（膝角、两腿夹角 3D / 侧视、足—胫夹角、膝踝高度） |
| `still-deliver-open.py` | 第二版交付：两机位透明 PNG、keypoints、预览拼图（两面板都标支撑范围 + 重心投影）、上一版 vs 新版 side 同比例对比图 |
| `selfcheck-r7-open.json` / `SELFCHECK-R7-OPEN.md` / `vid-d-baby-freeze-open.keypoints.json` | 第二版自检与关键点 |
| `design-cross.py` | 第三版离线解算：够不够得着（髋—肘距离）、左肘外摆后的左臂、右膝落点（肘外后侧、膝—肘关节 66.5 mm）、LEG_R |
| `gen-recipes-cross.py [--check]` | 第三版配方 `vr7-baby-freeze-cross{,-alt}-{q34,side}.json`（gen-recipes-open.py 的拷贝，两个 spec） |
| `selfcheck-r7-cross.py` | `selfcheck-r7-open.py` + 右膝—左肘（网格深度、关节距、在肘的哪一侧）、髋解剖角、左腿与右腿 / 左臂间距 |
| `still-deliver-cross.py` | 第三版交付（id 作参数）：两机位透明 PNG、keypoints、预览拼图（支撑范围 + 重心）、与 v2 open 的 side 同比例对比图 |
| `selfcheck-r7-cross{,-alt}.json` / `SELFCHECK-R7-CROSS.md` / `vid-d-baby-freeze-cross{,-alt}.keypoints.json` | 第三版自检与关键点 |
| `design-v4.py` | 第四版离线解算：design.py 的求解 + PITCH 软目标（右肘体侧点 ELB 上移）、左臂、右膝落点（大腿离躯干轴最远 + 肘后侧）、LEG_R、左腿侧视离地角 |
| `gen-recipes-v4.py [--check]` | 第四版配方 `vr7-baby-freeze-v4-{q34,side}.json`（gen-recipes-cross.py 的拷贝） |
| `selfcheck-r7-v4.py` | `selfcheck-r7-cross.py` + 腿侧视离地角、脚 / 膝 / 头高度、臀部投影在支撑多边形内的距离、躯干离地角、大腿入腹 |
| `still-deliver-v4.py` | 第四版交付：两机位透明 PNG、keypoints（另含 ref 机位关键点）、预览拼图（支撑范围 + 重心 + 左腿离地角）、与参考图 1 的对比图 |
| `selfcheck-r7-v4.json` / `SELFCHECK-R7-V4.md` / `vid-d-baby-freeze-v4.keypoints.json` | 第四版自检与关键点 |
| `design-v5.py` | 第五版离线解算：胸部固定为 v4，按屈 / 侧屈 / 旋求骨盆、V5 脊柱分配 (a, b)、hub 腰段 LUMBAR / THORAX、ELB；腿为给定值（沙箱网格搜索结果） |
| `gen-recipes-v5.py [--check]` | 第五版配方 `vr7-baby-freeze-v5-{q34,side}.json`（gen-recipes-v4.py 的拷贝） |
| `selfcheck-r7-v5.py` | `selfcheck-r7-v4.py` + V5 脊柱逐关节角（屈 / 侧屈 / 旋）、左腿方向与高度、右髋角 |
| `still-deliver-v5.py` | 第五版交付：同第四版 + 与 v4 的 side 同比例对比图 |
| `selfcheck-r7-v5.json` / `SELFCHECK-R7-V5.md` / `vid-d-baby-freeze-v5.keypoints.json` | 第五版自检与关键点 |
| `design-v6.py` | 第六版：左腿候选的离线几何（髋屈 / 外展、大腿 / 小腿世界方向、膝踝高度、朝 q34 镜头余弦、重心代理） |
| `gen-recipes-v6.py [--check]` | 第六版配方 `vr7-baby-freeze-v6-{q34,side}.json`（gen-recipes-v5.py 的拷贝） |
| `selfcheck-r7-v6.py` | `selfcheck-r7-v5.py` + 双髋解剖角（屈 / 外展 / 旋，旋用 swing-twist）、大腿朝各机位余弦、脚高 |
| `still-deliver-v6.py` | 第六版交付：同第五版，改为与 v5 的 ref 机位对比，另出左大腿两种理解的并排图 |
| `selfcheck-r7-v6.json` / `SELFCHECK-R7-V6.md` / `vid-d-baby-freeze-v6.keypoints.json` | 第六版自检与关键点 |
| `design-v7.py` | 第七版：给定机位与画面内角度，解出让左大腿轴落在画面平面内、膝弯背离镜头的 LEG_L |
| `gen-recipes-v7.py [--check]` | 第七版配方 `vr7-baby-freeze-v7-{q34,side}.json`（gen-recipes-v6.py 的拷贝；front 只是自检机位，无配方） |
| `check-freeze-v7.mjs` | check-freeze.mjs 的拷贝 + `--mesh-dump <dir>`：每个渲染帧导出蒙皮网格（世界坐标、三角形、顶点所属部位） |
| `occlusion-v7.py` | 用 mesh dump 和渲染相机做软件 z-buffer：某部位（默认左小腿+左脚）被另一部位（默认左大腿）挡住的像素比例 |
| `selfcheck-r7-v7.py` | `selfcheck-r7-v6.py` + 正面机位定义、左大腿轴 / 前侧法向与各机位余弦、遮挡比例 |
| `still-deliver-v7.py` | 第七版交付：三机位（q34 / side / front），与 v6 的 front 机位对比图 |
| `selfcheck-r7-v7.json` / `SELFCHECK-R7-V7.md` / `vid-d-baby-freeze-v7.keypoints.json` | 第七版自检与关键点 |

## 复现（沙箱）
```
python3 tools/vid-library-r7/gen-recipes.py
node tools/vid-library-r7/check-freeze.mjs --recipe catalog/production/vid-library-r7/recipes/vr7-baby-freeze-q34.json --frames 0,15 --render 0 --size 480 \
  --png-dir <dir> --out <dir>/res.json --mesh-clip <见 SELFCHECK-R7.md> --views "q34:-0.62,0.38,0.69;side:0,0.02,1"
python3 tools/vid-library-r7/selfcheck-r7.py <dir>/res.json 0 > <dir>/selfcheck.json
python3 tools/vid-library-r7/still-deliver.py <dir>/res.json <dir>/selfcheck.json <dir> <out> [font.otf]
```
第二版同上，换 `gen-recipes-open.py`、配方 `vr7-baby-freeze-open-q34.json`、`selfcheck-r7-open.py`、`still-deliver-open.py <res> <selfcheck> <png-dir> <out> <font> [<上一版 res.json> <上一版 side png>]`。
第三版：`gen-recipes-cross.py`、配方 `vr7-baby-freeze-cross{,-alt}-q34.json`、check-freeze 加 `--view-radius 1.01155`（同 v2 比例）、`selfcheck-r7-cross.py`、`still-deliver-cross.py <res> <selfcheck> <png-dir> <out> <font> <id> [<v2 res.json> <v2 side png>]`。
第四版：`gen-recipes-v4.py`、配方 `vr7-baby-freeze-v4-q34.json`、check-freeze `--view-radius 1.01155 --views "q34:-0.62,0.38,0.69;side:0,0.02,1;ref:0,0.05,-1"`（meshpairs 同第三版）、`selfcheck-r7-v4.py`、`still-deliver-v4.py <res> <selfcheck> <png-dir> <out> <font> vid-d-baby-freeze-v4 <参考图 1>`。
第五版：`gen-recipes-v5.py`、配方 `vr7-baby-freeze-v5-q34.json`、check-freeze 参数同第四版、`selfcheck-r7-v5.py`、`still-deliver-v5.py <res> <selfcheck> <png-dir> <out> <font> vid-d-baby-freeze-v5 <参考图 1> <v4 side png>`。
第六版：`gen-recipes-v6.py`、配方 `vr7-baby-freeze-v6-q34.json`、check-freeze 参数同第四版（meshpairs 同），帧 0,15、`selfcheck-r7-v6.py`、`still-deliver-v6.py <res> <selfcheck> <png-dir> <out> <font> vid-d-baby-freeze-v6 <参考图 1> <v5 ref png> [<方案 B png 目录> <帧> <方案 B selfcheck>]`。
第七版：`gen-recipes-v7.py`、配方 `vr7-baby-freeze-v7-q34.json`、`check-freeze-v7.mjs`（参数同第六版，`--views` 加 `front:0.388,0.02,0.921`，另加 `--mesh-dump <dir>/mesh`）、`selfcheck-r7-v7.py <res> 0 <dir>/mesh`、`still-deliver-v7.py <res> <selfcheck> <png-dir> <mesh-dir> <out> <font> vid-d-baby-freeze-v7 <参考图 1> <v6 res.json> <v6 png 目录> <v6 mesh 目录> <v6 selfcheck-v7>`（v6 用同样参数对 `vr7-baby-freeze-v6-q34.json` 跑一次）。
样帧 PNG 不入库（沙箱 `/workspace/work/vidr7/deliv/`，第二版文件名带 open，第三版带 cross / cross-alt，第四版带 v4，第五版带 v5，第六版带 v6，第七版带 v7）。
