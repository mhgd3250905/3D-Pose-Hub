# legacy-audit-r2 收尾复核（285/285，2026-11-23 07:10 CST）

机器结果：`FINDINGS-r2.md` / `FINDINGS-r2.json`（report.py 全量，285/285，0 个失败）。本文件是人工复核结论，只列已知清单之外的新增项。
已知不重复：A 静态 严重 54/明显 14（FINDINGS-A-static.md）；渲染已知 h-db-row、forearms-B、h-goblet-squat、o-stand-quad、h-pike-scapular-elevation、h-bilateral-upper-back-hug、n-wide-fold、h-overhead-triceps-stretch、h-hip-gate、h-half-kneeling-quad-stretch、o-seated-twist、D 把手 5 个。

## C 落地脚朝向（全库结论）

- 覆盖：224 个动作有落地脚帧；脚尖-膝小腿平面可评 109 个（只在膝屈 ≥20° 时有定义，直腿站立不评）；脚掌内/外翻可评 209 个。
- 超阈值只有 2 个：
  - 严重 t-frog-stand 蛙立：双脚脚掌外翻 27°（中位，起跳前 7 帧前脚掌着地）。看图：脚尖点地、踝向外倒（证据 evidence/t-frog-stand-f030.jpg）。建议 QUA 复核。
  - 严重 h-inner-thigh 侧卧大腿内侧抬腿：右脚（上脚踩在下膝前）脚尖偏出膝-小腿平面 50°（16/16 帧）。看图：脚平踩、脚尖顺着身体朝前，膝朝上；属于小腿外旋过大，视觉上不刺眼，侧卧姿势量法可能偏大，按明显待复核（evidence/h-inner-thigh-f120.jpg）。
- 接近阈值（不列）：h-sumo-pry 双脚 24.3°、glute-max-B 15°、h-quad-cars 外翻 10°。其余落地脚滚转几乎都是 0°（落地脚被贴地），脚尖偏出都 <16°。
- 结论：全库落地脚朝向基本干净，没有成批问题。

## A 新增（渲染发现，不在已知清单里）

严重 / 疑似真问题：
- L 撑一族 t-lsit-wide、t-lsit-open-close、t-vsit、t-lsit-tuck、t-lsit-vsit-circles（文字「两手撑地」，spec 无垫子道具）：手、臀、大腿最低点全程都在离地 58–73 mm，整个人浮在地面上方约 6 cm，撑地手没着地（报表里显示成「悬空腕背伸 79–90°」，本质是支撑手悬空）。看图确认手掌和影子之间有空隙（evidence/t-lsit-wide-f120.jpg）。可能是地面基准偏移，或缺垫子道具/整体高度不对，需 QUA 查 spec。
- t-seated-forearm-rotation 坐姿哑铃翻手腕：双手离哑铃 ~360 mm（哑铃不在手上）。报表把它的张开手当误报放进了「误报」表，但器械悬空本身是真问题（spec 道具位置不对或运行时被替换）。
- s-seated-fold 坐姿体前屈：双手悬空腕背伸 102–103°（4/16 帧 >90°）。文字是「手顺着腿往前滑」，手离小腿 ~39 mm。

明显：
- h-db-shrug 双哑铃耸肩：双手离哑铃 39–40 mm（器械悬空/没握住）。
- t-hanging-leg-raise、t-pbar-support-swing：已开抓握手，仍插进单杠/双杠 20 mm（探测封顶 20 mm）。
- 手叉腰没碰到 27–31 mm：h-bent-knee-calf-raise、h-chair-step-up、n-pelvis-circle。
- 手放大腿没碰到 30–32 mm：n-seated-squeeze、o-seated-ham、o-stand-sidebend。
- quadriceps-C「扶住把手」差 41 mm。
- 手插进身体 14–15 mm：h-biceps-self（左手插右前臂）、h-kneeling-thread-needle（左手插右前臂）、h-sumo-pry（双手插躯干）。
- forearms-A 撑地手 4/16 帧离地 78 mm。
- o-seated-fig4 右手悬空腕背伸 86°（14/16 帧）。
- n-squat-shift / n-slider-lateral：「两手胸前合十」但双手相距 ~60 mm 没合上（腕背伸 80° 本身是合十的正常角度，不算）。

判误报 / 不计：
- t-tuck-lsit-hold：手在瑜伽砖上（102 mm = 砖高），砖不算手接触道具，腕背伸正常。
- o-wall-hip-hinge-stretch：扶墙，墙接触没测，腕背伸 88° 属正常推墙角度。
- obliques-B「手放在胸前」、t-pseudo-planche-pushup(+v2)「手放在腰两侧」：是位置描述，不是要求接触。
- h-open-book：撑地手离地是动作本身。
- 其余「插进器械 20 mm（张开手模穿过把手/杆）」都随张开手 → 抓握手一起修，不另算。

## h-db-curl / h-bilateral-farmer-hold 补跑（当前工具，哑铃已识别为道具）

- h-db-curl：手到哑铃杆中位 6.4 / 7.4 mm（左/右，最近 1.2 mm），与内侧铃片 0.2–0.3 mm；穿入杆和内侧铃片 ≥20 mm（封顶）。
- h-bilateral-farmer-hold-native：手到杆 0.0 / 0.1 mm；穿入杆 19.9 / 20 mm，外侧铃片 17.3 / 19.7 mm。
- 结论：哑铃位置对（就在手里），问题是张开手模整个穿过哑铃；开抓握手即可，不用挪哑铃。

## 握拳 4 个（看图）

| 动作 | 文字 | 渲染 | 结论 |
|---|---|---|---|
| t-kneeling-fist-plank | 拳面撑地 | 全程握拳（spec 有 v5r2 手指曲度 90/100/60） | 正确，不用改（静态规则误报） |
| h-kneeling-pushup | 没要求握拳 | 张手平撑 | 正确 |
| t-planche-lean | 「过手腕一个拳头左右」是距离 | 张手撑地 | 正确（静态规则误报） |
| t-neck-wrist-finger-wakeup | 第 4 段「握拳再把手指张到最大」 | 帧 464 握拳、帧 540 张开，按文字交替 | 正确（静态规则误报） |

静态 text-fist 规则写的是「V5 手模无手指骨只能张开」，对用了 v5r2 手指动画的动作不成立，需要改规则。

## B 裆部鼓包

71 个动作 ≥28 mm（严重 63），全部是出货没开 crotchfix 补丁的；开 r2 后都降到 ≤26 mm。开 r2 后最高的几个：t-floor-tuck-hold 26、t-tuck-lsit-hold 26、forearms-B / s-seated-fold / t-frog-stand / triceps-B 22。

## 证据图（evidence/）

- h-db-row-f120.jpg：左手悬在椅面上方没扶到（87 mm），右手张开拿哑铃。
- h-pike-scapular-elevation-f060.jpg：撑地手 6/16 帧离地，最高 ~32 mm。
- h-goblet-squat-f060.jpg：双手张开夹着壶铃把，手插进胸口 ~15 mm。
- o-stand-quad-f105.jpg：右手张开压在鞋/小腿上，插入 12–15 mm，没有握住脚。
- fist4-*.jpg：握拳 4 个。
- t-lsit-wide-f120.jpg、t-frog-stand-f030.jpg、h-inner-thigh-f120.jpg：新增项。
- 出图：`evidence.sh` + `evidence.list`（audit.mjs --frames/--render/--views，串行，与 batch 共用锁）。
