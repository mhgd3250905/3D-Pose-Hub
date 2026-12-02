# Flare 练前热身 r1：进 r2-v26 的文字 / 目录草稿（待开哥看）

全部新动作文字是 AI 草稿（`reviewStatus: draft-ai-needs-user-review`），build 原样写进目录（目录里标未审）；剂量按开哥口述定稿。
依据：开哥 2026-11-25 22:15「可以」：热身 r1 五个新动作 + s-9090 修正正式出片、上传、做新 pack；**不切任何指针、不合并、不 tag**。
做法与 r2-v22（`tools/flare2-moves-r3/publish/REVIEW-DRAFTS.md`）相同。指针不切，App 看不到。
改哪条，改对应文件、提交后从任务卡 E（语音）起重跑即可（画面不用重渲；文字稿不在渲染内容里）；只改 `pack-fields.json` 从 F 起重跑。

- 文字（名称、用途、要领、常见错误、注意、相位口令、剂量、节奏）与讲解稿 voiceGuide：`catalog/production/flare-warmup-r1/text/<id>.json`
  （5 个都过 `tools/action-package-v3/text.py`：0 错、`--tempo` 命中 0；`--dupes` 对 r2-v25 全库：套话组 82 → 82，没有新增）
- 新写的目录字段：`tools/flare-warmup-r1/publish/pack-fields.json`（doseRange 取文字稿）
- s-9090：**文字、语音、剂量一个字不改**（`catalog/production/legacy-fix-r1/text/s-9090.json` 原样，r2-v25 目录里的 voice / voiceGuide 原样），只换成片。

| 动作 | 名称（中 / 英） | 剂量（开哥口述） | 范围 | 肌群 / 体位 / 类别 / 禁忌 | 讲解句（voiceGuide 自写句，第几次后） |
|---|---|---|---|---|---|
| `t-quadruped-wrist-shift` | 跪姿撑地三向移重（掌心）/ Quadruped Palm Weight Shift | 2 组 × 15 次（前 5 → 左 5 → 右 5），休 20 秒 | 1–3 组、9–30 次 | 前臂 / 四点跪撑 / 灵活 / 手腕 | 5：第 6 到 10 次往左倾，手不动 / Six to ten lean left, hands still<br>10：最后 5 次往右倾，背放平 / Last five lean right, back flat |
| `t-quadruped-wrist-circle` | 跪姿撑地上身绕圈（掌心）/ Quadruped Palm Circles | 1 组 × 10 圈（一个方向 5 + 反方向 5），休 20 秒 | 1–2 组、6–20 | 前臂 / 四点跪撑 / 灵活 / 手腕 | 3：手掌贴住垫子，手肘一直伸直 / Palms flat, elbows straight the whole time<br>5：后 5 圈反方向，由小到大 / Last five circles go the other way |
| `t-quadruped-backhand-press` | 跪姿手背撑地挤压 / Quadruped Back-of-Hand Press | 1 组 × 10 次，休 20 秒 | 1–2 组、6–15 次 | 前臂 / 四点跪撑 / 灵活 / 手腕 | 3：手腕不动，往地面压，别往前移 / Wrists still, press down, don't lean forward<br>6：手臂伸直，力度轻一点 / Arms straight, keep it gentle |
| `t-9090-back-knee-lift` | 90/90 后腿膝盖抬起 / 90/90 Back-Knee Lift | 每侧 8 次（一侧做完再换边，先左），休 10 秒 | 1–2 组、5–12 次 | 髋外展肌、臀大肌 / 坐姿 / 灵活 / 膝、髋 | 3：后脚贴地，只有膝盖离地 / Back foot flat, only the knee rises<br>6：上身坐直，不往一侧歪 / Sit tall without tipping to one side |
| `t-9090-hip-switch-planted` | 90/90 换髋（双脚不动）/ 90/90 Hip Switch (Feet Planted) | 10 次（一左一右算 1 次），休 15 秒 | 1–2 组、4–12 次 | 臀大肌 / 坐姿 / 灵活 / 膝 | 3：双脚贴地不挪，两膝一起翻 / Feet stay put, both knees turn together<br>6：上身坐直，别往后靠 / Sit tall, don't lean back |

共 10 句自写讲解（中英 → 20 段语音）+ 5 × 5 句基础语音（名称、开组要领、三句相位，中英 = 50 段）= **70 段**。r2-v26 讲解句总数 = r2-v25 的 576 + 10 = 586。
沙箱已用真实 Edge TTS 合成这 70 段，审核 0 失败（渲染机 E 步按正式母帧重新合成）。

## 本分支改的文字（相对 `codex/flare-warmup-r1` 9a196e12 的草稿；只改文字稿，不影响画面）
- `text.py` 规则：讲解句不许用节拍 / 指挥词（`踩住`、`慢慢`、`switch`、`now`）、每组自写句最多 2 句、每句不超过「一下减报数」的时长（约 3 秒）：
  - 移重：3 句（含「换成往左倾 / Now lean to the left」）→ 2 句，改成说明这段在做什么（「第 6 到 10 次往左倾」「最后 5 次往右倾」）；
  - 绕圈：3 句 → 2 句（「换反方向 / Switch direction」→「后 5 圈反方向，由小到大」）；
  - 后腿抬膝、双脚不动换髋：「踩住」→「贴地」。
- 90/90 后腿抬膝是单侧动作，补 `startingSide: left`（动画左腿在后，App 镜像另一侧）。
- 双脚不动换髋名称超过 14 字（名称要念出来）：「90/90 左右换髋（双脚不动）」→「90/90 换髋（双脚不动）」。
- 不新增套话：手背挤压相位「往下压 / 放松」→「手背往下压 / 手腕放松」，后腿抬膝英文相位「Knee up」→「Back knee up」（原词已在 3–4 个动作里出现，加进来会成新套话组）。
- 仍有 4 处「幅度」被 `text.py --weak` 标为偏书面（只提示、不算错）：移重 cue4 / commonErrors[1] / 注意、换髋注意。

## 需要开哥 / mhgd 拍板的点
1. **移重、绕圈的讲解句**是「这几次往哪边」的说明（前 5 次不说，第 5 次后提示往左、第 10 次后提示往右；绕圈第 5 圈后提示反方向）：
   这是动作顺序信息，不是喊节拍；但按「讲解不是指挥」看，算边界。不要就删掉，只留报数。
2. **两个换髋动作重复**：`t-9090-hip-switch-planted`（新 id，热身用）与修好的 `s-9090` 画面是同一套关键帧（双脚不动版）；两个都进包。
   文字不同：s-9090 沿用线上文案（剂量 2 组 × 6 次、8 秒一个往返），新 id 按开哥口述 10 次。
3. **s-9090 线上文案沿用**：`training.source` 还写着「legacy-fix-r1 s-9090-lfx1 动画节奏」，cues 里有「脚跟压稳」，与新画面（双脚全程不动）不冲突，按要求未改。
4. **体位**：三个跪撑手腕动作记「四点跪撑 quadruped」（同 `t-kneeling-wrist-flexor-stretch`），文字稿 tags 写的 kneeling 只留在 poseHubText。
5. **apps / tags**：`apps` 留空，`tags` = thomas、flare2:warmup-r1（同 r2-v20…r2-v22 的 Flare 新动作写法：Flare 不读目录 apps/tags，
   接入要把 id 加进 `app/lib/data/flare_action_scope.dart` 白名单 + `flare-plans.json`）。
