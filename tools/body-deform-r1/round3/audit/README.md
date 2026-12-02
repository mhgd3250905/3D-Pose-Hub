# 留出姿态的几何复测

本轮使用主干定稿 v3r3 叠加 r7、v3.1 作为逐帧参照，冻结的 r2 来自提交 `fc7de58b`。96 个留出帧的输入哈希为 `6aa7df77c3aa35f23b4760c699339fe165a03cca1473446d3485a7832e61df48`。评估器复用[第二轮逐关节定义](../../r2/audit/README.md)，并在评分前检查动作帧与原 42 帧、已有校准帧及专项诊断排除表零重合。

- `joint-frames.csv` 可按动作、帧、关节和检测口径查看定稿与候选实数。每个帧对左右腕分别检验边长 P99 ≤2 倍、局部体积损失 ≤5%、截面积保留 ≥90%。左右髋、肩、肘、膝及腰、中央裤裆共十区，分别检验体积损失、出现新增相交的面占比、翻面百分比均 ≤ 同姿定稿。每帧共 36 项。再对十区的总交面对数、相对静止新增交面对数逐项比较，每帧另有 20 项。所有比较均采用未四舍五入的数值。两个口径独立检验，包括冻结的原始绑定网格拓扑和各版本自己的原生绑定网格。
- `failures.csv` 列出实际超限的姿态、侧别、指标、比较符、上限或下限与双方数值。`hotspots.csv` 按关节、指标和口径列出最坏观察值及姿态。同一帧的两个检测口径可能记录同一处缺陷。
- `af-crotch.csv` 对每个留出 AF 帧的 4,159 个裤裆材质点测量至定稿的 P95 距离及最大距离，同时保留有符号的法向位移。P95 上限为 5 mm。老 42 帧沿用其指定的五个 AF 帧。
- `bone-matrices.csv` 逐帧核对 22 根原始骨的完整世界矩阵。参照和候选均实际执行双层修正。静止和每一姿的 16 项须逐元素一致。`summary.json` 同时保留模型、规则、驱动、动作输入、双层修正、测量代码和原矩阵回执的摘要，可回查所测版本。

从仓库根目录运行下列命令。网格导出和测量缓存位于仓库外，仅收录汇总、逐帧数值和失败位置。重复执行会核对输入与缓存的 SHA-256。要比较另一版模型，使用该版独立的候选输出目录。R3 若根据此留出集修整，应将其同一批 96 帧结果标记为修复复测。

```powershell
$base = 'tools/body-deform-r1'
$root = 'F:/PoseHub-v3/audit/body-deform-round3'
python "$base/round3/audit/run.py" --suite holdout --variant r2 --samples "$base/round3/holdout-samples.json" --work "$root/holdout" --out "$base/round3/evidence/holdout-r2"
```

R3 使用 `--variant r3 --model <GLB> --rules <JSON> --runtime <MJS>`。在相同留出工作目录运行时，定稿的两套已测结果可直接复用。原 42 帧使用 `--suite original --samples tools/body-deform-r1/motion-samples.json`、单独的 `--work` 和 `--out`，可用 `--bare`、`--layers` 指向上一轮原 42 帧的导出目录。可选 `--reviewed-native` 接收第二轮定稿原生 `metrics.json`，收到后会连同已入库的原拓扑定稿数值一起核对哈希、测量程序、动作序列和逐帧双层回执后复用。

```powershell
$r3 = "$base/round3/r3"
$assets = @('--variant','r3','--model',"$r3/assets/coach-v4-candidate-r3.glb",'--rules',"$r3/assets/coach-v4-candidate-r3.rules.json",'--runtime',"$r3/runtime.mjs")
python "$base/round3/audit/run.py" @assets --suite holdout --samples "$base/round3/holdout-samples.json" --bare "$root/holdout/bare" --layers "$root/holdout/layers" --work "$root/holdout" --out "$base/round3/evidence/holdout-r3"
$old = 'F:/PoseHub-v3/audit/body-deform-r1'
python "$base/round3/audit/run.py" @assets --suite original --samples "$base/motion-samples.json" --bare "$old/verified-bare" --layers "$old/verified-layers" --work "$root/original" --out "$base/round3/evidence/original-r3"
```

不重新导出即可从入库的逐关节 CSV 独立回算门槛、超限位置及帧数。右手与裤裆接触的专项核对沿用原始三角面身份，可在 [r2 的配对变化](../evidence/holdout-r2/crotch-f18-contacts.csv) 和 [r3 的配对回执](../evidence/holdout-r3/crotch-f18-contact.json) 中回查。

```powershell
$round3 = 'tools/body-deform-r1/round3'
python "$round3/audit/verify.py" "$round3/evidence/holdout-r2" "$round3/evidence/original-r3" "$round3/evidence/holdout-r3"
```
