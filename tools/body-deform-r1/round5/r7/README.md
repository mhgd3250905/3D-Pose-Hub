# r7 裤装求解

r7 从当前骨姿实时计算裤裆及臀缝的抬升。轨道不增加裤面顶点、逐帧控制点或逐姿查表。模型共享一份 94,699 字节的初始拓扑，记有固定的 4,909 个控制点、邻接和 31 个截面。导出器只读取模型绑定姿态。

## 播放入口与数值

正式入口是 `await createR7(rig)`。安装后的 `update()` 在每个目标姿态的主骨更新之后执行，按原裤网格索引写绑定空间 `position`。`r7ControlIndices` 暴露受影响点的只读视图，便于第二层恢复帧间状态。v3.1 接着计算扭转、体积、普通法线和光照法线。GPU 按正式材质和描边绘制。

r7 的正式求解在 CPU 的 WebAssembly SIMD 上执行。第一遍在腿间膜上做 120 次邻域迭代，第二遍将三轴位移在网格上平滑 70 次。每次都依赖上次迭代中相邻点的值。高度判断 `vB > 0` 对接近零的浮点误差敏感，第二层的历史输入判断也可能区分一个 Float32 末位。正式求解保留双精度截面系数、双精度邻域累加、逐次 Float32 回写，并给唯一无邻点保留自身值。截面两端的中心沿用原版先除数量再逐项相加的顺序。WASM 为 7,210 字节，线性内存为 1.3125 MiB。

与冻结 JS 的独立复验涵盖 AF 661 帧、原始 42 姿和留出 96 姿，共 799 姿 × 39,501 点 × XYZ，94,683,897 个 Float32 值逐位相同，且全部有限。独立 r7 最大绑定空间和蒙皮后距离均为零。桌面 Node 在本次复验同时记录到原 JS 的 P50/P95 为 20.70/31.31 ms，WASM 为 7.55/11.32 ms。该计时受本机并发负载影响。整幅画面的验收还包括后续 v3.1 及描边。[r7 逐点回执](checked.json)

| 资产 | SHA-256 |
| --- | --- |
| 正式 WASM | `cbc8454dc7c6b96cb069a042cb4ba5bec0826bfce889eb53f6bf7a181893881e` |
| 静止拓扑 | `405026bb7f5d897fb2ad07f77abd5726f06e375577d090969e4b02782af565d2` |

## 独立 WebGL2 实验

每个控制点占浮点纹理的一个像素。GPU 逐次绘制离屏目标，以上一张纹理作为输入。完整算法的两轮迭代之间另有一次截面合成。190 步模式将两轮迭代交给 GPU，CPU 提供当前姿态的投影和截面输入。混合模式在 CPU 上算好第一轮高度及截面合成，再将三轴平滑交给 GPU。26 阶模式用切比雪夫多项式近似 70 次平滑。完整试验演员每帧回读一次平滑场，执行绑定矩阵的逆变换，沿用第二层和描边的正式绘制方式。

在 RTX 4080 Laptop、Chrome WebGL2 下，22 个有效 AF 源帧各对照冻结 r7 的全部控制点。这里的误差是开关、缩放和限幅后的三维位移。GPU 计时用 `EXT_disjoint_timer_query_webgl2`，计入编排与回读的时间另列。两项均只覆盖内核；其他设备和整帧测量以各自回执为准。

| 试验 | 最大距离 mm | 超过 0.1 mm 的点×帧 | GPU P95 ms | 含一次回读 P95 ms |
| --- | ---: | ---: | ---: | ---: |
| 全部 190 步、Float32 | 0.128456 | 19 | 0.716 | 2.3 |
| 全部 190 步、补偿高低位求和 | 0.002955 | 0 | 0.712 | 2.2 |
| 精确 CPU 高度、GPU 70 次平滑 | 0.0000214 | 0 | 0.273 | 1.5 |
| 精确 CPU 高度、GPU 26 阶近似 | 0.010129 | 0 | 0.108 | 1.1 |

原始 Float32 的 19 个超限点都出现在 f185。该帧的一个高度符号变化会改变 r7 截面的补偿选择。受测 GPU 上对邻点和、乘法与除法余数作高低位补偿降低了误差；移动 GPU 的编译器和精度需要独立验证。完整实验接口为 `await createR7GPU(rig, {gl, mode})`，支持单独 WebGL2 context。若与 Three 共用上下文，宿主应在角色绘制前恢复 Three 的渲染状态。[四种内核的逐帧数据](gpu/desktop.json) · [浏览器实验入口](gpu/index.html)

## 重建

在当前工作树根目录运行。需要 Three.js 0.170.0、含 Zstandard 的 Node 及本地固定 Git 动作对象，CPU 比较器会原样读取该对象。以下编译命令使用 Android NDK 中的 LLVM Clang 和 wasm-ld，仅生成独立 WASM，不需要 Android 系统库。两份 WASM 都从相应 C 文件编译。[LLVM 源码及许可证](https://github.com/llvm/llvm-project) · [WebAssembly SIMD 编译说明](https://emscripten.org/docs/porting/simd.html)

```powershell
$r7Dir = 'tools/body-deform-r1/round5/r7'
node "$r7Dir/build-map.mjs"
$clangBin = Join-Path $env:ANDROID_HOME 'ndk/28.2.13676358/toolchains/llvm/prebuilt/windows-x86_64/bin/clang.exe'
$flags = @('--target=wasm32','-msimd128','-mbulk-memory','-ffreestanding','-O3','-nostdlib')
& $clangBin @flags "$r7Dir/solver.c" '-Wl,--no-entry,--export=field,--export=init,--export=solve,--export-memory,--strip-all' -o "$r7Dir/solver.wasm"
& $clangBin @flags "$r7Dir/gpu/inputs.c" '-Wl,--no-entry,--export=field,--export=init,--export=gpuField,--export=gpuPrepare,--export=gpuFinish,--export-memory,--strip-all' -o "$r7Dir/gpu/inputs.wasm"
$env:R7_COMPARE_STATIC = '1'
node "$r7Dir/compare.mjs"
python "$r7Dir/gpu/check.py" 'F:/PoseHub-v3/audit/body-deform-round5/r7-desktop-gpu.json'
```
