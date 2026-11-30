# V5 原场景试点静帧

左图使用现行 V5 的发布母帧。右图从发布时的配方、模型和 V5 渲染器重放同一帧，仅挂接 r7 外观。六个动作沿用各自的原 V5 裤装 r2 静态权重、镜头、道具、投影和封面裁切。试点内容是定稿外观对照。辅助骨混合试验不参与这些图片。[试点来源和封面帧](../../all-r6-r1/pilots.json)

`render-v5-pilot.mjs` 先核对各动作 `layer-manifest.json` 的 13–20 个渲染输入。归档与 Git 的 LF/CRLF 差异单独记录。坐姿分腿抬腿按成片记录加载 `81e8ce3` 的动作、配方和渲染流程，以及 `d5df52f` 的 toon。旧渲染逻辑在内存载入，GLTFLoader 使用 Vite 页面实际生成的缓存 URL。脚本从 f0 逐帧推进旧解算器、腕部和指节状态，只导出指定母帧。

桥接前后对八个身体网格的实际位置、几何法线、蒙皮索引、权重及三角索引作逐字节核对。另核对指定帧的原始根位置、关节旋转、肩胛、头部和 V5r2 手指参数。外观使用独立的 `toonN` 与表面属性，鞋带描边的改变计入外观。每个对照使用原成片的透明裁切坐标，包括裁切超出画布时的透明补边。[静帧回执](pilot-render.json)

挂接外观之前，仰卧靠墙分腿 f135 进行过一次控制重放。按相同 Chromium 130 与 RTX 4080 LAPTOP GPU 复现原姿态，两张 1080 × 1080 母帧有 1 个像素不同。对照左图仍使用已校验的实际归档母帧。[控制回执](v5-baseline-replay.json)

从工作树调起已隔离的历史 checkout。历史 checkout 的 `drill-anim/config.json` 指向本机 Chromium 与独立 Vite 端口。一次最多启动两路浏览器，历史 checkout 和输出目录分别独立。先按试点清单为六个动作分别运行 `node` 命令，每次传入对应的历史 checkout 与动作 ID。六组静帧齐全后运行 `python` 命令生成比对图。

```powershell
$package = 'tools/body-deform-r1/all-r7-r1'
$previous = 'tools/body-deform-r1/all-r6-r1'
$surface = "$previous/media/_shared/r2-v40/r6/assets/af-r6-surface.zst"
$repoRoot = (Get-Location).Path
$case = 'h-wall-straddle'
node "$package/qa/render-v5-pilot.mjs" --host $historicalCheckout --archive-root $archiveRoot --id $case --pilots "$previous/pilots.json" --out "$freshOutput/stills/$case" --candidate-root $repoRoot --surface-bytes $surface --start-server
python "$package/qa/build-pilot-boards.py" --pilots "$previous/pilots.json" --archive $archiveRoot --candidate "$freshOutput/stills" --out "$freshOutput/boards" --font $fontPath
```
