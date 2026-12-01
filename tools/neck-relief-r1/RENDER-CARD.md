# 渲染任务卡（草稿）：颈肩放松备用 r1 —— 23 个动作 V5 样片（含泡沫轴 8 个）

**本卡是草稿，尚未派发。** 用户 2026-12-01 决定这些动作先存备用，渲染以后统一规划。派发前由用户确认批次、输出目录和是否需要先出样片。

## 红线
- 只出样片。不合并、不推 main、不打 tag、不上传媒体、不发布 pack、不切任何指针。
- 不删除 `F:\PoseHub-v3\runs\` 下任何东西。
- 整机同时只跑一个渲染。
- 只用本目录的 `v5/render-masters-v5r2.mjs`。不要用 `tools/flare2-moves-r3/` 的渲染器：它不认收下巴用的 5 元组头部数据，会直接报错。

## 命令（PowerShell，每个动作一次，在本分支提交上执行）
```powershell
cd <Pose-Hub 工作树>
git status --short --untracked-files=no      # 有输出就停下
$out = 'F:/PoseHub-v3/runs/<日期>_neck-relief-r1-samples'
$ids = 't-standing-levator-stretch','t-standing-neck-extensor-stretch','t-standing-chin-tuck','t-standing-shrug-release','t-standing-neck-isometric',
        't-supine-chin-tuck-head-lift','t-supine-head-rotation','t-prone-y-raise','t-standing-scalene-stretch','t-quadruped-neck-control',
        't-tripod-headstand-prep','t-spanish-squat','t-plyo-pushup','t-squat-jump','t-crab-reach',
        't-roll-quads','t-roll-hamstrings','t-roll-lateral-thigh','t-roll-upper-back','t-roll-chest-opener','t-roll-lats','t-roll-glutes','t-roll-adductors'
foreach ($id in $ids) {
  node tools/neck-relief-r1/v5/render-masters-v5r2.mjs --recipe catalog/production/neck-relief-r1/recipes/$id.json --root $out --profile tools/v5/profile-v5.json
  if ($LASTEXITCODE -ne 0) { throw "masters failed: $id" }
  python tools/action-package-v3/compose.py --root $out --id $id --profile tools/v5/profile-v5.json
  if ($LASTEXITCODE -ne 0) { throw "compose failed: $id" }
}
```
- 渲染器需要 `drill-anim/config.json` 端口上的 Vite，自己不会启动。先另开窗口在仓库根目录运行 `node node_modules/vite/bin/vite.js --host 127.0.0.1 --port <app_port> --strictPort`。
- 输出目录不能已存在同名动作（产物不可覆盖）；中断后换一个新的 `$out` 重跑。
- 样片：`$out/packages/<id>/v5-toon/light/loop.720.mp4`。

## 帧数
| 动作 | 时长 | 帧数（30 fps） |
|---|---|---|
| t-standing-levator-stretch | 16 s | 480 |
| t-standing-neck-extensor-stretch | 12 s | 360 |
| t-standing-chin-tuck | 12 s | 360 |
| t-standing-shrug-release | 12 s | 360 |
| t-standing-neck-isometric | 24 s | 720 |
| t-supine-chin-tuck-head-lift | 12 s | 360 |
| t-supine-head-rotation | 16 s | 480 |
| t-prone-y-raise | 8 s | 240 |
| t-standing-scalene-stretch | 16 s | 480 |
| t-quadruped-neck-control | 12 s | 360 |
| t-tripod-headstand-prep | 12 s | 360 |
| t-spanish-squat | 10 s | 300 |
| t-plyo-pushup | 6 s | 180 |
| t-squat-jump | 6 s | 180 |
| t-crab-reach | 12 s | 360 |
| t-roll-quads | 12 s | 360 |
| t-roll-hamstrings | 12 s | 360 |
| t-roll-lateral-thigh | 12 s | 360 |
| t-roll-upper-back | 12 s | 360 |
| t-roll-chest-opener | 10 s | 300 |
| t-roll-lats | 12 s | 360 |
| t-roll-glutes | 12 s | 360 |
| t-roll-adductors | 12 s | 360 |

## 看样重点
- 肩胛提肌拉伸：手绕到后脑的路线不穿头、不穿躯干（f200–230、f440–470）；保持时手贴在后脑偏被拉一侧。
- 抱头低头：两手不互相穿插；低头时手跟着头走。
- 收下巴：侧面看头是平着后移，不是点头。
- 耸肩：正面能看出肩膀上下。
- 等长抗阻：四个方向手都贴在头上，头完全不动。
- 仰卧收下巴抬头：侧面看先点头、后脑不离垫，再整个头离垫一点点。
- 仰卧转头：后脑全程贴垫，不悬空也不陷进垫子。
- 俯卧 Y 字：双臂成 Y，抬起时低于肩高，脸不压进垫子。
- 斜角肌拉伸：手按在锁骨下方（不是脖子上），下巴只微抬。
- 四点支撑：膝盖贴垫，低头后回到和背一条线就停。
- 三点头倒立预备：头顶贴垫不陷，手和头成三角，肘在手腕上方。
- 西班牙深蹲：弹力带绕在膝后、跟着腿走，不穿过腿；立柱不被身体挡住。
- 爆发推：动态里能看出双手离垫；落地时手掌贴回原处，不穿垫。
- 深蹲跳：腾空时双脚同时离地，落地前脚掌先着地、不滑。
- 蟹式单手过头伸展：伸展的手臂全程伸直，不擦过身体；放回时手落回原处。
- 泡沫轴（8 个共同）：泡沫轴画面里清楚可见、不被身体整个挡住；身体压在轴上不悬空、不陷进去；滚动时轴不动、身体在动。
- 泡沫轴大腿前侧：腰背平、不塌腰，头不仰；下端停在膝盖上方。
- 泡沫轴大腿后侧：臀部离垫，手臂伸直，肩不耸、头不后仰；下端停在膝窝上方。
- 泡沫轴大腿外侧：下方肘在肩下，上方脚平踩垫子不滑；下端停在膝盖外侧上方。
- 泡沫轴上背：双手托在后脑、不穿头；轴只在肩胛骨范围内，不到腰。
- 纵向开胸：轴从尾骨托到后脑，手臂打开时不穿躯干、不穿垫。
- 泡沫轴背阔肌：下方手臂伸直贴垫，手掌平放；轴在腋下稍下方，不进腋窝；叠起的两腿不互相穿插。
- 泡沫轴臀部：4 字腿的小腿架在对侧大腿上、不穿进去；身体往搭腿一侧倾；双手撑在身体两侧、手臂基本伸直；头不后仰。
- 泡沫轴大腿内侧：蛙式腿的大腿内侧压在轴上，小腿和脚不碰轴、不穿垫；另一侧膝盖贴垫；前臂贴垫、头和身体一条线。
