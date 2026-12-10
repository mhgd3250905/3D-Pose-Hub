# PoseHub 项目总导航

PoseHub 的核心是运动展示动作库。Pomme Breaking、人体建模和视频素材各有自己的制作与验收记录，从这里按用途查找。

| 我想找 | 先打开 | 目前采用的版本或材料 |
| --- | --- | --- |
| 运动动作、文案、配方或成片 | [动作库总表](../catalog/ai-tags/library-index.md) | 本机 644 个稳定 ID，线上 stable 340 项，dev 与 beta 588 项 |
| 托马斯、AF、2000 | [Pomme Breaking](#二pomme-breaking) | 托马斯训练配方、AF 公开展示、2000 r29 定稿与后续候选 |
| 当前用哪个人体，旧片怎么复现 | [人体路由](BODY-ROUTING.md) | 新健身演示 V6，既有批次依原清单，已审核 breaking 用 AF 专用人体 |
| 剪辑片段、Blender 道具、栏目成片 | [视频素材](#四视频素材) | 按实际母版、可复用片段和项目回执查版本 |

2026-12-10 回读。本机 `main` 为 `c4c0445b`，含 V6 和两条夹臀动作。GitHub `main` 为 `96263447`。App 按渠道包使用交付媒体。[版本与渠道台账](version-ledger.md)

## 一、运动展示动作库

这是主线。先按稳定 ID 查动作总表，再进入配方、双语说明和对应交付。当前总表的 644 个 ID 包含 stable 的 339 项训练和 1 项展示、2 项本机成片已验收，以及相对 stable 快照的 302 个候选。候选中的 248 项已经进入 dev 与 beta 的 `r2-v46`，按实时渠道查使用范围。

| 环节 | 入口 |
| --- | --- |
| 找动作、肌群、器材和版本 | [动作库总表](../catalog/ai-tags/library-index.md) |
| 找动作源码和配方 | [规格](../drill-anim/specs/) · [生产配方](../catalog/production/) · [双语说明](../catalog/production/v3-text/) |
| 制作新健身动作 | [V6 制作流程](BODY-ROUTING.md#新健身动作的-v6-入口) · [动作入库和校验规则](../AGENTS.md) |
| 找本机成片 | [PoseHub-v3 目录规范](<F:/PoseHub-v3/README-目录规范.txt>) · [批次成品](<F:/PoseHub-v3/runs/>) · [整理归档](<F:/PoseHub-v3/deliveries/>) |
| 找线上成片与历史包 | [版本台账](version-ledger.md) · [App 接入说明](consumers.md) · [动作云盘归档流程](material-cloud-sync.md) |

- **12 月 7 日新增的 248 条动作。** [原始渲染清点](<F:/PoseHub-v3/runs/20261207_main-96263447-inventory.txt>)里的 42 条补渲已有两份各 21 条的完工索引。[渲染1号](<F:/PoseHub-v3/runs/20261207_main-96263447-r1/index.json>) · [渲染2号](<F:/PoseHub-v3/runs/20261207_main-96263447-r2/index.json>)
- 两批合计 84 份深浅成片。回执仍标注 `h-lunge-to-half-split-flow` 的两帧求解警告，以及 `t-supported-db-wrist-lever-low` 的越框警告。后续按实际使用的成片修订复核这两条。
- **坐姿、站姿夹臀保持。** 已入本机主线，浅色、深色及透明成片均有回执，语音技术校验完成，人工试听待确认。[动作记录](../catalog/production/office-glute-squeezes/README.md) · [本机成片索引](<F:/PoseHub-v3/deliveries/office-glute-squeezes-20261210-r5/README.md>)

## 二、Pomme Breaking

训练动作和专项演示按各自的验收入口查找。一个动作同时用于训练、专项或剪辑时，三个入口共用稳定 ID，并各自引用选用的版本。

| 专题 | 当前定稿或可用内容 | 在研与参考 |
| --- | --- | --- |
| **托马斯训练** | 12 项补充动作的稳定 ID 都在 stable 可训练。蛙撑、双杠和悬垂的线上片已有新版。[动作配方](../catalog/production/thomas-supplement-r1/recipes/) · [本机 V5 批次](<F:/PoseHub-v3/runs/2026-11-19_thomas-sup-final_b33b9ad/packages/>) | `origin/codex/thomas-supplement-r1@b33b9add` 已入主线，`origin/qa/thomas-sup-final` 保存验片回执。热身与辅助动作沿各自配方查找 |
| **AF 空中托马斯** | 公开展示 `breaking-airflare`。主轨 r9g 为 661 帧、120 fps，首页环 248 帧，形变绑定 AF r6。历史成片字段记录 r9f 与媒体 r2-v35。[形变接入](../tools/body-deform-r1/af-dev-r6-r2/integration.md) · [本机发布素材](<F:/PoseHub-v3/app-pack/r2-v39/>) | `codex/af-dev-r6-r2@98a97b50` 已入主线。`ref/airflare-video` 和 `data/af-video-r8` 为动作拟合参考。独立 AF 计划见[渠道台账](version-ledger.md) |
| **2000** | 主线设计定稿为 r29，914 帧、120 fps。专用预览轨道的文件指纹与定稿一致。[定稿轨道](../tools/v5/breaking/release/breaking-2000.json) · [2000 专用预览](https://b2000.pose-studio.pages.dev/?anim=breaking-2000&clean=1) | `codex/breaking-moves-r30@7f75f005` 保存后续修订。[r34 本机评审](<F:/PoseHub-v3/breaking-r30/r34-review/>)待定版，参考资料在 `ref/2000-video`。当前普通 App 渠道暂无 2000 条目 |

## 三、人体建模

[人体路由](BODY-ROUTING.md)负责指路。配方使用的作者骨架负责动作求解，成片使用的人体负责外观与形变。两者版本各自记在母版清单。

| 用途 | 应查的版本和证据 |
| --- | --- |
| 新健身及非 breaking 演示 | **V6**，22 个关节。来源 Pose Studio `cb7ad2d`，冻结模型包 `coach-v6j-joint-r3`。[制作指针](../drill-anim/models/current-fitness-production.json) · [深蹲和俯卧撑抽帧](<F:/codex-worktrees/posehub-v6-production/3D-Pose-Hub/output/v6-integration-frames/index.json>) |
| 既有 V5 成片复现 | 使用当时的配方、手型和母版清单。[V5 来源](../tools/v5/runtime/SOURCES.md) · [V5 渲染入口](../tools/v5/render-masters-v5.mjs) |
| 经审核的 breaking 形变 | 使用动作与轨道配对的 AF 模型。[AF 接入](../tools/body-deform-r1/af-dev-r6-r2/integration.md) |
| 动作求解及旧外观 | 配方核对人体、手型和镜头。[作者模型注册](../tools/action-package-v3/models.json) · [v3 外观历史](model-version-routing.md) · [v2plus 历史配置](../drill-anim/models/current-production.json) |

V6 收口见 `codex/posehub-v6-production`，冻结来源见 `origin/codex/pose-studio-r3-model-20261210`。全库试验 `codex/all-r6-r1`、`codex/all-r7-r1` 已搁置。旧外观证据按版本查看。[旧默认外观样片](<F:/PoseHub-v3/appearance/default-polish-r1/>) · [肩腋优化](<F:/PoseHub-v3/joint-optimization/shoulder-axilla-r1/run1/>) · [五皮肤技术报告](<F:/PoseHub-v3/skin-coverage-r1/production-no-rim/masters/h-squat/appearance-manifest.json>)

## 四、视频素材

| 想要的素材 | 入口 |
| --- | --- |
| **剪辑用 Blender 道具和人物** | [E 盘「世间万物」总索引](<E:/AII-3D/3D-Pose-Hub/世间万物/README.md>)。塞百问、汉堡王麦芬厚涂版和短发卫衣男手绘版均有源文件、包和素材标记 |
| **可复用透明动作片段** | [视频素材库](../catalog/vid-library/README.md)已登记「世界最伟大拉伸」两机位和关键点。更多片段先按[健身透明素材批次台账](<F:/PoseHub-v3/deliveries/fitness-standard-alpha-20261205/delivery-index.md>)和单项交付索引选版本 |
| **Pomme 专项画面** | [AF r8b 两视角剪辑](<F:/PoseHub-v3/runs/2026-12-02_vid-library-r8b/clips/>)有技术核对，按片段验收范围使用 |
| **栏目成片及专用素材** | [AI 舞者素材](https://github.com/mhgd3250905/3D-Pose-Hub/tree/bc4dd952/breaking-sci/ai-dancer/media-r3)有 8 段。[EP.05 手腕](<F:/PoseHub-v3/runs/20261206_ep05-revisions-c5e396e5/>)有中英栏目修订，17 段剪辑的独立索引在 `codex/vid-ep05-wrist@fd841453`。[EP.947 本机母版](<E:/AII-3D/3D-Pose-Hub-video/ep947-20261210-141500/output/v5render/cause.rgb-alpha.mp4>)有 333 帧。EP.06 目前查到渲染卡，成片待确认 |

`F:/PoseHub-v3/runs` 用于按批次生产与复现，`deliveries` 用于按交付找素材。试样可参照 `trial`、`qa` 和任务卡。剪辑拿片时，以交付清单、选定版本和验收记录为准。

## 五、分支与后续整理顺序

[分支台账](../output/content-inventory-20261210/git-branches.csv)列了 338 个不同分支名。快照覆盖 121 个本机分支和 291 个远端分支，其中 74 个同名，10 个同名分支的两端提交不同。表内记录提交、相对各自 `main` 的关系及关联工作树。[独立检出工作树](../output/content-inventory-20261210/detached-worktrees.csv) · [统计摘要](../output/content-inventory-20261210/summary.json)

分支的合入关系只说明提交是否被主线包含。独有的验收文件、素材路径、历史复现和未提交改动要另外核对。E 盘原工作区 `codex/default-human-polish-20261110` 带未提交改动，先沿用原位置。表中的失效工作树登记可供复核路径，上述 CSV 均为本机只读盘点快照。

| 顺序 | 要整理的事 | 收口条件 |
| --- | --- | --- |
| **1. 运动展示优先** | 以总表为动作入口。把 248 条补渲及渠道条目按稳定 ID 对齐，先核两条带警告的修订。两条夹臀保留本机验收与渠道状态 | 每条有选用 spec、人体版本、母版或成片、审核与渠道记录 |
| **2. Breaking 各自定版** | 托马斯保持训练索引，AF 固定展示轨道与形变。2000 将 r29 定稿与 r34 待评审明确列开 | 每项有当前可用版、下一候选和实际验片位置 |
| **3. 人体集中管理** | V6 用于新健身动作，作者模型和 AF 形变依各自入口。模型实验把改进、退步和看片范围连到资产版本 | 每个模型有来源、指纹、适用范围与样片记录 |
| **4. 视频按用途归位** | Blender 道具在原目录登记；通用剪辑经验片登记视频库；栏目成片按集保留 | 每项可找到源文件、选定交付和复用说明 |

日常有新内容时，在所属入口补一条记录即可。涉及开放链接、正式发布或删减分支时，再按实测回执逐批审阅。
