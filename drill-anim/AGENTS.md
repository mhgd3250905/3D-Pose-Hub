# 训练人物制作基准

## 人体与配方

先按动作 ID 在[动作总表](../catalog/ai-tags/library-index.md)核对来源。新健身动作按[现行 V6 指针](models/current-fitness-production.json)制作，先用 `node tools/v6/render-masters-v6.mjs` 抽帧看样。复现 V5 成片时按原配方、手型和渲染清单出图。经审核的 breaking 动作采用 AF 形变路由。[人体路由与命令](../docs/BODY-ROUTING.md) · [配方版本](../docs/model-version-routing.md) · [版本台账](../docs/version-ledger.md)

2026-10-29 的首批 32 个模板和后续 219 项迁移使用 `training-human-v3-armfix / 0.1.0-r2`。当时的关节、支点、镜头与远端关键帧要求留在[批次手册](../docs/remaining219-template-handoff-20261029-r1.md)和[远端交接](../docs/remaining219-remote-agent-20261029-r1.md)。

## 历史 v2plus 默认配置

2026-10-21 的 v2plus 流程采用 `training-human-v2plus`，保留原配色与动作肌群高亮，白金、蓝、绿、全息按任务选择。v2 及其早期验收只用于复现对应历史批次。

沿用该流程的动作读取[生产配置](models/current-production.json)并核对[v2plus 制作标准](../docs/training-human-v2plus.md)。当时的参数为 `training-human-v2plus / 1.0.0-rc2`、`alignClavicles:false`、`outfit:'compression'`、`torso:'base'`、`limbs:'base'`、`hands:'base'`、`skin:'realistic'`，保留原 v2 灰色人台头。

人体配置与动作参数分开。更换人体不得擅改动作支点、髋部、腿轨迹、节奏或镜头；每项任务先检查预览、实际看图，再决定全片，并核对正面、侧面、完整循环和道具接触。试片只证明实际检查过的场景，不代表所有动作已验收。

已有约 200 份原 spec、v2 的 13 个冻结源、旧媒体与历史批次不批量修改。普通旧 spec 按原 profile 渲染；未指定 profile 的仍沿用历史行为。已有 HD 批次续作绑定其原 `source-manifest.json` 和原配方，不能套用当前生产配置。需要新版人体时新建规格修订、批次目录和输出，保留原件。

[training-human-v2plus.json](models/training-human-v2plus.json) 与 [training-human-v2.json](models/training-human-v2.json) 分别固定各自身份。更改外观来源时另建版本并保存验证记录。PR #12 的 v2plus 内容提交为 `315367ec2f072f0dc13d6a8e2a530cd453b9f17d`，2026-10-21 已合入并推送 main。[版本台账](../docs/version-ledger.md)
