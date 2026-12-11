# PoseHub 项目总导航

PoseHub 的核心是运动展示动作库。Pomme Breaking、人体建模和视频素材各有自己的制作与验收记录，从这里按用途查找。

| 我想找 | 先打开 | 目前采用的版本或材料 |
| --- | --- | --- |
| 运动动作、文案、配方或成片 | [动作库总表](../catalog/ai-tags/library-index.md) | 源码总表 644 个稳定 ID。线上 stable、beta、dev 均为 r2-v46，各 588 项 |
| 托马斯、AF、2000 | [Pomme Breaking](#二pomme-breaking) | 托马斯训练配方、AF 公开展示、2000 r29 定稿与后续候选 |
| 当前用哪个人体，旧片怎么复现 | [人体路由](BODY-ROUTING.md) | 新健身演示 V6，既有批次依原清单，已审核 breaking 用 AF 专用人体 |
| 剪辑片段、Blender 道具、栏目成片 | [视频素材](#四视频素材) | EP948 中英正式版、本机 Blender 索引和可复用摆件源 |
| 接手一个分支或工作区 | [分支盘点与接手地图](#五分支盘点与接手地图) | 按分支、SHA、工作树状态和已有记录定位 |

2026-12-12 核对。本轮源码集成点为 `dbb184423978a033ce63567df2b631b4bd017747`，保留远端 `6f27c2e9` 和本机 `c4c0445b` 的历史，并纳入原地图与 EP948 可复用摆件。线上渠道按已发布包使用，当前三个普通渠道均回读为 `r2-v46`。 [版本与渠道台账](version-ledger.md)

## 一、运动展示动作库

按稳定 ID 查动作总表，再进入配方、双语说明和对应交付。644 个 ID 中有 588 个与已发布的 `r2-v46` 目录相同，包括 587 项训练和 1 项 Air Flare 展示。另有 54 个设计候选和 2 个本地验收的夹臀动作。生成的动作总表保留 r2-v44 发布快照的状态列，使用线上素材时以台账的渠道回读为准。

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
| **EP948《久坐的危害》** | [中英文 1080×1920、60 fps 正式版](<F:/PoseHub-v3/deliveries/ep948-final-1080p60-20261212/>)。[日系手绘摆件 v1.1.0](../breaking-sci/assets/indie-studio/README.md)含可编辑源、接触面、配色和十件 GLB。[科普视频技能安装包 v1.1.0](<F:/PoseHub-v3/deliveries/vertical-science-video-v1.1.0.zip>)供本机 PoseHub 会话复用 |
| **可复用透明动作片段** | [视频素材库](../catalog/vid-library/README.md)已登记「世界最伟大拉伸」两机位和关键点。更多片段先按[健身透明素材批次台账](<F:/PoseHub-v3/deliveries/fitness-standard-alpha-20261205/delivery-index.md>)和单项交付索引选版本 |
| **Pomme 专项画面** | [AF r8b 两视角剪辑](<F:/PoseHub-v3/runs/2026-12-02_vid-library-r8b/clips/>)有技术核对，按片段验收范围使用 |
| **栏目成片及专用素材** | [AI 舞者素材](https://github.com/mhgd3250905/3D-Pose-Hub/tree/bc4dd952/breaking-sci/ai-dancer/media-r3)有 8 段。[EP.05 手腕](<F:/PoseHub-v3/runs/20261206_ep05-revisions-c5e396e5/>)有中英栏目修订，17 段剪辑的独立索引在 `codex/vid-ep05-wrist@fd841453`。[EP.947 本机母版](<E:/AII-3D/3D-Pose-Hub-video/ep947-20261210-141500/output/v5render/cause.rgb-alpha.mp4>)有 333 帧。EP.06 目前查到渲染卡，成片待确认 |

`F:/PoseHub-v3/runs` 用于按批次生产与复现，`deliveries` 用于按交付找素材。试样可参照 `trial`、`qa` 和任务卡。剪辑拿片时，以交付清单、选定版本和验收记录为准。

## 五、分支盘点与接手地图

12 月 12 日盘点合计 345 个不同分支名，含 127 个本机分支、295 个远端分支。77 个分支同名，其中 10 个两端的提交不同。对照源码集成点，本机 82 个、远端 159 个分支的提交已在这条历史中。其余提交按分支、审核与素材记录追查。历史包含关系仅说明提交血缘。

原有 218 条工作树登记逐个核对。162 个状态干净，22 个含改动，34 个登记的目录已不存在。表中保留独立检出的 SHA、状态计数和本机路径。盘点覆盖日期为 2026-12-12，继续工作前先核对对应分支和工作区的实时状态。

[分支台账 CSV](<F:/PoseHub-v3/deliveries/posehub-repository-closeout-20261212/git-branches.csv>) · [工作树台账 CSV](<F:/PoseHub-v3/deliveries/posehub-repository-closeout-20261212/git-worktrees.csv>) · [盘点统计 JSON](<F:/PoseHub-v3/deliveries/posehub-repository-closeout-20261212/branch-inventory-summary.json>)

| 接手内容 | 当前入口和处理记录 |
| --- | --- |
| Git 主线与 V6 | 远端 `main@6f27c2e9` 与本机 V6 `c4c0445b` 从 `96263447` 分叉。本轮合入 `codex/posehub-content-map@f4f92d0b7`，保留双方提交历史，V6 只用于新健身动作 |
| 动作库与渠道 | [V6 路由](BODY-ROUTING.md)、[动作库总表](../catalog/ai-tags/library-index.md)、[渠道台账](version-ledger.md)。两条夹臀有 r5 本机验收，人工试听和公开发布状态各自登记 |
| EP948 素材源 | `codex/ep948-indie-stage-assets-20261211` 的两笔摆件提交已纳入 [原生漫画摆件目录](../breaking-sci/assets/indie-studio/README.md)。旧印刷风试制和旧初剪各自留作历史。扶椅后踢的试改工作区还有草稿，通过同一成片来源检查后再单独入库 |
| 旧 App 打包草稿 | 原工作区 `codex/default-human-polish-20261110` 的 7 份 App 打包源属于 2026-10-22 的 `v0.3.0` 本地试制，依赖当期快照。[历史源归档](<F:/PoseHub-v3/deliveries/posehub-repository-closeout-20261212/posehub-app-v0.3.0-local-tooling.zip>)包含源文件、指纹和当时忽略 `/release/` 的改动。主线的 [`release/` 发布入口](../release/README.md)继续跟踪正式 R2 回执 |
| 剪辑 Blender 素材 | [世间万物总索引](<E:/AII-3D/3D-Pose-Hub/世间万物/README.md>)保管塞百问、汉堡王麦芬、短发卫衣男。202 个本机文件已有 [路径、大小和 SHA-256 台账](<F:/PoseHub-v3/deliveries/posehub-repository-closeout-20261212/local-blender-asset-index.csv>)。复用时按选用素材索引找源文件 |
| 发布准备与角色交接 | `codex/voice-fitness-1207-r2v46` 保存发布准备过程，线上状态取已发布指针与回执。Hark 的 `docs/hark-handoff` 与 `sk/handoff-20261207` 为各自角色交接资料 |
| 其他工作树 | 先查表中的 SHA、路径、工作树状态以及对应的任务和验收。含本地改动的工作区从原路径接手。目录缺失的登记仍可按保留的提交定位历史 |

后续制作在所属入口补版本、验收和交付记录。动作库以稳定 ID 查规格和配方，Breaking 按托马斯、AF、2000 的各自验收范围查版本，视频素材按栏目成片和可复用模型的登记路径查源。Git 主线、渠道、素材源和本次本机盘点的时间以各自记录为准。
