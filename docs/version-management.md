# Pose-Hub 版本管理

版本号必须带上所属对象。AI 目录、动作规格修订、人物模型和媒体发布分别管理；本页规定记录方式，实际版本与接入状态集中在[版本对齐台账](version-ledger.md)。

## 事实源与版本对象

| 对象 | 当前事实源 | 版本或标识 | 记录边界 |
| --- | --- | --- | --- |
| 仓库动作总表与 AI 标签 | [动作库总表](../catalog/ai-tags/library-index.md)、[标签目录](../catalog/ai-tags/) | 稳定动作 ID 与 Git 内容提交 | 汇总公开动作和设计候选，每项标明来源、状态和对应文案 |
| App 公开 pack 与语义目录 | 渠道指针及其固定的 `catalog.json`、`catalog/catalog.json` | pack 名称、语义目录版本、字节数及 SHA-256 | 媒体收录、训练剂量覆盖、计划与渠道切换分别记入[台账](version-ledger.md) |
| 历史兼容目录 | [catalog.json](../catalog/catalog.json)、[Schema](../catalog/catalog.schema.json) | `version` 与 `formatVersion` | 兼容 0.3.0 读者，生成规则见[目录说明](../catalog/README.md) |
| 兼容目录人工裁定 | [overrides.json](../catalog/review/overrides.json)、[taxonomy.json](../catalog/taxonomy.json) | 随该目录版本和 Git 提交 | 更正先入裁定数据，再重建对应目录 |
| 动作规格 | `drill-anim/specs/`、动作 recipe 与[候选表](../drill-anim/data/home-pr-candidates.json) | 原规格、修订及 LF SHA-256 | 一项稳定 ID 可有多个规格修订 |
| 人物模型 | [V6、AF 与既有 V5 路由](BODY-ROUTING.md)、[配方版本](model-version-routing.md) | 模型、手型、版本和源指纹 | 历史 v2plus 流程读取固定的全局配置，已发布素材复现按原来源 |
| 独立动作模型修订 | 新修订目录的 `manifest.json`、限定的 spec / loader 及候选登记表 | 各自的 profile、`version`、固定源 SHA-256 和 `scope` | 仅用于明确列出的动作；保留失败版与旧版，不自动升级全局生产配方；用户确认范围另由台账引用原确认记录 |
| 历史 App 媒体 ZIP | [media/manifest.json](../media/manifest.json)、`media/releases/<版本>.md` | 独立媒体版本、ZIP SHA-256 | `published` 条目及 ZIP 固定，内容变化另发版本 |
| 制作素材云端归档 | [同步规则](material-cloud-sync.md) | 动作 id、变体与内容指纹 | 不是 App 发布版本；上传校验与制作 QA 分开记录，后续同步由用户请求触发 |

`catalog 0.2.0` 和 `media 0.2.0` 不是同一次发布。App 自身版本、SDK 版本和 lock 的媒体版本也不能互相替代。当前汇总见台账，不在不同入口各维护一份版本数字。

## 人体制作版本与生产默认

新健身演示按[现行人体路由](BODY-ROUTING.md)采用 V6。已有成片和续跑批次按各自固定清单取用。

有显式 recipe 的 v3 动作按 [人体版本路由](model-version-routing.md) 记录人体、手型及动作修订。已批准外观和独立皮肤修复分别由 [批准指针](../drill-anim/models/current-approved-look.json) 和 [修复指针](../drill-anim/models/current-skin-coverage.json) 固定。技术验证、视觉确认、制作与发布各自登记。

2026-10-21 的 v2plus 制作批次使用独立默认配方，该配方由 `drill-anim/models/current-production.json` 管理：`training-human-v2plus` / `1.0.0-rc2`、`alignClavicles:false`，compression 训练服、base 躯干/四肢/手、原 v2 头（head off）、`skin:'realistic'`，保留动作肌群高亮，不显示肌群分区线。白金、蓝、绿和全息仅为可选皮肤，详见 [v2plus 制作标准](training-human-v2plus.md)。PR #12 和集成修复已合入并推送 main；具体 SHA 和证据见台账。App 接入与全量动作验收仍单独跟踪。

模型固定清单及生产配方中的流程描述是该版本编制时的注记；当前合入、推送、动作验收与媒体发布状态集中维护在台账，不为改变这些状态改写已固定来源和模型身份。

PR15 的 native-r3 手部及握持、过头臂屈伸、脚背拉伸、低位穿针独立修订已按用户授权合入 main，各自清单、实际版本和动作 scope 汇总见台账。Git 合入授权与动作审核分开，手部外观确认不升级整个动作的审核字段；旧清单的编制状态保留。只有审阅片、没有五皮肤分层母版和完整六层审核时，不据此递增 AI catalog、公开媒体或 App 版本，也不把独立候选写成全局生产默认。

模型版本固定源码与数据，生产配置选择该版本的一组参数；两者均须随新批次记录。v2plus 流程的 HD 任务读取该流程固定的生产配置，已有批次 resume 使用其原 `source-manifest.json`，不能自动切新版。原约 200 份 spec、v2 的 13 个固定源、旧媒体、已发布 ZIP 与历史记录保持原样；重渲另建批次/修订与输出。检查证据记录实际场景和输入 SHA，不能由双场景试片推断全部动作已通过。

## 历史兼容目录的版本与固定来源

沿用 [catalog/README.md](../catalog/README.md) 的规则：PATCH 修文字和标签；MINOR 增删动作、改剂量或范围、改变素材；MAJOR 改字段含义，同时升级 `formatVersion`。同一格式只加可选字段，消费端忽略未知字段时仍须满足处方执行语义；新增 `holdSeconds` 的动作必须在消费端支持后才启用。

每次记录以下身份，避免将“生成时的提交”当作“交付内容提交”：

- `catalog.source.commit`：生成时 Pose-Hub 工作基线；`source.inputs` 是读取各 App 数据的固定提交。
- 内容提交：实际包含该目录版本与工具的完整 Git SHA。
- 合入提交：经审核、用户同意后进入 main 的完整 SHA。
- 发布引用：实际建立的目录 tag 或固定提交；未建立 tag 时明确记为“未打 tag”，不能把合入写成已发布或已接入。

建立独立目录 tag 时，在台账记录确切的 tag、内容 SHA 及消费端兼容性。

## 兼容目录的更新与验收

1. 确认来源提交、目标动作与更正原因；修改人工 overrides，不直接编辑生成物。剂量裁定同时核对次数或秒数、每侧语义、组数、休息、每次停留与范围。
2. 按 `catalog/README.md` 生成、Schema/语义校验、核对 spec 哈希与道具，再生成审阅表、CSV 和缺项表。有各 App 授权副本时传入 `--app-root` 检查外部来源；未传的来源不得记为已检查。
3. 记录实际检查数量：路径存在性和文件哈希分别统计，未提供 SHA-256 的来源不能记为哈希通过。对关键修复用反向样本证明检查会报错。
4. 审核以固定源和目标 SHA 为单位；结束前重新核对。经用户同意合入后，台账登记 PR、内容与合入 SHA，以及仍待完成的消费端事项。
5. App / SDK 接入时另外验收解析、剂量、左右切换、停留、计时、语音和播放流程。目录 `completeness.complete` 只表示定义与媒体配套条件，不表示消费端或医学审核通过。

本仓库的常用本地检查：

```bash
python catalog/tools/validate_catalog.py --check-files
node drill-anim/verify.mjs
git diff --check
```

目录生成与外部路径校验的完整命令在 [catalog/README.md](../catalog/README.md)；成片 lock、ZIP 下载和同步流程在 [consumers.md](consumers.md)。已经通过且源状态不变的验证可复用，须记录原 SHA、时间、命令和适用性；文档调整不触发重新渲染或媒体发布。

## 台账维护

动作设计、Git 保存、画面验收、公开 pack 与 App 接入分别记录。发布时注明渠道、指针时间、pack、目录字节数和 SHA-256。消费端待办由相应 App / SDK 提交和实际验收结果关闭。

历史发布记录、批次、QA 与旧规格保持原样。版本台账作为当前汇总，引用它们并记录新的决定，不改写当时的发布事实；云盘制作归档也不改变 App ZIP 的范围。
