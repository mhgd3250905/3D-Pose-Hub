# toon-r5 原色与轮廓复核

在固定 640 × 640 画布上逐帧切换定稿和 r2。42 个姿态各取正、侧、背三面，共 126 对无损截图。相机由 22 根原骨取景，逐对核对视图投影矩阵一致。两款模型共用原色着色器、两层裤装修形和发型。预览的 JPEG 来自同批正面 PNG。

定稿着色器按原手骨的权重决定描边粗细。候选的辅助骨改变部分顶点的权重归属，直接沿用这个规则会把部分掌根画粗。`build-outline.mjs` 在定稿和候选上各运行一次冻结的 toon-r5，提取不同顶点原先的 `olW`。预览在 toon-r5 初始化后、第一次绘制前，经 `applyApprovedOutline` 写回这些定稿线宽。集成到其他使用 toon-r5 的页面时应采用相同顺序。

[逐帧相机对照结果](toon-views.csv) 中，交并比是两个前景遮罩的交集除以并集，1 为完全重合。轮廓距离从两边各自取边缘像素，计算到另一边轮廓的最近距离，单位为像素。颜色差异统计共同前景中 RGB 任一通道差值大于 16 的像素。前景取与纯色背景任一通道差值超过 24 的像素。

为判断变化出现在哪里，按原拓扑跟踪每个实际移动超过 1 微米的顶点，取其相邻三角面的全部顶点，将定稿和候选几何分别投影。左右腕各自取屏幕包围框并外扩 5 像素，以包含描边与抗锯齿。表格末两列记录框外的轮廓像素差和颜色差。位置范围另按绑定状态的各顶点到最近腕骨的距离记录。

## 复现

在仓库根目录运行。原色截图通过本目录随附的预览服务读取，Python 需安装 Playwright、Pillow、NumPy、SciPy，使用本机 Chrome。几何目录的来源见[数值审计说明](../audit/README.md)。

```powershell
$tool = 'tools/body-deform-r1'
$frames = 'F:/PoseHub-v3/audit/body-deform-r2/recheck-visual'
node "$tool/r2/build-outline.mjs" "$tool/r2/assets/coach-v4-candidate-r2.glb" "$frames-outline.bin"
# 在另一个终端运行 python tools/body-deform-r1/serve.py
python "$tool/r2/visual-check.py" capture layers --frames $frames
python "$tool/r2/visual-check.py" capture r2 --frames $frames
python "$tool/r2/visual-check.py" compare --frames $frames --table "$frames/metrics.csv" --approved-dump F:/PoseHub-v3/audit/body-deform-r1/verified-layers --r2-dump F:/PoseHub-v3/audit/body-deform-r2/verified-r2
```
