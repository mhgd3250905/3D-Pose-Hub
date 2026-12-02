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

## 文件
| 文件 | 作用 |
|---|---|
| `design.py` + `calib-head.json` | 离线解算 BF 里的 P / PITCH / FLEX / LAT / HEAD（同 spec 的刚体数学 + V5 头部顶点，`calib-head.json` 为沙箱实测的 V5 头部顶点、颈 / 头枢轴） |
| `gen-recipes.py [--check]` | 生成 `catalog/production/vid-library-r7/recipes/vr7-baby-freeze-{q34,side}.json`（v11 WGS q34 配方骨架：模型 / V5 原生手 / 关节修正；只换 id、spec、机位、无垫子） |
| `check-freeze.mjs` | `tools/vid-library-r5/check-wgs.mjs` 的拷贝（原文件未改）+ 静态定格自检：地面接触点（支撑多边形）、头部接触在头骨坐标中的位置、肘—躯干距离 / 压入、肢体入躯干深度；`--views` 多机位共用同一取景半径（同比例）并输出 2D 关键点；`--mesh-clip` 可用 torso 作 A |
| `selfcheck-r7.py` | 由 check-freeze 输出算交付自检数字（含重心：Dempster / Winter 分段质量模型） |
| `still-deliver.py` | 由 check-freeze 输出生成交付：两机位透明 PNG、keypoints.json、浅色底预览拼图 |
| `selfcheck-r7.json` / `SELFCHECK-R7.md` | 沙箱自检结果 |
| `vid-d-baby-freeze.keypoints.json` | 两机位 2D 关键点（0..1，原点左上）+ 相机 + 3D 世界坐标 |
| `gen-recipes-open.py [--check]` | 第二版配方 `vr7-baby-freeze-open-{q34,side}.json`（gen-recipes.py 的拷贝，只换 spec / id / 名称） |
| `selfcheck-r7-open.py` | `selfcheck-r7.py` + 腿型数字（膝角、两腿夹角 3D / 侧视、足—胫夹角、膝踝高度） |
| `still-deliver-open.py` | 第二版交付：两机位透明 PNG、keypoints、预览拼图（两面板都标支撑范围 + 重心投影）、上一版 vs 新版 side 同比例对比图 |
| `selfcheck-r7-open.json` / `SELFCHECK-R7-OPEN.md` / `vid-d-baby-freeze-open.keypoints.json` | 第二版自检与关键点 |

## 复现（沙箱）
```
python3 tools/vid-library-r7/gen-recipes.py
node tools/vid-library-r7/check-freeze.mjs --recipe catalog/production/vid-library-r7/recipes/vr7-baby-freeze-q34.json --frames 0,15 --render 0 --size 480 \
  --png-dir <dir> --out <dir>/res.json --mesh-clip <见 SELFCHECK-R7.md> --views "q34:-0.62,0.38,0.69;side:0,0.02,1"
python3 tools/vid-library-r7/selfcheck-r7.py <dir>/res.json 0 > <dir>/selfcheck.json
python3 tools/vid-library-r7/still-deliver.py <dir>/res.json <dir>/selfcheck.json <dir> <out> [font.otf]
```
第二版同上，换 `gen-recipes-open.py`、配方 `vr7-baby-freeze-open-q34.json`、`selfcheck-r7-open.py`、`still-deliver-open.py <res> <selfcheck> <png-dir> <out> <font> [<上一版 res.json> <上一版 side png>]`。
样帧 PNG 不入库（沙箱 `/workspace/work/vidr7/deliv/`，第二版文件名带 open）。
