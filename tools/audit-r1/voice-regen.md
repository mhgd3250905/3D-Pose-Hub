# audit-r1 · 语音重录清单（只做改了的句子和节奏）

分支 qua/audit-r1；基线 release/fitness-meta-r1 @c035e7b5 的 v3-text。音频不进 git：`/workspace/work/audit-r1-voice/<id>/<lang>/<clip>.m4a`，每条明细 `/workspace/work/audit-r1-voice/<id>/result.json`（时长、sha256、LUFS、true peak），计划 `plan.json`，脚本 plan.py / gen.py / report.py 同目录。

**管线**：tools/app-pack/voice_fill_r2_v42.py 的 `checked_clip`（内部 tools/action-package-v3/voice.py `make_clip`）：zh-CN-XiaoxiaoNeural +6%、en-US-JennyNeural +4%，Edge TTS → 去首尾静音 → 一次增益到 -16 LUFS → 限幅 → mono AAC 64k 44.1 kHz，HipLab 逐句审计（格式/首尾/LUFS±1/true peak≤-1/语速截断）；尾音审计不过时只换句末标点重试（文本不变，换过的记在 ttsInput）。逐句生成、不按整条；一次一个（/workspace/bin/heavy）。

**哪些句子算变**：念出来的句子 = 名称、主提示、voiceGuide 自写句（g.set/g.rem/g.step，编号同出包管线：段内下标含共用词）。与基线比：文本变 / 新增句；文本没变但时间点变（计时段 at 或下一事件变、次数段 afterRep 或一下秒数变）；或已发布包（r2-v44 catalog / meta-r1-out）里没有同文本音频（未发布、首次合成、发布音频是旧文本，如 s-9090）。voiceGuide 一律按当前文本重建（r2-v44 里 17 条仍是 first-2-reps，当前全部 phaseCues none / 计时）；相位词 phase.* 在 none 下不念，不生成。报数/sec/p.* 用共用词库（r2-v44 voiceCommon 齐全，无缺）。

**时间窗**：计时段 = 下一事件 at − 本句 at − 0.3 s；次数段 = 一下秒数 − 下一个报数 n.(afterRep+1) 时长 − 0.3 s；名称/主提示是开场，无固定窗。审计 fail 的只列出，未改文本。

## 汇总

- 条目：117（qua 84 + qua-r2 新增 3（其中 2 条与 qua 重复）+ Hark 33，去重）；已处理 117
- 生成句子：724（zh 363 / en 361），pass 723，fail 1
- 无变化句（只核对）：t-lsit-tuck-planche-switch


## 审计不过（未改文本）

id｜句｜语言｜文本｜原因
---|---|---|---|---
t-seated-straddle-lifts｜g.rem.1｜en｜Both legs straight｜ValueError: t-seated-straddle-lifts/en/g.rem.1.m4a: ['second half 10.8 dB quieter']。文本未变、只是一下 2.5→3.0 s；r2-v44 已发布同文本音频 g.rem.1 1.09 s（< 窗 2.07 s），可沿用；新合成的被审计判后半段偏轻，未改文本

## 共用词放不下（未改）

- h-jumping-jack：zh p.last_rep+报数 1.60s > 一下 1.6s（共用词，未改）

## 逐条

### h-alternating-heel-touch
来源：hark；已发布语音：无；次数 一下 4.0 s（原无 voiceGuide）

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
name｜zh：无已发布语音；en：无已发布语音｜仰卧左右交替摸脚跟（1.95 s）｜Alternating Heel Touch（1.46 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜zh：文本变（原「双脚踩稳，右肩向右脚跟靠，让右手指尖轻碰鞋跟。」）、无已发布语音；en：文本变（原「Keep both feet planted and reach your right fingertips toward your right heel.」）、无已发布语音｜肩膀离地，侧腰一弯，手指去碰这边脚跟（3.65 s）｜Shoulders up, bend sideways and tap the heel on that side（3.20 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜肩膀离地，侧腰带着手走（2.32 s）｜Shoulders up, waist leads the reach（2.02 s）｜第2下后，一下 4.0s（减报数 n.3） 窗 zh 3.24s/en 3.24s｜zh pass；en pass
g.rem.1｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜下巴别顶着胸口，头放松（2.25 s）｜Keep your chin off your chest（1.46 s）｜第5下后，一下 4.0s（减报数 n.6） 窗 zh 3.28s/en 3.07s｜zh pass；en pass

### h-anchored-nordic-eccentric-pause
来源：hark；已发布语音：v44/r2-v42；次数 一下 6.5 s（原 8.55 s）

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
primaryCue｜zh：文本变（原「慢慢前倒和低位停留时，从膝盖到头保持一条线。」）、已发布包无此句音频；en：文本变（原「Keep a line from knees to head as you lower and briefly hover.」）、已发布包无此句音频｜膝盖到头一条直线，像块木板往前倒（3.13 s）｜Knees to head in one line, tip forward like a plank（2.86 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜zh：时间点变（原 {'afterRep': 1, 'repSeconds': 8.55}）；en：文本变（原「Knees to head in one line, hips stay forward」）、已发布包无此句音频｜膝盖到头一条线，屁股别往后坐（2.74 s）｜Knees to head in one line, butt stays forward（2.53 s）｜第1下后，一下 6.5s（减报数 n.2） 窗 zh 5.78s/en 5.71s｜zh pass；en pass

### h-archer-pushup
来源：hark；已发布语音：无；次数 一下 8.0 s（原无 voiceGuide）

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
name｜zh：无已发布语音；en：无已发布语音｜弓箭手俯卧撑（1.28 s）｜Archer Push-Up（0.95 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜zh：文本变（原「胸口移向一只手，另一条手臂伸长。」）、无已发布语音；en：文本变（原「Move the chest toward one hand and keep the assisting arm long.」）、无已发布语音｜身子往一只手那边沉，另一条胳膊伸直撑着（3.53 s）｜Sink toward one hand, other arm straight（2.32 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜沉的那边手肘贴着身体，别往外张（3.11 s）｜Working elbow stays close, not flared（2.32 s）｜第2下后，一下 8.0s（减报数 n.3） 窗 zh 7.24s/en 7.24s｜zh pass；en pass
g.rem.1｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜肚子绷住，屁股别往下掉（2.16 s）｜Brace so your hips don't sag（1.53 s）｜第4下后，一下 8.0s（减报数 n.5） 窗 zh 7.28s/en 7.12s｜zh pass；en pass

### h-breaking-six-step-slow
来源：hark；已发布语音：v44/r2-v42；次数 一下 6.0 s（原 10.0 s）

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
primaryCue｜zh：文本变（原「从双掌前撑开始。数六拍，依次换右、左、右、左、右、左脚。」）、已发布包无此句音频；en：文本变（原「Start in front support on both palms. Count six steps, alternating right, left, right, left, right, left.」）、已发布包无此句音频｜手撑地，脚一步一步绕一圈，踩实了再走下一步（4.13 s）｜Hands down, circle your feet one step at a time（2.74 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜zh：时间点变（原 {'afterRep': 1, 'repSeconds': 10.0}）；en：文本变（原「Move one foot at a time and set it before shifting weight」）、已发布包无此句音频｜每次只挪一只脚，踩实了再换重心（2.95 s）｜One foot at a time, plant it before you shift（2.55 s）｜第1下后，一下 6.0s（减报数 n.2） 窗 zh 5.28s/en 5.21s｜zh pass；en pass

### h-bridge-march
来源：hark；已发布语音：v44/r2-v14；次数 一下 6.0 s（原 4.0 s）

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
g.rem.0｜zh：时间点变（原 {'afterRep': 2, 'repSeconds': 4.0}）；en：时间点变（原 {'afterRep': 2, 'repSeconds': 4.0}）｜屁股一直顶着，胯不往下掉（2.32 s）｜Hips stay high the whole time（1.49 s）｜第2下后，一下 6.0s（减报数 n.3） 窗 zh 5.24s/en 5.24s｜zh pass；en pass
g.rem.1｜zh：时间点变（原 {'afterRep': 5, 'repSeconds': 4.0}）；en：时间点变（原 {'afterRep': 5, 'repSeconds': 4.0}）｜抬脚时胯别歪（1.32 s）｜Don't let your hips tip（1.16 s）｜第5下后，一下 6.0s（减报数 n.6） 窗 zh 5.28s/en 5.07s｜zh pass；en pass

### h-chair-progressive-front-split-native
来源：hark；已发布语音：v44/r2-v14；计时 30 s

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
g.set.3｜en：文本变（原「Hands on the chairs take some weight; legs relax」）、已发布包无此句音频｜—（未变）｜Your hand on the chair takes some weight; legs relax（2.86 s）｜@20s→27s 窗 en 6.70s｜en pass

### h-clap-pushup
来源：hark；已发布语音：无；次数 一下 3.0 s（原无 voiceGuide）

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
name｜zh：无已发布语音；en：无已发布语音｜击掌俯卧撑（1.14 s）｜Clap Push-Up（0.88 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜zh：文本变（原「推地腾空后合掌，双手分开落地。」）、无已发布语音；en：文本变（原「Press off the ground, clap in the air and separate the hands to land.」）、无已发布语音｜猛推地，手离地拍一下再落回原位（3.02 s）｜Push hard, clap, land with hands back in place（3.06 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜落地手肘弯一点（1.39 s）｜Land on soft elbows（1.42 s）｜第1下后，一下 3.0s（减报数 n.2） 窗 zh 2.28s/en 2.21s｜zh pass；en pass

### h-countertop-wrist-weight-shift
来源：hark；已发布语音：v44/r2-v42；次数 一下 6.0 s（原 4.0 s）

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
primaryCue｜zh：文本变（原「双掌和双脚不动，胸口和髋一起向左、向右移。」）、已发布包无此句音频；en：文本变（原「Keep your palms and feet planted as your chest and hips shift together from side to side.」）、已发布包无此句音频｜手脚不动，胸口和胯一起往一边移（3.11 s）｜Hands and feet stay, shift chest and hips to one side（3.13 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜zh：时间点变（原 {'afterRep': 2, 'repSeconds': 4.0}）；en：时间点变（原 {'afterRep': 2, 'repSeconds': 4.0}）｜掌根贴住台面，脚别挪（2.14 s）｜Heels of hands down, feet planted（2.04 s）｜第2下后，一下 6.0s（减报数 n.3） 窗 zh 5.24s/en 5.24s｜zh pass；en pass
g.rem.1｜zh：时间点变（原 {'afterRep': 5, 'repSeconds': 4.0}）；en：时间点变（原 {'afterRep': 5, 'repSeconds': 4.0}）｜胸口和胯一起移，别转身（2.35 s）｜Chest and hips move together, no twisting（2.46 s）｜第5下后，一下 6.0s（减报数 n.6） 窗 zh 5.28s/en 5.07s｜zh pass；en pass

### h-db-calf-raise
来源：hark；已发布语音：v44/r2-v14；次数 一下 3.0 s

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
g.rem.1｜zh：文本变（原「人站直，别晃」）、已发布包无此句音频；en：文本变（原「Stand tall, no swaying」）、已发布包无此句音频｜踮到脚尖最高处（1.46 s）｜Rise onto your toes fully（1.46 s）｜第5下后，一下 3.0s（减报数 n.6） 窗 zh 2.28s/en 2.07s｜zh pass；en pass

### h-dd-shoulder
来源：hark；已发布语音：v44/r2-v14；计时 30 s

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
g.set.3｜zh：文本变（原「胸口沉向大腿」）、已发布包无此句音频；en：文本变（原「Chest sinks to your thighs」）、已发布包无此句音频｜腿后面紧就弯点膝盖（2.02 s）｜Tight legs? Bend your knees a bit（2.69 s）｜@20s→27s 窗 zh 6.70s/en 6.70s｜zh pass；en pass

### h-decline-pushup
来源：hark；已发布语音：无；次数 一下 3.5 s（原无 voiceGuide）

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
name｜zh：无已发布语音；en：无已发布语音｜下斜俯卧撑（脚抬高）（1.90 s）｜Feet-Elevated Push-Up（1.25 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜zh：文本变（原「脚尖撑实凳面，胸口落向两手之间。」）、无已发布语音；en：文本变（原「Plant your toes on the platform and lower your chest between your hands.」）、无已发布语音｜脚尖踩稳椅面，胸口往两手中间放（3.11 s）｜Toes on the chair, lower your chest between your hands（2.95 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜屁股别撅高，身子一条线（2.23 s）｜Hips down, one straight line（1.79 s）｜第2下后，一下 3.5s（减报数 n.3） 窗 zh 2.74s/en 2.74s｜zh pass；en pass
g.rem.1｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜胸口往两手中间放（1.79 s）｜Chest between your hands（1.37 s）｜第4下后，一下 3.5s（减报数 n.5） 窗 zh 2.78s/en 2.62s｜zh pass；en pass

### h-diamond-pushup
来源：hark；已发布语音：无；次数 一下 3.5 s（原无 voiceGuide）

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
name｜zh：无已发布语音；en：无已发布语音｜钻石俯卧撑（1.16 s）｜Diamond Push-Up（0.97 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜zh：文本变（原「两手靠近胸前，肘尖朝后。」）、无已发布语音；en：文本变（原「Bring your hands close beneath the chest and point the elbows back.」）、无已发布语音｜两手靠拢在胸口下面，手肘贴着身体往下放（3.90 s）｜Hands together under your chest, elbows hug your sides as you lower（3.65 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜手肘贴着身体，别往外张（2.32 s）｜Elbows hug your sides（1.39 s）｜第2下后，一下 3.5s（减报数 n.3） 窗 zh 2.74s/en 2.74s｜zh pass；en pass
g.rem.1｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜从头到脚跟一条直线（1.86 s）｜Head to heels in one line（1.39 s）｜第4下后，一下 3.5s（减报数 n.5） 窗 zh 2.78s/en 2.62s｜zh pass；en pass

### h-doorframe-assisted-pistol-squat
来源：hark；已发布语音：v44/r2-v42；次数 一下 5.0 s（原 6.0 s）

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
primaryCue｜zh：文本变（原「握住稳固门框，单脚踩实，另一条腿往前举。」）、已发布包无此句音频；en：文本变（原「Grip a sturdy doorframe, plant one whole foot, and lift the other leg forward.」）、已发布包无此句音频｜整只脚踩实，屁股往后坐，另一条腿伸到前面（4.02 s）｜Whole foot down, sit back, other leg reaching forward（3.16 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜zh：文本变（原「支撑脚跟踩实，膝盖对着脚尖」）、已发布包无此句音频；en：文本变（原「Standing heel down, knee tracking over your toes」）、已发布包无此句音频｜脚后跟踩实，膝盖对着脚尖（2.46 s）｜Heel down, knee over your toes（1.95 s）｜第1下后，一下 5.0s（减报数 n.2） 窗 zh 4.28s/en 4.21s｜zh pass；en pass
g.rem.1｜zh：时间点变（原 {'afterRep': 3, 'repSeconds': 6.0}）；en：文本变（原「Let the leg do the work, not the hand on the frame」）、已发布包无此句音频｜腿自己发力，扶门框的手别拽（2.55 s）｜Let your leg do the work, not your hand（2.21 s）｜第3下后，一下 5.0s（减报数 n.4） 窗 zh 4.24s/en 4.14s｜zh pass；en pass

### h-doorway-bar-negative-pull-up
来源：hark；已发布语音：v44/r2-v42；次数 一下 7.0 s（原 7.5 s）

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
primaryCue｜zh：文本变（原「下巴过杠后，身体不摆，双肘逐渐伸直。」）、已发布包无此句音频；en：文本变（原「Start above the bar and straighten both elbows without swinging.」）、已发布包无此句音频｜从下巴过杠的高处开始，用三四秒把自己放下来（4.13 s）｜Start with your chin over the bar and take three or four seconds to lower down（3.83 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜zh：文本变（原「身体别摆，肩膀别耸到耳朵边」）、已发布包无此句音频；en：文本变（原「No swinging, keep your shoulders away from your ears」）、已发布包无此句音频｜身体别荡，肩膀离耳朵远点（2.37 s）｜No swinging, shoulders away from your ears（2.32 s）｜第1下后，一下 7.0s（减报数 n.2） 窗 zh 6.28s/en 6.21s｜zh pass；en pass

### h-feet-elevated-pike-pushup
来源：hark；已发布语音：v44/r2-v42；次数 一下 3.5 s（原 3.0 s）

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
primaryCue｜zh：文本变（原「胯抬高，弯肘让头靠近两手前方，再推起。」）、已发布包无此句音频；en：文本变（原「Keep your hips high. Lower your head in front of your hands, then press up.」）、已发布包无此句音频｜屁股高高翘着，头往两手前面的地上点（3.32 s）｜Hips high, lower your head to a spot in front of your hands（3.04 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜zh：文本变（原「胯一直抬高着」）、已发布包无此句音频；en：文本变（原「Hips stay pointed up」）、已发布包无此句音频｜屁股一直高高翘着（1.62 s）｜Keep your hips up high（1.16 s）｜第1下后，一下 3.5s（减报数 n.2） 窗 zh 2.78s/en 2.71s｜zh pass；en pass
g.rem.1｜zh：文本变（原「重量压在两只手上」）、已发布包无此句音频；en：文本变（原「Weight stays on your hands」）、已发布包无此句音频｜手肘别往两边张开（1.74 s）｜Elbows in, not flared out（1.72 s）｜第3下后，一下 3.5s（减报数 n.4） 窗 zh 2.74s/en 2.64s｜zh pass；en pass

### h-full-bridge-controlled-hold
来源：hark；已发布语音：v44/r2-v42；次数 一下 8.0 s（原 10 s）

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
primaryCue｜zh：文本变（原「推起时头顶掠过地面，停留时头离地。」）、已发布包无此句音频；en：文本变（原「Brush past the floor on the way up. Keep your head clear at the top.」）、已发布包无此句音频｜手脚一起推地，把肚子顶向天花板（3.00 s）｜Push through hands and feet and lift your belly to the ceiling（2.72 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜zh：时间点变（原 {'afterRep': 1, 'repSeconds': 10}）；en：文本变（原「Keep your head off the floor, don't lean on it」）、已发布包无此句音频｜头离开地面，别用头顶撑着（2.35 s）｜Head off the floor, don't lean on it（1.97 s）｜第1下后，一下 8.0s（减报数 n.2） 窗 zh 7.28s/en 7.21s｜zh pass；en pass

### h-half-kneeling-single-arm-band-pulldown
来源：hark；已发布语音：v44/r2-v42；次数 一下 3.5 s（原 3.1 s）

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
primaryCue｜zh：文本变（原「右肘贴近肋骨往下拉，胸口保持朝前。」）、已发布包无此句音频；en：文本变（原「Pull your right elbow down close to your ribs and keep your chest facing forward.」）、已发布包无此句音频｜手肘贴着肋骨往下拉，胸口一直朝前（3.37 s）｜Pull your elbow down along your ribs, chest facing forward（3.09 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜zh：文本变（原「手肘贴着肋骨拉」）、已发布包无此句音频；en：文本变（原「Elbow close to your ribs」）、已发布包无此句音频｜手肘贴着肋骨往下拉（1.83 s）｜Elbow slides along your ribs（1.67 s）｜第2下后，一下 3.5s（减报数 n.3） 窗 zh 2.74s/en 2.74s｜zh pass；en pass
g.rem.1｜zh：文本变（原「上身别后仰转身」）、已发布包无此句音频；en：文本变（原「Don't lean back or twist」）、已发布包无此句音频｜上身别往后仰，也别转（2.18 s）｜No leaning back or twisting（1.56 s）｜第5下后，一下 3.5s（减报数 n.6） 窗 zh 2.78s/en 2.57s｜zh pass；en pass

### h-hamstring-bridge-walkout
来源：hark；已发布语音：无；次数 一下 6.0 s（原无 voiceGuide）

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
name｜zh：无已发布语音；en：无已发布语音｜臀桥脚跟走出走回（1.74 s）｜Hamstring Bridge Walkout（1.37 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜zh：文本变（原「仰卧，脚跟踩垫、脚尖翘起，先抬起臀部。」）、无已发布语音；en：文本变（原「Lie on your back, dig in your heels, lift your toes, and raise your hips.」）、无已发布语音｜屁股一直抬着，脚跟小步往外走再走回（3.30 s）｜Hips stay up as your heels take small steps out and back（2.79 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜一只脚跟踩实了，另一只再走（2.44 s）｜Plant one heel before moving the other（1.93 s）｜第1下后，一下 6.0s（减报数 n.2） 窗 zh 5.28s/en 5.21s｜zh pass；en pass
g.rem.1｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜屁股别掉，走不动就少走一步（2.39 s）｜Keep your hips up; take fewer steps if needed（2.51 s）｜第3下后，一下 6.0s（减报数 n.4） 窗 zh 5.24s/en 5.14s｜zh pass；en pass

### h-hand-release-pushup
来源：hark；已发布语音：无；次数 一下 4.0 s（原无 voiceGuide）

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
name｜zh：无已发布语音；en：无已发布语音｜离手俯卧撑（1.14 s）｜Hand-Release Push-Up（1.11 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜zh：文本变（原「胸口贴垫后抬掌，两手放稳再撑起。」）、无已发布语音；en：文本变（原「Rest the chest on the mat, lift the palms, and replant both hands before pressing.」）、无已发布语音｜胸口贴地，两手离地一下，放回去再推起来（3.62 s）｜Chest to the floor, lift your hands, plant them, press up（3.44 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜手离地时，大腿还压着地（2.25 s）｜Hands up, thighs stay on the floor（1.88 s）｜第2下后，一下 4.0s（减报数 n.3） 窗 zh 3.24s/en 3.24s｜zh pass；en pass
g.rem.1｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜肩膀和屁股一起起来（1.70 s）｜Shoulders and hips rise together（1.67 s）｜第4下后，一下 4.0s（减报数 n.5） 窗 zh 3.28s/en 3.12s｜zh pass；en pass

### h-hands-free-active-9090-transfer
来源：hark；已发布语音：v44/r2-v42；次数 一下 8.0 s（原 9.06 s）

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
primaryCue｜zh：文本变（原「脚跟留在原处，坐直，让两膝一起转。」）、已发布包无此句音频；en：文本变（原「Sit tall with both heels in place as your knees turn together.」）、已发布包无此句音频｜脚跟钉在原地，坐直，两个膝盖一起转过去（3.62 s）｜Heels stay put, sit tall, both knees turn together（3.20 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜zh：文本变（原「两只脚跟留在原地，手别撑地」）、已发布包无此句音频；en：文本变（原「Both heels stay put and your hands stay off the floor」）、已发布包无此句音频｜脚跟留在原地，手别撑地（2.32 s）｜Heels stay put, hands off the floor（2.09 s）｜第1下后，一下 8.0s（减报数 n.2） 窗 zh 7.28s/en 7.21s｜zh pass；en pass

### h-happy-baby
来源：hark；已发布语音：无；计时 30 s

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
name｜zh：无已发布语音；en：无已发布语音｜仰卧扶踝快乐婴儿式（1.95 s）｜Happy Baby Pose with Ankle Hold（1.81 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜zh：文本变（原「双手扶住脚踝上方，把双膝分向两侧腋旁。」）、无已发布语音；en：文本变（原「Hold just above your ankles and open your knees toward your armpits.」）、无已发布语音｜手抓脚踝上方，膝盖往两边腋下方向打开（3.76 s）｜Hold above your ankles and open your knees toward your armpits（2.97 s）｜开场（无固定时间窗）｜zh pass；en pass
g.set.1｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜头和肩膀放在垫上，别抬头去够脚（2.93 s）｜Head and shoulders stay on the mat（1.65 s）｜@4s→12s 窗 zh 7.70s/en 7.70s｜zh pass；en pass
g.set.2｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜小腿竖着，脚踝在膝盖正上方（2.76 s）｜Shins straight up, ankles over your knees（2.25 s）｜@12s→20s 窗 zh 7.70s/en 7.70s｜zh pass；en pass
g.set.3｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜腰背贴着垫子，膝盖别硬往下拉（2.74 s）｜Back flat on the mat, don't yank your knees down（2.53 s）｜@20s→27s 窗 zh 6.70s/en 6.70s｜zh pass；en pass

### h-hindu-pushup
来源：hark；已发布语音：无；次数 一下 4.5 s（原无 voiceGuide）

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
name｜zh：无已发布语音；en：无已发布语音｜印度式俯卧撑（1.28 s）｜Hindu Push-Up（0.93 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜zh：文本变（原「臀部抬高，弯肘让胸口贴近垫面向前。」）、无已发布语音；en：文本变（原「Start with the hips high and sweep the chest low and forward.」）、无已发布语音｜屁股翘高，胸口贴着地面往前一滑再抬起（3.67 s）｜Hips high, swoop your chest low and forward, then up（3.04 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜胸口贴着地面走弧线，别光伸头（2.93 s）｜Chest skims the floor, not just your head（2.39 s）｜第2下后，一下 4.5s（减报数 n.3） 窗 zh 3.74s/en 3.74s｜zh pass；en pass
g.rem.1｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜屁股别砸地，腰别塌太狠（2.28 s）｜Don't let your hips drop to the floor（1.70 s）｜第4下后，一下 4.5s（减报数 n.5） 窗 zh 3.78s/en 3.62s｜zh pass；en pass

### h-hip-gate
来源：hark；已发布语音：v44/r2-v14；次数 一下 5.0 s

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
name｜zh：文本变（原「扶椅站姿开髋门」）、已发布包无此句音频｜扶椅站姿开胯门（1.51 s）｜—（未变）｜开场（无固定时间窗）｜zh pass

### h-jumping-jack
来源：hark；已发布语音：无；次数 一下 1.6 s（原无 voiceGuide）

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
name｜zh：无已发布语音；en：无已发布语音｜标准开合跳（1.16 s）｜Jumping Jack（0.88 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜zh：文本变（原「两脚一起跳开，双臂从身体两侧举过头。」）、无已发布语音；en：文本变（原「Jump both feet apart as your arms sweep overhead.」）、无已发布语音｜跳开时双手从两边甩过头顶，落地脚轻（3.69 s）｜Jump out as your arms sweep overhead, land softly（2.69 s）｜开场（无固定时间窗）｜zh pass；en pass

### h-kneeling-ab-wheel-rollout
来源：hark；已发布语音：v44/r2-v42；次数 一下 4.0 s（原 6.6 s）

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
primaryCue｜zh：文本变（原「肋骨别往前翻，腰别往下掉。」）、已发布包无此句音频；en：文本变（原「Keep your lower ribs from flaring and your waist from dropping.」）、已发布包无此句音频｜肋骨往里收，腰别往下掉，轮子走直线（3.37 s）｜Ribs down, waist up, roll the wheel in a straight line（3.11 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜zh：文本变（原「腰别往下塌，肋骨别往前翻」）、已发布包无此句音频；en：文本变（原「Don't let your waist sag or your ribs flare」）、已发布包无此句音频｜腰别往下塌，肋骨往里收（2.28 s）｜Waist up, ribs pulled in（1.58 s）｜第1下后，一下 4.0s（减报数 n.2） 窗 zh 3.28s/en 3.21s｜zh pass；en pass
g.rem.1｜zh：文本变（原「腰不舒服就滚近一点，别硬够」）、已发布包无此句音频；en：文本变（原「If your back complains, roll a shorter distance」）、已发布包无此句音频｜腰发紧就滚近一点（1.76 s）｜Tight back? Roll a little shorter（2.67 s）｜第3下后，一下 4.0s（减报数 n.4） 窗 zh 3.24s/en 3.14s｜zh pass；en pass

### h-lateral-squat-walk
来源：hark；已发布语音：无；次数 一下 5.0 s（原无 voiceGuide）

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
name｜zh：无已发布语音；en：无已发布语音｜半蹲侧向走（1.14 s）｜Lateral Squat Walk（1.21 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜zh：文本变（原「先半蹲，脚尖朝前，保持这个高度往右走。」）、无已发布语音；en：文本变（原「Half squat with your toes forward and stay low as you move right.」）、无已发布语音｜一直蹲着别站起来，脚尖朝前往旁边迈（3.30 s）｜Stay low, toes forward, step out to the side（2.95 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜一直蹲着，迈步时别站直（2.28 s）｜Stay low, don't pop up between steps（2.39 s）｜第1下后，一下 5.0s（减报数 n.2） 窗 zh 4.28s/en 4.21s｜zh pass；en pass
g.rem.1｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜两脚始终留个胯宽，别并到一起（2.74 s）｜Keep your feet hip-width, never together（2.09 s）｜第3下后，一下 5.0s（减报数 n.4） 窗 zh 4.24s/en 4.14s｜zh pass；en pass

### h-long-lever-copenhagen-hold
来源：hark；已发布语音：v44/r2-v42；计时 15 s（原 8 s）

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
primaryCue｜zh：文本变（原「上侧脚踝搭凳面，前臂撑地，把胯抬平。」）、已发布包无此句音频；en：文本变（原「Set the top ankle on the seat, press through your forearm, and lift your hips.」）、已发布包无此句音频｜上面的脚踝搭在凳子上，胯抬平别往下掉（3.46 s）｜Top ankle on the bench, hips lifted level（2.39 s）｜开场（无固定时间窗）｜zh pass；en pass
g.set.1｜zh：文本变（原「胯抬平别掉」）、已发布包无此句音频；en：文本变（原「Hips level, don't drop」）、已发布包无此句音频｜胯抬平，别往下掉（1.74 s）｜Hips level, don't let them drop（1.81 s）｜@3s→8s 窗 zh 4.70s/en 4.70s｜zh pass；en pass
g.set.2｜zh：文本变（新增句）、已发布包无此句音频；en：文本变（新增句）、已发布包无此句音频｜胸口朝前，下面的脚别踩地（2.42 s）｜Chest facing forward, bottom foot stays up（2.53 s）｜@8s→12s 窗 zh 3.70s/en 3.70s｜zh pass；en pass

### h-low-foot-assisted-elbow-support-shift
来源：hark；已发布语音：v44/r2-v42；次数 一下 6.0 s（原 8.0 s）

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
primaryCue｜zh：文本变（原「双掌撑地，慢慢把肩向前移，双肘贴近腰腹。」）、已发布包无此句音频；en：文本变（原「Plant both palms, shift your shoulders forward and keep your elbows close to your waist.」）、已发布包无此句音频｜手肘顶在腰两侧，肩膀慢慢往前移（3.18 s）｜Elbows into your waist, shift your shoulders forward（2.60 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜zh：文本变（原「手肘夹在腰两侧，头别碰地」）、已发布包无此句音频；en：文本变（原「Elbows tight to your waist, head off the floor」）、已发布包无此句音频｜手肘顶在腰两侧，头别碰地（2.58 s）｜Elbows into your waist, head off the floor（2.25 s）｜第1下后，一下 6.0s（减报数 n.2） 窗 zh 5.28s/en 5.21s｜zh pass；en pass

### h-march-in-place
来源：hark；已发布语音：无；次数 一下 3.0 s（原无 voiceGuide）

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
name｜zh：无已发布语音；en：无已发布语音｜原地踏步摆臂（1.23 s）｜March in Place with Arm Swing（1.60 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜zh：文本变（原「右膝抬起时左手向前摆，换脚也换手。」）、无已发布语音；en：文本变（原「Bring your left hand forward as your right knee lifts, then alternate.」）、无已发布语音｜抬起哪边膝盖，就把另一边的手往前摆（3.13 s）｜Whichever knee comes up, swing the opposite hand forward（2.88 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜手和膝盖交叉着摆（1.74 s）｜Opposite arm, opposite knee（1.60 s）｜第3下后，一下 3.0s（减报数 n.4） 窗 zh 2.24s/en 2.14s｜zh pass；en pass
g.rem.1｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜踏在原地别往前走（1.65 s）｜Stay on the same spot（1.37 s）｜第8下后，一下 3.0s（减报数 n.9） 窗 zh 2.28s/en 2.14s｜zh pass；en pass

### h-pause-pushup
来源：hark；已发布语音：无；次数 一下 4.0 s（原无 voiceGuide）

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
name｜zh：无已发布语音；en：无已发布语音｜底部停顿俯卧撑（1.44 s）｜Paused Push-Up（0.95 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜zh：文本变（原「胸口在垫面上方停稳，再推地。」）、无已发布语音；en：文本变（原「Keep your chest just off the floor throughout the pause.」）、无已发布语音｜胸口停在离地一拳高，停稳了再推起来（3.11 s）｜Stop with your chest a fist off the floor, then press up（3.04 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜胸口离地一拳，别趴在垫子上（2.46 s）｜Chest a fist off the floor（1.46 s）｜第2下后，一下 4.0s（减报数 n.3） 窗 zh 3.24s/en 3.24s｜zh pass；en pass
g.rem.1｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜一条直线，屁股别往下掉（2.23 s）｜One straight line, hips up（1.67 s）｜第4下后，一下 4.0s（减报数 n.5） 窗 zh 3.28s/en 3.12s｜zh pass；en pass

### h-prone-lat-pulldown
来源：hark；已发布语音：v44/r2-v42；次数 一下 4.0 s

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
primaryCue｜zh：文本变（原「胸口贴近地面，弯肘拉向肋骨旁。」）、已发布包无此句音频；en：文本变（原「Keep your chest down and bend your elbows toward your ribs.」）、已发布包无此句音频｜胸口贴地，手肘往肋骨两边拉（2.76 s）｜Chest down, pull your elbows to your ribs（2.39 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜zh：文本变（原「胸口贴地，头别抬」）、已发布包无此句音频；en：文本变（原「Chest down, don't lift your head」）、已发布包无此句音频｜胸口贴地，头别往上抬（2.23 s）｜Chest down, head stays low（1.83 s）｜第2下后，一下 4.0s（减报数 n.3） 窗 zh 3.24s/en 3.24s｜zh pass；en pass

### h-prone-pec-stretch
来源：hark；已发布语音：无；计时 30 s

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
name｜zh：无已发布语音；en：无已发布语音｜俯卧单臂开胸拉伸（1.79 s）｜Prone Single-Arm Chest Stretch（1.74 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜zh：文本变（原「右手贴地，左掌轻推，把左肩慢慢转向上方。」）、无已发布语音；en：文本变（原「Keep your right palm down and gently lift your left shoulder by pressing with your left palm.」）、无已发布语音｜伸开的手贴着地，另一只手轻推，身子往上翻（3.95 s）｜Outstretched hand stays down, other hand pushes, roll your body open（3.99 s）｜开场（无固定时间窗）｜zh pass；en pass
g.set.1｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜伸开的手贴住地面，别跟着拖（2.58 s）｜Outstretched hand stays planted on the floor（2.28 s）｜@4s→12s 窗 zh 7.70s/en 7.70s｜zh pass；en pass
g.set.2｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜翻到胸口有拉扯感就够了（2.02 s）｜Roll only until you feel the stretch（2.02 s）｜@12s→20s 窗 zh 7.70s/en 7.70s｜zh pass；en pass
g.set.3｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜肩膀前面夹着，就把手臂放低（2.58 s）｜Shoulder pinching? Bring your arm down a little（3.02 s）｜@20s→27s 窗 zh 6.70s/en 6.70s｜zh pass；en pass

### h-prone-y-back-extension-hold
来源：hark；已发布语音：v44/r2-v42；次数 一下 5.0 s（原 5.95 s）

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
primaryCue｜zh：文本变（原「腿还贴地，胸口和双手一起轻抬。」）、已发布包无此句音频；en：文本变（原「Keep your legs down and lift your chest and both hands together.」）、已发布包无此句音频｜腿贴着地，胸口和两手一起轻轻抬起（3.48 s）｜Legs down, lift your chest and both hands together（2.90 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜zh：时间点变（原 {'afterRep': 1, 'repSeconds': 5.95}）；en：文本变（原「Legs stay down, chest and hands lift together」）、已发布包无此句音频｜腿贴着地，胸口和手一起抬（2.53 s）｜Legs down, chest and hands rise together（2.44 s）｜第1下后，一下 5.0s（减报数 n.2） 窗 zh 4.28s/en 4.21s｜zh pass；en pass
g.rem.1｜zh：文本变（原「手斜着往头顶伸，腰别硬折」）、已发布包无此句音频；en：文本变（原「Reach diagonally overhead, don't crank your lower back」）、已发布包无此句音频｜肩膀离耳朵远点，手别往下垂（2.65 s）｜Shoulders away from ears, arms reaching long（2.44 s）｜第3下后，一下 5.0s（减报数 n.4） 窗 zh 4.24s/en 4.14s｜zh pass；en pass

### h-seated-reachback
来源：qua；已发布语音：v44/r2-v14；计时 30 s

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
g.set.3｜zh：文本变（原「胸口挺起，肩往后开」）、已发布包无此句音频；en：文本变（原「Chest up, shoulders open」）、已发布包无此句音频｜屁股挪到肩膀前面有拉感就够，别硬挪（3.39 s）｜Scoot only until the shoulders stretch, don't force it（2.90 s）｜@20s→27s 窗 zh 6.70s/en 6.70s｜zh pass；en pass

### h-seated-towel-calf-stretch
来源：qua；已发布语音：无；计时 30 s

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
name｜zh：无已发布语音；en：无已发布语音｜坐姿毛巾直膝小腿拉伸（2.16 s）｜Seated Straight-Knee Calf Stretch with Towel（2.02 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜zh：文本变（原「脚跟留在垫上，轻拉毛巾，让右脚掌朝小腿靠近。」）、无已发布语音；en：文本变（原「Rest your heel on the mat and draw your forefoot toward your shin with the towel.」）、无已发布语音｜腿伸直，用毛巾把脚掌往身体这边拉（3.27 s）｜Leg straight, use the towel to draw your forefoot toward you（2.95 s）｜开场（无固定时间窗）｜zh pass；en pass
g.set.1｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜膝盖朝天，腿一直伸直（2.23 s）｜Kneecap up, leg stays straight（1.88 s）｜@4s→13s 窗 zh 8.70s/en 8.70s｜zh pass；en pass
g.set.2｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜背挺直坐高，别为了够脚弓背（2.42 s）｜Sit tall, no rounding to reach the foot（2.37 s）｜@13s→21s 窗 zh 7.70s/en 7.70s｜zh pass；en pass
g.set.3｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜脚跟上面扯得刺疼，毛巾就放松点（2.95 s）｜Sharp pull above the heel? Ease off the towel（3.09 s）｜@21s→27s 窗 zh 5.70s/en 5.70s｜zh pass；en pass

### h-self-resisted-row
来源：qua；已发布语音：无；次数 一下 3.5 s（原 4 s）

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
name｜zh：无已发布语音；en：无已发布语音｜站姿徒手自阻划船（1.79 s）｜Standing Self-Resisted Row（1.60 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜zh：文本变（原「左掌给右腕向前的阻力，右肘沿身侧往后拉。」）、无已发布语音；en：文本变（原「Press forward on your right wrist as you pull your right elbow back beside your ribs.」）、无已发布语音｜另一只手顶住手腕，手肘贴着肋骨往后拉（3.55 s）｜Other hand presses on the wrist as your elbow rows back past your ribs（3.48 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜zh：文本变（原「双肩朝前，肘往后拉」）、无已发布语音；en：文本变（原「Face forward and draw your elbow back」）、无已发布语音｜手肘贴着肋骨往后走（1.88 s）｜Elbow rows back past your ribs（1.81 s）｜第2下后，一下 3.5s（减报数 n.3） 窗 zh 2.74s/en 2.74s｜zh pass；en pass
g.rem.1｜zh：文本变（原「掌心贴稳手腕」）、无已发布语音；en：文本变（原「Keep your palm against your wrist」）、无已发布语音｜两只手一直较着劲（1.70 s）｜Keep both hands pressing（1.35 s）｜第5下后，一下 3.5s（减报数 n.6） 窗 zh 2.78s/en 2.57s｜zh pass；en pass

### h-shoulder-height-band-external-rotation
来源：qua；已发布语音：v44/r2-v42；次数 一下 3.5 s（原 4.0 s）

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
primaryCue｜zh：文本变（原「右大臂向右平举，肘与肩同高、弯成直角。」）、已发布包无此句音频；en：文本变（原「Lift your right upper arm sideways to shoulder height. Keep your elbow bent 90 degrees.」）、已发布包无此句音频｜手肘和肩一样高，小臂往上转到竖直（3.25 s）｜Elbow at shoulder height, rotate your forearm up to vertical（3.00 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜zh：文本变（原「手肘和肩一样高，别往下垂」）、已发布包无此句音频；en：文本变（原「Elbow level with your shoulder, no drooping」）、已发布包无此句音频｜手肘一直和肩一样高（1.83 s）｜Elbow stays at shoulder height（1.56 s）｜第2下后，一下 3.5s（减报数 n.3） 窗 zh 2.74s/en 2.74s｜zh pass；en pass
g.rem.1｜zh：文本变（原「手腕伸直，肩膀别耸」）、已发布包无此句音频；en：文本变（原「Straight wrist, no shrugging」）、已发布包无此句音频｜手腕伸直，肩膀不提（2.02 s）｜Wrist straight, shoulder down（1.74 s）｜第5下后，一下 3.5s（减报数 n.6） 窗 zh 2.78s/en 2.57s｜zh pass；en pass

### h-side-lying-quad-stretch
来源：qua；已发布语音：无；计时 30 s

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
name｜zh：无已发布语音；en：无已发布语音｜侧卧拉带大腿前侧拉伸（2.18 s）｜Side-Lying Quad Stretch with Strap（1.86 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜zh：文本变（原「左侧卧，带子套在右脚，右手引着脚跟靠近臀部。」）、无已发布语音；en：文本变（原「Lie on your left side and guide your right heel inward with the strap.」）、无已发布语音｜带子套住上面那只脚，把脚跟往屁股拉（3.13 s）｜Loop the strap on your top foot and draw the heel toward your butt（3.16 s）｜开场（无固定时间窗）｜zh pass；en pass
g.set.1｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜上面的膝盖朝前，和下面的膝盖对齐（3.16 s）｜Top knee forward, lined up with the bottom knee（2.25 s）｜@4s→13s 窗 zh 8.70s/en 8.70s｜zh pass；en pass
g.set.2｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜腰别往前顶，大腿前面有拉感就够（2.97 s）｜Lower back stays quiet, a pull in the thigh is enough（2.90 s）｜@13s→21s 窗 zh 7.70s/en 7.70s｜zh pass；en pass
g.set.3｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜身子侧着别往后翻（1.88 s）｜Stay on your side, no rolling back（2.11 s）｜@21s→27s 窗 zh 5.70s/en 5.70s｜zh pass；en pass

### h-single-leg-balance-hold
来源：qua；已发布语音：无；计时 20 s（原 10 s）

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
name｜zh：无已发布语音；en：无已发布语音｜徒手单脚静站（1.35 s）｜Single-Leg Balance Hold（1.39 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜zh：文本变（原「重心移到右脚，站稳再抬左脚。」）、无已发布语音；en：文本变（原「Shift onto your right foot before lifting your left foot.」）、无已发布语音｜重心先移到站的那只脚，再把另一只脚抬起（3.51 s）｜Shift onto your standing foot first, then lift the other（3.00 s）｜开场（无固定时间窗）｜zh pass；en pass
g.set.1｜zh：文本变（原「两边髋一样高」）、无已发布语音；en：文本变（原「Keep your hips level」）、无已发布语音｜眼睛盯住前面一个点（1.62 s）｜Eyes on one spot ahead（1.28 s）｜@4s→11s 窗 zh 6.70s/en 6.70s｜zh pass；en pass
g.set.2｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜抬脚那边的胯别往下掉（1.88 s）｜Don't let the lifted hip drop（1.42 s）｜@11s→17s 窗 zh 5.70s/en 5.70s｜zh pass；en pass

### h-single-leg-pushup
来源：qua；已发布语音：无；次数 一下 7.0 s（原无 voiceGuide）

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
name｜zh：无已发布语音；en：无已发布语音｜单腿俯卧撑（1.16 s）｜Single-Leg Push-Up（1.18 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜zh：文本变（原「一脚轻轻抬起，两边髋一样高。」）、无已发布语音；en：文本变（原「Lift one foot slightly and keep the hips level.」）、无已发布语音｜一只脚抬离地面，身子像木板一样整个下去（3.74 s）｜One foot off the floor, lower your body as one plank（2.95 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜抬起的腿只离地一拳高（2.07 s）｜Lifted leg just off the floor（1.70 s）｜第1下后，一下 7.0s（减报数 n.2） 窗 zh 6.28s/en 6.21s｜zh pass；en pass
g.rem.1｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜胸口和胯一起往下走（2.04 s）｜Chest and hips move together（1.56 s）｜第3下后，一下 7.0s（减报数 n.4） 窗 zh 6.24s/en 6.14s｜zh pass；en pass

### h-single-leg-towel-slider-curl
来源：qua；已发布语音：v44/r2-v42；次数 一下 4.5 s（原 8.0 s）

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
primaryCue｜zh：文本变（原「胯抬着，一只脚跟压毛巾滑出去再拉回。」）、已发布包无此句音频；en：文本变（原「Keep your hips up while one heel slides the towel out and pulls it back.」）、已发布包无此句音频｜屁股一直抬着，脚后跟把毛巾拉回来（3.02 s）｜Hips stay up as your heel drags the towel back（2.23 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜zh：文本变（原「胯一直离地，脚跟别滑出毛巾」）、已发布包无此句音频；en：文本变（原「Hips stay off the floor, heel stays on the towel」）、已发布包无此句音频｜屁股一直抬着，别碰地（2.09 s）｜Hips stay up off the floor（1.39 s）｜第2下后，一下 4.5s（减报数 n.3） 窗 zh 3.74s/en 3.74s｜zh pass；en pass
g.rem.1｜zh：文本变（原「空着的脚悬在上面，别踩地帮忙」）、已发布包无此句音频；en：文本变（原「Keep the free foot up, don't let it help」）、已发布包无此句音频｜空着的脚别踩下来（1.51 s）｜Free foot stays in the air（1.44 s）｜第4下后，一下 4.5s（减报数 n.5） 窗 zh 3.78s/en 3.62s｜zh pass；en pass

### h-skater-bound
来源：qua；已发布语音：无；次数 一下 3.6 s（原无 voiceGuide）

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
name｜zh：无已发布语音；en：无已发布语音｜滑冰侧跳（0.97 s）｜Skater Bound（0.93 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜zh：文本变（原「右脚踩稳，膝盖微弯，左脚收在身后。」）、无已发布语音；en：文本变（原「Balance on your right foot with the knee bent and your left foot tucked behind.」）、无已发布语音｜一只脚往旁边蹬出去，用另一只脚轻轻落稳（3.55 s）｜Push off sideways from one foot and land softly on the other（3.11 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜落地的膝盖对着脚尖（1.76 s）｜Landing knee over your toes（1.56 s）｜第2下后，一下 3.6s（减报数 n.3） 窗 zh 2.84s/en 2.84s｜zh pass；en pass
g.rem.1｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜后脚收在身后别着地（1.81 s）｜Back foot stays off the floor（1.53 s）｜第4下后，一下 3.6s（减报数 n.5） 窗 zh 2.88s/en 2.72s｜zh pass；en pass

### h-spiderman-pushup
来源：qua；已发布语音：无；次数 一下 7.6 s（原无 voiceGuide）

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
name｜zh：无已发布语音；en：无已发布语音｜蜘蛛侠俯卧撑（1.32 s）｜Spiderman Push-Up（1.16 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜zh：文本变（原「弯肘时把一边膝盖带向这一边的手肘。」）、无已发布语音；en：文本变（原「Bring the knee toward the elbow on that side as you lower.」）、无已发布语音｜往下的同时，膝盖从身侧往同一边手肘靠（3.76 s）｜As you lower, bring your knee up the side toward the same elbow（3.04 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜膝盖从身体外侧往手肘走（2.44 s）｜Knee travels outside toward the elbow（1.95 s）｜第1下后，一下 7.6s（减报数 n.2） 窗 zh 6.88s/en 6.81s｜zh pass；en pass
g.rem.1｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜腰别扭，胸口照样往下（2.11 s）｜No twisting, chest still lowers（2.11 s）｜第3下后，一下 7.6s（减报数 n.4） 窗 zh 6.84s/en 6.74s｜zh pass；en pass

### h-split-stance-single-arm-band-row
来源：qua；已发布语音：v44/r2-v42；次数 一下 3.5 s（原 4.0 s）

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
primaryCue｜zh：文本变（原「右肘贴近身体向后拉，胸口保持朝前。」）、已发布包无此句音频；en：文本变（原「Pull your right elbow back close to your ribs and keep your chest facing forward.」）、已发布包无此句音频｜手肘贴着肋骨往后拉，胸口一直朝前（3.34 s）｜Row your elbow back past your ribs, chest facing forward（3.18 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜zh：文本变（原「手肘贴着身体往后拉」）、已发布包无此句音频；en：文本变（原「Elbow brushes your side as you row」）、已发布包无此句音频｜胸口一直朝前，别转身（2.25 s）｜Chest faces forward, no twisting（2.14 s）｜第2下后，一下 3.5s（减报数 n.3） 窗 zh 2.74s/en 2.74s｜zh pass；en pass
g.rem.1｜zh：文本变（原「肩膀别耸，身体别转」）、已发布包无此句音频；en：文本变（原「No shrugging, no twisting」）、已发布包无此句音频｜拉的那边肩膀别往上提（1.97 s）｜Pulling shoulder stays down（1.51 s）｜第5下后，一下 3.5s（减报数 n.6） 窗 zh 2.78s/en 2.57s｜zh pass；en pass

### h-staggered-pushup
来源：qua；已发布语音：无；次数 一下 3.5 s（原无 voiceGuide）

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
name｜zh：无已发布语音；en：无已发布语音｜前后错位俯卧撑（1.53 s）｜Staggered Push-Up（1.02 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜zh：文本变（原「双手一前一后，两边髋保持等高。」）、无已发布语音；en：文本变（原「Stagger the hands and keep both hips level.」）、无已发布语音｜两手一前一后，胸口和胯一起往下（2.93 s）｜Hands staggered, chest and hips lower together（2.42 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜胸口一直朝着地面（1.70 s）｜Chest keeps facing the floor（1.58 s）｜第2下后，一下 3.5s（减报数 n.3） 窗 zh 2.74s/en 2.74s｜zh pass；en pass
g.rem.1｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜屁股别塌，腰别往下沉（2.14 s）｜Hips up, lower back flat（1.76 s）｜第4下后，一下 3.5s（减报数 n.5） 窗 zh 2.78s/en 2.62s｜zh pass；en pass

### h-stair-single-leg-full-range-calf-raise
来源：qua；已发布语音：v44/r2-v43；次数 一下 4.0 s

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
primaryCue｜zh：文本变（原「前脚掌踩实，抬高脚跟时膝盖保持伸直」）、已发布包无此句音频；en：文本变（原「Plant the ball of your foot and keep the knee straight as the heel rises」）、已发布包无此句音频｜前脚掌踩住台阶边，腿伸直踮到最高（3.37 s）｜Ball of your foot on the step edge, leg straight, rise up high（3.41 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜zh：文本变（新增句）、已发布包无此句音频；en：文本变（新增句）、已发布包无此句音频｜腿伸直，膝盖别弯（1.79 s）｜Leg straight, knee stays straight（1.95 s）｜第2下后，一下 4.0s（减报数 n.3） 窗 zh 3.24s/en 3.24s｜zh pass；en pass
g.rem.1｜zh：文本变（新增句）、已发布包无此句音频；en：文本变（新增句）、已发布包无此句音频｜脚别往外翻，压住大脚趾（2.32 s）｜Don't roll out, press the big toe（1.95 s）｜第5下后，一下 4.0s（减报数 n.6） 窗 zh 3.28s/en 3.07s｜zh pass；en pass

### h-standard-pushup
来源：qua；已发布语音：无；次数 一下 3.2 s（原无 voiceGuide）

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
name｜zh：无已发布语音；en：无已发布语音｜标准俯卧撑（1.16 s）｜Standard Push-Up（1.04 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜zh：文本变（原「双掌约与肩同宽，胸口和髋一起升降。」）、无已发布语音；en：文本变（原「Keep your hands about shoulder-width apart. Move your chest and hips together.」）、无已发布语音｜身子像一块木板，胸口和胯一起下去（3.02 s）｜Body like a plank, chest and hips lower together（2.81 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜胸口和胯一起往下（1.70 s）｜Chest and hips together（1.35 s）｜第2下后，一下 3.2s（减报数 n.3） 窗 zh 2.44s/en 2.44s｜zh pass；en pass
g.rem.1｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜手肘往身后斜着弯（1.67 s）｜Elbows angle back（1.14 s）｜第5下后，一下 3.2s（减报数 n.6） 窗 zh 2.48s/en 2.27s｜zh pass；en pass

### h-standing-band-hip-adduction
来源：qua；已发布语音：v44/r2-v42；次数 一下 3.5 s（原 4.0 s）

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
primaryCue｜zh：文本变（原「左脚站稳，右腿从身体外侧往里带，脚尖大致朝前。」）、已发布包无此句音频；en：文本变（原「Plant your left foot. Draw your right leg in from the side, keeping your toes roughly forward.」）、已发布包无此句音频｜绑带的腿从外侧往里并，从站着那只脚前面划过（4.23 s）｜Sweep the banded leg in, crossing in front of your standing foot（3.39 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜zh：文本变（原「两边胯一样高，身体别侧倒」）、已发布包无此句音频；en：文本变（原「Hips level, don't lean to the side」）、已发布包无此句音频｜脚尖一直朝前（1.37 s）｜Toes keep pointing forward（1.49 s）｜第2下后，一下 3.5s（减报数 n.3） 窗 zh 2.74s/en 2.74s｜zh pass；en pass
g.rem.1｜zh：文本变（原「支撑脚别转，动的脚尖朝前」）、已发布包无此句音频；en：文本变（原「Planted foot still, moving toes point forward」）、已发布包无此句音频｜上身站直，别往一边歪（2.14 s）｜Upright body, no sideways tilt（2.02 s）｜第5下后，一下 3.5s（减报数 n.6） 窗 zh 2.78s/en 2.57s｜zh pass；en pass

### h-standing-single-arm-band-curl
来源：qua；已发布语音：v44/r2-v42；次数 一下 3.5 s（原 4.0 s）

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
primaryCue｜zh：文本变（原「右肘靠近身体，弯肘把拳头带向右肩。」）、已发布包无此句音频；en：文本变（原「Keep the right elbow close to your side and curl your fist toward your right shoulder.」）、已发布包无此句音频｜手肘贴着身侧不动，拳头往肩膀弯上来（3.34 s）｜Elbow pinned at your side, curl your fist up to your shoulder（3.02 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜zh：文本变（原「手肘贴住身侧，别往前跑」）、已发布包无此句音频；en：文本变（原「Elbow stays pinned to your side」）、已发布包无此句音频｜手肘贴住身侧不动（1.65 s）｜Elbow stays pinned（1.16 s）｜第2下后，一下 3.5s（减报数 n.3） 窗 zh 2.74s/en 2.74s｜zh pass；en pass
g.rem.1｜zh：文本变（原「身体别后仰，手腕别弯」）、已发布包无此句音频；en：文本变（原「No leaning, wrist stays straight」）、已发布包无此句音频｜腰别帮忙甩带子（1.49 s）｜Don't swing with your back（1.23 s）｜第5下后，一下 3.5s（减报数 n.6） 窗 zh 2.78s/en 2.57s｜zh pass；en pass

### h-step-back-squat-thrust
来源：qua；已发布语音：无；次数 一下 6.0 s（原 8 s）

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
name｜zh：无已发布语音；en：无已发布语音｜逐脚后撤立卧撑（1.49 s）｜Step-Back Squat Thrust（1.46 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜zh：文本变（原「双掌撑稳，右脚先退、左脚跟上。」）、无已发布语音；en：文本变（原「Plant both palms, step the right foot back, then the left.」）、无已发布语音｜两手撑稳，两只脚一只一只往后退成平板（3.67 s）｜Hands planted, step your feet back one at a time into a plank（3.25 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜zh：文本变（原「手指和掌跟都贴地」）、无已发布语音；en：文本变（原「Keep fingers and palms grounded」）、无已发布语音｜两只脚一只一只退，不用跳（2.28 s）｜Step back one foot at a time, no jumping（2.42 s）｜第2下后，一下 6.0s（减报数 n.3） 窗 zh 5.24s/en 5.24s｜zh pass；en pass
g.rem.1｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜平板时屁股别塌，肩膀在手腕上方（3.02 s）｜In the plank, hips up, shoulders over wrists（2.72 s）｜第4下后，一下 6.0s（减报数 n.5） 窗 zh 5.28s/en 5.12s｜zh pass；en pass

### h-step-down-heel-tap
来源：qua；已发布语音：无；次数 一下 3.5 s（原无 voiceGuide）

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
name｜zh：无已发布语音；en：无已发布语音｜低台阶单腿下蹲点跟（1.88 s）｜Lateral Step-Down with Heel Tap（1.70 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜zh：文本变（原「左脚整只踩在低台阶边缘，右脚悬在旁边。」）、无已发布语音；en：文本变（原「Plant your whole left foot on the step and let the right foot hang beside it.」）、无已发布语音｜台阶上的腿慢慢弯，另一只脚跟轻轻点地（3.37 s）｜Bend the leg on the step and lightly tap the other heel down（2.90 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜台阶上的膝盖对着脚尖（1.93 s）｜Step knee tracks your toes（1.58 s）｜第2下后，一下 3.5s（减报数 n.3） 窗 zh 2.74s/en 2.74s｜zh pass；en pass
g.rem.1｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜点地的脚别踩实（1.51 s）｜Just tap, don't push off（1.67 s）｜第5下后，一下 3.5s（减报数 n.6） 窗 zh 2.78s/en 2.57s｜zh pass；en pass

### h-straight-leg-table-inverted-row
来源：qua；已发布语音：v44/r2-v42；次数 一下 4.0 s（原 4.5 s）

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
primaryCue｜zh：文本变（原「脚跟踩地，肩到脚跟成一直线。」）、已发布包无此句音频；en：文本变（原「Plant both heels and keep one line from shoulders to heels.」）、已发布包无此句音频｜身子像块木板，胸口往桌沿拉（2.65 s）｜Body stiff as a board, pull your chest to the table edge（3.04 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜zh：文本变（原「肩到脚跟一条直线」）、已发布包无此句音频；en：文本变（原「One line from shoulders to heels」）、已发布包无此句音频｜肩到脚跟一条线，屁股别掉（2.32 s）｜Shoulders to heels in one line（1.67 s）｜第2下后，一下 4.0s（减报数 n.3） 窗 zh 3.24s/en 3.24s｜zh pass；en pass
g.rem.1｜zh：文本变（原「膝盖别弯，胯别往下掉」）、已发布包无此句音频；en：文本变（原「Knees straight, hips don't sag」）、已发布包无此句音频｜肩胛骨往中间夹（1.67 s）｜Squeeze your shoulder blades together（1.74 s）｜第4下后，一下 4.0s（减报数 n.5） 窗 zh 3.28s/en 3.12s｜zh pass；en pass

### h-suitcase-hold
来源：qua；已发布语音：v44/r2-v14；计时 30 s

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
g.set.2｜zh：文本变（原「两边肩膀一样高，别往哑铃那边沉」）、已发布包无此句音频；en：文本变（原「Shoulders level, no dipping toward the weight」）、已发布包无此句音频｜两边肩膀一样高，头顶往上长（2.58 s）｜Shoulders level, grow tall through your head（2.21 s）｜@12s→20s 窗 zh 7.70s/en 7.70s｜zh pass；en pass

### h-suitcase-march
来源：qua-r2；已发布语音：v44/r2-v14；计时 30 s（原无计时）

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
g.set.1｜zh：时间点变（原 {'afterRep': 2, 'repSeconds': 5.0}）；en：时间点变（原 {'afterRep': 2, 'repSeconds': 5.0}）｜两边胯一样高，抬腿时不往下掉（2.76 s）｜Hips level, no dropping on the lift（2.11 s）｜@4s→12s 窗 zh 7.70s/en 7.70s｜zh pass；en pass
g.set.2｜zh：时间点变（原 {'afterRep': 5, 'repSeconds': 5.0}）；en：时间点变（原 {'afterRep': 5, 'repSeconds': 5.0}）｜身子别往哑铃那边歪（1.76 s）｜Don't lean toward the weight（1.30 s）｜@12s→20s 窗 zh 7.70s/en 7.70s｜zh pass；en pass
g.set.3｜zh：文本变（新增句）、已发布包无此句音频；en：文本变（新增句）、已发布包无此句音频｜膝盖抬到半高就够，上身别晃（2.72 s）｜Knee only halfway up, upper body still（2.21 s）｜@20s→27s 窗 zh 6.70s/en 6.70s｜zh pass；en pass

### h-sumo-pry
来源：qua；已发布语音：v44/r2-v14；次数 一下 5.5 s

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
primaryCue｜zh：已发布包无此句音频；en：已发布包无此句音频｜两手合十，用手肘把膝盖往外推（3.00 s）｜Palms together, use your elbows to push your knees out（2.79 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜zh：文本变（原「脚跟压地，胸口挺起」）、已发布包无此句音频；en：文本变（原「Heels down, chest up」）、已发布包无此句音频｜两脚站宽脚尖朝外，脚后跟踩实（3.02 s）｜Feet wide, toes out, heels planted（2.32 s）｜第2下后，一下 5.5s（减报数 n.3） 窗 zh 4.74s/en 4.74s｜zh pass；en pass
g.rem.1｜zh：文本变（原「胸口挺着，背不弓」）、已发布包无此句音频；en：文本变（原「Chest up, back not rounding」）、已发布包无此句音频｜胸口挺起来，背别弓（1.88 s）｜Chest up, don't round your back（1.81 s）｜第5下后，一下 5.5s（减报数 n.6） 窗 zh 4.78s/en 4.57s｜zh pass；en pass

### h-supine-active-hamstring-stretch
来源：qua；已发布语音：无；计时 30 s

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
name｜zh：无已发布语音；en：无已发布语音｜仰卧抱腿伸膝拉伸（1.83 s）｜Supine Active Hamstring Stretch（1.86 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜zh：文本变（原「抱住右大腿后面，大腿停在原处，慢慢伸直小腿。」）、无已发布语音；en：文本变（原「Cradle the back of your right thigh and keep it still as you straighten the knee.」）、无已发布语音｜抱住大腿别动，把小腿慢慢伸直（2.90 s）｜Hold your thigh still and straighten your lower leg（2.28 s）｜开场（无固定时间窗）｜zh pass；en pass
g.set.1｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜大腿竖着别动，只伸小腿（2.39 s）｜Thigh stays up; only the shin moves（2.04 s）｜@4s→13s 窗 zh 8.70s/en 8.70s｜zh pass；en pass
g.set.2｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜头和肩膀放在垫子上，别去够腿（2.69 s）｜Head and shoulders stay on the mat（1.65 s）｜@13s→21s 窗 zh 7.70s/en 7.70s｜zh pass；en pass
g.set.3｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜手托大腿，别扣膝盖后面的窝（2.53 s）｜Grip the thigh, not behind the knee（1.88 s）｜@21s→27s 窗 zh 5.70s/en 5.70s｜zh pass；en pass

### h-supine-active-straight-leg-raise
来源：qua；已发布语音：v44/r2-v42；次数 一下 4.0 s（原 8.0 s）

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
primaryCue｜zh：文本变（原「一边脚跟贴地，另一条腿伸直慢慢抬高。」）、已发布包无此句音频；en：文本变（原「Keep one heel down and slowly lift the other leg straight up.」）、已发布包无此句音频｜一条腿伸直往上抬，另一只脚跟贴地（3.06 s）｜Lift one straight leg up, other heel stays down（2.72 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜zh：文本变（原「另一侧脚跟贴着地，头颈放松」）、已发布包无此句音频；en：文本变（原「Other heel stays down, head and neck relaxed」）、已发布包无此句音频｜另一只脚跟一直贴着地（1.95 s）｜Keep the other heel on the floor（1.60 s）｜第2下后，一下 4.0s（减报数 n.3） 窗 zh 3.24s/en 3.24s｜zh pass；en pass
g.rem.1｜zh：文本变（原「抬起的膝盖别弯，别靠甩腿」）、已发布包无此句音频；en：文本变（原「Keep the lifted knee straight, no kicking」）、已发布包无此句音频｜抬起的那条腿膝盖伸直，别甩（2.86 s）｜Lifted knee stays straight, no kicking（2.16 s）｜第5下后，一下 4.0s（减报数 n.6） 窗 zh 3.28s/en 3.07s｜zh pass；en pass

### h-supine-cross-knee-press
来源：qua；已发布语音：无；计时 10 s

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
name｜zh：无已发布语音；en：无已发布语音｜仰卧交叉手膝对推（1.67 s）｜Supine Cross-Knee Press（1.49 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜zh：文本变（原「左掌抵右膝，手和膝互相顶住。」）、无已发布语音；en：文本变（原「Press your left palm and right knee into each other.」）、无已发布语音｜一只手顶住另一侧膝盖，膝盖往回顶手（3.27 s）｜One hand presses the opposite knee, the knee presses back（3.06 s）｜开场（无固定时间窗）｜zh pass；en pass
g.set.1｜zh：文本变（原「两边肩膀贴垫」）、无已发布语音；en：文本变（原「Rest both shoulders on the mat」）、无已发布语音｜手膝对着使劲，都别动（2.04 s）｜Push hard, but nothing moves（1.81 s）｜@3s→7s 窗 zh 3.70s/en 3.70s｜zh pass；en pass

### h-supine-knee-to-opposite-shoulder
来源：qua；已发布语音：无；计时 30 s

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
name｜zh：无已发布语音；en：无已发布语音｜仰卧屈膝斜抱臀部拉伸（2.09 s）｜Supine Knee-to-Opposite-Shoulder Glute Stretch（2.25 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜zh：文本变（原「双手扶住右膝下方，把右膝轻轻带向左肩。」）、无已发布语音；en：文本变（原「Hold below your right knee and gently guide it toward your left shoulder.」）、无已发布语音｜两手抱住膝盖下面，往另一边肩膀带（3.04 s）｜Hold below your knee and draw it toward the opposite shoulder（2.65 s）｜开场（无固定时间窗）｜zh pass；en pass
g.set.1｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜两边肩膀和腰贴着垫子，别翻身（2.97 s）｜Shoulders and back stay on the mat（1.74 s）｜@4s→13s 窗 zh 8.70s/en 8.70s｜zh pass；en pass
g.set.2｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜膝盖往另一边肩膀带，不是往胸口（2.83 s）｜Knee toward the opposite shoulder, not your chest（2.53 s）｜@13s→21s 窗 zh 7.70s/en 7.70s｜zh pass；en pass
g.set.3｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜手托小腿上端，别压膝盖骨（2.58 s）｜Hands on your shin, not the kneecap（1.93 s）｜@21s→27s 窗 zh 5.70s/en 5.70s｜zh pass；en pass

### h-supine-straddle-upper-back-shift
来源：qua+qua-r2；已发布语音：v44/r2-v42；次数 一下 10.0 s

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
name｜zh：文本变（原「仰卧分腿上背慢移重」）、已发布包无此句音频｜仰卧分腿上背左右挪（2.00 s）｜—（未变）｜开场（无固定时间窗）｜zh pass
primaryCue｜zh：文本变（原「大幅分腿伸直，只在上背两侧移，头颈离地。」）、已发布包无此句音频；en：文本变（原「Keep straight legs wide. Shift across the backs of your shoulders with your head and neck clear.」）、已发布包无此句音频｜两腿分开伸直举着，只用上背左右挪（3.25 s）｜Legs wide and straight in the air, shift side to side on your upper back（3.69 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜zh：文本变（原「腿一直分开伸直，头和脖子离地」）、已发布包无此句音频｜腿一直分开伸直，头和脖子不压地（2.83 s）｜—（未变）｜第1下后，一下 10.0s（减报数 n.2） 窗 zh 9.28s｜zh pass

### h-supported-dumbbell-wrist-ulnar-deviation
来源：qua；已发布语音：v44/r2-v44；次数 一下 3.0 s

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
g.rem.0｜zh：文本变（新增句）、已发布包无此句音频；en：文本变（新增句）、已发布包无此句音频｜前臂别跟着翻（1.28 s）｜Keep your forearm still（1.23 s）｜第3下后，一下 3.0s（减报数 n.4） 窗 zh 2.24s/en 2.14s｜zh pass；en pass

### h-tempo-pushup
来源：qua；已发布语音：无；次数 一下 6.0 s（原无 voiceGuide）

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
name｜zh：无已发布语音；en：无已发布语音｜慢速俯卧撑（1.14 s）｜Slow Tempo Push-Up（1.30 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜zh：文本变（原「胸口匀速下降，接近垫面也别突然加速。」）、无已发布语音；en：文本变（原「Lower at an even pace all the way toward the mat.」）、无已发布语音｜身体一条直线，胸口慢慢往地上放（3.11 s）｜Body in one line, lower your chest slowly（2.48 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜身体一条直线，屁股别塌（2.30 s）｜Body in one line, hips don't sag（2.16 s）｜第2下后，一下 6.0s（减报数 n.3） 窗 zh 5.24s/en 5.24s｜zh pass；en pass
g.rem.1｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜快到地的那段也别一下掉（2.09 s）｜No dropping near the floor（1.39 s）｜第4下后，一下 6.0s（减报数 n.5） 窗 zh 5.28s/en 5.12s｜zh pass；en pass

### h-towel-pulldown
来源：qua；已发布语音：v44/r2-v14；次数 一下 3.5 s

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
g.rem.1｜zh：文本变（原「毛巾全程拉紧，肋骨收着」）、已发布包无此句音频；en：文本变（原「Towel taut, ribs down」）、已发布包无此句音频｜往下拉时肚子别挺（1.86 s）｜Belly in as you pull（1.16 s）｜第5下后，一下 3.5s（减报数 n.6） 窗 zh 2.78s/en 2.57s｜zh pass；en pass

### h-wall-calf-bent-knee
来源：qua；已发布语音：v44/r2-v14；计时 30 s

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
g.set.3｜zh：文本变（原「脚跟贴着地别抬」）、已发布包无此句音频；en：文本变（原「Keep those heels down」）、已发布包无此句音频｜拉的地方在脚跟上面，酸胀就对了（2.90 s）｜You should feel it just above the heel（1.76 s）｜@20s→27s 窗 zh 6.70s/en 6.70s｜zh pass；en pass

### h-wall-forearm-slide-lift-off
来源：qua；已发布语音：v44/r2-v43；次数 一下 5 s

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
g.rem.0｜zh：文本变（新增句）、已发布包无此句音频；en：文本变（新增句）、已发布包无此句音频｜举到肋骨还平的地方就够（1.97 s）｜Only as high as your ribs stay down（1.88 s）｜第2下后，一下 5s（减报数 n.3） 窗 zh 4.24s/en 4.24s｜zh pass；en pass

### h-wall-half-kneeling-thoracic-sweep
来源：qua；已发布语音：v44/r2-v43；次数 一下 5.6 s

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
primaryCue｜zh：文本变（原「靠墙腿前踩贴稳，外侧手臂贴墙画大弧往后打开。」）、已发布包无此句音频；en：文本变（原「Plant your wall-side foot, then sweep that arm up and back along the wall.」）、已发布包无此句音频｜靠墙腿前踩贴稳，外侧手臂贴墙画大弧往后打开（4.67 s）｜Plant your wall-side foot, then sweep that arm up and back along the wall（3.62 s）｜开场（无固定时间窗）｜zh pass；en pass

### h-wall-pushup
来源：qua；已发布语音：无；次数 一下 4.0 s（原无 voiceGuide）

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
name｜zh：无已发布语音；en：无已发布语音｜靠墙俯卧撑（1.16 s）｜Wall Push-Up（0.86 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜zh：文本变（原「双掌贴墙，身体从脚到肩一起前倾。」）、无已发布语音；en：文本变（原「Lean toward the wall in one line from heels to shoulders.」）、无已发布语音｜身体一条直线往墙上倒，胸口贴近墙再推开（3.90 s）｜Lean in as one straight line, chest near the wall, then push away（3.55 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜脚后跟到头一条直线（1.93 s）｜Heels to head in one line（1.44 s）｜第2下后，一下 4.0s（减报数 n.3） 窗 zh 3.24s/en 3.24s｜zh pass；en pass
g.rem.1｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜胸口贴墙，不是脑袋凑（2.04 s）｜Chest to the wall, not your head（1.81 s）｜第5下后，一下 4.0s（减报数 n.6） 窗 zh 3.28s/en 3.07s｜zh pass；en pass

### h-wall-single-leg-tibialis-long-hold
来源：qua+qua-r2；已发布语音：v44/r2-v42；次数 一下 5.0 s（原 7.5 s）

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
name｜zh：文本变（原「靠墙单腿抬脚尖长停」）、已发布包无此句音频｜靠墙单腿勾脚尖停留（1.97 s）｜—（未变）｜开场（无固定时间窗）｜zh pass
primaryCue｜zh：文本变（原「背靠墙，抬脚尖时脚跟留在地上。」）、已发布包无此句音频；en：文本变（原「Keep your back against the wall and your working heel down.」）、已发布包无此句音频｜背靠墙，一只脚勾起脚尖停住，脚后跟不离地（3.92 s）｜Back on the wall, lift one foot's toes and hold, heel stays down（3.81 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜zh：文本变（原「脚跟贴着地，背一直靠墙」）、已发布包无此句音频；en：文本变（原「Heel on the floor, back against the wall」）、已发布包无此句音频｜脚后跟压在地上，背贴着墙（2.48 s）｜Heel down, back against the wall（1.93 s）｜第2下后，一下 5.0s（减报数 n.3） 窗 zh 4.24s/en 4.24s｜zh pass；en pass
g.rem.1｜zh：文本变（原「脚踝不舒服就少抬一点脚尖」）、已发布包无此句音频；en：文本变（原「If your ankle hurts, lift the toes less」）、已发布包无此句音频｜脚踝前面刺疼就勾低一点（2.32 s）｜Sharp ankle pain? Lift the toes less（3.02 s）｜第5下后，一下 5.0s（减报数 n.6） 窗 zh 4.28s/en 4.07s｜zh pass；en pass

### h-wall-straddle
来源：qua；已发布语音：v44/r2-v14；计时 30 s

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
g.set.3｜zh：文本变（原「腿让它自己往下落」）、已发布包无此句音频；en：文本变（原「Let your legs drop」）、已发布包无此句音频｜大腿内侧发抖了，就把腿收拢一点（2.88 s）｜If your inner thighs shake, bring your legs in a bit（2.62 s）｜@20s→27s 窗 zh 6.70s/en 6.70s｜zh pass；en pass

### h-wall-supported-bent-knee-single-leg-calf-raise
来源：qua；已发布语音：v44/r2-v42；次数 一下 4.0 s

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
primaryCue｜zh：文本变（原「单脚踩住，膝盖一直微弯，抬起脚跟。」）、已发布包无此句音频；en：文本变（原「Stand on one foot. Keep the knee bent as you lift your heel.」）、已发布包无此句音频｜膝盖一直弯着，单脚把脚后跟抬起来（3.09 s）｜Knee stays bent, rise onto the ball of one foot（2.67 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜zh：文本变（原「膝盖一直微弯，对着脚尖」）、已发布包无此句音频｜膝盖弯着不伸直，对着脚尖（2.42 s）｜—（未变）｜第2下后，一下 4.0s（减报数 n.3） 窗 zh 3.24s｜zh pass
g.rem.1｜zh：文本变（原「别歪到小脚趾，另一只脚别蹬」）、已发布包无此句音频；en：文本变（原「Don't roll onto the little toe」）、已发布包无此句音频｜重心在大脚趾那边（1.67 s）｜Weight on the big-toe side（1.32 s）｜第5下后，一下 4.0s（减报数 n.6） 窗 zh 3.28s/en 3.07s｜zh pass；en pass

### h-wall-triceps-extension
来源：qua；已发布语音：无；次数 一下 3.5 s（原无 voiceGuide）

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
name｜zh：无已发布语音；en：无已发布语音｜扶墙徒手臂屈伸（1.62 s）｜Wall Triceps Extension（1.46 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜zh：文本变（原「双掌撑墙，手指朝上，弯肘让前臂靠近墙面。」）、无已发布语音；en：文本变（原「Plant your palms on the wall, fingers up, and bend your elbows toward it.」）、无已发布语音｜手掌贴墙，弯手肘让小臂贴近墙（3.18 s）｜Palms on the wall, bend your elbows toward it（2.37 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜手肘朝下，别往外张（1.97 s）｜Elbows down, not flared（1.67 s）｜第2下后，一下 3.5s（减报数 n.3） 窗 zh 2.74s/en 2.74s｜zh pass；en pass
g.rem.1｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜身子一条线，腰别塌（1.93 s）｜Body in one line, hips up（1.74 s）｜第5下后，一下 3.5s（减报数 n.6） 窗 zh 2.78s/en 2.57s｜zh pass；en pass

### h-wide-pushup
来源：qua；已发布语音：无；次数 一下 3.5 s（原无 voiceGuide）

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
name｜zh：无已发布语音；en：无已发布语音｜宽距俯卧撑（1.11 s）｜Wide Push-Up（0.88 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜zh：文本变（原「双掌比肩宽，胸口落在两手中间。」）、无已发布语音；en：文本变（原「Set the hands wider than the shoulders and lower between them.」）、无已发布语音｜两手比肩宽一掌，胸口落到两手中间（3.27 s）｜Hands a palm wider than your shoulders, chest lowers between them（3.23 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜重心放正中，别偏一只手（2.25 s）｜Weight centered, not on one hand（1.88 s）｜第2下后，一下 3.5s（减报数 n.3） 窗 zh 2.74s/en 2.74s｜zh pass；en pass
g.rem.1｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜手肘斜着弯，别张成一字（2.25 s）｜Elbows angled, not straight out（1.86 s）｜第5下后，一下 3.5s（减报数 n.6） 窗 zh 2.78s/en 2.57s｜zh pass；en pass

### hamstrings-B
来源：qua；已发布语音：v44/r2-v14；次数 一下 4.0 s

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
g.rem.1｜zh：文本变（原「脚后跟稳稳往外滑，不滑远」）、已发布包无此句音频；en：文本变（原「Heels glide out smoothly, no sliding away」）、已发布包无此句音频｜往外推要匀，别冲出去（2.04 s）｜Slide out smoothly, don't shoot out（2.02 s）｜第5下后，一下 4.0s（减报数 n.6） 窗 zh 3.28s/en 3.07s｜zh pass；en pass

### n-passive-middle-split
来源：qua；已发布语音：无；次数 一下 6.0 s（原无 voiceGuide）

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
name｜zh：无已发布语音；en：无已发布语音｜手撑被动横叉（1.42 s）｜Hand-Supported Passive Middle Split（1.81 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜zh：文本变（原「双手撑地，借身体重量让胯慢慢下沉」）、无已发布语音；en：文本变（原「Plant your palms and let your weight gently lower your hips」）、无已发布语音｜两手撑稳，脚后跟往两边滑，胯慢慢往下沉（3.99 s）｜Hands planted, slide your heels apart and let your hips sink（3.20 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜体重一半在手上，人别往下掉（2.51 s）｜Half your weight in your hands, no dropping（2.18 s）｜第1下后，一下 6.0s（减报数 n.2） 窗 zh 5.28s/en 5.21s｜zh pass；en pass

### n-seated-straddle-active-fold
来源：qua；已发布语音：v44/r2-v43；次数 一下 6 s

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
primaryCue｜zh：文本变（原「双手悬空，从胯带着胸口往前」）、已发布包无此句音频；en：文本变（原「Keep your hands in the air and reach your chest forward from your hips」）、已发布包无此句音频｜两手悬空，从胯带着胸口往前倾（2.97 s）｜Hands off the floor, tip your chest forward from your hips（3.00 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜zh：文本变（新增句）、已发布包无此句音频；en：文本变（新增句）、已发布包无此句音频｜从胯往前倾，别光低头弓背（2.46 s）｜Tip from your hips, don't just drop your head（2.23 s）｜第2下后，一下 6s（减报数 n.3） 窗 zh 5.24s/en 5.24s｜zh pass；en pass
g.rem.1｜zh：文本变（新增句）、已发布包无此句音频；en：文本变（新增句）、已发布包无此句音频｜手悬在空中，别碰地也别抓脚（2.86 s）｜Hands stay up, off the floor and feet（2.09 s）｜第4下后，一下 6s（减报数 n.5） 窗 zh 5.28s/en 5.12s｜zh pass；en pass

### n-thomas-test
来源：qua；已发布语音：v44/r2-v14；计时 30 s

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
g.set.3｜zh：文本变（原「另一条腿放松别压」）、已发布包无此句音频；en：文本变（原「Other leg loose, no forcing」）、已发布包无此句音频｜抱住的膝盖往胸口贴，肩膀放松（2.86 s）｜Draw the hugged knee to your chest, shoulders easy（2.51 s）｜@20s→27s 窗 zh 6.70s/en 6.70s｜zh pass；en pass

### o-bicycle-crunch
来源：qua；已发布语音：无；次数 一下 4.0 s

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
name｜zh：无已发布语音；en：无已发布语音｜仰卧自行车卷腹（1.53 s）｜Bicycle Crunch（1.07 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜zh：文本变（原「右肩转向左膝，右腿伸远，再换另一侧。」）、无已发布语音；en：文本变（原「Turn your right shoulder toward your left knee, reach your right leg out, then alternate.」）、无已发布语音｜肩膀卷起来，转向收回来的那个膝盖（2.83 s）｜Shoulders curled up, turn toward the knee that comes in（2.65 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜zh：文本变（原「手指轻放耳侧」）、无已发布语音；en：文本变（原「Keep fingertips light by your ears」）、无已发布语音｜手只扶着头，别拽脖子（2.14 s）｜Hands cradle your head, don't pull（1.88 s）｜第2下后，一下 4.0s（减报数 n.3） 窗 zh 3.24s/en 3.24s｜zh pass；en pass
g.rem.1｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜后腰贴着地，腿可以伸高点（2.32 s）｜Don't let your waist arch up（1.39 s）｜第5下后，一下 4.0s（减报数 n.6） 窗 zh 3.28s/en 3.07s｜zh pass；en pass

### o-floor-glute-bridge
来源：qua；已发布语音：无；次数 一下 3.5 s（原 4 s）

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
name｜zh：无已发布语音；en：无已发布语音｜双腿地面臀桥（1.46 s）｜Floor Glute Bridge（1.18 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜zh：文本变（原「双脚与髋同宽，踩稳垫子，收紧臀部抬髋。」）、无已发布语音；en：文本变（原「Plant both feet hip-width apart and squeeze your glutes to lift your hips.」）、无已发布语音｜脚后跟踩实，夹紧屁股把胯顶起来（3.18 s）｜Heels down, squeeze your butt and drive your hips up（2.60 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜zh：文本变（原「两边髋一起抬」）、无已发布语音；en：文本变（原「Lift both hips together」）、无已发布语音｜夹紧屁股往上顶，腰别拱（2.30 s）｜Squeeze your butt, don't arch（1.74 s）｜第2下后，一下 3.5s（减报数 n.3） 窗 zh 2.74s/en 2.74s｜zh pass；en pass
g.rem.1｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜两膝朝前，跟胯同宽（1.97 s）｜Knees ahead, hip-width apart（1.79 s）｜第6下后，一下 3.5s（减报数 n.7） 窗 zh 2.74s/en 2.57s｜zh pass；en pass

### o-seated-ham
来源：qua；已发布语音：v44/r2-v14；计时 30 s

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
g.set.3｜zh：文本变（原「脚尖勾起来」）、已发布包无此句音频；en：文本变（原「Flex your foot」）、已发布包无此句音频｜伸直的那条膝盖别往下压死（2.55 s）｜Don't jam the straight knee down（1.51 s）｜@20s→27s 窗 zh 6.70s/en 6.70s｜zh pass；en pass

### o-squat-jump-stick
来源：qua；已发布语音：无；次数 一下 3.5 s（原无 voiceGuide）

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
name｜zh：无已发布语音；en：无已发布语音｜深蹲跳后站稳（1.30 s）｜Squat Jump with Stick Landing（1.56 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜zh：文本变（原「双脚约与髋同宽，下蹲时把手臂摆到身后。」）、无已发布语音；en：文本变（原「Stand with feet about hip-width apart. Swing your arms back as you squat.」）、无已发布语音｜落地屈膝坐胯接住，停稳再站起来（3.00 s）｜Land soft into a squat, stick it, then stand（2.95 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜落地膝盖对着脚尖（1.65 s）｜Land with knees over toes（1.53 s）｜第2下后，一下 3.5s（减报数 n.3） 窗 zh 2.74s/en 2.74s｜zh pass；en pass

### o-stand-quad
来源：qua；已发布语音：v44/r2-v14；计时 30 s

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
g.set.2｜zh：文本变（原「两膝并拢，肚子别挺」）、已发布包无此句音频；en：文本变（原「Knees together, belly in」）、已发布包无此句音频｜肚子收着，别往前挺（1.83 s）｜Belly in, don't push it forward（1.81 s）｜@12s→20s 窗 zh 7.70s/en 7.70s｜zh pass；en pass

### o-stand-sidebend
来源：qua；已发布语音：v44/r2-v14；计时 30 s

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
g.set.3｜zh：文本变（原「胯不动，手往上拉」）、已发布包无此句音频；en：文本变（原「Hips still, reach long」）、已发布包无此句音频｜举高的手往斜上方拉远，腰侧会更开（3.44 s）｜Reach the top hand up and over to open your side more（2.51 s）｜@20s→27s 窗 zh 6.70s/en 6.70s｜zh pass；en pass

### quadriceps-C
来源：qua；已发布语音：v44/r2-v14；次数 一下 4.5 s（原 5.0 s）

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
g.rem.0｜zh：时间点变（原 {'afterRep': 2, 'repSeconds': 5.0}）；en：时间点变（原 {'afterRep': 2, 'repSeconds': 5.0}）｜腿靠大腿前面发力伸直，不甩（2.72 s）｜The thigh straightens the leg, no kicking（2.18 s）｜第2下后，一下 4.5s（减报数 n.3） 窗 zh 3.74s/en 3.74s｜zh pass；en pass
g.rem.1｜zh：时间点变（原 {'afterRep': 5, 'repSeconds': 5.0}）；en：文本变（原「Back on the pad, knee lined up with the pivot」）、已发布包无此句音频｜背靠垫子，膝盖对准转轴（2.35 s）｜Back on the pad, knees at the pivot（1.97 s）｜第5下后，一下 4.5s（减报数 n.6） 窗 zh 3.78s/en 3.57s｜zh pass；en pass

### s-9090
来源：qua；已发布语音：v44/r2-v14；计时 30 s

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
name｜zh：已发布包无此句音频；en：已发布包无此句音频｜90/90 坐姿拉胯（1.83 s）｜90/90 Hip Stretch（1.46 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜zh：已发布包无此句音频；en：已发布包无此句音频｜背挺直，上身朝前腿小腿上方慢慢前倾（3.85 s）｜Long back, slowly lean forward over your front shin（3.09 s）｜开场（无固定时间窗）｜zh pass；en pass
g.set.1｜zh：已发布包无此句音频；en：已发布包无此句音频｜胸口对着前小腿（1.58 s）｜Chest over front shin（1.35 s）｜@4s→12s 窗 zh 7.70s/en 7.70s｜zh pass；en pass
g.set.2｜zh：已发布包无此句音频；en：已发布包无此句音频｜背挺直往前倾，不弓背压（2.25 s）｜Long back as you lean, no rounding（2.04 s）｜@12s→20s 窗 zh 7.70s/en 7.70s｜zh pass；en pass
g.set.3｜zh：已发布包无此句音频；en：已发布包无此句音频｜两边屁股坐稳（1.25 s）｜Both sit bones down（1.25 s）｜@20s→27s 窗 zh 6.70s/en 6.70s｜zh pass；en pass

### s-butterfly
来源：qua；已发布语音：v44/r2-v14；计时 30 s

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
g.set.3｜zh：文本变（原「想更深，肚子往脚那边送，手肘不压膝盖」）、已发布包无此句音频；en：文本变（原「To go deeper, lead with your belly, elbows off your knees」）、已发布包无此句音频｜想更深，肚子往脚那边送（2.28 s）｜To go deeper, lead with your belly（1.93 s）｜@20s→27s 窗 zh 6.70s/en 6.70s｜zh pass；en pass

### s-pigeon
来源：qua；已发布语音：v44/r2-v14；计时 30 s

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
g.set.1｜en：文本变（原「Keep both hips level」）、已发布包无此句音频｜—（未变）｜Both hip bones at the same height（1.74 s）｜@4s→12s 窗 en 7.70s｜en pass

### scapular-A
来源：qua；已发布语音：v44/r2-v14；次数 一下 3.0 s（原 2.5 s）

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
g.rem.0｜zh：时间点变（原 {'afterRep': 2, 'repSeconds': 2.5}）；en：时间点变（原 {'afterRep': 2, 'repSeconds': 2.5}）｜肩膀不往上耸（1.23 s）｜No shrugging shoulders（1.32 s）｜第2下后，一下 3.0s（减报数 n.3） 窗 zh 2.24s/en 2.24s｜zh pass；en pass
g.rem.1｜zh：时间点变（原 {'afterRep': 5, 'repSeconds': 2.5}）；en：时间点变（原 {'afterRep': 5, 'repSeconds': 2.5}）｜腰不拱起来（0.95 s）｜Low back quiet（1.04 s）｜第5下后，一下 3.0s（减报数 n.6） 窗 zh 2.28s/en 2.07s｜zh pass；en pass

### serratus-A
来源：qua；已发布语音：v44/r2-v14；次数 一下 3.0 s（原 2.5 s）

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
g.rem.0｜zh：时间点变（原 {'afterRep': 2, 'repSeconds': 2.5}）；en：时间点变（原 {'afterRep': 2, 'repSeconds': 2.5}）｜手臂锁直不弯（1.28 s）｜Arms locked straight（1.16 s）｜第2下后，一下 3.0s（减报数 n.3） 窗 zh 2.24s/en 2.24s｜zh pass；en pass
g.rem.1｜zh：时间点变（原 {'afterRep': 5, 'repSeconds': 2.5}）；en：时间点变（原 {'afterRep': 5, 'repSeconds': 2.5}）｜腰平着不塌（1.09 s）｜Hips don't sag（1.02 s）｜第5下后，一下 3.0s（减报数 n.6） 窗 zh 2.28s/en 2.07s｜zh pass；en pass

### t-crab-reach
来源：qua；已发布语音：无；次数 一下 7.0 s（原无 voiceGuide）

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
name｜zh：无已发布语音；en：无已发布语音｜蟹式单手过头伸展（1.67 s）｜Crab Reach（0.81 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜zh：文本变（原「推髋，一只手经头上方伸展」）、无已发布语音；en：文本变（原「Push the hips up, reach one arm over the head」）、无已发布语音｜屁股顶高，一只手从身边划过头顶（3.06 s）｜Hips high, sweep one arm up and over your head（2.53 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜屁股一直顶在桌面高（1.76 s）｜Hips stay table-high the whole time（1.79 s）｜第1下后，一下 7.0s（减报数 n.2） 窗 zh 6.28s/en 6.21s｜zh pass；en pass
g.rem.1｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜撑地的胳膊伸直，人别往下塌（2.58 s）｜Support arm straight, don't sink（1.90 s）｜第3下后，一下 7.0s（减报数 n.4） 窗 zh 6.24s/en 6.14s｜zh pass；en pass

### t-hollow-flutter-kick
来源：qua；已发布语音：v44/r2-v42；次数 一下 3.0 s（原 2 s）

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
primaryCue｜zh：文本变（原「下背贴垫，两条腿轮流上下摆。」）、已发布包无此句音频；en：文本变（原「Keep the lower back down and alternate legs.」）、已发布包无此句音频｜腰贴住地，伸直的两腿轮流上下打（3.20 s）｜Lower back down, kick your straight legs up and down in turn（3.13 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜zh：文本变（新增句）、已发布包无此句音频；en：文本变（新增句）、已发布包无此句音频｜腰一直压着地面（1.39 s）｜Lower back stays pressed down（1.67 s）｜第2下后，一下 3.0s（减报数 n.3） 窗 zh 2.24s/en 2.24s｜zh pass；en pass
g.rem.1｜zh：文本变（新增句）、已发布包无此句音频；en：文本变（新增句）、已发布包无此句音频｜膝盖伸直，不甩腿（1.83 s）｜Knees straight, no flicking（1.70 s）｜第5下后，一下 3.0s（减报数 n.6） 窗 zh 2.28s/en 2.07s｜zh pass；en pass

### t-hollow-rock
来源：qua；已发布语音：v44/r2-v42；次数 一下 3.0 s（原 2 s）

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
primaryCue｜zh：文本变（原「保持身体弯成一条弧线，轻轻前后摇。」）、已发布包无此句音频；en：文本变（原「Hold the same curved shape as you gently rock.」）、已发布包无此句音频｜身子绷成香蕉形，整块前后摇（2.79 s）｜Hold a banana shape and rock it as one piece（2.42 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜zh：文本变（新增句）、已发布包无此句音频；en：文本变（新增句）、已发布包无此句音频｜头手腿绷着不松（1.51 s）｜Head, arms, legs stay tight（2.16 s）｜第2下后，一下 3.0s（减报数 n.3） 窗 zh 2.24s/en 2.24s｜zh pass；en pass
g.rem.1｜zh：文本变（新增句）、已发布包无此句音频；en：文本变（新增句）、已发布包无此句音频｜靠后背滚，不甩腿（1.79 s）｜Roll, don't swing your legs（1.81 s）｜第5下后，一下 3.0s（减报数 n.6） 窗 zh 2.28s/en 2.07s｜zh pass；en pass

### t-lsit-open-close
来源：qua；已发布语音：v44/r2-v14；次数 一下 3.0 s（原 2.5 s）

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
g.rem.0｜zh：时间点变（原 {'afterRep': 2, 'repSeconds': 2.5}）；en：时间点变（原 {'afterRep': 2, 'repSeconds': 2.5}）｜推地，肩膀下沉（1.74 s）｜Push, shoulders down（1.42 s）｜第2下后，一下 3.0s（减报数 n.3） 窗 zh 2.24s/en 2.24s｜zh pass；en pass

### t-lsit-tuck
来源：qua；已发布语音：v44/r2-v14；次数 一下 3.0 s（原 2.5 s）

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
g.rem.0｜zh：时间点变（原 {'afterRep': 2, 'repSeconds': 2.5}）；en：时间点变（原 {'afterRep': 2, 'repSeconds': 2.5}）｜胳膊锁直，推地（1.49 s）｜Arms locked, push（1.39 s）｜第2下后，一下 3.0s（减报数 n.3） 窗 zh 2.24s/en 2.24s｜zh pass；en pass

### t-lsit-tuck-planche-switch
来源：qua；已发布语音：v44/r2-v42；次数 一下 6.0 s

念出来的句子与基线、已发布音频一致，无需生成（只核对）。

### t-plyo-pushup
来源：qua；已发布语音：无；次数 一下 3.0 s（原无 voiceGuide）

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
name｜zh：无已发布语音；en：无已发布语音｜双手离地俯卧撑（1.51 s）｜Plyometric Push-Up（1.23 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜zh：文本变（原「用力推地，手离地，软着陆」）、无已发布语音；en：文本变（原「Push hard, hands leave the floor, land soft」）、无已发布语音｜下到底使劲一推，两手离地，落地手肘弯着接住（4.30 s）｜Push hard from the bottom so your hands leave the floor, land on soft elbows（3.99 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜落地手肘弯着接住（1.67 s）｜Land with soft elbows（1.37 s）｜第1下后，一下 3.0s（减报数 n.2） 窗 zh 2.28s/en 2.21s｜zh pass；en pass
g.rem.1｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜屁股不撅腰不塌（1.28 s）｜No piking, no sagging（1.67 s）｜第3下后，一下 3.0s（减报数 n.4） 窗 zh 2.24s/en 2.14s｜zh pass；en pass

### t-prone-y-raise
来源：qua；已发布语音：无；次数 一下 4.0 s（原无 voiceGuide）

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
name｜zh：无已发布语音；en：无已发布语音｜俯卧 Y 字抬臂（1.32 s）｜Prone Y Raise（1.04 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜zh：文本变（原「双臂成 Y，肩胛往下收，手臂抬起」）、无已发布语音；en：文本变（原「Arms in a Y, shoulder blades down, lift」）、无已发布语音｜手臂摆成 Y 字，肩胛骨往下收再抬手（3.55 s）｜Arms in a Y, draw your shoulder blades down, then lift（3.32 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜抬手靠肩胛骨，不靠耸肩（2.39 s）｜Shoulder blades lift, not a shrug（2.04 s）｜第2下后，一下 4.0s（减报数 n.3） 窗 zh 3.24s/en 3.24s｜zh pass；en pass
g.rem.1｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜额头朝下，头不往上抬（2.09 s）｜Face down, head stays in line（1.93 s）｜第6下后，一下 4.0s（减报数 n.7） 窗 zh 3.24s/en 3.07s｜zh pass；en pass

### t-quadruped-neck-control
来源：qua；已发布语音：无；次数 一下 4.0 s（原无 voiceGuide）

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
name｜zh：无已发布语音；en：无已发布语音｜四点支撑颈部控制（1.72 s）｜Quadruped Neck Control（1.35 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜zh：文本变（原「头和背一条线，慢慢低头再回来」）、无已发布语音；en：文本变（原「Head in line with the back, nod down slowly and return」）、无已发布语音｜低头看膝盖，抬回跟背一条线就停（3.02 s）｜Nod toward your knees, come up just to line up with your back（3.02 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜眼睛看垫子，脸不往前仰（2.23 s）｜Eyes on the mat, face not lifting（2.02 s）｜第2下后，一下 4.0s（减报数 n.3） 窗 zh 3.24s/en 3.24s｜zh pass；en pass
g.rem.1｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜背平着，低头时不拱（1.93 s）｜Back stays flat as you nod（1.53 s）｜第5下后，一下 4.0s（减报数 n.6） 窗 zh 3.28s/en 3.07s｜zh pass；en pass

### t-roll-chest-opener
来源：qua；已发布语音：无；计时 30 s

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
name｜zh：无已发布语音；en：无已发布语音｜纵向泡沫轴开胸（1.58 s）｜Foam Roller Chest Opener（1.39 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜zh：文本变（原「纵躺在泡沫轴上，双臂从 W 慢慢滑到仙人掌位，呼吸保持」）、无已发布语音；en：文本变（原「Lie along the roller, slide the arms from a W into a goal-post shape, breathe and hold」）、无已发布语音｜顺着轴躺好，两臂摆成仙人掌往地上沉（3.74 s）｜Lie along the roller, arms in a goal-post shape sinking toward the floor（3.79 s）｜开场（无固定时间窗）｜zh pass；en pass
g.set.1｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜两臂自己往下沉，别使劲压（2.53 s）｜Let your arms sink, no forcing（1.97 s）｜@4s→12s 窗 zh 7.70s/en 7.70s｜zh pass；en pass
g.set.2｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜肋骨往下收，腰贴着轴（2.11 s）｜Ribs down, lower back on the roller（2.11 s）｜@12s→20s 窗 zh 7.70s/en 7.70s｜zh pass；en pass
g.set.3｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜手发麻就把手臂往下挪一点（2.48 s）｜Hands tingling? Slide your arms down a bit（3.23 s）｜@20s→27s 窗 zh 6.70s/en 6.70s｜zh pass；en pass

### t-roll-hamstrings
来源：qua；已发布语音：无；计时 60 s

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
name｜zh：无已发布语音；en：无已发布语音｜泡沫轴滚压大腿后侧（2.07 s）｜Foam Roller Hamstrings（1.35 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜zh：文本变（原「双手撑地抬起臀部，从坐骨下方滚到膝窝上方」）、无已发布语音；en：文本变（原「Hands behind you, hips up, roll from below the sit bones to above the back of the knee」）、无已发布语音｜手撑地屁股抬起，轴在大腿后面来回滚（3.53 s）｜Hands down, hips up, roll along the backs of your thighs（3.32 s）｜开场（无固定时间窗）｜zh pass；en pass
g.set.1｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜轴停在膝窝上面，不滚进去（2.32 s）｜Stop above the back of the knee（1.46 s）｜@4s→13s 窗 zh 8.70s/en 8.70s｜zh pass；en pass
g.set.2｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜肩膀往下放，胸口打开（2.14 s）｜Shoulders down, chest open（1.72 s）｜@13s→22s 窗 zh 8.70s/en 8.70s｜zh pass；en pass
g.set.3｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜手臂撑直，用手推着身子走（2.46 s）｜Arms straight, your hands move you（1.81 s）｜@22s→31s 窗 zh 8.70s/en 8.70s｜zh pass；en pass
g.set.4｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜紧的地方可以多压一会儿（1.93 s）｜Spend a little longer on tight spots（1.95 s）｜@31s→40s 窗 zh 8.70s/en 8.70s｜zh pass；en pass
g.set.5｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜压着还能正常说话就对了（1.95 s）｜You should still be able to talk（1.58 s）｜@40s→49s 窗 zh 8.70s/en 8.70s｜zh pass；en pass
g.set.6｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜刺疼或发麻就挪开那个点（2.30 s）｜Move off any spot that's sharp or tingly（2.14 s）｜@49s→57s 窗 zh 7.70s/en 7.70s｜zh pass；en pass

### t-roll-lateral-thigh
来源：qua；已发布语音：无；计时 45 s

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
name｜zh：无已发布语音；en：无已发布语音｜泡沫轴滚压大腿外侧（2.07 s）｜Foam Roller Outer Thigh（1.30 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜zh：文本变（原「左侧卧，上方脚踩地，侧腿贴轴。」）、无已发布语音；en：文本变（原「Lie on your left side with the top foot planted and the outer thigh on the roller.」）、无已发布语音｜小臂撑住，轴在下面那条腿外侧来回滚（3.44 s）｜On your forearm, roll the outside of your bottom thigh（2.72 s）｜开场（无固定时间窗）｜zh pass；en pass
g.set.1｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜上面那只脚踩实，分担体重（2.48 s）｜Top foot planted to take some weight（1.88 s）｜@4s→12s 窗 zh 7.70s/en 7.70s｜zh pass；en pass
g.set.2｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜下面的肩膀往下放，别耸（2.25 s）｜Bottom shoulder down, away from your ear（2.09 s）｜@12s→20s 窗 zh 7.70s/en 7.70s｜zh pass；en pass
g.set.3｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜胯撑住，别整个塌在轴上（2.18 s）｜Hips held up, not sagging onto the roller（2.32 s）｜@20s→28s 窗 zh 7.70s/en 7.70s｜zh pass；en pass
g.set.4｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜别滚到胯骨和膝盖上（1.88 s）｜Stay off the hip bone and knee（1.49 s）｜@28s→36s 窗 zh 7.70s/en 7.70s｜zh pass；en pass
g.set.5｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜太疼就让上面那只脚多踩点地（2.76 s）｜Too much? Lean on your top foot（2.76 s）｜@36s→42s 窗 zh 5.70s/en 5.70s｜zh pass；en pass

### t-roll-lats
来源：qua；已发布语音：无；计时 45 s

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
name｜zh：无已发布语音；en：无已发布语音｜泡沫轴滚压背阔肌（1.72 s）｜Foam Roller Lats（1.11 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜zh：文本变（原「左臂向头顶伸，在左侧背部小范围滚。」）、无已发布语音；en：文本变（原「Reach the left arm overhead and roll a short section of the left outer back.」）、无已发布语音｜下面的手臂伸过头，轴在腋下往下的侧背滚（3.76 s）｜Bottom arm overhead, roll the side of your back just below the armpit（3.51 s）｜开场（无固定时间窗）｜zh pass；en pass
g.set.1｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜下面的手臂一直伸过头（2.16 s）｜Bottom arm stays reaching overhead（1.74 s）｜@4s→12s 窗 zh 7.70s/en 7.70s｜zh pass；en pass
g.set.2｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜轴在腋下往下一点，别进腋窝（2.58 s）｜Just below the armpit, not in it（1.90 s）｜@12s→20s 窗 zh 7.70s/en 7.70s｜zh pass；en pass
g.set.3｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜两腿叠好，上面的手扶着胯（2.42 s）｜Legs stacked, top hand on your hip（1.97 s）｜@20s→28s 窗 zh 7.70s/en 7.70s｜zh pass；en pass
g.set.4｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜别滚到腰上，侧背就够（2.04 s）｜Stay off your waist, side back only（2.11 s）｜@28s→36s 窗 zh 7.70s/en 7.70s｜zh pass；en pass
g.set.5｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜手发麻就把轴往下挪一点（2.25 s）｜Hand tingling? Move the roller down a bit（2.97 s）｜@36s→42s 窗 zh 5.70s/en 5.70s｜zh pass；en pass

### t-roll-quads
来源：qua；已发布语音：无；计时 60 s

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
name｜zh：无已发布语音；en：无已发布语音｜泡沫轴滚压大腿前侧（2.11 s）｜Foam Roller Quads（1.16 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜zh：文本变（原「前臂撑住，让轴沿大腿前侧滚。」）、无已发布语音；en：文本变（原「Support yourself on your forearms and roll the fronts of the thighs.」）、无已发布语音｜小臂撑住像平板，轴在大腿前面来回滚（3.53 s）｜Forearms down like a plank, roll the fronts of your thighs（3.00 s）｜开场（无固定时间窗）｜zh pass；en pass
g.set.1｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜肚子绷住，腰别往下塌（2.02 s）｜Belly tight, lower back not sagging（2.25 s）｜@4s→13s 窗 zh 8.70s/en 8.70s｜zh pass；en pass
g.set.2｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜别滚到膝盖骨上（1.42 s）｜Stay off your kneecaps（1.25 s）｜@13s→22s 窗 zh 8.70s/en 8.70s｜zh pass；en pass
g.set.3｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜眼睛看地，脖子放松（1.88 s）｜Eyes on the floor, neck relaxed（1.95 s）｜@22s→31s 窗 zh 8.70s/en 8.70s｜zh pass；en pass
g.set.4｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜哪儿紧就在那儿多压几口气（1.95 s）｜Linger a bit on the tight spots（1.65 s）｜@31s→40s 窗 zh 8.70s/en 8.70s｜zh pass；en pass
g.set.5｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜手臂拖着身子走，腿放松（2.35 s）｜Arms pull you along, legs relaxed（2.21 s）｜@40s→49s 窗 zh 8.70s/en 8.70s｜zh pass；en pass
g.set.6｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜压得喘不上气就轻一点（2.04 s）｜If you can't breathe easy, ease off（1.97 s）｜@49s→57s 窗 zh 7.70s/en 7.70s｜zh pass；en pass

### t-roll-upper-back
来源：qua；已发布语音：无；计时 60 s

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
name｜zh：无已发布语音；en：无已发布语音｜泡沫轴滚压上背（1.46 s）｜Foam Roller Upper Back（1.30 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜zh：文本变（原「双手托头，抬起臀部，在肩胛骨范围内滚，不滚腰」）、无已发布语音；en：文本变（原「Hands behind the head, hips up, roll only over the shoulder-blade area, not the lower back」）、无已发布语音｜手托后脑，屁股抬起，只在肩胛骨那段滚（3.67 s）｜Hands behind your head, hips up, roll only across your shoulder blades（3.85 s）｜开场（无固定时间窗）｜zh pass；en pass
g.set.1｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜轴只在肩胛骨那一段走（1.86 s）｜Roller stays on the shoulder blades（1.83 s）｜@4s→13s 窗 zh 8.70s/en 8.70s｜zh pass；en pass
g.set.2｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜手托着头，不拽脖子（1.95 s）｜Hands cradle your head, no pulling（1.97 s）｜@13s→22s 窗 zh 8.70s/en 8.70s｜zh pass；en pass
g.set.3｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜两脚推地，腿带着身子走（2.28 s）｜Your feet push, your legs move you（2.04 s）｜@22s→31s 窗 zh 8.70s/en 8.70s｜zh pass；en pass
g.set.4｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜肋骨往下收，腰别拱（2.00 s）｜Ribs down, no arch in your lower back（2.35 s）｜@31s→40s 窗 zh 8.70s/en 8.70s｜zh pass；en pass
g.set.5｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜手肘往里收，夹着脑袋（2.07 s）｜Elbows in beside your head（1.44 s）｜@40s→49s 窗 zh 8.70s/en 8.70s｜zh pass；en pass
g.set.6｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜太重就让屁股贴着地滚（2.11 s）｜Too much? Keep your hips on the floor（2.83 s）｜@49s→57s 窗 zh 7.70s/en 7.70s｜zh pass；en pass

### t-seated-straddle-ext
来源：qua；已发布语音：v44/r2-v14；次数 一下 3.0 s（原 2.5 s）

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
g.rem.0｜zh：时间点变（原 {'afterRep': 2, 'repSeconds': 2.5}）；en：时间点变（原 {'afterRep': 2, 'repSeconds': 2.5}）｜胸口朝前坐着（1.35 s）｜Chest facing forward（1.28 s）｜第2下后，一下 3.0s（减报数 n.3） 窗 zh 2.24s/en 2.24s｜zh pass；en pass
g.rem.1｜zh：时间点变（原 {'afterRep': 5, 'repSeconds': 2.5}）；en：时间点变（原 {'afterRep': 5, 'repSeconds': 2.5}）｜两脚不碰地（1.11 s）｜Feet stay up（0.86 s）｜第5下后，一下 3.0s（减报数 n.6） 窗 zh 2.28s/en 2.07s｜zh pass；en pass

### t-seated-straddle-lifts
来源：qua；已发布语音：v44/r2-v14；次数 一下 3.0 s（原 2.5 s）

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
g.rem.0｜zh：时间点变（原 {'afterRep': 2, 'repSeconds': 2.5}）；en：时间点变（原 {'afterRep': 2, 'repSeconds': 2.5}）｜上身前倾着（1.21 s）｜Lean forward slightly（1.35 s）｜第2下后，一下 3.0s（减报数 n.3） 窗 zh 2.24s/en 2.24s｜zh pass；en pass
g.rem.1｜zh：时间点变（原 {'afterRep': 5, 'repSeconds': 2.5}）；en：时间点变（原 {'afterRep': 5, 'repSeconds': 2.5}）｜两条腿伸直（1.21 s）｜Both legs straight（—）｜第5下后，一下 3.0s（减报数 n.6） 窗 zh 2.28s/en 2.07s｜zh pass；en fail：ValueError: t-seated-straddle-lifts/en/g.rem.1.m4a: ['second half 10.8 dB quieter']

### t-spanish-squat
来源：qua；已发布语音：无；计时 30 s

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
name｜zh：无已发布语音；en：无已发布语音｜西班牙深蹲（1.16 s）｜Spanish Squat（1.02 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜zh：文本变（原「弹力带拉住膝后，屁股往后坐」）、无已发布语音；en：文本变（原「Band behind the knees, sit the hips back」）、无已发布语音｜弹力带拉住膝后，屁股往后坐，小腿竖直（3.69 s）｜Band behind your knees, sit back, shins upright（2.95 s）｜开场（无固定时间窗）｜zh pass；en pass
g.set.1｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜身子往后靠，把带子拉紧（2.23 s）｜Lean back into the band（1.30 s）｜@4s→12s 窗 zh 7.70s/en 7.70s｜zh pass；en pass
g.set.2｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜小腿竖直，膝盖不往前跑（2.37 s）｜Shins upright, knees not drifting forward（2.39 s）｜@12s→20s 窗 zh 7.70s/en 7.70s｜zh pass；en pass
g.set.3｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜背挺平，两手往前伸（2.00 s）｜Back flat, arms reaching forward（2.09 s）｜@20s→27s 窗 zh 6.70s/en 6.70s｜zh pass；en pass

### t-standing-chin-tuck
来源：qua；已发布语音：无；次数 一下 4.0 s（原无 voiceGuide）

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
name｜zh：无已发布语音；en：无已发布语音｜站姿收下巴（1.16 s）｜Standing Chin Tuck（1.18 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜zh：文本变（原「头平着往后收，做出双下巴」）、无已发布语音；en：文本变（原「Glide the head straight back, make a double chin」）、无已发布语音｜眼睛平视，头平着往后收出双下巴（3.32 s）｜Eyes level, slide your head straight back into a double chin（3.04 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜眼睛一直平视前方（1.62 s）｜Eyes stay level, straight ahead（1.74 s）｜第2下后，一下 4.0s（减报数 n.3） 窗 zh 3.24s/en 3.24s｜zh pass；en pass
g.rem.1｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜下巴往后平移，不往下点（2.16 s）｜Chin glides back, not down（1.81 s）｜第6下后，一下 4.0s（减报数 n.7） 窗 zh 3.24s/en 3.07s｜zh pass；en pass

### t-standing-levator-stretch
来源：qua；已发布语音：无；计时 30 s

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
name｜zh：文本变（原「站姿肩胛提肌拉伸」）、无已发布语音；en：文本变（原「Standing Levator Scapulae Stretch」）、无已发布语音｜站姿转头低头拉后颈（2.04 s）｜Standing Turn-and-Nod Neck Stretch（1.90 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜zh：文本变（原「脸朝左转，低头看左腋窝。」）、无已发布语音；en：文本变（原「Turn left and look down toward your left armpit.」）、无已发布语音｜脸转向一边，低头看那边的腋窝（2.93 s）｜Turn your face to one side and look down at that armpit（2.88 s）｜开场（无固定时间窗）｜zh pass；en pass
g.set.1｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜被拉那边的肩膀往下沉（1.95 s）｜Shoulder on the stretched side sinks（1.90 s）｜@4s→12s 窗 zh 7.70s/en 7.70s｜zh pass；en pass
g.set.2｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜手只搭着后脑，不往下拽（2.28 s）｜Hand just rests, no pulling（1.88 s）｜@12s→20s 窗 zh 7.70s/en 7.70s｜zh pass；en pass
g.set.3｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜脸转着，眼睛看腋窝（1.90 s）｜Face turned, eyes toward your armpit（2.00 s）｜@20s→27s 窗 zh 6.70s/en 6.70s｜zh pass；en pass

### t-standing-neck-extensor-stretch
来源：qua；已发布语音：无；计时 30 s

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
name｜zh：无已发布语音；en：无已发布语音｜站姿抱头低头（1.32 s）｜Standing Hands-Behind-Head Neck Stretch（2.18 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜zh：文本变（原「双手搭后脑，下巴慢慢靠胸口」）、无已发布语音；en：文本变（原「Hands on the back of the head, chin slowly to the chest」）、无已发布语音｜两手搭后脑，下巴慢慢往胸口靠（2.81 s）｜Hands on the back of your head, ease your chin toward your chest（3.18 s）｜开场（无固定时间窗）｜zh pass；en pass
g.set.1｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜手轻轻搭着，不往下按（2.09 s）｜Hands rest lightly, no pressing（1.93 s）｜@4s→12s 窗 zh 7.70s/en 7.70s｜zh pass；en pass
g.set.2｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜背挺直，只有脖子在弯（2.00 s）｜Back straight, only your neck bends（1.97 s）｜@12s→20s 窗 zh 7.70s/en 7.70s｜zh pass；en pass
g.set.3｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜后脖子发紧就够，别压到疼（2.37 s）｜A tight pull is enough, never pain（2.18 s）｜@20s→27s 窗 zh 6.70s/en 6.70s｜zh pass；en pass

### t-standing-scalene-stretch
来源：qua；已发布语音：无；计时 30 s

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
name｜zh：文本变（原「站姿斜角肌拉伸」）、无已发布语音；en：文本变（原「Standing Scalene Stretch」）、无已发布语音｜站姿歪头拉侧颈（1.58 s）｜Standing Side Neck Stretch（1.60 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜zh：文本变（原「手按锁骨下方，头往另一边倒，下巴微抬」）、无已发布语音；en：文本变（原「Hand below the collarbone, head tilts away, chin up a little」）、无已发布语音｜手按住锁骨下面，头往另一边歪，下巴微抬（3.74 s）｜Hand below your collarbone, tilt your head away, chin up a little（3.27 s）｜开场（无固定时间窗）｜zh pass；en pass
g.set.1｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜手按住锁骨下面，肩膀放低（2.53 s）｜Hand under the collarbone, shoulder low（2.11 s）｜@4s→12s 窗 zh 7.70s/en 7.70s｜zh pass；en pass
g.set.2｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜下巴只抬一点，不往后仰（2.09 s）｜Chin up a touch, no tipping back（2.00 s）｜@12s→20s 窗 zh 7.70s/en 7.70s｜zh pass；en pass
g.set.3｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜手只轻轻按着，不使劲（2.16 s）｜Light pressure from your hand（1.37 s）｜@20s→27s 窗 zh 6.70s/en 6.70s｜zh pass；en pass

### t-standing-shrug-release
来源：qua；已发布语音：无；次数 一下 4.0 s（原无 voiceGuide）

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
name｜zh：无已发布语音；en：无已发布语音｜耸肩-沉肩放松（1.58 s）｜Standing Shrug and Release（1.53 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜zh：文本变（原「吸气耸肩到顶，呼气放下再下沉」）、无已发布语音；en：文本变（原「Breathe in, shrug up; breathe out, drop and sink」）、无已发布语音｜两肩耸向耳朵，再落下来往下沉一点（3.32 s）｜Shrug toward your ears, then let your shoulders drop and sink a little（3.44 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜头别往前探，下巴收着（2.09 s）｜Head stays back, chin tucked（1.83 s）｜第2下后，一下 4.0s（减报数 n.3） 窗 zh 3.24s/en 3.24s｜zh pass；en pass
g.rem.1｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜手臂垂着，手肘不弯（2.02 s）｜Arms hang long, elbows straight（1.90 s）｜第6下后，一下 4.0s（减报数 n.7） 窗 zh 3.24s/en 3.07s｜zh pass；en pass

### t-supine-chin-tuck-head-lift
来源：qua；已发布语音：无；计时 10 s

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
name｜zh：无已发布语音；en：无已发布语音｜仰卧收下巴抬头（1.49 s）｜Supine Chin Tuck Head Lift（1.67 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜zh：无已发布语音；en：文本变（原「Tuck the chin first, then lift the head just off the mat」）、无已发布语音｜先收下巴，再把头抬离垫子一点点（2.86 s）｜Tuck your chin first, then lift your head just off the mat（3.11 s）｜开场（无固定时间窗）｜zh pass；en pass
g.set.1｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜下巴一直收着，头离垫一点（2.30 s）｜Chin tucked, head just off the mat（2.02 s）｜@3s→7s 窗 zh 3.70s/en 3.70s｜zh pass；en pass

### t-supine-head-rotation
来源：qua；已发布语音：无；次数 一下 5.0 s（原无 voiceGuide）

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
name｜zh：文本变（原「仰卧缓慢转头」）、无已发布语音；en：文本变（原「Supine Slow Head Rotation」）、无已发布语音｜仰卧左右转头（1.32 s）｜Supine Head Turns（1.25 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜zh：文本变（原「后脑贴垫，慢慢左右转头」）、无已发布语音；en：文本变（原「Head on the mat, turn slowly side to side」）、无已发布语音｜后脑贴着垫子，头往一边转再转向另一边（3.41 s）｜Head resting on the mat, turn to one side, then the other（3.18 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜后脑一直贴着垫子（1.53 s）｜Back of your head stays down（1.51 s）｜第2下后，一下 5.0s（减报数 n.3） 窗 zh 4.24s/en 4.24s｜zh pass；en pass
g.rem.1｜zh：文本变（新增句）、无已发布语音；en：文本变（新增句）、无已发布语音｜转到舒服的地方就够，不硬转（2.39 s）｜Comfortable range only, no forcing（2.14 s）｜第4下后，一下 5.0s（减报数 n.5） 窗 zh 4.28s/en 4.12s｜zh pass；en pass

### t-wall-handstand-straddle-lower
来源：qua；已发布语音：v44/r2-v42；次数 一下 5.0 s（原 6.0 s）

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
g.rem.0｜zh：时间点变（原 {'afterRep': 1, 'repSeconds': 6.0}）；en：时间点变（原 {'afterRep': 1, 'repSeconds': 6.0}）｜两腿一样快地分开，膝盖别弯（2.51 s）｜Legs open evenly, knees stay straight（2.25 s）｜第1下后，一下 5.0s（减报数 n.2） 窗 zh 4.28s/en 4.21s｜zh pass；en pass

### triceps-A
来源：qua；已发布语音：v44/r2-v14；次数 一下 4.0 s（原 4.3 s）

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
g.rem.0｜zh：时间点变（原 {'afterRep': 2, 'repSeconds': 4.3}）；en：时间点变（原 {'afterRep': 2, 'repSeconds': 4.3}）｜手肘贴着身子往后弯（1.86 s）｜Elbows hug your sides（1.39 s）｜第2下后，一下 4.0s（减报数 n.3） 窗 zh 3.24s/en 3.24s｜zh pass；en pass
g.rem.1｜zh：时间点变（原 {'afterRep': 5, 'repSeconds': 4.3}）；en：时间点变（原 {'afterRep': 5, 'repSeconds': 4.3}）｜顶端手臂完全伸直（1.74 s）｜Full lockout, elbows straight（1.83 s）｜第5下后，一下 4.0s（减报数 n.6） 窗 zh 3.28s/en 3.07s｜zh pass；en pass

### w-bird-dog
来源：qua；已发布语音：v44/r2-v14；次数 一下 4.0 s（原 4.5 s）

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
g.rem.0｜zh：时间点变（原 {'afterRep': 2, 'repSeconds': 4.5}）；en：时间点变（原 {'afterRep': 2, 'repSeconds': 4.5}）｜身子不晃，手脚往两头伸远（2.53 s）｜Body still, hand and foot reach long（2.14 s）｜第2下后，一下 4.0s（减报数 n.3） 窗 zh 3.24s/en 3.24s｜zh pass；en pass
g.rem.1｜zh：时间点变（原 {'afterRep': 5, 'repSeconds': 4.5}）；en：时间点变（原 {'afterRep': 5, 'repSeconds': 4.5}）｜腿别抬太高（1.11 s）｜Not too high（0.95 s）｜第5下后，一下 4.0s（减报数 n.6） 窗 zh 3.28s/en 3.07s｜zh pass；en pass

### w-prone-swimmer
来源：qua；已发布语音：v44/r2-v14；次数 一下 3.5 s

句｜变化｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---|---
g.rem.0｜en：文本变（原「Keep your neck long」）、已发布包无此句音频｜—（未变）｜Shoulders down, away from your ears（2.02 s）｜第2下后，一下 3.5s（减报数 n.3） 窗 en 2.74s｜en pass

## 追加：Hark 线 fitness-meta-r1 新条目 50 条（首次生成）

Hark 线 meta-r1 新增条目里本沙盒原本没有任何语音的 50 条（渲染中 43 + 已出片 7），即上一版候选 `pending-missing-voice.json` 的 398 句。文本取 `release/fitness-r1-audit` 当前 v3-text；voiceGuide 从当前文本重建（编号同出包管线）；phaseCues none / 计时条目的相位词不生成。管线、参数、审计与上面 117 条完全相同（`gen.py` 的 `run_id` → `voice_fill_r2_v42.checked_clip`，zh-CN-XiaoxiaoNeural +6%、en-US-JennyNeural +4%、-16 LUFS，一次一个经 /workspace/bin/heavy）。计划 `plan-hark50.json`，脚本 `gen_hark50.py` / `report_hark50.py`，音频与明细同目录 `<id>/<lang>/<clip>.m4a`、`<id>/result.json`。

- 条目：50；已处理 50
- 生成句子：398（zh 199 / en 199），pass 398，fail 0
- 换句末标点重试的：0 句

### 审计不过（未改文本）

无

### 逐条（Hark 线 50）

#### h-bear-foot-lift
来源：hark（fitness-meta-r1 新增）；已发布语音：无；次数 一下 6.0 s

句｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---
name｜熊式交替抬脚（1.39 s）｜Bear Hold Alternating Foot Lift（1.79 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜膝盖离地一拳，屁股不动，轮流抬起一只脚（3.65 s）｜Knees hover, hips still, lift one foot at a time（3.02 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜膝盖悬在离地一拳高，别贴着垫子歇（2.97 s）｜Knees hover a fist off the mat（1.62 s）｜第1下后，一下 6.0s（减报数 n.2） 窗 zh 5.28s/en 5.21s｜zh pass；en pass
g.rem.1｜抬脚时屁股别歪，像背上放了杯水（2.95 s）｜Hips level, like a cup of water on your back（2.48 s）｜第4下后，一下 6.0s（减报数 n.5） 窗 zh 5.28s/en 5.12s｜zh pass；en pass

#### h-bear-rock-back
来源：hark（fitness-meta-r1 新增）；已发布语音：无；次数 一下 4.0 s

句｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---
name｜熊式悬膝前后摇（1.58 s）｜Bear Hover Rock Back（1.23 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜膝盖悬空，屁股往脚后跟方向坐（2.86 s）｜Knees hover, sit your butt back toward your heels（2.55 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜膝盖高度不变，只动身子（2.23 s）｜Knee height stays the same（1.46 s）｜第2下后，一下 4.0s（减报数 n.3） 窗 zh 3.24s/en 3.24s｜zh pass；en pass
g.rem.1｜往后坐时背是平的（1.60 s）｜Back stays flat going back（1.67 s）｜第6下后，一下 4.0s（减报数 n.7） 窗 zh 3.24s/en 3.07s｜zh pass；en pass

#### h-bear-shoulder-tap
来源：hark（fitness-meta-r1 新增）；已发布语音：无；次数 一下 6.0 s

句｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---
name｜熊式支撑交替触肩（1.90 s）｜Bear Plank Shoulder Tap（1.30 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜膝盖悬空，一只手抬起去摸另一边肩膀（3.41 s）｜Knees hovering, lift one hand to tap the opposite shoulder（3.02 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜膝盖一直悬着，离地一点点（2.42 s）｜Knees hover just off the floor（1.60 s）｜第2下后，一下 6.0s（减报数 n.3） 窗 zh 5.24s/en 5.24s｜zh pass；en pass
g.rem.1｜背像桌面一样平，屁股别晃（2.44 s）｜Back flat like a table, hips still（2.11 s）｜第5下后，一下 6.0s（减报数 n.6） 窗 zh 5.28s/en 5.07s｜zh pass；en pass

#### h-bear-to-pike
来源：hark（fitness-meta-r1 新增）；已发布语音：无；次数 一下 4.0 s

句｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---
name｜熊式到折刀往返（1.53 s）｜Bear to Pike（0.88 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜手推地，屁股往天花板顶，腿伸直成倒 V（3.83 s）｜Push the floor away, hips to the ceiling, legs straight（3.13 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜胳膊伸直，头在两臂中间（2.23 s）｜Arms straight, head between them（1.76 s）｜第2下后，一下 4.0s（减报数 n.3） 窗 zh 3.24s/en 3.24s｜zh pass；en pass
g.rem.1｜膝盖轻轻落，别砸垫子（2.14 s）｜Set your knees down softly, no banging（2.18 s）｜第5下后，一下 4.0s（减报数 n.6） 窗 zh 3.28s/en 3.07s｜zh pass；en pass

#### h-bird-dog-crunch
来源：hark（fitness-meta-r1 新增）；已发布语音：无；次数 一下 3.8 s

句｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---
name｜鸟狗收膝碰肘（1.37 s）｜Bird Dog Crunch（1.09 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜伸平手和腿，再收到肚子下面肘碰膝（3.30 s）｜Reach arm and leg long, then bring elbow and knee together under you（3.65 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜腿抬到跟背一样高就够（1.81 s）｜Leg only as high as your back（1.56 s）｜第2下后，一下 3.8s（减报数 n.3） 窗 zh 3.04s/en 3.04s｜zh pass；en pass
g.rem.1｜撑地的手和膝盖不动（1.74 s）｜Support hand and knee stay planted（1.81 s）｜第5下后，一下 3.8s（减报数 n.6） 窗 zh 3.08s/en 2.87s｜zh pass；en pass

#### h-chair-seated-arm-opener
来源：hark（fitness-meta-r1 新增）；已发布语音：无；次数 一下 3.0 s

句｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---
name｜坐椅双臂开合（1.35 s）｜Seated Chair Arm Opener（1.35 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜坐直，双臂从前面往两边打开成一字（3.32 s）｜Sit tall, open straight arms from front to a T（2.81 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜肩膀离耳朵远一点（1.53 s）｜Shoulders low, neck long（1.76 s）｜第2下后，一下 3.0s（减报数 n.3） 窗 zh 2.24s/en 2.24s｜zh pass；en pass
g.rem.1｜身子别往后仰（1.28 s）｜Don't lean back（0.91 s）｜第6下后，一下 3.0s（减报数 n.7） 窗 zh 2.24s/en 2.07s｜zh pass；en pass

#### h-chair-seated-db-concentration-curl
来源：hark（fitness-meta-r1 新增）；已发布语音：无；次数 一下 3.5 s

句｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---
name｜坐椅哑铃集中弯举（1.65 s）｜Chair-Seated Dumbbell Concentration Curl（2.11 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜大臂靠住大腿内侧，只让小臂往上弯（3.39 s）｜Brace your upper arm on your inner thigh, only the forearm curls（3.34 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜大臂一直贴着大腿（1.65 s）｜Upper arm stays on your thigh（1.53 s）｜第2下后，一下 3.5s（减报数 n.3） 窗 zh 2.74s/en 2.74s｜zh pass；en pass
g.rem.1｜上身别往后仰，别甩（2.11 s）｜No rocking back, no swinging（1.83 s）｜第5下后，一下 3.5s（减报数 n.6） 窗 zh 2.78s/en 2.57s｜zh pass；en pass

#### h-chair-seated-db-lateral-raise
来源：hark（fitness-meta-r1 新增）；已发布语音：无；次数 一下 4.0 s

句｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---
name｜坐椅哑铃侧平举（1.46 s）｜Chair-Seated Dumbbell Lateral Raise（1.83 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜手肘微弯别动，两臂往两边举到肩膀高（3.67 s）｜Elbows softly bent and fixed, raise out to shoulder height（3.09 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜肩膀别耸，身子别晃（1.97 s）｜No shrugging, no rocking（1.67 s）｜第2下后，一下 4.0s（减报数 n.3） 窗 zh 3.24s/en 3.24s｜zh pass；en pass
g.rem.1｜举到肩膀高就够，别再高（2.23 s）｜Shoulder height is the limit（1.39 s）｜第6下后，一下 4.0s（减报数 n.7） 窗 zh 3.24s/en 3.07s｜zh pass；en pass

#### h-chair-seated-db-shoulder-press
来源：hark（fitness-meta-r1 新增）；已发布语音：无；次数 一下 4.0 s

句｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---
name｜坐椅哑铃推举（1.28 s）｜Chair-Seated Dumbbell Shoulder Press（1.81 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜哑铃从耳朵旁边往上推，推到胳膊伸直（3.48 s）｜Press from beside your ears until your arms are straight（2.58 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜肚子别挺，腰别往后仰（2.04 s）｜Belly in, no leaning back（1.65 s）｜第2下后，一下 4.0s（减报数 n.3） 窗 zh 3.24s/en 3.24s｜zh pass；en pass
g.rem.1｜手肘在手腕正下方（1.76 s）｜Elbows right under your wrists（1.65 s）｜第5下后，一下 4.0s（减报数 n.6） 窗 zh 3.28s/en 3.07s｜zh pass；en pass

#### h-chair-seated-heel-dig
来源：hark（fitness-meta-r1 新增）；已发布语音：无；次数 一下 7.0 s

句｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---
name｜坐椅交替伸腿脚跟点地（2.02 s）｜Chair-Seated Alternating Heel Dig（1.81 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜腿伸直往前送，勾脚尖让脚跟轻轻点地（3.53 s）｜Straighten your leg forward, toes up, heel taps the floor（3.25 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜膝盖伸直了，脚尖勾起来，再让脚跟点地（3.48 s）｜Straighten the knee and pull your toes up before the heel taps（2.83 s）｜第2下后，一下 7.0s（减报数 n.3） 窗 zh 6.24s/en 6.24s｜zh pass；en pass
g.rem.1｜背挺直坐在前半截，别往椅背上靠（2.95 s）｜Sit tall on the front of the seat, not against the backrest（3.13 s）｜第5下后，一下 7.0s（减报数 n.6） 窗 zh 6.28s/en 6.07s｜zh pass；en pass

#### h-chair-seated-hinge-reach
来源：hark（fitness-meta-r1 新增）；已发布语音：无；次数 一下 3.4 s

句｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---
name｜坐椅前倾直臂前伸（1.67 s）｜Seated Chair Lean and Reach（1.56 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜背挺平，从胯那里往前倾，两手往前够（3.46 s）｜Back flat, tip forward from the hips, reach ahead（2.83 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜背挺平，别弓背（1.60 s）｜Back flat, not rounded（1.60 s）｜第2下后，一下 3.4s（减报数 n.3） 窗 zh 2.64s/en 2.64s｜zh pass；en pass
g.rem.1｜头跟背一条线（1.21 s）｜Head in line with back（1.18 s）｜第6下后，一下 3.4s（减报数 n.7） 窗 zh 2.64s/en 2.47s｜zh pass；en pass

#### h-chair-seated-hinge-reverse-fly
来源：hark（fitness-meta-r1 新增）；已发布语音：无；次数 一下 3.4 s

句｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---
name｜坐椅前倾直臂后展（1.65 s）｜Seated Chair Bent-Over Reverse Fly（1.86 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜背挺平往前倾，直臂往两边打开到肩高（3.60 s）｜Lean forward with a flat back, open straight arms to shoulder height（3.58 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜肩膀别耸，脖子放松（1.95 s）｜No shrug, neck relaxed（1.79 s）｜第2下后，一下 3.4s（减报数 n.3） 窗 zh 2.64s/en 2.64s｜zh pass；en pass
g.rem.1｜背挺平，上身别抬高（2.04 s）｜Back flat, chest low（1.56 s）｜第6下后，一下 3.4s（减报数 n.7） 窗 zh 2.64s/en 2.47s｜zh pass；en pass

#### h-chair-seated-overhead-reach
来源：hark（fitness-meta-r1 新增）；已发布语音：无；次数 一下 3.0 s

句｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---
name｜坐椅双臂上举（1.35 s）｜Seated Chair Overhead Reach（1.62 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜坐直，双臂伸直举过头，掌心相对（3.34 s）｜Sit tall, straight arms overhead, palms facing（2.95 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜身子别往后倒（1.25 s）｜Don't tip back（0.88 s）｜第2下后，一下 3.0s（减报数 n.3） 窗 zh 2.24s/en 2.24s｜zh pass；en pass
g.rem.1｜手往上够，肩往下沉（2.04 s）｜Reach up, shoulders sink（1.60 s）｜第6下后，一下 3.0s（减报数 n.7） 窗 zh 2.24s/en 2.07s｜zh pass；en pass

#### h-chair-seated-toe-raise
来源：hark（fitness-meta-r1 新增）；已发布语音：无；次数 一下 2.8 s

句｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---
name｜坐椅勾脚尖（1.11 s）｜Seated Chair Toe Raise（1.39 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜脚后跟踩住地，脚尖往上勾到最高（3.02 s）｜Heels on the floor, lift your toes as high as you can（2.97 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜脚后跟别离地（1.30 s）｜Heels stay grounded（1.09 s）｜第2下后，一下 2.8s（减报数 n.3） 窗 zh 2.04s/en 2.04s｜zh pass；en pass
g.rem.1｜脚尖勾到最高（1.30 s）｜Toes lift high（1.00 s）｜第7下后，一下 2.8s（减报数 n.8） 窗 zh 2.10s/en 2.01s｜zh pass；en pass

#### h-crab-toe-touch
来源：hark（fitness-meta-r1 新增）；已发布语音：无；次数 一下 6.0 s

句｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---
name｜蟹式抬腿手摸脚（1.60 s）｜Crab Toe Touch（1.11 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜一条腿往天花板踢，另一边的手去够它（3.11 s）｜Kick one leg up and reach the opposite hand to it（2.48 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜手摸脚时屁股别坐地上（2.23 s）｜Hips stay up as you reach（1.39 s）｜第2下后，一下 6.0s（减报数 n.3） 窗 zh 5.24s/en 5.24s｜zh pass；en pass
g.rem.1｜踢的那条腿伸直往上（1.93 s）｜Kicking leg stays straight（1.42 s）｜第4下后，一下 6.0s（减报数 n.5） 窗 zh 5.28s/en 5.12s｜zh pass；en pass

#### h-db-floor-skull-crusher
来源：hark（fitness-meta-r1 新增）；已发布语音：无；次数 一下 4.0 s

句｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---
name｜仰卧哑铃臂屈伸（1.49 s）｜Dumbbell Floor Skull Crusher（1.56 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜大臂竖着别动，只弯手肘把哑铃放到额头两边（4.18 s）｜Upper arms stay upright, only the elbows bend to lower beside your forehead（3.85 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜大臂竖着，别往头顶晃（2.07 s）｜Upper arms upright, no swinging（1.97 s）｜第2下后，一下 4.0s（减报数 n.3） 窗 zh 3.24s/en 3.24s｜zh pass；en pass
g.rem.1｜手肘朝天花板，别往两边张（2.48 s）｜Elbows to the ceiling, not out wide（2.02 s）｜第5下后，一下 4.0s（减报数 n.6） 窗 zh 3.28s/en 3.07s｜zh pass；en pass

#### h-db-glute-bridge
来源：hark（fitness-meta-r1 新增）；已发布语音：无；次数 一下 4.0 s

句｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---
name｜哑铃臀桥（1.04 s）｜Dumbbell Glute Bridge（1.18 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜脚后跟踩实，夹紧屁股把哑铃往上顶（3.51 s）｜Drive through your heels and squeeze your butt to push the dumbbell up（2.79 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜脚后跟踩实，脚尖别使劲（2.39 s）｜Heels planted, toes stay relaxed（2.09 s）｜第2下后，一下 4.0s（减报数 n.3） 窗 zh 3.24s/en 3.24s｜zh pass；en pass
g.rem.1｜顶到一条线就够，腰别拱（2.14 s）｜Straight line is enough, no arching（2.11 s）｜第6下后，一下 4.0s（减报数 n.7） 窗 zh 3.24s/en 3.07s｜zh pass；en pass

#### h-db-reverse-lunge
来源：hark（fitness-meta-r1 新增）；已发布语音：无；次数 一下 7.6 s

句｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---
name｜哑铃后撤步弓步蹲（1.67 s）｜Dumbbell Reverse Lunge（1.25 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜一只脚往后撤一大步，两腿弯下去，后膝快碰地（4.25 s）｜Step one foot far back and sink until the back knee nearly touches（3.46 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜前脚整个踩实，用前腿把自己蹬起来（3.11 s）｜Whole front foot planted, drive up through that leg（2.58 s）｜第2下后，一下 7.6s（减报数 n.3） 窗 zh 6.84s/en 6.84s｜zh pass；en pass
g.rem.1｜上身挺直，哑铃别前后甩（2.44 s）｜Chest tall, don't swing the dumbbells（2.16 s）｜第5下后，一下 7.6s（减报数 n.6） 窗 zh 6.88s/en 6.67s｜zh pass；en pass

#### h-db-single-leg-rdl
来源：hark（fitness-meta-r1 新增）；已发布语音：无；次数 一下 4.0 s

句｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---
name｜哑铃单腿罗马尼亚硬拉（2.11 s）｜Single-Leg Dumbbell RDL（1.70 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜屁股往后推，上身和后腿像跷跷板一起倒下（4.04 s）｜Push your hips back; chest and back leg tip together like a seesaw（3.65 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜胯骨朝地，身子别转开（2.11 s）｜Hip bones face the floor（1.44 s）｜第2下后，一下 4.0s（减报数 n.3） 窗 zh 3.24s/en 3.24s｜zh pass；en pass
g.rem.1｜支撑腿膝盖微弯，背别驼（2.42 s）｜Soft support knee, flat back（1.90 s）｜第5下后，一下 4.0s（减报数 n.6） 窗 zh 3.28s/en 3.07s｜zh pass；en pass

#### h-db-staggered-stance-rdl
来源：hark（fitness-meta-r1 新增）；已发布语音：无；次数 一下 4.0 s

句｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---
name｜错步哑铃罗马尼亚硬拉（2.07 s）｜Staggered-Stance Dumbbell RDL（1.83 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜重心压在前脚，屁股往后顶，哑铃贴着前腿滑下（4.30 s）｜Weight on the front foot, drive your hips back, dumbbells skim down the front leg（4.04 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜重心放在前脚上（1.49 s）｜Weight on the front foot（1.18 s）｜第2下后，一下 4.0s（减报数 n.3） 窗 zh 3.24s/en 3.24s｜zh pass；en pass
g.rem.1｜背挺平，别驼背（1.60 s）｜Flat back, no rounding（1.60 s）｜第5下后，一下 4.0s（减报数 n.6） 窗 zh 3.28s/en 3.07s｜zh pass；en pass

#### h-db-sumo-squat
来源：hark（fitness-meta-r1 新增）；已发布语音：无；次数 一下 3.8 s

句｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---
name｜哑铃相扑深蹲（1.28 s）｜Dumbbell Sumo Squat（1.21 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜脚站宽、脚尖朝外，膝盖顺着脚尖往下蹲（3.83 s）｜Wide stance, toes out, knees follow your toes as you squat（3.51 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜膝盖对着脚尖，别往里倒（2.18 s）｜Knees point over your toes（1.53 s）｜第2下后，一下 3.8s（减报数 n.3） 窗 zh 3.04s/en 3.04s｜zh pass；en pass
g.rem.1｜胸口挺着，脚后跟踩实（2.21 s）｜Chest up, heels planted（1.62 s）｜第6下后，一下 3.8s（减报数 n.7） 窗 zh 3.04s/en 2.87s｜zh pass；en pass

#### h-db-windmill
来源：hark（fitness-meta-r1 新增）；已发布语音：无；次数 一下 4.5 s

句｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---
name｜哑铃风车（1.00 s）｜Dumbbell Windmill（1.00 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜眼睛盯着哑铃，屁股往外推，上身侧着往下（3.76 s）｜Eyes on the dumbbell, push your hip out and fold sideways（2.90 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜举铃的手臂一直竖着朝天（2.28 s）｜Dumbbell arm points straight up（1.49 s）｜第2下后，一下 4.5s（减报数 n.3） 窗 zh 3.74s/en 3.74s｜zh pass；en pass
g.rem.1｜侧着往下折，别往前弯腰（2.25 s）｜Fold to the side, not forward（1.76 s）｜第4下后，一下 4.5s（减报数 n.5） 窗 zh 3.78s/en 3.62s｜zh pass；en pass

#### h-double-pigeon
来源：hark（fitness-meta-r1 新增）；已发布语音：无；计时 30 s

句｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---
name｜坐姿双鸽式（1.21 s）｜Double Pigeon（0.88 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜两条小腿上下叠齐，背挺直往前倾（3.20 s）｜Stack your shins and lean forward with a long back（2.62 s）｜开场（无固定时间窗）｜zh pass；en pass
g.set.1｜两条小腿上下叠齐，脚勾着（2.60 s）｜Shins stacked, both feet flexed（2.11 s）｜@4s→12s 窗 zh 7.70s/en 7.70s｜zh pass；en pass
g.set.2｜背拉长往前倾，别弓着趴（2.25 s）｜Long back as you lean, no rounding（2.04 s）｜@12s→20s 窗 zh 7.70s/en 7.70s｜zh pass；en pass
g.set.3｜上面膝盖翘就让它翘，别硬压（2.76 s）｜Let the top knee sit high, don't force it（2.37 s）｜@20s→27s 窗 zh 6.70s/en 6.70s｜zh pass；en pass

#### h-frog-pump
来源：hark（fitness-meta-r1 新增）；已发布语音：无；次数 一下 3.5 s

句｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---
name｜青蛙泵臀桥（1.23 s）｜Frog Pump（0.79 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜脚掌对脚掌，用脚外侧推地把胯顶起（3.23 s）｜Soles together, press through the outer edges of your feet and lift your hips（3.76 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜脚掌贴紧，膝盖往外倒（2.14 s）｜Soles pressed, knees out wide（1.79 s）｜第2下后，一下 3.5s（减报数 n.3） 窗 zh 2.74s/en 2.74s｜zh pass；en pass
g.rem.1｜肋骨往下收，腰别拱（2.00 s）｜Ribs down, back stays flat（1.95 s）｜第6下后，一下 3.5s（减报数 n.7） 窗 zh 2.74s/en 2.57s｜zh pass；en pass

#### h-hollow-arch-roll
来源：hark（fitness-meta-r1 新增）；已发布语音：无；次数 一下 8.0 s

句｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---
name｜空心拱背侧滚（1.35 s）｜Hollow to Arch Roll（1.16 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜全身绷成一块，整个人一起翻到趴着（3.09 s）｜Stay tight as one piece and roll over onto your belly（2.69 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜肩膀和腿一起翻，身子别拧（2.53 s）｜Shoulders and legs turn together, no twisting（2.62 s）｜第1下后，一下 8.0s（减报数 n.2） 窗 zh 7.28s/en 7.21s｜zh pass；en pass
g.rem.1｜仰着时腰贴住地面（1.67 s）｜Face up, low back stays down（1.86 s）｜第3下后，一下 8.0s（减报数 n.4） 窗 zh 7.24s/en 7.14s｜zh pass；en pass

#### h-horse-stance
来源：hark（fitness-meta-r1 新增）；已发布语音：无；计时 30 s

句｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---
name｜马步静蹲（0.91 s）｜Horse Stance Hold（1.02 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜两脚宽站，屁股往下坐，大腿接近水平（3.69 s）｜Wide stance, sit straight down until your thighs are nearly level（3.55 s）｜开场（无固定时间窗）｜zh pass；en pass
g.set.1｜膝盖往外撑，对着脚尖（2.11 s）｜Knees pushed out over your toes（1.67 s）｜@4s→12s 窗 zh 7.70s/en 7.70s｜zh pass；en pass
g.set.2｜上身立直，屁股别往后撅（2.32 s）｜Chest tall, butt not sticking out（2.07 s）｜@12s→20s 窗 zh 7.70s/en 7.70s｜zh pass；en pass
g.set.3｜脚后跟整个踩在地上（1.74 s）｜Whole heel pressed into the floor（1.65 s）｜@20s→27s 窗 zh 6.70s/en 6.70s｜zh pass；en pass

#### h-horse-stance-arm-opener
来源：hark（fitness-meta-r1 新增）；已发布语音：无；次数 一下 3.0 s

句｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---
name｜马步双臂开合（1.35 s）｜Horse Stance Arm Opener（1.28 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜蹲住马步，双臂从前面往两边打开成一字（3.62 s）｜Hold the horse stance, open straight arms out to a T（2.88 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜蹲着别起身（1.09 s）｜Stay low in the stance（1.30 s）｜第2下后，一下 3.0s（减报数 n.3） 窗 zh 2.24s/en 2.24s｜zh pass；en pass
g.rem.1｜肩胛骨往中间夹（1.67 s）｜Squeeze your shoulder blades（1.42 s）｜第6下后，一下 3.0s（减报数 n.7） 窗 zh 2.24s/en 2.07s｜zh pass；en pass

#### h-horse-stance-overhead-reach
来源：hark（fitness-meta-r1 新增）；已发布语音：无；次数 一下 3.0 s

句｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---
name｜马步双臂上举（1.35 s）｜Horse Stance Overhead Reach（1.53 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜蹲住马步，双臂伸直举过头，掌心相对（3.62 s）｜Hold the horse stance, straight arms overhead, palms facing（3.32 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜肋骨收住，腰别挺（1.79 s）｜Ribs in, back not arched（1.76 s）｜第2下后，一下 3.0s（减报数 n.3） 窗 zh 2.24s/en 2.24s｜zh pass；en pass
g.rem.1｜腿一直蹲着（1.09 s）｜Legs stay low（1.02 s）｜第6下后，一下 3.0s（减报数 n.7） 窗 zh 2.24s/en 2.07s｜zh pass；en pass

#### h-horse-stance-side-bend
来源：hark（fitness-meta-r1 新增）；已发布语音：无；次数 一下 7.2 s

句｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---
name｜马步单臂过头侧屈（1.62 s）｜Horse Stance Overhead Side Bend（1.76 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜一只手举过头，往另一边侧弯，腿蹲住不动（3.71 s）｜One arm overhead, bend to the other side, legs stay low（3.27 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜胸口朝前，像夹在两块玻璃中间往侧面弯（3.83 s）｜Chest forward, bend between two panes of glass（2.74 s）｜第1下后，一下 7.2s（减报数 n.2） 窗 zh 6.48s/en 6.41s｜zh pass；en pass
g.rem.1｜下面的手别撑大腿，腿一直蹲着（2.79 s）｜Bottom hand off the thigh, legs stay low（2.25 s）｜第3下后，一下 7.2s（减报数 n.4） 窗 zh 6.44s/en 6.34s｜zh pass；en pass

#### h-jefferson-curl
来源：hark（fitness-meta-r1 新增）；已发布语音：无；次数 一下 6.0 s

句｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---
name｜杰斐逊卷体（1.23 s）｜Jefferson Curl（1.02 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜从头开始一节一节往下卷，膝盖一直伸直（3.81 s）｜Roll down from your head one segment at a time, knees straight（3.11 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜膝盖一直伸直，别变成蹲（2.28 s）｜Knees stay straight, no squatting（1.88 s）｜第2下后，一下 6.0s（减报数 n.3） 窗 zh 5.24s/en 5.24s｜zh pass；en pass
g.rem.1｜上背先卷，胯最后才折（2.25 s）｜Upper back curls first, hips fold last（2.46 s）｜第4下后，一下 6.0s（减报数 n.5） 窗 zh 5.28s/en 5.12s｜zh pass；en pass

#### h-kneel-to-squat
来源：hark（fitness-meta-r1 新增）；已发布语音：无；次数 一下 6.0 s

句｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---
name｜跪立到深蹲往返（1.42 s）｜Kneel to Squat（0.97 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜一只脚往前迈踩实，另一只脚跟上蹲到底（3.48 s）｜Step one foot forward, then bring the other up into a full squat（3.41 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜两只脚轮流先迈，膝盖轻轻放到垫子上（3.39 s）｜Lead with alternate feet each rep; set your knees down softly（3.18 s）｜第2下后，一下 6.0s（减报数 n.3） 窗 zh 5.24s/en 5.24s｜zh pass；en pass
g.rem.1｜这次换另一只脚先迈，两边脚跟都踩地（3.18 s）｜Lead with the other foot this time; both heels down（2.67 s）｜第5下后，一下 6.0s（减报数 n.6） 窗 zh 5.28s/en 5.07s｜zh pass；en pass

#### h-lateral-plank-walk
来源：hark（fitness-meta-r1 新增）；已发布语音：无；次数 一下 2.5 s

句｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---
name｜直臂平板横向行走（1.70 s）｜Lateral Plank Walk（1.23 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜同一侧的手和脚一起往旁边迈（2.60 s）｜Step the hand and foot on one side out together（2.35 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜屁股别左右晃（1.23 s）｜Hips stay level（0.97 s）｜第3下后，一下 2.5s（减报数 n.4） 窗 zh 1.74s/en 1.64s｜zh pass；en pass
g.rem.1｜手肘一直伸直（1.39 s）｜Elbows stay straight（1.14 s）｜第6下后，一下 2.5s（减报数 n.7） 窗 zh 1.74s/en 1.57s｜zh pass；en pass

#### h-overhead-reach-calf-raise
来源：hark（fitness-meta-r1 新增）；已发布语音：无；次数 一下 3.2 s

句｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---
name｜双臂上举提踵（1.39 s）｜Overhead Reach Calf Raise（1.60 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜双臂举过头，脚后跟踮高，整个人往上长（3.51 s）｜Arms overhead, rise high on your toes, grow tall（3.00 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜身子别往前倒（1.30 s）｜Don't tip forward（0.95 s）｜第2下后，一下 3.2s（减报数 n.3） 窗 zh 2.44s/en 2.44s｜zh pass；en pass
g.rem.1｜大脚趾那边压地（1.39 s）｜Press the big toe side（1.30 s）｜第6下后，一下 3.2s（减报数 n.7） 窗 zh 2.44s/en 2.27s｜zh pass；en pass

#### h-plank-to-down-dog
来源：hark（fitness-meta-r1 新增）；已发布语音：无；次数 一下 4.0 s

句｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---
name｜平板到下犬往返（1.56 s）｜Plank to Down Dog（1.09 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜手推地，屁股往后上方送成倒 V（2.93 s）｜Push the floor away and send your hips up and back into a V（3.16 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜手和脚尖原地不挪（1.81 s）｜Hands and toes stay put（1.37 s）｜第2下后，一下 4.0s（减报数 n.3） 窗 zh 3.24s/en 3.24s｜zh pass；en pass
g.rem.1｜平板时腰别往下塌（1.88 s）｜In the plank, keep your hips level（1.88 s）｜第5下后，一下 4.0s（减报数 n.6） 窗 zh 3.28s/en 3.07s｜zh pass；en pass

#### h-prone-alternating-leg-lift
来源：hark（fitness-meta-r1 新增）；已发布语音：无；次数 一下 7.0 s

句｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---
name｜俯卧交替直腿后抬（1.70 s）｜Prone Alternating Leg Lift（1.60 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜夹紧屁股，把伸直的腿往天花板抬（3.25 s）｜Squeeze your butt and lift the straight leg toward the ceiling（2.69 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜两边胯骨贴着垫子，别为了抬高扭身子（3.25 s）｜Both hip bones on the mat, no twisting to get higher（2.86 s）｜第2下后，一下 7.0s（减报数 n.3） 窗 zh 6.24s/en 6.24s｜zh pass；en pass
g.rem.1｜腿伸直，用屁股带着腿往上走（2.69 s）｜Straight leg, let your butt do the lifting（2.25 s）｜第5下后，一下 7.0s（减报数 n.6） 窗 zh 6.28s/en 6.07s｜zh pass；en pass

#### h-quadruped-alternating-arm-reach
来源：hark（fitness-meta-r1 新增）；已发布语音：无；次数 一下 6.8 s

句｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---
name｜四点支撑交替前伸臂（2.07 s）｜Quadruped Alternating Arm Reach（1.86 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜一只手往正前方伸平，背像桌面一样不歪（3.79 s）｜Reach one arm forward, your back stays flat like a tabletop（3.34 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜背像桌面一样平，身子别往撑地那边歪（3.25 s）｜Back flat like a tabletop, no leaning toward the support hand（3.25 s）｜第2下后，一下 6.8s（减报数 n.3） 窗 zh 6.04s/en 6.04s｜zh pass；en pass
g.rem.1｜手和背一样高就行，肩膀别耸（2.65 s）｜Arm level with your back, shoulders down（2.23 s）｜第5下后，一下 6.8s（减报数 n.6） 窗 zh 6.08s/en 5.87s｜zh pass；en pass

#### h-reverse-lunge-twist
来源：hark（fitness-meta-r1 新增）；已发布语音：无；次数 一下 8.0 s

句｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---
name｜后撤弓步转体（1.37 s）｜Reverse Lunge with Twist（1.42 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜后撤一步蹲低，上身转向前腿那一边（3.11 s）｜Step back into a low lunge and turn your chest toward the front leg（3.41 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜只转胸口，胯一直朝前（2.23 s）｜Only your chest turns, hips face forward（2.39 s）｜第2下后，一下 8.0s（减报数 n.3） 窗 zh 7.24s/en 7.24s｜zh pass；en pass
g.rem.1｜前膝对着脚尖，别往里倒（2.18 s）｜Front knee over your toes, not caving in（2.32 s）｜第4下后，一下 8.0s（减报数 n.5） 窗 zh 7.28s/en 7.12s｜zh pass；en pass

#### h-rolling-like-a-ball
来源：hark（fitness-meta-r1 新增）；已发布语音：无；次数 一下 3.3 s

句｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---
name｜团身滚背（0.97 s）｜Rolling Like a Ball（1.14 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜抱住小腿团成球，往后滚到肩胛骨（3.13 s）｜Hug your shins into a ball and roll back to your shoulder blades（3.04 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜只滚到肩胛骨那儿（1.46 s）｜Stop at your shoulder blades（1.49 s）｜第2下后，一下 3.3s（减报数 n.3） 窗 zh 2.54s/en 2.54s｜zh pass；en pass
g.rem.1｜腿贴紧身子别甩（1.56 s）｜Knees tight, no swinging（1.62 s）｜第5下后，一下 3.3s（减报数 n.6） 窗 zh 2.58s/en 2.37s｜zh pass；en pass

#### h-skandasana-hold
来源：hark（fitness-meta-r1 新增）；已发布语音：无；计时 30 s

句｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---
name｜侧弓步深蹲停留（1.56 s）｜Skandasana Side Lunge Hold（1.72 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜坐到一侧脚上，另一条腿伸直、脚尖朝天（3.60 s）｜Sit over one foot, other leg straight, toes up（2.93 s）｜开场（无固定时间窗）｜zh pass；en pass
g.set.1｜蹲的那只脚后跟踩实，重心别跑到脚尖（3.37 s）｜Bent-leg heel flat, weight off your toes（2.35 s）｜@4s→13s 窗 zh 8.70s/en 8.70s｜zh pass；en pass
g.set.2｜伸直那条腿别弯，脚尖朝天（2.53 s）｜Straight leg stays straight, toes up（2.07 s）｜@13s→21s 窗 zh 7.70s/en 7.70s｜zh pass；en pass
g.set.3｜两手往前伸，胸口微微往前，好找平衡（3.74 s）｜Arms reach forward, chest tips slightly forward for balance（3.32 s）｜@21s→27s 窗 zh 5.70s/en 5.70s｜zh pass；en pass

#### h-standing-arm-circles
来源：hark（fitness-meta-r1 新增）；已发布语音：无；次数 一下 2.0 s

句｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---
name｜站姿直臂绕环（1.39 s）｜Standing Arm Circles（1.37 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜双臂侧平举，指尖往前画圈（2.60 s）｜Arms out to the sides, draw circles with your fingertips（2.97 s）｜开场（无固定时间窗）｜zh pass；en pass

#### h-standing-figure4-squat
来源：hark（fitness-meta-r1 新增）；已发布语音：无；次数 一下 4.5 s

句｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---
name｜站姿4字单腿蹲（1.60 s）｜Standing Figure-4 Squat（1.60 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜像要坐椅子一样屁股往后，用站着的那条腿往下蹲（4.23 s）｜Sit back as if onto a chair and squat on the standing leg（2.97 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜站着那条腿膝盖对着脚尖（2.18 s）｜Standing knee tracks over your toes（1.95 s）｜第2下后，一下 4.5s（减报数 n.3） 窗 zh 3.74s/en 3.74s｜zh pass；en pass
g.rem.1｜背挺平，像往身后椅子上坐（2.37 s）｜Flat back, sit back like into a chair（2.30 s）｜第4下后，一下 4.5s（减报数 n.5） 窗 zh 3.78s/en 3.62s｜zh pass；en pass

#### h-standing-y-raise
来源：hark（fitness-meta-r1 新增）；已发布语音：无；次数 一下 3.4 s

句｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---
name｜站姿 Y 字上举（1.44 s）｜Standing Y Raise（1.30 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜直臂从身体两侧经前面举成 Y 字（2.90 s）｜Raise straight arms up the front into a Y（2.18 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜肩膀往下放，别耸（1.79 s）｜Shoulders down, no shrug（1.70 s）｜第2下后，一下 3.4s（减报数 n.3） 窗 zh 2.64s/en 2.64s｜zh pass；en pass
g.rem.1｜两手比肩宽，举成 Y（2.00 s）｜Hands wide, make a Y（1.60 s）｜第6下后，一下 3.4s（减报数 n.7） 窗 zh 2.64s/en 2.47s｜zh pass；en pass

#### h-sumo-squat-calf-raise
来源：hark（fitness-meta-r1 新增）；已发布语音：无；次数 一下 3.0 s

句｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---
name｜马步提踵（0.95 s）｜Horse Stance Calf Raise（1.42 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜蹲住马步不起身，只把脚后跟踮起来（2.95 s）｜Stay in the horse stance, lift only your heels（2.60 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜蹲着别起身（1.09 s）｜Stay low in the squat（1.28 s）｜第2下后，一下 3.0s（减报数 n.3） 窗 zh 2.24s/en 2.24s｜zh pass；en pass
g.rem.1｜膝盖对着脚尖（1.35 s）｜Knees over your toes（1.28 s）｜第6下后，一下 3.0s（减报数 n.7） 窗 zh 2.24s/en 2.07s｜zh pass；en pass

#### h-supine-alternating-leg-lower
来源：hark（fitness-meta-r1 新增）；已发布语音：无；次数 一下 7.6 s

句｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---
name｜仰卧交替直腿下放（1.70 s）｜Supine Alternating Leg Lower（1.81 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜腰贴住垫子，一条直腿往下放，另一条竖着不动（3.99 s）｜Lower back on the mat; lower one straight leg while the other stays up（3.55 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜腰一直贴着垫子，别拱起来（2.32 s）｜Lower back stays pressed to the mat（1.86 s）｜第2下后，一下 7.6s（减报数 n.3） 窗 zh 6.84s/en 6.84s｜zh pass；en pass
g.rem.1｜两条腿都伸直，上面那条别跟着掉（2.90 s）｜Both legs straight, the top leg stays up（2.42 s）｜第5下后，一下 7.6s（减报数 n.6） 窗 zh 6.88s/en 6.67s｜zh pass；en pass

#### h-supine-bent-knee-fallout
来源：hark（fitness-meta-r1 新增）；已发布语音：无；次数 一下 8.0 s

句｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---
name｜仰卧屈膝单腿外倒（1.74 s）｜Supine Bent-Knee Fallout（1.46 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜一侧膝盖往外倒，另一边胯骨别离地（3.16 s）｜Let one knee fall open, other hip stays down（2.58 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜两边胯骨像车灯一样照着天花板（2.81 s）｜Hip bones shine at the ceiling like headlights（2.28 s）｜第2下后，一下 8.0s（减报数 n.3） 窗 zh 7.24s/en 7.24s｜zh pass；en pass
g.rem.1｜腰贴着垫子，膝盖别往下甩（2.46 s）｜Lower back on the mat, don't drop the knee（2.21 s）｜第4下后，一下 8.0s（减报数 n.5） 窗 zh 7.28s/en 7.12s｜zh pass；en pass

#### h-supine-overhead-arm-raise
来源：hark（fitness-meta-r1 新增）；已发布语音：无；次数 一下 4.0 s

句｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---
name｜仰卧直臂上举过头（1.67 s）｜Supine Overhead Arm Raise（1.62 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜肋骨贴住垫子，两臂伸直举过头（2.97 s）｜Ribs stay down, straight arms reach overhead（2.46 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜腰别拱，肋骨贴着垫子（2.09 s）｜Ribs down, no arching（1.67 s）｜第2下后，一下 4.0s（减报数 n.3） 窗 zh 3.24s/en 3.24s｜zh pass；en pass
g.rem.1｜胳膊伸直，手别硬够地（2.07 s）｜Arms straight, hands just hover（1.83 s）｜第5下后，一下 4.0s（减报数 n.6） 窗 zh 3.28s/en 3.07s｜zh pass；en pass

#### h-towel-slider-pike
来源：hark（fitness-meta-r1 新增）；已发布语音：无；次数 一下 4.0 s

句｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---
name｜毛巾滑行直腿折体（1.97 s）｜Towel Slider Pike（1.14 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜腿伸直，屁股往上提，把脚拉到手这边（3.67 s）｜Legs straight, lift your hips and pull your feet toward your hands（3.39 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜腿一直伸直，别弯膝盖（2.11 s）｜Keep both legs long and straight（1.76 s）｜第2下后，一下 4.0s（减报数 n.3） 窗 zh 3.24s/en 3.24s｜zh pass；en pass
g.rem.1｜手别挪，肩膀在手腕上方（2.35 s）｜Hands stay put, shoulders over wrists（2.25 s）｜第5下后，一下 4.0s（减报数 n.6） 窗 zh 3.28s/en 3.07s｜zh pass；en pass

#### h-wall-leg-swing-fb
来源：hark（fitness-meta-r1 新增）；已发布语音：无；次数 一下 2.4 s

句｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---
name｜扶墙前后摆腿（1.42 s）｜Wall-Supported Front-to-Back Leg Swing（2.00 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜像钟摆一样让腿前后自然摆（2.39 s）｜Let your leg swing forward and back like a pendulum（2.58 s）｜开场（无固定时间窗）｜zh pass；en pass

#### t-kneeling-fingertip-plank
来源：hark（fitness-meta-r1 新增）；已发布语音：无；计时 15 s

句｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---
name｜跪姿指尖平板（1.37 s）｜Kneeling Fingertip Plank（1.39 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜手掌整个抬离地面，只用五个指肚撑住（3.18 s）｜Lift your whole palm and hold on five finger pads（2.53 s）｜开场（无固定时间窗）｜zh pass；en pass
g.set.1｜五个指肚撑住，手心别碰地（2.39 s）｜Five finger pads, palm off the floor（2.23 s）｜@4s→9s 窗 zh 4.70s/en 4.70s｜zh pass；en pass
g.set.2｜肩膀压在手正上方（1.81 s）｜Shoulders stay over your hands（1.53 s）｜@9s→12s 窗 zh 2.70s/en 2.70s｜zh pass；en pass

#### t-tabletop-leg-raise
来源：hark（fitness-meta-r1 新增）；已发布语音：无；次数 一下 7.6 s

句｜中文（时长）｜英文（时长）｜时间窗｜审计
---|---|---|---|---
name｜桌面后撑单腿上举（1.93 s）｜Tabletop Leg Raise（1.30 s）｜开场（无固定时间窗）｜zh pass；en pass
primaryCue｜屁股顶在桌面高度，一条腿伸直往上举（3.48 s）｜Keep your hips table-high and raise one straight leg（2.55 s）｜开场（无固定时间窗）｜zh pass；en pass
g.rem.0｜抬腿时屁股一直顶着，别往下掉（2.97 s）｜Hips stay up while the leg rises（1.83 s）｜第2下后，一下 7.6s（减报数 n.3） 窗 zh 6.84s/en 6.84s｜zh pass；en pass
g.rem.1｜撑地那只脚踩稳，两边胯一样高（2.83 s）｜Planted foot firm, both hips level（2.14 s）｜第4下后，一下 7.6s（减报数 n.5） 窗 zh 6.88s/en 6.72s｜zh pass；en pass


## fix-r1 · Anti 新动作 h-sphinx、h-frog-rock（2026-12-05）

同上管线（`checked_clip`，Xiaoxiao +6% / Jenny +4%，-16 LUFS，HipLab 审计），脚本 `/workspace/work/audit-r1-voice/gen_fixr1.py`、计划 `plan-fixr1.json`，音频 `/workspace/work/audit-r1-voice/<id>/<lang>/<clip>.m4a` + `result.json`（不进 git）。文本取 qua/fix-r1 重写后的 v3-text；phaseCues none，不生成 phase.*；共用词无缺。

id｜句数｜pass｜fail
---|---|---|---
h-sphinx｜10（name、primaryCue、g.set.1–3 × zh/en）｜10｜0
h-frog-rock｜8（name、primaryCue、g.rem.0–1 × zh/en）｜8｜0

时间窗全部放得下：h-sphinx 计时句最长 zh 3.48 s / 窗 8.7 s，g.set.3 zh 2.86 s / 窗 5.7 s；h-frog-rock 一下 6.0 s，g.rem.1 zh 2.81 s / 窗 5.28 s。
