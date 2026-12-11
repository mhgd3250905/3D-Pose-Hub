# Pose-Hub 动作标签与说明

从[动作库总表](library-index.md)按用途浏览。动作名链接到包含部位、肌群、器材、场景、难度、左右侧、关节动作及相近变式的标签。双语说明链接提供动作要领、常见错误、注意点、训练剂量与节奏。展示条目只有公开来源和动作说明。

## 各字段从哪里维护

| 用途 | 源文件 |
| --- | --- |
| 可编辑的双语文案、教学与计量 | [本地 v3 文案](../production/v3-text/)和[写法规范](../production/v3-text/STYLE.md) |
| 本地暂无双语制作文案的公开条目（Air Flare 展示 1 项） | [r2-v46 固定目录与哈希](published-r2-v46.json)、[逐项摘录](release-text/) |
| 动作筛选、部位和相关动作 | [逐项 AI 标签](actions/)、[中英词表](vocabulary.json)、[数据合同](ai-tags.schema.json) |
| 发布现状与真实来源 | [版本台账](../../docs/version-ledger.md)和对应的固定 App pack |

动作库总表收录 644 个稳定 ID。三个普通渠道均为 `r2-v46`，包含 587 项训练和 1 项空中托马斯展示。总表另有 54 个设计候选和 2 个本机成片已验收动作。更新发布列时按台账核对当前指针，再更新固定目录摘要并重建总表。旧版的范围可从固定快照追溯。 [r2-v46 发布回执](../../release/app-pack-r2-v46/PUBLISH.md) · [r2-v44 快照](published-r2-v44.json)

同一动作有本地制作版本和线上定稿时，标签里的 `source.text` 指向本表所用的本地文案，线上版本按发布包查证。例如本地 `s-9090` 是坐姿拉伸，已发布 r2-v40 的同 ID 是 90/90 坐姿换髋。按稳定 ID 关联时同时带上版本，严禁将本地剂量或动作语义移到不同的已发布修订。

`catalogUse: "showcase-only"` 的记录用于展示。在生成训练方案、替代动作和剂量前先过滤该值。候选仅用于开发和设计接手，App 上线可用项以公开目录的训练状态为准。标签是 `ai-draft`，`confidence` 描述标注把握。关节负荷及注意点用于筛选和复核，不能据此给出医学结论。

## 日常校验

1. 在对应的双语源或逐项标签里改真实信息。需拆分稳定 ID 或更换正式线上语义时，先检查现有动作与计划引用。
2. 复核受影响的标签，再更新它的 `source.textSha256Lf`。标签里优先保留现有稳定 ID 的大小写。
3. 更新并检查总表，将源、标签、总表和必要的台账改动一并提交。

```sh
python tools/action-package-v3/text.py
python tools/ai-tags/validate.py --strict
python tools/ai-tags/index.py
python tools/ai-tags/index.py --check
```

要复核公开文案摘录，先下载[固定 r2-v40 公开目录](https://media.uuugk.win/pack/r2-v40/catalog.json)，然后将本地文件路径传给 `python tools/ai-tags/import_release.py <目录文件> --check`。工具按指纹校验原始目录字节。旧版 [249 项标签形成前的统计报告](reports/baseline-20261103.md)保留当时覆盖范围。
