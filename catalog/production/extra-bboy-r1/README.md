# 街舞专项补充训练

本批收录三项本地训练设计。动作规格逐字取自 `drill/neck-relief-r1@13f8d91df2c5bdaa2f099fe3a6543f40867e4b0a`，配方记录原文案与配方路径、规格及其导入模块的 LF SHA-256。中文与英文动作说明、AI 筛选标签已按本库格式整理，当前状态为待人工审核。

| 稳定 ID | 演示及相近动作 | 全周期骨架核验 |
|---|---|---|
| `t-crab-reach` | 从反桌式换成单手与双脚支撑，另一臂经身侧伸过头，左右交替。基础动作是 `h-tabletop`。 | 12 秒、361 个时刻。左右掌心各升 89.74 cm，支撑手与双脚保持原位。 |
| `t-spanish-squat` | 弹力带固定在前方，绕过两膝后侧。靠带后坐并在低位保持。与背靠墙的 `w-wall-sit` 使用不同的支撑。 | 10 秒、301 个时刻。低位保持 4 秒，膝角 86.08°，小腿离竖直 13.67°，髋后移 31 cm。两条带环随小腿走。 |
| `t-plyo-pushup` | 双手离地俯卧撑。两手在各自原位上方腾空、落地屈肘。同库 `h-clap-pushup` 还需要双手向中央靠拢击掌。 | 6 秒、181 个时刻。掌心上升 7.98 cm，两掌间距变化小于 0.01 mm，下放与接地肘角分别为 100°、150°。 |

`t-squat-jump` 源动作着地后伸膝站回，再开始下一跳。候选 `o-squat-jump-stick` 已覆盖这段动作路径，并增加落地短暂停稳的练习。`t-tripod-headstand-prep` 在原分支保留为专项待核。源规格的双脚全程着地，原标准将头手前后距离定在 18 cm，以适应模型头肩比例。现有几何数据只能确认头、手、脚的接触，无法验证颈部与双手各自承受的重量。

## 验证入口

```powershell
node tools/extra-bboy-r1/check.mjs
python tools/action-package-v3/text.py --ids t-crab-reach,t-plyo-pushup,t-spanish-squat
```

配方先用 `training-human-v3-armfix / 0.1.0-r2` 求关节，再由 `tools/extra-neck-roller-r1/v5/render-masters-v5r2.mjs` 将姿态传给 `tools/v5/runtime/model/coach-v3r3-wristfix.glb`。配方 `source.v5` 固定了此入口和可见模型的指纹。显示手部来自 V5 网格。测接触时使用该网格的蒙皮顶点，以垫面上表面为零。通用 armfix 原生手模型上的端点不能替代这个测量。

同一 V5 模型实测，双手离地俯卧撑的 10 个样本中，撑地时左手最低 1.2 mm，右手最低 2.0–2.1 mm。两次起跳时对应为 81.0 mm 和 81.8 mm。蟹式的 10 个样本中，支撑手最低 1.2–2.1 mm，右侧和左侧高举保持时的手部最低点分别为 827.8 mm 和 829.4 mm。其实际关键轨道每侧用 1.5 秒伸出，在高位停 1 秒，再用 1.5 秒收回。此后双手撑地 2 秒才轮到另一侧。

西班牙深蹲的 7 个 V5 样本中，站姿膝角为 176.4°，低位为 86.1°，双脚最低点贴地。三项共 27 个网格样本，求解警告及页面错误均为零。

下列命令在已启动本工作树 Vite 且已配置项目 Playwright 的环境中只采集几何数值。报告目录由调用方指定，三项每次串行执行。

```powershell
$check = 'tools/extra-neck-roller-r1/check.mjs'
$recipes = 'catalog/production/extra-bboy-r1/recipes'
$reports = Join-Path ([IO.Path]::GetTempPath()) 'posehub-extra-bboy-v5'
node $check --recipe "$recipes/t-plyo-pushup.json" --frames 0,30,48,58,59,69,89,148,159,179 --out "$reports/t-plyo-pushup.json"
node $check --recipe "$recipes/t-crab-reach.json" --frames 0,15,59,90,135,180,239,270,315,359 --out "$reports/t-crab-reach.json"
node $check --recipe "$recipes/t-spanish-squat.json" --frames 0,18,78,135,198,258,299 --out "$reports/t-spanish-squat.json"
node tools/extra-bboy-r1/check.mjs $reports
```
