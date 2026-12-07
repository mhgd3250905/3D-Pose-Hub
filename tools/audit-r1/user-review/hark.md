# 用户视角审核 r1 · Hark（排序后第 251–499 条，基于 45c76028）

格式：id｜问题｜建议改法｜级别。无问题的条目不列。

t-hanging-leg-raise｜难度标 2，但默认 3 组×8 次直腿悬垂举到水平、3 秒离心，多数普通用户 1 次都做不标准，与 t-hollow-rock、t-lsit-* 同为 3 档的动作比明显偏低｜difficulty 改 3；defaultDose 改 3 组×5 次（或首组提示先做屈膝版）｜P1
t-wall-leg-arc-swing｜perSide=each-side-separately，但提示写死「右腿…左前上方…扫到右侧」，换左腿那一侧文字/语音方向全反｜改成「摆动腿先抬到支撑腿前方、斜对侧上方，再画大弧扫到同侧高处」，不写左右｜P1
t-straddle-active-lift / t-seated-straddle-lift-1leg｜同为分腿坐、直腿、左右轮流抬离地几厘米，用户看是同一个动作，剂量却 3×6 停 2 秒 vs 3×4｜保留一个（建议保留 t-straddle-active-lift），另一个隐藏或并为其降阶；统一为 3 组×6 次、顶端停 2 秒｜P2
t-planche-lean / t-planche-lean-hold｜两条都是直臂俄挺前倾静撑，用户看不出区别；同难度 2 却一个 3×10 秒休 90 秒、一个 3×15 秒休 30 秒，手指方向说法也不一致｜合并保留一条：3 组×10–15 秒、休息 60 秒、手指朝外 45°；另一条隐藏｜P2
t-pseudo-planche-pushup / t-pseudo-planche-pushup-v2｜仅手指方向不同，列表里两条几乎同名同剂量｜只保留指尖朝外版（v2），或把原版改名「伪俄挺俯卧撑（手指朝前）」并在 v2 说明差别｜P2
h-tabletop / h-tabletop-fingers-out｜只差手指朝向（h-tabletop 注意事项本身已写「手腕难受就转向两边」），用户看是重复｜隐藏 fingers-out，或在名称后缀写清「手腕友好版」并互设 alternatives｜P2
t-reverse-plank-hold / t-reverse-plank-hold-fingers-out｜同上，仅手指朝向不同，剂量文字完全相同｜同上处理，只保留一条或标「手腕友好版」｜P2
n-squat-shift / t-wide-side-squat-shift｜都是两倍宽站、脚尖外转、蹲低左右移重心，用户难区分；剂量 2×6 vs 1×5｜t-wide-side-squat-shift 提示已写「伸直那条腿」，改名「宽距侧蹲（一腿伸直）左右移」以区分；n-squat-shift 明确「两膝都弯、屁股不起」；剂量统一 2×6｜P2
t-standing-neck-side-stretch / t-standing-scalene-stretch｜中文名「站姿颈侧拉伸」与「站姿歪头拉侧颈」几乎同义，用户以为重复（实际手按锁骨、下巴微抬）｜scalene 改名「手按锁骨歪头拉前侧颈」｜P2
n-thomas-test｜名称含「托马斯测试」，第 2、4 条提示在讲「看大腿离不离地、记住位置」，是检测说明不是练习提示｜改名「仰卧单膝抱胸」；第 2 条改「伸直那条腿放松，让它自然贴向地面」，删去测试判断｜P2
t-flare-side-hold｜中文名「托马斯侧撑定格」普通用户看不懂「托马斯」｜改名「直臂侧撑抬腿定格」（en 保持）｜P2
h-step-jack｜提示 3「下一次换另一只脚」与提示 4「左右各一次合起来记 1 下」计数说法冲突｜删掉「下一次」，统一为「收脚放下手，换另一只脚迈；左右各迈一次记 1 下」｜P2
n-leg-circles｜「画一圈再交叉算 1 下」中「交叉」含义不清｜改为「画一圈算 1 下，前 2 下顺时针、后 2 下逆时针」｜P2
t-seated-straddle-ext｜主提示「腿伸直再往两边收回来」看不懂动作路线（名称是收腿伸腿）｜改为「两脚离地，屈膝把脚收到身前，再伸直向两边分开」｜P2
n-passive-middle-split｜名为「被动横叉」，但每次只停 2 秒、1 组 4 次，被动拉伸几乎没时间到位｜hold 改 8–10 秒，或改 time 模式 2 组×30 秒｜P2
h-wall-single-leg-tibialis-long-hold｜名称「长停留」，但顶端只停 2 秒，与 h-tib-raise（停 0.5 秒）差别用户感受不到｜hold 改 5 秒、reps 改 6｜P2
h-standing-arm-extension-stretch｜拉伸每次只停 3 秒，刚到位就松｜hold 改 5 秒，reps 保持 5｜P2
h-standing-wrist-extensor-stretch｜每次只停 3 秒；常见错误只写「耸肩」「硬掰」两个词，不知道错在哪｜hold 改 5 秒；错误改「肩膀跟着耸起来」「手腕弯到刺疼还往下弯」｜P2
n-seated-straddle-active-fold｜轻强度主动柔韧，2×7 却休息 60 秒，与同类（30 秒）不一致｜restSeconds 改 30｜P2
h-suitcase-march｜踏步动作用 hold 计时、无节拍，语音跟不上抬腿节奏｜改 rep_alternate（go1.0 hold0.5 back1.0），每手 2 组×10 次（左右各抬一次记 1 下）｜P2
hip-flexors-B｜器材只有 band，提示里完全没说弹力带怎么套（只在注意事项提到勒脚背），用户无法摆好｜加提示「弹力带两头分别套在两只脚背上（或一头踩在支撑脚下）」；若是长带需固定点则补 door-anchor｜P2
quadriceps-B｜弹力带要「另一头固定牢」，但器材没有 door-anchor、提示没说固定在哪、多高｜requiredEquipment 加 door-anchor；提示补「带子固定在身前膝盖高度」｜P2
rotator-cuff-B｜注意事项说固定在手肘高度，器材却只有 band｜requiredEquipment 加 door-anchor｜P2
t-spanish-squat｜需要把粗弹力带固定在身前膝盖高度，器材只有 band｜requiredEquipment 加 door-anchor，提示写明「固定在膝盖高度的结实处」｜P2
h-staggered-pushup｜难度 3 与 h-archer-pushup（其进阶）同档，错位俯卧撑只是标准俯卧撑的小变式｜difficulty 改 2｜P2
t-prone-y-raise｜难度 2，而 scapular-A（俯卧 Y-T-W，含 Y）和 t-prone-t-w 都是 1｜difficulty 改 1｜P2
triceps-B｜平行杆屈膝直臂支撑难度 3，与 t-chair-support-hold（同动作椅子版）2 不一致，且远易于 t-lsit-wide（3）｜difficulty 改 2｜P2
s-frog｜静态拉伸难度 3，高于 s-pigeon（2）和 s-lizard（2）｜difficulty 改 2｜P2
t-straddle-planche｜极难动作（3×5 秒）却没有 regressions，注意事项说「退回团身版」但没链接｜regressions 加 t-tuck-planche、t-planche-lean｜P2
t-tuck-planche｜降阶只有 triceps-B（直臂支撑），缺最直接的前倾练习｜regressions 加 t-planche-lean｜P2
hip-abductors-B｜居家弹力带动作的降阶给了 hip-abductors-C（健身房器械）｜regressions 去掉 hip-abductors-C，保留 w-clamshell｜P2
h-straight-leg-table-inverted-row｜regressions 与 alternatives 都是 h-self-resisted-row，同一动作同时是降阶和替代｜从 alternatives 删除｜P2
h-supine-active-straight-leg-raise｜regressions 与 alternatives 重复 h-supine-active-hamstring-stretch｜从 alternatives 删除｜P2
h-supine-band-march｜regressions 与 alternatives 重复 o-supported-march（且站姿踏步并不是仰卧带阻提膝的降阶）｜regressions 改 h-supine-toe-tap，alternatives 删除 o-supported-march｜P2
h-supine-overhead-arm-raise｜progressions 与 alternatives 重复 h-wall-angel｜从 alternatives 删除｜P2
h-supine-straddle-upper-back-shift｜regressions 与 alternatives 重复 t-supine-straddle-open-close｜从 alternatives 删除｜P2
h-supine-toe-reach-crunch｜regressions 与 alternatives 重复 h-crunch｜从 alternatives 删除｜P2
h-tall-kneeling-overhead-reach｜progressions 与 alternatives 重复 h-half-kneeling-overhead-reach｜从 alternatives 删除｜P2
h-wall-half-kneeling-thoracic-sweep｜regressions 与 alternatives 重复 h-open-book｜从 alternatives 删除｜P2
h-wall-single-leg-tibialis-long-hold｜regressions 与 alternatives 重复 h-tib-raise｜从 alternatives 删除｜P2
t-hollow-flutter-kick｜regressions 与 alternatives 重复 abs-A｜从 alternatives 删除｜P2
t-hollow-rock｜regressions 与 alternatives 重复 abs-A｜从 alternatives 删除｜P2
release-text 共 48 条（t-9090-back-knee-lift、t-9090-hip-switch-planted、t-chair-support-hold、t-elevated-pike-hold、t-floor-tuck-hold、t-forearm-side-plank、t-frog-stand、t-hanging-leg-raise、t-high-plank-back-kick、t-kneeling-fist-plank、t-kneeling-scap-pushup、t-kneeling-wrist-flexor-stretch、t-kneeling-wrist-pushup、t-neck-wrist-finger-wakeup、t-pbar-support-swing、t-pike-hold、t-planche-lean、t-planche-lean-hold、t-prone-straight-leg-raise、t-prone-t-w、t-pseudo-planche-pushup、t-pseudo-planche-pushup-v2、t-pushup-plus、t-quadruped-backhand-press、t-quadruped-straight-leg-raise、t-quadruped-wrist-circle、t-quadruped-wrist-shift、t-reverse-plank-hold、t-reverse-plank-hold-fingers-out、t-seated-forearm-rotation、t-seated-shoulder-ext-slide、t-self-resisted-wrist-extension、t-self-resisted-wrist-flexion、t-side-lying-straight-leg-abduction、t-standing-clasp-chest-opener、t-standing-neck-side-stretch、t-standing-straddle-hands-floor、t-standing-wrist-flexor-stretch、t-step-jack-arm-circles、t-straddle-active-lift、t-straddle-planche、t-straight-arm-side-plank-switch、t-supine-straddle-open-close、t-tuck-lsit-hold、t-wall-handstand-hold、t-wall-handstand-shift、t-wall-leg-arc-swing、t-wide-side-squat-shift 中除 t-frog-stand、t-kneeling-fist-plank 外均为 3 错误+1 注意）｜与库内「2 常见错误 + 2 注意事项」格式不一致，用户在同一 App 里看到两种卡片结构｜按 STYLE r3 重写为 2+2：保留最常见的 2 条错误，第 3 条并入注意事项（t-frog-stand 3+3、t-kneeling-fist-plank 3+2 同样收为 2+2）｜P2
