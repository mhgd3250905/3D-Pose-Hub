# 渲染任务卡：健身动作第十二批（Hark，`qua/fitness-b12-hark`）—— V5 样片

## 状态
**本批暂无可渲染动作**：4 个动作 0 个自检过（相扑硬拉 2 轮未过 V5 0.85，侧弓步 1 轮未过，地板卧推、反向桌面抬髋未开始）。等有动作自检过后再按下面模板补 `$ids` 与帧数表；在此之前**不要渲染**。

## 红线
- 只出样片。不合并、不推 main、不打 tag、不上传媒体、不发布 pack、不切任何指针。
- 不删除 `F:\PoseHub-v3\runs\` 下任何东西。
- 整机同时只跑一个渲染。
- 渲染器用 `tools/neck-relief-r1/v5/render-masters-v5r2.mjs`（main 已有）。
- 身体：配方 model `training-human-v3-armfix 0.1.0-r2`，外观 `coach-v3r3-wristfix`（与 b2–b11 一致，渲染器内置）。
- **交标准合成版**：`compose.py` 出的标准 `loop.720.mp4` 直接复制，不换帧、不另编码。

## 命令模板（PowerShell，在本分支头提交上执行）
```powershell
cd <Pose-Hub 工作树>
git fetch origin qua/fitness-b12-hark
git checkout --detach origin/qua/fitness-b12-hark
git status --short --untracked-files=no      # 有输出就停下
$out = 'F:/PoseHub-v3/runs/20261204_fitness-b12-hark'
$ids = @()   # 暂无自检过的动作
foreach ($id in $ids) {
  node tools/neck-relief-r1/v5/render-masters-v5r2.mjs --recipe catalog/production/fitness-b12-hark/recipes/$id.json --root $out --profile tools/v5/profile-v5.json
  if ($LASTEXITCODE -ne 0) { throw "masters failed: $id" }
  python tools/action-package-v3/compose.py --root $out --id $id --profile tools/v5/profile-v5.json
  if ($LASTEXITCODE -ne 0) { throw "compose failed: $id" }
}
```
- 渲染器需要 `drill-anim/config.json` 端口上的 Vite，自己不会启动。先另开窗口在仓库根目录运行 `node node_modules/vite/bin/vite.js --host 127.0.0.1 --port <app_port> --strictPort`，渲染完关掉。
- 输出目录不能已有同名动作（产物不可覆盖）；中断后换新的 `$out` 重跑。
- 样片：`$out/packages/<id>/v5-toon/light/loop.720.mp4`，原样复制到 `F:\动作产物\fitness-b12-hark-20261204\<id>.mp4`（标准合成版，不换帧、不另编码）。
- 回报：分支头提交、每个动作的 mp4 路径、rendererSha256、耗时；有报错原样贴出。

## 帧数
| 动作 | 时长 | 帧数（30 fps） | 状态 |
|---|---|---|---|
| h-db-sumo-deadlift | 8 s | 240 | 未过，不渲染 |
| h-db-lateral-lunge | 8 s | 240 | 未过，不渲染 |
| h-db-single-arm-floor-press | — | — | 未开始 |
| h-reverse-tabletop-hip-lift | — | — | 未开始 |
| 合计（可渲染） | | 0 | |
