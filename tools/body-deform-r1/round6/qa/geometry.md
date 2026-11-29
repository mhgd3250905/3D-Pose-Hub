# R6 几何和骨架体检

正式送检版入口 `4cf13829`、着色器 `87148e41` 使用安装时计算的 `toonN` 着色法线。八个身体网格的原始位置、几何法线、索引和蒙皮权重均与 R5 相同。R6 另给七个网格增加材质特征属性。八个身体网格保持 263,299 个三角，整人含描边的实际绘制由 544,862 降至 523,334，减少 3.95%。

两套姿态、两种拓扑共 15,456 项独立重算，全部通过。与冻结 R5 逐项对照，42 帧的 1,176 行、96 帧的 2,688 行关节明细数据完全一致。实际导出的 18,648,768 个身体点逐字节相同，另测的 138 个姿态中，身体顶点着色器最终输出均为零位移。原轨 661 帧和闭合轨 248 帧的 86 个骨骼世界矩阵逐元素一致。

按仓库的人体版本入口核对实际交付来源。本轮 AF 演员采用交付提交 `cdee0a13d0a9979ae779ed90cd4619441328e6fb` 的 `af-dev-r5-r1` 包，R5 几何基线采用 `042107bfa54c6fc90b6aececbd65ebfa804acbba`。两侧通过交付包各自创建演员，R6 一侧在实际渲染器上安装 `installR6`。建模、动作轨、辅助骨、求解器和拓扑的绑定由 R5 包描述文件及运行时校验。

原 42 帧及留出 96 帧每个姿态都用掌根驱动的独立姿态模式生成 64 个辅助骨。按正式格式写入并解码 Float32。逐帧从两侧实际着色器在硬件蒙皮之前读取已修形的裤面，再按冻结体检口径对八个身体网格共 135,136 点蒙皮。每个 R6 导出的全身姿态文件都会重新送入原 `static_score.py`，独立运行公共及原生两种拓扑并逐项对比 R5 的区域明细、关节极值、失败表、AF 裆部表。位移的哈希相等是附加的来源证明。

盖住身体网格的法线或描边宽度变化可能改变屏幕轮廓。体检另在完整着色器上读取全部 138 个姿态的身体表面，比较最终几何位置。普通区域翻面延用三角面和蒙皮参考法线的几何定义。三角预算分别检查人体八个基网格与实际整人绘制，包括头发、五官和描边。另核对 AF 原轨 661 帧和两圈闭合轨 248 帧全部 86 骨的 4 × 4 世界矩阵。

复核程序用最终离线生成器重建到独立临时目录，确认得到与实际送检相同的形态表 `935e9708` 和布局 `610513cb`。回执记录浏览器实际请求的四个运行文件及其完整 SHA-256。

复测从仓库根运行，`$work` 使用全新目录。机器最多两路桌面渲染，以下采集各套按顺序创建 Chrome 窗口。

```powershell
$qa = "tools/body-deform-r1/round6/qa"
$archive = "F:/PoseHub-v3/audit"
$work = "$archive/body-deform-round6/geometry/recheck"
$fixtures = "$archive/body-deform-round6/geometry/fixtures"
$frozen = "$archive/body-deform-round5/compact-final-normal"
python "$qa/geometry-fixture.py" $fixtures
python "$qa/geometry-capture.py" --fixtures $fixtures --work $work
foreach ($suite in "original","holdout") {
  python "$qa/geometry-score.py" --suite $suite --work $work --frozen-raw $frozen --archive $archive --out "$qa/gates"
}
python "$qa/geometry-report.py" --work $work --frozen-raw $frozen --gates "$qa/gates" --out "$qa/evidence-gates"
```

[完整汇总](evidence-gates/summary.json) · [每帧实测顶点指纹](evidence-gates/frame-geometry.csv) · [42 帧判定](gates/original/summary.json) · [96 帧判定](gates/holdout/summary.json)
