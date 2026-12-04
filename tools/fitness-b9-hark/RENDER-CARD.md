# 渲染任务卡：健身动作第八批（Hark，`qua/fitness-b8-hark`）—— V5 样片

## 红线
- 只出样片。不合并、不推 main、不打 tag、不上传媒体、不发布 pack、不切任何指针。
- 不删除 `F:\PoseHub-v3\runs\` 下任何东西。
- 整机同时只跑一个渲染。
- 渲染器用 `tools/neck-relief-r1/v5/render-masters-v5r2.mjs`（main 已有）。
- 身体：配方 model `training-human-v3-armfix 0.1.0-r2`，外观 `coach-v3r3-wristfix`（与 b2–b7 一致，渲染器内置）。
- 双手握槽 v5.grip + v5.grip2 与 b5 `h-db-cuban-press` / b7 `h-db-upright-row` 相同；农夫行走带两只 spec 哑铃，两个弹力带动作不带哑铃，弹力带是 spec `band` 道具。
- 本卡只有 3 个自检过的动作。`h-band-bent-over-row` 的 V5 肘部比 0.809（上拉初段、肘 140°），按 b5 古巴推举（0.813）划船标准放进本卡，mhgd 看样定夺。
- `h-db-bent-over-row`、`h-block-supported-bridge` 两轮修改后未过，已跳过：文件在分支上，**不要渲染**。

## 命令（PowerShell，在本分支头提交上执行）
```powershell
cd <Pose-Hub 工作树>
git fetch origin qua/fitness-b8-hark
git checkout --detach origin/qua/fitness-b8-hark
git status --short --untracked-files=no      # 有输出就停下
$out = 'F:/PoseHub-v3/runs/20261204_fitness-b8-hark'
$ids = 'h-band-overhead-pull-apart','h-band-bent-over-row','h-db-farmer-walk'
foreach ($id in $ids) {
  node tools/neck-relief-r1/v5/render-masters-v5r2.mjs --recipe catalog/production/fitness-b8-hark/recipes/$id.json --root $out --profile tools/v5/profile-v5.json
  if ($LASTEXITCODE -ne 0) { throw "masters failed: $id" }
  python tools/action-package-v3/compose.py --root $out --id $id --profile tools/v5/profile-v5.json
  if ($LASTEXITCODE -ne 0) { throw "compose failed: $id" }
}
```
- 渲染器需要 `drill-anim/config.json` 端口上的 Vite，自己不会启动。先另开窗口在仓库根目录运行 `node node_modules/vite/bin/vite.js --host 127.0.0.1 --port <app_port> --strictPort`，渲染完关掉。
- 输出目录不能已有同名动作（产物不可覆盖）；中断后换新的 `$out` 重跑。
- 样片：`$out/packages/<id>/v5-toon/light/loop.720.mp4`，复制到 `F:\动作产物\fitness-b8-hark-20261204\<id>.mp4`。
- 回报：分支头提交、每个动作的 mp4 路径、rendererSha256、耗时；有报错原样贴出。

## 帧数
| 动作 | 时长 | 帧数（30 fps） |
|---|---|---|
| h-band-overhead-pull-apart | 10 s | 300 |
| h-band-bent-over-row | 10 s | 300 |
| h-db-farmer-walk | 8 s | 240 |
| 合计 | 28 s | 840 |

## 看样重点
- **弹力带过头拉开**：起始双手握带在头顶、手臂伸长；向两侧拉开下放时弹力带从头后经过，不碰头；停顿时手约与头同高、宽 T 字，弹力带在颈后，停 0.5 s；回到头顶。躯干不塌腰、头颈中立，肩不耸。
- **踩带俯身双臂划船**：俯身约 45°、背平、头颈与躯干一线；弹力带从两拳到同侧脚底、两脚底之间一段；划到下肋旁停 0.4 s。重点看上拉初段（约 0.9–1.1 s、3.9–4.1 s，肘 130–150°）肘内侧有无夹皮，以及顶端时弹力带是否擦到膝外侧。
- **双哑铃农夫行走**：原地每秒一步、脚抬约 10 cm 落回原位，骨盆随支撑脚轻移、不侧倾；哑铃稳在体侧不甩；首尾帧相同、循环无跳帧。
