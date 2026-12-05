# user-fix-r1 · 用户视角审阅修复（mhgd 定夺，2026-12-05）

分支 `qua/user-fix-r1`，基于 `release/fitness-r1-audit` @45c76028，先合入两份审阅清单（qua/user-review-r1 @9b96d2e0、hark/user-review-r1 @23495808），再改。只改文字和元数据，不动画面；没有上传 R2、没有切指针、没有合 main、没有发飞书。

## 做法

- 51 条 r2-v44 动作原先没有 v3-text（文字只在包里和 `catalog/ai-tags/release-text/`）。本轮要改的 50 条（48 条 t-* + glute-max-A-straight-line + h-tabletop-fingers-out）用 `reconstruct.py` 从 rc v4 包记录（poseHubText + voiceGuide 作者形态）还原成 `catalog/production/v3-text/<id>.json`，之后统一走 build_rc 的文字通道；还原后未改动时重出包只差 executionSource 路径/sha（已验证）。对应删掉 release-text 副本，`published-r2-v44.json` 的 supplementalTextIds 只剩 breaking-airflare，ai-tags `source.text` 指向 v3-text。
- `apply.py`：全部文字 / ai-tags 改动，每条写进该动作 `review.userFixR1.changes`，汇总在 `changes.json`。
- `build_rc.py`：
  - 语音解析加 `/workspace/work/user-fix-r1-voice` 优先（来源 `audit-r1-user-fix-r1`）。
  - 全库 doseRange 统一按 r1 规则：次数 [d//2, d+d//2]、秒数 [d//2, 2d]（下限至少 1），只改单点、未声明、或改了默认值后不再包含默认值的；组数和休息不动（未声明的记成默认值单点；默认值改了就只扩到包含新默认值）。`doseRangeSource` → `audit-r1-user-fix-r1-20261205-widened`。`FIXED_DOSE_RANGE` 为空：没找到来源明确要求固定的（flare2 的「单点」是「表没给范围先记单点」，不是要求固定）。
  - r2-v44 记录里单独维护的字段补跟：4 条 scenes 跟 ai-tags（`SCENES_FROM_AI_TAGS`）、15 条器械（`USERFIX_EQUIPMENT`）、改了节奏的动作 rhythm.execution 跟文字（`USERFIX_TEMPO`，r2-v44 的字符串形式保留形式只换数值）。
- `text.py`：`LONG_REP_OK` 加 h-breaking-six-step-slow（一下 12 s；rc v6 改 10 s）。
- 语音：`plan_userfix.py` 对照 rc v4 包挑「文本变」或「节拍变」（次数句 repSeconds 变、计时句 at/下一事件变）的句子，`gen_userfix.py` 生成，明细 `voice.md`。

## 改动

- **P1**（7 条）：t-hanging-leg-raise 难度 3、3×5；t-wall-leg-arc-swing、glute-max-A-straight-line 去掉写死的左右（「支撑腿 / 动作腿 / 同一侧 / 另一侧」，中英），后者卡片 2+2、改名「热身单腿臀桥（顶到一条线）」；h-breaking-six-step-slow 一下 12 s（go 5.6 / back 5.6 / rest 0.8），语音同步（rc v6 再改 10 s，见文末）；h-bridge-march 语音节拍对齐动作相位 4.0 s（文字相位改成 0.6/0.6/0.6/0.2，和包里 rhythm.execution 一致）；h-jumping-jack 3×20 休 30；h-chair-tspine 注意事项改成两手平放椅面。h-band-pallof 维持隐藏、不改。
- **共性 8**：281 条 doseRange 变（单点 240、未声明 35、改默认值后重算 6）。
- **共性 9**：50 条卡片改成 2 错误 + 2 注意（mhgd 那半 48 条 + glute-max-A-straight-line + h-frog-rock）；多出的那条错误大多改写成第 2 条注意事项，语音 `from` 引用同步改。
- **P2**：80 条（文字 / ai-tags 77 条 + 只改 scenes 3 条）。其中弹力带 door-anchor 除清单点名的 quadriceps-B、rotator-cuff-B、t-spanish-squat 外，另补了 11 条要领里已写「拴/固定」的弹力带动作（h-band-chest-fly、h-band-face-pull、h-band-hip-extension、h-band-shoulder-ir、h-band-standing-abduction、h-band-standing-adduction、h-band-stepout、h-band-straight-leg-raise、h-band-triceps-pressdown、lats-B、obliques-B）；h-band-pallof 不动。

## 没采纳 / 部分采纳

- breaking-airflare：按指示不动（给开哥：availableForApp=true 但没有 defaultDose / purpose / cues / 错误 / 注意，trainingDefinitionComplete=false，App 动作库里点开只有名字和视频；补文案或隐藏待定）。
- h-band-pallof：维持隐藏，不算重复，不改。
- forearms-A 加 3 句换方向语音：没做。一下 2.5 s 只放得下约 6 个字，且 STYLE §8 每组最多 2 句、不念指挥口令；屏幕要领已写清顺序。
- h-breaking-six-step-slow、h-low-foot-assisted-elbow-support-shift 的 category 改 mobility/strength：没做，`stability` 在包的分类表里（strength/core/cardio/mobility/stretch/stability），筛选不会漏。
- g-cable-hip-abduction / -extension 的 doseRange 组数、休息放宽：按共性 8 统一规则只放宽次数，组数、休息不动。
- h-prone-hand-behind-back-lift-off、h-seated-band-ankle-eversion、h-seated-band-hip-external-rotation 的 doseRange 休息上限建议值：按统一规则只扩到包含新默认值（[20,60] / [30,60]）。h-prone-hand… 要领末尾加「一侧做完再换另一只手」没做（分侧口径本轮不动）。
- h-quadruped-alternating-arm-reach：退阶删掉 h-tabletop，没补新退阶（库里没有静态四点跪撑保持的条目）。
- n-passive-middle-split：保持 2 → 4 s（一下 8 s），没做到 8–10 s；再长超一下 8 s 上限，改计时模式要重定语音和计数，本轮不做。
- h-hamstring-bridge-walkout：一下 8.0 s（建议 8.5 s，超出 8 s 上限会报警）。
- t-straddle-active-lift / t-seated-straddle-lift-1leg、t-planche-lean / t-planche-lean-hold、伪俄挺一对、手指朝外两对：按指示「加能区分的名字和要领、统一休息」，没有隐藏或合并，剂量除休息外不动（俄挺前倾一对休息统一 60 s，其他对原本就相同）。
- h-jumping-jack：按 P1 定的 3×20，不用 hark 的 2×30。
- n-thomas-test：改名和提示改了，category 没动（包里已是 mobility）。

## 需重渲

无。h-breaking-six-step-slow 的每次用时只在 training / voiceGuide，演示循环（300 帧 10 s，videoLoopIsTrainingDose=false）不绑定，所以直接改了；其余条目都只动文字或元数据。

## rc v6 追加（2026-12-05 23:00 后，只改一处）

- h-breaking-six-step-slow 每次用时 12 s → **10 s**，跟演示循环 10 s 对齐（约 1.67 s 一步）：training.phases go/back 5.6 → 4.6，rest 0.8 不变；voiceGuide.repSeconds 12.0 → 10.0；包里 rhythm.execution 随 USERFIX_TEMPO 跟文字。脚本 `apply_r6.py`。
- 剂量 2×4 休 30 不变；doseRange 只看次数（[2,6]），每次用时不参与，不变。
- 语音：`plan_r6.py` 对照 rc v5 包只挑出 g.rem.0 zh/en 两句（节拍变，时间窗 11.28/11.21 → 9.28/9.21 s），`gen_r6.py` 重录，两句 HipLab 审计 pass（文本没变，Edge TTS 出的音频与 v5 逐字节一致）。v5 那两句备份在 `/workspace/work/user-fix-r1-voice.prev-v5/`。
- 其他动作不动；仍不需重渲（videoLoopIsTrainingDose=false）。
