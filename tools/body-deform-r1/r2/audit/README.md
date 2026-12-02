# 第二轮数值审计

使用第一轮固定的 42 个姿态、体积和相交算法，复用第一轮已复核的定稿双层与 r1 数据。关节筛选、法线输运、浮点相交容差和截面积估计见[第一轮方法](../../evidence/README.md)。原拓扑对照逐点匹配顶点，包含未四舍五入的浮点结果。

- `results/joint-frames.csv` 在一张表中按姿态和区域列出定稿、r1 和 r2 的全部指标，`joint-worst.csv` 列出每个指标的最差值及姿态。单独执行 `compare.py` 可在另选的目录重建只有定稿和 r1 的基线表。
- `results/gates.csv` 对每个姿态逐侧独立判定。两腕的第 99 百分位边长比分别须 ≤2.0、各自体积损失须 ≤5%、各自最小截面积比须 ≥0.90。左右髋/肩/肘/膝、腰部和中央裤裆共 10 区的体积损失、新增相交面百分比和翻面百分比逐项与同帧定稿比较。共计 42 × (2 × 3 + 10 × 3) = 1,512 个数值条件。
- 鸽子式 f114 右髋采用实际参考值 5.959234479539443%。5.96% 是该值显示到两位小数的结果。每个计数的原始面索引基于同一原始拓扑。完整总交面对数、相对绑定姿态新增的交面对数、翻面数也保留在逐帧表。跨越多个区域的同一相交对可能在多个区域出现。另以 42 帧 × 10 区 × 2 计数 = 840 项核对原始总交面对数、相对静止新增交面对数是否增加。其结果在两个拓扑回执的 `rawPairCounts` 字段，逐项列出增长位置；同一受影响三角面可能同时接触多个对面。
- `results/af-crotch.csv` 包括 AF 五个指定原轨道帧。每帧比较 4,159 个裤裆对应材质点，报告相对定稿的 P95 偏移和最大偏移、法向位移第 5 和 95 百分位，P95 的上限为 5 mm。局部轮廓须搭配原色同帧图查看。
- `results/bone-matrices.csv` 独立读回 22 根原骨的 4×4 世界矩阵（含缩放）。静止姿态和完整 42 帧共 946 个矩阵、15,136 个双精度元素，逐元素对照同一动作和定稿。导出的 GLB、动作样本和矩阵文件的 SHA-256 可在 `results/summary.json` 或导出回执中复核。
- `results/r2-native.json` 使用候选原生三角形。`results/r2-common.json` 使用原始顶点索引和原始三角面，是几何门禁的输入。`results/native-check.json` 另外重新测量定稿原生网格，逐帧与 r2 的真实三角面比较，以核对固定顶点结果。14 张 r2 热图在 [heat](../evidence/heat/)。

### 鸽子式两种计数的差别

f114 右髋使用相同的 12,854 个三角面。沿用首轮静止绑定参考时，定稿与 r2 都有 766 个面出现新增穿插，即 5.959234479539443%；按各模型原生静止网格检测时，两者也一致，均为 779 个面（6.060370312743115%）。算法剪除共享静止位置顶点的相邻面。修正层在解量化/回写后使 19,859 个静止顶点发生最多 0.000121 mm 的浮点改变，影响少量材质或 UV 接缝的精确重合关系。保留同一姿态顶点、面索引、ROI 和判定容差，仅切换静止接缝邻接表，就复现了从 922 对 / 766 面变为 933 对 / 779 面的全部差别。任务给定的 5.96% 按首轮固定参考验收，两份原生结果单独互相比较。

## 复现

先按本轮导出步骤准备新的 r2 导出目录，其中应包含 `manifest.json`、`main-bone-matrices.json` 和全部 42 个蒙皮位置文件。使用同一套姿态生成基准的中性及双层导出目录。下面的命令从工作树根目录运行，输出目录可换成本机新目录。

```powershell
$audit = 'tools/body-deform-r1/r2/audit'
python "$audit/compare_test.py"
python "$audit/compare.py" F:/PoseHub-v3/audit/body-deform-r2/recheck-baseline
python "$audit/run.py" --rest-dump F:/PoseHub-v3/audit/body-deform-r1/verified-bare --approved-dump F:/PoseHub-v3/audit/body-deform-r1/verified-layers --r2-dump F:/PoseHub-v3/audit/body-deform-r2/verified-r2 --out F:/PoseHub-v3/audit/body-deform-r2/recheck --heat-dir F:/PoseHub-v3/audit/body-deform-r2/recheck-heat
```

数值未达标的姿态仍会完整写入报告。`summary.json` 的 `allGeometryGatesPass` 汇总关节、AF 和主骨矩阵检查，`allGeometryAndRawCountChecksPass` 还要求非腕 840 项原始交面对数全部满足。追查具体姿态和位置可读 `gates.csv` 及 `rawPairCounts.increases`。接地、时间轨连续性及视觉复核各自保留独立回执。
