# 渲染任务卡：健身动作第六批（Hark，`qua/fitness-b6-hark`）—— V5 样片

## 红线
- 只出样片。不合并、不推 main、不打 tag、不上传媒体、不发布 pack、不切任何指针。
- 不删除 `F:\PoseHub-v3\runs\` 下任何东西。
- 整机同时只跑一个渲染。
- 渲染器用 `tools/neck-relief-r1/v5/render-masters-v5r2.mjs`（main 已有）。
- 身体：配方 model `training-human-v3-armfix 0.1.0-r2`，外观 `coach-v3r3-wristfix`（与 b2–b5 一致，渲染器内置）。
- 本卡目前只有 `h-prone-reverse-snow-angel` 过了沙箱自检（徒手、垫上动作）。`h-glute-bridge-march` 已撤下（与 h-bridge-march 重复），不要渲染。`h-side-lying-leg-circle` 两轮未过已跳过（文件在分支上，不要渲染）；`h-db-plank-drag` 已撤下；`h-kb-arm-bar` 已做但未过 V5 自检，不要渲染。`h-db-arnold-press` V5 肘部比 0.79–0.84，mhgd 2026-12-04 16:55 按 b5 `h-db-cuban-press`（0.813）标准收下，第二轮渲染只渲它（雪天使已在第一轮出片，不要重渲）。

## 命令（PowerShell，在本分支头提交上执行）
```powershell
cd <Pose-Hub 工作树>
git fetch origin qua/fitness-b6-hark
git checkout --detach origin/qua/fitness-b6-hark
git status --short --untracked-files=no      # 有输出就停下
$out = 'F:/PoseHub-v3/runs/20261204_fitness-b6-hark-r2'   # 第二轮新目录
$ids = 'h-db-arnold-press'
foreach ($id in $ids) {
  node tools/neck-relief-r1/v5/render-masters-v5r2.mjs --recipe catalog/production/fitness-b6-hark/recipes/$id.json --root $out --profile tools/v5/profile-v5.json
  if ($LASTEXITCODE -ne 0) { throw "masters failed: $id" }
  python tools/action-package-v3/compose.py --root $out --id $id --profile tools/v5/profile-v5.json
  if ($LASTEXITCODE -ne 0) { throw "compose failed: $id" }
}
```
- 渲染器需要 `drill-anim/config.json` 端口上的 Vite，自己不会启动。先另开窗口在仓库根目录运行 `node node_modules/vite/bin/vite.js --host 127.0.0.1 --port <app_port> --strictPort`，渲染完关掉。
- 输出目录不能已有同名动作（产物不可覆盖）；中断后换新的 `$out` 重跑。
- 样片：`$out/packages/<id>/v5-toon/light/loop.720.mp4`，复制到 `F:\动作产物\fitness-b6-hark-20261204\<id>.mp4`（第二轮放 `F:\动作产物\fitness-b6-hark-r2-20261204\<id>.mp4`）。
- 回报：分支头提交、每个动作的 mp4 路径、rendererSha256、耗时；有报错原样贴出。

## 帧数
| 动作 | 时长 | 帧数（30 fps） |
|---|---|---|
| h-prone-reverse-snow-angel（第一轮，已出片） | 8 s | 240 |
| h-db-arnold-press（第二轮） | 10 s | 300 |
| 第二轮合计 | 10 s | 300 |

## 看样重点
- **俯卧反向雪天使**：胸和双手一起抬起（约 0.3–1.0 s），胸只抬几厘米、头随胸走、眼看垫子；双臂伸直在垫子上方约 4 cm 画半圆，体侧 → T（约 2.2 s）→ 头顶 Y（3.3–3.8 s 停），原路收回再放下；肘全程伸直；髋和腿不离垫（大腿前侧沙箱离垫约 25 mm，看是否显眼）；Y 位时手是否超出垫子宽度。
- **阿诺德推举**：起始位双哑铃在下巴高度、掌心朝自己，推起时掌心转朝前、肘向两侧打开；重点看起始位屈肘处肘部有无糖纸拧转或夹皮，以及哑铃把手是否在手心。
