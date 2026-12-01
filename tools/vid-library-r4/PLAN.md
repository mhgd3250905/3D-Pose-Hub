# 视频素材库 · 完整缺口清单与优先级（r2 规划，r3 / r4 更新状态，2026-12-01）

开哥 2026-12-01 11:12：素材库范围扩大到久坐拉伸、徒手拉伸等场景，缺什么由 hark-sk 定计划统筹推进。hark-qua 11:31：r1 格式可直接合；每段附关键点 JSON；交付推 `qa/vid-library-r1` 的 `deliver/r2/`；**托马斯准备 / 发力 / 定格三段新编排 P0，排在久坐之前（下一批首项）**；带发带特效版 P1；**俯视不做**。
只在 Pose-Hub 本地建档（vid- 片段），不进线上 pack；合并 main、tag、发 pack、切指针仍先问开哥。规格 / 命名沿用 r1（`tools/vid-library-r1/README.md`），r2 起每段附 `<clip>.keypoints.json`。

## 0. 总览

- 清单共 **78 项**（一项 = 一段或一对错对；`{a,b}` 表示同一项的几个版本）：D 6，A 12，H 39，B 9，C 6，F 6。（r3 把 B 表「托马斯 5 对」一行拆成 已做 2 行 + 待做 1 行，计数仍按原 78 项。）
- 表中「r4」= r2 规划时排在 r3、r3 改为只做托马斯后顺延的项。
- 优先级：P0 29、P1 31、P2 18。来源：复用线上动作只换机位 / 裁切 40，基于线上动作改设定点的错对变体 8，新编 30。
- r2 做了其中 9 项 = 10 段；原计划的 `vid-h-desk-fig4-q34r` 因线上动作自带穿模撤出，改 P1「需先修动作」。
- **r4 做了 13 段 / 13 套母帧**（见第 3c 节）：B 坐姿四字错对 1 对（qua EP.03 P0，最高优先），H 练法腕 / 肩复用 5 段（其中 3 项为 r4 新入表：腕侧摆、前臂旋转、转胯画圈；另新入表扶椅开髋门因腾位置顺延 r5，入表后清单共 83 项），F 点头 / 指向，C 揉后腰 / 得意叉腰，A/B 低头看手机空手错对 1 对。撤出：`vid-h-shoulder-claspchest-side`（线上 t-standing-clasp-chest-opener 自带 forearmL|forearmR −12.1 mm 负间隙 + 27 个求解警告帧，需先修动作）；`vid-h-hip-pelviscircle-q34`（线上 n-pelvis-circle 求解重，沙箱关键点两次 6 分钟无输出被看门狗杀，撤出顺延 r5）。
- **r3 做了 D 托马斯三段（1 项 = 12 段）+ B 托马斯错对 2 组（4 段）= 16 段 / 9 套母帧**（见第 3b 节）；本批无撤出项、无穿模项。
- 排序原则：① qua 点名的 bboy 主线（托马斯三段）最先；② 能用线上动作直接复用的先做（只换机位，质量已过线上验收、成本最低）；③ 错对与常见错误优先于单段练法（科普视频最缺）；④ 需要新道具 / 新手型的往后，等框架补齐。

| 类别 | 项数 | P0 | P1 | P2 |
|---|---|---|---|---|
| D 地板技巧（bboy） | 6 | 4 | 2 | 0 |
| A 久坐 / 日常场景 | 12 | 4 | 5 | 3 |
| H 练法（椅上 + 徒手拉伸） | 39 | 11 | 17 | 11 |
| B 错与对 | 9 | 4 | 3 | 2 |
| C 反应 | 6 | 3 | 2 | 1 |
| F 串场 | 6 | 3 | 2 | 1 |

## 1. 线上动作库可直接复用的拉伸 / 热身 / 徒手动作（r2-v40，按部位）

来源：`tools/r2-v40/publish/base-r2-v39/catalog.json`（300 个动作）中 category = stretch / mobility 的 103 个，按第一目标肌群归部位（括号：体位·道具·兼顾部位；「v40改」= r2-v40 换过配方的 39 个之一，其新配方不在本分支，复用前先取 r2-v40 发布分支的配方）。力量类里可当场景用的另列：`h-chair-sit-to-stand` 坐站、`h-calf-raise` 扶墙提踵、`h-squat` 深蹲、`t-pike-hold` 派克（≈下犬）、`h-bear-plank` 熊爬、`t-step-jack-arm-circles` 开合踏步 + 绕臂。

| 部位 | 数 | 动作 |
|---|---|---|
| 颈 | 2 | `t-neck-wrist-finger-wakeup` 站姿颈腕指唤醒（站·徒手·腕/前臂）；`t-standing-neck-side-stretch` 站姿颈侧拉伸（站·徒手） |
| 肩 | 6 | `h-chair-elbow-triceps-stretch` 扶椅屈肘手臂后侧拉伸（站·椅·上背）；`h-crossbody` 交叉臂肩后侧拉伸（站·徒手）；`h-overhead-triceps-stretch` 站姿过头手臂后侧拉伸（站·徒手）；`h-towel-pass` 毛巾过头转肩（站·毛巾·胸）；`h-wall-angel` 靠墙天使（站·墙·上背）；`t-seated-shoulder-ext-slide` 后撑肩部滑行（坐·垫·胸） |
| 胸 | 7 | `h-doorframe-forearms-pec-native-r3` 门框双前臂胸部拉伸（站·门框）；`h-seated-reachback` 坐姿后撑滑臀（坐·垫·肩）；`h-standing-arm-extension-stretch` 站姿双臂后抬开肩（站·徒手·肩）；`h-supine-cactus-chest` 仰卧仙人掌开胸（仰·垫·肩）；`h-towel-behind` 背后握毛巾抬臂（站·毛巾·肩）；`h-wall-pec` 靠墙单臂胸肌拉伸（站·墙·肩）；`t-standing-clasp-chest-opener` 背后十指交扣扩胸（站·徒手） |
| 上背 | 8 | `h-bilateral-upper-back-hug` 双臂环抱上背拉伸（站·徒手）；`h-chair-lat` 扶椅侧背拉伸（站·椅）；`h-chair-tspine` 跪姿扶椅开上背（跪·椅/垫）；`h-dd-shoulder` 下犬式压肩（俯·垫·胸）；`h-kneeling-thread-needle` 跪姿穿针（四足·垫）；`h-open-book` 侧卧开书式（侧卧·垫·胸）；`h-quadruped-open` 跪撑单臂开胸（四足·垫·胸）；`o-wall-hip-hinge-stretch` 扶墙俯身拉背（站·墙） |
| 下背/脊柱 | 10 | `h-banana` 仰卧香蕉式侧弯（仰·垫·上背）；`h-catcow-quad` 跪撑猫牛式（四足·垫）；`h-cobra` 眼镜蛇式（俯·垫）；`h-knee-hug` 仰卧抱膝（仰·垫·臀）；`h-supine-heel-slide` 仰卧脚跟滑（仰·垫）；`h-supine-twist` 仰卧屈膝扭转（仰·垫）；`o-seated-catcow` 坐姿猫牛式（坐·椅·上背）；`o-seated-sidebend` 坐椅单臂侧伸（坐·椅·上背）；`o-seated-twist` 坐姿扶椅扭转（坐·椅·上背·v40改）；`o-stand-sidebend` 站姿举手侧屈（站·徒手·上背） |
| 髋屈肌 | 8 | `h-couch-stretch` 后脚搭凳沙发拉伸（跪·椅/垫·股四）；`h-hip-gate` 扶椅站姿开髋门（站·椅·臀）；`n-leg-circles` 仰卧直腿画圈（仰·垫·臀+内收·v40改）；`n-pelvis-circle` 站姿转胯画圈（站·徒手·臀+下背/脊柱）；`n-thomas-test` 仰卧单膝抱胸（托马斯测试）（仰·垫）；`o-stand-lunge` 扶椅弓步拉胯前（站·椅）；`s-kneel-hipflex` 半跪髋前侧拉伸（跪·垫）；`s-lizard` 蜥蜴式低弓步（跪·砖/垫·内收） |
| 臀 | 20 | `h-9090-liftoff` 90/90 后腿主动抬起（坐·垫）；`h-quad-cars` 跪撑抬膝画圈（四足·垫·髋屈肌）；`h-quadruped-rockback` 跪撑平背后坐（四足·垫·髋屈肌）；`h-reverse-clam` 侧卧反向蚌式（侧卧·垫）；`n-chair-wiper` 坐椅雨刷（膝内倒）（坐·椅）；`n-prone-ir` 俯卧小腿外摆（俯·垫）；`n-seated-ir-drop` 坐姿后撑单膝内倒（坐·垫）；`n-windshield` 仰卧雨刷式（仰·垫·下背/脊柱）；`o-seated-fig4` 坐姿四字前压（坐·椅）；`o-seated-hip-er` 坐椅小腿向内摆（坐·椅）；`o-stand-crossreach` 扶椅站姿交叉侧伸（站·椅·下背/脊柱）；`o-supported-hip-ir` 扶椅小腿向外摆（站·椅）；`s-9090` 90/90 坐姿换髋（坐·垫）；`s-figure4` 仰卧4字臀部拉伸（仰·垫）；`s-pigeon` 鸽子式（俯·砖/垫·髋屈肌·v40改）；`t-9090-back-knee-lift` 90/90 后腿膝盖抬起（坐·垫·v40改）；`t-9090-hip-switch-planted` 90/90 换髋（双脚不动）（坐·垫）；`t-quadruped-straight-leg-raise` 四足直腿后上抬（四足·垫）；`t-high-plank-back-kick` 宽分腿平板直腿上抬（俯·垫）；`t-prone-straight-leg-raise` 分腿趴姿直腿后踢（俯·垫·腘绳） |
| 腘绳 | 7 | `h-chair-progressive-front-split-native` 扶椅渐进前后劈叉（跪·椅/垫·髋屈肌）；`h-close-stance-forward-fold-native` 并脚站立体前屈（站·徒手）；`n-half-split` 半跪半劈叉（扶砖）（跪·砖/垫·v40改）；`n-wide-fold` 站姿宽距体前屈（扶椅）（站·椅·内收）；`o-seated-ham` 坐姿大腿后侧拉伸（坐·椅·v40改）；`o-stand-ham` 扶椅站姿大腿后侧拉伸（站·椅）；`s-seated-fold` 坐姿体前屈（坐·垫） |
| 股四 | 2 | `h-half-kneeling-quad-stretch` 半跪手拉脚大腿前侧拉伸（跪·垫·髋屈肌）；`o-stand-quad` 扶椅站姿大腿前侧拉伸（站·椅·髋屈肌） |
| 内收 | 15 | `h-adductor-rock` 四足单腿侧伸后摇（四足·垫）；`h-band-leg-out` 仰卧弹力带单腿向外落（仰·弹力带/垫·腘绳·v40改）；`h-butterfly-active` 仰卧蝴蝶式开合腿（仰·垫）；`h-sumo-pry` 相扑深蹲肘推膝停留（站·徒手·臀）；`h-wall-straddle` 靠墙仰卧V字分腿（仰·墙/垫·v40改）；`n-slider-lateral` 滑垫侧向滑（站·滑垫）；`n-squat-shift` 低位蹲姿左右移重心（站·徒手·股四+臀）；`n-straddle-fold` 坐姿分腿体前屈（坐·砖/垫·腘绳·v40改）；`s-butterfly` 蝴蝶式（坐·垫）；`s-frog` 青蛙式（四足·垫）；`t-straddle-active-lift` 分腿坐姿抬腿（坐·垫·臀+髋屈肌·v40改）；`t-wide-side-squat-shift` 宽距侧蹲左右移重心（站·徒手·股四+臀）；`t-supine-straddle-open-close` 仰卧直腿大分腿慢开合（仰·垫）；`t-standing-straddle-hands-floor` 站姿分腿俯身撑地（站·垫·腘绳）；`t-wall-leg-arc-swing` 面墙画弧摆腿（站·墙·臀·v40改） |
| 小腿/踝 | 7 | `h-knee-wall-dorsiflexion-native` 膝盖碰墙脚踝活动（站·墙·v40改）；`h-kneeling-instep-stretch` 跪姿脚背拉伸（跪·垫）；`h-wall-calf` 靠墙小腿拉伸（站·墙）；`h-wall-calf-bent-knee` 扶墙屈膝小腿拉伸（站·墙）；`o-supported-ankle-eversion` 扶椅脚底向外翻（站·椅·v40改）；`o-supported-ankle-inversion` 扶椅脚底向内翻（站·椅·v40改）；`o-supported-ankle-pump` 扶椅悬空勾绷脚（站·椅） |
| 腕/前臂 | 11 | `forearms-A` 跪姿多方向腕部摇摆（四足·垫）；`h-standing-forearm-rotation` 站姿屈肘前臂旋转（站·徒手）；`h-standing-wrist-deviation` 站姿手腕侧摆（站·徒手）；`h-standing-wrist-extensor-stretch` 站姿前臂背侧拉伸（站·徒手）；`h-wall-palm-lift` 指尖贴墙抬掌根（站·墙）；`h-wall-wrist-flexor-stretch` 站姿扶墙前臂拉伸（站·墙）；`t-kneeling-wrist-flexor-stretch` 跪姿前臂拉伸（四足·垫）；`t-standing-wrist-flexor-stretch` 站姿屈腕拉伸（站·徒手）；`t-quadruped-wrist-shift` 跪姿撑地三向移重（掌心）（四足·垫）；`t-quadruped-wrist-circle` 跪姿撑地上身绕圈（掌心）（四足·垫）；`t-quadruped-backhand-press` 跪姿手背撑地挤压（四足·垫） |

缺口（库里没有、要新编的）：婴儿式；真正的下犬式（现有派克 / 下犬压肩近似）；颈部四方向（只有站姿颈侧拉、颈腕指唤醒）；坐姿颈侧拉；坐姿肩胛后缩；椅背胸椎伸展；所有「日常姿态 / 反应 / 串场」类（不是训练动作）。

## 2. 缺口清单（按优先顺序）

道具现状：有 办公椅 `officeChair`、普通椅 `chair`、墙、门框、瑜伽垫 / 砖、毛巾、弹力带。**没有桌子、手机、键盘 / 电脑、沙发**。做法：
- 手机：先用「手势示意」（双手胸前捧握、拇指点按，无手机模型），后续加一个跟随手骨的薄盒道具（新 prop 类型，需在 r3 框架加 `page/props-vid.js`，不动现有渲染器）。
- 桌子 / 键盘：简模道具（盒形桌面 + 四腿、薄盒键盘，日漫平涂同一材质），同上加新 prop 类型；在此之前打字类不做。
- 竖拇指 / 食指指向：V5 手型 `SHAPES` 里没有，要在 `drill-anim/lib/flare2-r2.mjs` 旁加 vid 专用手型（新文件，不改现有手型）。

**P1 道具缺口（统筹 2026-12-01 定）**：桌子（含键盘）、手机两个简模道具列为 P1。打字类（`vid-a-desk-typing-q34`、`vid-b-desk-typing-*`）等桌子；看手机类先用手势示意出，手机道具补上后可重出。

### D 地板技巧（bboy）（6）

| 优先级 | id | 内容 | 来源 | 机位 | 道具 | 状态 |
|---|---|---|---|---|---|---|
| P0 | `vid-d-thomas-{prep,drive,hold}-{q34,side}[-slow]` | 托马斯三段：准备（分腿撑地站定 → 甩腿起势进圈）/ 发力（换手 41 起一圈半）/ 定格（减速收圈 → 双手撑地落腿定住），三段首尾相接 + 慢放 | 由线上循环生成（`tools/vid-library-r3/thomas/author-thomas.py`，上身 = 循环原样，新编只有腿） | q34 / side | — | **r3 本批**（侧撑定格未做，见第 5 节） |
| P0 | `vid-d-windmill-*` | 风车（整圈 + 慢放 + 俯视轨迹） | Pose Studio 动画（待编） | q34 | — | bboy 待办 |
| P0 | `vid-d-flareswing-*` | Flare 摆腿 | 待编 | q34 / side | — | bboy 待办 |
| P0 | `vid-d-freeze-handstand-*` | 倒立 / 定格 | 复用 t-wall-handstand-hold 等或新编 | q34 | 墙 / 垫 | bboy 待办 |
| P1 | `vid-d-bridge-*` | 桥 | 待编 | side | 垫 | bboy 待办 |
| P1 | `vid-d-thomas-loop-fx-q34` | 托马斯带刺猬头 + 火焰特效版（与线上 App 托马斯同款） | = r1 托马斯母帧 hair spiky + fx all | q34 | — | 待（qua 11:31 定 P1） |

### A 久坐 / 日常场景（12）

| 优先级 | id | 内容 | 来源 | 机位 | 道具 | 状态 |
|---|---|---|---|---|---|---|
| P0 | `vid-b-sit-slouch-{wrong,right}-side` | 坐姿驼背骨盆后倾头前伸 vs 坐正（错对，只差设定点） | 新编 vid-b-sit-upright + slouch 轨 | side | 办公椅 | r2 本批 |
| P0 | `vid-a-desk-standupback-q34` | 久坐起身：手撑大腿站起→双手扶后腰轻后仰→坐回 | 新编 | q34 | 办公椅 | r2 本批 |
| P0 | `vid-a-phone-neck-sit-q34` | 坐着低头看手机（双手胸前捧握、拇指点、颈前屈 35°） | 新编（手势示意，无手机模型） | q34 / side | 办公椅 | 侧面版 = r4 错对的错（`vid-b-phone-neck-wrong-side`）；q34 单段待（同 spec 换机位） |
| P0 | `vid-b-phone-neck-{wrong,right}-side` | 低头看手机 vs 手机抬到眼前、耳肩一线（错对） | 新编 `vid-b-phone-upright` + 常量 neck 轨（空手示意，无手机模型；手机道具补上后可重出） | side | 办公椅 | **r4 本批** |
| P1 | `vid-a-desk-typing-q34` | 坐办公椅打字（手腕悬在桌面键盘上、手指点按） | 新编 | q34 / side | 办公椅 + 简模桌（需新道具） | 待道具 |
| P1 | `vid-b-desk-typing-{wrong,right}-side` | 打字耸肩探头、手腕折 vs 沉肩、前臂平、屏幕齐眼 | 新编 | side | 办公椅 + 简模桌 | 待道具 |
| P1 | `vid-b-sit-slouch-{wrong,right}-q34` | 坐姿错对加斜前机位 | = r2 两个 spec，只换机位 | q34 | 办公椅 | r4 |
| P1 | `vid-f-idle-sit-side` | 坐姿待机呼吸循环（= vid-b-sit-upright 的对，单独入 F 串场） | 复用 r2 母帧（不另渲） | side | 办公椅 | r2 母帧可直接切 |
| P1 | `vid-a-desk-tiptoe-q34` | 站起来踮脚（双脚提踵 2 次） | 复用 h-calf-raise（扶墙）或新编徒手版 | q34 / side | 墙（复用时） | r4 |
| P2 | `vid-a-sit-to-stand-side` | 普通椅坐下站起（无扶腰） | 复用 h-chair-sit-to-stand | side | 普通椅 | 待（r2-v40 新配方 va1 不在本分支） |
| P2 | `vid-a-phone-neck-stand-q34` | 站着低头看手机 | 新编 | q34 | — | 待 |
| P2 | `vid-a-sofa-slump-side` | 窝在沙发里（骨盆后倾半躺） | 新编 | side | 沙发（需新道具） | 待道具 |

### H 练法（椅上 + 徒手拉伸）（39）

| 优先级 | id | 内容 | 来源 | 机位 | 道具 | 状态 |
|---|---|---|---|---|---|---|
| P0 | `vid-h-desk-catcow-side` | 坐姿猫牛 | 复用 o-seated-catcow | side | 办公椅 | r2 本批 |
| P0 | `vid-h-desk-twist-q34r` | 坐姿扶椅背转体 | 复用 o-seated-twist | q34r | 办公椅 | r2 本批 |
| P0 | `vid-h-hipflex-chairlunge-side` | 扶椅弓步拉髋前侧 | 复用 o-stand-lunge | side | 椅 | r2 本批 |
| P0 | `vid-h-neck-sit-side-q34` | 坐姿颈侧拉（一手扶椅座、头侧倒） | 新编（坐姿骨架 + v5r2 头侧屈，参照 t-standing-neck-side-stretch） | q34 / front | 办公椅 | r4 |
| P0 | `vid-h-scap-retract-sit-q34` | 坐姿肩胛后缩（夹背 3 次） | 新编 | q34 / bq34 | 办公椅 | r4 |
| P0 | `vid-h-quad-stand-q34r` | 站姿拉大腿前侧（扶椅） | 复用 o-stand-quad | q34r | 椅 | r2 本批 |
| P0 | `vid-h-calf-wall-side` | 靠墙小腿拉伸 | 复用 h-wall-calf | side | 墙 | r2 本批 |
| P0 | `vid-h-chest-doorframe-bq34` | 门框胸肌拉伸 | 复用 h-doorframe-forearms-pec-native-r3 | bq34 | 门框 | r2 本批 |
| P0 | `vid-h-neck-4way-front` | 颈部四方向（前屈 / 后仰 / 左右侧倒，各停 1.5 秒） | 新编（站姿待机骨架 + v5r2 头） | front / q34 | — | r4 |
| P0 | `vid-h-catcow-quad-side` | 跪撑猫牛 | 复用 h-catcow-quad | side | 垫 | r4 |
| P0 | `vid-h-childpose-side` | 婴儿式（跪坐脚跟、手前伸、额头贴垫） | 新编（基于 h-quadruped-rockback） | side / q34 | 垫 | r4 |
| P1 | `vid-h-desk-fig4-q34r` | 坐姿 4 字前压（梨状肌 / 臀） | 复用 o-seated-fig4（线上动作自带小腿 / 大腿穿模 shinR\|thighL −10.9 mm，沙箱自检未过；r2 撤出） | q34r | 办公椅 | 由 r4 错对 `vid-b-sit-fig4-right-side`（新编、已修穿模）覆盖侧面；q34r 单段可用同 spec 换机位 |
| P0 | `vid-b-sit-fig4-{wrong,right}-side` | 坐姿四字拉伸：弓背低头趴 vs 从髋前倾直背（qua EP.03 定稿） | 新编 `vid-b-sit-fig4-right/-wrong`（同一 fig4()，只差脊柱和头） | side（右正侧） | 办公椅 | **r4 本批** |
| P1 | `vid-h-desk-fold-side` | 坐姿前屈 / 坐姿腘绳 | 复用 o-seated-ham（r2-v40 新配方 va1 待取） | side | 办公椅 | r4 |
| P1 | `vid-h-desk-sidebend-front` | 坐椅单臂侧伸 | 复用 o-seated-sidebend | front | 办公椅 | r4 |
| P1 | `vid-h-tspine-backrest-side` | 椅背胸椎伸展（双手抱头、上背靠椅背后仰） | 新编 | side | 办公椅 | r4 |
| P1 | `vid-h-tspine-chair-kneel-side` | 跪姿扶椅开上背 | 复用 h-chair-tspine | side | 椅 + 垫 | r4 |
| P1 | `vid-h-hamstring-fold-side` | 站姿体前屈（腘绳） | 复用 h-close-stance-forward-fold-native | side | — | r4 |
| P1 | `vid-h-hipflex-kneel-q34` | 半跪髋屈肌拉伸 | 复用 s-kneel-hipflex（沙箱建场景崩 + 11-23 手反折反馈，先修） | q34 / side | 垫 | 待修 |
| P1 | `vid-h-cobra-side` | 眼镜蛇 | 复用 h-cobra | side | 垫 | r4 |
| P1 | `vid-h-downdog-side` | 下犬式 | 复用 t-pike-hold（派克≈下犬）或 h-dd-shoulder（下犬压肩） | side | 垫 | r4（看片定哪个） |
| P1 | `vid-h-supine-twist-q34` | 仰卧扭转 | 复用 h-supine-twist | q34 | 垫 | r4 |
| P1 | `vid-h-hip-9090-q34` | 90/90 换髋 | 复用 s-9090 | q34 | 垫 | r4 |
| P1 | `vid-h-butterfly-front` | 蝴蝶式 | 复用 s-butterfly | front | 垫 | r4 |
| P1 | `vid-h-wrist-flexor-q34r` | 站姿屈腕拉伸（腕屈肌） | 复用 t-standing-wrist-flexor-stretch | q34r（干活的是右臂） | — | **r4 本批** |
| P1 | `vid-h-wrist-extensor-q34r` | 站姿前臂背侧拉伸（腕伸肌） | 复用 h-standing-wrist-extensor-stretch | q34r | — | **r4 本批** |
| P0 | `vid-h-wrist-deviation-front` | 站姿手腕左右侧摆（热身，r4 新入表） | 复用 h-standing-wrist-deviation | front | — | **r4 本批** |
| P0 | `vid-h-wrist-forearmrotation-q34r` | 站姿屈肘前臂旋转（热身，r4 新入表） | 复用 h-standing-forearm-rotation | q34r | — | **r4 本批** |
| P0 | `vid-h-hip-pelviscircle-q34` | 站姿转胯画圈（髋热身，r4 新入表） | 复用 n-pelvis-circle | q34 | — | r5（r4 撤出：关键点求解超时） |
| P0 | `vid-h-hip-gate-q34r` | 扶椅站姿开髋门（髋主动活动，r4 新入表） | 复用 h-hip-gate | q34r | 椅 | r5（r4 为四字错对腾位置删去） |
| P1 | `vid-h-shoulder-crossbody-q34` | 手臂交叉拉肩后侧 | 复用 h-crossbody（配方在 remaining32-r4/groups，先核对格式） | q34 | — | r4 |
| P1 | `vid-h-chest-wall-q34` | 靠墙单臂胸肌拉伸 | 复用 h-wall-pec | bq34 | 墙 | r4 |
| P1 | `vid-h-shoulder-claspchest-side` | 背后十指交扣扩胸 | 复用 t-standing-clasp-chest-opener（线上动作自带 forearmL\|forearmR −12.1 mm 负间隙、27 个求解警告帧；r4 撤出） | side | — | **需先修动作** |
| P2 | `vid-h-desk-hamstring-stand-side` | 扶椅站姿腘绳 | 复用 o-stand-ham | side | 椅 | 待 |
| P2 | `vid-h-desk-crossreach-front` | 扶椅站姿交叉侧伸 | 复用 o-stand-crossreach | front | 椅 | 待 |
| P2 | `vid-h-shoulder-overhead-triceps-q34r` | 站姿过头手臂后侧拉伸 | 复用 h-overhead-triceps-stretch | q34r | — | **r4 本批**（提前做：肩部配 Flare） |
| P2 | `vid-h-sidebend-stand-front` | 站姿举手侧屈 | 复用 o-stand-sidebend | front | — | 待 |
| P2 | `vid-h-pigeon-q34` | 鸽子式 | 复用 s-pigeon（r2-v40 新配方待取） | q34 | 垫 + 砖 | 待 |
| P2 | `vid-h-figure4-supine-q34` | 仰卧 4 字 | 复用 s-figure4 | q34 | 垫 | 待 |
| P2 | `vid-h-kneehug-side` | 仰卧抱膝 | 复用 h-knee-hug | side | 垫 | 待 |
| P2 | `vid-h-openbook-top` | 侧卧开书 | 复用 h-open-book | q34 | 垫 | 待 |
| P2 | `vid-h-threadneedle-q34` | 跪姿穿针 | 复用 h-kneeling-thread-needle | q34 | 垫 | 待 |
| P2 | `vid-h-frog-bq34` | 青蛙式 | 复用 s-frog | bq34 | 垫 | 待 |
| P2 | `vid-h-quad-halfkneel-side` | 半跪手拉脚股四拉伸 | 复用 h-half-kneeling-quad-stretch | side | 垫 | 待 |

### B 错与对（9）

| 优先级 | id | 内容 | 来源 | 机位 | 道具 | 状态 |
|---|---|---|---|---|---|---|
| P0 | `vid-b-fold-roundback-{wrong,right}-side` | 站姿前屈：弓背低头够脚 vs 直背从髋折叠 | 变体：h-close-stance-forward-fold-native + 设定点轨（腰椎屈 / 骨盆前倾） | side | — | r4 |
| P0 | `vid-b-lunge-archback-{wrong,right}-side` | 弓步拉髋屈肌：塌腰骨盆前倾 vs 收臀骨盆后倾 | 变体：o-stand-lunge + 设定点轨 | side | 椅 | r4 |
| P0 | `vid-b-shrug-{wrong,right}-front` | 拉伸时耸肩 vs 沉肩（以颈侧拉为底） | 变体：t-standing-neck-side-stretch + 肩上提轨 | front / q34 | — | r4 |
| P0 | `vid-b-thomas-sagtuck-{wrong,right}-side` | 托马斯塌腰缩腿（骨盆 −20° 腿下塌 + 屈膝 45°）vs 线上原样 | 循环 + 一个常量设定点（上身 / 双手逐帧相同） | side | — | **r3 本批** |
| P0 | `vid-b-thomas-hipclosed-{wrong,right}-side` | 托马斯髋不展（双腿各内收 25°）vs 线上原样 | 循环 + 一个常量设定点 | side | — | **r3 本批** |
| P0 | `vid-b-thomas-{shrug,support}-*` | 托马斯撑地耸肩 / 腿悬空撑不住；倒立塌肩 | 耸肩要动肩胛、会带动撑地手，需加手掌钉地 IK；倒立需先有倒立动画（复用 t-wall-handstand-hold 等 hub 动作 + 肩胛设定点轨） | q34 / side | — | 待（r4：先补撑地手 IK / 倒立底） |
| P1 | `vid-b-quad-kneeout-{wrong,right}-q34r` | 股四拉伸：膝盖外飘 + 塌腰 vs 两膝并拢、骨盆后倾 | 变体：o-stand-quad + 设定点轨 | q34r / side | 椅 | 待 |
| P1 | `vid-b-calf-heelup-{wrong,right}-side` | 小腿墙推：后脚跟离地 / 外八 vs 脚跟踩实、脚尖朝前 | 变体：h-wall-calf + 设定点轨 | side | 墙 | 待 |
| P1 | `vid-b-catcow-neckonly-{wrong,right}-side` | 猫牛只动脖子 vs 整条脊柱逐节动 | 变体：h-catcow-quad | side | 垫 | 待 |
| P2 | `vid-b-twist-hipturn-{wrong,right}-q34r` | 坐姿转体：骨盆跟着转 vs 骨盆不动只转胸 | 变体：o-seated-twist | q34r | 办公椅 | 待 |
| P2 | `vid-b-cobra-shrug-{wrong,right}-side` | 眼镜蛇：耸肩锁肘仰头 vs 沉肩、肘微屈、颈延长 | 变体：h-cobra | side | 垫 | 待 |

### C 反应（6）

| 优先级 | id | 内容 | 来源 | 机位 | 道具 | 状态 |
|---|---|---|---|---|---|---|
| P0 | `vid-c-stretch-yawn-q34` | 伸懒腰（双臂过头、手指张开、微抬头） | 新编 | q34 | — | r2 本批 |
| P0 | `vid-c-rub-lowback-q34` | 站着揉后腰（双手在后腰画圈、轻后仰） | 新编 `vid-c-rub-lowback`（r2 扶腰手位 + 揉动） | q34 | — | **r4 本批** |
| P0 | `vid-c-rub-neck-q34` | 揉脖子（一手按后颈、头慢转） | 新编 | q34 | — | r4 |
| P1 | `vid-c-sigh-shrug-front` | 叹气耸肩放下 | 新编 | front | — | r4 |
| P1 | `vid-c-tired-slump-sit-side` | 坐着累瘫（后靠椅背、手垂下） | 新编 | side | 办公椅 | 待 |
| P2 | `vid-c-proud-handsonhips-q34` | 得意：叉腰挺胸点头（无表情，用姿态表达） | 新编 `vid-c-proud-handsonhips` | q34 | — | **r4 本批** |

### F 串场（6）

| 优先级 | id | 内容 | 来源 | 机位 | 道具 | 状态 |
|---|---|---|---|---|---|---|
| P0 | `vid-f-point-side-q34` | 指向讲解（侧举手掌 / 食指指向画面一侧，停 2 秒回） | 新编 `vid-f-point-side`：r4 先用摊掌（掌心转上）示意；食指指向需新手型，另出 | q34 | — | **r4 本批**（摊掌版） |
| P0 | `vid-f-nod-q34` | 点头（2 次） | 新编 `vid-f-nod` = r1 站立待机 + v5r2 头 | q34 | — | **r4 本批** |
| P0 | `vid-f-thumbsup-q34` | 竖大拇指 | 新编（需竖拇指手型 = 新 SHAPES） | q34 | — | r4 |
| P1 | `vid-f-wave-q34` | 挥手打招呼 | 新编 | q34 | — | 待 |
| P1 | `vid-f-shrug-palmsup-front` | 双手一摊「怎么办」 | 新编 | front | — | 待 |
| P2 | `vid-f-clap-q34` | 拍手 | 新编 | q34 | — | 待 |

## 3. 本批 r2（10 段 / 10 套母帧）

见 `clips.json`。3 个新编 spec + 1 个错对变体，6 个复用线上动作只换机位（`vid-h-desk-fig4-q34r` 已撤出，见第 2 节 H 表 P1「需先修动作」）。hub 片段一律取母帧 [1, N]（见 README）。

| id | 内容 | 来源 | 秒 | 机位 |
|---|---|---|---|---|
| `vid-b-sit-slouch-wrong-side` | 错：久坐驼背——骨盆后倾坐在尾骨上、整个背弓起、圆肩、头往前伸（看屏幕的样子），6 秒呼吸循环 | 新编 `vid-b-sit-slouch.js` | 6 | side |
| `vid-b-sit-slouch-right-side` | 对：坐在坐骨上、骨盆立起、腰有自然弧度、胸口打开、耳朵在肩膀正上方，6 秒呼吸循环 | 新编 `vid-b-sit-upright.js` | 6 | side |
| `vid-a-desk-standupback-q34` | 日常：久坐后从办公椅站起来，双手扶后腰轻轻往后仰一下，再坐回去，8 秒循环 | 新编 `vid-a-desk-standup-backache.js` | 8 | q34 |
| `vid-c-stretch-yawn-q34` | 反应：站着伸懒腰——双臂举过头、手指张开、微微抬头挺胸，再放下，6 秒循环 | 新编 `vid-c-stretch-yawn.js` | 6 | q34 |
| `vid-h-desk-catcow-side` | 练法：坐姿猫牛（= 线上 o-seated-catcow），办公椅上弓背—挺胸一次 8 秒；与坐姿错对同机位 | 复用 `o-seated-catcow` | 8 | side |
| `vid-h-desk-twist-q34r` | 练法：坐姿扶椅背转体（= 线上 o-seated-twist），向右转、右手扶椅背，8 秒 | 复用 `o-seated-twist` | 8 | q34r |
| `vid-h-hipflex-chairlunge-side` | 练法：扶椅弓步拉髋前侧（= 线上 o-stand-lunge），8 秒 | 复用 `o-stand-lunge` | 8 | side |
| `vid-h-chest-doorframe-bq34` | 练法：门框双前臂胸部拉伸（= 线上 h-doorframe-forearms-pec-native-r3），8 秒 | 复用 `h-doorframe-forearms-pec-native-r3` | 8 | bq34 |
| `vid-h-calf-wall-side` | 练法：靠墙小腿拉伸（= 线上 h-wall-calf），8 秒 | 复用 `h-wall-calf` | 8 | side |
| `vid-h-quad-stand-q34r` | 练法：扶椅站姿拉大腿前侧（= 线上 o-stand-quad），8 秒 | 复用 `o-stand-quad` | 8 | q34r |

## 3b. 本批 r3（16 段 / 9 套母帧）

见 `tools/vid-library-r3/clips.json` 与 `README.md`。全部 breaking 动画渲染（光头无特效，只留投影）。

| id | 内容 | 来源 | 秒（正常 / 慢放） | 机位 |
|---|---|---|---|---|
| `vid-d-thomas-prep-{q34,side}[-slow]` | 准备：分腿撑地站定 → 甩腿起势进圈，接发力 | 新编（上身 = 循环 0→40） | 2.87 / 5.73 | q34 / side |
| `vid-d-thomas-drive-{q34,side}[-slow]` | 发力：右手单撑（41）起一圈半到 116，接定格 | 循环原样 | 3.97 / 7.93 | q34 / side |
| `vid-d-thomas-hold-{q34,side}[-slow]` | 定格：117 起减速收圈 → 双手撑地 → 落腿定住，末帧 = 准备首帧 | 新编（上身 = 循环 117→162） | 4.0 / 8.0 | q34 / side |
| `vid-b-thomas-sagtuck-{wrong,right}-side` | 塌腰缩腿 vs 线上原样，2 圈 | 循环 + 常量设定点 | 5.4 | side |
| `vid-b-thomas-hipclosed-{wrong,right}-side` | 髋不展 vs 线上原样，2 圈 | 循环 + 常量设定点 | 5.4 | side |

## 3c. 本批 r4（13 段 / 13 套母帧；转胯画圈撤出顺延 r5）

**qua 14:09 追加 P0（EP.03 定稿，最高优先）**：`vid-b-sit-fig4-{wrong,right}-side`（见下表首两行）；为此删去次要 H 复用 `vid-h-hip-gate-q34r`（顺延 r5），`vid-h-shoulder-claspchest-side` 因负间隙撤出。

见 `tools/vid-library-r4/clips.json` 与 `README.md`。全部 hub 渲染（光头），片段取母帧 [1, N]。挑选规则（统筹定）：r3 / r2 计划里 P0 / P1 中**不需要撑地手 IK、不需要倒立动画、不需要新道具（桌子 / 手机）**的项，优先腕 / 肩（配 Wrist / Flare）。

| id | 内容 | 来源 | 秒 | 机位 |
|---|---|---|---|---|
| `vid-b-sit-fig4-wrong-side` | 错：四字坐姿髋不动、弓背低头往下趴（腰屈 46° 圆背 + 圆肩 + 低头 45°），前趴→停 2 秒→回正 | 新编 `vid-b-sit-fig4-wrong`（= fig4('wrong')） | 5 | side（右） |
| `vid-b-sit-fig4-right-side` | 对：右踝搭左膝、双手轻放右小腿，直背从髋前倾约 30°、头随脊柱，前倾→停 2 秒→回正 | 新编 `vid-b-sit-fig4-right` | 5 | side（右） |
| `vid-h-wrist-flexor-q34r` | 站姿屈腕拉伸，末端停住 | 复用 `t-standing-wrist-flexor-stretch` | 8 | q34r |
| `vid-h-wrist-extensor-q34r` | 站姿前臂背侧拉伸，末端停住 | 复用 `h-standing-wrist-extensor-stretch` | 8 | q34r |
| `vid-h-wrist-deviation-front` | 站姿手腕左右侧摆（热身） | 复用 `h-standing-wrist-deviation` | 8 | front |
| `vid-h-wrist-forearmrotation-q34r` | 站姿屈肘前臂旋转（热身） | 复用 `h-standing-forearm-rotation` | 8 | q34r |
| `vid-h-shoulder-overhead-triceps-q34r` | 站姿过头手臂后侧拉伸，末端停住 | 复用 `h-overhead-triceps-stretch` | 8 | q34r |
| `vid-h-hip-pelviscircle-q34` | 站姿转胯画圈（髋热身） | 复用 `n-pelvis-circle` | 8 | q34（**撤出 → r5**） |
| `vid-f-nod-q34` | 站立点头两次 | 新编 `vid-f-nod` | 4 | q34 |
| `vid-f-point-side-q34` | 侧举手掌指向讲解（摊掌） | 新编 `vid-f-point-side` | 6 | q34 |
| `vid-c-rub-lowback-q34` | 站着揉后腰 | 新编 `vid-c-rub-lowback` | 8 | q34 |
| `vid-c-proud-handsonhips-q34` | 得意叉腰 | 新编 `vid-c-proud-handsonhips` | 6 | q34 |
| `vid-b-phone-neck-wrong-side` | 错：低头看腿上的「手机」（空手） | 新编 `vid-b-phone-neck` = 对 + 常量 neck 轨 | 6 | side |
| `vid-b-phone-neck-right-side` | 对：「手机」抬到眼前、坐正（空手） | 新编 `vid-b-phone-upright` | 6 | side |

## 4. 下一批 r5 建议（约 10–12 段）

1. 颈部四方向、坐姿颈侧拉、坐姿肩胛后缩（新编，久坐最常用；r4 未做，排第一）；扶椅开髋门（r4 腾位置删去）。
2. 错对：站姿前屈弓背 vs 直背、弓步拉髋屈肌塌腰 vs 后倾、耸肩 vs 沉肩（基于线上动作加设定点轨）。
3. 揉脖子、叹气耸肩、竖大拇指（竖拇指 / 食指指向需新 vid 手型，加在 `drill-anim/lib/flare2-r2.mjs` 旁的新文件，不改现有手型）。
4. 复用：跪撑猫牛、婴儿式（新编）、眼镜蛇、坐姿错对 q34、手臂交叉拉肩后侧（`h-crossbody` 配方在 remaining32-r4/groups，需先核对格式）。
5. 需新框架的（r4 刻意跳过）：托马斯撑地耸肩 / 腿悬空撑不住（撑地手钉地 IK）、倒立塌肩（倒立底动画）、打字 / 真手机（桌子 / 手机简模道具）。

## 5. 待开哥 / qua 拿主意

- 托马斯三段（r3 已出，统筹定）：准备 = 分腿撑地站定起势（不从站立开始：站立→撑地要动手臂与撑地手，需新 IK）；定格 = 减速收圈后双手撑地、落腿定住（不是侧撑定格）。qua 看片后如要「侧撑定格」或「从站立起势」，另编 r4。
- 桌子 / 手机 / 键盘简模道具要不要做（做了打字、看手机才能真实；不做就一直用手势示意）。
- 坐姿错对目前只出侧面（看骨盆和脊柱最清楚）；斜前版本排在 r5。
- r4 低头看手机用空手示意（无手机模型）；要不要补手机简模道具重出，等 qua 看片后定。
- 四字错对的错（圆背）幅度：V5 腰屈分摊到两节脊柱 + 颈 / 头 45°，配合固定在右小腿上的双手，腰屈 46° 是不穿模的上限（62° 时左前臂穿躯干 −60 mm，50° 加宽肘时右上臂压进右大腿）；如需更夸张，要放开「手完全相同」或加胸椎分段骨骼。
- r4 指向讲解用摊掌（掌心转上）；qua 如要食指指向，需新手型，另出。

## 6. 已定（统筹 2026-12-01）

- 机位代号接受 r2 新增的 `q34r`（右前 3/4，动作朝右做时用）和 `bq34`（后斜 3/4，门框 / 墙在身前时只能从背后斜看）；文件名最后一段仍是机位，index.json 的 cameraZh 有中文。
- 接受墙 / 门框在画面上沿被裁（`vid-h-calf-wall-side`、`vid-h-chest-doorframe-bq34`：人物完整，道具顶部出画）。
- 坐姿驼背错（`vid-b-sit-slouch-wrong-side`）幅度保持现状：V5 骨架腰部只有一个关节，弓背只能靠这一节 + 胸 / 颈 / 头，整条背的圆弧做不到更深；后续可考虑加胸椎分段（新骨骼 / 新 spec，不改现有动作）再加大幅度。
- `vid-h-desk-fig4-q34r` 撤出 r2，改 P1「需先修动作」：线上 `o-seated-fig4` 自带 −10.9 mm 小腿 / 大腿穿模，素材库只复用不改训练动作，需先在动作修复批次修好再出。
- 桌子 / 手机道具列入 P1 道具缺口（见第 2 节）。
