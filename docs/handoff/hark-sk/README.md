# hark-sk 交接文档（3D-Pose-Hub）

> 写给以后接手 Pose-Hub 工作的人或 agent。作者是 **hark-sk**，即开哥（仓库所有者 mhgd3250905）的 Hark 助手，GitHub 账号 `uuugk`，飞书群里的机器人名「hark-sk」。
> 编写时间：2026-12-07 01:xx（UTC+08:00）。下文的「现状快照」是这个时间实查的；之后的变化以 `docs/version-ledger.md`、`git`、公开指针为准。
> 事实尽量带出处（提交 hash、PR 号、日期）。查不到的写「未核实」。

## 目录

| 文件 | 内容 |
|---|---|
| [README.md](README.md) | 本页：入口、项目一句话、我做过的范围与时间线、现状快照 |
| [WORKFLOW.md](WORKFLOW.md) | 端到端流程：编动作 → 自检 → 样片 → 正式渲染 → 发 pack → 切指针 → SDK/App 跟进，含真实命令和路径 |
| [LESSONS.md](LESSONS.md) | 踩过的坑：现象 → 原因 → 做法 → 出处 |
| [DECISIONS.md](DECISIONS.md) | 开哥拍过板的标准与规则，附日期 |
| [AUTHORITY.md](AUTHORITY.md) | 授权边界（什么先问、什么直接做），协作方分工，飞书派单规则 |
| [OPEN-ITEMS.md](OPEN-ITEMS.md) | 没做完的、等开哥决定的事 |

先读仓库自带的 [`AGENTS.md`](../../../AGENTS.md)、[`docs/START-HERE.md`](../../START-HERE.md)、[`docs/version-ledger.md`](../../version-ledger.md)，再读本目录。本目录不替代它们，只补「hark-sk 这条线上的经验和现状」。

## 项目一句话

3D-Pose-Hub 是所有健身/Breaking 动作演示的**唯一源头**：在这里写动作 spec 和配方（recipe）、用 Three.js 场景渲染成片，再打成带目录、语音的「pack」上传到 Cloudflare R2（公开域名 `media.uuugk.win`），通过 dev / beta / stable 三个渠道指针分发给 ugk-3d-pose-sdk，HipLab、Flare（3D-Body）、SmartFit、AirFlare 等 App 都经 SDK 读取。

## 我负责过的范围

| 时间 | 范围 | 主要产出（出处） |
|---|---|---|
| 2026-10-17 | 受邀成为协作者（GitHub 邀请 `uuugk`） | — |
| 2026-10-18 | 只读评估仓库，给「AI 训练计划 App」做素材调研 | 无仓库改动 |
| 2026-11-03 ~ 11-12 | 动作 AI 打标（词表、schema、249 个动作标签） | PR #26 → 经汇总 PR #40 合入 main（2026-11-12） |
| 2026-11-09 ~ 11-10 | 肘部「糖纸拧转」修复、ROM（关节活动范围）规范草案、26 个动作 | PR #39（2026-11-12 合入），`tools/elbow-handoff-1109/` |
| 2026-11-10 ~ 11-12 | 人体关节局部优化：肩腋窝 r1/r2、抖动筛查与修复 r1 | 分支 `codex/joint-shoulder-axilla-r1` @ d0caccd（r2-v12）、`codex/jitter-fix-r1` @ bc90dcf（r2-v13） |
| 2026-11-12 | 汇总各分支进 main；V4 收尾 | PR #40（c6e5c16）、PR #41（d6fb47c，V4 代码基准） |
| 2026-11-13 ~ 11-15 | 动作包核对 r3（249 个动作的剂量、节奏、文字、voiceGuide），语音去节拍口令 | PR #42（a6573f1）、PR #43（e4c3c78）；r2-v14/v15/v16 |
| 2026-11-14 ~ 11-18 | 三渲二（日漫）画风探索 → V5 成片 | PR #44（94ff057，tag `body-v5-accepted-20261118`）；r2-v18 |
| 2026-11-16 | 主题皮肤 theme-r1（r2-v17 上线后当晚撤回） | 见 DECISIONS |
| 2026-11-19 ~ 11-22 | 托马斯补充 12 个动作、Flare 2.0 新动作 8+16 个、旧动作准确性审计 r1（与 hark-qua 分工修） | r2-v19…r2-v23；PR #46（b61e5676，tag `pack-r2-v23-20261122`）、PR #47（tag `milestone-2026-11-thomas`）、PR #48 |
| 2026-11-23 ~ 11-24 | 旧动作修复 r2 发布；接手 Codex-3D-PoseHub 的 vision-fix-r1 并发布 | PR #49/#50/#51/#52；tag `pack-r2-v24-20261124`、`vision-fix-r1-accepted-20261124`、`pack-r2-v25-20261124` |
| 2026-11-25 ~ 11-29 | Flare 练前热身 r1–r5、穿针回退、手指朝外变体 | r2-v26…r2-v32 |
| 2026-11-27 ~ 11-30 | Air Flare（breaking-airflare）进 pack 及多轮轨道/循环/形变更新；视觉审核修复 39 动作 | r2-v30、r2-v33…r2-v40；AF 独立指针 `af-plans/dev` |
| 2026-12-01 ~ 12-02 | 视频素材库 vid-library r1–r7（给 hark-qua 做视频用的透明底片段）；分支盘点并合主线；23 个备用动作进 main | PR #53（2957af8a）、PR #55（21272aaf） |
| 2026-12-03 起 | 主要转做 Pose Studio（另一个仓库 [mhgd3250905/pose-studio](https://github.com/mhgd3250905/pose-studio)，本文不写） | — |
| 2026-12-07 | 接了「刀刻特Yao」健身动作补充任务（`sk/fitness-yao`），**未开工** | 见 OPEN-ITEMS |

`r2-v41` ~ `r2-v44`（2026-12-03，全身补全 r2/r3、手腕哑铃下摆改名）不是我主导的，是否参与「未核实」，按台账为准。2026-12-04 之后仓库里大量 `hark/*`、`qua/*`、`antigravity/*`、`codex/fitness-r14-*` 分支来自其他 agent，**不是 hark-sk 的工作**（`hark/` 前缀不代表 hark-sk，具体是哪个 Hark「未核实」）。

## 现状快照（2026-12-07 01:08 UTC+08:00 实查）

### main 与线上指针

- `origin/main` = `9f22b1329bf7c11a153e211443f6747b6356f40e`（2026-12-03 18:50，「Archive Pose-Hub r2-v44 name and voice update」）。
- 公开指针（`curl https://media.uuugk.win/pack/channels/<渠道>.json` 实读）：

| 渠道 | pack | catalog_sha256 | 字节 | min_sdk | published_at | plans |
|---|---|---|---|---|---|---|
| dev | r2-v44 | `aebb8ff664054fe9e0247d76cdb070ab7dcfa9866be0f8be6b1bb843284a8317` | 7,233,960 | 0.8.0 | 2026-12-03 18:47 | flare-plans-r5 |
| beta | r2-v44 | 同上 | 同上 | 0.8.0 | 2026-12-03 18:48 | flare-plans-r5 |
| stable | r2-v44 | 同上 | 同上 | 0.8.0 | 2026-12-03 18:49 | flare-plans-r5 |
| af-plans/dev | r2-v40 | `46f43086451154ce860825a399d2be8aa4f9c90582098de97f1e1f1a7ff85172` | 6,331,805 | 0.8.0 | 2026-11-30 18:07 | af-plans-r1 |

（与 `docs/version-ledger.md` 2026-12-03 回读一致；`af-plans/beta`、`af-plans/stable` 截至 2026-11-30 是 404，本次未复查。）

### 最近的 tag（`git ls-remote --tags`，共 36 个）

| tag | 指向 | 说明 |
|---|---|---|
| `fitness-rc6-20261205` | f6e6ace6（轻量） | 其他 agent 的 audit-r1 候选包（非 hark-sk） |
| `milestone-2026-12-full-body-gaps-r3` | 31492275（注释 tag；提交 46785aac） | 全身补全 r3（r2-v43） |
| `milestone-2026-12-full-body-gaps-r2` | e1e02011（注释 tag；提交 f1051bec） | 全身补全 r2（r2-v41/v42） |
| `pack-r2-v25-20261124` | 8c7bd108（注释 tag 对象；合并提交 db760ba4） | r2-v25 |
| `pack-r2-v24-20261124` | 465b4aad（注释 tag；合并提交 923d1bad） | r2-v24 |
| `vision-fix-r1-accepted-20261124` | fbd92f1c（注释 tag；合并提交 6385765c） | PR #50 |
| `milestone-2026-11-thomas` | 1ecdca8c | PR #47 阶段台账 |
| `pack-r2-v23-20261122` | b7b9f201（注释 tag；合并提交 b61e5676） | r2-v23 |
| `body-v5-accepted-20261118` | 94ff057a | PR #44 V5 |

更早的 tag 是 10 月的人体模型里程碑（`v2plus-*`、`body-v3-r7-accepted-20261028`、`skins-look-r2-approved`、`v0.1.0-import`）。

### 仍开着的 PR（`pulls_list state=open`）

| PR | 分支 | 说明 |
|---|---|---|
| #24 | feat/body-v3 | 10 月 body-v3 Draft，比 main 多 25 个提交、落后 876；不是 hark-sk 的 |
| #34 | codex/foot-angle-r1 | 分支已全部在 main 里（ahead 0），PR 未关 |
| #35 | codex/band-fix-r1 | 同上，内容已经由 PR #40 汇总合入 |
| #36 | codex/fig4-ankle-r1 | 同上（PR #40） |
| #37 | codex/open-book-arm-r1 | 同上（PR #40/#41） |

#34–#37 关闭与否要问开哥（关 PR 属于仓库管理动作，我没有授权）。

### hark-sk 名下没进 main 的分支（`commits_compare main...<分支>` 实查）

| 分支 | ahead / behind | 内容 | 状态 |
|---|---|---|---|
| `codex/vid-library-r7-bboy-freeze` | 13 / 65 | Breaking 静态定格 1–6 号（baby freeze v7 暂定，2–6 号沙箱样帧） | 待开哥审 2–6 号 |
| `codex/vid-library-r6-wgs-p4` | 2 / 65 | 世界最伟大拉伸 P4 错误示范（骨盆翻）+ 正确版 | 已交付 `qa/vid-library-r1` 的 `deliver/r6-wgs-p4/`（clips + qa，实查存在）；需求方验收「未核实」 |
| `codex/vid-library-r8-airflare-loop-kp` | 3 / 65 | AF 循环关键点 | 已被需求方 r8b 取代，不用 |
| `codex/voice-no-tempo-publish` | 1 / 425 | r2-v16 发布工具（已上线，未开 PR） | 历史，可留 |

其余发布分支（`codex/*-publish`、`codex/*-pointer-*`）都已在 main 里（ahead 0），保留作发布记录。`qa/*` 是孤立分支（放样片总览、交付物），不合 main。
