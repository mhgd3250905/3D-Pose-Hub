# 全库审核 r1 · 第二轮（全库口径）· qua H 组 findings（2026-12-05）

基线 qua/audit-r1 @b36e7f4d，分支 qua/audit-r1-h；清单 129 条，改动 106 条。
口径：core→abs、r3 稿错误/注意各 2 条、同条内「还疼就停」去重、器械正式 id、review["audit-r1"] 记录、ai-tags textSha256Lf 同步。
本组所有改动都没有改动任何会被念出的句子（name、primary cue、voiceGuide 句子）；voiceGuide 只改了出处序号或共用词键，**本轮新增需重录语音：无**。

格式：id｜做了什么｜需重录语音

h-wall-wrist-flexor-stretch｜r3 稿统一错误/注意各 2 条（原 3 错 1 注意）；错误删/并到 2 条；注意事项按动作实情补写/拆分到 2 条｜否
hamstrings-A｜肌群 core→abs（去重）；r3 稿统一错误/注意各 2 条（原 2 错 1 注意）；注意事项按动作实情补写/拆分到 2 条｜否
hamstrings-B｜肌群 core→abs（去重）；器械改正式 id：sliders→slider；r3 稿统一错误/注意各 2 条（原 2 错 1 注意）；注意事项按动作实情补写/拆分到 2 条｜否
hamstrings-C｜肌群 core→abs（去重）｜否
hip-abductors-A｜肌群 core→abs（去重）；r3 稿统一错误/注意各 2 条（原 2 错 1 注意）；注意事项按动作实情补写/拆分到 2 条｜否
hip-abductors-B｜肌群 core→abs（去重）；r3 稿统一错误/注意各 2 条（原 2 错 1 注意）；注意事项按动作实情补写/拆分到 2 条｜否
hip-abductors-C｜器械改正式 id：hip-abduction-machine→hip-abductor-machine；r3 稿统一错误/注意各 2 条（原 2 错 1 注意）；注意事项按动作实情补写/拆分到 2 条｜否
hip-flexors-A｜肌群 core→abs（去重）；r3 稿统一错误/注意各 2 条（原 2 错 1 注意）；注意事项按动作实情补写/拆分到 2 条｜否
hip-flexors-B｜肌群 core→abs（去重）；器械改正式 id：resistance-band→band；r3 稿统一错误/注意各 2 条（原 2 错 1 注意）；注意事项按动作实情补写/拆分到 2 条｜否
hip-flexors-C｜肌群 core→abs（去重）；器械改正式 id：cable-machine→cable；r3 稿统一错误/注意各 2 条（原 2 错 1 注意）；注意事项按动作实情补写/拆分到 2 条｜否
lats-A｜肌群 core→abs（去重）；r3 稿统一错误/注意各 2 条（原 2 错 1 注意）；注意事项按动作实情补写/拆分到 2 条｜否
lats-B｜肌群 core→abs（去重）；器械改正式 id：resistance-band→band；r3 稿统一错误/注意各 2 条（原 2 错 1 注意）；注意事项按动作实情补写/拆分到 2 条｜否
lats-C｜r3 稿统一错误/注意各 2 条（原 2 错 1 注意）；注意事项按动作实情补写/拆分到 2 条｜否
n-chair-wiper｜r3 稿统一错误/注意各 2 条（原 2 错 1 注意）；注意事项按动作实情补写/拆分到 2 条｜否
n-half-split｜器械改正式 id：yoga-blocks→block；r3 稿统一错误/注意各 2 条（原 3 错 2 注意）；错误删/并到 2 条｜否
n-leg-circles｜肌群 core→abs（去重）；r3 稿统一错误/注意各 2 条（原 2 错 1 注意）；注意事项按动作实情补写/拆分到 2 条｜否
n-passive-middle-split｜剂量回退原 1×4 休 20（EP.02 课程在用，开哥 2026-12-05 定）；原非标准字段 holdSeconds 2 已由 training hold 相位 2 s 表达，不再写；voiceGuide 按 4 下重排：第 1 下后一句要领、第 3 下后「最后一次」，去掉第二句（句子未改，未发布稿首次合成照旧）｜否（未发布稿，上轮已标首次合成；本轮只按 4 下重排时间点、删一句）
n-pelvis-circle｜肌群 core→abs（去重）；r3 稿统一错误/注意各 2 条（原 1 错 1 注意）；错误补写 1 条具体错误；注意事项按动作实情补写/拆分到 2 条｜否
n-prone-hip-ext｜r3 稿统一错误/注意各 2 条（原 2 错 1 注意）；注意事项按动作实情补写/拆分到 2 条｜否
n-prone-ir｜r3 稿统一错误/注意各 2 条（原 2 错 1 注意）；注意事项按动作实情补写/拆分到 2 条｜否
n-seated-ir-drop｜r3 稿统一错误/注意各 2 条（原 2 错 1 注意）；注意事项按动作实情补写/拆分到 2 条｜否
n-seated-knee-lift｜肌群 core→abs（去重）；r3 稿统一错误/注意各 2 条（原 1 错 1 注意）；错误补写 1 条具体错误；注意事项按动作实情补写/拆分到 2 条｜否
n-seated-squeeze｜器械改正式 id：yoga-block→block；r3 稿统一错误/注意各 2 条（原 1 错 1 注意）；错误补写 1 条具体错误；注意事项按动作实情补写/拆分到 2 条｜否
n-seated-straddle-active-fold｜r3 稿统一错误/注意各 2 条（原 3 错 2 注意）；错误删/并到 2 条｜否
n-slider-lateral｜r3 稿统一错误/注意各 2 条（原 2 错 1 注意）；注意事项按动作实情补写/拆分到 2 条｜否
n-squat-shift｜肌群 core→abs（去重）；r3 稿统一错误/注意各 2 条（原 2 错 1 注意）；注意事项按动作实情补写/拆分到 2 条｜否
n-straddle-fold｜器械改正式 id：yoga-blocks→block；r3 稿统一错误/注意各 2 条（原 3 错 1 注意）；错误删/并到 2 条；注意事项按动作实情补写/拆分到 2 条｜否
n-thomas-test｜r3 稿统一错误/注意各 2 条（原 3 错 1 注意）；错误删/并到 2 条；注意事项按动作实情补写/拆分到 2 条；startingSide right→left：spec n-thomas-test-r3 先抱左膝（左腿先动），sides 顺序与换边词同步（p.switch_right 为已有共用词，不重录）｜否
n-wide-fold｜r3 稿统一错误/注意各 2 条（原 3 错 2 注意）；错误删/并到 2 条｜否
n-windshield｜r3 稿统一错误/注意各 2 条（原 2 错 1 注意）；注意事项按动作实情补写/拆分到 2 条｜否
o-chair-knee-extension｜r3 稿统一错误/注意各 2 条（原 2 错 1 注意）；注意事项按动作实情补写/拆分到 2 条｜否
o-seated-calf-raise｜r3 稿统一错误/注意各 2 条（原 2 错 1 注意）；注意事项按动作实情补写/拆分到 2 条｜否
o-seated-catcow｜肌群 core→abs（去重）；r3 稿统一错误/注意各 2 条（原 2 错 1 注意）；注意事项按动作实情补写/拆分到 2 条｜否
o-seated-fig4｜r3 稿统一错误/注意各 2 条（原 3 错 1 注意）；错误删/并到 2 条；注意事项按动作实情补写/拆分到 2 条｜否
o-seated-ham｜r3 稿统一错误/注意各 2 条（原 2 错 1 注意）；注意事项按动作实情补写/拆分到 2 条｜否
o-seated-hip-er｜r3 稿统一错误/注意各 2 条（原 2 错 1 注意）；注意事项按动作实情补写/拆分到 2 条｜否
o-seated-sidebend｜r3 稿统一错误/注意各 2 条（原 3 错 1 注意）；错误删/并到 2 条；注意事项按动作实情补写/拆分到 2 条；voiceGuide 出处随序号更新（句子不变，不重录）｜否
o-seated-twist｜r3 稿统一错误/注意各 2 条（原 3 错 1 注意）；错误删/并到 2 条；注意事项按动作实情补写/拆分到 2 条；voiceGuide 出处随序号更新（句子不变，不重录）｜否
o-stand-crossreach｜r3 稿统一错误/注意各 2 条（原 3 错 1 注意）；错误删/并到 2 条；注意事项按动作实情补写/拆分到 2 条｜否
o-stand-ham｜r3 稿统一错误/注意各 2 条（原 3 错 1 注意）；错误删/并到 2 条；注意事项按动作实情补写/拆分到 2 条｜否
o-stand-lunge｜r3 稿统一错误/注意各 2 条（原 3 错 1 注意）；错误删/并到 2 条；注意事项按动作实情补写/拆分到 2 条｜否
o-stand-quad｜r3 稿统一错误/注意各 2 条（原 3 错 1 注意）；错误删/并到 2 条；注意事项按动作实情补写/拆分到 2 条｜否
o-stand-sidebend｜r3 稿统一错误/注意各 2 条（原 3 错 1 注意）；错误删/并到 2 条；注意事项按动作实情补写/拆分到 2 条｜否
o-supported-ankle-eversion｜r3 稿统一错误/注意各 2 条（原 1 错 1 注意）；错误补写 1 条具体错误；注意事项按动作实情补写/拆分到 2 条｜否
o-supported-ankle-inversion｜r3 稿统一错误/注意各 2 条（原 1 错 1 注意）；错误补写 1 条具体错误；注意事项按动作实情补写/拆分到 2 条｜否
o-supported-ankle-pump｜r3 稿统一错误/注意各 2 条（原 1 错 1 注意）；错误补写 1 条具体错误；注意事项按动作实情补写/拆分到 2 条｜否
o-supported-hip-airplane｜肌群 core→abs（去重）；r3 稿统一错误/注意各 2 条（原 2 错 1 注意）；注意事项按动作实情补写/拆分到 2 条｜否
o-supported-hip-hitch｜肌群 core→abs（去重）｜否
o-supported-hip-ir｜肌群 core→abs（去重）；r3 稿统一错误/注意各 2 条（原 2 错 1 注意）；注意事项按动作实情补写/拆分到 2 条｜否
o-supported-knee-curl｜r3 稿统一错误/注意各 2 条（原 1 错 1 注意）；错误补写 1 条具体错误；注意事项按动作实情补写/拆分到 2 条｜否
o-supported-march｜肌群 core→abs（去重）；r3 稿统一错误/注意各 2 条（原 2 错 1 注意）；注意事项按动作实情补写/拆分到 2 条｜否
o-supported-mini-squat｜肌群 core→abs（去重）｜否
o-supported-single-leg-rdl｜肌群 core→abs（去重）｜否
o-supported-star-reach｜肌群 core→abs（去重）；r3 稿统一错误/注意各 2 条（原 2 错 1 注意）；注意事项按动作实情补写/拆分到 2 条｜否
o-wall-hip-hinge-stretch｜r3 稿统一错误/注意各 2 条（原 3 错 1 注意）；错误删/并到 2 条；注意事项按动作实情补写/拆分到 2 条｜否
obliques-A｜肌群 core→abs（去重）｜否
obliques-B｜肌群 core→abs（去重）；器械改正式 id：resistance-band→band｜否
obliques-C｜肌群 core→abs（去重）；器械改正式 id：cable-machine→cable；r3 稿统一错误/注意各 2 条（原 2 错 1 注意）；注意事项按动作实情补写/拆分到 2 条｜否
quadriceps-A｜肌群 core→abs（去重）；r3 稿统一错误/注意各 2 条（原 2 错 1 注意）；注意事项按动作实情补写/拆分到 2 条｜否
quadriceps-B｜器械改正式 id：resistance-band→band；r3 稿统一错误/注意各 2 条（原 1 错 1 注意）；错误补写 1 条具体错误；注意事项按动作实情补写/拆分到 2 条｜否
quadriceps-C｜r3 稿统一错误/注意各 2 条（原 1 错 2 注意）；错误补写 1 条具体错误｜否
rotator-cuff-A｜肌群 core→abs（去重）｜否
rotator-cuff-B｜器械改正式 id：resistance-band→band、foam-block→block；r3 稿统一错误/注意各 2 条（原 2 错 1 注意）；注意事项按动作实情补写/拆分到 2 条｜否
rotator-cuff-C｜器械改正式 id：cable-machine→cable；r3 稿统一错误/注意各 2 条（原 1 错 2 注意）；错误补写 1 条具体错误｜否
s-9090｜r3 稿统一错误/注意各 2 条（原 3 错 1 注意）；错误删/并到 2 条；注意事项按动作实情补写/拆分到 2 条；voiceGuide 出处随序号更新（句子不变，不重录）｜否
s-butterfly｜r3 稿统一错误/注意各 2 条（原 3 错 1 注意）；错误删/并到 2 条；注意事项按动作实情补写/拆分到 2 条｜否
s-figure4｜r3 稿统一错误/注意各 2 条（原 3 错 1 注意）；错误删/并到 2 条；注意事项按动作实情补写/拆分到 2 条｜否
s-frog｜肌群 core→abs（去重）｜否
s-lizard｜器械改正式 id：yoga-blocks→block；r3 稿统一错误/注意各 2 条（原 3 错 2 注意）；错误删/并到 2 条｜否
s-pigeon｜器械改正式 id：yoga-blocks→block；r3 稿统一错误/注意各 2 条（原 3 错 1 注意）；错误删/并到 2 条；注意事项按动作实情补写/拆分到 2 条｜否
s-seated-fold｜r3 稿统一错误/注意各 2 条（原 2 错 1 注意）；注意事项按动作实情补写/拆分到 2 条｜否
scapular-A｜r3 稿统一错误/注意各 2 条（原 2 错 1 注意）；注意事项按动作实情补写/拆分到 2 条｜否
scapular-B｜器械改正式 id：pull-up-bar→pullup-bar；r3 稿统一错误/注意各 2 条（原 1 错 2 注意）；错误补写 1 条具体错误｜否
serratus-A｜肌群 core→abs（去重）；r3 稿统一错误/注意各 2 条（原 2 错 1 注意）；注意事项按动作实情补写/拆分到 2 条｜否
serratus-B｜r3 稿统一错误/注意各 2 条（原 2 错 1 注意）；注意事项按动作实情补写/拆分到 2 条｜否
serratus-C｜肌群 core→abs（去重）；器械改正式 id：gymnastic-rings→rings｜否
t-crab-reach｜肌群 core→abs（去重）｜否
t-flare-side-hold｜肌群 core→abs（去重）｜否
t-kneeling-fingertip-plank｜肌群 core→abs（去重）；r3 稿统一错误/注意各 2 条（原 2 错 1 注意）；注意事项按动作实情补写/拆分到 2 条｜否
t-lsit-open-close｜肌群 core→abs（去重）｜否
t-lsit-tuck｜肌群 core→abs（去重）｜否
t-lsit-vsit-circles｜肌群 core→abs（去重）｜否
t-lsit-wide｜肌群 core→abs（去重）｜否
t-plyo-pushup｜肌群 core→abs（去重）｜否
t-seated-straddle-ext｜肌群 core→abs（去重）；r3 稿统一错误/注意各 2 条（原 2 错 1 注意）；注意事项按动作实情补写/拆分到 2 条｜否
t-seated-straddle-lift-1leg｜肌群 core→abs（去重）；r3 稿统一错误/注意各 2 条（原 2 错 1 注意）；注意事项按动作实情补写/拆分到 2 条｜否
t-seated-straddle-lifts｜肌群 core→abs（去重）；r3 稿统一错误/注意各 2 条（原 2 错 1 注意）；注意事项按动作实情补写/拆分到 2 条｜否
t-spanish-squat｜肌群 core→abs（去重）；器械改正式 id：resistance-band→band｜否
t-standing-levator-stretch｜颈部新名开哥接受（2026-12-05 全库审核 r2），去掉待确认 flag｜否（新名本就待首次合成，上轮已标）
t-standing-neck-isometric｜r3 稿统一错误/注意各 2 条（原 3 错 1 注意）；错误删/并到 2 条；注意事项按动作实情补写/拆分到 2 条｜否
t-standing-scalene-stretch｜颈部新名开哥接受（2026-12-05 全库审核 r2），去掉待确认 flag｜否（新名本就待首次合成，上轮已标）
t-straddle-hold｜肌群 core→abs（去重）｜否
t-supine-head-rotation｜颈部新名开哥接受（2026-12-05 全库审核 r2），去掉待确认 flag｜否（新名本就待首次合成，上轮已标）
t-tabletop-leg-raise｜肌群 core→abs（去重）｜否
t-tuck-planche｜肌群 core→abs（去重）｜否
t-vsit｜肌群 core→abs（去重）｜否
triceps-A｜肌群 core→abs（去重）｜否
triceps-B｜肌群 core→abs（去重）｜否
w-bird-dog｜肌群 core→abs（去重）；r3 稿统一错误/注意各 2 条（原 2 错 1 注意）；注意事项按动作实情补写/拆分到 2 条｜否
w-chair-hip-thrust｜肌群 core→abs（去重）｜否
w-clamshell｜肌群 core→abs（去重）；r3 稿统一错误/注意各 2 条（原 2 错 1 注意）；注意事项按动作实情补写/拆分到 2 条｜否
w-dead-bug｜肌群 core→abs（去重）｜否
w-feet-on-chair-bridge｜肌群 core→abs（去重）｜否
w-fire-hydrant｜肌群 core→abs（去重）；r3 稿统一错误/注意各 2 条（原 2 错 1 注意）；注意事项按动作实情补写/拆分到 2 条｜否
w-prone-swimmer｜r3 稿统一错误/注意各 2 条（原 2 错 1 注意）；注意事项按动作实情补写/拆分到 2 条｜否
w-wall-sit｜肌群 core→abs（去重）；r3 稿统一错误/注意各 2 条（原 2 错 1 注意）；注意事项按动作实情补写/拆分到 2 条｜否

## 未改 / 交开哥

h-wall-triceps-extension｜已符合全库口径（错误/注意已是 2+2、无 core、器械 id 正确），未改｜否
h-wide-pushup｜已符合全库口径（错误/注意已是 2+2、无 core、器械 id 正确），未改｜否
o-bicycle-crunch｜已符合全库口径（错误/注意已是 2+2、无 core、器械 id 正确），未改｜否
o-floor-glute-bridge｜已符合全库口径（错误/注意已是 2+2、无 core、器械 id 正确），未改｜否
o-squat-jump-stick｜已符合全库口径（错误/注意已是 2+2、无 core、器械 id 正确），未改｜否
s-kneel-hipflex｜已符合全库口径（错误/注意已是 2+2、无 core、器械 id 正确），未改｜否
t-hollow-flutter-kick｜已符合全库口径（错误/注意已是 2+2、无 core、器械 id 正确），未改｜否
t-hollow-rock｜已符合全库口径（错误/注意已是 2+2、无 core、器械 id 正确），未改｜否
t-lsit-tuck-planche-switch｜已符合全库口径（错误/注意已是 2+2、无 core、器械 id 正确），未改｜否
t-prone-y-raise｜已符合全库口径（错误/注意已是 2+2、无 core、器械 id 正确），未改｜否
t-quadruped-neck-control｜已符合全库口径（错误/注意已是 2+2、无 core、器械 id 正确），未改｜否
t-roll-chest-opener｜已符合全库口径（错误/注意已是 2+2、无 core、器械 id 正确），未改｜否
t-roll-hamstrings｜已符合全库口径（错误/注意已是 2+2、无 core、器械 id 正确），未改｜否
t-roll-lateral-thigh｜已符合全库口径（错误/注意已是 2+2、无 core、器械 id 正确），未改｜否
t-roll-lats｜已符合全库口径（错误/注意已是 2+2、无 core、器械 id 正确），未改｜否
t-roll-quads｜已符合全库口径（错误/注意已是 2+2、无 core、器械 id 正确），未改｜否
t-roll-upper-back｜已符合全库口径（错误/注意已是 2+2、无 core、器械 id 正确），未改｜否
t-standing-chin-tuck｜已符合全库口径（错误/注意已是 2+2、无 core、器械 id 正确），未改｜否
t-standing-neck-extensor-stretch｜已符合全库口径（错误/注意已是 2+2、无 core、器械 id 正确），未改｜否
t-standing-shrug-release｜已符合全库口径（错误/注意已是 2+2、无 core、器械 id 正确），未改｜否
t-supine-chin-tuck-head-lift｜已符合全库口径（错误/注意已是 2+2、无 core、器械 id 正确），未改｜否
t-wall-handstand-straddle-lower｜已符合全库口径（错误/注意已是 2+2、无 core、器械 id 正确），未改｜否
triceps-C｜已符合全库口径（错误/注意已是 2+2、无 core、器械 id 正确），未改｜否
obliques-B｜与 h-band-pallof 同名「弹力带抗旋转推」，两条都在 r2-v44 已发布（release/app-pack-r2-v44/catalog.json 均收录），按口径不删：疑似重复，交开哥｜否
n-seated-squeeze｜一下 7 s（夹 5 s）按单条决定保留，未动节奏｜否
s-kneel-hipflex｜按单条决定不改名（名称「髋」保留）｜否
n-thomas-test｜startingSide 已按 spec n-thomas-test-r3（先抱左膝）改 left；cue 文案本就不写方位，未动｜否

