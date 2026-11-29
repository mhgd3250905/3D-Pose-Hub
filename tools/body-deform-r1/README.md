# 教练人体关节变形体检

## 当前 AF 开发接入

Air Flare 的新开发使用 **`af-dev-r6-r1`**。包内含 r5 掌根与裤装形变、r6 外观、661 帧教学全轨和 248 帧首页闭环。AF 原生场景已有 r5 播放器，可在其上安装 r6 外观，继续使用原有的小数帧和飞渡混合。[r6 接入指南](af-dev-r6-r1/integration.md) · [r6 包清单](af-dev-r6-r1/manifest.json) · [AF 桌面宿主验证](af-dev-r6-r1/qa/af-host-result.json)

**`af-dev-r5-r1` 是固定兼容对照。** 核对旧宿主、资源指纹及降级到 r5 的行为时，使用同版 r5 包和清单。[r5 包清单](af-dev-r5-r1/manifest.json) · [r5 接入记录](af-dev-r5-r1/integration.md)

## 历史候选与测量范围

第六轮验证了 candidate-r6 的外观与几何。Redmi Chrome 实测的帧间隔 P95 略高于 r5，未达到当轮的严格性能条件。AF 开发接入进度与手机 WebView 待验项见[版本台账](../../docs/version-ledger.md#af-dev)。[第六轮候选结果](round6/RESULTS.md) · [Redmi 测量回执](round6/evidence/redmi-presentation.json)

### 第一至五轮回放与对照

[第五轮体积、逐帧误差与 Redmi 对照](round5/RESULTS.md) · [播放轻量掌根版](af-player.html?model=compact) · [第五轮 SDK / App 接入方案存档](round5/integration.md)

[第四轮 Redmi 实时性能与烘焙结果](round4/RESULTS.md) · [播放烘焙 AF 全片](af-player.html?model=baked) · [查看桌式 f42 掌根](index.html?set=holdout&model=palm&action=h-tabletop&frame=42)

[第三轮留出验证与运行开销](round3/RESULTS.md) · [播放 AF r9f 全片](af-player.html) · [查看新增 96 个姿态](index.html?set=holdout&model=r3)

预览可在同一动作帧切换原始蒙皮、r7 + v3.1 定稿及 candidate-r1、r2、r3。五个模式均用 toon-r5 和 hair-v3r5。三维页可旋转查看原 42 个姿态与新 96 个姿态，同帧对照页可并排看 14 帧的原色或热图。原色图使用相同相机，省略健身器械与运动特效。定稿参照 AF r2-v34 的 `coach-v3r3.glb` 及其两层修正，其他动作的双层模式也启用同一修正，作为对照。

[第二轮替换判定与实测](r2/RESULTS.md) · [并排看样](review.html) · [旋转查看 candidate-r2](index.html?model=r2)

[第一轮验收记录](RESULTS.md) · [第一轮模型](assets/coach-v4-candidate.glb) · [第一轮角度驱动规则](assets/coach-v4-candidate.rules.json) · [第一轮每关节对照 CSV](evidence/joint-comparison.csv) · [相同原三角面的第一轮对照 CSV](evidence/joint-comparison-common.csv) · [全库极值来源](motion-inventory.json)

| 同帧图 | 原色 | 几何热图 |
|---|---|---|
| AF r9f 的 122、178、348、368、426 帧 | [三款身体](evidence/airflare-board.jpg) | [热点](evidence/heatmap-AF.jpg) |
| Flare 的 0、41、62、81、121、161 帧 | [三款身体](evidence/flare-board.jpg) | [热点](evidence/heatmap-Flare.jpg) |
| 哑铃推举、跪姿俯卧撑、深蹲 | [三款身体](evidence/fitness-board.jpg) | [热点](evidence/heatmap-fitness.jpg) |

[全库选帧与接地测量](motion-notes.md) · [Blender 生成和实时成本](candidate-notes.md) · [体检算法与复现](evidence/README.md)

## 本地打开历史三维预览

在仓库根目录运行以下命令。预览支持在 42 个姿态上切换模型、转动镜头和缩放。服务仅监听本机，打开 [本地预览](http://127.0.0.1:8943/) 即可。

```powershell
npm ci --ignore-scripts
node tools/body-deform-r1/verify-reference.mjs
python tools/body-deform-r1/serve.py
```

## 复用第一轮工具体检新候选

本次使用 Node 24、Three.js r170 和 Python 3.14。Python 体检依赖可用 `python -m pip install numpy scipy numba Pillow` 安装。截图使用 Playwright 和 Chrome。已提交的 42 个姿态可独立执行几何测量。只在需要重新从全库选帧时使用生产档案。

以下命令从仓库根目录运行。输出目录使用仓库外的新目录。要测其他候选，将其 GLB、规则和相应驱动放在独立分支的候选入口，同时保留已固定的原体及参考源码。

```powershell
$toolDir = 'tools/body-deform-r1'
$qaDir = 'F:/PoseHub-v3/audit/body-deform-recheck'
node "$toolDir/verify-reference.mjs"
python "$toolDir/geometry_test.py"
node "$toolDir/candidate-check.mjs"
foreach ($variant in 'bare','layers','candidate') {
    node "$toolDir/export-geometry.mjs" $variant "$toolDir/motion-samples.json" "$qaDir/$variant"
    if ($LASTEXITCODE -ne 0) { throw "Export failed for $variant" }
    python "$toolDir/measure.py" "$qaDir/$variant" "$qaDir/evidence/$variant"
    if ($LASTEXITCODE -ne 0) { throw "Audit failed for $variant" }
}
python "$toolDir/measure.py" "$qaDir/layers" "$qaDir/evidence/layers" --reference-topology "$qaDir/bare"
python "$toolDir/measure.py" "$qaDir/candidate" "$qaDir/evidence/candidate-common" --reference-topology "$qaDir/bare" --skip-images
python "$toolDir/summarize.py" "$qaDir/evidence" --original-vertices "$qaDir/evidence/candidate-common" --floor-dumps "$qaDir/bare" "$qaDir/layers" "$qaDir/candidate"
node "$toolDir/motion-contact.mjs" "$qaDir/contact.json"
```

重选极值时，`--catalog` 是 r2-v34 固定 catalog，`--runs` 是包含逐帧 `v5-pose.json` 的生产目录。AF 原轨道可通过 `--af-track` 指定，默认从 catalog 锁定的 Git 对象读取。工具核对动作、规格摘要、帧号和轨道哈希，把原骨局部四元数、骨盆平移和已记录的肩胛偏移保存为输入。含原始制作档案的机器可重新运行下例。

```powershell
python "$toolDir/motion.py" --catalog F:/PoseHub-v3/app-pack/r2-v34/catalog.json --runs F:/PoseHub-v3/runs --out "$qaDir/selection"
```

## 第一轮体检的固定来源与测量范围

身体、r7、v3.1、toon-r5 从 Pose-Hub 提交 `758cacf7a397b01a3d06b62b377e505b86f1b5e8` 的 `tools/airflare-r2-v34/page/` 逐字节提取，发型来自仓库的 `tools/v5/runtime/model/`。五份 SHA-256 由 `verify-reference.mjs` 核对。[生产来源记录](https://github.com/mhgd3250905/3D-Pose-Hub/blob/758cacf7a397b01a3d06b62b377e505b86f1b5e8/tools/airflare-r2-v34/page/SOURCE.md)

网格测量覆盖身体和衣鞋的可见三角面。头发、程序化眉眼、反向描边和舞台特效仅用于原色观察。薄衣与人体固有重叠可能产生交面，表中“新增”使用同一网格自身的静止交面对照。局部体积是截取区域的有向表面封边估计，不能当成人体软组织的物理体积；无法可靠封边时工具标明凸包近似。近地高度以场景世界坐标 y=0 为基准。工具保留负高度及离地距离，所有验收判断都应结合对应帧和摄像机观察。
