# fitness-r14 · Pose-Hub 健身动作 r14 第一批（Hark 份，沙盒草稿，2026-12-06）

Hark 沙盒草稿：只出低分辨率预览（480px / 10 fps），只推分支，未上传 R2、未切指针、未合 main。人体 `training-human-v3-armfix/0.1.0-r2`，V5 外观。
未改 `drill-anim/models/current-approved-look.json` pinnedSources、`drill-anim/page/props.js` 与检查工具。配方 `reviewed/releaseEligible=false`。候选来源 `candidates-r14.md`。
每条交付：spec + recipe + v3-text（STYLE r3）+ ai-tags；family 已登记进 `tools/ai-tags/validate.py` CANDIDATE_FAMILIES。语音包（Edge zh-CN-XiaoxiaoNeural +6% / en-US-JennyNeural +4%，technical-passed）不入 Git，在沙盒 `/workspace/work/posehub-fitness/r14/voice-out/packages/<id>/`。

| id | 中文名 | 状态 | coverFrame |
|---|---|---|---|
| h-sit-up | 仰卧起坐（屈膝） | 预览通过 | 60（2.0 s，坐直顶点） |
| h-db-suitcase-deadlift | 单手哑铃侧提硬拉 | 预览通过（见下注） | 63（2.1 s，触地底部） |
| h-plank-jack | 平板开合跳 | 预览通过 | 18（0.6 s，双脚跳开） |

## 检测记录（check-b3，30 fps 采样）
- h-sit-up：8 s 两下；上身先卷后屈髋坐到约 80°；躯体最低点 −0.3～+12 mm（坐起中段屁股最多离垫约 12 mm）；交叉抱胸的前臂/上臂与大腿网格不穿模（最近 −6 mm 间隙）；首尾帧一致；无求解警告。
- h-db-suitcase-deadlift：8 s 两下，右手；右肘全程 173–174°（≥172）；底部膝 62.5°、前倾 66°；铃片最低离地 6 mm、拳头最低 1 mm（视觉为碰地）；手臂与大腿/小腿网格不穿模；双脚无滑移；首尾帧一致；无求解警告。
  注：Hub 固定握铃手型带的哑铃片半径只有约 4 cm，比拳头在把手下方的深度略浅，真正铃片贴地会让指节入地，故底部停在拳头贴地、铃片离地约 6 mm。
- h-plank-jack：4 s 四下；双肘 174°、双膝 175°；骨盆高度全程不变；跳开离地约 3 cm；着地帧脚滑移 ≤1 mm；首尾帧一致。
（手、脚 −4～−6 mm 为垫子 6 mm 厚度的测量基准差，与以往有垫动作一致。）
