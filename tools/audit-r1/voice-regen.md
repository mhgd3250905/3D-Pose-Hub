# audit-r1 · 语音重录清单（只做改了的句子和节奏）

分支 qua/audit-r1；基线 release/fitness-meta-r1 @c035e7b5 的 v3-text。音频不进 git：`/workspace/work/audit-r1-voice/<id>/<lang>/<clip>.m4a`，每条明细 `/workspace/work/audit-r1-voice/<id>/result.json`（时长、sha256、LUFS、true peak），计划 `plan.json`，脚本 plan.py / gen.py / report.py 同目录。

**管线**：tools/app-pack/voice_fill_r2_v42.py 的 `checked_clip`（内部 tools/action-package-v3/voice.py `make_clip`）：zh-CN-XiaoxiaoNeural +6%、en-US-JennyNeural +4%，Edge TTS → 去首尾静音 → 一次增益到 -16 LUFS → 限幅 → mono AAC 64k 44.1 kHz，HipLab 逐句审计（格式/首尾/LUFS±1/true peak≤-1/语速截断）；尾音审计不过时只换句末标点重试（文本不变，换过的记在 ttsInput）。逐句生成、不按整条；一次一个（/workspace/bin/heavy）。

**哪些句子算变**：念出来的句子 = 名称、主提示、voiceGuide 自写句（g.set/g.rem/g.step，编号同出包管线：段内下标含共用词）。与基线比：文本变 / 新增句；文本没变但时间点变（计时段 at 或下一事件变、次数段 afterRep 或一下秒数变）；或已发布包（r2-v44 catalog / meta-r1-out）里没有同文本音频（未发布、首次合成、发布音频是旧文本，如 s-9090）。voiceGuide 一律按当前文本重建（r2-v44 里 17 条仍是 first-2-reps，当前全部 phaseCues none / 计时）；相位词 phase.* 在 none 下不念，不生成。报数/sec/p.* 用共用词库（r2-v44 voiceCommon 齐全，无缺）。

**时间窗**：计时段 = 下一事件 at − 本句 at − 0.3 s；次数段 = 一下秒数 − 下一个报数 n.(afterRep+1) 时长 − 0.3 s；名称/主提示是开场，无固定窗。审计 fail 的只列出，未改文本。

## 汇总

- 条目：117（qua 84 + qua-r2 新增 3（其中 2 条与 qua 重复）+ Hark 33，去重）；已处理 22
- 生成句子：125（zh 62 / en 63），pass 125，fail 0
- 无变化句（只核对）：—


## 审计不过（未改文本）

无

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
来源：hark；已发布语音：v44/r2-v14；次数 一下 5.0 s；**未处理**
### h-jumping-jack
来源：hark；已发布语音：无；次数 一下 1.6 s（原无 voiceGuide）；**未处理**
### h-kneeling-ab-wheel-rollout
来源：hark；已发布语音：v44/r2-v42；次数 一下 4.0 s（原 6.6 s）；**未处理**
### h-lateral-squat-walk
来源：hark；已发布语音：无；次数 一下 5.0 s（原无 voiceGuide）；**未处理**
### h-long-lever-copenhagen-hold
来源：hark；已发布语音：v44/r2-v42；计时 15 s（原 8 s）；**未处理**
### h-low-foot-assisted-elbow-support-shift
来源：hark；已发布语音：v44/r2-v42；次数 一下 6.0 s（原 8.0 s）；**未处理**
### h-march-in-place
来源：hark；已发布语音：无；次数 一下 3.0 s（原无 voiceGuide）；**未处理**
### h-pause-pushup
来源：hark；已发布语音：无；次数 一下 4.0 s（原无 voiceGuide）；**未处理**
### h-prone-lat-pulldown
来源：hark；已发布语音：v44/r2-v42；次数 一下 4.0 s；**未处理**
### h-prone-pec-stretch
来源：hark；已发布语音：无；计时 30 s；**未处理**
### h-prone-y-back-extension-hold
来源：hark；已发布语音：v44/r2-v42；次数 一下 5.0 s（原 5.95 s）；**未处理**
### h-seated-reachback
来源：qua；已发布语音：v44/r2-v14；计时 30 s；**未处理**
### h-seated-towel-calf-stretch
来源：qua；已发布语音：无；计时 30 s；**未处理**
### h-self-resisted-row
来源：qua；已发布语音：无；次数 一下 3.5 s（原 4 s）；**未处理**
### h-shoulder-height-band-external-rotation
来源：qua；已发布语音：v44/r2-v42；次数 一下 3.5 s（原 4.0 s）；**未处理**
### h-side-lying-quad-stretch
来源：qua；已发布语音：无；计时 30 s；**未处理**
### h-single-leg-balance-hold
来源：qua；已发布语音：无；计时 20 s（原 10 s）；**未处理**
### h-single-leg-pushup
来源：qua；已发布语音：无；次数 一下 7.0 s（原无 voiceGuide）；**未处理**
### h-single-leg-towel-slider-curl
来源：qua；已发布语音：v44/r2-v42；次数 一下 4.5 s（原 8.0 s）；**未处理**
### h-skater-bound
来源：qua；已发布语音：无；次数 一下 3.6 s（原无 voiceGuide）；**未处理**
### h-spiderman-pushup
来源：qua；已发布语音：无；次数 一下 7.6 s（原无 voiceGuide）；**未处理**
### h-split-stance-single-arm-band-row
来源：qua；已发布语音：v44/r2-v42；次数 一下 3.5 s（原 4.0 s）；**未处理**
### h-staggered-pushup
来源：qua；已发布语音：无；次数 一下 3.5 s（原无 voiceGuide）；**未处理**
### h-stair-single-leg-full-range-calf-raise
来源：qua；已发布语音：v44/r2-v43；次数 一下 4.0 s；**未处理**
### h-standard-pushup
来源：qua；已发布语音：无；次数 一下 3.2 s（原无 voiceGuide）；**未处理**
### h-standing-band-hip-adduction
来源：qua；已发布语音：v44/r2-v42；次数 一下 3.5 s（原 4.0 s）；**未处理**
### h-standing-single-arm-band-curl
来源：qua；已发布语音：v44/r2-v42；次数 一下 3.5 s（原 4.0 s）；**未处理**
### h-step-back-squat-thrust
来源：qua；已发布语音：无；次数 一下 6.0 s（原 8 s）；**未处理**
### h-step-down-heel-tap
来源：qua；已发布语音：无；次数 一下 3.5 s（原无 voiceGuide）；**未处理**
### h-straight-leg-table-inverted-row
来源：qua；已发布语音：v44/r2-v42；次数 一下 4.0 s（原 4.5 s）；**未处理**
### h-suitcase-hold
来源：qua；已发布语音：v44/r2-v14；计时 30 s；**未处理**
### h-suitcase-march
来源：qua-r2；已发布语音：v44/r2-v14；计时 30 s（原无计时）；**未处理**
### h-sumo-pry
来源：qua；已发布语音：v44/r2-v14；次数 一下 5.5 s；**未处理**
### h-supine-active-hamstring-stretch
来源：qua；已发布语音：无；计时 30 s；**未处理**
### h-supine-active-straight-leg-raise
来源：qua；已发布语音：v44/r2-v42；次数 一下 4.0 s（原 8.0 s）；**未处理**
### h-supine-cross-knee-press
来源：qua；已发布语音：无；计时 10 s；**未处理**
### h-supine-knee-to-opposite-shoulder
来源：qua；已发布语音：无；计时 30 s；**未处理**
### h-supine-straddle-upper-back-shift
来源：qua+qua-r2；已发布语音：v44/r2-v42；次数 一下 10.0 s；**未处理**
### h-supported-dumbbell-wrist-ulnar-deviation
来源：qua；已发布语音：v44/r2-v44；次数 一下 3.0 s；**未处理**
### h-tempo-pushup
来源：qua；已发布语音：无；次数 一下 6.0 s（原无 voiceGuide）；**未处理**
### h-towel-pulldown
来源：qua；已发布语音：v44/r2-v14；次数 一下 3.5 s；**未处理**
### h-wall-calf-bent-knee
来源：qua；已发布语音：v44/r2-v14；计时 30 s；**未处理**
### h-wall-forearm-slide-lift-off
来源：qua；已发布语音：v44/r2-v43；次数 一下 5 s；**未处理**
### h-wall-half-kneeling-thoracic-sweep
来源：qua；已发布语音：v44/r2-v43；次数 一下 5.6 s；**未处理**
### h-wall-pushup
来源：qua；已发布语音：无；次数 一下 4.0 s（原无 voiceGuide）；**未处理**
### h-wall-single-leg-tibialis-long-hold
来源：qua+qua-r2；已发布语音：v44/r2-v42；次数 一下 5.0 s（原 7.5 s）；**未处理**
### h-wall-straddle
来源：qua；已发布语音：v44/r2-v14；计时 30 s；**未处理**
### h-wall-supported-bent-knee-single-leg-calf-raise
来源：qua；已发布语音：v44/r2-v42；次数 一下 4.0 s；**未处理**
### h-wall-triceps-extension
来源：qua；已发布语音：无；次数 一下 3.5 s（原无 voiceGuide）；**未处理**
### h-wide-pushup
来源：qua；已发布语音：无；次数 一下 3.5 s（原无 voiceGuide）；**未处理**
### hamstrings-B
来源：qua；已发布语音：v44/r2-v14；次数 一下 4.0 s；**未处理**
### n-passive-middle-split
来源：qua；已发布语音：无；次数 一下 6.0 s（原无 voiceGuide）；**未处理**
### n-seated-straddle-active-fold
来源：qua；已发布语音：v44/r2-v43；次数 一下 6 s；**未处理**
### n-thomas-test
来源：qua；已发布语音：v44/r2-v14；计时 30 s；**未处理**
### o-bicycle-crunch
来源：qua；已发布语音：无；次数 一下 4.0 s；**未处理**
### o-floor-glute-bridge
来源：qua；已发布语音：无；次数 一下 3.5 s（原 4 s）；**未处理**
### o-seated-ham
来源：qua；已发布语音：v44/r2-v14；计时 30 s；**未处理**
### o-squat-jump-stick
来源：qua；已发布语音：无；次数 一下 3.5 s（原无 voiceGuide）；**未处理**
### o-stand-quad
来源：qua；已发布语音：v44/r2-v14；计时 30 s；**未处理**
### o-stand-sidebend
来源：qua；已发布语音：v44/r2-v14；计时 30 s；**未处理**
### quadriceps-C
来源：qua；已发布语音：v44/r2-v14；次数 一下 4.5 s（原 5.0 s）；**未处理**
### s-9090
来源：qua；已发布语音：v44/r2-v14；计时 30 s；**未处理**
### s-butterfly
来源：qua；已发布语音：v44/r2-v14；计时 30 s；**未处理**
### s-pigeon
来源：qua；已发布语音：v44/r2-v14；计时 30 s；**未处理**
### scapular-A
来源：qua；已发布语音：v44/r2-v14；次数 一下 3.0 s（原 2.5 s）；**未处理**
### serratus-A
来源：qua；已发布语音：v44/r2-v14；次数 一下 3.0 s（原 2.5 s）；**未处理**
### t-crab-reach
来源：qua；已发布语音：无；次数 一下 7.0 s（原无 voiceGuide）；**未处理**
### t-hollow-flutter-kick
来源：qua；已发布语音：v44/r2-v42；次数 一下 3.0 s（原 2 s）；**未处理**
### t-hollow-rock
来源：qua；已发布语音：v44/r2-v42；次数 一下 3.0 s（原 2 s）；**未处理**
### t-lsit-open-close
来源：qua；已发布语音：v44/r2-v14；次数 一下 3.0 s（原 2.5 s）；**未处理**
### t-lsit-tuck
来源：qua；已发布语音：v44/r2-v14；次数 一下 3.0 s（原 2.5 s）；**未处理**
### t-lsit-tuck-planche-switch
来源：qua；已发布语音：v44/r2-v42；次数 一下 6.0 s；**未处理**
### t-plyo-pushup
来源：qua；已发布语音：无；次数 一下 3.0 s（原无 voiceGuide）；**未处理**
### t-prone-y-raise
来源：qua；已发布语音：无；次数 一下 4.0 s（原无 voiceGuide）；**未处理**
### t-quadruped-neck-control
来源：qua；已发布语音：无；次数 一下 4.0 s（原无 voiceGuide）；**未处理**
### t-roll-chest-opener
来源：qua；已发布语音：无；计时 30 s；**未处理**
### t-roll-hamstrings
来源：qua；已发布语音：无；计时 60 s；**未处理**
### t-roll-lateral-thigh
来源：qua；已发布语音：无；计时 45 s；**未处理**
### t-roll-lats
来源：qua；已发布语音：无；计时 45 s；**未处理**
### t-roll-quads
来源：qua；已发布语音：无；计时 60 s；**未处理**
### t-roll-upper-back
来源：qua；已发布语音：无；计时 60 s；**未处理**
### t-seated-straddle-ext
来源：qua；已发布语音：v44/r2-v14；次数 一下 3.0 s（原 2.5 s）；**未处理**
### t-seated-straddle-lifts
来源：qua；已发布语音：v44/r2-v14；次数 一下 3.0 s（原 2.5 s）；**未处理**
### t-spanish-squat
来源：qua；已发布语音：无；计时 30 s；**未处理**
### t-standing-chin-tuck
来源：qua；已发布语音：无；次数 一下 4.0 s（原无 voiceGuide）；**未处理**
### t-standing-levator-stretch
来源：qua；已发布语音：无；计时 30 s；**未处理**
### t-standing-neck-extensor-stretch
来源：qua；已发布语音：无；计时 30 s；**未处理**
### t-standing-scalene-stretch
来源：qua；已发布语音：无；计时 30 s；**未处理**
### t-standing-shrug-release
来源：qua；已发布语音：无；次数 一下 4.0 s（原无 voiceGuide）；**未处理**
### t-supine-chin-tuck-head-lift
来源：qua；已发布语音：无；计时 10 s；**未处理**
### t-supine-head-rotation
来源：qua；已发布语音：无；次数 一下 5.0 s（原无 voiceGuide）；**未处理**
### t-wall-handstand-straddle-lower
来源：qua；已发布语音：v44/r2-v42；次数 一下 5.0 s（原 6.0 s）；**未处理**
### triceps-A
来源：qua；已发布语音：v44/r2-v14；次数 一下 4.0 s（原 4.3 s）；**未处理**
### w-bird-dog
来源：qua；已发布语音：v44/r2-v14；次数 一下 4.0 s（原 4.5 s）；**未处理**
### w-prone-swimmer
来源：qua；已发布语音：v44/r2-v14；次数 一下 3.5 s；**未处理**
