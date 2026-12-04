# 渲染任务卡：健身第二批补位 4 个（Hark，`qua/fitness-b2-hark`）—— V5 样片

## 红线
- 只出样片。不合并、不推 main、不打 tag、不上传媒体、不发布 pack、不切任何指针。
- 不删除 `F:\PoseHub-v3\runs\` 下任何东西。
- 整机同时只跑一个渲染。
- 渲染器用 `tools/neck-relief-r1/v5/render-masters-v5r2.mjs`（main 已有；与本分支 `tools/fitness-b2-hark/v5/v5r2-ext.js` 同一份扩展）。h-prone-scorpion、h-squat-to-stand、h-side-lying-neck-lift 带 `v5r2`（头部 / 手指逐帧数据），不要用不认 `v5r2` 的 `tools/v5/render-masters-v5.mjs`；h-tall-kneeling-hip-hinge 不带 `v5r2`，同一渲染器照跑。
- 身体：配方 model `training-human-v3-armfix 0.1.0-r2`，外观 `coach-v3r3-wristfix`（与 b2/b3 一致，render-masters-v5r2.mjs 内置）。

## 命令（PowerShell，在本分支头提交上执行）
```powershell
cd <Pose-Hub 工作树>
git fetch origin qua/fitness-b2-hark
git checkout --detach origin/qua/fitness-b2-hark
git status --short --untracked-files=no      # 有输出就停下
$out = 'F:/PoseHub-v3/runs/20261204_fitness-b2-hark-extra4'
$ids = 'h-prone-scorpion','h-squat-to-stand','h-tall-kneeling-hip-hinge','h-side-lying-neck-lift'
foreach ($id in $ids) {
  node tools/neck-relief-r1/v5/render-masters-v5r2.mjs --recipe catalog/production/fitness-b2/recipes/$id.json --root $out --profile tools/v5/profile-v5.json
  if ($LASTEXITCODE -ne 0) { throw "masters failed: $id" }
  python tools/action-package-v3/compose.py --root $out --id $id --profile tools/v5/profile-v5.json
  if ($LASTEXITCODE -ne 0) { throw "compose failed: $id" }
}
```
- 渲染器需要 `drill-anim/config.json` 端口上的 Vite，自己不会启动。先另开窗口在仓库根目录运行 `node node_modules/vite/bin/vite.js --host 127.0.0.1 --port <app_port> --strictPort`，渲染完关掉。
- 输出目录不能已有同名动作（产物不可覆盖）；中断后换新的 `$out` 重跑。
- 样片：`$out/packages/<id>/v5-toon/light/loop.720.mp4`，复制到 `F:\动作产物\fitness-b2-hark-extra4-20261204\<id>.mp4`。
- 回报：分支头提交、每个动作的 mp4 路径、rendererSha256、耗时；有报错原样贴出。

## 帧数
| 动作 | 时长 | 帧数（30 fps） |
|---|---|---|
| h-prone-scorpion | 11 s | 330 |
| h-squat-to-stand | 12 s | 360 |
| h-tall-kneeling-hip-hinge | 9 s | 270 |
| h-side-lying-neck-lift | 7 s | 210 |

## 看样重点
- 俯卧蝎子摆腿：双臂 T 字掌心贴地全程不动；右腿一轮、左腿一轮，屈膝约 90° 脚跟领着越过身体，脚落在对侧垫面（髋部高度一侧，够不到 T 字手的位置）停 1 s 原路回；两肩全程压地；摆腿交叠时两条大腿之间看有没有明显穿插（自检约 5–6 mm）；机位后上方斜俯视；T 字手伸出垫子两侧，看是否像手垂到垫子边外。
- 抓脚深蹲到体前屈往返：手指始终勾在鞋头上（不离开、不插进鞋里）；深蹲时脚跟着地、肘在膝内侧、胸口抬起；起身时臀先抬、膝伸到约 162°；正侧机位。
- 跪立髋铰链：膝、小腿、脚背始终贴垫；躯干一条直线前倾到约 45°，臀部不坐向脚跟；顶回时不后仰；正侧机位。
- 侧卧颈侧屈抬头：身体一直线、腿叠放；头起始枕在卷毛巾上（道具用 `foamRoller` 按毛巾尺寸 r 0.068 m、长 0.36 m、毛巾色，props 库无毛巾卷）；抬头到与脊柱成线略高，停 2 s 慢放回，落回时头与毛巾贴合不陷入；上侧手搭在髋/大腿侧，下侧手前伸贴垫；正前机位。
