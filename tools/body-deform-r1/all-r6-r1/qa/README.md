# all-r6-r1 几何与接触判定

逐动作判定以 r2-v39 清单和随包的主轨指纹为准。普通动作使用原成片归档中实际 V5 人体、腕修、地面高度和裆部权重补丁；只有 AF 使用 r7 + v3.1 两层。候选身体取与发布包相同的 R6 GLB，以固定 `palm` 驱动逐帧求解并复现辅助骨 Float32 写入。裤装比较使用真实蒙皮三角形和 AF 层的冻结 CPU 对照，材质/取景对照由渲染说明列出。[逐动作判定](action-qa-summary.json) · [可筛选表格](action-qa.csv) · [八动作裆部对照](crotch-layer-audit.json)

每条正片逐帧检查手掌方向、额外腕滚转及掌面、鞋底穿地。AF 采用轨道的承重标记。普通动作的归档没有力或承重标记，按定稿掌面离地高度与朝向筛查疑似承重。握持替换、Hub 手部和归档手指姿态仍需渲染侧复核；逐动作表的 `blockers` 给出涉及的手。无地面撑掌候选代表该检查无适用帧。AF 首页循环的 248 帧读取与合格条件见同源 r6-r2 的既有回执。[AF 正片与闭环回执](../../af-dev-r6-r2/qa/r9g-playback-evidence.json)

体积、自交和全身入地在首、中、末帧与髋、膝、腕、肩最大转角候选中核查。普通动作优先查四肢转角更大的姿态，发现已失败的几何门槛即结束该动作的几何复算；AF 和八个裆部样例完成全部候选帧。自交使用冻结算法的实际三角相交判定。受保护关节沿用定稿零增量规则，腕部沿用固定阈值。`regionalFailures` 是严格判定失败次数。`higherSignalRegionalRegressions` 单列至少新增一对相交三角形，或体积损失、交面比例、翻面比例至少增加一个百分点的测值。是否能在成片中看到还须同机位看样。

八个样例逐帧回放至候选姿态，比较原版 V5、R6 AF 层关闭、R6 AF 层开启三种裤面。匹配顶点的 P95 以毫米计。原版 V5 既有裆部补丁是静态蒙皮权重，与 AF 两层是不同机制。关闭 AF 层后仍有裤面差异的动作保留在待复核表中，尤其要在极端髋屈曲、夹跨和分腿姿势检查既有轮廓。

从仓库根目录运行。输出使用仓库外的新目录，原始网格占用约数 GiB。输入中的 `source-index.json` 也可用已验的轨道归档索引代替。

```powershell
$pack = 'tools/body-deform-r1/all-r6-r1'
$out = '<仓库外的新目录>'
$ids = @('t-quadruped-backhand-press', 't-seated-straddle-lifts', 't-high-plank-back-kick', 'h-wall-straddle', 'h-sumo-pry', 's-pigeon', 'h-squat', 'h-db-rdl')
New-Item -ItemType Directory -Path $out | Out-Null
python "$pack/qa/prepare-jobs.py" --sources "$pack/source-index.json" --out "$out/mesh-jobs.json" --layer-comparison $ids
node "$pack/qa/capture-mesh.mjs" . "$out/mesh-jobs.json" "$out/mesh-capture"
python "$pack/qa/score-mesh.py" --repo . --capture "$out/mesh-capture" --out "$out/scores" --workers 2 --expected 300 --jobs "$out/mesh-jobs.json" --early-fail
python "$pack/qa/layer-delta.py" --repo . --capture "$out/mesh-capture" --out "$out/crotch-layer-audit.json" $ids
```
