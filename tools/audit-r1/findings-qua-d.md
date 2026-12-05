# audit-r1 findings — qua D 组（65 条，2026-12-05）

分支 qua/audit-r1-d（基于 release/fitness-meta-r1 @c035e7b5）。清单 /workspace/work/audit-ids-d.txt。
按 mhgd 13:49 口径：难度封顶 3、draft 旧稿整条按 STYLE r3 重写、节奏 3–4 s（多动作 4.5–6 写理由）、同条内重复改掉、改了 voiceGuide/主提示/名称/节奏的标「需重录 是」、pull-up-bar 拼写不统一。

语音时长来源：release/app-pack-r2-v44/catalog.json 的 `voice.files[].durationSeconds`（r2-v14/v42/v43 实录）+ `voiceCommon`；
用 /workspace/work/audit-d-tmp/audio_check.py 对照（报数 + 句子 + 0.3 s 间隔放进一下；hold 句不压下一句）。
清单里 20 条 t-*（颈部/泡沫轴/b-boy，见口径 3）任何发布包都没有语音，只能按 text.py 语速估算（中 4 字/s、英 2.5 词/s）。

## 口径问题（未批量改，涉及 id）
1. activeMuscles/synergistMuscles 用 `core`（brief 要求腹部统一 abs）：rotator-cuff-A, s-frog, serratus-A, serratus-C, t-crab-reach, t-flare-side-hold, t-kneeling-fingertip-plank, t-lsit-open-close, t-lsit-tuck, t-lsit-vsit-circles, t-lsit-wide, t-plyo-pushup, t-seated-straddle-ext, t-seated-straddle-lift-1leg, t-seated-straddle-lifts, t-spanish-squat, t-straddle-hold, t-tabletop-leg-raise, t-tuck-planche, t-vsit, triceps-A, triceps-B, w-bird-dog, w-chair-hip-thrust, w-clamshell, w-dead-bug, w-feet-on-chair-bridge, w-fire-hydrant, w-wall-sit（全库 164 处，建议发布分支统一换）。
2. 器械拼写：scapular-B v3 `pull-up-bar` / ai-tags `pullup-bar`（按口径 6 未统一）。
3. 无语音的 20 条：t-crab-reach, t-kneeling-fingertip-plank, t-plyo-pushup, t-prone-y-raise, t-quadruped-neck-control, t-roll-chest-opener, t-roll-hamstrings, t-roll-lateral-thigh, t-roll-lats, t-roll-quads, t-roll-upper-back, t-spanish-squat, t-standing-chin-tuck, t-standing-levator-stretch, t-standing-neck-extensor-stretch, t-standing-scalene-stretch, t-standing-shrug-release, t-supine-chin-tuck-head-lift, t-supine-head-rotation, t-tabletop-leg-raise —— r2-v41…v44 发布包与 voice-receipts 都没有，需整条首次合成；音频时限只做了语速估算。
4. 旧 phase.start/peak/end 音频文字与现文本不符（s-9090、s-butterfly 等）：voice-no-tempo-r1 起不念，不影响训练，统一重跑时顺带覆盖即可。
5. r3 条目注意事项只有 1 条（口径 2 只要求 draft 补到 2 条，未动）：quadriceps-B, rotator-cuff-B, s-9090, s-butterfly, s-figure4, s-pigeon, s-seated-fold, scapular-A, serratus-A, serratus-B, t-kneeling-fingertip-plank, t-seated-straddle-ext, t-seated-straddle-lift-1leg, t-seated-straddle-lifts, t-standing-neck-isometric, w-bird-dog, w-clamshell, w-fire-hydrant, w-prone-swimmer, w-wall-sit。
6. 「X 疼就 Y，还疼就停」句式在 cautions 里很多（quadriceps-B, s-9090, s-butterfly, s-kneel-hipflex, s-lizard, serratus-B, w-bird-dog, w-chair-hip-thrust, w-prone-swimmer, w-wall-sit, t-lsit-* 等），--dupes 不报（每句词不同），但听着像模板（STYLE §9.7）。
7. 泡沫轴滚压（t-roll-hamstrings/-lateral-thigh/-lats/-quads/-upper-back）是连续来回滚，按计时（hold）保留而非计次；与 brief 口径 7「动态动作按次数」字面冲突，按真实做法（按时间滚）定，请确认。

## 逐条
id｜问题｜建议/处理｜是否已改｜是否需重录语音
quadriceps-B｜ai-tags aiSummary「膝盖恢复或跑步预防」功效词｜改成跑步前热身/膝盖伸不直时选｜是｜否
quadriceps-C｜一下 5.0 s 偏慢；5 下后英文句 10 词放不进｜节奏 1.0/2.0/1.5=4.5 s（含顶端停 2 s，写理由）；英文缩短｜是｜是
rotator-cuff-A｜cue4 写死「左手/右手」；cautions 两条都写跪着做｜cue4 改两只手各摸一次；cautions[0] 改先活动手腕｜是｜否
rotator-cuff-B｜无问题（flag：预览高亮淡，原有）｜—｜否｜否
rotator-cuff-C｜无问题｜—｜否｜否
s-9090｜已发布语音（r2-v14）是旧动作「换髋」：name/primaryCue 音频文字与现文本不符，g.set.1–3 无音频；cue2/cue3、errors[1]/[2] 内容重复｜文本去重已改；整条重录｜是｜是
s-butterfly｜errors[1]/[2] 都是压膝盖；cue2/cue3 重复；vg 12 s 与 20 s 句都说别压膝盖｜分别改写，vg 20 s 句改只说往前送｜是｜是
s-figure4｜errors[0]/[2] 都是抬头耸肩｜[2] 改搭腿的脚没勾住｜是｜否
s-frog｜难度 3（深幅青蛙）合理；无改动｜—｜否｜否
s-kneel-hipflex｜名称「半跪髋前侧拉伸」带「髋」（STYLE 口语用「胯」）｜可改「半跪胯前侧拉伸」，改名要重录，未改，待定｜否｜（改名则是）
s-lizard｜cue2/cue3 重复；errors[0]/[2] 都是前膝往里倒；ai-tags aiSummary「开髋」｜各改一件事；aiSummary 改「开胯」｜是｜否
s-pigeon｜errors[0]/[2] 都是胯歪；vg 英文「Keep both hips level」库内重复 ≥4｜[2] 改后腿没往正后方伸；英文改写｜是｜是（英文 g.set.0）
s-seated-fold｜无问题｜—｜否｜否
scapular-A｜一下 2.5 s 偏快｜1.2/0.6/1.2=3.0 s｜是｜是
scapular-B｜器械拼写 pull-up-bar/pullup-bar（口径 2）｜不改｜否｜否
serratus-A｜一下 2.5 s；v3 tags 主动肌写 chest/core 不是 serratus｜3.0 s；activeMuscles→serratus｜是｜是
serratus-B｜v3 主动肌 chest/deltoids｜activeMuscles→serratus｜是｜否
serratus-C｜v3 主动肌缺 serratus；一下 4.5 s｜补 serratus；4.5 s 保留（俯卧撑+推背两个动作）｜是｜否
t-crab-reach｜draft 旧稿（书面腔、写死「左手」、无 voiceGuide、phases 6 s/侧含 rest）｜整条 r3 重写；rep_alternate 3.5 s/侧（7 s/次）｜是｜是（首次合成）
t-flare-side-hold｜cautions[0]/[1] 都写疼就停/别做｜[0] 改先活动手腕｜是｜否
t-hollow-flutter-kick｜draft 旧稿；rep_alternate 无 perSide/repUnit；一下 2 s｜重写；rep_cycle 3.0 s；补 2 句引导｜是｜是
t-hollow-rock｜draft 旧稿；一下 2 s；休息 50 s 无共用词｜重写；rep_cycle 3.0 s；2×10、休息 45 s｜是｜是
t-kneeling-fingertip-plank｜无问题（flag：15 s 时长待确认，原有）｜—｜否｜否（无语音，见口径 3）
t-lsit-open-close｜一下 2.5 s 偏快｜3.0 s｜是｜是
t-lsit-tuck｜一下 2.5 s；cautions 两条都写手腕疼｜3.0 s；[0] 改先活动手腕｜是｜是
t-lsit-tuck-planche-switch｜draft；ai-tags 难度 4；errors 3 条｜难度 4→3、cautions[1] 写前提；errors 2 条；6.0 s/次保留（多个动作，写理由）。原 flags（握拳撑退法、spec 在 df026007）保留待定｜是｜是
t-lsit-vsit-circles｜一下 5.0 s｜保留（一整圈大幅画圈，写理由）｜是（仅 review 记录）｜否
t-lsit-wide｜cautions[0]/[1] 重复｜[0] 改先活动手腕｜是｜否
t-plyo-pushup｜draft 旧稿，无 voiceGuide｜重写；rep_updown 3.0 s｜是｜是（首次合成）
t-prone-y-raise｜draft 旧稿；医疗式通用 caution｜重写；rep_hold 4.0 s；activeMuscles 补 upper-back｜是｜是（首次合成）
t-quadruped-neck-control｜draft 旧稿；名称带「控制」（WEAK）｜重写；4.0 s；名称未改｜是｜是（首次合成）
t-roll-chest-opener｜draft 旧稿；1×30 s；category mobility（实为静止打开）｜重写；2×30 s、category stretch｜是｜是（首次合成）
t-roll-hamstrings｜draft 旧稿｜重写；2×60 s 计时，6 句引导｜是｜是（首次合成）
t-roll-lateral-thigh｜draft；写死「左侧卧」｜重写；startingSide left 保留｜是｜是（首次合成）
t-roll-lats｜draft；purpose 只写体位；写死「左」｜重写｜是｜是（首次合成）
t-roll-quads｜draft 旧稿｜重写｜是｜是（首次合成）
t-roll-upper-back｜draft 旧稿｜重写｜是｜是（首次合成）
t-seated-straddle-ext｜一下 2.5 s｜3.0 s｜是｜是
t-seated-straddle-lift-1leg｜无问题（3.5 s/侧）｜—｜否｜否
t-seated-straddle-lifts｜一下 2.5 s｜3.0 s｜是｜是
t-spanish-squat｜draft；caution「防止松脱」功效说法｜重写｜是｜是（首次合成）
t-standing-chin-tuck｜draft｜重写；rep_hold 4.0 s｜是｜是（首次合成）
t-standing-levator-stretch｜draft；名称用肌肉学名；写死左右；1×30 s；原地换边却写 sideSwitchSeconds｜改名「站姿转头低头拉后颈」（flag 待开哥确认）；2×30 s；去 sideSwitchSeconds｜是｜是（首次合成）
t-standing-neck-extensor-stretch｜draft｜重写｜是｜是（首次合成）
t-standing-neck-isometric｜r3 但 purpose/cue 书面腔、caution 通用套话｜改写（不念的文字）｜是｜否
t-standing-scalene-stretch｜draft；肌肉学名；写死左右｜改名「站姿歪头拉侧颈」（flag 待确认）；2×30 s；去 sideSwitchSeconds｜是｜是（首次合成）
t-standing-shrug-release｜draft；主提示喊吸气/呼气；rep_cycle 6 s｜重写；rep_hold 4.0 s；2×10｜是｜是（首次合成）
t-straddle-hold｜无问题｜—｜否｜否
t-supine-chin-tuck-head-lift｜draft｜重写；3×10 s｜是｜是（首次合成）
t-supine-head-rotation｜draft；名称带「缓慢」；rep_alternate + repUnit per-side；休息 0｜改名「仰卧左右转头」（flag）；rep_cycle 5.0 s（一下含左右两次转头）；2×6、休息 15 s｜是｜是（首次合成）
t-tabletop-leg-raise｜无问题（3.8 s/侧，7.6 s/次 < 8）｜—｜否｜否（无语音，见口径 3）
t-tuck-planche｜cautions 两条都写疼就停｜[0] 改先活动手腕｜是｜否
t-vsit｜无问题｜—｜否｜否
t-wall-handstand-straddle-lower｜draft；ai-tags 难度 4；一下 6 s；errors 3 条｜难度 4→3、cautions[0] 写前提；5.0 s（分+合两个动作）；errors 2 条。原 flag（主要肌群待确认）保留｜是｜是
triceps-A｜一下 4.3 s｜4.0 s｜是｜是
triceps-B｜无问题（flag：高亮，原有）｜—｜否｜否
triceps-C｜无问题｜—｜否｜否
w-bird-dog｜一下 4.5 s｜4.0 s（1.2/1.5/1.3）｜是｜是
w-chair-hip-thrust｜无问题｜—｜否｜否
w-clamshell｜无问题｜—｜否｜否
w-dead-bug｜cue4 写死「左手右腿」｜改两组手脚各一次｜是｜否
w-feet-on-chair-bridge｜无问题｜—｜否｜否
w-fire-hydrant｜无问题｜—｜否｜否
w-prone-swimmer｜vg 2 下后句中英不一致（zh 肩膀不耸 / en Keep your neck long）｜英文改肩膀不耸｜是｜是（英文 g.rem.0）
w-wall-sit｜无问题｜—｜否｜否

## 校验
- `python3 tools/action-package-v3/text.py`：446 条 0 失败；`--tempo` 0；`--dupes` 本组无 ≥4 动作的重复句。
- `python3 tools/ai-tags/validate.py --strict`：OK；全库仅 2 条与本组无关的既有 WARN（h-seated-band-hip-external-rotation、h-supported-dumbbell-wrist-ulnar-deviation：non-gym scene but requires gym-only equipment）。
