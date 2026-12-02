# 第五轮几何复验

`compact_check.py` 在两个独立的 Three.js 实例上加载同一个冻结掌根 GLB。参照侧运行原始双层和掌根实时驱动。A 侧从正式 `installCompact`、`loadCompactTrack` 入口运行压缩辅助骨、r7 和 v3.1。每次采集前后核对运行文件的 SHA-256。

**AF 全片。** 逐帧运行 120 Hz 动作的 661 个源帧，在 640 × 640 的固定机位以 WebGL 2 transform feedback 读取全部 22 次实际绘制。两边每帧各 279,948 点，共 185,045,628 对顶点。结果含头发、五官、衣服、皮肤和所有描边，反投影后的相机空间欧氏距离以毫米计。每帧还比较 22 个主骨、64 个辅助骨的全套 4 × 4 世界矩阵。辅助骨记录 Float32 的实际往返误差。

**42 + 96 静态。** 保留两套原帧序。每个孤立姿态用 `discontinuity:true` 重新求得姿态，A 侧 64 骨按正式旁文件的位置、旋转、缩放顺序逐个 Float32 往返。裤面读取实际着色器在 `skinning_vertex` 之前的绑定空间位置，包括纹理形态修正。随后两边全部 135,136 个点均调用原体检使用的 Three.js `getVertexPosition` 和相同的世界矩阵。每个姿态另外记录 86 骨用于法线运输。

Toon 在上色时对头、颈加权的部分脸面顶点执行鼻唇平滑，原静态体检使用原始 GLB。程序仅在这组皮肤点的 A 与 R4 坐标逐位相等、全部权重都属于完全一致的头颈主骨时，才同时转回未上色的对应坐标。转换后要求 R4 所有 135,136 点逐位等于已冻结的 R4 几何。AF 的真实可见绘制保留了 Toon 鼻唇平滑。

几何评分调用原 `geometry.py`、`measure.py` 和 R2/R3 比较器，同时运行公共、原生两种拓扑。每一拓扑每帧有 36 个关节指标及 20 个原始接触对指标。定稿保护项用完整精度逐项比较，腕部沿用阈值，另查原 AF 指定 5 帧和留出 AF 16 帧的 4,159 个裆部点。[关节完整表](../evidence/compact-original/joint-frames.csv) · [留出集完整表](../evidence/compact-holdout/joint-frames.csv) · [AF 逐帧回执](../evidence/compact-af.json)

复测从仓库根运行。示例为原 42 帧。留出集改用 `--suite holdout`，并把 `--bare`、`--approved` 改为 `body-deform-round3/holdout/bare`、`body-deform-round3/holdout/layers`。

```powershell
$r = "tools/body-deform-r1/round5"
$s = "original"
$archive = "F:/PoseHub-v3/audit"
$work = "$archive/new-round5-check/$s"
python "$r/audit/compact_check.py" --suite af --out "$r/evidence/compact-af.json"
python "$r/audit/compact_check.py" --suite $s --raw "$work/raw" --out "$work/raw/capture.json"
python "$r/audit/static_score.py" --suite $s --raw "$work/raw" --r4 "$archive/body-deform-round4/palm-4bd9d3e2/$s/palm" --bare "$archive/body-deform-r1/verified-bare" --approved "$archive/body-deform-r1/verified-layers" --approved-cache "$archive/body-deform-round3/$s/metrics" --work "$work/measurement" --out "$r/evidence/compact-$s"
python "$r/audit/verify.py"
```

`isolate.py` 和 `isolate_score.py` 是分层定位入口。开发阶段的第一组浮点实现出现了细小体积回退及额外裤面接触。把辅助骨存储、r7、v3.1 单独替换，定位到 AF f178 的两片裤装三角和 GPU v3.1 路径，另查到上一版 r7 有更小的体积尾差。[原 42 帧诊断回执](../evidence/isolate-original.json)
