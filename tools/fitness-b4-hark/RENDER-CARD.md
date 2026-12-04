# 渲染任务卡：健身动作第四批（Hark，`qua/fitness-b4-hark`）—— V5 样片

## 红线
- 只出样片。不合并、不推 main、不打 tag、不上传媒体、不发布 pack、不切任何指针。
- 不删除 `F:\PoseHub-v3\runs\` 下任何东西。
- 整机同时只跑一个渲染。
- 渲染器用 `tools/neck-relief-r1/v5/render-masters-v5r2.mjs`（main 已有；与本分支 `tools/fitness-b4-hark/v5/v5r2-ext.js` 同一份扩展）。h-db-waiter-march 不带 `v5r2`，带 `v5.grip`（右手包握把，同 deltoids-B-lfx2 / h-suitcase-march-lfx1），同一渲染器照跑。
- 身体：配方 model `training-human-v3-armfix 0.1.0-r2`，外观 `coach-v3r3-wristfix`（与 b2/b3 一致，render-masters-v5r2.mjs 内置）。
- `h-side-plank-reach-through-straight`（侧桥穿手转体直臂版）**不渲染**：沙箱自检未过（上臂压进胸口 37.5 mm），等开哥定方案。

## 命令（PowerShell，在本分支头提交上执行）
```powershell
cd <Pose-Hub 工作树>
git fetch origin qua/fitness-b4-hark
git checkout --detach origin/qua/fitness-b4-hark
git status --short --untracked-files=no      # 有输出就停下
$out = 'F:/PoseHub-v3/runs/20261204_fitness-b4-hark'
$ids = 'h-db-waiter-march'
foreach ($id in $ids) {
  node tools/neck-relief-r1/v5/render-masters-v5r2.mjs --recipe catalog/production/fitness-b4-hark/recipes/$id.json --root $out --profile tools/v5/profile-v5.json
  if ($LASTEXITCODE -ne 0) { throw "masters failed: $id" }
  python tools/action-package-v3/compose.py --root $out --id $id --profile tools/v5/profile-v5.json
  if ($LASTEXITCODE -ne 0) { throw "compose failed: $id" }
}
```
- 渲染器需要 `drill-anim/config.json` 端口上的 Vite，自己不会启动。先另开窗口在仓库根目录运行 `node node_modules/vite/bin/vite.js --host 127.0.0.1 --port <app_port> --strictPort`，渲染完关掉。
- 输出目录不能已有同名动作（产物不可覆盖）；中断后换新的 `$out` 重跑。
- 样片：`$out/packages/<id>/v5-toon/light/loop.720.mp4`，复制到 `F:\动作产物\fitness-b4-hark-20261204\<id>.mp4`。
- 回报：分支头提交、每个动作的 mp4 路径、rendererSha256、耗时；有报错原样贴出。

## 帧数
| 动作 | 时长 | 帧数（30 fps） |
|---|---|---|
| h-db-waiter-march | 8 s | 240 |

## 看样重点
- 单手过头托哑铃原地踏步：右手直臂举在头顶，手腕在肩膀正上方，手肘伸直不弯；中立握（掌心朝头），哑铃握把前后向，全程水平、不晃；手指包住握把（不穿进拳头，哑铃片不碰手）；左右膝盖轮流抬到屁股高（大腿水平、小腿垂直），2 秒抬 2 秒放；身体随支撑脚平移约 3 cm 但不侧倾；支撑脚整只踩地不动；正前偏 30° 机位（持铃侧），看哑铃顶端和影子是否在画面里。
