# 渲染任务卡：健身动作第三批（Hark，`qua/fitness-b3-hark`）—— 3 个动作 V5 样片

## 红线
- 只出样片。不合并、不推 main、不打 tag、不上传媒体、不发布 pack、不切任何指针。
- 不删除 `F:\PoseHub-v3\runs\` 下任何东西。
- 整机同时只跑一个渲染。
- 渲染器用 `tools/neck-relief-r1/v5/render-masters-v5r2.mjs`（main 已有；与本分支 `tools/fitness-b3-hark/v5/v5r2-ext.js` 同一份扩展）。三个动作都带 `v5r2`（头部 / 手指逐帧数据），不要用不认 `v5r2` 的 `tools/v5/render-masters-v5.mjs`。
- `h-side-plank-reach-through`（侧桥穿手转体）**不渲染**：沙箱自检未过，等开哥定方案。

## 命令（PowerShell，在本分支头提交上执行）
```powershell
cd <Pose-Hub 工作树>
git fetch origin qua/fitness-b3-hark
git checkout --detach origin/qua/fitness-b3-hark
git status --short --untracked-files=no      # 有输出就停下
$out = 'F:/PoseHub-v3/runs/20261204_fitness-b3-hark'
$ids = 'h-v-up','h-world-greatest-stretch','t-bridge-leg-up-rotate'
foreach ($id in $ids) {
  node tools/neck-relief-r1/v5/render-masters-v5r2.mjs --recipe catalog/production/fitness-b3-hark/recipes/$id.json --root $out --profile tools/v5/profile-v5.json
  if ($LASTEXITCODE -ne 0) { throw "masters failed: $id" }
  python tools/action-package-v3/compose.py --root $out --id $id --profile tools/v5/profile-v5.json
  if ($LASTEXITCODE -ne 0) { throw "compose failed: $id" }
}
```
- 渲染器需要 `drill-anim/config.json` 端口上的 Vite，自己不会启动。先另开窗口在仓库根目录运行 `node node_modules/vite/bin/vite.js --host 127.0.0.1 --port <app_port> --strictPort`，渲染完关掉。
- 输出目录不能已有同名动作（产物不可覆盖）；中断后换新的 `$out` 重跑。
- 样片：`$out/packages/<id>/v5-toon/light/loop.720.mp4`，复制到 `F:\动作产物\fitness-b3-hark-20261204\<id>.mp4`。
- 回报：分支头提交、每个动作的 mp4 路径、rendererSha256、耗时；有报错原样贴出。

## 帧数
| 动作 | 时长 | 帧数（30 fps） |
|---|---|---|
| h-v-up | 8 s | 240 |
| h-world-greatest-stretch | 12 s | 360 |
| t-bridge-leg-up-rotate | 27 s | 810 |

## 看样重点
- 折刀起：手脚同时起、顶点指尖碰到小腿下端（不穿进小腿）；落回时手背、脚跟、后背轻放到垫上，不陷垫、不悬空；侧面机位。
- 弓步转体伸展：两手全程平贴在前脚内侧（不悬空、不陷）；肘下沉时不碰前腿；转体时眼睛跟着手、手臂指天；手回地后臀部往后坐、前腿伸直、前脚跟着地脚尖翘起；回弓步时两手一只一只换位，不同时离地；循环首尾接得上。
- 臀桥单腿上举左右转：撑地脚整只踩在垫上全程不动；肩和后脑贴垫；屁股一直抬着；转髋时上举的腿跟着往一边倒、回中、再往另一边；右腿一轮后换左腿；转髋保持时两条大腿根部贴得很近，看有没有明显穿插。
