# AF r9g 形变 QA

42 帧原始姿态和 96 帧留出姿态使用冻结夹具复跑，基线模型和 r6 外观与交付包指纹一致。共 15,456 项判定，失败 0。该回执中的逐轨部分使用冻结 r9f。新 r9g 的 661 帧正片及 248 帧闭环由浏览器单独读取交付 ZIP 逐帧核对。[冻结夹具回执](frozen-geometry-42-plus-96.json) · [r9g 播放回执](r9g-playback-evidence.json) · [交付 ZIP 回执](zip-receipt.json)

首页闭环按原公式从 r9g 全轨 f246–493 生成，原 r9f 闭环可逐字节复现。锁定标记与阶段沿用原轨，闭环接缝和承重手检查共六项通过，承重手最大漂移 1.30 mm。[轨道来源与闭环回执](loop-audit.json)

新包 909 帧顺播、闭环接缝、裤装和掌面通过原判定。裤面及描边和同历史的现场驱动对照，最大差小于 0.001 mm。585 次承重手观测的翻掌、超限腕滚转与新增穿地均为 0。

补充跳播判定要求同一帧与连续播放相差不超过 0.1 mm。倒跳 f528→517 时，裤面和描边相差约 0.152 mm，86 根骨骼的矩阵一致。冻结 r9f ZIP 用同一跳转序列复现了相同数值。[逐轨判定与冻结对照](r9g-playback-evidence.json)

从仓库根执行下列命令。`$out` 使用仓库外的新目录。浏览器脚本读取实际 ZIP，逐帧比较样本骨骼、裤面和描边，并使用实际手部网格判定承重时的翻掌、额外腕滚转和新增穿地。

```powershell
$pack = 'tools/body-deform-r1/af-dev-r6-r2'
$out = '<仓库外的新目录>'
New-Item -ItemType Directory -Path $out | Out-Null
python "$pack/qa/rebuild-home-loop.py" --repo . --source "$pack/assets/breaking-airflare-r9g-r5.source.json" --out "$out/loop"
node "$pack/qa/bake-tracks.mjs" --verify
python "$pack/qa/build-package.py" --zip "$out/af-dev-r6-r2.zip"
python "$pack/qa/verify-r9g-playback.py" --zip "$out/af-dev-r6-r2.zip" --work "$out/playback"
```

接入时 AF 宿主需认识 `af-dev-r6-r2`。当前核对的 AF 分支提交 `0187e7b` 仍按 `af-dev-r6-r1` 的精确版本字符串启用 r6。这里的验证环境为桌面 Chrome，手机 WebView 接入及性能待验。[AF 读取器](https://github.com/mhgd3250905/AirFlare-App/blob/0187e7b85b443012be8ba1c8aa254e45616b5254/app/lib/data/af_deformation.dart)
