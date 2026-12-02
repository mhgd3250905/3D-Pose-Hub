# 教练人体候选的生成与验证

这个实验在保留 22 根原骨局部静止变换、主骨之间的关系、材质顺序、法线与顶点色的基础上，加入 30 根辅助骨和 32 个形态。源模型用顶点色与材质分区着色，本身没有 UV 集。双髋修正由双侧大腿相对骨盆的姿态共同驱动，其他关节采用按骨骼局部旋转分量驱动的曲线。动作轨道照常驱动原骨。

## 复现

在仓库根目录安装项目的 Node 依赖。准备 Blender 4.5.15 和生产动作归档，动作版本由 `motion-inventory.json` 的 SHA-256 核对。下列命令把中间文件放在一个新目录，最后输出 GLB、规则及制作收据。Blender 脚本利用自带的 NumPy 处理权重和切面，在 Blender 网格上创建、回读形态键，并输出原 glTF 属性、骨骼和稀疏形态数据。

```powershell
$tool = 'tools/body-deform-r1'
$work = New-Item -ItemType Directory -Path (Join-Path $env:TEMP ('coach-cal-' + [guid]::NewGuid()))
$out = New-Item -ItemType Directory -Path (Join-Path $work 'assets')
$blender = 'F:/codex-tools/blender-4.5.15-posehub/blender-4.5.15-windows-x64/blender.exe'
node "$tool/candidate-decode.mjs" "$tool/model/coach-v3r3.glb" "$work/source.glb"
node "$tool/candidate-calibrate.mjs" "$work/calibration" F:/PoseHub-v3/runs
$env:OPENBLAS_NUM_THREADS = '2'
& $blender -b --factory-startup -t 2 --python-exit-code 1 --python "$tool/candidate-build.py" -- "$work/source.glb" $out.FullName "$work/calibration"
```

检查随分支附带的模型可运行 `node tools/body-deform-r1/candidate-check.mjs`。它逐顶点比较静止几何，对同一批样本逐根核对原骨世界矩阵，抽查掌、足远端刚性顶点，检查辅助骨实际获得权重及运行时的形态激活。运行时先应用原轨道，再执行 `driver.update()`。跳帧或切动作调用 `driver.update({discontinuity:true})`。toon-r5 使用自定义材质，创建驱动前先装好 toon 和描边，驱动给共享几何的描边同步形态权重。

## 制作范围

每侧髋、肩、肘、膝和腕前后各加一道横截面支撑线。在三角网格的局部半径内切出 3,478 个新顶点，保留原顶点并线性插值新顶点的颜色、法线和权重。原模型 263,299 个三角面，候选 270,255 个。重叠衣片和已有网格边界分别保留，各支撑线的切边数量记录在 `coach-v4-candidate.build.json`。

权重在按坐标焊接的邻接图上平滑，并以原有骨组权重为预算分配辅助骨。每点最多 4 骨。大腿近端、腕肘混合区和手掌受到位置或权重限制。每侧上臂有 3 根滚转辅助骨，大腿有 2 根，前臂远端以 8 等分角展开轴向扭转，腕枢轴另配 2 根弯曲辅助骨。前臂中段保持原骨驱动，近腕处用相邻辅助骨插值。现有动作的手掌、脚板和地面关系可用原轨道原样重播，原轨道自带的穿地仍会保留。

上肢驱动幅度比较了 0.45、0.65 和全幅度三个设定，保留 0.45。42 个测试姿态在原模型拓扑上比较，定稿双层模型的左、右腕最坏体积损失为 29.01% 和 29.33%，候选为 3.58% 和 3.72%。左右腕最小截面面积比从 0.586 和 0.242 提升至 0.923 和 0.934。代价是腕部最坏帧边长比 P99 从 1.91、1.91 升至 2.92、2.82，均出现在 t-prone-t-w 第 132 帧。0.65 幅度时对应边长比为 3.73 和 3.64，全幅度为 5.33 和 4.95。选定幅度的肩部最坏体积损失为 16.33% 和 16.27%，前臂最多损失 0.26%。

20 个解析形态以双骨线性蒙皮弯曲时的径向压缩计算局部补偿。另有 12 个裆部形态从冻结的 r7 和 v3.1 输出中提取。训练仅保留绑定空间的位移与双髋姿态。运行时只求姿态核函数与形态权重，无需逐点执行旧裤装修正。校准姿态包括 AF、Flare、健身以及程序生成的张腿姿态，所有验收 AF 帧前后各 6 帧均排除，其他训练动作排除对应验收帧前后各 3 帧。215 个校准姿态的 12 个主成分解释 99.67% 训练位移能量，连续样本分块的五折验证中，预测位移系数的整体相对均方根误差为 29.5%。这项数值适合说明插值误差，动作验收另见同帧网格测量。

## 实时方案的取舍

**双四元数蒙皮值得对前臂做局部对照试验。** 它可减少线性插值造成的截面压扁。三维姿态的四元数符号需要连续处理，非刚性缩放还需要另一路计算。原论文实现比当时的线性顶点着色器多 7 条指令，现代设备仍需实测帧时。Three r170 的默认 GPU 蒙皮和 CPU 顶点采样均按矩阵加权；改用双四元数需同步 toon、反向描边、深度、阴影、CPU 体检及接触计算，并处理这个 GLB 逆绑定矩阵内的量化缩放。建议把小范围双四元数原型留在此候选之外单独比较。[作者论文与限制](https://users.cs.utah.edu/~ladislav/dq/) · [Three r170 蒙皮源码](https://github.com/mrdoob/three.js/blob/r170/src/renderers/shaders/ShaderChunk/skinning_vertex.glsl.js)

**传统 Delta Mush 更适合离线参考。** 对这张约 27 万三角面的网格，按平均每顶点 6 个邻居、10 次平滑估算，每帧约 830 万次邻点访问，尚需还原局部坐标和法线。Direct Delta Mush 将平滑转为预计算系数，但增加顶点数据和实时矩阵运算，桌面和目标手机均需专门实现及比较。[Direct Delta Mush 原始研究](https://www.ea.com/seed/news/siggraph2019-direct-delta-mush)

候选 GLB 采用稀疏位置和法线形态，22,063,172 字节。Three r170 上传时会展开为浮点二维数组纹理，以 138,614 顶点、32 形态、位置和法线各一个 RGBA32F 纹素计算，原始纹理数据约 135.4 MiB，另有行对齐及 CPU 副本。按材质拆分形态集可降低内存，尤其是只在裤装使用的 12 个 PCA 形态。实际手机峰值内存、帧时和碰撞效果需要单独验收。[Three r170 形态纹理分配](https://github.com/mrdoob/three.js/blob/r170/src/renderers/webgl/WebGLMorphtargets.js)
