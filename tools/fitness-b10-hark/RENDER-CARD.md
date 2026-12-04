# 渲染任务卡：健身动作第十批（Hark，`qua/fitness-b10-hark`）—— V5 样片

## 红线
- 只出样片。不合并、不推 main、不打 tag、不上传媒体、不发布 pack、不切任何指针。
- 不删除 `F:\PoseHub-v3\runs\` 下任何东西。
- 整机同时只跑一个渲染。
- 渲染器用 `tools/neck-relief-r1/v5/render-masters-v5r2.mjs`（main 已有）。
- 身体：配方 model `training-human-v3-armfix 0.1.0-r2`，外观 `coach-v3r3-wristfix`（与 b2–b9 一致，渲染器内置）。
- **交标准合成版**：`compose.py` 出的标准 `loop.720.mp4` 直接复制，不换帧、不另编码。
- `h-horse-stance-punch`：无道具；双手是 v5r2 逐帧握拳（`SHAPES.fist`），需要 v5r2 渲染器。
- `h-towel-overhead-side-bend`：双手 v5.grip + v5.grip2（无哑铃），毛巾是 spec `band`（两手握槽中心之间）。
- 本卡只有 2 个自检过的动作。`h-chair-seated-knee-tuck`、`h-db-bent-over-y-raise` 两轮未过（文件在分支上，**不要渲染**）；`h-cossack-prayer-hold` 未做。

## 命令（PowerShell，在本分支头提交上执行）
```powershell
cd <Pose-Hub 工作树>
git fetch origin qua/fitness-b10-hark
git checkout --detach origin/qua/fitness-b10-hark
git status --short --untracked-files=no      # 有输出就停下
$out = 'F:/PoseHub-v3/runs/20261204_fitness-b10-hark'
$ids = 'h-horse-stance-punch','h-towel-overhead-side-bend'
foreach ($id in $ids) {
  node tools/neck-relief-r1/v5/render-masters-v5r2.mjs --recipe catalog/production/fitness-b10-hark/recipes/$id.json --root $out --profile tools/v5/profile-v5.json
  if ($LASTEXITCODE -ne 0) { throw "masters failed: $id" }
  python tools/action-package-v3/compose.py --root $out --id $id --profile tools/v5/profile-v5.json
  if ($LASTEXITCODE -ne 0) { throw "compose failed: $id" }
}
```
- 渲染器需要 `drill-anim/config.json` 端口上的 Vite，自己不会启动。先另开窗口在仓库根目录运行 `node node_modules/vite/bin/vite.js --host 127.0.0.1 --port <app_port> --strictPort`，渲染完关掉。
- 输出目录不能已有同名动作（产物不可覆盖）；中断后换新的 `$out` 重跑。
- 样片：`$out/packages/<id>/v5-toon/light/loop.720.mp4`，原样复制到 `F:\动作产物\fitness-b10-hark-20261204\<id>.mp4`（标准合成版，不换帧、不另编码）。
- 回报：分支头提交、每个动作的 mp4 路径、rendererSha256、耗时；有报错原样贴出。

## 帧数
| 动作 | 时长 | 帧数（30 fps） |
|---|---|---|
| h-horse-stance-punch | 8 s | 240 |
| h-towel-overhead-side-bend | 8.5 s | 255 |
| 合计 | 16.5 s | 495 |

## 看样重点
- **马步交替冲拳**：宽马步全程不动（膝盖对脚尖、不内扣，髋不晃、不转体），双拳收在腰侧；右拳立拳直线冲到胸前、肘基本伸直（约 170°）、停 0.5 s 收回，再换左；重点看出拳停顿处肘内侧夹皮（V5 0.824，按推类标准放进本卡）和收拳时前臂有无糖纸拧（加了 hub elbowTwist 补偿）；拳形是否握实；首尾帧相同。
- **毛巾过头侧屈**：双手宽握毛巾举过头、毛巾拉直、两端在拳里不滑；先向**身体右侧**侧屈约 20° 停 2 s 回正，再向左（2026-12-04 接缝修正：一侧 4.25 s，回正后静止 0.2 s，循环点前后共 0.35 s 静止，255 帧；旧版 240 帧解码接缝 0.322 超 0.25）；髋不动、不转体、不前后倾，头随躯干（颈中立）。请确认侧屈方向（沙箱读数：+Z 滚转＝向身体右侧，与任务说明相反，已按读数做）；毛巾是一根直管（无下垂），看是否自然。
