# Pose-Hub · 动作库

从[项目内容总导航](docs/project-map.md)进入运动展示动作、Pomme Breaking、人体建模和视频素材。

**查动作先看[动作库总表](catalog/ai-tags/library-index.md)**。按稳定 ID 可查发布状态、AI 标签和单动作中英文说明。总表同时收录线上动作与本地设计候选，App 通过已发布 pack 取素材。[版本与渠道台账](docs/version-ledger.md) · [App 接入](docs/consumers.md)

剪辑用的透明视频和关键点从[视频素材库](catalog/vid-library/README.md)查找。

新健身演示使用 V6，健身旧片按各自清单复现。配方固定动作、手型和镜头。经审核的 breaking 动作按各自的 AF 形变路由制作。[人体路由](docs/BODY-ROUTING.md) · [动作配方与外观](docs/model-version-routing.md)

已做好规格但未接入 App 的动作登记在[备用动作](docs/backlog-actions.md)。

Pose-Hub 为 FlareLab、HipLab、SmartFit 维护训练动作规格、人物模型和成片来源。首次贡献可查[入门说明](docs/START-HERE.md)与[动作审核标准](docs/review-rubric.md)。

2026-10-17 从 [3D-Body](https://github.com/mhgd3250905/3D-Body) `master@66067a6` 迁来，保留了相关文件的 Git 历史。迁移细节、路径对照和验证结果见 [MIGRATION.md](MIGRATION.md)；协作规则见 [AGENTS.md](AGENTS.md)。

## 历史制作批次

2026-11-03 合入的 v3 制作源含首批 32 个与后续 217 个配方，共 249 项。此前的 219 项远端关键帧队列有两项按停止记录排除。复现该轮任务时查其固定源码和清单。[v3 制作工具](tools/action-package-v3/README.md) · [249 项集成记录](docs/production-snapshots/action-package-v3-main-integration-20261103-r1.md) · [219 项远端交接](docs/remaining219-remote-agent-20261029-r1.md)

### 2026-10-28 动作素材库盘点

2026-10-28 的[动作收纳清单](docs/action-inventory-20261028-r1.md)将原219透明测试包、24个旧动态候选、8个PR23新草稿、6个自测静图和1个用户停止项分开登记；共258个源码家族，其中251个属于动态／保持动作候选范围。候选数不代表已审核或可生产数量。逐项来源、精确修订和待处理状态见[机器清单](catalog/inventory/actions-20261028-r1.json)。

### 2026-10 身体 v3 阶段快照

当时的 219 项检阅、关节修复、固定镜头与可复用模板保留了[执行交接手册](docs/remaining219-template-handoff-20261029-r1.md)和[固定源队列](catalog/production/remaining219-source-queue-20261029-r1.json)。

2026-10-29 合入的人体关节与 32 个动作模板，分别保存了[main 集成记录](docs/production-snapshots/remaining32-main-integration-20261029-r1.md)及[模板冻结版本](docs/production-snapshots/remaining32-template-finalization-20261029-r2.md)。当时复核了 32 份低清候选循环，高清制作和用户验收另行记录。[配方与复现命令](catalog/production/remaining32-r4/README.md)

2026-10-28，身体 `training-human-v3-completed / 1.0.0-r7` 已获用户网页看样确认并独立合入；其上的可选接触／颈通道扩展为 `training-human-v3-contact / 0.1.0-r5`，已完成所列局部复测和源码采纳。专用入口、分项证据和复现命令集中在 [身体 v3 总览](docs/body-v3/README.md)。

[版本快照 r1](docs/body-v3/snapshot-20261028-r1.md)固定该次源码、模型指纹与验证，[优化说明](docs/body-v3/design-and-optimization-20261028-r1.md)记录各项修订。当时首批 32 个候选中，25 项使用 native 手型，7 项使用固定握持。固定 32 毫米握柄、腕部 r4 及 armfix-r2 依赖的确认范围见[手腕成果记录](docs/body-v3/webxr-hand-wrist-delivery-20261028.md)与[阶段收束](docs/closeout-template-optimizations-20261029-r1.md)。

## 目录

```
drill-anim/          动作渲染工具（原 3D-Body tools/drill-anim）
  specs/<id>.js      动作规格与版本化修订；共用模块为 specs/_*.mjs
  page/ lib/         浏览器端求解/着色、Node/Python 渲染与合成、QA
  models/            模型版本与固定源，current-production.json 供历史 v2plus 流程使用
  themes/ theme.json 外观（默认 v7；方案 B themes/glow-b.json = v0.1.0；柔和高亮 themes/glow-soft.json = HipLab 新成片）
  batches/ revisions/ qa-reports/ data/   历史批次、修订稿、QA 记录、App 选用清单
runtime/             渲染时启动的 3D 场景（原 3D-Body 根目录的 index.html、src/、public/coach、public/anatomy 中渲染用到的部分）
tools/               人物模型制作工具：blender/（Snow 派生教练、健身/肌肉参考体）、mannequin/（灰色人台头）、cloth/（衣服蒙皮）、face/
assets/              blender-studio-source/SOURCE.md（Blender 源文件获取说明；.blend 本体不进 Git）
media/               成片素材清单 manifest.json + ingest / pack / sync 脚本（见 media/README.md）
catalog/             动作总表、逐项文案、配方与 AI 标签，另存历史兼容目录
docs/                人物标准、动作批次与审核记录；docs/consumers.md 是 App 接入说明；docs/migration/ 是迁移对照表
licenses/            three / lucide 许可、动作媒体署名
package.json         根目录 npm 工程（three 0.170.0、lucide、vite 7.3.6），vite.config.js 把 root 指到 runtime/
```

## 环境

- Node `^20.19.0 || >=22.12.0`；Python 3（渲染需要 numpy、scipy、Pillow；media 脚本只用标准库）；ffmpeg（带 libx264）。
- Playwright + Chromium（不在 package.json，按需 `npm i --no-save playwright@1.48.2 && npx playwright install chromium`，config 里 `playwright_module` 填 `../node_modules/playwright/index.mjs`；详见 START-HERE）。无 GPU 时用 SwiftShader（`--use-gl=swiftshader --enable-unsafe-swiftshader`）；Windows 4080 用 `config.windows.example.json` 里的 `--use-angle=d3d11`。

```bash
npm ci                                   # 仓库根目录（需完整 clone：verify 要读基线提交 1adcab8，--depth 1 会失败）
cp drill-anim/config.example.json drill-anim/config.json        # Windows: config.windows.example.json
# 编辑 config.json：playwright_module、playwright_browsers_path、font、out_dir、work_dir（app_dir 保持 ".."）
```

## 验证

```bash
node drill-anim/verify.mjs               # 规格/模型源哈希契约（不渲染）
python drill-anim/test_portability.py    # 文件系统保护与路径解析
python -m unittest discover -s media/tests -v   # 素材脚本
```

## 历史 v2 渲染与复现

2026-10-21 的六动作五皮肤 r2 试制获确认并合入 main，v2 的历史分层渲染及派生可查[分层工具](drill-anim/tools/v2/README.md)与[动作包工具](tools/action-package-v2/README.md)。随后生产分支以 `library-v2-20261022-r1` 保存 189 个动作的第一版，快照当时整体待审核。

2026-10-24，PR #15 的新手部与七项专用修订源码已按用户授权合入 main，内容提交为 `335a033569e223487ab2fd37ba036801fdbb6a3d`；合入后文档保存及推送身份见[台账](docs/version-ledger.md)。该次本机审阅入口为 `F:/PoseHub-v2-pilot/pr15-final-review-20261024/index.html`，复现命令见[合入前交付记录](docs/pr15-local-repair-delivery-20261024.md)。该次手部采用已确认的 native-r3；独立握持、过头臂屈伸、脚背拉伸和低位穿针各固定自身版本。穿针式仅为低位小范围候选，原高位起点未恢复；所有动作保留待用户审核状态。该入口不是新版 App 发布包。

六动作试制的 `F:/PoseHub-v2-pilot/neck-fix-r2/`、60 份视频和 catalog draft.2 仍按原批次保留，见[试制记录](docs/action-package-v2-pilot-20261021.md)及[颈部修复记录](docs/neck-material-fix-20261021.md)。不以 PR15 的独立模型自动替换旧批次。

下面旧命令用于历史配方复现，不作为 v2 新生产入口：

```bash
python drill-anim/drill.py render deltoids-A --frames 0,63,120 --jobs 1        # 先预览几帧
python drill-anim/drill.py render h-9090-liftoff --jobs 1                       # 全片：mp4 + gif + 拼图 + QA
python drill-anim/drill.py render h-9090-liftoff --theme themes/glow-b.json     # 方案 B 外观
```

`drill.py` 会在 `app_port` 上自动启动 Vite（根目录 `vite.config.js`，root=`runtime/`），渲染完自动关掉。整机最多两路渲染、每路 `--jobs 1`；已有同名成片默认拒绝覆盖（要覆盖需显式 `--overwrite`）。更多参数和 spec 格式见 [drill-anim/README.md](drill-anim/README.md)。

2026-10-21 新版人体已随 [PR #12](https://github.com/mhgd3250905/3D-Pose-Hub/pull/12) 合入 main 并推送，基础生产配方仍为 `training-human-v2plus` / `1.0.0-rc2`：原配色、动作肌群高亮、不显示肌群分区线，新版躯干/四肢/手与原 v2 头。普通旧 spec 和历史批次按原配方；PR15 专用修订显式绑定各自独立模型和 loader，不改变 [生产配置](drill-anim/models/current-production.json)。全库制作快照、用户审核、App 接入与公开媒体分别记在 [版本对齐台账](docs/version-ledger.md)。

## App 素材分发

App 读取渠道指针所固定的 pack 目录与内容指纹，按动作条目定位成片、封面和语音。渠道与目录版本见[版本台账](docs/version-ledger.md)，接入流程见[App 素材说明](docs/consumers.md)。

### 历史 ZIP 制作

早期公开媒体每版保存一个 `pose-hub-media-v<版本>.zip`，由主线维护方上传云盘。绿幕与透明母帧作为制作归档保留。

制作新版本时先设置新的版本号和实际素材目录。以下以 v0.2.0 制作过程为例；已发布版本不能重新 ingest。

```powershell
Copy-Item media/config.example.json media/config.json  # 设置本地 src 和规则
py media/tools/ingest.py --version 0.2.0 --dry-run
py media/tools/ingest.py --version 0.2.0
py media/tools/pack.py --version 0.2.0
```

ZIP 内按清单 `file` 命名，只有媒体，不含清单。上传后在版本发布记录和清单登记公开链接、ZIP 大小和 SHA-256，才标为 `published`。主线维护方按用户授权直接提交推送 main，不开清单 PR。已发布包与条目固定，内容变化发新版本。详见 [media/README.md](media/README.md)、[v0.2.0 soft-v1](media/releases/0.2.0.md) 与 [v0.1.0](media/releases/0.1.0.md)。

### 历史 ZIP 消费端接入

App 保存固定版本的 lock、`media/tools/sync.py` 的单文件副本，以及同一发布提交的清单副本。下载 ZIP、核对 SHA-256 并解压后：

```bash
python tools/pose_hub_sync.py --lock pose-hub.lock.json --from-dir ./pose-hub-media-v0.2.0
python tools/pose_hub_sync.py --lock pose-hub.lock.json --check
```

历史 ZIP 同步工具逐文件核对大小与 SHA-256。详见 [Windows、macOS 与离线接入示例](docs/consumers.md)。

## 历史 AI 目录

`catalog/catalog.json` 保存 0.3.0 / formatVersion 1 的 142 个稳定 ID，以及 PR #13 合入的 `rhythm` 字段。2026-10-29 记录的 441 是当时的规格文件数，含多份修订。旧的 v2 六层合同、动作包与目录修订仍可按固定来源复现。[v2 动作包](catalog/v2/README.md) · [历史 AI 索引](catalog/action-library/index.md) · [版本管理](docs/version-management.md)
