# Hark（hark-mhgd）Pose-Hub 交接包 · 2026-12-07

写给接手 Pose-Hub（`mhgd3250905/3D-Pose-Hub`）动作库工作的下一位 agent。内容来自 Hark 的工作记忆、每日日志、沙盒工作目录和本仓库各分支的实际状态，截至 **2026-12-07 01:10（UTC+08:00）**。

> 本目录只是交接文档，不改变任何规范。与仓库根目录 [AGENTS.md](../../AGENTS.md)、[docs/BODY-ROUTING.md](../BODY-ROUTING.md)、[docs/version-ledger.md](../version-ledger.md)、`catalog/production/v3-text/STYLE.md` 冲突时，以那些文件为准；与开哥本人新指示冲突时，以开哥为准。

## 一页速览

- **项目是什么**：所有 App（Flare/托马斯、HipLab、手腕、AF 等）共用的 3D 动作总仓库。动作只增不删，各 App 通过 R2 公开 pack + 渠道指针（dev/beta/stable）经 SDK 取用。
- **线上现状**：dev/beta/stable 全部 `r2-v44`（340 项 = 339 训练动作 + 1 个 Air Flare 展示），AF 计划 dev 仍 `r2-v40`。`main` = `9f22b132`（Archive r2-v44）。
- **待发布的大候选**：健身扩库 + 全库审核的冻结候选 `qua/user-fix-r1 @f6e6ace6`（tag `fitness-rc6-20261205`，499 个动作），**未上传、未切指针、未合 main**，等开哥安排。
- **r14 扩库线**（12-06 起）：在 rc6 之上又做了约 100 条新动作，分散在十几个分支，尚未整合成 `fitness-r14-final`。12-07 00:58 开哥终审一批 24 条：**23 条通过，#13 侧坐椅边胯前拉伸返修中**。
- **今晚（12-07 凌晨）在做**：Hark + hark-sk 两方合作看 B 站「刀刻特Yao」全部投稿（424 条，新→旧），库里没有的有用动作全部做；**不渲染**，互审通过后推 `hark/fitness-yao`、`sk/fitness-yao`。
- **红线**：上传 R2、切指针、合 main、打发布 tag、送审/上架、花钱、对外发布，一律先问开哥本人。

## 文件索引

| 文件 | 内容 |
| --- | --- |
| [01-项目与仓库结构.md](01-项目与仓库结构.md) | 定位、目录结构（catalog/production、specs、recipes、v3-text、ai-tags、scenes、family、home-pr-candidates）、人体路由、R2 发布与指针 |
| [02-角色与协作.md](02-角色与协作.md) | 开哥与各 agent 分工、飞书群规则、open_id 表、relay 用法、巡群/发消息脚本、语音 MP3 |
| [03-动作制作全流程.md](03-动作制作全流程.md) | 选题查重 → 制作规范 → 文案规则 → 校验命令 → V5 数值验收 → 预览 → 代审/终审 → 渲染验收 → 发布 |
| [04-版本历史与里程碑.md](04-版本历史与里程碑.md) | r2-v10 → r2-v44、AF、视觉审核 r2-v40、健身 b1–b18、meta-r1、audit-r1、rc6、r14、刀刻特Yao 线 |
| [05-当前状态-2026-12-07.md](05-当前状态-2026-12-07.md) | 终审 23 条与提交号、#13 返修、所有 r14 分支头、待审/待定事项、今晚 Yao 线分工、下一步清单 |
| [06-踩坑与教训.md](06-踩坑与教训.md) | 每条：发生了什么、原因、怎么规避 |
| [07-授权边界.md](07-授权边界.md) | 哪些可自主推进、哪些必须先问开哥（含历次授权原话与范围） |

## 接手后第一件事

1. 读 [05-当前状态](05-当前状态-2026-12-07.md) 的「下一步清单」。
2. 跑一次巡群（见 02），确认 hark-sk 的 Yao 线进度和 #13 返修、Codex `36e77d7e`、Anti `09a606a1` 的最新回执。
3. 任何会动线上的事（上传/指针/main）先问开哥。

## 沙盒内相关路径（Hark 工作区，非本仓库）

这些路径在 Hark 的沙盒里，本机 agent 看不到；列出来是为了 Hark 系接手者能直接找到。

- `/workspace/work/posehub-fitness/`：候选表 `candidates*.md`（r1–r14j、r14-yao）、查重底表 `all-ids.tsv`（541 行，main + 全部远端分支）、`lib499.tsv`（rc6 的 499 条）、飞书脚本 `scan.sh` / `fq.sh` / `send_lib.py`、预览产物 `b1/…b48/`、语音包 `r14/voice-out/packages/`。
- `/workspace/work/review21/`：12-07 终审话题的条目表 `items.txt`、转图脚本 `fw.py`。
- `/workspace/work/yao/`：刀刻特Yao 全量投稿清单 `list.txt`（424 条）、已看 `seen.txt`、第一波分片 `w1_0..5.txt`、B 站 WBI 签名脚本 `wbi.py`。
- `/workspace/web/notes/9eb65f63-bbaf-4182-a1d5-eae98bf9ffc3/bili-*/findings.md`：浏览器看片记录。
- `/workspace/work/ph-meta-voice/run.py`：v3 语音包生成驱动。
