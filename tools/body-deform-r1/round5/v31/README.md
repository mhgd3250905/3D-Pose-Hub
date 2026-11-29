# Plan A 裤面修正

本模块复现冻结的 r4 裤面 v3.1 默认造型。先安装 toon-r5 和 r7，再调用 `createV31(rig, renderer)`。每次绘制前先应用动作与骨矩阵，依次调用 `r7.update()` 和 `v31.update()`。探针在 `#include <skinning_vertex>` 之前读取的 `transformed` 是最终绑定空间位置。

**GPU**。按静止姿势和皮肤权重计算左右各一组 vec4，涵盖 39,501 个裤面点，合计 1,264,032 字节。17,875 个点进入 v3.1 修正。着色器在 r7 输出位置上分配两侧大腿扭转，并按髋关节摆角及骨盆权重补偿体积。裤身的 toonN 明暗法线、最终骨骼蒙皮、光照及描边外扩均在 GPU 执行。只克隆裤身与描边材质。所有动作共享绑定数据和着色器。

**高精度目标**。默认 mixed + exact 模式在 CPU 用冻结公式计算 14,842 个点的位置目标和全部 17,875 个活动点的普通描边法线。位置靶点由两侧股骨混合权重及 r7 交集共同定义，包含多骨混合时对舍入敏感的髋部和裆部。其余 3,033 个活动点的最终位置在 GPU 上求解。两张 128 × 140 的 Float32 RGBA 纹理每次更新共上传 573,440 字节，顶点着色器按静态 Int16 槽位读取后执行蒙皮。输入只取当前姿态和运行内的上一帧状态，包内没有逐帧姿态顶点纹理。

手机上，极接近视轴的描边法线经过二维投影和归一化会放大舍入误差。REDMI Turbo 5 Max 在专门复验的 13 帧中，仅用设备着色器计算普通描边法线的最大位置偏差为 0.136219 mm，开启 exact 后为 0.002207 mm。查询参数 `v31Outline=shader` 或第三个参数 `{outline:'shader'}` 可复现原描边对照。`{precision:'none',outline:'shader'}` 复现全 GPU 位置试验，`{precision:'all'}` 可为全部活动点提供高精度位置目标。

**上一帧状态**。r4 的两个旧层共写 Float32 位置缓冲。当本帧 r7 给出的某个分量恰好等于上一帧 v3.1 写出的分量，旧层会取上一帧的输入作为此次基准。此情况依赖实际绘制顺序。history.mjs 根据两层的静态控制范围自动找出相交的 4,901 个点，在按 Float32 精确相等选择基准时复用高精度运算结果。历史值只保存在当前角色内存。

**验证**。桌面 RTX 4080 Laptop 的 WebGL 2 transform feedback 读取绘制阶段的最终裁剪坐标。最初仅用 GPU 求位置时，两处历史相等触发造成 f516、f517 分别偏差 0.128、0.152 mm。增加历史复算后，661 帧的最大误差降至 0.003292 mm，但两套逐区审查仍检测到髋部和裆部各一组新的相交对。最终 mixed + exact 模式的 661 帧最大误差为 0.000961 mm，42+96 姿态两种拓扑共 15,456 项门槛通过。逐帧结果见 round5/evidence 下的 compact-af、compact-original 与 compact-holdout 收据。

**跳帧复验**。从工作树根运行以下命令。依赖本机 Chrome、Python Playwright 和仓库的 Three.js。试验求解器可用 `--wasm PATH` 指定，收据记录实际二进制 SHA-256。

```powershell
python tools/body-deform-r1/round5/v31/tests/seek_check.py --out F:/PoseHub-v3/audit/body-deform-round5/seek-check.json
```

已归档的 tests/seek-result.json 使用 r4 palm 实时驱动与紧凑辅助骨播放对照，校验每姿 22 个绘制对象。新建角色直接进入 f516、回拖再向前、跨区跳转共 17 次，另以新角色直接进入并重复绘制 f517。最终 mixed + exact 默认版的 19 次绘制最高误差 0.000954 mm。该记录覆盖所列姿态、顺序与单一桌面 GPU。

**r7 离屏实验**。experiment/evaluate.py 可把 r7 的 120 次高度迭代和 70 次扩散放入 WebGL 2 浮点纹理，再将回读结果送入演员的 v3.1 层。这里固定使用 GPU 版 v3.1 位置与描边法线，以隔离 r7 的差异。experiment/accurate190.json 记录 184、185、514–517 共六个真实姿态；f517 的历史相等判定偏差导致最高 0.152039 mm。增加独立 CPU 精确 r7 仅供历史比较后，相同六帧最高 0.005901 mm，代价是同帧执行两份求解。对应收据为 experiment/accurate190-shadow.json。正式播放器采用上文的单份 CPU/WASM r7 求解与 GPU 蒙皮。
