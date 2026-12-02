# Airflare r9f 分块烘焙

这份随动作加载的数据保存 661 个源帧（120 Hz）上 64 个辅助骨的局部位置、旋转、缩放，以及裤装经 r7、v3.1 两层修形后的结果。22 个主骨继续直接取自原动作。跳到任意源帧均可独立还原。

| 运行模式 | 清单 | 清单 SHA-256 |
| --- | --- | --- |
| 冻结 r3 | `assets/af-r9f-r3.json` | `7ba67331d36623ce0fd50818af538961bd475d07d0b1d535df2dfe02c4649e62` |
| 可选掌根 4bd9d3e2 | `assets/af-r9f-palm.json` | `8028a91fd1d4282c40bf359e07fe7c8cec24cb3547366931bd7141f58675b1e2` |

两套驱动分别采集、编码。它们在这条 AF 上产生完全相同的 42,304 组辅助骨变换和三条完整裤面数据流。21 个裤块及一个辅助骨文件共用。掌根模式额外占一个 13,501 字节的清单，记录自己的驱动来源。这一结论仅适用于本条 AF。

| 逐帧原始 Float32 流 | 两个驱动的共同 SHA-256 |
| --- | --- |
| 辅助骨 | `1305e3aab8e245f881e321cb7401526f6f10245d1fce395c645f907b60d9f856` |
| 裤面位置 | `d616ea1b1bf1e9dab5d13b506d0798c36aa505a9c9cf767ce00e5bf972080e21` |
| 裤面普通法线 | `6c7d2ddcc3615041fd3e1a3c18903e7f60aabf2be0d554909b174f929b991ab1` |
| 裤面 toonN 法线 | `46eb1db25c80ffa4aa350448d223c03b7afe81adedca7abb010f4520d48b5d6d` |

## 原修形耗在哪里

同一桌面 Node 进程逐帧测冻结 r3。r7 在 4,909 个焊接点的邻接关系上计算高度与三轴位移，最高分别做 120 次、70 次迭代。v3.1 处理 17,875 个裤点，其中 4,822 个参与体积项。两层还要把修正写回位置和两套法线。661 帧中，两层分别有 585、648 帧产生实际修形。

| 单个源帧的 CPU 阶段 | P50 ms | P95 ms |
| --- | ---: | ---: |
| 原轨道与主骨 | 0.038 | 0.080 |
| 64 辅助骨实时驱动 | 0.043 | 0.093 |
| 实时 r7 | 12.451 | 21.125 |
| 实时 v3.1 | 1.666 | 3.312 |
| 块已就绪后的读取、更新骨和缓冲 | 0.076 | 0.138 |

最后一项仅计 Node 的 `advance(frame)`。本机 Node 读入、校验并解压一个完整块的 P95 为 52.49 ms，这是每块一次的准备时间。移动端帧耗、PSS 和端到端成绩以同轮真机记录为准。[原始统计](capture-check.json)

## 播放与传输

同一个裤网格的 39,501 个顶点中，17,875 个在本动作中发生变化。它们在原缓冲上形成 145 段。每 32 源帧独立编码，播放约 267 ms；末块为 21 帧。块内用时间二阶差分、字节分平面和 Zstandard 压缩。普通法线逐 Float32 位保留，位置和光照法线 `toonN` 采用 GPU 原生有符号归一化 16 位属性。构建时逐项检查这两种属性的静止值可精确表示。

手机的模块 Worker 解压及还原下一块，然后交还可直接复制的 typed array。主线程在目标帧复制 145 段对应的属性，写入 64 个骨变换，并调用原主骨采样函数。GPU 继续执行归一化读取、原线性蒙皮、材质和描边。裤面及其描边共享同一份几何。这个入口不安装实时辅助骨驱动或逐点裤装修形回调。

单模式冷取完整 r3 共 92,552,021 字节，最大文件 5,284,105 字节。一个完整块解码后的三个输出缓冲合计 13,728,000 字节；两个完整块共 26.18 MiB。另有辅助骨、Worker、临时解压区、GLB、浏览器和显存开销，实际进程占用须看 PSS。网络较慢时需提前缓冲压缩块。内存调度和缓存见 [流式播放入口](../stream.mjs)。

```js
import {createBakedBlocks} from './runtime.mjs';

const player = await createBakedBlocks(rig, track, manifest, readBytes);
await player.prepare(frame);
player.advance(frame);
player.releaseExcept([currentChunk.first, nextChunk.first]);
// 卸载模型时释放 Worker 和解码缓存。
player.dispose();
```

先加载与清单相符的模型、卡通材质和描边，再构造 player。`readBytes(file)` 返回对应文件的 Uint8Array 或 ArrayBuffer，可异步。`prepare` 会合并同块请求，`advance` 同步读取已就绪的帧。`releaseExcept` 的参数是要保留的块首帧。审计可用 `loadBakedTrack(rig, track, manifestUrl)` 全预载，然后用同一 `advance` 任意跳帧。

## 精度与复验

描边着色器会归一化普通法线在视平面上的投影。投影长度接近零时，微小的普通法线误差可产生明显轮廓偏移。早期压缩试验在 AF 相机的裤面误差已低于 0.071 mm，但裤描边在 194 帧出现超过 0.1 mm 的点，最差 1.61505 mm。因此本格式在全部 661 帧、全部 39,501 个裤点上逐位还原普通法线，单独量化光照法线。`check-capture.mjs` 同时用七次非顺序跳转检查三条输入流。

独立 GPU 检查分别比较 r3、最终掌根的实时角色与对应的 Worker 分块播放。每个模式每帧 279,948 个顶点（含发型、可见表面及描边），全段各 185,045,628 对。AF 正式相机下，两者的最大距离均为 0.023017 mm，位于第 152 帧裤描边顶点 220。裤面最大 0.022812 mm。22 个原主骨的世界矩阵完全一致。该数值对应被测相机和固定模型。[GPU 核验方法](../audit/README.md) · [r3 全帧 GPU 回执](../evidence/af-baked/r3.json) · [掌根全帧 GPU 回执](../evidence/af-baked/palm.json) · [掌根原始输入核验](palm-capture-check.json)

在工作树根目录运行，使用 Three.js 0.170.0、Node 24.15（含 `module.registerHooks`）、Python 3.14（含 `compression.zstd`）及 NumPy。默认从本地 Git 对象 `1d689bdc08c0a25b7baa1d9f4e918485f5351269:tools/v5/breaking/release/breaking-airflare-r9f.json` 读取 AF，原件 SHA-256 为 `5cdead11b0a3d8614b885350292c6cef121994399c758a322e6bdebd785c1351`。核验脚本也依赖该对象。清单登记 GLB、规则、驱动、描边及修形源文件的指纹。以下脚本写入仓库外的新目录，每份原始采集约 0.95 GB。

```powershell
$bake = 'tools/body-deform-r1/round4/bake'
$out = 'F:/PoseHub-v3/audit/body-deform-round4/rebuild'
foreach ($variant in 'r3','palm') {
    node "$bake/gather.mjs" "$out/$variant-capture" $variant
    python "$bake/blocks.py" --capture "$out/$variant-capture" --out "$out/assets" --name "af-r9f-$variant"
    node "$bake/check-capture.mjs" "$out/assets/af-r9f-$variant.json" "$out/$variant-capture" "$out/$variant-check.json"
}
```
