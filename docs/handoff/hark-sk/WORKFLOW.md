# 端到端流程（hark-sk 实际用过的做法）

> 这是 2026-11 ~ 12 月 hark-sk 在这条线上**实际跑通**的流程。命令和路径来自仓库里的工具和发布卡；具体某一版的参数（版本号、SHA、名单）每次都不同，**以当次的发布卡为准**，不要照抄本页里的数字。
> 仓库通用规则（spec 只增不改、SHA 登记、verify）见 [`AGENTS.md`](../../../AGENTS.md) 和 [`docs/START-HERE.md`](../../START-HERE.md)，本页不重复。

## 0. 两台机器、三种角色

| 角色 | 在哪 | 能做什么 | 不能做什么 |
|---|---|---|---|
| 编动作的 agent（hark-sk 等） | Hark 沙箱：Linux、**2 核、约 8 GB 内存、无 swap、无 GPU**（SwiftShader） | 读写 spec / 配方 / 文字、跑 verify 与自检、低清预览帧（`--pr 0.5`）、写发布工具与任务卡、推分支、开 Draft PR、沙箱 SDK 预检（只读） | 全片渲染、母帧、正式导出、上传 R2、写指针（这些在渲染机上） |
| 本机渲染机器人「Codex-3D-渲染」 | 开哥的 Windows 机（RTX 4080），工作目录 `F:\PoseHub-v3\`（`runs\` 渲染输出、`app-pack\r2-vNN\` 打包、`work\<任务>\` 上传与回滚文件） | **只照抄任务卡里的命令**：拉代码、渲染、导出、合成语音、上传、写指针、推 QA 分支、在飞书话题回报 | 判断画面好坏、对机位、改代码、自己重试别的命令（开哥 2026-11-11 原话：它「只负责执行渲染和上传，无判断能力」） |
| 开哥 | 主聊天 / 飞书群 / 真机（REDMI） | 拍板标准、看样片、放行上传/发 pack/切指针/合并/tag、真机验收 | — |

渲染机工作树：2026-12-02 之前一直用 `E:\AII-3D\3D-Pose-Hub-worktrees\human-polish-v3-20261110`；2026-12-02 00:33 发现整个 `E:\AII-3D\3D-Pose-Hub-worktrees` 目录消失（原因未核实），之后每个任务在 `F:\PoseHub-v3\work\<任务名>` 新建工作树（见 LESSONS「渲染机工作树消失」）。

## 1. Git 基线（开哥 2026-11-22 规定，每次开工第一步）

```bash
git fetch origin --prune
git checkout -b <新分支> origin/main          # 或基于明确指定的上游分支/提交
git status --porcelain                        # 必须干净
git rev-parse HEAD origin/main                # 确认基于最新
```

- 写给渲染机或其他 agent 的任务卡里**也要写这一步**：`git fetch origin` → `git checkout --detach origin/<分支>` → `git rev-parse HEAD` 必须等于卡里写的 40 位 → `git rev-parse origin/<分支>` 必须相同 → 用 `git merge-base --is-ancestor <基线> HEAD` 核对基线。
- 分支命名：hark-sk 的活基本用 `codex/<主题>-rN`（制作）、`codex/<主题>-publish`（发布工具与卡）、`codex/<主题>-pointer-<渠道>`（切指针工具与卡）、`qa/<主题>`（孤立分支，放样片总览、交付物，不合 main）。新约定：本次交接分支前缀 `sk/`。
- 普通推送，**不 force、不改历史、不删远端分支**（删除要问开哥）。

## 2. 编动作

### 2.1 一个新动作要有的东西

| 东西 | 位置 | 说明 |
|---|---|---|
| spec | `drill-anim/specs/<id>.js`（修订另存 `<id>-rN.js` 或新 id） | 已有文件不覆盖。共享工具模块 `specs/_*.mjs` 改了要在 `verify.mjs` 登记哈希 |
| SHA 登记 | `drill-anim/data/home-pr-candidates.json` | LF 规范化 sha256，命令见 START-HERE §6 |
| 配方 recipe | `catalog/production/<批次>/recipes/<id>.json` | 固定 spec 文件与指纹、人体、手型、外观、机位；由批次的 `gen-recipes.py` 生成 |
| family | `catalog/production/<批次>/family.json` | 批次内动作族、变体关系 |
| v3 文字 | `catalog/production/v3-text/<id>.json`（新批次也可能在批次目录的 `text/`） | 名称、要领、常见错、注意事项、剂量 `defaultDose`、训练节奏 `training`、难度、`voiceGuide`；规范是 `catalog/production/v3-text/STYLE.md` |
| AI 标签 | `catalog/ai-tags/actions/<id>.json` | 维度见 `catalog/ai-tags/vocabulary.json`（`scenes`、`requiredEquipment`、`primaryMuscles`、`difficulty` 等 33 维） |
| 标准与自检 | `tools/<批次>/standards/<id>.json/.md`、`precision.py` / `check.mjs` | 逐动作可量化标准（见 2.3） |

### 2.2 怎么编（hark-sk 的套路）

1. **先查重**：在 main、远端相关分支、`catalog/ai-tags/library-index.md` 里查同名/同动作，避免重复 id（例：热身 r1 的 90/90 换髋与 `s-9090` 是同一个动作，2026-11-25）。
2. **先弄清正确姿势**：没把握的动作先查网上图片/视频或教练资料（开哥 2026-11-09 要求）。参考视频只用来理解动作，画面统一用 V5。
3. 照同场景、同支撑方式的已有 spec 抄一份改，坐标约定看文件头注释（头朝 +Y、身体左侧 ±X、哪只手脚固定）。地面动作常用 `serratus-A` 的坐标约定（头 −X、左 +Z）。
4. 用批次的 `gen-recipes.py` 生成配方；改了 spec 就重算 SHA、重生成配方。

### 2.3 自检（沙箱就能跑）

```bash
node drill-anim/verify.mjs                          # 源契约；注意：需完整 clone（浅克隆报 Original spec inventory unavailable）
python3 drill-anim/test_portability.py
python3 tools/action-package-v3/text.py             # 文字规范；附加 --tempo（节拍口令，目标 0）、--dupes（跨动作重复句，目标 0）、--weak（书面/空泛词）
python3 tools/ai-tags/validate.py --strict
python3 tools/ai-tags/index.py --check              # 动作总表是否过期
python3 catalog/tools/validate_catalog.py           # 目录校验（2026-12-02 合主线时 142/0）
```

- 预知问题：`verify.mjs` 全库校验从 2026-11-24 起被历史模块 `_thomas-sup-wrist-r2.mjs` 的指纹拦截（预先存在，台账里也写了），PR 里要区分「预先存在」与「本次引入」。
- 逐动作标准 + 自检脚本：托马斯补充起（`tools/thomas-sup/standards/`、`precision.py`），每个批次一套（如 `tools/flare-warmup-r4/{standards,precision.py,check.mjs}`）。标准写**可量化**的项：关节角范围、接触点离地/离垫毫米、重心落在哪个支撑面内、膝对第二脚趾、肘窝朝向、前臂扭转上限等。
- 通用解剖检查用**世界空间可见几何**（见 LESSONS「bind 骨骼角误报」），工具 `tools/legacy-audit-r1/audit.mjs`（需在仓库根起 Vite，端口 8857）。
- 出图：多视角静态小图（正/侧/3/4/俯）、关键帧 + 循环首尾、修前修后并排。开哥要求验收只看小尺寸静态帧多角度，不出大图（2026-11-09）。

### 2.4 样片（渲染机）

- 每个批次有一个 `tools/<批次>/produce.mjs`，固定 `RENDER=<内容提交 40 位>`，只渲染卡里列的 id。样片卡放 `tools/<批次>/cards/samples-<短 hash>.md`。
- 卡的固定写法：路径变量、红线、A 步 Git 基线对齐、逐步命令、每步「回报什么」、出错就停并原样回报。参考 `tools/flare-warmup-r2-v32/publish/PUBLISH-R2-V32.md` 的格式。
- 输出 `F:\PoseHub-v3\runs\<日期>_<批次>_<短 hash>\samples`，总览推 `qa/<批次>` 孤立分支。
- 我（编动作的 agent）看总览首/中/末帧和重点帧，再交开哥看。

## 3. 正式渲染 → 发 pack（发布卡）

一次发布 = 一个 `codex/<主题>-publish` 分支 + `tools/<主题>/publish/`（或 `tools/app-pack/`）下的：

| 文件 | 作用 |
|---|---|
| `PUBLISH-<版本>.md` | 渲染机任务卡（只上传，不切指针） |
| `build_r2_vNN.py` | 以上一版线上目录为基线，只替换/追加名单内动作，生成新 `catalog.json`、语义目录 `catalog/catalog.json`、`report.json`、`media-receipts.json`、`plan.json`（上传清单） |
| `verify_r2_vNN.py` | `snapshot`（上传前存三个指针原文）、`local`（本地文件核对）、`absent`（新对象键线上必须还不存在）、`online`（上传后逐个回读） |
| `test_publish.py` | 发布工具自测（只用临时目录、不联网），卡里写死期望的通过数 |
| `*_preflight_test.dart` / `catalog*_check.dart` | SDK 预检测试文件，放进临时 SDK worktree 跑 |
| `base-r2-vMM/`、`live-before/` | 基线目录与上线前指针快照（git 内固定字节） |

发布卡的步骤（r2-v24 起基本固定，字母可能因批次增减）：

- **A 准备**：渲染锁 `$R\_run\LOCK` 不在、`render.json` 的 renderCommit 对、Git 基线对齐、`test_publish.py` 全过、`verify snapshot` 存三个指针原文、`pack/r2-v(NN)` 和下一个号线上都是 404、F 盘余量。
- **B 导出**：同一个生产导出器、同一套参数（x264 crf27 slow，720×1440 yuv420p，上 RGB 下 alpha；cover 640 webp、thumbnail 192 webp、质量 80），只导出名单内动作。
- **C 语音**：只合成文字变了的片段（没变就复用旧对象，build 逐句核对）。
- **D build + 本地核对**：`build_r2_vNN.py --out $P --source-commit $C --render-root $R --media-root $P`，最后一行 `"ok": true`、`problemCount` 0、上传数/替换数/沿用数与卡一致；两次 `Get-FileHash` 对上 build 输出。**D′**（大批次才有）：出总览后停，等我/开哥放行。
- **E 本地 SDK 预检**：在 ugk-3d-pose-sdk 建多个临时 worktree（各固定 SDK 版本提交：0.8.0 `036b5fcd`、1.0.1 `85b57fda`、1.0.2 `e23f3ba0`、1.0.3 `5570c93b`、1.0.3-detail `e43d3832`、1.0.4 `bc1055e8`，后来加 1.0.5 `5dcb0555`），放入预检测试，用本地 `pointer-preview.json` 跑；plans 只有 1.0.2 起才有。
- **F 上传**：只追加新对象键，**不覆盖、不删任何已有对象**；F 开始后（`upload.log` 出现任何 PUT）不准再重跑导出或 build。
- **G 线上回读**：`verify online`，逐个对象 200 + 字节 + SHA。
- **H/I 收尾**：报告、临时 worktree 清理（`git worktree remove`，不 prune 别的）。

上传卡**不写任何指针**；指针另开一张卡（见 4）。

## 4. 切指针（指针卡）

- 工具：`tools/<主题>/publish/pointer_r2vNN.py`（各版都有一份，如 `tools/r2-v40/publish/pointer_r2v40.py`、`pointer_r2v40_bs.py` 管 beta→stable）+ `test_pointer_*.py` 自测 + `POINTER-<版本>-<渠道>.md` 卡。通用版本 `tools/app-pack/catalog_pointer.py`。
- 指针格式（`pack/channels/<渠道>.json`，约 551 B）：`schema`、`pack`、`catalog`（URL）、`catalog_sha256`、`catalog_bytes`、`min_sdk`、`published_at`、`plans{version,url,bytes,sha256}`。
- 顺序：**dev → beta → stable，一个渠道一个门禁**：
  1. `prepare`：生成新指针、算 SHA，线上只读核对当前值等于卡里写的「切前值」；
  2. `gate <渠道>`：前一渠道已 done；
  3. 写入：R2 `GET` 拿 ETag → `PUT` 带 `If-Match`（防并发覆盖；R2 返回的是**弱 ETag** `W/"..."`，脚本要接受，见 LESSONS）；
  4. 回读：公网 `curl` 指针 SHA = 预期；
  5. 线上 SDK 预检：各版 SDK 对线上渠道跑 `checkNow`，期望 `updated`、目标 pack、`problems []`，有 plans 的版本 `plans.updated`；
  6. 失败就停在当前渠道，按 `F:\PoseHub-v3\work\<任务>\rollback\<渠道>.json`（或早期的 `pointer-rollback.json`、`stable-rollback.json`）写回原值。
- 每次切完我自己再公网回读一遍，报开哥时附：新旧 pack、指针 SHA、回滚文件路径。
- **谁看得到**：开哥 2026-11-18 说以后在 HipLab 里看动作更新；Hip 正式包读 stable（推断），所以 dev/beta 上线他在手机上看不到。Flare 测试包可以出 dev 渠道版（vc2095、vc2101 等）给真机验。
- AF（AirFlare App）有独立指针 `pack/channels/af-plans/dev.json`（2026-11-29 起），切共享 dev 时如果 AF 也要跟，要同时切它。

## 5. SDK 与 App 跟进

- SDK（mhgd3250905/ugk-3d-pose-sdk）**内置包**只内置目录 + standing 首帧，视频按需下载（开哥 2026-11-16）。升级内置包：`tool/sync_bundled_pack.py`（2026-11-24 加了 `--channel dev`），新分支 + Draft PR，合并和 tag（`ugk_trainer-vX.Y.Z`）要开哥放行。版本：1.0.0（r2-v18）→1.0.1→1.0.2（r2-v23）→1.0.3（r2-v24）→1.0.4（bc1055e8）→1.0.5（r2-v40，5dcb0555，2026-12-02）。
- Flare（3D-Body 仓库）和 HipLab 锁 SDK tag 出测试包，真机验收后合主线、打 tag。由各自的本机 Codex agent 执行，hark-sk 只派单与核对。
- 素材更新规则（开哥 2026-11-18）：展示类（目录、封面、缩略图、首帧）开 App 检测到新版就下载并持久保存；训练类（动作视频、该动作语音）点开动作再下。

## 6. 语音

- 规范：`STYLE.md` §8「讲解不是指挥」：报数保留；次数类不绑相位口令，每组 ≤2 句、间隔 ≥2 下；计时类 8–10 秒一句防空白；中文 ≥5 字 / 英文 ≥3 词；`text.py --tempo` 必须 0。
- 合成：渲染机上跑（edge-tts 类，具体脚本随批次：早期 `tools/vnt/voice_resynth.py`（在 `codex/voice-no-tempo-publish`）、后来 `tools/voice-v2/build.py`、`tools/app-pack/voice_fill_*.py`）。只合成文字改了的片段；共用词（数字、秒数）随包下发。
- 沙箱可做「语音预检」：解析全部 voiceGuide、核对讲解句都有语音、文字一致（2026-11-14/15 做过 249/249）。
- 计划口播（plans 的 voiceCue）是另一套清单 `flare-plan-voice-rN`，跟 `flare-plans-rN` 一起发。

## 7. 版本与 tag

- pack 号只增：`r2-v(N+1)`，作废的号不复用（r2-v17 主题皮肤撤回后号码保留）。上传过的对象永不覆盖。
- 一个 pack 合入 main 时打注释 tag `pack-r2-vNN-<YYYYMMDD>`；阶段里程碑打 `milestone-<YYYY-MM>-<主题>`；验收版打 `<主题>-accepted-<YYYYMMDD>`。**tag 都要开哥放行**（本交接文档的 tag 是开哥本次明确要求的「做好标记」）。
- 每次发布写进 `docs/version-ledger.md`（台账）：pack、目录 SHA、切换时间、SDK 预检结果、回滚文件位置。

## 8. 视频素材库（vid-library）

给 hark-qua 做科普/宣传视频用的透明底动作片段，不进线上 pack。

- 分支 `codex/vid-library-rN`，工具 `tools/vid-library-rN/`（`clips.json` 两层：render 母帧 / clip 剪辑，`compose-vid.py` 合成，`produce.mjs` 渲染，`gen-recipes.py`，`selfcheck-*.py`）。
- 规格：720×1440、30 fps、上 RGB 下 alpha、透明底、全身留边、4–12 秒可循环、V5 日漫同光照；道具进渲染、背景不要；逐帧 2D 关键点 JSON（髋膝踝肩腕，像素坐标，与视频同坐标系）。
- 命名：`vid-<类别>-<技巧/部位>-<内容>-<机位>[-slow]`，错对加 `-wrong` / `-right`。
- 交付：hark-qua 访问不到 F 盘，交付推 `qa/vid-library-r1` 分支的 `deliver/<批次>/`，附 sha256、帧数、关键截图。验收通过的片段登记在 `catalog/vid-library/index.json`。
