# fitness-r14 · Pose-Hub 健身动作 r14（Hark 份，第一批 + 第二批，沙盒草稿，2026-12-06）

Hark 沙盒草稿：只出低分辨率预览（480px / 10 fps），只推分支，未上传 R2、未切指针、未合 main。人体 `training-human-v3-armfix/0.1.0-r2`，V5 外观。
未改 `drill-anim/models/current-approved-look.json` pinnedSources、`drill-anim/page/props.js` 与检查工具。配方 `reviewed/releaseEligible=false`。候选来源 `candidates-r14.md`。
每条交付：spec + recipe + v3-text（STYLE r3）+ ai-tags；family 已登记进 `tools/ai-tags/validate.py` CANDIDATE_FAMILIES。语音包（Edge zh-CN-XiaoxiaoNeural +6% / en-US-JennyNeural +4%，technical-passed）不入 Git，在沙盒 `/workspace/work/posehub-fitness/r14/voice-out/packages/<id>/`。

| id | 中文名 | 状态 | coverFrame |
|---|---|---|---|
| h-sit-up | 仰卧起坐（屈膝） | 预览通过 | 60（2.0 s，坐直顶点） |
| h-db-suitcase-deadlift | 单手哑铃侧提硬拉 | 预览通过（见下注） | 63（2.1 s，触地底部） |
| h-plank-jack | 平板开合跳 | 预览通过 | 18（0.6 s，双脚跳开） |
| h-side-plank-hip-dip | 屈膝侧平板臀部下沉上抬 | 第二批，预览通过（第 1 轮） | 57（1.9 s，沉到底） |

## 检测记录（check-b3，30 fps 采样）
- h-sit-up：8 s 两下；上身先卷后屈髋坐到约 80°；躯体最低点 −0.3～+12 mm（坐起中段屁股最多离垫约 12 mm）；交叉抱胸的前臂/上臂与大腿网格不穿模（最近 −6 mm 间隙）；首尾帧一致；无求解警告。
- h-db-suitcase-deadlift：8 s 两下，右手；右肘全程 173–174°（≥172）；底部膝 62.5°、前倾 66°；铃片最低离地 6 mm、拳头最低 1 mm（视觉为碰地）；手臂与大腿/小腿网格不穿模；双脚无滑移；首尾帧一致；无求解警告。
  注：Hub 固定握铃手型带的哑铃片半径只有约 4 cm，比拳头在把手下方的深度略浅，真正铃片贴地会让指节入地，故底部停在拳头贴地、铃片离地约 6 mm。
- h-plank-jack：4 s 四下；双肘 174°、双膝 175°；骨盆高度全程不变；跳开离地约 3 cm；着地帧脚滑移 ≤1 mm；首尾帧一致。
（手、脚 −4～−6 mm 为垫子 6 mm 厚度的测量基准差，与以往有垫动作一致。）
- h-side-plank-hip-dip（第二批）：8 s 两下，左侧在下。屈膝短杠杆（重试 12-04 直腿版）：顶点姿势即库内 h-short-side-plank-lfx1；闭式解算——左肩固定在原世界点（撑地前臂/手肘/手掌全程 0 mm 漂移），下侧膝盖固定在原世界点（髋-膝距离=大腿长，二分求腰侧屈），下侧踝世界固定，上侧腿保持叠放。骨盆下沉 101 mm（305→204 mm）；最低点躯干离垫 49 mm；上侧大腿与下侧小腿最近间隙 2.9 mm（无穿模）；下侧小腿网格最低 −10.4 mm（垫 6 mm，比垫面低约 4 mm，沿用 h-short-side-plank 原姿势，顶点帧与其一致）；双膝屈 86–88°、撑地肘 82°（前臂撑，无伸直相位）；首尾帧一致；无求解警告。与 h-short-side-plank（静态停留）区别在髋部上下动态。

## 跳过表（第二批）

| id | 中文名 | 原因 | 尝试过的办法 |
|---|---|---|---|
| h-db-plank-drag | 哑铃平板拖拽 | 管线做不出「换手拖回」：Hub 哑铃固定附着在一只手上（recipe-scene 只允许静态 fixedDumbbellsHidden，最多藏一侧），page/props.js 的 attach/follow 也只能定死一只手或固定权重平均，没有中途从右手交到左手的机制；按规则不得改 props.js 与检查工具。 | 逐一核对三条路：① 双手各挂一只哑铃再静态隐藏一只——隐藏不能随时间切换；② 世界坐标哑铃用 follow 取两手平均——支撑手不动时哑铃只走拖拽手一半的距离，和手脱开；③ flat/attach 跟随单一骨骼——只能一只手全程握着。另参 2026-10-20 第 047 批诊断（六角片棱边着地、单手一直握持）与 12-04 qua b6 未入库。可行的替代：改成「单手拖过去再拖回、一侧做完换另一侧」（每侧分开做），需开哥认可动作变体后再做。 |
| h-lateral-lunge | 徒手侧弓步蹲（交替） | 与库内已发布的 h-lateral-step-lunge「侧跨步弓步蹲 / Lateral Step Lunge」是同一个动作（徒手、并脚站立向侧跨步屈膝坐髋、另一腿伸直、蹬回换边、左右交替，r2-v40/main 已有），按 2026-12-05 规则「同一动作只留一条」不新建。 | 制作前按 all-ids.tsv 中英文名与 v3-text 查重时发现（h-lateral-step-lunge：unilateral、startingSide right、rep_alternate、左右各一次算 1 下）；未出 spec/预览。哥萨克蹲 adductors-A、h-skandasana-hold 是另外两条，不受影响。 |
