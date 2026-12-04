# 渲染任务卡：健身动作第六批（Hark，`qua/fitness-b6-hark`）—— V5 样片

## 红线
- 只出样片。不合并、不推 main、不打 tag、不上传媒体、不发布 pack、不切任何指针。
- 不删除 `F:\PoseHub-v3\runs\` 下任何东西。
- 整机同时只跑一个渲染。
- 渲染器用 `tools/neck-relief-r1/v5/render-masters-v5r2.mjs`（main 已有）。
- 身体：配方 model `training-human-v3-armfix 0.1.0-r2`，外观 `coach-v3r3-wristfix`（与 b2–b5 一致，渲染器内置）。
- 本卡目前只有 `h-glute-bridge-march` 过了沙箱自检（空手、垫上动作）。其余三个做完后补进本卡。

## 命令（PowerShell，在本分支头提交上执行）
```powershell
cd <Pose-Hub 工作树>
git fetch origin qua/fitness-b6-hark
git checkout --detach origin/qua/fitness-b6-hark
git status --short --untracked-files=no      # 有输出就停下
$out = 'F:/PoseHub-v3/runs/20261204_fitness-b6-hark'
$ids = 'h-glute-bridge-march'
foreach ($id in $ids) {
  node tools/neck-relief-r1/v5/render-masters-v5r2.mjs --recipe catalog/production/fitness-b6-hark/recipes/$id.json --root $out --profile tools/v5/profile-v5.json
  if ($LASTEXITCODE -ne 0) { throw "masters failed: $id" }
  python tools/action-package-v3/compose.py --root $out --id $id --profile tools/v5/profile-v5.json
  if ($LASTEXITCODE -ne 0) { throw "compose failed: $id" }
}
```
- 渲染器需要 `drill-anim/config.json` 端口上的 Vite，自己不会启动。先另开窗口在仓库根目录运行 `node node_modules/vite/bin/vite.js --host 127.0.0.1 --port <app_port> --strictPort`，渲染完关掉。
- 输出目录不能已有同名动作（产物不可覆盖）；中断后换新的 `$out` 重跑。
- 样片：`$out/packages/<id>/v5-toon/light/loop.720.mp4`，复制到 `F:\动作产物\fitness-b6-hark-20261204\<id>.mp4`。
- 回报：分支头提交、每个动作的 mp4 路径、rendererSha256、耗时；有报错原样贴出。

## 帧数
| 动作 | 时长 | 帧数（30 fps） |
|---|---|---|
| h-glute-bridge-march | 8 s | 240 |
| 合计 | 8 s | 240 |

## 看样重点
- **臀桥交替提膝**：桥顶时肩–髋–膝大致一线（沿用 main `h-bridge-march` 桥顶，髋略低于肩膝连线约 11°，看是否要再抬髋）；提膝顶点（约 1.0 s、3.0 s、5.0 s、7.0 s）大腿近竖直、小腿与地面平行、膝约 88°；全程髋高和骨盆不动；支撑脚整个脚掌贴垫不滑（沙箱 1.5 mm、漂移 0）；双臂平放体侧、手掌贴垫；头随胸走。
