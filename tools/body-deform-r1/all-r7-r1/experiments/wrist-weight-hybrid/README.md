# V5 权重与 R6 腕部混合试验

R6 的 GLB 沿用第三轮腕部模型。其底座来自 AF r2-v34 专用页面 `758cacf7` 的 `coach-v3r3.glb`，V5 生产定稿人体则来自 `096d66c7` 的 `coach-v3r3-wristfix.glb`。两条资产链的裤装静止位置、法线、三角索引顺序和共同主骨逆绑定矩阵逐字节一致。39,501 个裤装顶点中，有 9,887 个在 V5 和 AF 的基础人体之间就已使用不同的按骨权重。R6 对 AF 底座的改动落在两块皮肤的 2,350 个腕部顶点。由此排除了裤装布线加密和 R6 裤装修形导致这批基础权重差异。导入记录未保留两条基础权重首次分歧的制作工具。[权重构建取证](weight-build.json) · [AF 固定来源](https://github.com/mhgd3250905/3D-Pose-Hub/blob/758cacf7a397b01a3d06b62b377e505b86f1b5e8/tools/airflare-r2-v34/page/SOURCE.md)

试验模型使用当前 V5 的基础蒙皮，并按档案中的动作选择重映射 V5 裆部静态补丁。独立试验保留了原 R6 的 2,350 个腕带顶点及 64 根腕辅助骨。为复现腕带以外 3,974 个前臂顶点的 V5 蒙皮，模型另携带原 V5 的 16 根腕辅助骨。两套驱动同步读取同一个骨姿。身体现有三角形和 R6 外观表的拓扑对应可沿用。试验入口只消费非 AF 的静态裤装权重。

13 个调参动作逐帧驱动了 3,120 帧，在 55 个观察姿态逐点比较全部 39,501 个裤装顶点，覆盖关闭静态补丁、V5 r2 与两种 r2s 静态配置。裤面相对 V5 的实测最大距离为 0 mm。两套腕辅助骨世界矩阵的最大误差均为 0。手腕表面仍由两套各自的权重在邻接区过渡。替代手网格、撑手接触、关节自交、独立验收集和真机开销待验。此模型仅作为权重对齐的研究产物。[调参回执](tuning-parity.json)

用旧轮次公开的桌式 f42 姿态验证腕部表面。相对旧 AF 双层定稿，309 个右掌根顶点与 R6 逐点相同，仍保留从旧 r3 的 P95 35.52 mm 降到 31.40 mm 的改善。完整右腕的 1,132 点中，1,067 个 R6 腕带顶点逐点一致。腕带以外保留 V5 的顶点导致整区 P95 从 R6 的 30.90 mm 增至 33.92 mm，最大差从 34.78 mm 增至 58.87 mm。此结果未达到保留整腕改善的要求。V5 在这项历史对照的 P95 是 57.52 mm。本次重算逐字节复现旧定稿、旧 r3 与 R6 掌根三份顶点回执，桌式 f42 属于当前 R7 调参集。[腕部顶点回执](tabletop-wrist.json)

在仓库根运行以下命令。`$out` 是已有父目录下的新目录，`$split` 指向冻结的验收划分文件。独立测试会拒绝读取被分到验收集的动作。

```powershell
$experiment = 'tools/body-deform-r1/all-r7-r1/experiments/wrist-weight-hybrid'
node "$experiment/build-weight-candidate.mjs" . "$out"
node "$experiment/verify-tuning.mjs" "$split" "$out/tuning-parity.json"
node "$experiment/verify-tabletop-wrist.mjs" "$split" "$out/tabletop-wrist.json"
```
