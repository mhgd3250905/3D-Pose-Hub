# wrist-db-r1 · 单头哑铃手腕动作（开哥 2026-12-03 定稿 r4；wrist-db-r2 补验收链 2026-12-06）

动作来自 `hark/wrist-db-r1`（HEAD `bf4dcf1c`，r4 开哥定稿）。wrist-db-r2 从 origin/main `9f22b132` 新建分支，把 `21272aaf..bf4dcf1c` 的 spec、builder、配方、home-pr-candidates 登记、verify.mjs 哈希合入（home-pr-candidates.json 与 main 新增条目两边都留），**动作数据（spec / `_wrist-db-r1.mjs` / recipes）与 bf4dcf1c 逐字节相同**；r4 已把 `recipe-scene.mjs` 退回 main，无 camera 选项改动。成片 12-03 已在渲染机 `F:\动作产物\wrist-db-r1\` 完成，本轮不重渲。

人体 `training-human-v3-armfix/0.1.0-r2`，V5 外观。共用 builder `drill-anim/specs/_wrist-db-r1.mjs`：坐长凳，练的那只小臂搭矮凳、手腕伸出凳沿，握单头哑铃光杆端；只动手和前臂下段；降 2 s / 停 0.5 s / 回 2 s（4.5 s 一圈）。只演示右侧，App 镜像。配方 `reviewed/releaseEligible=false`。

每条交付：spec + recipe + v3-text（STYLE r3）+ ai-tags；family 已登记进 `tools/ai-tags/validate.py` CANDIDATE_FAMILIES；念出的名字改动走 `family.json` 的 `spokenNames`（spec 不动，同 check-motion-family 约定）。语音包（Edge zh-CN-XiaoxiaoNeural +6% / en-US-JennyNeural +4%）不入 Git，在沙盒 `/workspace/work/posehub-fitness/wrist-db-r2/voice-out/packages/<id>/`。

| id | 中文名（念出） | spec 内名 | 难度 | coverFrame |
|---|---|---|---|---|
| t-supported-db-pronation | 单头哑铃向内转 | 单头哑铃内旋 | 2 | 67（2.23 s，铃头接近水平停住） |
| t-supported-db-supination | 单头哑铃向外转 | 单头哑铃外旋 | 2 | 67（2.23 s，铃头接近水平停住） |
| t-supported-db-wrist-lever | 单头哑铃前压抬起 | 单头哑铃前压抬起 | 3 | 67（2.23 s，铃头压到前下方停住） |
| t-supported-db-wrist-lever-low | 单头哑铃前压下半段 | 单头哑铃前压（下半段） | 2 | 67（2.23 s，铃头略低于水平停住） |

改名理由：「内旋/外旋」在 text.py 念句术语表里，按 STYLE §2 改「向内转/向外转」；「（下半段）」括号念不出来，去掉括号。英文名统一去掉 Supported、并控制在 6 词内。

剂量：每侧 3×10、休 45 s，rep_updown 2.0 + 0.5 + 2.0 = 4.5 s，从右侧开始、一侧做完再换，sideSwitchSeconds 10（换边要挪凳子换手）。

## 查重（2026-12-06，main + origin 各 fitness-r14 分支，中英关键词 pronat/supinat/forearm-rot/wrist-lever/ulnar/radial/hammer/内旋/外旋/转腕/前压/单头哑铃/小指方向等）

- 无同名、无同摆位同轨迹动作。
- 最接近 `t-seated-forearm-rotation` 坐姿哑铃翻手腕：居中握小哑铃、掌心朝上↔朝下 180° 来回；本批 pronation/supination 为单头哑铃光杆端握、拇指朝上起、单向转约 78°，铃头偏心加阻，分成两条。
- `h-standing-forearm-rotation` 站姿屈肘前臂旋转、`h-standing-wrist-deviation` 站姿手腕侧摆：徒手活动度，不持重。
- `h-supported-dumbbell-wrist-ulnar-deviation` 手腕哑铃下摆（main）：同系列（开哥定），偏握普通哑铃、只从中立往小指侧摆；本批 wrist-lever 为单头哑铃、拇指侧 20° → 小指侧 30° 一压一抬，lever-low 为前低 35° 斜凳上只走水平以下一段。
- `forearms-B` 坐姿哑铃上下卷腕：屈伸方向，不同。
