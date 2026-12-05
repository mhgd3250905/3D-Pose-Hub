# user-fix-r1 · 语音重录（只做文本或节拍改了的句子）

对照 rc v4 候选包（release/fitness-r1-audit @45c76028）。音频不进 git：`/workspace/work/user-fix-r1-voice/<id>/<lang>/<clip>.m4a`，明细 `<id>/result.json`，计划 `plan.json`（`plan_userfix.py` / `gen_userfix.py`，同目录副本在本文件夹）。
管线同 audit-r1（voice_fill_r2_v42.checked_clip：zh-CN-XiaoxiaoNeural +6%、en-US-JennyNeural +4%，-16 LUFS，HipLab 逐句审计 + 时间窗）。build_rc.py 解析语音时 user-fix 目录优先（来源记 `audit-r1-user-fix-r1`）。

汇总：28 个动作、66 句；zh 34（pass 34 / fail 0），en 32（pass 32 / fail 0）。

id｜句｜语言｜文本｜原因｜时长｜时间窗｜审计
---|---|---|---|---|---|---|---
glute-max-A-straight-line｜name｜zh｜热身单腿臀桥（顶到一条线）｜文本变（原「单腿臀桥（顶点一直线）」）｜2.415 s｜开场｜pass
glute-max-A-straight-line｜name｜en｜Warm-Up Single-Leg Bridge｜文本变（原「Single-Leg Bridge, Full」）｜1.579 s｜开场｜pass
h-9090-liftoff｜name｜zh｜90/90 后腿小腿抬起｜文本变（原「90/90 后腿主动抬起」）｜2.252 s｜开场｜pass
h-9090-liftoff｜name｜en｜90/90 Back-Shin Lift-Off｜文本变（原「90/90 Back-Leg Lift-Off」）｜1.788 s｜开场｜pass
h-breaking-six-step-slow｜g.rem.0｜zh｜每次只挪一只脚，踩实了再换重心｜节拍变（原 {'afterRep': 1, 'repSeconds': 6.0} → {'afterRep': 1, 'repSeconds': 12.0}）｜2.949 s｜11.282｜pass
h-breaking-six-step-slow｜g.rem.0｜en｜One foot at a time, plant it before you shift｜节拍变（原 {'afterRep': 1, 'repSeconds': 6.0} → {'afterRep': 1, 'repSeconds': 12.0}）｜2.554 s｜11.212｜pass
h-bridge-march｜g.rem.0｜zh｜屁股一直顶着，胯不往下掉｜节拍变（原 {'afterRep': 2, 'repSeconds': 6.0} → {'afterRep': 2, 'repSeconds': 4.0}）｜2.322 s｜3.236｜pass
h-bridge-march｜g.rem.0｜en｜Hips stay high the whole time｜节拍变（原 {'afterRep': 2, 'repSeconds': 6.0} → {'afterRep': 2, 'repSeconds': 4.0}）｜1.486 s｜3.236｜pass
h-bridge-march｜g.rem.1｜zh｜抬脚时胯别歪｜节拍变（原 {'afterRep': 5, 'repSeconds': 6.0} → {'afterRep': 5, 'repSeconds': 4.0}）｜1.324 s｜3.282｜pass
h-bridge-march｜g.rem.1｜en｜Don't let your hips tip｜节拍变（原 {'afterRep': 5, 'repSeconds': 6.0} → {'afterRep': 5, 'repSeconds': 4.0}）｜1.161 s｜3.073｜pass
h-doorway-bar-foot-assisted-full-pull-up｜g.rem.0｜zh｜脚只帮一点，用背把下巴拉过杠｜文本变（新增句）｜2.67 s｜4.236｜pass
h-doorway-bar-foot-assisted-full-pull-up｜g.rem.0｜en｜Feet help a little; pull with your back｜文本变（新增句）｜2.043 s｜4.236｜pass
h-doorway-bar-full-chin-up｜g.rem.0｜zh｜身体别摆，从手臂伸直开始拉｜文本变（新增句）｜2.67 s｜3.736｜pass
h-doorway-bar-full-chin-up｜g.rem.0｜en｜No swinging; start from straight arms｜文本变（新增句）｜2.183 s｜3.736｜pass
h-hamstring-bridge-walkout｜g.rem.0｜zh｜一只脚跟踩实了，另一只再走｜节拍变（原 {'afterRep': 1, 'repSeconds': 6.0} → {'afterRep': 1, 'repSeconds': 8.0}）｜2.438 s｜7.282｜pass
h-hamstring-bridge-walkout｜g.rem.0｜en｜Plant one heel before moving the other｜节拍变（原 {'afterRep': 1, 'repSeconds': 6.0} → {'afterRep': 1, 'repSeconds': 8.0}）｜1.927 s｜7.212｜pass
h-hamstring-bridge-walkout｜g.rem.1｜zh｜屁股别掉，走不动就少走一步｜节拍变（原 {'afterRep': 3, 'repSeconds': 6.0} → {'afterRep': 3, 'repSeconds': 8.0}）｜2.392 s｜7.236｜pass
h-hamstring-bridge-walkout｜g.rem.1｜en｜Keep your hips up; take fewer steps if needed｜节拍变（原 {'afterRep': 3, 'repSeconds': 6.0} → {'afterRep': 3, 'repSeconds': 8.0}）｜2.508 s｜7.143｜pass
h-prone-hand-behind-back-lift-off｜g.rem.0｜zh｜胸口贴垫，肩别往前扣｜文本变（新增句）｜2.183 s｜3.236｜pass
h-prone-hand-behind-back-lift-off｜g.rem.0｜en｜Chest down, shoulder not rolling in｜文本变（新增句）｜2.067 s｜3.143｜pass
h-seated-band-ankle-eversion｜name｜zh｜坐椅弹力带脚底外翻｜文本变（原「坐椅弹力带踝外翻」）｜1.95 s｜开场｜pass
h-seated-band-ankle-eversion｜name｜en｜Seated Band Sole Turn-Out｜文本变（原「Seated Resistance Band Ankle Eversion」）｜1.533 s｜开场｜pass
h-seated-band-ankle-eversion｜g.rem.0｜zh｜膝盖不动，只翻脚底｜文本变（新增句）｜1.95 s｜2.236｜pass
h-seated-band-ankle-eversion｜g.rem.0｜en｜Knee still, sole turns out｜文本变（新增句）｜1.765 s｜2.143｜pass
h-seated-band-hip-external-rotation｜name｜zh｜坐椅弹力带小腿向里摆｜文本变（原「坐椅弹力带髋外旋」）｜2.113 s｜开场｜pass
h-seated-band-hip-external-rotation｜name｜en｜Seated Band Shin Swing-In｜文本变（原「Seated Resistance Band Hip External Rotation」）｜1.463 s｜开场｜pass
h-seated-band-hip-external-rotation｜g.rem.0｜zh｜只摆小腿，膝盖不动｜文本变（新增句）｜1.881 s｜2.236｜pass
h-seated-band-hip-external-rotation｜g.rem.0｜en｜Shin swings, knee stays｜文本变（新增句）｜1.788 s｜2.143｜pass
h-standing-arm-extension-stretch｜g.rem.0｜zh｜上身直立不往前倒，肚子别往前挺｜节拍变（原 {'afterRep': 2, 'repSeconds': 6.0} → {'afterRep': 2, 'repSeconds': 8.0}）｜3.019 s｜7.236｜pass
h-standing-arm-extension-stretch｜g.rem.0｜en｜Stay upright, belly not pushing forward｜节拍变（原 {'afterRep': 2, 'repSeconds': 6.0} → {'afterRep': 2, 'repSeconds': 8.0}）｜2.252 s｜7.236｜pass
h-standing-wrist-extensor-stretch｜g.rem.0｜zh｜肩膀放松，手腕往下弯着就够，不硬掰｜节拍变（原 {'afterRep': 2, 'repSeconds': 6.0} → {'afterRep': 2, 'repSeconds': 8.0}）｜3.367 s｜7.236｜pass
h-standing-wrist-extensor-stretch｜g.rem.0｜en｜Shoulder relaxed, a gentle bend, no forcing｜节拍变（原 {'afterRep': 2, 'repSeconds': 6.0} → {'afterRep': 2, 'repSeconds': 8.0}）｜2.879 s｜7.236｜pass
h-suitcase-march｜g.rem.0｜zh｜两边胯一样高，抬腿时不往下掉｜文本变（新增句）｜2.763 s｜4.236｜pass
h-suitcase-march｜g.rem.0｜en｜Hips level, no dropping on the lift｜文本变（新增句）｜2.113 s｜4.236｜pass
h-suitcase-march｜g.rem.1｜zh｜身子别往哑铃那边歪｜文本变（新增句）｜1.765 s｜4.282｜pass
h-suitcase-march｜g.rem.1｜en｜Don't lean toward the weight｜文本变（新增句）｜1.3 s｜4.073｜pass
h-tabletop-fingers-out｜name｜zh｜桌面式后撑抬髋（手腕友好版）｜文本变（原「桌面式后撑抬髋（手指朝外）」）｜2.601 s｜开场｜pass
h-tabletop-fingers-out｜name｜en｜Reverse Tabletop Bridge (Wrist-Friendly)｜文本变（原「Reverse Tabletop Bridge (Fingers Out)」）｜2.299 s｜开场｜pass
h-wall-single-leg-tibialis-long-hold｜g.rem.0｜zh｜脚后跟压在地上，背贴着墙｜节拍变（原 {'afterRep': 2, 'repSeconds': 5.0} → {'afterRep': 2, 'repSeconds': 8.0}）｜2.485 s｜7.236｜pass
h-wall-single-leg-tibialis-long-hold｜g.rem.0｜en｜Heel down, back against the wall｜节拍变（原 {'afterRep': 2, 'repSeconds': 5.0} → {'afterRep': 2, 'repSeconds': 8.0}）｜1.927 s｜7.236｜pass
h-wall-single-leg-tibialis-long-hold｜g.rem.1｜zh｜脚踝前面刺疼就勾低一点｜节拍变（原 {'afterRep': 5, 'repSeconds': 5.0} → {'afterRep': 4, 'repSeconds': 8.0}）｜2.322 s｜7.282｜pass
h-wall-single-leg-tibialis-long-hold｜g.rem.1｜en｜Sharp ankle pain? Lift the toes less｜节拍变（原 {'afterRep': 5, 'repSeconds': 5.0} → {'afterRep': 4, 'repSeconds': 8.0}）｜3.019 s｜7.12｜pass
n-passive-middle-split｜g.rem.0｜zh｜体重一半在手上，人别往下掉｜节拍变（原 {'afterRep': 1, 'repSeconds': 6.0} → {'afterRep': 1, 'repSeconds': 8.0}）｜2.508 s｜7.282｜pass
n-passive-middle-split｜g.rem.0｜en｜Half your weight in your hands, no dropping｜节拍变（原 {'afterRep': 1, 'repSeconds': 6.0} → {'afterRep': 1, 'repSeconds': 8.0}）｜2.183 s｜7.212｜pass
n-thomas-test｜name｜zh｜仰卧单膝抱胸｜文本变（原「仰卧单膝抱胸（托马斯测试）」）｜1.324 s｜开场｜pass
n-thomas-test｜name｜en｜Supine Single Knee-to-Chest｜文本变（原「Supine Single Knee-to-Chest (Thomas Test)」）｜1.672 s｜开场｜pass
t-flare-side-hold｜name｜zh｜直臂侧撑抬腿定格｜文本变（原「托马斯侧撑定格」）｜1.788 s｜开场｜pass
t-planche-lean-hold｜name｜zh｜前倾支撑（手指朝外）｜文本变（原「前倾支撑」）｜1.927 s｜开场｜pass
t-planche-lean-hold｜name｜en｜Planche Lean Hold (Fingers Out)｜文本变（原「Planche Lean Hold」）｜1.881 s｜开场｜pass
t-planche-lean｜name｜zh｜俄挺前倾入门｜文本变（原「俄挺前倾」）｜1.37 s｜开场｜pass
t-planche-lean｜name｜en｜Beginner Planche Lean｜文本变（原「Planche Lean」）｜1.161 s｜开场｜pass
t-pseudo-planche-pushup｜name｜zh｜伪俄挺俯卧撑（指尖偏后）｜文本变（原「伪俄挺俯卧撑」）｜2.183 s｜开场｜pass
t-pseudo-planche-pushup｜name｜en｜Pseudo Planche Push-Up (Fingers Angled Back)｜文本变（原「Pseudo Planche Push-Up」）｜2.485 s｜开场｜pass
t-reverse-plank-hold-fingers-out｜name｜zh｜直腿后撑静态（手腕友好版）｜文本变（原「直腿后撑静态（手指朝外）」）｜2.415 s｜开场｜pass
t-reverse-plank-hold-fingers-out｜name｜en｜Reverse Plank Hold (Wrist-Friendly)｜文本变（原「Reverse Plank Hold (Fingers Out)」）｜2.02 s｜开场｜pass
t-seated-straddle-ext｜primaryCue｜zh｜两脚离地，屈膝把脚收到身前，再伸直向两边分开｜文本变（原「两脚别落地，腿伸直再往两边收回来」）｜4.83 s｜开场｜pass
t-seated-straddle-ext｜primaryCue｜en｜Feet up: tuck your knees in, then straighten your legs wide｜文本变（原「Feet stay up, straighten your legs, then bend your knees back out to the sides」）｜3.019 s｜开场｜pass
t-seated-straddle-lift-1leg｜name｜zh｜分腿坐手撑腿边抬腿｜文本变（原「分腿坐单腿抬起」）｜1.974 s｜开场｜pass
t-seated-straddle-lift-1leg｜name｜en｜Straddle Leg Lift, Hands by Leg｜文本变（原「Seated Straddle Single-Leg Lift」）｜2.206 s｜开场｜pass
t-standing-scalene-stretch｜name｜zh｜手按锁骨歪头拉前侧颈｜文本变（原「站姿歪头拉侧颈」）｜2.276 s｜开场｜pass
t-standing-scalene-stretch｜name｜en｜Collarbone-Hold Front Neck Stretch｜文本变（原「Standing Side Neck Stretch」）｜1.765 s｜开场｜pass
t-straddle-active-lift｜name｜zh｜分腿坐手放身侧抬腿｜文本变（原「分腿坐姿抬腿」）｜2.113 s｜开场｜pass
t-straddle-active-lift｜name｜en｜Straddle Leg Lift, Hands at Sides｜文本变（原「Straddle Active Leg Lift」）｜2.229 s｜开场｜pass
t-wall-leg-arc-swing｜primaryCue｜zh｜腿伸直、脚背绷直，从支撑腿前方画大弧到同一侧高处｜文本变（原「腿伸直、脚背绷直，从左前上方画大弧到右侧高处」）｜5.039 s｜开场｜pass
t-wide-side-squat-shift｜name｜zh｜宽距侧蹲（一腿伸直）左右移｜文本变（原「宽距侧蹲左右移重心」）｜2.624 s｜开场｜pass
t-wide-side-squat-shift｜name｜en｜Straight-Leg Side Squat Shift｜文本变（原「Wide Side Squat Shift」）｜1.718 s｜开场｜pass

## rc v6 追加：h-breaking-six-step-slow 一下 12 s → 10 s

对照 rc v5 包（qua/user-fix-r1 @6a49d197），计划 `plan-r6.json`（`plan_r6.py` / `gen_r6.py`）。2 句，zh 1 / en 1，全部 pass。

id｜句｜语言｜文本｜原因｜时长｜时间窗｜审计
---|---|---|---|---|---|---|---
h-breaking-six-step-slow｜g.rem.0｜zh｜每次只挪一只脚，踩实了再换重心｜节拍变（repSeconds 12.0 → 10.0）｜2.949 s｜9.282｜pass
h-breaking-six-step-slow｜g.rem.0｜en｜One foot at a time, plant it before you shift｜节拍变（repSeconds 12.0 → 10.0）｜2.554 s｜9.212｜pass
