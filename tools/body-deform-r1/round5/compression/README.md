# B 方案的实际体积与误差

对 AF r9f 全部 661 帧实测。四个新档中，通过 0.1 mm 上限且体积最小的是 72.26 MiB，最大偏差 0.071621 mm。误差最大的点均在裤子描边。

| 编码 | 完整字节 | MiB | 裤面最大偏差 mm | 含描边最大偏差 mm | 超限帧 |
| --- | ---: | ---: | ---: | ---: | ---: |
| R4 自适应线性关键帧 | 57,659,241 | 54.99 | 0.070101 | 1.615046 | 194 |
| 粗网格残差 | 63,989,008 | 61.02 | 0.156780 | 0.366658 | 648 |
| 中网格残差 | 75,766,865 | 72.26 | 0.067930 | 0.071621 | 0 |
| 绝对法线网格 | 76,671,384 | 73.12 | 0.067930 | 0.073398 | 0 |
| 细网格残差 | 81,394,890 | 77.62 | 0.067529 | 0.067951 | 0 |
| R4 保留完整普通法线 | 92,552,025 | 88.26 | 0.022812 | 0.023017 | 0 |

数据量包括清单、全部裤装数据和辅助骨，包括解码该条轨道所需的所有分块。模型和基础动作与各档共用。四个新档用 R4 掌根实时输出作参照。首行沿用 R4 同一条 AF 的关键帧实验。R4 分别采集的原版和掌根版在 AF 上的三条裤装原始数据流及辅助骨流均逐字节相同，见 [R4 原始流校验](../../round4/bake/README.md)。

每档在同一固定机位、640 × 640 的 Chrome WebGL 2 中，通过 transform feedback 读取 22 次实际绘制的顶点着色器输出，逐帧比较 279,948 个顶点。误差取反投影到相机空间的欧氏距离，因此包含屏幕空间外扩的描边变化。普通法线的小角度误差可能放大描边位移，关键帧档裤面通过而描边超限。原始数据每帧覆盖 39,501 个裤装点，其中 17,875 个点在全片中变化过。

新档把绑定姿态上裤装的修形偏移量量化后再使用原蒙皮矩阵，保留辅助骨 Float32。每 32 帧独立编码，块内做二阶时间差分、字节重排和 Zstd。位置量化间隔分别取绑定空间的 2、3、6 个 SNORM16 单位（细、中、粗），普通法线各分量间隔分别为 2⁻²⁰、2⁻¹⁸、2⁻¹⁴。绝对法线网格使用中档的位置精度，把变动的普通法线分量直接量化至 2⁻¹⁸，并保持未改动分量精确。

复测使用 Python 3.14、NumPy、Playwright、Chrome 和已捕获的 R4 掌根源数据。将下面的 `$tier` 分别设为 `fine`、`balanced`、`coarse`、`lean`。比较工具会校验每个实际压缩分块的 SHA-256。

```powershell
$b = "tools/body-deform-r1/round5"
$capture = "F:/PoseHub-v3/audit/body-deform-round4/palm-4bd9d3e2-capture"
$trial = "F:/PoseHub-v3/audit/body-deform-round5/compression/$tier"
python "$b/compression/pack.py" --capture $capture --tier $tier --out $trial
python "$b/compression/score.py" --assets $trial --out "$b/evidence/compression/$tier.json"
python "$b/compression/curve.py" --old-keyframe "F:/PoseHub-v3/audit/body-deform-round4/first-bake-assets/af-r9f-r3.json"
```

[完整精度、最坏帧及包指纹](../evidence/compression/curve.csv)
