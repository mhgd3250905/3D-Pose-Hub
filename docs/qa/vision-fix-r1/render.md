# 下一版正式样片命令

资源版本目标为 r2-v24 之后的下一版。下面的 PowerShell 命令供渲染机使用，从包含本分支提交的 Pose-Hub 仓库根目录运行。每个动作使用已固定源码指纹的配方。每次调用建立新的输出目录，各动作顺序运行。默认生成 1080 × 1080、30 fps 的透明母帧。

```powershell
$ErrorActionPreference = 'Stop'
$recipeRoot = 'catalog/production/vision-fix-r1/recipes'
$runRoot = Join-Path 'F:/PoseHub-v3/runs' ('vision-fix-r1-' + [guid]::NewGuid().ToString('N'))
$r2Actions = @('h-kneeling-thread-needle', 'o-stand-quad', 'h-overhead-triceps-stretch', 'h-supine-bilateral-leg-raise', 'h-db-rdl')
$otherActions = @('t-chair-support-hold', 'h-floor-nordic-hand-reset', 'h-kneeling-instep-stretch')

foreach ($id in $r2Actions) {
    node tools/v5/render-masters-v5-cf2.mjs --recipe "$recipeRoot/$id.json" --root $runRoot --profile tools/v5/profile-v5.json --size 1080 --frames all --crotchfix r2
    if ($LASTEXITCODE -ne 0) { throw "母帧生成失败 $id" }
}
foreach ($id in $otherActions) {
    node tools/v5/render-masters-v5.mjs --recipe "$recipeRoot/$id.json" --root $runRoot --profile tools/v5/profile-v5.json --size 1080 --frames all
    if ($LASTEXITCODE -ne 0) { throw "母帧生成失败 $id" }
}
$sumoRecipe = "$recipeRoot/h-sumo-pry.json"
node tools/v5/render-masters-v5-relaxed-hands-r1.mjs --recipe $sumoRecipe --root $runRoot --profile tools/v5/profile-v5.json --size 1080 --frames all
if ($LASTEXITCODE -ne 0) { throw '相扑深蹲母帧生成失败' }
$switchRecipe = "$recipeRoot/t-straight-arm-side-plank-switch.json"
node tools/flare2-moves-r3/v5/render-masters-v5r2.mjs --recipe $switchRecipe --root $runRoot --profile tools/v5/profile-v5.json --size 1080 --frames all
if ($LASTEXITCODE -ne 0) { throw '侧桥换手母帧生成失败' }
Write-Output $runRoot
```

姿态记录在输出目录的 `masters/<动作 id>/v5-pose.json`，透明母帧在 `masters/<动作 id>/v5-toon/body/`。每项沿用对应归档母版的裆部修正设置。

08 V 撑使用独立的 r2-v24 归档配方。[正式样片命令与母帧目录](08-outline.md#渲染机复现)
