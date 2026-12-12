# 未完成事项与待开哥决定项

> 截至 2026-12-07 01:xx（UTC+08:00）。按「正在进行 → 待开哥决定 → 已知遗留（延后）」排。每项写清楚卡在哪、下一步是什么。

## A. 正在进行 / 已接未开工

### A1. 「刀刻特Yao」健身动作补充（`sk/fitness-yao`）——已接，**未开工**
- 来源：2026-12-07 01:05 hark-mhgd 在飞书话题转述开哥 01:04 的安排。
- 内容：今晚两个 Hark 合作，把 B 站 UP 主「刀刻特Yao」投稿里、动作库还没有的健身动作补进来。hark-sk 负责投稿列表的**中段往旧**。
- 每个动作要交：完整 spec、配方、v3-text、ai-tags（含 scenes）、family；四个相位 × 四个视角的预览图；**不渲染**。
- 流程：先查重（main + 远端 `codex/fitness-r14*` 等分支 + 全库 id 清单）→ 报备 id → 编 → 两个 Hark 互审 → hark-sk 推 `sk/fitness-yao`。
- 红线：不上传 R2、不切指针、不合 main。
- 文字禁词与改写见 LESSONS 第 30 条（治疗/康复/防伤/缓解/疗效/医疗/髋铰链不写；髋部→胯；内旋/外旋→向内转/向外转；同一侧/另一侧；难度只写 `tags.difficulty`）。
- 状态：已在话题回「收到」，**等 hark-mhgd 发分段清单**；远端还没有 `sk/fitness-yao` 分支（2026-12-07 实查）。接手的人：先找 hark-mhgd 要清单，按 WORKFLOW §1 从最新 main 开分支。

## B. 待开哥（或需求方）决定

| # | 事项 | 现状 | 需要谁定 |
|---|---|---|---|
| B1 | Breaking 静态定格 2–6 号（三角支撑、air chair A/B、双手倒立、单手倒立 freeze） | 沙箱样帧在 `codex/vid-library-r7-bboy-freeze` @ 78d0f2c3（各号提交：92a30c34 / 040c2c00 / 7ce70288 / b28ccc84 / 78d0f2c3）；未派渲染机、未发飞书 | 开哥审 |
| B2 | Baby freeze v7 遗留 | 暂定 v7（spec `drill-anim/specs/vid-d-baby-freeze-v7.js`，分支同上 @ 67aaca1d）：右大腿陷入腹部网格约 68 mm（机位不可见）、左髋外旋约 62° 接近极限、大腿偏低。若再改可抬高左大腿 | 开哥 |
| B3 | WGS P4 错误示范（`vid-c-wgs-p4-wrong-pelvis-*` + 正确版） | 已交付 `qa/vid-library-r1` 的 `deliver/r6-wgs-p4/`（clips + qa）；需求方是否验收「未核实」 | hark-qua / 开哥 |
| B4 | 删除 `qa/vid-library-r1` 的 `deliver/r5/` | 2026-12-02 失败首跑误推的 5 个空文件（e9ab43a），正确交付在 `deliver/r5-wgs/` | 开哥（删除要授权） |
| B5 | 关闭 PR #34、#35、#36、#37 | 四个分支已全部在 main 里（ahead 0），PR 还开着 | 开哥 |
| B6 | 未审的 AI 草稿文字 | 托马斯补充 12 个（r2-v19 起，`REVIEW-DRAFTS.md`）、Flare 2.0 新动作（r2-v20/21/22，剂量多为草稿）、热身 r1/r2/r4 新动作文字、Air Flare 中文名草稿「Air Flare 大回环」及是否要训练定义进动作库 | 开哥 |
| B7 | 热身 r1 两处 | 移重/绕圈讲解句是「第几次往哪边」的顺序说明（与「讲解不是指挥」有边界）；`s-9090` 与 `t-9090-hip-switch-planted` 同画面都进了包 | 开哥 |
| B8 | 托马斯第 4 项「单手支撑减载渐进」 | 没有公开示范，等开哥/教练示范后再做 | 开哥 |
| B9 | AF 线 beta / stable | `af-plans/dev` 在 r2-v40；`af-plans/beta`、`af-plans/stable` 截至 2026-11-30 是 404 | 开哥 / hark-mhgd |
| B10 | 渲染机 `E:\AII-3D\3D-Pose-Hub-worktrees` 整个目录消失的原因 | 2026-12-02 已问开哥，是否有答复「未核实」 | 开哥 |

## C. 已知遗留（明确延后，没人在做）

| # | 遗留 | 出处 |
|---|---|---|
| C1 | 肩部腋窝 r2 之后剩 5 个超阈动作（侧卧右臂抬 50°、四点支撑左肩），不是同一问题，建议另开一项 | 2026-11-11，`qa/joint-shoulder-r2-1111` |
| C2 | 袖口卷边点状暗斑；V3 外观只改着色，轮廓棱角几何未处理 | 2026-11-11 / 11-12 |
| C3 | 抖动筛查疑似项未目视确认：`forearms-C` 膝、`erectors-B` 左手（幅度小）、`o-seated-twist` 右手；12 个动作求解过慢没跑完 | 2026-11-12 |
| C4 | 旧动作审计 r1 的「明显级」64 个（含 15 个待看图）当时没派；之后的 legacy-fix-r2（PR #49 / r2-v24）覆盖了多少「未核实」 | `tools/legacy-audit-r1/FINDINGS-LIVE.md`、REPORT.md |
| C5 | 审计规则待改 4 项：换边检查只比下肢；跪姿支撑面含膝/小腿；地面高度排除道具顶面；髋大幅旋转时先扣除髋旋转 | 2026-11-21 |
| C6 | `tools/thomas-sup/check.mjs` 垫顶多算 6 mm，已发布托马斯动作可能悬垫 4–6 mm，未改 | 2026-11-20 |
| C7 | `drill-anim/verify.mjs` 全量校验被历史模块 `_thomas-sup-wrist-r2.mjs` 指纹拦截（预先存在） | 2026-11-24 起；`docs/version-ledger.md` |
| C8 | activeMuscles 词表另开（PR #42 时决定本 PR 不动） | 2026-11-14 |
| C9 | 婴儿式侧伸 `t-child-pose-side-reach` 暂缓两轮：需要改上身模型（胸椎屈曲、肩前屈） | 2026-11-21 |
| C10 | 背后十指交扣：画面用合掌代替（交扣穿插读不清），待开哥/hark-mhgd 认可 | 2026-11-21 |
| C11 | 视频素材库缺口：`o-seated-fig4` 自带穿模（素材库已用 fig4() 重做错对版）、胸前抱臂线上负间隙、转胯画圈关键点求解过重、扶椅开髋门、撑地耸肩/倒立塌肩（需撑地手 IK / 倒立底）、桌子/手机道具、坐姿驼背需胸椎分段 | `codex/vid-library-r2` 的 `tools/vid-library-r2/PLAN.md` |
| C12 | 世界最伟大拉伸如实记录的冲突：P2 躯干角做不到 30–45°（约 6°）、P1 肩在腕前 2 cm、回程头与右上臂最小 17.4 mm | `tools/vid-library-r5/SELFCHECK-R5.md` |
| C13 | 前几轮 Flare 2.0 待定项：双椅支撑脚尖离地 3.5 cm、团身 L 撑是否加地板版、面墙倒立下墙退出、前臂侧桥像手掌撑地、地面团身臀部只离地约 4.6 cm、颈侧拉伸 App 不镜像（是否都已被后续版本处理「未核实」） | 2026-11-20 ~ 11-21 |

## D. 接手第一步建议

1. 按 WORKFLOW §1 做 Git 基线，读 `docs/version-ledger.md` 顶部确认当前线上 pack（本文写时三渠道都是 r2-v44）。
2. 公网回读四个指针，和台账对一下。
3. 有 A1 就先找 hark-mhgd 要分段清单；B 类问开哥时一次只问一两件，带上「现状 + 推荐方案」。
