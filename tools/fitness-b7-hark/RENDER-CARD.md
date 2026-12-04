# 渲染任务卡：健身动作第七批（Hark，`qua/fitness-b7-hark`）—— V5 样片

## 红线
- 只出样片。不合并、不推 main、不打 tag、不上传媒体、不发布 pack、不切任何指针。
- 不删除 `F:\PoseHub-v3\runs\` 下任何东西。
- 整机同时只跑一个渲染。
- 渲染器用 `tools/neck-relief-r1/v5/render-masters-v5r2.mjs`（main 已有）。
- 身体：配方 model `training-human-v3-armfix 0.1.0-r2`，外观 `coach-v3r3-wristfix`（与 b2–b6 一致，渲染器内置）。
- 双哑铃握法与 b5 `h-db-cuban-press` / b6 `h-db-arnold-press` 相同（v5.grip + v5.grip2）。
- 本卡只有 `h-db-upright-row`。它的 V5 肘部比 0.800（上拉中段），按 b5 古巴推举（0.813）标准放进本卡，mhgd 看样定夺。
- `h-db-squat-press` 两轮修改后 V5 肘部比仍未过（架肩 0.754 / 推起 0.783），已跳过：文件在分支上，**不要渲染**。

## 命令（PowerShell，在本分支头提交上执行）
```powershell
cd <Pose-Hub 工作树>
git fetch origin qua/fitness-b7-hark
git checkout --detach origin/qua/fitness-b7-hark
git status --short --untracked-files=no      # 有输出就停下
$out = 'F:/PoseHub-v3/runs/20261204_fitness-b7-hark'
$ids = 'h-db-upright-row'
foreach ($id in $ids) {
  node tools/neck-relief-r1/v5/render-masters-v5r2.mjs --recipe catalog/production/fitness-b7-hark/recipes/$id.json --root $out --profile tools/v5/profile-v5.json
  if ($LASTEXITCODE -ne 0) { throw "masters failed: $id" }
  python tools/action-package-v3/compose.py --root $out --id $id --profile tools/v5/profile-v5.json
  if ($LASTEXITCODE -ne 0) { throw "compose failed: $id" }
}
```
- 渲染器需要 `drill-anim/config.json` 端口上的 Vite，自己不会启动。先另开窗口在仓库根目录运行 `node node_modules/vite/bin/vite.js --host 127.0.0.1 --port <app_port> --strictPort`，渲染完关掉。
- 输出目录不能已有同名动作（产物不可覆盖）；中断后换新的 `$out` 重跑。
- 样片：`$out/packages/<id>/v5-toon/light/loop.720.mp4`，复制到 `F:\动作产物\fitness-b7-hark-20261204\<id>.mp4`。
- 回报：分支头提交、每个动作的 mp4 路径、rendererSha256、耗时；有报错原样贴出。

## 帧数
| 动作 | 时长 | 帧数（30 fps） |
|---|---|---|
| h-db-upright-row | 10 s | 300 |
| 合计 | 10 s | 300 |

## 看样重点
- **哑铃直立划船**：起始直臂（肘约 177°）、哑铃在大腿前；上拉时肘带着往外往上，哑铃贴身体前侧上升；顶端手在胸下、肘略高于手、上臂约水平且不超过肩高，停 0.5 s；放下到肘伸直。躯干不后仰、头颈中立。重点看上拉中段（约 1.0–1.4 s、3.3–3.7 s，肘 115–145°）肘内侧有无夹皮，以及哑铃把手是否在手心、哑铃倾斜（顶端约 33°）是否自然。
