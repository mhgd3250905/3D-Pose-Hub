# 渲染任务卡：健身动作第九批（Hark，`qua/fitness-b9-hark`）—— V5 样片

## 红线
- 只出样片。不合并、不推 main、不打 tag、不上传媒体、不发布 pack、不切任何指针。
- 不删除 `F:\PoseHub-v3\runs\` 下任何东西。
- 整机同时只跑一个渲染。
- 渲染器用 `tools/neck-relief-r1/v5/render-masters-v5r2.mjs`（main 已有）。
- 身体：配方 model `training-human-v3-armfix 0.1.0-r2`，外观 `coach-v3r3-wristfix`（与 b2–b7 一致，渲染器内置）。
- `h-db-side-bend` 只有右手 v5.grip + 一只 spec 哑铃（同 b8 农夫行走的右手），左手空手；`h-block-deficit-pushup` 无握槽、无哑铃，两块瑜伽砖是 spec `mat`（`block:true`）道具。
- `h-supine-band-march` 无握槽、无哑铃；迷你弹力带是两根 spec `band` 道具（`required: true`，两只脚骨之间），要画出来。
- 本卡 3 个自检过的动作（`h-supine-band-march` 晚间补做，单独一个输出目录，见下）。`h-block-deficit-pushup` 的 V5 肘部比 0.822（下放中段），按推类 0.813 标准放进本卡。
- `h-standing-pyramid-fold`、`t-roll-calves`、`h-db-bent-over-y-raise` 两轮修改后未过，已跳过：文件在分支上，**不要渲染**。`h-towel-slider-reverse-lunge` 沙箱检查页崩溃、未测到读数（文件在分支上，**不要渲染**）。

## 命令（PowerShell，在本分支头提交上执行）
```powershell
cd <Pose-Hub 工作树>
git fetch origin qua/fitness-b9-hark
git checkout --detach origin/qua/fitness-b9-hark
git status --short --untracked-files=no      # 有输出就停下
$out = 'F:/PoseHub-v3/runs/20261204_fitness-b9-hark'
$ids = 'h-db-side-bend','h-block-deficit-pushup'
foreach ($id in $ids) {
  node tools/neck-relief-r1/v5/render-masters-v5r2.mjs --recipe catalog/production/fitness-b9-hark/recipes/$id.json --root $out --profile tools/v5/profile-v5.json
  if ($LASTEXITCODE -ne 0) { throw "masters failed: $id" }
  python tools/action-package-v3/compose.py --root $out --id $id --profile tools/v5/profile-v5.json
  if ($LASTEXITCODE -ne 0) { throw "compose failed: $id" }
}
```
### 补做：仰卧套脚弹力带交替提膝（新输出目录）
```powershell
$out = 'F:/PoseHub-v3/runs/20261204_fitness-b9-hark-band-m1'
$id = 'h-supine-band-march'
node tools/neck-relief-r1/v5/render-masters-v5r2.mjs --recipe catalog/production/fitness-b9-hark/recipes/$id.json --root $out --profile tools/v5/profile-v5.json
if ($LASTEXITCODE -ne 0) { throw "masters failed: $id" }
python tools/action-package-v3/compose.py --root $out --id $id --profile tools/v5/profile-v5.json
if ($LASTEXITCODE -ne 0) { throw "compose failed: $id" }
```
- 渲染器需要 `drill-anim/config.json` 端口上的 Vite，自己不会启动。先另开窗口在仓库根目录运行 `node node_modules/vite/bin/vite.js --host 127.0.0.1 --port <app_port> --strictPort`，渲染完关掉。
- 输出目录不能已有同名动作（产物不可覆盖）；中断后换新的 `$out` 重跑。
- 样片：`$out/packages/<id>/v5-toon/light/loop.720.mp4`，复制到 `F:\动作产物\fitness-b9-hark-20261204\<id>.mp4`。
- 回报：分支头提交、每个动作的 mp4 路径、rendererSha256、耗时；有报错原样贴出。

## 帧数
| 动作 | 时长 | 帧数（30 fps） |
|---|---|---|
| h-db-side-bend | 10 s | 300 |
| h-block-deficit-pushup | 8 s | 240 |
| h-supine-band-march | 8 s | 240 |
| 合计 | 26 s | 780 |

## 看样重点
- **单手哑铃站姿侧屈**：右手握铃垂在体侧，向右侧屈约 20°，哑铃沿右大腿外侧垂直下滑、不碰大腿，停 0.4 s 后回正；髋不动、不转体、不前后倾，头随躯干（颈中立）；左手贴左侧，左手–左大腿很近（0.7 mm）注意是否穿插；首尾帧相同。
- **瑜伽砖深幅俯卧撑**：两块平放瑜伽砖要画出来，手掌平贴砖顶；身体从头到脚跟一条直线，下到肘约 72°、停 0.2 s 再推起；重点看下放中段（肘 110–130°）肘内侧夹皮，以及前臂/手腕有无糖纸拧（加了 elbowTwist 补偿，V5 handTwist 最大 71°）；胸口底部仍在砖面上方约 12 cm，请 mhgd 看深度够不够。
- **仰卧套脚弹力带交替提膝**：两根迷你弹力带要画出来（足弓处连两脚，提膝时从提起的脚斜拉到踩地的脚）；先右后左各提一次膝到约 90/90，停 0.6 s 放回，踩地的脚全程不动、脚跟踩实；手臂伸直放体侧、掌心贴地，头枕地、颈中立；骶骨/背 −4.8 mm、头 4.1 mm 贴地看有无穿垫或悬空；V5 肘部比 0.851 贴着 0.85 线，重点看肘内侧有无夹皮；首尾帧相同。
