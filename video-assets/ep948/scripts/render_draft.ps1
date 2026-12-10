# EP.948 @cause — reproducible DRAFT preview render (pose-solver preview path).
# Draft only: previews the NEW sit-slouch motion on the default body (dark v7 look).
# The FINAL action must be produced through the V6 pipeline (recipes/*.json) on the GPU render box;
# V6-toon fails to compile shaders on this headless box (WebGL VALIDATE_STATUS error), see DELIVERY.md.
#
# Prereqs on the worktree (E:\AII-3D\3D-Pose-Hub-video\ep948-20261210-221410\repo):
#   - node_modules\  (junction to the main checkout's node_modules)
#   - drill-anim\config.json  (copy of config.json, points to local Playwright/Python/ffmpeg)
#   - Vite running on 8848:  node node_modules/vite/bin/vite.js --host 127.0.0.1 --port 8848 --strictPort
# Usage:  pwsh -File video-assets/ep948/scripts/render_draft.ps1

$ErrorActionPreference = "Stop"
$Repo   = Resolve-Path (Join-Path $PSScriptRoot "..\..\..")   # repo/
$Drill  = Join-Path $Repo "drill-anim"
$Out    = Join-Path $Repo "output\draftrender"

function Render-Spec([string]$specName, [string]$id, [string]$frames) {
  $spec = Join-Path $Repo "video-assets\ep948\specs\$specName"
  $base = Join-Path $Out $id
  New-Item -ItemType Directory -Force -Path "$base\fr", "$base\comp" | Out-Null
  Push-Location $Drill
  # 1) spec.js -> spec.json
  node --input-type=module -e "import fs from 'node:fs';import {pathToFileURL} from 'node:url';const m=await import(pathToFileURL(process.argv[1]).href);fs.writeFileSync(process.argv[2],JSON.stringify(m.default));" $spec "$base\spec.json"
  # 2) theme.json (default look)
  node --input-type=module -e "import fs from 'node:fs';import {pathToFileURL} from 'node:url';const {loadTheme}=await import(pathToFileURL(process.argv[1]).href);fs.writeFileSync(process.argv[2],JSON.stringify(loadTheme(process.argv[3]||null)));" (Join-Path $Drill 'lib\config.mjs') "$base\theme.json" ""
  # 3) render keyframes (include -1 = still used for frame placement)
  node lib/render.mjs $spec "$base\fr" 0 1 --frames "-1,$frames" --pr 1.3
  # 4) composite main+glow over the v7 background
  python lib/comp.py "$base\fr" "$base\spec.json" "$base\theme.json" "$base\comp"
  Pop-Location
}

Render-Spec "sit-slouch-A.js" "A" "5,27,84,147,231,312"
Render-Spec "sit-slouch-B.js" "B" "147,231,312"

# 5) assemble named keyframes + contact sheet
python (Join-Path $Repo "video-assets\ep948\scripts\assemble_draft.py")
Write-Host "draft done -> video-assets/ep948/drafts/cause/"
