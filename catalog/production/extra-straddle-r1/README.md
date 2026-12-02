# 分腿坐姿的两种练习

两项均为动作库设计候选。两项都从分腿坐姿开始，区别在于哪一部分移动，以及双手是否承担体重。

| 动作 | 看哪处能分辨 | 制作来源 |
| --- | --- | --- |
| 手撑被动横叉 | 双手撑在固定位置，两个脚跟向外打开，胯随身体重量下沉，再收回。示范的分腿角约从 104° 到 152°。 | [配方](recipes/n-passive-middle-split.json) · [双语说明](../v3-text/n-passive-middle-split.json) · [AI 标签](../../ai-tags/actions/n-passive-middle-split.json) |
| 分腿坐主动前屈 | 分腿角保持约 93°，两脚固定，双手悬空，靠髋部控制上身前倾，再坐直。 | [配方](recipes/n-seated-straddle-active-fold.json) · [双语说明](../v3-text/n-seated-straddle-active-fold.json) · [AI 标签](../../ai-tags/actions/n-seated-straddle-active-fold.json) |

两份 spec、配方、双语说明和技术记录按 `codex/ep02-straddle-actions@6725a1932e42cd108e97e6a88d320dbd9f995dff` 的 Git 原始字节导入。原批次路径为 `catalog/production/ep02-straddle-r1/`，本目录保存其中两项。Git 中的原配方继续记载最初的 EP.02 来源。两项双手模式都为 `native`，动作求解使用 `training-human-v3-armfix@0.1.0-r2`。原片使用 `coach-v3r3-wristfix@v5-toon` 与 r2 静态裆部权重。两份文案的默认计量均为 1 组 4 次、停 2 秒的草稿；原片横叉末端实停约 1.54 秒，主动前屈实停 2 秒。

## 验证证据

在动作库工作树按 30 fps 重放各 166 个骨架采样点，含闭环点。手撑横叉全程双掌固定，膝角最低 173.74°。主动前屈全程两踝固定、双掌悬空，膝角最低 174.83°。两项首尾关节位移均为零。

原 V5 记录保存了逐周期蒙皮测量、首尾像素差、透明通道抽查、成片及正侧视帧指纹。本次按记录复算了两份原片、两份来源清单、两份母版清单、两份原包及两份定义，还有 12 张归档帧。实际查看了两项动作第 66 帧的正面与侧面，能分辨横叉的双掌支撑与主动前屈的悬空双手。横叉左右手最低网格点距地 1.23 / 2.06 毫米，主动前屈双手全程离地至少 328 毫米。QA JSON 的 `files` 位于原本地归档根 `F:/PoseHub-v3/work/ep02-actions-08cd6d/`，`alternateViews` 位于其 `masters-r1/` 下。[横叉技术记录](qa/n-passive-middle-split.json) · [主动前屈技术记录](qa/n-seated-straddle-active-fold.json)

在仓库根目录可分别复核骨架与文案。

```shell
node tools/extra-straddle-r1/check.mjs
python tools/action-package-v3/text.py --ids n-passive-middle-split,n-seated-straddle-active-fold
```

## 同系列其余三项

后继来源 `codex/ep02-passive-straddle@3e12162baa3ad37b8ab8ae4ce7dded628666b5f3` 留存五项源 ID 与各次剪辑选择。以下三项保留在原分支，库内沿用相应来源或已有动作。

| 原 ID | 库内处理依据 |
| --- | --- |
| `n-passive-straddle-forward-fold`（5C） | 分腿坐、上身随重量前倾、手臂贴地，胸部距地约 3 毫米。线上已收录相同坐姿和拉伸方向的[坐姿分腿体前屈](../v3-text/n-straddle-fold.json)。深幅前趴留作该动作的画面变式。 |
| `t-standing-straddle-hands-floor-limited`（5D） | 直接继承[站姿分腿俯身撑地](../../ai-tags/release-text/t-standing-straddle-hands-floor.json)的制作源，调窄站距（1.24 米至 0.69 米），用于展示受限幅度。 |
| `t-quadruped-straddle-hands-floor-limited`（5E） | 双掌和双脚内侧四点支撑，膝盖伸直，胯在地面上方小幅下沉。原稿将它用于 EP.02 受限对照，原文明确训练剂量尚未定稿；归到教学示范。 |

EP.02 的剪辑最终使用 5E 与 5B。动作库按训练目的与支撑方式选定此次两项设计。用户画面验收及 App 媒体发布由各自记录管理。
