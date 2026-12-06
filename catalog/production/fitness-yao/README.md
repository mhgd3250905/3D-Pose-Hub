# fitness-yao：B站「刀刻特Yao」动作（hark/fitness-yao）

Hark 沙盒草稿：只出低分辨率预览（推荐机位 + 4 个检查视角），只推分支 hark/fitness-yao；不渲正式成片、不上传 R2、不切指针、不合 main。来源与判重：/workspace/work/posehub-fitness/candidates-yao-w1.md（视频 #1–112）。

## Hark wt-a（3 个）

| id | 中文名 | 状态 | coverFrame |
|---|---|---|---|
| h-chair-feet-side-plank-hip-dip | 双脚搭椅侧桥上顶 | 预览通过（第 1 轮） | 0 |
| h-prone-forearm-wiper | 俯卧屈肘前臂左右摆 | 预览通过（第 1 轮） | 60 |
| h-side-lying-elbow-push-reach | 侧卧肘撑推起开臂 | 预览通过（第 2 轮） | 150 |

### 检测记录（Hark 沙盒 check-w：check-b3 测量副本，多记椅面范围内各部位最低点；30 fps）
- h-chair-feet-side-plank-hip-dip（candidates-yao-w1 #1，云上摆尾 / 云上侧腰）：5 s 一下（顶端 0.4、下沉 2.2、低处 0.4、顶起 1.2、顶端 0.8；逐帧 76 帧）。左侧在下、左前臂撑垫，双腿伸直叠放，左脚外侧搭椅面（椅面 0.42 m，靠背在脚外侧），右手叉胯。求解 px / py / h0：左肘钉垫、左踝在椅面上高度与前后位置都钉住；下沉 = 双腿绕各自胯关节在身体正面平面转 −22°、腰向上侧弯 18°。骨盆高 顶端 0.502 m → 低处 0.332 m（下沉 170 mm），低处离垫最近 161.2 mm（torso）；左肘 95.1–96.1°、膝 173.1–173.3°；左脚—椅面 0.8–1.4 mm，小腿离椅面边 ≥ 14.7 mm；左脚漂移 0 mm、左手漂移 0.1 mm；自检最近 -16.4 mm（shinL|shinR，f90）；求解警告 0 帧；首尾差 0 mm。allowContact thighL|thighR、shinL|shinR、footL|footR（双腿叠放）。剂量每侧 3×8、休 45 s，rep_hold 2.2+0.4+1.2+0.8 s，难度 3，器械 chair + mat。偏离：上手叉胯（研究表写放胸前），未做可选的上臂后摆。
- h-prone-forearm-wiper（#4，云上雨刷）：8 s 一圈（中间 0.4、向左 1.6、停 0.4、经中间向右 3.2、停 0.4、回中间 1.6、0.4；逐帧 121 帧）。身体同 t-prone-t-w（脚踝点上移 5 mm 去掉腿长限制警告）；双肘钉在肩外侧垫上，手腕在以肘为圆心的圆上同向转 ±35°，手心朝下贴垫；肘 54.6–112.7°；肘漂移 0.3 mm；前臂 / 手离垫最近 0.1 / 7.2 mm；头离垫 ≥ 66.1 mm；自检最近 +49.2 mm（shinR|thighL，f0）；求解警告 0 帧；首尾差 1.3 mm。剂量 2×10、休 30 s，rep_alternate 1.6+0.4+1.6 s，难度 1，器械 mat。
- h-side-lying-elbow-push-reach（#7，云中掏 / 云上掏）：10 s 一下（静 0.4、推起+前伸 1.4、停 0.4、向上向后打开 2.4、停 1.0、回程 2.6、放松 1.2、静 0.6；逐帧 151 帧）。左侧在下、左肘撑垫、双膝屈曲叠放、左胯贴垫；chest.body 18° + 腰侧弯 c0 求解（左肘高度钉在垫上）；推起 = 左肩在胸口坐标向垫子方向移 35 mm（v5.scapulaShift，左臂 pole 随推起向脚一侧移 0.05 m 抵消肘滑动），胸口抬高 16 mm；上手 28°→38°→−90°→−150°，胸口转开 30°；左肘 106.2–115.7°；左肘漂移 1.0 mm、左手漂移 0 mm；右手离垫最近 268.2 mm；自检最近 +25.1 mm（shinR|thighL，f0）；求解警告 0 帧；首尾差 0 mm。剂量每侧 2×8、休 30 s，rep_hold 3.0+1.0+3.0 s，难度 2，器械 mat。偏离：头不单独转（随胸口转开）。

### 查重（开工前，含远端分支）
判重依据 candidates-yao-w1（origin/main + 全部远端分支 drill-anim/specs 文件名 1761 个 id，12-04 之后新增 id 中文名）。三条 0 命中：
- h-chair-feet-side-plank-hip-dip：最近 h-side-plank-hip-dip / t-forearm-side-plank（脚在地面）、h-side-plank-crunch（肘膝收）。
- h-prone-forearm-wiper：最近 h-side-er（侧卧单臂向外转）、t-prone-t-w / h-prone-reverse-snow-angel（手臂离地或沿地画弧），n-windshield 是仰卧双腿。
- h-side-lying-elbow-push-reach：最近 h-open-book（完全侧躺、无撑起）、h-side-plank-reach-through-straight（胯离地、手穿身下）。

## Hark wt-d（3 个，candidates-yao-w2）

工作副本 wt-d 从 fitness-r14-final 开出，推 hark/fitness-yao。来源与判重：/workspace/work/posehub-fitness/candidates-yao-w2.md（#1–#3）。

| id | 中文名 | 状态 |
|---|---|---|
| h-bent-knee-backward-walk | 屈膝倒走 | 预览通过（第 1 轮） |
| h-wall-neck-bridge-hold | 靠墙后脑撑 | 预览通过（第 2 轮终检） |
| h-kneeling-feet-out-sit-back | 跪姿分脚后坐 | 预览通过（第 3 轮） |

### 检测记录（沙盒 check-b3 测量副本，30 fps 每 3 帧取 1 帧）
- h-bent-knee-backward-walk：9 s 一圈（静 0.3、向后 4 步、停到 4.5 s、向前 4 步走回；采样 90 帧）。闭式、无求解：骨盆高度全程 0.800 m 不起伏，膝 89.7–129.4°；双脚 floor 模式，每段落地期脚踝漂移 0.0 mm，脚—地面最低 0.0 mm；自检最近 +84.6 mm（shinL|thighR）；求解警告 0 帧；首尾帧关节差 0.0 mm。剂量：4×10、休 45 s，无器械。
- h-wall-neck-bridge-hold：10 s 一圈（站 0.5、整体后倾 1.6、保持 5.4、回 1.6、站 0.9；采样 100 帧）。闭式、无求解：站立身体绕脚踝连线整体后倾 13°（膝 175.3–176.0°），后脑—毛巾面最近 −1.5 mm（轻压毛巾），身体其余部位离墙 ≥ 72.6 mm；双脚漂移 0.0 mm，脚—地面 0.0 mm；自检（双臂抱胸接触按 allowContact 放行）最近 +56.5 mm（shinR|thighL）；求解警告 0 帧；首尾帧关节差 0.0 mm。剂量：3×20 s、休 30 s，器械 wall、towel。
- h-kneeling-feet-out-sit-back：10 s 两下（每下静 0.4、下坐 1.8、坐书上停 1.3、起 1.3、静 0.2；采样 100 帧）。闭式、无求解：膝为固定点，小腿向外分 30°、脚背贴地，膝 35.9–92.5°；两本书叠高 7.8 cm（每本 3.9 cm）：大腿后侧—书面最近 +0.2 mm（坐稳不穿），臀部离书面 44 mm；脚—垫面最低 −1.1 mm，膝/脚漂移 0.0 mm；自检最近 +43.4 mm（shinL|thighR）；求解警告 0 帧；首尾帧关节差 0.0 mm。剂量：4×10、休 45 s，器械 mat（加两本书）。前两轮问题：书高 10 cm 时大腿压入书面 6 mm、书高 11.8 cm 后移时压入 40 mm；第 3 轮书改为每本 3.9 cm（叠高 7.8 cm），压入消除。

预览：每个动作 4 相位 × 推荐机位 + 3 个检查视角 contact sheet（240 px，沙盒 /workspace/work/posehub-fitness/yao-review/），不入 Git。

<!-- hark-yao-c -->
## Hark 第三路（hark-yao-c，2026-12-07）

工作副本 wt-c 先从 origin/qua/fitness-r14 @4ebd3076 开出，提交时改基于 origin/fitness-r14-final @9529dd13，推 hark/fitness-yao。查重：main 与全部远端分支 drill-anim/specs 文件名（1803 个）+ /workspace/work/yao/all-ids-current.tsv 中文名；三个 id 0 命中（最近见各条 review.flags）。

| id | 中文名 | 状态 | coverFrame |
|---|---|---|---|
| h-wall-split-arm-slide | 贴墙一臂上滑一臂下压 | 预览通过（第 3 轮） | 75（2.5 s，右臂最高、左手最低） |
| h-table-palm-lean-heel-raise | 扶桌压掌踮脚前倾 | 预览通过（第 2 轮终检） | 60（2.0 s，踮到最高、前压最深） |
| h-chair-heels-reverse-plank | 脚跟搭椅反向平板 | 预览通过（第 3 轮） | 90（3.0 s，顶端成一线） |

### 检测记录（沙盒 check-b3 测量副本，30 fps 每 3 帧取 1 帧（stride 3））
- h-wall-split-arm-slide：6 s 一下（静 0.5、上推下压 2.0、停 1.0、回 2.0、静 0.5；采样 60 帧）。闭式摆位、无求解：背靠墙站（墙面 z −0.17 m，在身后），骨盆、上身、双脚全程不动（膝 176.4°）；双手腕在墙前 30 mm 的平面上直线滑动、手掌朝墙：右手从头上方（肘 92°）滑到手臂伸长（肘 178°），左手从胯后侧（肘 127°）往下往外压到伸直（肘 178°）；手掌—墙面最近 +0.2 mm（负 = 压入），前臂离墙 ≥ 9 mm，身体其余部位离墙 ≥ 57 mm；自检最近 +65.3 mm（shinR|thighL）；求解警告 0 帧；首尾帧关节差 0.0 mm。剂量：每侧 2×8、休 30 s，器械 wall，rep_hold 2.0+1.0+2.0 s，each-side-separately，startingSide right。判断：原视频机位侧对/背对不清，按「下手在胯后侧贴墙」判为背对墙。第 1 轮问题（膝 164°、顶端肘 157°）已改：第 2 轮把骨盆抬到 0.968 后腿长到极限、左手够不到（求解提示 60 帧），第 3 轮骨盆 0.9575、终点手位按伸直手臂长度重算（右 [−0.2957, 1.8193]、左 [0.2595, 0.9021]），提示 0 帧，停顿相位双肘 178°/178°。
- h-table-palm-lean-heel-raise：6 s 一下（静 0.5、踮起前压 1.5、停 1.0、落回 2.0、静 1.0；采样 60 帧）。桌 = 无靠背椅道具（高 0.76 m、宽 0.90、深 0.52），双手腕固定在桌沿内 3 cm（漂移 0.0 mm），指尖朝前；双脚 floor 模式绕前脚掌转 0→26°（脚踝前移 0.18(1−cos)，前脚尖漂移 9.9 mm），脚踝升高 89 mm；上身前倾 34→38°，骨盆高度/前后求解（vars py、pz；约束双臂 172°、双腿 173→176°），求解警告 0 帧；肘 172.2–172.5°、膝 172.8–175.3°；肩在手腕后方 34–175 mm（往前压 141 mm 到接近手腕正上方）；手掌—桌面 2.2–2.2 mm，脚—地面最低 -0.1 mm；自检最近 +103.0 mm（forearmR|torso）；首尾帧关节差 0.0 mm。剂量：3×10、休 30 s，器械 table，rep_hold 1.5+1.0+2.0 s。
- h-chair-heels-reverse-plank：6 s 一下（低 0.5、上 1.5、停 2.0、下 1.5、低 0.5；采样 60 帧）。写法同 h-reverse-tabletop-hip-lift（闭式、无求解）：顶端上身水平、双臂竖直在肩下（肘 176.5°），双腿伸直（膝 175.9–176.4°）；胯沿以脚踝为圆心的圆弧下到低位（骨盆 y 0.150 m），上身倾角按伸直手臂长度反解；脚随小腿转（脚尖朝上、放松 25°），脚跟在椅面上滚动，脚踝随腿角升高 0→16 mm 让脚跟贴住椅面：脚跟—椅面 -2.7–0.4 mm，小腿不进椅面（无）；臀部低位离地 30.2 mm，手掌—地面 0.9–1.4 mm；顶端肩—胯—脚踝夹角（侧面）179.5°；手腕漂移 0.2 mm，脚踝按设计升高 16.8 mm；自检最近 +52.6 mm（shinR|thighL）；求解警告 0 帧；首尾帧关节差 0.0 mm。剂量：3×8、休 60 s，器械 chair，rep_hold 1.5+2.0+1.5 s。第 1 轮问题（低位脚跟压入椅面 24 mm、小腿压过椅面前沿 28 mm）已改：椅子前移到前沿在脚踝后 1 cm，脚踝随腿角升高。

预览：每个动作 4 相位 × 4 视角 + 推荐机位 contact sheet（240 px，沙盒 /workspace/work/yao/c/sheets/），不入 Git。
<!-- /hark-yao-c -->
