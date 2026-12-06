# fitness-r14 · Pose-Hub 健身动作 r14（Hark 份，第一批～第十五批，沙盒草稿，2026-12-06）

Hark 沙盒草稿：只出低分辨率预览（480px / 10 fps），只推分支，未上传 R2、未切指针、未合 main。人体 `training-human-v3-armfix/0.1.0-r2`，V5 外观。
未改 `drill-anim/models/current-approved-look.json` pinnedSources、`drill-anim/page/props.js` 与检查工具。配方 `reviewed/releaseEligible=false`。候选来源 `candidates-r14.md`。
每条交付：spec + recipe + v3-text（STYLE r3）+ ai-tags；family 已登记进 `tools/ai-tags/validate.py` CANDIDATE_FAMILIES。语音包（Edge zh-CN-XiaoxiaoNeural +6% / en-US-JennyNeural +4%，technical-passed）不入 Git，在沙盒 `/workspace/work/posehub-fitness/r14/voice-out/packages/<id>/`。

| id | 中文名 | 状态 | coverFrame |
|---|---|---|---|
| h-sit-up | 仰卧起坐（屈膝） | 预览通过 | 60（2.0 s，坐直顶点） |
| h-db-suitcase-deadlift | 单手哑铃侧提硬拉 | 预览通过（见下注） | 63（2.1 s，触地底部） |
| h-plank-jack | 平板开合跳 | 预览通过 | 18（0.6 s，双脚跳开） |
| h-side-plank-hip-dip | 屈膝侧平板臀部下沉上抬 | 第二批，预览通过（第 1 轮） | 57（1.9 s，沉到底） |
| h-db-plank-drag | 哑铃平板拖拽（单手往返变体） | 第三批，预览通过（第 2 轮） | 45（1.5 s，拖到左侧） |
| h-burpee | 波比跳（不含俯卧撑） | 第三批，预览通过（第 1 轮） | 51（1.7 s，高平板） |
| h-prone-w-raise | 俯卧 W 字上提 | 第三批，预览通过（第 1 轮） | 60（2.0 s，顶端停） |
| h-supine-scissor-kick | 仰卧剪刀腿 | 第四批，预览通过（第 3 轮） | 75（2.5 s，左腿在上交叉） |
| h-cross-jack | 交叉开合跳 | 第四批，预览通过（第 3 轮） | 44（1.47 s，右脚在前交叉落地） |
| h-jump-lunge | 弓步跳 | 第五批，预览通过（第 3 轮） | 16（0.53 s，起跳双腿伸直） |
| h-pop-squat | 开合深蹲跳 | 第五批，预览通过（第 2 轮） | 36（1.2 s，宽距深蹲底） |
| h-standing-side-crunch | 站姿侧屈提膝 | 第五批，预览通过（第 3 轮） | 45（1.5 s，侧屈到底、肘膝最近） |
| h-pyramid-pose | 加强侧伸展式（金字塔式） | 第六批，预览通过（第 2 轮） | 60（2.0 s，静止保持） |
| h-half-moon-pose | 半月式 | 第七批，预览通过（第 2 轮） | 60（2.0 s，静止保持） |
| h-dancer-pose | 舞王式 | 第七批，预览通过（第 3 轮；手为「扶住脚踝内侧」，见检测记录） | 60（2.0 s，静止保持） |
| h-lateral-shuffle | 侧向滑步 | 第七批，预览通过（第 3 轮） | 9（0.3 s，右脚外跨） |
| h-bow-pose | 弓式 | 第八批，预览通过（第 2 轮；手为「扶住脚踝外侧」） | 60（2.0 s，静止保持） |
| h-fish-pose | 鱼式（肘撑版） | 第八批，预览通过（第 2 轮；**偏离派单：头不着地**，见检测记录与 flags） | 60（2.0 s，静止保持） |
| h-jump-rope-sim | 模拟跳绳（无绳） | 第九批，预览通过（第 3 轮；**偏离派单：一下=两跳、3×15**，见检测记录与 flags） | 12（0.4 s，腾空最高） |
| h-squat-pulse | 深蹲脉冲 | 第九批，预览通过（第 2 轮；无伸直相位） | 0（0.0 s，底部大腿约平行） |
| h-standing-back-extension | 站姿双手扶腰后仰 | 第十批，预览通过（第 2 轮；前臂登记 allowContact，见检测记录与 flags） | 60（2.0 s，后仰停留） |
| h-tree-pose | 树式 | 第十批，预览通过（第 1 轮；双手上举、掌心相对） | 60（2.0 s，静止保持） |
| h-revolved-triangle | 扭转三角式（扶砖） | 第十批，预览通过（第 1 轮；扶砖手臂外偏 21°，见检测记录） | 60（2.0 s，静止保持） |
| h-dolphin-pose | 海豚式 | 第十一批，预览通过（第 3 轮） | 60（2.0 s，静止保持） |
| h-prone-frog-heel-lift | 俯卧蛙腿抬膝 | 第十一批，预览通过（第 1 轮；**偏离派单：额头枕手背而非前臂**，见检测记录与 flags） | 45（1.5 s，顶端停） |
| h-standing-split | 站立劈叉（扶砖） | 第十一批，预览通过（第 1 轮） | 60（2.0 s，静止保持） |
| h-supine-pelvic-tilt | 仰卧下背贴垫 | 第十二批，预览通过（第 2 轮；**偏离派单：中文名不用「骨盆后倾」；动作幅度很小、臀部最下缘微离约 1.3 cm**，见检测记录与 flags） | 90（3.0 s，后倾停留） |
| h-tuck-front-lever | 单杠团身前水平 | 第十二批，预览通过（第 2 轮；第 1 轮姿态已过，推荐机位 pad 0.4→0.12 放大后重出） | 120（4.0 s，前水平保持） |
| h-side-lying-double-leg-lift | 侧卧双腿并拢侧抬 | 第十三批，预览通过（第 2 轮；第 1 轮配方漏了垫子/手型，补上后重出；**偏离派单：用前臂撑，未做伸直下臂垫头**，见检测记录与 flags） | 57（1.9 s，顶端停） |
| h-star-jump | 星形跳 | 第十三批，预览通过（第 1 轮） | 25（0.84 s，空中 X 形） |
| h-lateral-line-hop | 双脚左右跳线 | 第十三批，预览通过（第 1 轮） | 11（0.37 s，向左腾空） |
| h-downdog-calf-pedal | 下犬交替踩脚跟 | 第十四批，预览通过（第 1 轮；**偏离派单：每次 1.5 s（非约 1 s）、压脚跟侧脚跟不落地**，见检测记录与 flags） | 45（1.5 s，右膝弯、左脚跟下压） |
| h-squat-side-leg-raise | 深蹲接侧抬腿 | 第十四批，预览通过（第 1 轮） | 70（2.33 s，右腿侧抬到顶） |
| h-db-squat-curl | 哑铃深蹲接弯举 | 第十五批，预览通过（第 1 轮） | 101（3.37 s，站直弯举到顶） |
| h-lateral-lunge-knee-drive | 侧弓步接提膝 | 第二路（hark-r29），预览通过（第 1 轮） | 114（3.8 s，右膝抬到胯高、左脚单脚站） |
| h-single-leg-rdl-knee-drive | 单腿前倾接提膝 | 第二路（hark-r31），预览通过（第 1 轮） | 57（1.9 s，右腿后伸、上身接近水平） |
| h-db-sit-up-press | 哑铃仰卧起坐接推举 | 第二路（hark-r39），预览通过（第 1 轮） | 105（3.5 s，坐直、哑铃推到头顶） |
| h-towel-isometric-press | 坐椅压毛巾静力推举 | 第二路（hark-r40），预览通过（第 1 轮） | 150（5.0 s，推住、毛巾拉直） |
| h-db-bent-press | 哑铃侧弯推举 | 第二路（hark-r41），预览通过（第 2 轮） | 114（3.8 s，底部手臂锁直） |
| h-two-chair-bridge-leg-lift | 双椅仰卧挺身单腿上抬 | 第二路（hark-r41b，B站刀刻特Yao），预览通过（第 1 轮） | 84（2.8 s，右腿抬到顶） |
| h-wall-elbow-abduction-hold | 侧墙屈肘外推静撑 | r14j（hark-wallabd），预览通过（第 1 轮） | 90（3.0 s，推住） |

## 检测记录（check-b3，30 fps 采样）
- h-sit-up：8 s 两下；上身先卷后屈髋坐到约 80°；躯体最低点 −0.3～+12 mm（坐起中段屁股最多离垫约 12 mm）；交叉抱胸的前臂/上臂与大腿网格不穿模（最近 −6 mm 间隙）；首尾帧一致；无求解警告。
- h-db-suitcase-deadlift：8 s 两下，右手；右肘全程 173–174°（≥172）；底部膝 62.5°、前倾 66°；铃片最低离地 6 mm、拳头最低 1 mm（视觉为碰地）；手臂与大腿/小腿网格不穿模；双脚无滑移；首尾帧一致；无求解警告。
  注：Hub 固定握铃手型带的哑铃片半径只有约 4 cm，比拳头在把手下方的深度略浅，真正铃片贴地会让指节入地，故底部停在拳头贴地、铃片离地约 6 mm。
- h-plank-jack：4 s 四下；双肘 174°、双膝 175°；骨盆高度全程不变；跳开离地约 3 cm；着地帧脚滑移 ≤1 mm；首尾帧一致。
  **r14fix（12-06，渲染机 R2 首尾跳变 1.07）**：每下相位整体提前 0.05 s（0.1 并 / 0.35 跳开 / 0.15 开 / 0.35 跳回 / 0.05 并，时长与节奏不变），循环最后一帧落在并脚停留段，与首帧一致：f119→f0 关节最大位移 0.01 mm（原 14.9 mm，落地中脚离地 14 mm）；逐帧 121 帧无求解警告，双手 0 mm 漂移，肘 174°、膝 175°。
（手、脚 −4～−6 mm 为垫子 6 mm 厚度的测量基准差，与以往有垫动作一致。）
- h-db-plank-drag（第三批，单手往返变体，开哥 12-06 批准）：6 s 两下，右手拖、左手撑。直臂高位平板（h-plank-jack 骨架，两脚 ±17 cm 稍宽），骨盆与躯干全程固定（不转不塌，躯干最低 262 mm 恒定）；右手勾握哑铃把手（手腕在把手内侧，握轴预倾斜把 Hub 固定握铃手的哑铃校平），哑铃从右侧 z −0.38 m 经胸口下方拖到左侧 z +0.01 m 再拖回，全程跟随这只手、不换手；两端铃片离垫 2.5/3.3 mm（视觉贴地）、拳头最低 14 mm（不入垫）；撑地左臂 175°、双膝 175°；拖动右臂 107–143°（过肩膀正下方最弯）；右前臂与躯干最近间隙 0.5 mm（无穿模）；左手、双脚 0 mm 滑移；首尾帧一致；无求解警告。第 1 轮（掌心朝外直握）拳头低过铃片入垫约 3 cm、拖到左侧够不着，第 2 轮改勾握 30°、收短拖动终点、外撇肘极向后通过。配方 hands 沿用 h-db-suitcase-deadlift / h-db-windmill 写法（双侧 dumbbell-grasp，左侧固定哑铃 fixedDumbbellsHidden 隐藏，v5.hubGraspHands 只开右手，左手 v5r2 平掌撑地）；渲染机出图时需确认左手显示为平掌而非握拳。
- h-burpee（第三批）：5 s 一下。站立→下蹲双手撑地→双脚同时向后跳成直臂高平板（不含俯卧撑）→跳回→起身向上跳、双手沿体侧前方弧线举过头→屈膝落地缓冲→站立（骨架取 h-step-back-squat-thrust，起跳曲线取 t-squat-jump）。高平板肘 178°、膝 175°；腾空最高点膝 172–173°、举手肘 172–173°，离地约 10 cm；撑地双手 0 mm 滑移；站姿两脚宽度与朝向固定（不随下蹲滑动）；蹬地踮脚时脚尖水平移动 19.5 mm（前脚掌支点转动，同 t-squat-jump 机制）；首尾帧一致；仅 1 帧手掌落地前的伸手限幅提示（f27，沿用模板）。
  **r14fix（12-06，渲染机 R2 f25–28 手腕超限）**：下蹲到底提前到 0.88 s（原 1.0 s，其余节奏不变），手掌 0.95 s 落地时肩已够低：f25–28「手腕已限制在原始手臂能够到达的位置」/躯干限制告警消失（逐帧 151 帧 0 告警），该段腕背伸 46–56°（原 68–72°），手掌平贴（手最低 1.2/2.1 mm），撑地期双手 0 mm 漂移；首尾 0 mm。下蹲段大臂—大腿胶囊读数最近 −12.3 mm（f21），与起身段原有 −13.1 mm（f78，未改）同级。
- h-prone-w-raise（第三批）：8 s 两下。W 手型取 t-prone-t-w 的 W 半段（屈肘 90°、大臂离身 45°、前臂外旋），肩胛后收 14 mm，胸口微抬（腰段后伸 6→11°），手最高离垫约 17 cm、头最高约 10 cm，躯干最低 1.8 mm（腹部贴垫）；首尾帧一致。双膝 180°（直腿俯卧）。求解提示「脚踝按真实腿长限制」与选区自检 shinR|thighL 48.5 mm 均与已发布 t-prone-t-w 完全相同（同一俯卧腿型，测量伪影），未改。
  **r14fix（12-06，渲染机 R2 脚踝求解告警）**：两踝目标向髋移 4 mm（髋—踝 829.5→825.6 mm，小于大腿+小腿 826.5 mm），逐帧 241 帧求解告警 0（原每帧「脚踝按真实腿长限制」）；膝 173.9°（直腿，原被拉到 180°），脚背贴垫：脚最低 +1.8/+2.0 mm、小腿 +6.7 mm（不穿垫），双脚 0 mm 漂移；首尾 0 mm。
- h-side-plank-hip-dip（第二批）：8 s 两下，左侧在下。屈膝短杠杆（重试 12-04 直腿版）：顶点姿势即库内 h-short-side-plank-lfx1；闭式解算——左肩固定在原世界点（撑地前臂/手肘/手掌全程 0 mm 漂移），下侧膝盖固定在原世界点（髋-膝距离=大腿长，二分求腰侧屈），下侧踝世界固定，上侧腿保持叠放。骨盆下沉 101 mm（305→204 mm）；最低点躯干离垫 49 mm；上侧大腿与下侧小腿最近间隙 2.9 mm（无穿模）；下侧小腿网格最低 −10.4 mm（垫 6 mm，比垫面低约 4 mm，沿用 h-short-side-plank 原姿势，顶点帧与其一致）；双膝屈 86–88°、撑地肘 82°（前臂撑，无伸直相位）；首尾帧一致；无求解警告。与 h-short-side-plank（静态停留）区别在髋部上下动态。
  **r14fix（12-06，渲染机 R2 下侧小腿入垫约 4.4 mm）**：两腿（下侧膝/踝固定点与叠放的上侧腿）整体上抬 6 mm：下侧小腿网格最低 −4.2 mm（检查工具以垫面 6 mm 为基准，即离地面 +1.8 mm，原 −10.4），撑地前臂/肘、下侧膝、下侧踝全程 0 mm 漂移；上侧大腿—下侧小腿最近 2.6 mm；逐帧 241 帧无求解警告；首尾 0 mm。

- h-supine-scissor-kick（第四批）：5 s 两下（左上交叉＋右上交叉算 1 下，交替）。仰卧，骨盆后倾 8°、腰段 6° 让下背贴垫（躯干最低 −3.3 mm，垫 6 mm 基准差），头肩在垫上，双掌平放体侧 0 mm 漂移；双膝 175.8–176.6°；腿抬高 8–22°，脚踝离地 199–395 mm（打开时约 300 mm；脚底最低 126 mm）；打开时双脚各外开约 14.5°（踝 ±274 mm），合拢时各越过中线约 2.3 cm、上下错开交叉；两腿网格最近间隙 4.6 mm（无穿模）；周期函数首尾一致；无求解警告。第 1 轮交叉 8° 时小腿与大腿穿模 −18.7 mm；第 2 轮双脚只到中线、看不出交叉；第 3 轮加大上下错开（±7°）后通过。
- h-cross-jack（第四批）：6 s 两下（左前合拢＋右前合拢算 1 下，交替）；跳法取 h-jumping-jack（每拍 0.75 s 一跳，离地最高约 6.7 cm，落地屈膝 142°、腾空 173.6°）。打开：双臂伸直侧平举略高于肩、双脚约 0.31 m 外；合拢：双臂伸直胸前交叉（掌心朝下，前脚同侧手臂在上），双脚前后交叉（前脚前 7.5 cm、后脚后 13.5 cm、各越过中线 1.5 cm）；双肘 172.6–173°；前臂交叉最近间隙 1.0 mm；双腿无穿模（后脚膝盖外撇从前脚小腿后面过）；首尾帧一致；无求解警告。第 1 轮双腿交叉穿模 −52 mm 且起跳脚踝超限，第 2 轮 −35 mm，第 3 轮改前后错开与后膝外撇后通过。

- h-jump-lunge（第五批）：6 s 四跳＝两下（右前→左前→右前，左右各一次算 1 下，交替）。弓步取 h-reverse-lunge-r5 底部、整体平移到骨盆下方，前脚再前移 5 cm；底部前膝 78–83°、后膝约 70°，后小腿最低离地 67 mm（不碰地）；蹬起到双腿伸直离地（膝 172.9–173.3°，前脚跟抬起），空中换腿收膝约 128°，前脚掌落地顺势蹲到另一侧弓步；支撑阶段前脚掌（脚趾关节）0 mm 滑移；手叉腰，前臂与躯干最近 +34 mm；首尾帧一致；无求解警告。脚离地高度由「腿不超过 173.5°」闭式算出，所用踝高按本模型实测踝高表（俯角 0–60°）。第 1 轮：叉腰手 touch 贴合求解让检测页崩溃（去掉 touch，手位不变），起跳膝只到 143–149°、底部太深；第 2 轮：踝高估算偏低、腿被拉直到 180° 并触发「脚踝按真实腿长限制」；第 3 轮改实测踝高表与脚趾关节固定后通过。
  **r14fix（12-06，渲染机 R2 首尾跳变 5.14）**：脚俯角曲线 pitchA/pitchB 在每跳末尾保持末值（原 keys() 在每跳 1.25–1.5 s 底部停留段回绕到首值，两脚俯角互换，每次换跳与循环接缝处跳变约 175 mm）；f179→f0 关节最大位移 0 mm，逐帧 181 帧无求解警告，相邻帧最大位移只在腾空换腿段（129 mm）。
- h-pop-squat（第五批）：5 s 两下（跳开＋跳回算 1 下）。并脚站（双脚中心相距 13 cm）膝 173.4°、双臂下垂；小蹲摆臂后前脚掌蹬地双腿伸直离地（并脚起跳膝 173.0–173.3°），空中分腿，落成宽距（双脚中心相距 60 cm、脚尖外开 25°）蹲到底：膝 76.7°、大腿接近水平、上身前倾 24°，双臂伸直前举到肩高（肘 172.0–173.1°）；宽距起跳膝 173.1°；脚趾关节支撑时 0 mm 滑移；两腿最近 +33 mm；首尾帧一致；无求解警告。第 1 轮双臂在深蹲里外展约 30° 显得张开、并脚起跳膝只有 158°；第 2 轮手臂外展随前举收到 3°、并脚起跳骨盆提高后通过。
- h-standing-side-crunch（第五批）：6 s 两下，示范右侧（单侧分开做）。双手抱在脑后、手肘张开；右膝屈约 105° 向外上提到约髋高（膝高 1.00 m，屈髋 95°、绕竖轴向外打开 75°），右髋上提 10°，躯干向右侧屈（腰段 52°、净约 42°，不转身），右肘向下靠近右膝（肘、膝关节中心最近 284 mm）；左腿支撑膝全程 176.8°（骨盆高度按支撑腿闭式求解），左脚 0 mm 滑移；首尾帧一致；无求解警告。第 1 轮手放耳侧挡脸、膝盖只到裆高、支撑膝被骨盆侧倾压到 160°；第 2 轮侧屈不够、肘离膝太远；第 3 轮发现外展绕 Z 轴只让小腿外甩、膝盖仍在正前方，改绕竖轴打开后通过。
- h-pyramid-pose（第六批）：8 s 单一静止姿势（首尾帧一致，逐帧 240 帧检测，stride 1）。前后分腿：左脚在前朝正前、右脚在后外转 30°，双脚中心前后相距 88 cm、左右 20 cm，双脚全掌着地 0 mm 滑移；双膝 178.0°（≥172）；骨盆绕世界 X 轴折叠 88°（上身约与地面平行，头背一线），骨盆位置按「两侧髋–踝距离＝直腿长」闭式求解；双手叉腰（h-jump-lunge 叉腰手，无 touch），肘 58.8°，前臂与躯干最近 +48 mm；最低非脚部位小腿 114 mm；无出框（fitTimeline）；无求解警告。第 1 轮腿长常数 0.824 m 读出膝 171.1°（<172），第 2 轮改为 reach(TH, SH, 178) 并把叉腰手外移 14 mm 后通过。
- h-half-moon-pose（第七批）：8 s 单一静止姿势（首尾帧一致，逐帧 240 帧检测，stride 1）。左腿支撑膝 177.0°（≥172），左脚脚尖转向侧面朝砖、全掌着地 0 mm 滑移；上身向左侧倒到比水平略低 6.5°，骨盆从「面朝地面」打开 68°、胸口再打开 22°，胸口正对镜头；右腿向后伸直（膝 177.0°）抬到略高于胯（上扬 4°），脚尖朝前；左手扶瑜伽砖（砖 15×10 cm、高 23.3 cm，左掌皮肤最低点与砖顶相差 0.2 mm，贴实），左肘 175.0°；右臂伸直指天，肘 177.4°；骨盆按「左髋在左踝正上方、髋–踝距离＝直腿长 reach(TH, SH, 177)」闭式求解，手腕按 reach(UA, FA, 176) 放在肩正下方/正上方；自检最近一对 +291 mm（无穿模）；最低非脚部位小腿 123 mm；无出框（fitTimeline）；无求解警告。瑜伽砖用 props 现有 `wall` 方盒画（同 h-step-down-heel-tap 用 wall 画台阶）：检查工具把 mat 类道具最高顶面当地面，用 mat 画抬高的砖会让脚读数失真；未改 props.js 与检查工具。第 1 轮上身水平时手臂伸直需要 28 cm 高的砖（高于普通瑜伽砖），第 2 轮上身略低于水平 6.5°、砖降到 23.3 cm 并前移 2 cm 让手掌落在砖面上后通过。
- h-dancer-pose（第七批）：8 s 单一静止姿势（首尾帧一致，逐帧 240 帧，stride 1）。左腿支撑膝 177.0°，左脚 0 mm 滑移；上身前倾 12°；右大腿向后摆到竖直后方 46°（外开 4°），右膝屈约 48°，小腿接近竖直，右脚约胯高、在身体后方；右手从内侧扶住右脚踝：掌心贴在脚踝内侧（掌心关节到踝关节中心 37 mm），手指张开、未画环抱抓握，右肘 148.8°；左臂向前上方伸直（肩屈约 150°），肘 177.4°；右前臂与右小腿最近 +6.6 mm（未登记）；allowContact 只登记手扶脚踝的真实接触 handR|footR、handR|shinR（同 o-stand-quad）；无出框；无求解警告。第 1 轮右前臂与右小腿 −4.4 mm；第 2 轮手腕内移后手臂够不到（肘 179.9°、求解警告 60 帧）；第 3 轮大腿后摆 50°→46°、小腿 5°→2°，手臂回到 149° 并贴住脚踝内侧后通过。初学者幅度（膝屈约 48°、脚约胯高）：脚更高、上身更前倾的舞王式手臂够不到，未做。
- h-lateral-shuffle（第七批）：6 s 两下（往右两步＋往左两步算 1 下，3.0 s；每步 0.75 s）。半蹲运动姿势：基础站距两踝相距 38 cm，膝 120.7–132.8°（派单 120–140°），骨盆前倾 30°、背平，双手在胸前（肘 88.9°）；每步前面的脚先外迈 22 cm（离地约 3 cm），后面的脚蹬地跟上 22 cm（离地约 2 cm），脚先离地再横移、横移完再落地；两踝间距 38–60 cm（不交叉、不并拢）；着地脚 0 mm 滑移；骨盆跟着两脚中点平移、每步下沉约 1.2 cm；首尾帧一致（f180≡f0）；自检最近一对 +177 mm；无求解警告。第 1 轮膝 108–118°（蹲太深）、双手垂在髋旁、着地脚滑移 11.7 mm；第 2 轮动画通过，但每步 0.5 s（一侧 1.0 s）触发 text.py「一下 1.5–8 s」警告，且口播一句超过一下的时长；第 3 轮改为每步 0.75 s（一侧 1.5 s、一下 3.0 s，居家中等速度），脚的横移延后到离地之后（滑移 2.7→0 mm）后通过。
- h-bow-pose（第八批）：8 s 单一静止姿势（首尾帧一致，逐帧 240 帧，stride 1）。俯卧，骨盆头侧上翘 10°、腰段后伸 30°，胸口抬起（右肩关节离垫 0.36 m），躯干最低 0.4 mm（肚子/骨盆前侧贴垫）；大腿抬离垫面（大腿最低 16 mm）；双膝屈 68.6°，两膝与胯同宽（膝间距 16 cm），小腿朝上并向头侧倾约 45°，脚尖朝上；双手向后伸直（肘 175.1°，≥172），掌心从外侧贴住脚踝：手–脚网格间隙 +0.6 mm（左右各 13/16 个接触格，贴实）；前臂与小腿最近 +14.6 mm（选区自检最差对 forearmR|shinR，未登记）；allowContact 只登记手扶脚踝的真实接触 handL|footL、handL|shinL、handR|footR、handR|shinR；无出框；无求解警告。第 1 轮手腕贴脚踝太近，左前臂与左小腿 −9.1 mm；第 2 轮手腕外移、后移（GOUT 0.058→0.065 m、GBACK 0.035→0.06 m）后通过；出图前把膝极点外偏去掉，两膝由 25 cm 收到与胯同宽 16 cm（同一轮内修正，检测重跑通过）。
- h-fish-pose（第八批）：8 s 单一静止姿势（首尾帧一致，逐帧 240 帧，stride 1）。仰卧，双腿伸直并拢（膝 178.0°，两踝相距 12 cm，脚尖微绷），双手掌心向下压在臀部下方（骨盆比平躺抬高约 2 cm，躯干最低离垫 17.3 mm），双肘撑垫、在肩后约 17 cm，肘 113.7°（无伸直相位）；骨盆头侧抬起 35°、腰段后伸 30°，胸口为最高点（右肩关节离垫 0.23 m）；V5 头部后仰 25°（spec v5.headFlexDeg −25），头最低离垫 126.5 mm（头不着地）；手、前臂最低 −3.9～−4.8 mm（垫 6 mm 测量基准差，同以往有垫动作）；前臂与躯干最近 +13.6 mm（选区自检最差对 forearmR|torso）；allowContact 登记 shinL|shinR、footL|footR（双腿并拢的真实接触，同 h-superman）；无出框；无求解警告。第 1 轮手腕在骨盆正下方，右前臂与右大腿 −7.0 mm；第 2 轮手腕向头侧移 4 cm 后通过。
  **偏离派单**：派单写「头向后仰、头顶轻触垫面」。本模型头颈与胸廓刚性相连（drill-anim/page/engine.js「head/neck are rigid with the chest in this rig」），V5 头部后仰上限 30°；按刚体几何，胸口抬起（肩 ≥0.2 m）时头顶离垫至少十几厘米，头顶着地只能让肩膀几乎贴垫，失去鱼式的抬胸。故按派单退阶写法「头不着地、只抬胸」示范，名称保留「鱼式（肘撑版）」，文案与口播统一写「头轻轻后仰、头不着地」，review.flags 已写，留开哥确认（不接受则此条撤下）。
- h-jump-rope-sim（第九批）：6 s 八跳＝四下（一下＝两跳，每跳 0.75 s，一下 1.5 s；逐帧 180 帧，stride 1）。双脚并拢（两踝相距 14 cm、脚尖外开 5°），前脚掌连续小跳：落地屈膝缓冲到 160°，蹬离与腾空膝 176–177°（≥172），离地最高 44 mm（3–5 cm），着地帧双脚 0 mm 滑移、最低 −0.1 mm；大臂贴身（肘关节在肩外约 1 cm），肘 91.0–109.3°（派单 90–110°），手腕在胯旁稍前画半径 2.5 cm 的竖直小圈（向前甩绳方向），每跳一圈、腾空中点在最低点；不画绳子；首尾帧一致（周期函数，f180≡f0）；自检最近一对 +36.4 mm（shinR|thighL）；allowContact 为空；无出框；无求解警告。第 1 轮肘 94–117°（超 110）、前臂外张；第 2 轮前臂改朝前、小圈半径 3→2.5 cm 后肘 91–110°，但大臂外张（肘关节在肩外 10 cm），改手臂极向后肘 88.9°（低于 90）；第 3 轮前臂略下压后通过。
  **偏离派单**：派单「3×30 下、一跳一计」。text.py 要求一下 1.5–8 s（不改检查工具），一跳 0.75 s 达不到，故一下＝两跳（同 h-jumping-jack 一开一合两跳算 1 下），剂量改 3×15 下（每组仍 30 跳），文案写「跳两下算 1 次」。每跳 0.75 s 比真实跳绳（约 0.5 s）慢，按初学者节奏示范。review.flags 已写，留开哥确认。
- h-squat-pulse（第九批）：8 s 五下（一下＝一次起伏 1.6 s：上起 0.65 s、顶点 0.15 s、下沉 0.65 s，底部 0.15 s；逐帧 240 帧，stride 1）。h-squat 站距（双脚中心相距 30 cm、脚尖外开 10°），脚跟全程踩实、双脚 0 mm 滑移；底部大腿约平行（髋关节比膝高 7.6 cm）、膝 66.3°、上身前倾 38°；骨盆在底部区间上起 10 cm 再沉回（顶点膝 80.5°、前倾 33°）；双臂伸直前举约平肩（肘 173.0–173.5°，≥172）；自检最近一对 +173 mm（forearmL|torso）；allowContact 为空；首尾帧一致（周期函数，f240≡f0）；无出框；无求解警告。第 1 轮肘 169.5°（手腕内收参数使手臂未伸直），第 2 轮去掉内收后通过。
  **无伸直相位**：循环全程在底部区间（派单「循环在底部区间」），膝 ≥172° 一项不适用，同 w-wall-sit、h-horse-stance 与第八批鱼式肘撑先例；做完最后一下站起只写在文案 cue3，不在动画里。

- h-standing-back-extension（第十批）：10 s 两下（一下 5.0 s：后仰 1.5 s、停 2.0 s、回正 1.5 s；逐帧 300 帧，stride 1）。双脚与胯同宽（两踝相距 17 cm、脚尖外开 4°），全掌着地 0 mm 滑移；双膝全程 176.0°（≥172，骨盆高度按「髋–踝距离＝reach(TH, SH, 176)」闭式求解）；胯向前送 5 cm（胯不后倾），腰段后伸 26°，肩–胯–膝夹角由 179° 到 161°（整体后仰约 18°）；头随胸口（刚性，未单独后仰）；双手掌根贴在后腰两侧、手指朝下偏内、手肘向后（肘 54–66°，屈肘相位）；手–后腰网格间隙：后仰停留段 −2～−1 mm（贴实），起落中段 −6～+23 mm（手掌随皮肤移动的补偿为近似，过渡中最多离开约 2 cm）；前臂–躯干网格间隙 +22～+55 mm（不接触），选区自检最差对 forearmR|torso −14.4 mm 为躯干胶囊（半径 115 mm）读数；allowContact 登记 handL|torso、handR|torso（手扶后腰真实接触）与 forearmL|torso、forearmR|torso（按 h-pyramid-pose 叉腰手先例，留开哥确认）；无出框；首尾帧一致（周期函数，f300≡f0）；最大位置误差 0.08 mm；无求解警告。第 1 轮手指朝内、两手指尖在脊柱处相碰，停留段手–后腰 −28 mm、起落中 −53 mm（入肉）；第 2 轮手外移到脊柱两侧 9.5 cm、手指改朝下偏内、手掌深度重定后通过。（第 1 轮前另做过若干单帧调参探测，未出全周期预览，不计轮。）
- h-tree-pose（第十批）：8 s 单一静止姿势（首尾帧一致，逐帧 240 帧，stride 1）。左腿支撑膝 177.0°，左脚全掌着地 0 mm 滑移，骨盆水平（按「左髋在左踝正上方、髋–踝距离＝reach(TH, SH, 177)」闭式求解）；右膝屈 79.2° 向外打开，右脚掌贴左小腿内侧（贴合处离地约 0.37 m、膝下约 13 cm，脚尖朝下），右脚–左小腿网格间隙 0.0 mm、右脚–左大腿 +69 mm（不压膝）；双臂伸直上举过头、掌心相对、比肩略宽，肘 176.2°；两小腿选区自检最近 +44.3 mm；allowContact 只登记脚贴小腿的真实接触 footR|shinL；无出框；无求解警告。按派单写法「双手上举、掌心相对」，未做胸前合掌。
- h-revolved-triangle（第十批）：8 s 单一静止姿势（首尾帧一致，逐帧 240 帧，stride 1）。左脚在前朝正前、右脚在后外转 30°，两踝前后相距 84 cm、左右 10 cm，双脚全掌着地 0 mm 滑移；双膝 177.0°（≥172，骨盆按「两侧髋–踝距离＝reach(TH, SH, 177)」闭式求解，骨盆中心向前腿一侧偏 4 cm）；骨盆前折 75° 并向前腿方向转 20°，腰段再转 50°，胸口转向侧面；右手扶在左脚外侧的瑜伽砖上（砖 10×15 cm、高 25.5 cm，用 props `wall` 方盒，同 h-half-moon-pose；右掌皮肤最低点与砖顶相差 0.7 mm，贴实），右肘 175.1°；左臂伸直指天，肘 178.7°；右前臂与左小腿最近 +121.6 mm（选区自检最差对，无穿模）；allowContact 为空；无出框；无求解警告。扶砖手臂由肩向外偏 21°（不是垂直向下）：本模型躯干转约 70° 时下方肩仍在身体中线附近，垂直向下手会落在前脚内侧；派单要求「前脚外侧」，故手臂外偏、骨盆略向前腿偏。指尖略伸出砖沿（同半月式）。

- h-dolphin-pose（第十一批）：8 s 单一静止姿势（首尾帧一致，逐帧 240 帧，stride 1）。两条前臂平行撑垫，肩在肘正上方（两肘相距 39 cm，肘 95.1°），手掌朝下平放、手指朝前；脚前掌踩地、脚跟抬起，双膝 177.2°（≥172）；肩–胯连线与地面约 42°，腰段后伸 20°（胸口往大腿方向送），胯部中心离地约 0.59 m；头随胸口（刚性）离垫 27 mm；前臂网格最低 −3.5 mm、手掌 +3～+4 mm、脚 −2.1 mm（垫子 6 mm 基准差）；无穿模（自检最近 +55.6 mm shinL|thighR）、无出框（fitTimeline）；无求解警告。第 1 轮前臂呈内八（肘被 IK 推到肩外 4 cm、腕在内），第 2 轮改肘在肩正下方、前臂平行，前臂最低 −6.3 mm 偏深，第 3 轮把肘/腕抬 3 mm 后通过。allowContact 为空。
- h-prone-frog-heel-lift（第十一批）：7 s 两下（一下 3.5 s：底部 0.3 s、抬起 1.0 s、停 1.0 s、放下 1.2 s；逐帧 210 帧，stride 1）。俯卧，胯骨贴垫（躯干最低 −2 mm）；双膝屈 83.9–90.7°，两条大腿各向外分开 32°（两膝相距约 59 cm）；两脚跟在中线相贴、脚底相对、脚尖朝上：脚–脚网格 +1.9～+2.0 mm（323 个接触格，全程贴实）；夹臀抬膝：膝关节升高约 6 cm，大腿最低点离垫 7.4→26.7 mm；双手交叠垫在额头下（t-prone-straight-leg-raise 手臂构造：左手平放、右手叠上，腕在额头下 x 0.205 m），额头–右手背 −3.9 mm（贴实），两手 +2.9 mm，头后仰 21°（spec v5.headFlexDeg −21）；前臂最低 −3.9 mm、手 −3.8 mm（垫子基准差）；自检最近 +74 mm（shinL|shinR）；首尾帧一致（f209≈f0，差 0.1 mm）；无求解警告。allowContact 登记 footL|footR、head|handR、handL|handR，均为上面网格读数证实的真实贴合。无伸直相位（屈膝动作，同 h-squat-pulse 先例）。
  **偏离派单**：派单写「额头搭在交叠的前臂上」。单帧试做手腕在额头下交叉、前臂叠放（2 次单帧试姿，未出全周期）：两条前臂叠起来顶面离垫约 11–12 cm，额头最低处约 6 cm，头与上方前臂穿模 −32～−48 mm，头后仰加到 −22° 仍压不掉（本模型头只能整体后仰，上限 30°）。故按已发布 t-prone-straight-leg-raise 改为额头枕交叠的手背，文案写「双手交叠垫在额头下」，review.flags 已写，留开哥确认。
- h-standing-split（第十一批）：8 s 单一静止姿势（首尾帧一致，逐帧 240 帧，stride 1）。左腿支撑、竖直，膝 177.0°，左脚全掌着地 0 mm 滑移（左髋在左踝正上方、髋–踝距离＝reach(TH, SH, 177) 闭式解）；骨盆绕身体左右轴前折 132°（胸口朝向支撑腿，头离地约 0.32 m），胯朝下未外翻；右腿伸直（膝 177.0°）沿躯干延长线再向上，抬到水平以上 56°，右脚离地约 1.56 m，脚尖朝后微绷；双手各扶一块瑜伽砖（props `wall` 方盒，同 h-half-moon-pose；砖 10×15 cm、高 9.9 cm，掌心皮肤最低点与砖顶相差 −0.3/+0.5 mm），双肘 176.0°；两大腿最近 +4.3 mm；自检最近 +146 mm；无出框；无求解警告。allowContact 为空。
- h-supine-pelvic-tilt（第十二批）：6 s 一下（中立 0.5 s、后倾 1.0 s、停 3.0 s、放松 1.0 s、中立 0.5 s；逐帧 180 帧，stride 1；首尾帧一致）。仰卧，双膝屈约 67°（无伸直相位，屈膝动作，同 h-squat-pulse 先例），两脚与胯同宽全掌踩垫（足部 0 mm 位置误差），双手手心朝下放在身体两侧；骨盆绕左右轴后倾 10°，腰段反向弯 10.8°，骨盆中心抬高 17.5 mm：躯干最低 −3.6→−3.7 mm（上背，垫子 6 mm 测量基准差），头离垫 4.2→8.3 mm，前臂最低 −3.4～−5.9 mm、手掌 +7.7 mm；臀部最低点约离垫 1.3 cm（按骨盆抬高减去纯转动下沉的标定估算，检测工具只给躯干整体最低点）；自检最近 +95.6 mm（forearmL|thighL）；无出框；无求解警告。第 1 轮（腰段补偿 1.05、手掌 clear 15.5 mm）前臂最低 −7.5 mm 偏深，第 2 轮腰段补偿 1.08、手掌 clear +3 mm 后通过。预览侧面看动作几乎看不出来（臀部被手臂挡住），见 flags。allowContact 为空。
- h-tuck-front-lever（第十二批）：8 s 一圈（悬垂 0.8 s、团身后倒 1.8 s、保持 3.0 s、回悬垂 1.8 s、悬垂 0.6 s；逐帧 240 帧，stride 1，分两段各 120 帧检测；首尾帧一致）。双手肩宽握杠（与 legacy-fix-r2 t-hanging-leg-raise 同一 fixedBarGrip，拳静止），双肘全程 177.2–177.3°；保持段胯部后倒 84°（骨盆 y 1.62 m、头 y 1.68 m，躯干约与地面平行，背朝地），直臂绕手腕转 27°；屈髋 118°、膝内角 40.1°（团身）；手 0 mm 位置误差；腕偏 26.6°（悬垂）→29.9°（前水平），握杠近景未见穿模；离杠/柱最近：前臂 73 mm、头 163 mm、大腿 118 mm；双脚离地最低 149.5 mm；自检最近 +28.1 mm（forearmR|thighR）；无出框；无求解警告。第 1 轮姿态与检测已过，推荐机位人物偏小，第 2 轮仅把相机 pad 0.4→0.12 重出。allowContact 为空。
- h-side-lying-double-leg-lift（第十三批）：8 s 两下（一下 4 s：垫上 0.4 s、抬 1.0 s、停 1.0 s、放 1.2 s、垫上 0.4 s；逐帧 241 帧，stride 1，分三段检测；首尾帧一致，差 0.0 mm）。t-side-lying-straight-leg-abduction 底子：左侧在下、左前臂撑垫（肘 99°）、右手扶胯（掌心离胯约 4 mm），骨盆固定不后翻，比原底子抬高 5 mm（开 6 mm 瑜伽垫）；两腿各绕自己胯关节同步上转 12°，脚踝中心高 7.2→24.3 cm（抬高约 17 cm），双膝 175.5–175.9°（伸直相位 ≥172° 满足）；躯干最低 −1.8～−0.1 mm、下脚 −2.2 mm、下手 −4.8 mm、下侧前臂 +0.7 mm（垫子 6 mm 测量基准差）；下侧大腿最低 1.9–2.9 mm（以胯根为支点）。双腿网格（--gap）：两脚 +2.2 → −1.7 mm（5–17 个接触格，并拢贴实）；两大腿靠胯根 −1.4 → −9.4 mm（顶端最深，在两腿之间、各机位看不到）；小腿间 32–34 mm 空隙。粗胶囊自检最近 −6.0 mm（forearmR|torso，扶胯手前臂；网格竖直间距 54 mm，属胶囊偏差，非穿模）；无出框；无求解警告。allowContact 只登记 thighL|thighR、footL|footR（上面网格读数证实）。第 1 轮全周期预览配方漏了 PATCH（无垫、双手 relaxed、cameraScale 1.05），第 2 轮补回 exerciseMat、左手 support/右手 native、cameraScale 1.15，并把骨盆抬 5 mm 后重出、重测。
  **偏离派单**：派单写「下侧前臂或手臂枕头」，候选表写「下臂伸直垫头、上手掌撑胸前地面」。按派单的前臂撑法做（已发布底子），上手扶胯；伸直下臂垫头需重写头/手臂构造（头只能整体侧倾），上手撑地够不到（前臂撑起后上肩离地约 50 cm），均未做。
- h-star-jump（第十三批）：4 s 两下（一下 2 s：半蹲 0–0.40 s、蹬起 0.40–0.65 s、腾空 0.65–1.00 s、落地缓冲 1.00–1.35 s、半蹲到 2.0 s；逐帧 121 帧，stride 1，分两段检测；首尾帧一致）。半蹲膝 100°、上身前倾 28°，双臂伸直垂在腿两边；空中 X（0.82–0.86 s）：两脚相距约 68 cm、双腿伸直（膝 177.0°），双臂外展 140°（斜上约 50°），肘 173.4–174.9°（伸直相位膝/肘 ≥172° 满足）；脚离地最高约 15 cm（另加踮脚）；脚最低 −0.1 mm；自检最近 +77.7 mm（shinR|thighL）；无出框；无求解警告。推荐机位 dir 0.20→0.45（正面看不出半蹲，斜一点同时看到下蹲和 X）。allowContact 为空。
- h-lateral-line-hop（第十三批）：3 s 两下（一下 = 向左一跳 + 向右一跳 = 1.5 s；每跳着地 0.25 s、腾空 0.25 s、着地 0.25 s；逐帧 91 帧，stride 1，分两段检测；首尾帧一致）。双脚并拢（中心距 14 cm），腾空中全身侧移 28 cm（−14 → +14 cm），离地最高约 7.7 cm；空中膝 176°、落地膝 158–160°（微屈）；双肘屈 97.5°、手在腰前不动；脚最低 −0.1 mm；自检最近 +36.7 mm（shinL|thighR）；无出框；无求解警告。地面不画线（文案写想象一条线）。allowContact 为空。
- h-downdog-calf-pedal（第十四批）：6 s 四次（右屈、左屈、右屈、左屈；每次换腿 1.0 s、停 0.5 s；逐帧 181 帧，stride 1，30 帧一段检测；首尾帧一致，f0 与 f180 关节差 0 mm）。下犬位取 h-plank-to-down-dog 顶点（手、脚尖 floor 模式全程固定，求解只微调骨盆），脚尖由 1.198 m 收到 1.14 m（站距缩短约 6 cm）、骨盆高度目标 0.735 m；屈膝侧脚绕脚尖立到 92°、膝 138.1°，伸直侧脚 65°、膝 177.1°（伸直相位 ≥172° 满足）；双肘 173.3–175.2°；手 −4.8/−3.9 mm、脚 −6.1 mm（垫 6 mm 基准差）；自检最近 +52.8 mm（shinL|thighR）；无出框；无求解警告。allowContact 为空。
  **偏离派单**：派单写「约 1 s 一次」，按 text.py 单次 1.5–8 s 规则改为每次 1.5 s（同 h-jump-rope-sim / h-lateral-line-hop）；压脚跟那侧脚跟不落地（脚掌约 65°）：试过脚尖收到 1.08 m、压到 50–56°，引擎报「躯干位置已限制」「脚踝已按真实腿长限制」、肘降到 170°，退回本版。
- h-squat-side-leg-raise（第十四批）：6 s 两下（右腿、左腿；每半 3 s：蹲 0.10–0.95 s、底停到 1.15 s、起到 1.80 s（1.45–1.85 s 重心移向支撑脚）、抬到 2.25 s、停到 2.45 s、落到 2.85 s；逐帧 181 帧，stride 1，30 帧一段检测；首尾帧一致）。闭式摆位、无求解：骨盆高度取所有着地脚都在膝 176° 长度以内的最高点再减下蹲深度；脚距 ±13.5 cm、脚尖外开 15°，膝朝向点固定在脚尖正前方远处；底部骨盆降 30 cm、后移 13 cm、躯干前倾 36°，膝 80.9°（大腿约水平）；站起重心移 10 cm 后抬腿到 35°（脚踝离地约 15 cm），抬腿膝 176.5–176.9°、支撑膝 176.9°（伸直相位 ≥172° 满足）；双臂前平举、肘 174.2–174.7°；着地脚 0 mm；自检最近 +105.7 mm；无出框；无求解警告。手型 native（relaxed 手型前平举时手腕下垂，第 1 轮关键帧看出后换掉）。allowContact 为空。
- h-db-squat-curl（第十五批）：10 s 两下（每下 5 s：静 0.25、蹲 0.25–1.35 s、底停到 1.5 s、起到 2.45 s、弯举 2.55–3.35 s、顶停到 3.55 s、放回到 4.6 s、静到 5 s；逐帧 301 帧，stride 1，30 帧一段检测；首尾帧一致，f0 与 f300 关节差 0 mm）。闭式摆位、无求解：身体与双脚取 h-db-squat-press（qua/fitness-r14）的写法，脚踝固定、脚尖外开 20°、膝朝向点在脚尖正前方远处；底部骨盆 0.52 m、后移 18 cm、躯干前倾 34°，膝 70.6°（大腿约水平），站直膝 174.4°（伸直相位 ≥172° 满足）；下蹲时手臂在世界坐标里竖直下垂并随下蹲外展（底部手离中线 32 cm、膝 21 cm），垂手肘 173.8–174.5°；弯举顶端肘 52°，前 40% 弯举掌心由朝里转到朝前；双手握铃与 hub elbowTwist 公式沿用 h-db-curl-to-press（qua），按本条读数补弯举残差表，肘扭 ≤4.5°（未补时顶端 28°）；V5 肘窝收窄最低 0.644（弯举顶端，与 h-db-curl-to-press 弯举段 0.639 同级）；双脚 0 mm；哑铃最低离地 27 cm；自检最近 +11.5 mm（forearmL|thighL，蹲到底）；无出框；无求解警告。allowContact 为空。
- h-lateral-lunge-knee-drive（第二路 hark-r29）：10 s 两下（右侧、左侧；每侧 5 s：侧跨 0.20–0.80 s、坐到 1.80 s、底停到 2.15 s、蹬回两脚中间到 2.60 s、提膝到 3.35 s、单脚停到 4.35 s、放下到 4.90 s；逐帧 301 帧，stride 1，10 帧一段检测；首尾帧一致，f0 与 f300 关节差 0 mm）。闭式摆位、无求解：骨盆高度取「站立脚与动作脚（含离地时）都在膝 176° 伸直长度以内」的最高点，伸直腿永不超长、弓步腿自己弯；并脚站两脚踝中心相距 20 cm、脚尖外开 10°；动作脚侧跨到 ±86 cm（两脚踝相距 96 cm），落地时骨盆在两脚中间，再往动作脚移到 58 cm、后移 9 cm、躯干前倾 30°，骨盆降 28 cm；弓步膝 93.7–95.0°、伸直腿膝 176.3–176.5°（伸直相位 ≥172° 满足）；蹬回中间（两腿都直）后动作脚离地沿弧线到「大腿水平、小腿下垂」，提膝膝 83.3°、支撑膝 177.0°，重心向支撑脚移 5 cm、单脚停 1.0 s；膝朝向点在脚尖正前方远处（提膝时抬高）；躯干-大腿夹角：并脚站 170.5°、侧弓步底弓步腿 95.9°、提膝 84.4°（大腿与水平差 0.7°）；站直相位膝 176.8°（≥172°）；双臂前平举、肘 174.2–174.6°；着地脚 0 mm；自检最近 +69.4 mm（shinL|thighR，f6 并脚站）；无出框（推荐机位 480 px 全周期 100 帧，内容框 [73,80]–[410,400]，不贴边）；无求解警告。手型 native。allowContact 为空。剂量：每侧 3×10、休 45 s、从右侧开始、一侧全部组做完再换边，难度 2，徒手（mat、chair 可选）。语音包 technical-passed（zh-CN-XiaoxiaoNeural +6% / en-US-JennyNeural +4%，14 条），在沙盒 r14/voice-out/packages/h-lateral-lunge-knee-drive/，不入 Git。
- h-single-leg-rdl-knee-drive（第二路 hark-r31）：10 s 两下（右腿、左腿；每侧 5 s：移重心 0.05–0.40 s、离地前倾 0.40–1.70 s、底停到 2.10 s、起身摆腿提膝到 3.10 s、单脚停到 4.10 s、放下到 4.75 s；逐帧 301 帧，stride 1，10 帧一段检测；首尾帧一致，f0 与 f300 关节差 0 mm）。闭式摆位、无求解：上身只绕左右轴前倾，骨盆摆平不外翻；支撑脚钉住，骨盆高度取「支撑腿胯到脚踝 = 膝 KS(t) 长度」（站直 176°、前倾底 160°），双脚着地时再受动作腿 176° 长度限制；动作腿由大腿夹角 + 屈膝量在胯处闭式算出，离地/落地瞬间的角度按脚的着地点反解，不跳不滑；前倾 74°、骨盆后移 10 cm，后腿与上身一线：后腿膝 175.6–176.5°（≥172° 满足）、支撑膝 160.2°（微屈只在前倾相位）；站直相位支撑膝 173.8–176.9°（≥172° 满足）；提膝：大腿水平、小腿下垂，提膝膝 88.0°、支撑膝 176.9°；后腿从身后摆到身前时外展 1.3°+3.5°，与支撑腿最近 +57.6 mm（≥30 mm 满足，f78；两大腿胯根处按检测器规则算相邻，取膝侧半段）；支撑脚位置误差 0 mm；动作脚离地时按 V5 鞋底最低点表定高度，着地脚 0 mm；双臂自然下垂、肘 173.3–174.0°；自检最近 +67.1 mm（shinL|thighR，f2）；无出框（推荐机位 480 px 全周期 100 帧，内容框 [83,67]–[378,414]，不贴边）；无求解警告。手型 native。allowContact 为空（支撑脚与地面全组不换，floor 模式钉住）。剂量：每侧 3×8、休 45 s、从右侧开始、一侧全部组做完再换边，难度 2，徒手（mat 可选）。语音包 technical-passed（zh-CN-XiaoxiaoNeural +6% / en-US-JennyNeural +4%），在沙盒 r14/voice-out/packages/h-single-leg-rdl-knee-drive/，不入 Git。
- h-db-sit-up-press（第二路 hark-r39）：7.5 s 一下（躺 0.3、卷起坐直 1.6、坐稳 0.2、推举 1.2、顶停 0.4、收回 1.2、坐稳 0.2、躺回 2.0、躺 0.4；逐帧 226 帧，stride 1，15 帧一段检测；首尾帧一致，f0 与 f225 关节差 0 mm）。闭式摆位、无求解：身体、双脚与卷起顺序沿用 h-sit-up（先卷上背再起身），只由起坐进度驱动；双臂沿用 h-db-z-press（qua/fitness-r14）肩前→过头推举写法（胸口坐标），只由推举进度驱动，起坐与躺回全程哑铃停在肩前（掌心相对，肘 54.0°）；坐直躯干角 79.4°（胯—颈连线与地面，接近竖直）；推举顶端肘 176.6°（≥172° 满足）；躺平膝 84.2°（全程膝 84.2–91.2°）；双脚全组钉住，脚钉点漂移 0 mm，位置误差 0 mm；哑铃按 props.js 几何（握把 r16、片 r40）与手骨位姿离线计算：哑铃—下巴点最近 241.2 mm（f131，≥30 mm 满足），哑铃—头部球最近 100.7 mm，哑铃离垫最低 260.7 mm，哑铃—躯干/腿胶囊最近 82.9 mm（thighR，f57）；自检最近 +64.5 mm（forearmR|torso，f25）；无出框（推荐机位 480 px stride 3 全周期）；无求解警告。手型 native。allowContact 为空。剂量：3×8、休 60 s，难度 2，器械 dumbbell、mat。语音包 technical-passed（zh-CN-XiaoxiaoNeural +6% / en-US-JennyNeural +4%），在沙盒 r14/voice-out/packages/h-db-sit-up-press/，不入 Git。偏离研究表：candidates-r14h 第 8 条写「双手托一只哑铃贴胸」，按派单改为双手各握一只哑铃放在肩前、掌心相对。
- h-towel-isometric-press（第二路 hark-r40）：10 s 一下（休息 1.0、上提 1.0、推住 6.0、放下 1.0、休息 1.0；逐帧 301 帧，stride 1，15 帧一段检测；首尾帧一致，f0 与 f300 关节差 0 mm）。闭式摆位、无求解：坐姿、椅子与双脚沿用 h-chair-seated-db-shoulder-press（骨盆抬高 8 mm 给大腿下的毛巾留厚度；椅子前移 8 cm、深 0.50 m，毛巾横穿处仍在椅面上），骨盆、胯、上身全程不动；双臂只由上提进度驱动（大臂球面插值，小臂由前下转到竖直，掌心随小臂由朝下转到朝前，拇指一直朝内）；保持期肘 52.0°、小臂离竖直最多 0.0°（手肘在手正下方），保持 6 s 内手与手肘漂移 0 mm；休息期肘 117.9°；双脚全组钉住，脚钉点漂移 0 mm，位置误差 0 mm；毛巾为 spec band 分段直线（r 11 mm）：两端在两手握持通道中心（v5.grip 右 + grip2 左，不带哑铃，同 h-towel-overhead-side-bend），沿大腿外侧静态点到椅面，横穿两条大腿下压进坐垫；毛巾（手→大腿外侧、大腿外侧→椅面两段）—身体胶囊最近 11.2 mm（L:hand-forearmL，f60；手那侧小臂去掉腕端 40 mm，毛巾从拳里出来）；自检最近 +61.7 mm（forearmL|thighL，f0）；无出框（推荐机位 480 px stride 3 全周期）；无求解警告。手型 native + v5 grip。allowContact 为空（库里坐椅动作写法）。剂量：3×5、休 60 s，难度 1，器械 chair、towel；节奏表 rep_hold 1.0 + 6.0 + 1.0 = 8.0 s，两次之间 2 s 休息写在 cue3 与动画里不进节奏表（text.py 一下上限 8 s，放宽需开哥同意）。语音包 technical-passed（zh-CN-XiaoxiaoNeural +6% / en-US-JennyNeural +4%），在沙盒 r14/voice-out/packages/h-towel-isometric-press/，不入 Git。预览：沙盒用 r14v/check-b3g.mjs（check-b3 的预览副本，只多把 v5.grip2 传给 installV5，同 render-masters-v5），左手也显示握拳；数值检测用仓库 check-b3.mjs。偏离派单：保持期未加肩下沉/躯干绷紧小动作（会带动手位），只用高亮脉冲表示发力。
- h-db-bent-press（第二路 hark-r41）：8 s 一下（站 0.3、折身下去 3.0、底部停 1.0、锁臂站起 2.0、头顶停 0.3、放回肩上 1.1、站 0.3；逐帧 241 帧，stride 1，15 帧一段检测；首尾帧一致，f0 与 f240 关节差 0 mm）。闭式摆位、无求解：h-db-windmill 的折身写法改到 armfix-r1 底子并改成往前下方折（骨盆朝左 15°、侧倾 30°、前屈 60°，腰再前屈 35°、侧弯 20°、上背转开 30°，骨盆向持铃侧后方移 10/14 cm，骨盆高度取两腿都够得着的最高处）；持铃手世界坐标、朝向全程不变（小臂竖直、掌心朝里，v5.grip 右 + spec 哑铃 plate 40 mm / 0.30 m），折身与底部停留腕点固定（架铃点 = 底部肩膀正上方一臂远，哑铃对准肩膀），站起时腕点随肩膀竖直上走，站直后沿外侧弧线放回肩前；锁直期（3.3–6.6 s）肘 174.9–176.2°，架铃肘 50.9°，底部上身离竖直 79.6°，持铃侧膝 173.9–176.1°、另一侧膝底部 154.9°；锁直期哑铃中心与肩关节水平偏差 ≤ 0 mm，折身 0–4.3 s 哑铃在房间里漂移 0.1 mm；哑铃—头部球最近 133.0 mm（ff218）、—下巴点 231.3 mm、—身体胶囊 120.3 mm（torso，ff15）；空手—空手侧腿约 58.6 mm（thighL，f0）；双脚全组钉住，脚钉点漂移 0 mm，位置误差 0.1 mm；自检最近 +67.3 mm（forearmL|thighL，f9）；无出框（推荐机位 480 px stride 3 全周期）；求解警告 0 帧。手型 native + v5 grip（右）。allowContact 为空。剂量：每侧 3×5、休 60 s，难度 3，器械 dumbbell，startingSide right；节奏表 rep_hold 3.0 + 1.0 + 3.4 = 7.4 s。语音包 technical-passed（zh-CN-XiaoxiaoNeural +6% / en-US-JennyNeural +4%），在沙盒 r14/voice-out/packages/h-db-bent-press/，不入 Git。预览：沙盒用 r14bp/check-b3g.mjs（check-b3 的预览副本），数值检测用仓库 check-b3.mjs。偏离研究表：主要往前下方折加侧倾、转开，未做纯侧向折（纯侧折时肩膀离开哑铃正下方太远，哑铃无法停在原处）。
- h-two-chair-bridge-leg-lift（第二路 hark-r41b）：11 s 一圈（静 0.3、右腿上 2.0、停 1.0、下 2.0、静 0.2、左腿上 2.0、停 1.0、下 2.0、静 0.5；逐帧 331 帧，stride 1；首尾帧一致，f0 与 f330 关节差 0 mm）。闭式摆位、无求解：仰卧在两把椅子之间（头朝 −X、脸朝上），肩下一把无靠背椅（x −0.36，椅面 0.45 m）、脚下一把普通椅（x 1.04，靠背在脚外侧）；骨盆、躯干、头全程不动（骨盆 y 0.5525 m，绕前后轴 −1.24° 让上背与脚跟同时贴椅面）；双腿差 4° 伸直（膝 175.1–175.5°），抬腿 = 该侧胯多屈 22°（踝升高 311 mm），脚跖屈 25° 随腿转；双手掌心放胯前、肘朝外；贴面用网格最低点到椅面的距离测（r41/check-w.mjs，check-b3 测量副本，多记椅面范围内各部位最低点）：上背—椅面 A 0.3–0.3 mm，支撑脚跟—椅面 B 0.6–0.6 mm（负 = 压入），上臂离椅面 ≥ 33.2 mm、头离椅面 ≥ 32.8 mm；抬腿期胯高变化 0.0 mm（≤ 2 mm），支撑脚跟漂移 0 mm；自检最近 +47.0 mm（shinR|thighL，f0）；求解警告 0 帧；无出框（推荐机位 stride 3 全周期）。手型 native。allowContact 为空（库内靠椅动作写法）。剂量：3 组 × 8 次（左右各算 1 次）、休 60 s，rep_alternate 2.0 + 1.0 + 2.0 s，难度 3，器械 chair×2，startingSide right。偏离：肩下那把椅去掉靠背（否则顶头）。
- h-wall-elbow-abduction-hold（r14j hark-wallabd）：6 s 一圈（贴上 1.0、推住 3.9、松开 1.0、停 0.1；逐帧 181 帧，stride 1；首尾帧一致，f0 与 f180 关节差 0 mm）。闭式摆位、无求解：双脚取 rotator-cuff-C-r2（与胯同宽踩地），骨盆固定在其站姿解（0, 0.9565, −0.0002），双膝 174.0–174.0°；右手放松垂在身侧（h-shoulder-height-band-external-rotation 空闲手镜像）；靠墙左臂只由进度 press 驱动：上臂额状面外展 4.6°→7.0°（略向前 4°），前臂朝前水平、拇指朝上，肘 89.9–90.0°；墙面 x = 0.2570 m（wall，yaw −90，默认材质），左脚外缘离墙 73 mm；墙距用网格最外点测（r39/check-w.mjs，check-b3 测量副本，多记各部位皮肤最大 X）：推住期（1.0–4.9 s）肘外侧（forearmL 近端）离墙 0.7–0.7 mm、上臂外侧 5.9 mm，离墙期 11.1 mm，全程最小 0.7 mm（不穿墙）；身体其他部位离墙 ≥ 34 mm（torso f30）；双脚全组钉住，脚钉点漂移 0 mm，位置误差 0 mm；自检最近 +59.7 mm（forearmL|torso，f0）；求解警告 0 帧；无出框（推荐机位 480 px stride 3 全周期）。手型 native。allowContact 为空（库内靠墙动作写法）。剂量：每侧 3 组 × 20 s、休 30 s（hold 计时，研究表「每侧 3×3 次 × 20 s」折成每组一次静撑，见 flags），难度 1，器械 wall。语音包 technical-passed（zh-CN-XiaoxiaoNeural +6% / en-US-JennyNeural +4%），在沙盒 r14/voice-out/packages/h-wall-elbow-abduction-hold/，不入 Git。

## 跳过表（第二批）

| id | 中文名 | 原因 | 尝试过的办法 |
|---|---|---|---|
| h-db-plank-drag | 哑铃平板拖拽 | 管线做不出「换手拖回」：Hub 哑铃固定附着在一只手上（recipe-scene 只允许静态 fixedDumbbellsHidden，最多藏一侧），page/props.js 的 attach/follow 也只能定死一只手或固定权重平均，没有中途从右手交到左手的机制；按规则不得改 props.js 与检查工具。 | 逐一核对三条路：① 双手各挂一只哑铃再静态隐藏一只——隐藏不能随时间切换；② 世界坐标哑铃用 follow 取两手平均——支撑手不动时哑铃只走拖拽手一半的距离，和手脱开；③ flat/attach 跟随单一骨骼——只能一只手全程握着。另参 2026-10-20 第 047 批诊断（六角片棱边着地、单手一直握持）与 12-04 qua b6 未入库。可行的替代：改成「单手拖过去再拖回、一侧做完换另一侧」（每侧分开做），需开哥认可动作变体后再做。 |
| h-lateral-lunge | 徒手侧弓步蹲（交替） | 与库内已发布的 h-lateral-step-lunge「侧跨步弓步蹲 / Lateral Step Lunge」是同一个动作（徒手、并脚站立向侧跨步屈膝坐髋、另一腿伸直、蹬回换边、左右交替，r2-v40/main 已有），按 2026-12-05 规则「同一动作只留一条」不新建。 | 制作前按 all-ids.tsv 中英文名与 v3-text 查重时发现（h-lateral-step-lunge：unilateral、startingSide right、rep_alternate、左右各一次算 1 下）；未出 spec/预览。哥萨克蹲 adductors-A、h-skandasana-hold 是另外两条，不受影响。 |

## 查重（第三批，开工前）

在 lib499.tsv、all-ids.tsv、candidates*.md 用中英多词查（拖拽/drag/pull-through/renegade/划船/shoulder-tap；波比/burpee/立卧撑/squat-thrust/sprawl/jump；W 字/W-raise/prone/俯卧/Y 字/T-W/Y-T-W/雪天使/游泳/超人/pulldown/肩胛）：
- h-db-plank-drag：库内无哑铃平板拖拽或同类拖动动作（rotator-cuff-A 俯撑交替触肩、h-bear-shoulder-tap 为触肩，非拖动），做。
- h-burpee：近似 h-step-back-squat-thrust 逐脚后撤立卧撑（走步、不跳）。本条双脚跳成平板、跳回并向上跳起，强度与冲击不同，如 h-jumping-jack 与 h-step-jack 并存，做；flag 写明，低冲击退阶即逐脚后撤做法。
- h-prone-w-raise：近似 t-prone-y-raise（直臂 Y），另与 t-prone-t-w（T、W 交替）、scapular-A（Y-T-W 组合）含同一 W 手型；库内无单独 W 停顿动作（Y 单做与 Y-T-W 组合已并存），做；flag 写明。

## 跳过表（第四批）

| id | 中文名 | 原因 | 尝试过的办法 |
|---|---|---|---|
| h-toe-touch-crunch | 仰卧直腿摸脚尖卷腹 | 与库内已发布的 h-supine-toe-reach-crunch「仰卧直腿触脚尖卷腹 / Supine Toe Reach Crunch」是同一个动作（仰卧、双腿直腿竖向上、双臂伸直卷起上背够脚尖再放下，难度 2），按 2026-12-05 规则「同一动作只留一条」不新建。 | 开工前查重发现（lib499.tsv、v3-text、candidates-r7.md 第 3 条）；未出 spec/预览。h-crunch（屈膝卷腹）、h-v-up（折刀起）是另外两条，不受影响。 |

## 查重（第四批，开工前）

在 lib499.tsv、all-ids.tsv、candidates*.md 与 v3-text 用中英多词查（剪刀/scissor/flutter/打腿/交叉/开合/straddle；摸脚尖/触脚尖/toe touch/toe reach/卷腹/crunch/V-up/折刀；交叉开合跳/cross jack/jumping jack/开合跳/step jack）：
- h-supine-scissor-kick：库内 t-hollow-flutter-kick「空心体剪刀腿」为上下打腿（中文名含剪刀腿），t-supine-straddle-open-close 为腿竖直慢开合、不交叉；无水平开合交叉动作，做。Anti 12-05 fitness-b10-anti 做过同 id（上下＋左右交叉版），因渲染接缝超线跳过、未入库。
- h-toe-touch-crunch：与库内 h-supine-toe-reach-crunch 同动作，跳过（见上表）。
- h-cross-jack：近似 h-jumping-jack（标准开合跳）与 h-step-jack（低冲击开合跳），无交叉版本；按派单「近似保留」做，flag 写明。

## 查重（第五批，开工前）

在 lib499.tsv、all-ids.tsv、candidates*.md、v3-text 与远端全部分支（spec/v3-text/recipe 文件名）用中英多词查（弓步/lunge/换腿/switch/split jump/jump lunge/跳；pop squat/开合/深蹲跳/squat jump/sumo/相扑/jumping jack/in-out；侧屈/side bend/side crunch/oblique/腹斜/提膝/knee to elbow/站姿卷腹）：
- h-jump-lunge：库内弓步类 h-forward-lunge、h-reverse-lunge、h-db-reverse-lunge、h-curtsy-lunge、h-lateral-step-lunge、h-reverse-lunge-knee-drive/-twist 均为走步、不跳；跳跃类 h-skater-bound 为单腿横向跳。candidates.md 第 46 条 t-lunge-switch-jump「弓步换腿跳」只在候选清单、任何分支都没有制作，做。
- h-pop-squat：库内 t-squat-jump、o-squat-jump-stick 为原地垂直深蹲跳（站距不变），h-jumping-jack / h-step-jack 不下蹲，h-sumo-squat / h-db-sumo-squat 不跳；无并脚↔宽距跳换站距的深蹲，做。派单所写 h-squat-jump 库内无此 id（深蹲跳是 t-squat-jump）。
- h-standing-side-crunch：库内 h-standing-knee-to-elbow 为对角转体（另一侧手肘斜碰前抬膝、左右交替）；侧屈类 h-db-side-bend、o-stand-sidebend、h-horse-stance-side-bend、h-towel-overhead-side-bend 均双脚站地；h-side-lying-oblique-v-up 为侧卧。无站姿同一侧肘膝侧屈，做。

## 跳过表（第五批）

无。

## 查重（第六批，开工前）

在 lib499.tsv、all-ids.tsv、existing.tsv、candidates*.md、v3-text 与远端全部分支的 specs/v3-text 文件名，用中英多词查（金字塔/加强侧伸展/pyramid/parsvottanasana/intense side；牛面/gomukhasana/cow face/背后扣手/behind-back clasp；花环/malasana/garland/yogi squat/深蹲保持/合十/prayer squat）：
- h-pyramid-pose：库内无同动作。近似 h-triangle-stretch（侧倒、一臂指天）、h-close-stance-forward-fold-native（并脚前屈）、站姿腿后侧拉伸类（o-stand-ham 扶椅单腿、hamstrings-A/B/C），均不同，做；flags 写明。qua fitness-b9 做过 h-standing-pyramid-fold（扶砖版），两轮未过（V5 肘夹挤）、未入库；本条沿用其腿部闭式解，手改叉腰，扶砖/扶椅写进退阶。
- h-cow-face-arms：库内无同动作（h-towel-behind 背后握毛巾抬臂、t-standing-clasp-chest-opener 背后十指交扣扩胸、h-overhead-triceps-stretch / h-chair-elbow-triceps-stretch / vr4-triceps-overhead-q34r 单臂过头均不同），开做；三轮未过，见跳过表。
- h-garland-pose：与库内 h-sumo-pry 同动作，跳过，见跳过表。

## 跳过表（第六批）

| id | 中文名 | 原因 | 尝试过的办法 |
|---|---|---|---|
| h-garland-pose | 花环式（深蹲开胯保持） | 与库内已发布的 h-sumo-pry「相扑深蹲肘推膝停留 / Sumo Squat Hold with Elbow Pry」是同一个动作：h-sumo-pry 的 spec 为脚尖外开约 38°、脚跟全程踩实，骨盆下沉到 0.47 m 的深蹲（注释写「大腿略低于水平」，不是半蹲马步），双手胸前合十、用手肘把膝盖往外推并停住；文案主口令「两手合十，用手肘把膝盖往外推」、要领「脚后跟踩实、胸口挺起来」，与花环式要领相同。candidates-r7.md 也已记「花环式（= h-sumo-pry）」。按 2026-12-05 规则「同一动作只留一条」不新建。 | 开工前对比 h-sumo-pry spec、v3-text 与 candidates-r7.md 后跳过；未出 spec/预览。两者只差站距与蹲深（花环式双脚略宽于肩、蹲到底），属于同一动作的做法差异，不另建 id。 |
| h-cow-face-arms | 牛面式手臂 | 3 轮未过：第 3 轮姿势已对（右肘竖在头旁、右手下放到上背、左手手背沿脊柱上推，两手在背后靠近，未扣手；双膝 173.7°；无求解警告），但上方右前臂与躯干选区自检为 −8.0 mm（前臂贴上背/颈根处进入躯干胶囊）。按「无穿模」标准与「3 轮不过即跳」规则跳过。 | 第 1 轮：上方肘只到耳高、藏在脑后，右前臂与躯干 −10.5 mm，双踝「按真实腿长限制」；第 2 轮：腿长改 173°、手腕上移后移，肘仍在脑后，−8 mm 量级；第 3 轮：手腕上到颈根（y 1.42）、肘极点放到肩正上方，肘竖起，仍 −8.0 mm。网格级自检（--mesh-clip）不支持躯干选区，无法区分是躯干胶囊（半径 115 mm）偏粗还是真穿模。第 3 轮草稿 spec/配方与检测图留在沙盒 /workspace/work/posehub-fitness/r14e/drafts/，未入 Git。若开哥接受「前臂贴背为真实接触、登记 allowContact forearmR|torso」，可在此基础上续做。 |

## 查重（第七批，开工前）

在 lib499.tsv、all-ids.tsv、existing.tsv、candidates*.md（含 candidates-r7.md 等旧记录）、v3-text 与远端全部分支的 specs/v3-text 文件名，用中英多词查（半月/half moon/ardha chandrasana/侧身平衡；舞王/dancer/natarajasana/抓脚/站姿股四；滑步/侧滑/shuffle/lateral/侧走/侧移/横移/step touch/防守步）：
- h-half-moon-pose：库内与各分支无同动作。近似 h-triangle-stretch、h-extended-side-angle、h-warrior-three（Anti 在做）、h-single-leg-balance-hold、o-supported-hip-airplane，均不同，做；flags 写明。
- h-dancer-pose：库内与各分支无同动作。近似 o-stand-quad / vr-quad-stand-q34r（扶椅站姿大腿前侧拉伸）、h-half-kneeling-quad-stretch，均不同，做；flags 写明。
- h-lateral-shuffle：库内无同名动作。**派单 flags 未列的近似：h-lateral-squat-walk 半蹲侧向走**（已发布，力量类、慢速一步一步侧走 2×5、每步收脚到与胯同宽）；本条为有氧类、蹬地滑步往返计次 3×10、运动准备姿势，判为不同动作，做；flags 写明并留开哥确认。其余近似 n-slider-lateral、h-skater 类、h-carioca-walk、h-lateral-step-lunge、h-step-touch（候选，未入库）均不同。

## 跳过表（第七批）

无。

## 查重（第八批，开工前）

在 lib499.tsv、all-ids.tsv、existing.tsv、candidates*.md（含旧批）、v3-text 与远端全部分支的 specs 文件名，用中英多词含近义名查（弓式/bow/dhanurasana/俯卧抓脚/双手扶脚踝/后弯；鱼式/fish/matsyasana/仰卧抬胸/肘撑后仰/开胸；鹰式/eagle/garudasana/手臂缠绕/交叉手臂）：
- h-bow-pose：库内与各分支无同动作。近似 h-camel-pose（跪姿后弯）、h-superman（手臂前伸不扶脚）、h-cobra、俯卧股四头肌拉伸类，均不同，做；flags 写明。
- h-fish-pose：库内与各分支无同动作。近似 h-supine-cactus-chest、t-reverse-plank-hold、h-sphinx、h-full-bridge-controlled-hold，均不同，做；flags 写明。
- h-eagle-arms：库内与各分支无同动作。近似 h-crossbody、h-bilateral-upper-back-hug、h-cow-face-arms（第六批已跳过），不同；做，但 3 轮未过，见下表。

## 跳过表（第八批）

| id | 中文名 | 原因 | 尝试过的办法 |
|---|---|---|---|
| h-eagle-arms | 鹰式手臂 | 3 轮未过：两前臂网格互相穿入（第 3 轮 forearmL>forearmR 17.7 mm、forearmR>forearmL 32.2 mm，表面间隙 −20 mm），不是「贴合」的真实接触，不能登记 allowContact。根因是本模型上臂短（UA 0.257 m）而肩宽 0.376 m：肘在中线交叉时肘离胸口只剩 ≤0.13 m，前臂并排或缠绕都没有空间。 | 第 1 轮：肘在中线交叉、前臂竖直并排、掌心相对，前臂–前臂间隙 −57 mm、右前臂入左上臂 59 mm，且盆骨偏低（膝 134.6°）、肩前伸偏移造成 37 mm 位置误差；第 2 轮：肘各留在本侧（距中线 3 cm）、前臂在胸前 X 形交叉、右前臂在前，前臂–前臂 −48 mm；第 3 轮：前后错开加大（右前臂前倾 36°、左前臂后倾 20°）、去掉肩前伸，前臂–前臂仍 −20 mm（膝 179.9°，双脚离地 10.8 mm 也需再调）。草稿 spec/配方与第 3 轮检测图在沙盒 /workspace/work/posehub-fitness/r14g/drafts/，未入 Git。站姿/坐姿换法不改变手臂几何，未再试。 |

## 查重（第九批，开工前）

在 lib499.tsv、all-ids.tsv、existing.tsv、candidates*.md（含旧批）、v3-text 与远端全部分支的 specs/v3-text/recipe 文件名，用中英多词含近义名查（跳绳/rope/skip/jump rope/小跳/弹跳/pogo/hop/踮脚/提踵/calf raise；触肩/shoulder tap/平板触肩/plank tap/rotator-cuff；深蹲脉冲/pulse/半程/partial/底部起伏/静蹲/wall sit/马步）：
- h-jump-rope-sim：库内与各分支无跳绳类动作。近似 h-jumping-jack、h-high-knees、h-butt-kicks、提踵类（h-calf-raise、h-db-calf-raise 等）均不同，做；flags 写明。
- h-plank-shoulder-tap：与库内已发布的 rotator-cuff-A「俯撑交替触肩 / Plank Shoulder Taps」同动作，跳过，见下表。
- h-squat-pulse：库内无同动作。近似 h-squat、w-wall-sit、h-horse-stance、h-pop-squat、h-deep-squat-heel-raise 均不同，做；flags 写明。

## 跳过表（第九批）

| id | 中文名 | 原因 | 尝试过的办法 |
|---|---|---|---|
| h-plank-shoulder-tap | 高位平板触肩 | 与库内已发布的 rotator-cuff-A「俯撑交替触肩 / Plank Shoulder Taps」是同一个动作（r2-v40/main 已有，直臂俯撑、左右手交替摸另一侧肩膀）。2026-12-05 fitness-meta-r1 已因「h-plank-shoulder-tap≈rotator-cuff-A」按开哥规则「重复动作只留一条」去掉（保留库内旧条）；Anti fitness-b10-anti 做过同 id，未入库。不新建。 | 开工前查 all-ids.tsv、existing.tsv、2026-12-05 去重记录与远端分支（fitness-b10-anti 有 h-plank-shoulder-tap 配方/预览，未入库）后跳过；未出 spec/预览。h-bear-shoulder-tap（熊爬位膝悬空）是另一条，不受影响。 |

## 查重（第十批，开工前复核）

在 lib499.tsv、all-ids.tsv、existing.tsv、candidates*.md（含 candidates-r14b.md 研究结论）、v3-text 与远端全部分支（`git fetch --all` 后 specs/v3-text 文件名），用中英多词查（后仰/背伸/后弯/back extension/backbend/McKenzie/扶腰；树式/tree/vrksasana/单脚站/single-leg balance/脚贴腿；扭转三角/revolved/parivrtta/triangle/三角/扭转/twist）：
- h-standing-back-extension：库内与各分支无站姿后仰。近似 h-cobra（俯卧）、h-camel-pose（跪姿深后弯）、erectors-B/C（器械背伸）、h-prone-y-back-extension-hold（俯卧），均不同，做；flags 写明。
- h-tree-pose：库内与各分支无同动作。近似 h-single-leg-balance-hold、o-stand-quad、h-dancer-pose，均不同，做；flags 写明。
- h-revolved-triangle：库内与各分支无同动作。近似 h-triangle-stretch（qua/fitness-r14）、h-pyramid-pose、h-half-moon-pose、h-world-greatest-stretch，均不同，做；flags 写明。

## 跳过表（第十批）

无。

## 查重（第十一批，开工前复核）

在 lib499.tsv、all-ids.tsv、candidates*.md（含 candidates-r14b.md 研究结论）、v3-text 与远端全部分支（`git fetch --all` 后 266 个远端分支，含 origin/antigravity/fitness-r14-anti 的 specs/v3-text 文件名），用中英多词查（海豚/dolphin/forearm down dog/前臂下犬；蛙/frog/heel squeeze/俯卧抬膝/脚跟相贴；站立劈叉/standing split/urdhva prasarita/arabesque）：
- h-dolphin-pose：库内与各分支无同动作。近似 h-dd-shoulder（手掌撑直臂）、h-forearm-plank（身体一条直线）、h-pike-pushup（动态屈肘），均不同，做；flags 写明。
- h-prone-frog-heel-lift：库内与各分支无同动作。近似 n-prone-hip-ext（单腿）、h-superman（手脚伸直）、h-donkey-kick（四点跪）、h-frog-pump（仰卧蛙式臀桥），均不同，做；flags 写明。
- h-standing-split：库内与各分支无同动作（Anti 分支上无 h-warrior-three 文件，仍按「在做」区分）。近似 h-warrior-three、h-half-moon-pose、h-db-single-leg-rdl，均不同，做；flags 写明。

## 跳过表（第十一批）

无。

## 查重（第十二批，开工前复核，含远端分支）

- h-supine-pelvic-tilt：库内与各分支（HEAD 正文 grep pelvic tilt / 骨盆后倾 / imprint，本地与 origin 全部分支 specs/production 文件名 grep pelvic/lever）无同动作，只有 abs-B/abs-C、h-half-kneeling-overhead-reach 文案里删掉「骨盆后倾」字样的记录。近似 o-floor-glute-bridge（臀离地）、h-crunch、h-reverse-crunch、w-dead-bug，均不同，做；flags 写明。
- h-tuck-front-lever：库内与各分支无 front lever / 前水平 / tuck lever（只有 h-long-lever-copenhagen-hold，名字含 lever，不同动作）。近似 t-hanging-leg-raise、h-straight-arm-hang-native、scapular-B、t-floor-tuck-hold、t-tuck-planche，均不同，做；flags 写明。

## 跳过表（第十二批）

无。

## 查重（第十三批，开工前复核，含远端分支）

在 lib499.tsv、all-ids.tsv、candidates*.md、HEAD 的 catalog 与 drill-anim/specs，以及远端 fitness/r14/hark/qua/anti 全部分支的 catalog/production 与 specs（git grep 正文），用中英多词查（double-leg-lift / 双腿并拢侧抬 / 双腿侧抬 / Double Leg Lift；star-jump / 星形跳 / Star Jump；line-hop / 跳线 / Line Hop / ski hop / lateral hop / 左右跳），只命中候选表本身，库内与各分支无同动作：
- h-side-lying-double-leg-lift：近似 t-side-lying-straight-leg-abduction（只抬上腿）、h-side-lying-oblique-v-up（上身和双腿一起抬成 V）、h-inner-thigh（只抬下腿），均不同，做；flags 写明。
- h-star-jump：近似 h-jumping-jack、h-squat-jump / o-squat-jump-stick / t-squat-jump、h-pop-squat、h-frog-jump，均不同，做；flags 写明。
- h-lateral-line-hop：近似 h-pogo-hop、h-skater-bound、h-lateral-shuffle、h-jump-rope-sim，均不同，做；flags 写明。

## 跳过表（第十三批）

无。

## 查重（第十四批，开工前复核，含远端分支）

在 all-ids.tsv、candidates-r14d.md、HEAD 的 catalog 与 drill-anim/specs，以及远端 qua/fitness-r14 @2e17d9d7、antigravity/fitness-r14-anti @a7ee6ece、hark/fitness-r14 @a98390ec、qua/user-fix-r1 @f6e6ace6 的 v3-text 与 specs（文件名 + git grep 正文），用中英多词查（含已跳过的 h-side-lying-pushup；downdog / down-dog / calf pedal / walking the dog / 下犬交替 / 踩脚跟；side-lying push / side push-up / 侧卧撑起 / 侧卧推；squat to side / squat side leg / squat abduction / 深蹲侧抬 / 深蹲侧踢 / 深蹲外展），只命中已知近似动作，无同动作：
- h-downdog-calf-pedal：近似 h-dd-shoulder（胸口下压）、h-three-legged-dog（qua，抬一条腿停住）、h-plank-to-down-dog（平板↔下犬往返）、h-wall-calf（扶墙静拉），均不同，做；flags 写明。
- h-side-lying-pushup：近似 triceps-A（窄距俯卧撑）、h-chair-dip、h-wall-triceps-extension，库里无侧卧推起类，不重复；但做不出（见跳过表）。
- h-squat-side-leg-raise：近似 h-squat、h-side-leg-raise，组合式先例 h-reverse-lunge-knee-drive、h-sumo-squat-calf-raise，做；flags 写明。

## 跳过表（第十四批）

| id | 中文名 | 跳过原因 |
|---|---|---|
| h-side-lying-pushup | 侧卧单臂撑起 | 关键帧阶段判定（未出全周期预览）：下侧手臂「收在胸前抱住上侧腰」与上侧手臂「手掌撑在胸前地面」在身体前方必然交叉——下侧手臂从贴地的肩膀横过胸前到上侧腰，上侧手臂从上面的肩膀经胸前落到地面。试了 4 种摆法（掌位 [-0.11,0.115]～[-0.08,0.19] m、下臂肘朝前/贴身/朝上、躯干侧屈 11–34°），网格检测始终穿模：右前臂进左上臂 +17～+59 mm、左掌进躯干 −6～−15 mm；把撑地掌挪到下臂外侧（离胸 ≥27 cm）则底部手肘已伸直、没有撑起幅度（侧躺时上肩离地约 43 cm，手臂只有约 48 cm）。另外顶端伸直对躯干侧屈角极敏感（31.8° 肘 172.7°、32.15° 即被引擎限制躯干）。可做的改法需开哥定：① 下侧手不抱腰、改为前伸平放地面（手固定、随上身抬起屈肘）；② 下侧手臂伸直放头顶上方。草稿在 posehub-fitness/tmp/skipped/h-side-lying-pushup/（spec、recipe）。 |

## 查重（第十五批，开工前复核，含基线 id 与远端分支）

研究表 candidates-r14e.md 漏查过基线 id（lats-B、scapular-B 都撞过），本批开工前另按基线 id 前缀（quadriceps-/glute-max-/biceps-/deltoids-/lats-/scapular-/adductors-/hamstrings-/hip-abductors-/hip-flexors- 等）和中英近义名（squat curl / squat to curl / curl squat / 深蹲弯举 / 深蹲接弯举 / 弯举深蹲；lateral lunge knee / side lunge knee / 侧弓步提膝 / 侧弓步接提膝 / skater lunge）复查 lib499.tsv、all-ids.tsv、candidates*.md，以及 HEAD 与远端 qua/fitness-r14 @9d66ecc7、antigravity/fitness-r14-anti @a7ee6ece、qua/user-fix-r1 @f6e6ace6、hark/fitness-r14 @6eb48cc4 的 catalog 与 drill-anim/specs（文件名 + git grep 正文）：
- h-db-squat-curl：无同动作，只命中近似 h-squat、h-goblet-squat、h-db-sumo-squat（只蹲），h-db-curl、h-db-hammer-curl、h-db-reverse-curl、h-db-zottman-curl、h-chair-seated-db-concentration-curl（只弯举），h-db-squat-press、h-db-curl-to-press（qua 分支，组合式先例）；基线无 biceps- 前缀条目；做，flags 写明。
- h-lateral-lunge-knee-drive：同样复查无同动作（近似 h-lateral-step-lunge、h-skandasana-hold、h-reverse-lunge-knee-drive、h-march-in-place、hip-flexors-B）；按开哥 14:23 两路并行安排改由第二路（hark/fitness-r14-l2）做，本分支不做。
- h-db-half-get-up：= deltoids-B「哑铃半程土耳其起立」，研究表漏查，不做（见跳过表）。

## 跳过表（第十五批）

| id | 中文名 | 跳过原因 |
|---|---|---|
| h-db-half-get-up | 哑铃半程土耳其起立 | = deltoids-B，研究表漏查（基线 deltoids-B「哑铃半程土耳其起立 / Dumbbell Half Turkish Get-Up」已收），同一动作只留一条，不做。 |

## 查重（第二路 hark-r29，开工前复核，含远端分支）

开工前先确认 /workspace/work/ph-r14（第一路 hark-r28）没有 h-lateral-lunge-knee-drive 的 spec/recipe。查重范围：posehub-fitness 的 lib499.tsv、all-ids.tsv、candidates*.md，HEAD 的 catalog 与 drill-anim/specs，以及远端 qua/fitness-r14 @9d66ecc7、hark/fitness-r14 @1e12d60b、antigravity/fitness-r14-anti @9bcd3e21、qua/user-fix-r1 @f6e6ace6 的 catalog/production、v3-text、ai-tags（文件名 + git grep 正文）；中英多词：侧弓步、侧跨步、提膝、哥萨克、lateral lunge、side lunge、lateral step、knee drive、knee raise、cossack。

- h-lateral-lunge-knee-drive：库里无「侧弓步 + 不落地提膝」组合，做。近似：h-lateral-step-lunge（侧弓步后并脚，不提膝）、h-reverse-lunge-knee-drive（后撤弓步接提膝，矢状面）、h-skandasana-hold / adductors-A（深位侧蹲停留/换重心，不提膝）、h-standing-knee-to-elbow（原地提膝碰肘）；区别写进 review.flags。
- 全库 git grep「弓步.{0,3}提膝 / lunge…knee drive|raise|up」只命中 h-reverse-lunge-knee-drive（fitness-b5-anti）一条「弓步接提膝」类，已写 flag；h-lateral-lunge 已在先前查重判定 = h-lateral-step-lunge 跳过，库内无此 id，flag 写明；h-squat-side-leg-raise（深蹲接侧抬腿）为同批组合式近似，flag 写明。

## 查重（第二路 hark-r31，开工前复核，含远端分支）

开工前确认 HEAD 05382d8a 与 origin/hark/fitness-r14-l2 一致，/workspace/work/ph-r14（hark-r30）无 h-single-leg-rdl-knee-drive。查重范围：posehub-fitness 的 lib499.tsv、all-ids.tsv、candidates*.md，HEAD 的 catalog 与 drill-anim/specs，以及远端 qua/fitness-r14 @49dbe0d9、qua/fitness-r14-l2 @49dbe0d9、hark/fitness-r14 @3c175645、hark/fitness-r14-l2 @05382d8a、antigravity/fitness-r14-anti @368b01e9、qua/user-fix-r1 @f6e6ace6 的文件名与 catalog/specs 正文；中英多词：硬拉提膝、硬拉接提膝、前倾接提膝、单腿硬拉+提膝、RDL to/with knee、RDL…knee drive、deadlift…knee drive/raise、rdl-knee。

- h-single-leg-rdl-knee-drive：库里无「单腿前倾 + 起身不落地提膝」组合，做（candidates-r14g 第 4 条）。正文 grep 无命中；文件名只命中单腿前倾类 hamstrings-A（徒手单腿罗马尼亚硬拉）、o-supported-single-leg-rdl（扶椅）、h-db-single-leg-rdl（单手哑铃）与提膝组合类 h-reverse-lunge-knee-drive、h-lateral-lunge-knee-drive，均不提膝或不前倾；另近似 h-single-leg-balance-hold（单脚静止站）。区别写进 review.flags。

## 查重（第二路 hark-r39，开工前复核，含远端分支）

开工前确认 HEAD 6ed3385c 与 origin/hark/fitness-r14-l2 一致。查重范围：posehub-fitness 的 lib499.tsv、all-ids.tsv、candidates*.md，HEAD 的 catalog、v3-text 与 drill-anim/specs，以及全部远端分支（含 qua/fitness-r14 @f0d09962、qua/fitness-r14-l2 @f0d09962、hark/fitness-r14 @74697cbf、antigravity/fitness-r14-anti @368b01e9）的文件名；中英多词：起坐、起坐推举、仰卧起坐推举、卷腹推举、推举、sit-up、situp、sit up、sit-up press、press、get-up。

- h-db-sit-up-press：库里无「起坐到坐直 + 过头推举」组合，做（candidates-r14h 第 8 条）。最接近 h-sit-up（徒手抱胸起坐、无推举）；推举类 h-db-z-press（qua 分支，坐地不起坐）、h-chair-seated-db-shoulder-press、h-db-press 只推举；h-db-pullover-crunch（qua 分支）只卷到肩胛离垫、直臂上拉。区别写进 review.flags。

## 查重（第二路 hark-r40，开工前复核，含远端分支）

开工前确认 HEAD de323aec 与 origin/hark/fitness-r14-l2 一致。查重范围：posehub-fitness 的 lib499.tsv、all-ids.tsv、existing.tsv、candidates*.md，HEAD 的 catalog、v3-text 与 drill-anim/specs，以及全部远端分支的 specs / v3-text 文件名（含 qua/fitness-r14 @f0d09962、qua/fitness-r14-l2 @f0d09962、hark/fitness-r14 @25cd34d0、antigravity/fitness-r14-anti @368b01e9）；中英多词：毛巾推举、静力推举、毛巾肩推、等长推举、毛巾…推、静力…推；towel press、isometric press、iso shoulder press、towel-isometric、isometric shoulder。

- h-towel-isometric-press：0 命中，做（candidates-r14i 第 1 条）。`毛巾` 只中 h-towel-isometric-curl、h-towel-pass、h-towel-behind 等（无推举）；`静力/isometric` 只中 h-towel-isometric-curl、t-standing-neck-isometric、候选 h-towel-isometric-deadlift（研究表）。最接近 h-towel-isometric-curl（站姿脚踩毛巾、往上弯举）；推举类 h-chair-seated-db-shoulder-press、h-db-press 为哑铃动态推举。区别写进 review.flags。

## 查重（第二路 hark-r41，开工前复核，含远端分支）

开工前确认 HEAD d5dbf494 与 origin/hark/fitness-r14-l2 一致。查重范围：posehub-fitness 的 lib499.tsv、all-ids.tsv、existing.tsv、candidates*.md，以及远端分支的 drill-anim/specs、catalog/production/v3-text、catalog/ai-tags/actions 文件名与正文（hark/fitness-r14-l2 @d5dbf494、hark/fitness-r14 @67870f34、qua/fitness-r14 @2bc5f373、qua/fitness-r14-l2 @94139e2e、antigravity/fitness-r14-anti @368b01e9、qua/user-fix-r1 @f6e6ace6、release/fitness-meta-r1 @c035e7b5、main @9f22b132）；中英多词：侧弯推举、弯腰推举、侧折推举、侧推举、折身推、风车、推举、侧弯、侧屈；bent press、bent-press、side press、windmill。

- h-db-bent-press：0 命中，做（candidates-r14i 第 6 条）。`风车/windmill` 只中 h-db-windmill（及 h-supine-straddle-upper-back-shift 正文里的 windmills 一词）；推举类中文名只有站姿/坐椅/坐地/半跪/古巴/阿诺德/泰特/深蹲推举、弯举接推举、后撤弓步接单臂推举（均为手臂推）；侧弯/侧屈类只有站姿举手侧屈、毛巾过头侧屈、马步单臂过头侧屈、单手哑铃站姿侧屈、仰卧香蕉式侧弯（不持铃推举）；侧平板类为撑地侧卧支撑。最接近 h-db-windmill（先举过头锁直再侧折，手臂全程直），区别写进 review.flags。

## 查重（第二路 hark-r41b，B站「刀刻特Yao」，开工前复核，含远端分支）

工作副本 ph-r41 从 origin/hark/fitness-r14-l2 @5c10fe0b 开出。查重范围：main 与全部 271 个远端分支（含 hark/fitness-r14-l2、hark/fitness-r14 @67870f34、qua/fitness-r14 @95022d86、qua/fitness-r14-l2 @95022d86、antigravity/fitness-r14-anti @763d5ab2）的 drill-anim/specs 文件名（two-chair / chair-bridge / bridge-leg / elevated 等），以及 posehub-fitness 的 all-ids.tsv 中文名（双椅 / 两把椅  / 椅…挺身 / 桥）。

- h-two-chair-bridge-leg-lift：0 命中，做（candidates-r14-yao 第 3 条，云上铁板）。最近：w-feet-on-chair-bridge（肩在地、屈膝脚踩椅）、h-chair-single-leg-hip-thrust（上背靠椅沿、一脚踩地臀推）、h-chair-straight-leg-bridge（qua 分支，肩在垫、脚跟搭椅直腿上下挺胯）、t-chair-support-hold（双椅直臂支撑，名称含「双椅」但是撑手）。区别写进 review.flags。
## 查重（r14j hark-wallabd，开工前复核，含远端分支）
新分支 hark/fitness-r14-wallabd 从 origin/hark/fitness-r14-l2 @c78fefe7 开出。查重范围：全部 269 个远端分支的 drill-anim/specs 与 catalog/production 文件名（wall-elbow / elbow-abduction / abduction-hold / isometric-abduction / wall-shoulder），main、hark/fitness-r14 @67870f34、hark/fitness-r14-l2、qua/fitness-r14 @95022d86、qua/fitness-r14-l2、antigravity/fitness-r14-anti @763d5ab2、release/fitness-meta-r1 的 v3-text 中文名（侧墙 / 外推 / 肩外展 / 屈肘…推墙），以及 posehub-fitness 的 all-ids.tsv、lib499.tsv、existing.tsv。
- h-wall-elbow-abduction-hold：0 命中，做（candidates-r14j 第 1 条）。`侧墙` 只中 h-wall-hip-press-hold（antigravity，侧墙单腿顶膝静撑，练胯侧）；`外推` 只出现在 h-sumo-pry、o-stand-crossreach、s-figure4、h-db-windmill、hamstrings-B 正文。最接近 h-wall-hip-press-hold（同一侧墙静撑思路，换成膝盖）与 h-db-lateral / h-chair-seated-db-lateral-raise（哑铃侧平举，动态）。区别写进 review.flags。
