# audit-r1 findings — qua C 组（64 条，清单 /workspace/work/audit-ids-c.txt）

基于 release/fitness-meta-r1 @c035e7b5，分支 qua/audit-r1-c。
语音时长依据：release/app-pack-r2-v44/catalog.json 里各动作 voice.files 与 voiceCommon 的 durationSeconds（58 条已发布动作逐句对照：已录文本与当前文本一致，名称/主提示 ≤ 6.5 s，引导句「报数 + 句子 + 0.3 s」都放得进一下，计时组句间不叠，0 处超时）。
6 条未发布 draft（h-wall-triceps-extension、h-wide-pushup、n-passive-middle-split、o-bicycle-crunch、o-floor-glute-bridge、o-squat-jump-stick）没有已录音频，只按 4 字/秒、2.5 词/秒估算（text.py 同口径），未臆测实测时长。

## 口径问题（未批量改，等定）
1. **r3 稿错误/注意条数不是「2+2」**：新口径「常见错误 2 条、注意事项 2 条」只用于 draft 重写，我只对 draft 执行。已是 r3 的稿多为 3 错 1 注意或 2 错 1 注意（STYLE §3 允许 1–3 / 1–2）。涉及：h-wall-wrist-flexor-stretch、hamstrings-A/B、hip-abductors-A/B/C、hip-flexors-A/B/C、lats-A/B/C、n-chair-wiper、n-half-split、n-leg-circles、n-pelvis-circle、n-prone-hip-ext、n-prone-ir、n-seated-ir-drop、n-seated-knee-lift、n-seated-squeeze、n-slider-lateral、n-squat-shift、n-straddle-fold、n-thomas-test、n-wide-fold、n-windshield、o-chair-knee-extension、o-seated-calf-raise、o-seated-catcow、o-seated-fig4、o-seated-ham、o-seated-hip-er、o-seated-sidebend、o-seated-twist、o-stand-crossreach、o-stand-ham、o-stand-lunge、o-stand-quad、o-stand-sidebend、o-supported-ankle-eversion/inversion/pump、o-supported-hip-airplane、o-supported-hip-ir、o-supported-knee-curl、o-supported-march、o-supported-star-reach、o-wall-hip-hinge-stretch、obliques-C、quadriceps-A。要不要 r3 稿也统一补齐到 2+2？
2. **v3 tags 肌群仍用 core**（meta-r1 口径「腹部统一 abs」）：本组 26 条已 r3 的 tags.activeMuscles/synergistMuscles 含 core（hamstrings-A/B/C、hip-abductors-A/B、hip-flexors-A/B/C、lats-A/B、n-leg-circles、n-pelvis-circle、n-seated-knee-lift、n-squat-shift、o-seated-catcow、o-supported-hip-airplane、o-supported-hip-hitch、o-supported-hip-ir、o-supported-march、o-supported-mini-squat、o-supported-single-leg-rdl、o-supported-star-reach、obliques-A/B/C、quadriceps-A）。ai-tags 已细分为 abs，v3 粗标签是否统一改 abs 未动；本组重写的 3 条 draft 已改。
3. **注意事项套句「X 疼就…，还疼就停」**：本组 20 多条注意事项是同一句式（STYLE §9.7 说安全提醒要说具体退法）。逐条改写量大、不影响语音，未批量改。
4. **过时 flags 没清**：r3 已解决的 r2 flag 还挂着：hamstrings-A、n-slider-lateral（rep_hold/updown 已定 rep_updown）、obliques-C、quadriceps-A（0.8 s 阈值）；hip-abductors-A 的 r3 flag「画面直臂、文字小臂」——spec hip-abductors-A-r2.js semantics 写的是 "left forearm support"，文字与 spec 一致，建议关。是否统一清旧 flag 待定。
5. **已发布包 phaseCues 与源不一致**：r2-v44 目录里本组已发布动作 voiceGuide.phaseCues 仍是 first-2-reps，源 v3-text 已是 none（voice-no-tempo-r1）。属下一版出包口径，非本组文本问题。
6. **器械拼写**：本组未出现 pull-up-bar / pullup-bar；v3 tags 的 hip-abduction-machine 与 ai-tags 词表 hip-abductor-machine 是两套词表各自的写法（hip-abductors-C），未统一。

## 逐条（id｜问题｜建议｜是否已改｜是否需重录语音）
hamstrings-B｜引导句 rem[1]「脚后跟稳稳往外滑，不滑远」与动作矛盾（要推到腿快伸直）｜改「往外推要匀，别冲出去」｜已改｜是
hamstrings-C｜purpose「少拉伤」、注意事项「先问医生或康复师」属医疗/防伤词｜purpose 改练力量；注意拆两条：先浅后深、先做满滑盘腿弯举｜已改｜否（不念）
hamstrings-C｜一下 6 s（慢放 4 s）超 3–4 s｜北欧弯举真实做法，保留，review 写了理由｜否｜否
n-half-split｜常见错误 [1][2] 重复（前膝硬伸直/锁死）｜[2] 改前脚尖外倒｜已改｜否
n-chair-wiper、n-seated-ir-drop、n-seated-knee-lift、n-squat-shift、n-windshield、o-supported-march｜cue4 计数说明写死左/右（STYLE §4）｜换成不带方位、各不相同的说法｜已改｜否（cue4 不念）
n-thomas-test｜引导句 @20 与 @4 重复（另一条腿放松）｜@20 改抱膝贴胸要点（cue3）｜已改｜是
n-thomas-test｜spec 抱的是左膝（测右侧胯前），startingSide/sides 先 right：先做哪侧按抱膝侧还是被测侧没定｜定口径后再改｜否｜否
o-seated-fig4｜常见错误 [1][2] 重复（用手压膝盖）｜[2] 改脚踝滑到大腿上｜已改｜否
o-seated-ham｜引导句 @20「脚尖勾起来」与 @12 重复｜@20 改「伸直的那条膝盖别往下压死」｜已改｜是
o-seated-sidebend｜常见错误 [0][2] 重复（往前塌）｜[0] 只写扭转，@12 出处改 [2]｜已改｜否（句子未变）
o-stand-crossreach｜常见错误 [0][2] 重复（往前倒）｜[2] 改腿没交叉到后面｜已改｜否
o-stand-quad｜常见错误 [1][2] 重复；引导句 @4/@12 都说两膝并拢｜[2] 改弯腰够脚；@12 改「肚子收着，别往前挺」｜已改｜是
o-stand-sidebend｜常见错误 [1][2] 重复；引导句 @20「胯不动」与 @4 重复｜[2] 改手臂前掉；@20 改 cue4 加深要点｜已改｜是
h-wall-triceps-extension｜draft 旧稿（书面腔、主提示带句号、错/注各 1、无 voiceGuide）｜按 STYLE r3 整条重写，3×10 休 45，3.5 s/下，core→abs｜已改｜是（新录）
h-wide-pushup｜draft 旧稿（1 条错误、无注意、相位套话、无 voiceGuide）｜整条重写，3×8 休 60，3.5 s/下｜已改｜是（新录）
n-passive-middle-split｜draft 旧稿；剂量 1×4 + 非标准字段 holdSeconds｜整条重写，2×6 休 20，6 s/下（滑开 2/停 2/收回 2，口径 3 的 4.5–6 s，review 写了理由）。EP.02 若要沿用原 1×4 请回退剂量｜已改｜是（新录）
o-bicycle-crunch｜draft 旧稿，主提示写死「右肩/左膝」｜整条重写，3×每侧 10 休 45，一侧 2 s（一对 4 s）｜已改｜是（新录）
o-floor-glute-bridge｜draft 旧稿（书面「抬髋」、带句号）｜整条重写，3×12 休 45，3.5 s/下 rep_hold，core→abs｜已改｜是（新录）
o-squat-jump-stick｜draft 旧稿，无 voiceGuide｜整条重写，3×5 休 60，3.5 s/下（落地停稳 1 s → rep_hold），core→abs｜已改｜是（新录）
n-seated-straddle-active-fold｜r3 状态但书面腔、注意事项「尖锐疼痛」、voiceGuide 只有「最后一次」｜润色 purpose/cue1/3/4、注意拆两条、补 2 句引导；主提示改写｜已改｜是
n-seated-squeeze｜一下 7 s（夹住 5 s），超口径 3 的 6 s 上限、未到 8 s｜保留（静力夹紧真实做法）或改夹 3 s→一下 5 s 并改 cue3｜否｜改则是
obliques-B｜与 h-band-pallof 同名「弹力带抗旋转推」，动作、站姿、剂量（3×10 休 45）几乎一样｜合并或改名其一（如 obliques-B 改「站姿弹力带抗旋转推」）｜否｜改名则是
o-supported-ankle-eversion｜tags.activeMuscles 写 calves（实为小腿外侧腓骨肌，v3 词表没有；ai-tags 已是 peroneals）｜沿用 r2/r3 flag，待定｜否｜否
o-supported-ankle-pump｜先绷后勾按 spec 推断（r2/r3 flag）｜看动画确认｜否｜若对调则是
o-seated-calf-raise、hip-abductors-B/C、n-chair-wiper、n-slider-lateral、n-straddle-fold、o-seated-fig4、o-seated-hip-er、o-supported-ankle-eversion｜r3 flag：预览帧高亮淡/位置疑似不对｜渲染侧复核，非文本问题｜否｜否

## 校验
- text.py：全库 446 条 0 failed / 0 warnings，--tempo 0；本组改过的条目 --dupes 无自写句 ≥4。
- validate.py --strict：OK，497/497 tagged；仅剩与本组无关的既有 WARN 2 条（h-seated-band-hip-external-rotation、h-supported-dumbbell-wrist-ulnar-deviation：非健身房场景要求健身房器械且无替代）。
