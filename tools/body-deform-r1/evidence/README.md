# 关节几何体检

同一帧的三套数据分别是原始 v3r3（bare）、叠加 r7 和 v3.1 的 v3r3（layers）和候选（candidate）。每次测量使用实际蒙皮、修正形和相应修正层输出的三角网格。输入的坐标单位为米，报告中的接地距离为毫米。每个版本的逐帧数据都在对应目录的 `metrics.json`。

## 看结果

- `joint-comparison-common.csv` 按关节列出三版的中位数、最差值和动作帧。这个表采用相同的原始三角面，优先用于版本比较。候选的每个材质 primitive 都保留了原顶点，工具回读中性姿态逐点校验（限差 2 微米），随后用这些点在候选姿态中的真实位置重建原拓扑。新环线带来的真实改变另见原生网格表。
- `joint-comparison.csv`、`hotspots.csv` 使用各版本实际的全部三角面。排行榜按每个关节、每项指标列出最严重的 5 帧。`hotspots-common.csv` 提供相同采样密度的交叉核对。各极值来自其列明的帧；一行中不同版本的极值可能来自不同动作。采样针对关节极值，中位数同样只描述这些压力样本。
- `heatmap-AF.jpg`、`heatmap-Flare.jpg`、`heatmap-fitness.jpg` 展示相同帧的三组网格热图。单帧较大图片在各版本目录。每幅为正交 XY 投影，以 Z 深度排序绘制。灰蓝表示边长保持，红色表示边长至少翻倍或减半、出现翻面或新增自交。被遮挡部位的情况计入数值。此图用于定位几何失真，外观请配合原色预览。
- `acceptance-frames.csv` 含指定姿态的裤裆局部指标、手掌方向和手掌/鞋到平面的距离。`floor-contact.csv` 给出全部压力帧左右手（含手指）与完整鞋的最低点，以及落在地面以下超过 1 mm 的顶点比例。`selectedAsSupportExtreme` 仅标记选帧器明确选中的左右腕承重极值。

`surface-drift.csv` 逐点对齐三个版本保留下来的原网格顶点，以旧双层修正的表面为参考。逐关节报告裸模或候选在同帧上偏离该参考的距离中位数、第 95 百分位、最大值，以及沿参考顶点面积加权法线的位移第 5、95 百分位。负值为向内，正值为向外。这些数字用于判断裆部、腰和关节轮廓偏离已知外观的程度。

## 指标口径

**关节范围。** 在中性姿态固定球形或带状邻域，随后始终追踪同一组顶点。髋、肩、肘、膝、腕的半径分别为 145、125、85、105、58 mm。另有前臂中段、下躯干、裤裆中央三个区域。完全落在邻域内的面和边参与当地统计；一对相交面中只要有一面位于当地就计入，因此各区数量不能相加。

**体积。** 对局部有向三角面沿每个有序边界环补一个质心扇形盖，计算封闭表面的有向体积绝对值。`volumeRatio` 为姿态体积除以中性体积，1 表示维持、1.2 表示扩大 20%。`volumeLossPct` 只统计下降。区域边界非流形、绕序冲突或静止体积近零时，`volumeMethod` 标记为凸包代理。强折叠、多个衣物表面或跨关节的截取边界都会影响结果；此量描述局部网格围住的体积，不等同于人体软组织体积。大于 1 的程度和大幅丢失都应结合热图检查。

**边长和法线。** 计算每条有效边的长度比，报告最小值、第 1 百分位、第 99 百分位和最大值。用各顶点的四槽骨权重把静止面法线经骨旋转输运到姿态空间，与实际变形三角形的几何法线比较，点积小于零计作翻面。退化面单列，百分比分母为法线可比较的面。几何内核也支持区域刚体拟合作为无骨数据时的近似，三个正式版本均使用骨变换。

**穿插。** 以绑定姿态的三角形质心 Morton 排序建立平衡包围盒树，每帧用实际三角形边界重新计算各节点包围盒。可能相交的非相邻三角形再做平面切线区间检测；共面的三角形用二维分离轴检测有面积的重叠。跳过共享静止位置顶点的面、退化面和单纯点/边接触。所有材质间关系均参与。记录姿态总对数、静止时未出现的面索引对数，以及受新增相交影响的去重面百分比。静止已经相交的同一对面，姿态下继续相交时只进入总数，穿插严重程度的变化不能由新增数量概括。此检测报告边界相交，不测嵌套封闭体的穿入深度。

长度容差固定为静止包围盒最大跨度的 `2×10⁻⁷`（本模型约 0.345 微米），抑制 float32 蒙皮导出的量化噪声。全身仅做刚体旋转平移并重存 float32，仍可能出现约 1 对边界个案。零星差异需配合热图与其他指标判断。

**扭转截面。** 在中性姿态沿前臂轴取关节邻域第 25、50、75 百分位的三个切面，把被切中网格边的插值点固定在其原材质位置并随变形移动。在每个截面自身的最小二乘平面内计算二维凸包面积，与绑定时的截面面积比较。报告三个有效截面中最小面积比和有效数。`axialProjectedSectionMinRatio` 另列投影到当前前臂轴法平面后的面积比。腕部弯曲时这两个数可以差很多，后者会包括截面倾斜引起的透视收缩。凸包会跨过凹槽，前臂周围的肌肉形状还需检查边长、体积和热图。

**裆部与地面。** 裤裆辅助指标在绑定姿态的 10° 矢状弧分组内选中央布面和左右约 60 mm 的布面，计算沿随骨盆转动的径向，中央相对两侧连弦的内陷/凸出变化。表中给出相对中性姿态的有符号第 90 百分位。两腿摆开也会移动弦端，故此量只能帮忙定位同帧轮廓变化；正负值都不能独立证明局部没有凹坑/凸点。地面取导出坐标系 Y=0。掌向角以静止掌面朝下的皮肤三角形面积矢量为参照，0° 表示此掌面正朝地面。掌向和高度用于定位疑点，不能单独判断承重、接触时间或连续帧的翻腕。完整运动的手腕连续性见单独的时间轨检查。

## 复现

使用 Python 3.11+，需 NumPy、SciPy、Numba 和 Pillow。以下命令从工作树根目录执行，DUMP 是 export-geometry.mjs 生成的本机目录，EVIDENCE 为新输出目录。每次改模型、权重或驱动后先重新导出对应版本。

```sh
python tools/body-deform-r1/geometry_test.py
python tools/body-deform-r1/geometry_test.py --rigid-dump DUMP/bare --out EVIDENCE/rigid-calibration.json
python tools/body-deform-r1/measure.py DUMP/bare EVIDENCE/bare
python tools/body-deform-r1/measure.py DUMP/layers EVIDENCE/layers --reference-topology DUMP/bare
python tools/body-deform-r1/measure.py DUMP/candidate EVIDENCE/candidate
python tools/body-deform-r1/measure.py DUMP/candidate EVIDENCE/candidate-common --reference-topology DUMP/bare --skip-images
python tools/body-deform-r1/summarize.py EVIDENCE --original-vertices EVIDENCE/candidate-common --floor-dumps DUMP/bare DUMP/layers DUMP/candidate
```

SciPy 的 Qhull 接口用于截面凸包与非流形时的体积近似，碰撞内核由 Numba 编译。评估时对照了 Trimesh 的开放曲面体积限制与可选碰撞依赖。本工具直接使用已实际蒙皮的帧，可避免网格加载器自动修复拓扑改变基线。[SciPy（BSD-3-Clause）](https://github.com/scipy/scipy) · [Trimesh（MIT）](https://github.com/mikedh/trimesh)
