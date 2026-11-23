# Breaking 2000 r30d（站姿、交叉步站直）

状态：**候选，等开哥看样**。`release/breaking-2000.json` 没动，仍是 r29。

## 问题和原因

r29 在 0 到 1.8 秒（f0–216）侧面看是半蹲：膝盖弯 65–80°，躯干前倾，原片里腿基本是直的。

模型的腿和躯干比例是 1.82，演示者只有 1.49（GVHMR 估计）。r21 单镜头拟合时躯干按画面对齐，腿就长出一截，只能把膝盖往镜头方向折，正面看不出来，侧面就成了半蹲。legcheck.py 量过：大腿、小腿在画面上只有模型骨长的 0.86，躯干是 0.99。

## 做法（窗口 f0–236，f237–913 与 r29 逐字节相同）

1. `fit_stand.py`：在 f0–236 每 4 帧一个关键帧，解根位置、骨盆、脊柱、双腿、双臂、颈部的增量。约束如下：
   - 视频机位下各骨段的画面方向与 r29 一致，只要求方向、不要求长度，所以腿可以伸直；
   - GVHMR 的躯干前倾、膝角、髋和膝相对脚踝的前后位置作为姿态先验；
   - 着地脚的位置和朝向不变，摆动脚沿 r29 轨迹，踝关节角度软限位；
   - 不穿地，手臂不穿躯干、大腿，头部朝向不变，窗口末端钉回 r29。
   - 增量文件是 `anim/stand-d5.npz`。r30b、r30c 的拟合由 Kiro 写成，我加了摆动脚锁轨迹（SWINGPIN）、踝限位（ANKLIM）、手臂与大腿间距（W_CLR_ARM）三个选项。
2. `make_r30d.py`：把增量应用到 120 fps，然后两只脚都放回 r29 的轨迹上重解腿。着地帧的位置和朝向与 r29 完全一致，误差 0.00 cm、0.00°。另外做了这些清理：
   - 摆动脚单帧跳变摊平，落地前、离地后 6 帧缓入缓出；
   - f174–184 原地拖脚（移动 9 cm，脚踝最高 0.115 m）抬到 0.13 m；
   - 摆动小腿避开支撑小腿，按行进方向的横向绕开，最近 0.085 m。
3. `arm_clear.py`：手臂与躯干、腿仍有穿插的段落，按每 4 帧一个关键帧解出平滑的手位移，用两骨 IK 应用。要求每帧穿插深度不超过 r29 和输入中较浅的那个。

## 结果（r29 → r30d，f0–183 站姿和交叉步）

| 项目 | r29 | r30d | 参考 |
|---|---|---|---|
| 膝弯中位（左/右） | 67° / 81° | 49° / 68° | GVHMR 42° / 48° |
| 膝弯最大（左/右） | 117° / 100° | 109° / 87° | GVHMR 94° / 70° |
| 骨盆高度中位 | 0.791 m | 0.868 m | |
| f0 躯干前倾 | 38° | 11° | GVHMR 11° |
| 左脚滑步（f0–239） | 20 帧，最快 2.03 m/s，共 9.7 cm | 15 帧，1.28 m/s，6.8 cm | |
| 右脚滑步 | 11 帧，3.14 m/s，5.7 cm | 6 帧，0.96 m/s，2.2 cm | |
| 关节单帧跳变 > 2 cm（f0–236） | 13 处 | 5 处 | popaudit.py |
| 左前臂穿胸 | 最深 12.6 cm，50 帧 | 3.7 cm，5 帧 | |
| 左手穿胸 | 11.7 cm，41 帧 | 6.9 cm，5 帧（f96–100） | |
| 两小腿互穿（交叉步） | 7.6 cm，24 帧 | 0.08 m 以内的帧为 0 | |

- check_move：35 组降到 31 组。0–2 秒内消失 4 组、变好 14 组，没有新增或变差的项。2 秒以后全部不变（`anim/chkdiff-r29-r30d.txt`）。
- 代价：模型腿比演示者长，站直后整个人变高。在视频机位下，头和肩比 r29 高，中位 14 px、最多 38 px（1080 画面）；髋高 12 px，脚踝不变。和原片叠加对照时，3D 的上半身会高出原片人物一截。

## 已知遗留

1. f96–100（0.80–0.83 秒）：交叉步时左手横过胸前，仍有 5 帧穿进躯干，最深 6.9 cm。要完全避开得把手推出 10 cm 以上，会改掉原片的交叉手势，所以没再推。
2. f34–39：左脚落地时踝外翻 −44°，r29 是 −36°。整个窗口超过 35° 的帧从 42 帧降到 9 帧，但这几帧比 r29 差几度。
3. 交叉步两脚的鞋和小腿仍有贴近（leftShin/rightFoot −6.2 cm），和 r29 相同，没动。

## 没采用的版本

没有收进仓库，文件放在 `F:/PoseHub-v3/breaking-r30/work/rejected/`。

- r30a（`make_r30.py`）：只抬骨盆、腿用 IK，膝盖少弯约 15°，侧面看仍是坐姿。
- r30b、r30c（`apply_deltas.py`）：摆动脚跟着拟合走，最多偏离 14 cm，落地时再吸回 r29 的锁点，产生新的滑步（最快 4.5 m/s），还出现了右手擦大腿。

## 复现

在 `tools/v5/breaking` 下运行：

```
python r30/fk.py release/breaking-2000.json <work>/b2000-r29.npz
# 拟合（约 10 分钟/40 次迭代，单线程；从 d4 热启动得到 d5）
OPENBLAS_NUM_THREADS=1 MODE=dir W_KNEE=6 SWINGPIN=1 ANKLIM=1 ANK_S=1.5 W_CLR_ARM=0.006 INIT=<d4.npz> \
  python r30/fit_stand.py release/breaking-2000.json r30/anim/stand-d5.npz 236 40
python r30/make_r30d.py release/breaking-2000.json r30/anim/stand-d5.npz <work>/r30d-pre.json r30d
python r30/arm_clear.py <work>/r30d-pre.json release/breaking-2000.json r30/anim/anim-2000-r30d.json --f0 0 --f1 236 --tag r30d
python r30/fk.py r30/anim/anim-2000-r30d.json <work>/r30d.npz
python check_move.py <work>/r30d.npz; python r30/chkdiff.py <work>/b2000-r29.npz <work>/r30d.npz 0 99
```

其中 make_r30d.py 和 arm_clear.py 两步从 stand-d5.npz 出发，可以逐字节复现 `anim-2000-r30d.json`（md5 109c23ad…）。d1–d4 是 Kiro 和我的中间拟合，没有收录。

## 网页对比预览（本机）

`preview/` 里是一套本地网页：Pose Studio 预览站 b2000.pose-studio.pages.dev 的同一份程序，加上候选动画和左右对比页。
- 启动：双击 `F:/PoseHub-v3/breaking-r30/preview-site/open-compare.cmd`，或 `python r30/preview/serve.py --open`。浏览器会打开 `http://127.0.0.1:8890/compare.html`，端口被占时顺延。
- 对比页左边是 r29 定稿，右边是候选版，两边可在下拉框里换。拖动、缩放任一侧，另一侧跟着动。底部的播放、逐帧、阶段按钮两边同步；橙条标出改动的帧段，勾上「只循环改动段」就只在这一段里循环。
- 每侧右上角的「完整编辑器打开」进入原 Pose Studio 页面，能用关节、备注、截图这些功能。
- 新出一版：在 `preview/build_site.py` 的 `ANIMS` 里加一行，再运行 `python r30/preview/build_site.py`。站点文件第一次从线上下载，之后只更新动画。
- 自检：`node r30/preview/check.mjs`（要先启动 serve.py）。

## 看样文件（不进 Git）

位置在 `F:/PoseHub-v3/breaking-r30/r30d-review/`：

- `ab-side-r29-r30d.mp4`、`ab-side-r29-r30d-half.mp4`：侧面 f0–236，左 r29、右 r30d，原速和半速。
- `zoom2-side.jpg`、`zoom2-v0.jpg`、`zoom2-oside.jpg`、`zoom2-back.jpg`：四个机位的 A/B 抽帧，每 16 帧一张。
- `cmp/sbs.mp4`、`cmp/sbs-half.mp4`：原片镜像、r30d、两者叠加，全片。
- `src-404-416.jpg`：交叉手段原片、r29、r30d 对照。

## 工具修正

- `views.ps1`：PowerShell 变量名不分大小写，`$t` 覆盖了参数 `$T`，back 和 oside 机位被放到 40 m 外。11-21 的 `views-r29/back.jpg`、`oside.jpg` 因此几乎是空图。已改成 `$tv`。
- `fk.py`：静止骨架 `rest-wristfix.json` 放进本目录，默认路径不再指向 F 盘。
