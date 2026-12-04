# 渲染任务卡：健身动作第十一批（Hark，`qua/fitness-b11-hark`）—— V5 样片

## 红线
- 只出样片。不合并、不推 main、不打 tag、不上传媒体、不发布 pack、不切任何指针。
- 不删除 `F:\PoseHub-v3\runs\` 下任何东西。
- 整机同时只跑一个渲染。
- 渲染器用 `tools/neck-relief-r1/v5/render-masters-v5r2.mjs`（main 已有）。
- 身体：配方 model `training-human-v3-armfix 0.1.0-r2`，外观 `coach-v3r3-wristfix`（与 b2–b10 一致，渲染器内置）。
- **交标准合成版**：`compose.py` 出的标准 `loop.720.mp4` 直接复制，不换帧、不另编码。
- 本卡只有自检过的 6 个动作：`h-db-horse-stance-lateral-raise`、`h-db-standing-alternating-front-raise`、`h-horse-stance-twist-reach`、`h-split-stance-overhead-reach`、`h-tall-kneeling-overhead-reach`、`h-half-kneeling-overhead-reach`。跪立 / 半跪双臂上举（余量）都自检过，已加入本卡。

## 命令（PowerShell，在本分支头提交上执行）
```powershell
cd <Pose-Hub 工作树>
git fetch origin qua/fitness-b11-hark
git checkout --detach origin/qua/fitness-b11-hark
git status --short --untracked-files=no      # 有输出就停下
$out = 'F:/PoseHub-v3/runs/20261204_fitness-b11-hark'
$ids = 'h-db-horse-stance-lateral-raise','h-db-standing-alternating-front-raise','h-horse-stance-twist-reach','h-split-stance-overhead-reach','h-tall-kneeling-overhead-reach','h-half-kneeling-overhead-reach'
foreach ($id in $ids) {
  node tools/neck-relief-r1/v5/render-masters-v5r2.mjs --recipe catalog/production/fitness-b11-hark/recipes/$id.json --root $out --profile tools/v5/profile-v5.json
  if ($LASTEXITCODE -ne 0) { throw "masters failed: $id" }
  python tools/action-package-v3/compose.py --root $out --id $id --profile tools/v5/profile-v5.json
  if ($LASTEXITCODE -ne 0) { throw "compose failed: $id" }
}
```
- 渲染器需要 `drill-anim/config.json` 端口上的 Vite，自己不会启动。先另开窗口在仓库根目录运行 `node node_modules/vite/bin/vite.js --host 127.0.0.1 --port <app_port> --strictPort`，渲染完关掉。
- 输出目录不能已有同名动作（产物不可覆盖）；中断后换新的 `$out` 重跑。
- 样片：`$out/packages/<id>/v5-toon/light/loop.720.mp4`，原样复制到 `F:\动作产物\fitness-b11-hark-20261204\<id>.mp4`（标准合成版，不换帧、不另编码）。
- 回报：分支头提交、每个动作的 mp4 路径、rendererSha256、耗时；有报错原样贴出。

## 帧数
| 动作 | 时长 | 帧数（30 fps） |
|---|---|---|
| h-db-horse-stance-lateral-raise | 8 s | 240 |
| h-db-standing-alternating-front-raise | 8 s | 240 |
| h-horse-stance-twist-reach | 10.667 s | 320 |
| h-split-stance-overhead-reach | 10.667 s | 320 |
| h-tall-kneeling-overhead-reach | 10 s | 300 |
| h-half-kneeling-overhead-reach | 10.667 s | 320 |
| 合计 | | 1740 |

## 看样重点
- **马步双哑铃侧平举**：马步全程不动（膝对脚尖、不内扣），双哑铃从体侧稍前方下垂（因马步大腿在手下，起始外展约 24°）直臂侧平举到肩高停 0.5 s；看哑铃起始是否离开大腿、肩高停顿处肘内侧（V5 0.852）、掌心朝下是否自然；首尾帧相同。
- **站姿哑铃交替前平举**：站直，哑铃在大腿前、掌心朝后；右臂直臂前举到肩高停 0.5 s 放下，再换左；躯干不晃；看哑铃与大腿是否贴穿（沙箱离 27 mm）、肩高处肘内侧（V5 0.851）；首尾帧相同。
- **马步前平举转体**：马步不动，双臂前平举、掌心相对，胸段先向**身体右侧**转约 35° 停 1 s 回正，再向左；骨盆、膝、脚不动，头随胸转；请确认转体方向与幅度（推荐机位稍俯视）；首尾帧相同。
- **分腿站双臂上举**：左脚在前分腿站，后脚跟抬起；双臂直臂从前方举过头停 1 s 放下；然后踏步换腿（后脚上步到前脚旁、原前脚后撤），右脚在前再做一次；看踏步换腿是否自然（抬脚 6 cm）、后脚跟抬起、头顶肘内侧（V5 0.852）、不塌腰；首尾帧相同。
- **跪立双臂上举**：垫上跪直，膝与髋同宽、小腿脚背贴垫，夹臀、骨盆中立；双臂从体侧经前平举（停 0.3 s）继续举过头停 1 s 放下；看不塌腰（举过头时是否像在挺肚子）、头顶肘内侧（V5 0.852）、双膝小腿脚背是否全程不动；首尾帧相同。
- **半跪双臂上举**：左膝跪垫、右脚在前半跪，骨盆后倾夹臀；双臂直臂从前方举过头停 1 s 放下；然后右脚退回跪直、左膝抬起左脚上前，换边再做；看踏步换腿是否自然（摆动脚抬得是否过高、膝最小 26°）、骨盆后倾是否看得出、头顶肘内侧（V5 0.852）、跪地膝小腿脚背是否不动；首尾帧相同。
