# 颈肩训练与泡沫轴练习

这批收录 10 项徒手颈肩动作和 8 项使用泡沫轴与地垫的练习（臀部、大腿内侧两项于 2026-12-02 补收）。配方记录原始规格、选定修订、渲染工具和 LF 规范化 SHA-256，来源提交为 `drill/neck-relief-r1@13f8d91df2c5bdaa2f099fe3a6543f40867e4b0a`。双语说明与标签仍待人工审核。[动作分组和 ID](family.json) · [配方](recipes) · [版本台账](../../../docs/version-ledger.md)

| 分组 | 稳定 ID | 示范内容 |
| --- | --- | --- |
| 站姿颈部伸展 | `t-standing-levator-stretch`、`t-standing-scalene-stretch`、`t-standing-neck-extensor-stretch` | 分别示范转脸后低头、侧倾、正向低头。前两项示范右侧，两侧可分开练。 |
| 站姿控制与抗阻 | `t-standing-chin-tuck`、`t-standing-shrug-release`、`t-standing-neck-isometric` | 分别练习下巴水平后收、耸肩后下沉、用手从前后及两侧给头部轻阻力。 |
| 垫上颈肩训练 | `t-supine-chin-tuck-head-lift`、`t-supine-head-rotation`、`t-prone-y-raise`、`t-quadruped-neck-control` | 仰卧收下巴后抬头、仰卧左右转头、俯卧 Y 字抬臂、四点支撑低头及回正。仰卧转头从右侧开始，每侧转出并回正计一次。 |
| 下肢泡沫轴 | `t-roll-quads`、`t-roll-hamstrings`、`t-roll-lateral-thigh` | 分别滚动大腿前面、后面、外侧的肌肉。外侧采用下方前臂和上方脚支撑，示范左侧，可分侧练习。 |
| 下肢泡沫轴（补收） | `t-roll-glutes`、`t-roll-adductors` | 臀部：坐在横放的泡沫轴上，4 字搭腿、身体偏向搭腿侧，示范左侧。大腿内侧：俯卧前臂撑，一腿蛙式搭在纵放的泡沫轴上、另一膝跪垫，示范右侧。两项按皮肤接触闭式摆放（`drill-anim/lib/foam-roller-place-r1.mjs`），来源 `drill/neck-relief-r1@25eec08d`（备份 `backup/local-20261202/drill/neck-relief-r1-final`），待人工审核。 |
| 上身泡沫轴 | `t-roll-upper-back`、`t-roll-lats`、`t-roll-chest-opener` | 分别以横放泡沫轴滚动上背、侧卧滚动腋后下方的背阔肌区域、纵放泡沫轴托住背部及头部做双臂开合。背阔肌动作示范左侧。 |

## 既有运动证据

原分支的 V5 几何记录在 30 fps 时间轴上每三帧取一次样，共有 2,100 个时刻、187 项数值检查通过。12 项直接沿用原规格，对应 1,680 个既有采样时刻。原批次检查表中 `doc` 指向上述来源提交内的原说明。原工作树的 `output/neck-relief` 保留这些逐项 `.check.json`、`.precision.json` 以及颈肩概览、四向手抵和泡沫轴分镜图。原稿曾以耸肩中腕部、俯卧 Y 抬臂中腿部、四点跪姿中上身约束、滚大腿后侧中手臂达到求解范围边缘提示过姿势。四点支撑的手脚固定点漂移为 0 mm，头部活动约 35°；滚大腿后侧的双掌保持原位，接触面覆盖约 22 cm 滚动行程。

## 四项接触修订

四个 `-r2.js` 各自保留原动作 ID。以选定配方求解 armfix 骨架，加载 `tools/v5/runtime/model/coach-v3r3-wristfix.glb`，逐帧运行 V5 姿态传递与腕部修正。接触距离从蒙皮顶点测量，零点为地垫可见上表面或泡沫轴胶囊表面。负值表示网格压入。每个循环末尾的复位姿态也测了一次。

| 动作 | 实际修改 | 30 fps 全循环数据 |
| --- | --- | --- |
| 俯卧 Y 字抬臂 | 俯卧躯干下移 7.7 mm，让放下的双手靠近垫面。 | 241 个时刻。左手最低 0.77 mm，右手最低 0.72 mm，抬起后分别为 84.73、84.64 mm。躯干离垫 0.35 至 1.28 mm。 |
| 泡沫轴滚压上背 | 垫面抬高 6 mm，使垫底置于地面，双脚与轴端支撑高度协调。 | 361 个时刻。双脚与垫面距离均约 0 mm，上背到轴面为 −2.64 至 +3.76 mm。 |
| 仰卧泡沫轴开胸 | 垫面抬高 6 mm，并将胸椎目标的上移量从 8 mm 调至 4.5 mm。 | 301 个时刻。双脚距垫面约 0 mm，躯干和后脑到轴面分别为 +0.51、+1.48 mm。 |
| 泡沫轴滚压大腿外侧 | 垫面抬高 6 mm，调整支撑肘和腕的高度。原稿左前臂最深进入垫面 3.35 mm。 | 361 个时刻。左前臂距垫面 −1.09 至 +4.42 mm，左手 −1.59 mm，右脚约 0 mm，左大腿到轴面 −2.27 至 +0.25 mm。 |

共测 1,264 个姿态。 三项泡沫轴动作的首尾骨骼角差小于 0.057°。俯卧 Y 字抬臂首帧的脊椎求解与末帧相差约 0.99°，手脚闭环一致，躯干最低点相差 0.94 mm。检查包括循环闭合与双手落下、抬起两个阶段，结果支持技术候选。几何测量给出距离，实际承重分布需另行评估。原稿的分镜图可供运动方向比对；此批修订的成片及人工观感待验。

## 复查

在仓库根目录运行以下命令，可离线复测上述四项，并校验本批 16 份双语文字。逐帧检查使用 V5 原始网格及腕部修正，在内存中跳过视觉材质处理。

```powershell
node tools/extra-neck-roller-r1/contacts.mjs
$ids = ((Get-ChildItem catalog/production/extra-neck-roller-r1/recipes/*.json).BaseName -join ',')
$env:PYTHONUTF8 = '1'
python tools/action-package-v3/text.py --ids $ids
```

需重跑既有的运动幅度、姿势及关节间距标准时，将本工作树的运行页和 Playwright 配置就绪后，按配方运行专用 V5 检查。下例每三帧抽检一次。当前环境的既有 8848 端口未开放本工作树的模型模块，本次修订的数据取自上面的离线测量。

```powershell
$id = 't-roll-lateral-thigh'
node tools/extra-neck-roller-r1/check.mjs --recipe "catalog/production/extra-neck-roller-r1/recipes/$id.json" --stride 3 --size 128 --out "output/$id.check.json"
python tools/extra-neck-roller-r1/precision.py "output/$id.check.json" --table
```
