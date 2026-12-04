# 渲染任务卡：健身动作第五批（Hark，`qua/fitness-b5-hark`）—— V5 样片

## 红线
- 只出样片。不合并、不推 main、不打 tag、不上传媒体、不发布 pack、不切任何指针。
- 不删除 `F:\PoseHub-v3\runs\` 下任何东西。
- 整机同时只跑一个渲染。
- 渲染器用 `tools/neck-relief-r1/v5/render-masters-v5r2.mjs`（main 已有，支持 `v5.grip` + `v5.grip2`）。
- 身体：配方 model `training-human-v3-armfix 0.1.0-r2`，外观 `coach-v3r3-wristfix`（与 b2–b4 一致，render-masters-v5r2.mjs 内置）。
- 四个都过了沙箱自检。`h-db-cuban-press` 双手握铃（`v5.grip` 右 + `v5.grip2` 左，spec 哑铃各一只），其余三个是空手、垫上动作，同一渲染器照跑。

## 命令（PowerShell，在本分支头提交上执行）
```powershell
cd <Pose-Hub 工作树>
git fetch origin qua/fitness-b5-hark
git checkout --detach origin/qua/fitness-b5-hark
git status --short --untracked-files=no      # 有输出就停下
$out = 'F:/PoseHub-v3/runs/20261204_fitness-b5-hark'
$ids = 'h-db-cuban-press', 'h-camel-pose', 'h-side-lying-oblique-v-up', 'h-cross-legged-sit-to-stand'
foreach ($id in $ids) {
  node tools/neck-relief-r1/v5/render-masters-v5r2.mjs --recipe catalog/production/fitness-b5-hark/recipes/$id.json --root $out --profile tools/v5/profile-v5.json
  if ($LASTEXITCODE -ne 0) { throw "masters failed: $id" }
  python tools/action-package-v3/compose.py --root $out --id $id --profile tools/v5/profile-v5.json
  if ($LASTEXITCODE -ne 0) { throw "compose failed: $id" }
}
```
- 渲染器需要 `drill-anim/config.json` 端口上的 Vite，自己不会启动。先另开窗口在仓库根目录运行 `node node_modules/vite/bin/vite.js --host 127.0.0.1 --port <app_port> --strictPort`，渲染完关掉。
- 输出目录不能已有同名动作（产物不可覆盖）；中断后换新的 `$out` 重跑。
- 样片：`$out/packages/<id>/v5-toon/light/loop.720.mp4`，复制到 `F:\动作产物\fitness-b5-hark-20261204\<id>.mp4`。
- 回报：分支头提交、每个动作的 mp4 路径、rendererSha256、耗时；有报错原样贴出。

## 帧数
| 动作 | 时长 | 帧数（30 fps） |
|---|---|---|
| h-db-cuban-press | 10 s | 300 |
| h-camel-pose | 9 s | 270 |
| h-side-lying-oblique-v-up | 8 s | 240 |
| h-cross-legged-sit-to-stand | 12 s | 360 |
| 合计 | 39 s | 1170 |

## 看样重点
- **哑铃古巴推举**：两手都包住握把（手指不穿进握把、哑铃片不碰手）；垂手时哑铃在大腿前、不碰腿；提肘到肩高时大臂水平、肘 90°、小臂竖直向下（约 2.1 s）；转臂时大臂不掉，小臂经「向前平」转到竖直、掌心朝前（2.3–3.6 s）；推到头顶手臂伸直（约 5.0–5.5 s，肘 ≈173°）；肩前/腋下在 90/90 位有无明显褶皱；身体和脚全程不动。
- **跪姿骆驼式**：膝盖贴垫、脚尖回勾、脚跟立起，脚不动；先推髋再后仰；保持段（3.0–6.0 s）两手掌包住脚跟后侧、手指朝下，手不穿进鞋、不悬空，肘伸直；头随胸走，看中段（约 1.8 s、7.2 s）头是否显得单独后仰；腰部单关节后伸约 43°，看腰背是否有折角。
- **侧卧侧屈 V 字起**（左侧卧，2 次）：r2 起下侧手掌和整条前臂平放垫上贴实（沙箱：手离垫 0.2 mm、前臂 1.2–2.7 mm、不穿垫；上臂躺平时贴垫 −1.3 mm），手全程钉住不动，肘在垫上略转（< 2 cm），肘尖朝头侧、手在胸前；V 顶（1.9–2.5 s、5.9–6.5 s）上身与并拢双腿同时离垫、以下侧髋为支点，髋不离垫也不陷进垫；双腿伸直并拢，看两大腿内侧有无明显互穿（沙箱挤压 ≤9 mm）；上侧手顺体侧伸向脚、不碰大腿；下侧肘在躺平时拧转读数偏大（r2 为 79°，前臂平放掌心向下所致；肘部比 hub 0.92、V5 0.79 均比 r1 好），重点看下侧肘有没有糖纸状变细；躺平时头保持与躯干一线、离垫悬着（颈部中立）。
- **盘腿坐到站起**：盘坐时臀部贴垫、两脚在对侧大腿下、不穿腿；收脚（1.0–2.2 s）时臀部不离垫、脚离垫抬起翻到脚掌；脚踩定后（2.2–10 s）不滑动；交叉蹲起途中（约 3–5 s、7–9 s）看两小腿交叉处挤压（沙箱 ≤10 mm）和裆部；站立（5.6–6.6 s）双膝伸直、双脚交叉（右脚在前偏左）；双手全程前平举，不碰地不碰腿。
