# fix-r1 渲染清单（给渲染机）

分支 `qua/fix-r1`（mhgd 派单，2026-12-05）。按下面顺序渲，一次一条。**统一标准格式**：`<id>.rgb-alpha.mp4`（720×1440，上 RGB 下 alpha，h264 yuv420p 30 fps）+ `<id>.cover.alpha.webp` / `<id>.thumbnail.alpha.webp` / `<id>.poster.alpha.webp`；人体 `training-human-v3-armfix@0.1.0-r2`，V5 外观。配方里的 spec 与 sha 以本分支为准（渲前请核 `specSha256Lf`）。第 1、2 组按 mhgd 15:51 口径，产物放 R2 `media/<id>/fitness-20261205/`，**先不上传**，回执交 mhgd；第 3、4 组同格式，产物先留渲染机，回执交 mhgd 后再定路径。全部配方 `reviewed/releaseEligible=false`。

顺序：① Hark 线 43 条 → ② meta-r1 已渲 59 条补标准格式 → ③ fix-r1 第 1–3 项（s-9090、h-short-side-plank、h-pistol-box-squat）→ ④ 第 6 项 54 条 + anti/fix-r1 两条（h-sphinx、h-frog-rock）。

## ① Hark 线 43 条（标准格式）

| # | id | 中文名 | 配方 | spec（sha256Lf 前 8 位） | 时长 / 帧 | 备注 |
|---|---|---|---|---|---|---|
| 1 | `h-bear-foot-lift` | 熊式交替抬脚 | `catalog/production/fitness-b12/recipes/h-bear-foot-lift.json` | `h-bear-foot-lift.js` `7c63c921` | 5 s / 150 |  |
| 2 | `h-bear-rock-back` | 熊式悬膝前后摇 | `catalog/production/fitness-b12/recipes/h-bear-rock-back.json` | `h-bear-rock-back.js` `3b1ed9ca` | 5 s / 150 |  |
| 3 | `h-bear-shoulder-tap` | 熊式支撑交替触肩 | `catalog/production/fitness-b10/recipes/h-bear-shoulder-tap.json` | `h-bear-shoulder-tap.js` `5508fa2a` | 5 s / 150 |  |
| 4 | `h-bear-to-pike` | 熊式到折刀往返 | `catalog/production/fitness-b13/recipes/h-bear-to-pike.json` | `h-bear-to-pike.js` `b896da32` | 6 s / 180 |  |
| 5 | `h-bird-dog-crunch` | 鸟狗收膝碰肘 | `catalog/production/fitness-b8/recipes/h-bird-dog-crunch.json` | `h-bird-dog-crunch.js` `21d478a1` | 11 s / 330 |  |
| 6 | `h-chair-seated-arm-opener` | 坐椅双臂开合 | `catalog/production/fitness-b14/recipes/h-chair-seated-arm-opener.json` | `h-chair-seated-arm-opener.js` `2b73b214` | 9 s / 270 |  |
| 7 | `h-chair-seated-db-concentration-curl` | 坐椅哑铃集中弯举 | `catalog/production/fitness-b18/recipes/h-chair-seated-db-concentration-curl.json` | `h-chair-seated-db-concentration-curl.js` `7776f105` | 8 s / 240 |  |
| 8 | `h-chair-seated-heel-dig` | 坐椅交替伸腿脚跟点地 | `catalog/production/fitness-b17/recipes/h-chair-seated-heel-dig.json` | `h-chair-seated-heel-dig.js` `b32da361` | 8 s / 240 |  |
| 9 | `h-chair-seated-hinge-reach` | 坐椅前倾直臂前伸 | `catalog/production/fitness-b15/recipes/h-chair-seated-hinge-reach.json` | `h-chair-seated-hinge-reach.js` `3f52016d` | 9 s / 270 |  |
| 10 | `h-chair-seated-hinge-reverse-fly` | 坐椅前倾直臂后展 | `catalog/production/fitness-b15/recipes/h-chair-seated-hinge-reverse-fly.json` | `h-chair-seated-hinge-reverse-fly.js` `48ed314d` | 10 s / 300 |  |
| 11 | `h-chair-seated-overhead-reach` | 坐椅双臂上举 | `catalog/production/fitness-b14/recipes/h-chair-seated-overhead-reach.json` | `h-chair-seated-overhead-reach.js` `a2a4dead` | 9 s / 270 |  |
| 12 | `h-chair-seated-toe-raise` | 坐椅勾脚尖 | `catalog/production/fitness-b16/recipes/h-chair-seated-toe-raise.json` | `h-chair-seated-toe-raise.js` `11ef5f94` | 7 s / 210 |  |
| 13 | `h-crab-toe-touch` | 蟹式抬腿手摸脚 | `catalog/production/fitness-b7/recipes/h-crab-toe-touch.json` | `h-crab-toe-touch.js` `cde6b062` | 10 s / 300 |  |
| 14 | `h-db-glute-bridge` | 哑铃臀桥 | `catalog/production/fitness-b18/recipes/h-db-glute-bridge.json` | `h-db-glute-bridge.js` `f19a3300` | 8 s / 240 |  |
| 15 | `h-db-sumo-squat` | 哑铃相扑深蹲 | `catalog/production/fitness-b18/recipes/h-db-sumo-squat.json` | `h-db-sumo-squat.js` `e7bceb03` | 8 s / 240 |  |
| 16 | `h-db-windmill` | 哑铃风车 | `catalog/production/fitness-b3/recipes/h-db-windmill.json` | `h-db-windmill.js` `9b25b6e7` | 8 s / 240 |  |
| 17 | `h-double-pigeon` | 坐姿双鸽式 | `catalog/production/fitness-b6/recipes/h-double-pigeon.json` | `h-double-pigeon.js` `7279e383` | 27 s / 810 |  |
| 18 | `h-frog-pump` | 青蛙泵臀桥 | `catalog/production/fitness-b1/recipes/h-frog-pump.json` | `h-frog-pump.js` `d60afc3b` | 8 s / 240 |  |
| 19 | `h-hollow-arch-roll` | 空心拱背侧滚 | `catalog/production/fitness-b4/recipes/h-hollow-arch-roll.json` | `h-hollow-arch-roll.js` `9cc52e3a` | 12 s / 360 |  |
| 20 | `h-horse-stance` | 马步静蹲 | `catalog/production/fitness-b1/recipes/h-horse-stance.json` | `h-horse-stance.js` `658807d9` | 10 s / 300 |  |
| 21 | `h-horse-stance-arm-opener` | 马步双臂开合 | `catalog/production/fitness-b13/recipes/h-horse-stance-arm-opener.json` | `h-horse-stance-arm-opener.js` `a030dc48` | 11 s / 330 |  |
| 22 | `h-horse-stance-overhead-reach` | 马步双臂上举 | `catalog/production/fitness-b14/recipes/h-horse-stance-overhead-reach.json` | `h-horse-stance-overhead-reach.js` `b5245ed3` | 11 s / 330 |  |
| 23 | `h-horse-stance-side-bend` | 马步单臂过头侧屈 | `catalog/production/fitness-b13/recipes/h-horse-stance-side-bend.json` | `h-horse-stance-side-bend.js` `3a755f90` | 12 s / 360 |  |
| 24 | `h-jefferson-curl` | 杰斐逊卷体 | `catalog/production/fitness-b3/recipes/h-jefferson-curl.json` | `h-jefferson-curl.js` `434f4142` | 10 s / 300 |  |
| 25 | `h-kneel-to-squat` | 跪立到深蹲往返 | `catalog/production/fitness-b4/recipes/h-kneel-to-squat.json` | `h-kneel-to-squat.js` `fd4f4ec1` | 10 s / 300 |  |
| 26 | `h-lateral-plank-walk` | 直臂平板横向行走 | `catalog/production/fitness-b5/recipes/h-lateral-plank-walk.json` | `h-lateral-plank-walk.js` `c230fa2b` | 6 s / 180 |  |
| 27 | `h-overhead-reach-calf-raise` | 双臂上举提踵 | `catalog/production/fitness-b15/recipes/h-overhead-reach-calf-raise.json` | `h-overhead-reach-calf-raise.js` `424e8e42` | 11 s / 330 |  |
| 28 | `h-plank-to-down-dog` | 平板到下犬往返 | `catalog/production/fitness-b1/recipes/h-plank-to-down-dog.json` | `h-plank-to-down-dog.js` `b12f9a1b` | 6 s / 180 |  |
| 29 | `h-prone-alternating-leg-lift` | 俯卧交替直腿后抬 | `catalog/production/fitness-b17/recipes/h-prone-alternating-leg-lift.json` | `h-prone-alternating-leg-lift.js` `a81a5383` | 8 s / 240 |  |
| 30 | `h-quadruped-alternating-arm-reach` | 四点支撑交替前伸臂 | `catalog/production/fitness-b17/recipes/h-quadruped-alternating-arm-reach.json` | `h-quadruped-alternating-arm-reach.js` `13b47028` | 8 s / 240 |  |
| 31 | `h-reverse-lunge-twist` | 后撤弓步转体 | `catalog/production/fitness-b8/recipes/h-reverse-lunge-twist.json` | `h-reverse-lunge-twist.js` `95f79c66` | 10 s / 300 |  |
| 32 | `h-rolling-like-a-ball` | 团身滚背 | `catalog/production/fitness-b7/recipes/h-rolling-like-a-ball.json` | `h-rolling-like-a-ball.js` `2301b916` | 6.5 s / 195 |  |
| 33 | `h-skandasana-hold` | 侧弓步深蹲停留 | `catalog/production/fitness-b10/recipes/h-skandasana-hold.json` | `h-skandasana-hold.js` `9e64ab3c` | 12 s / 360 |  |
| 34 | `h-standing-arm-circles` | 站姿直臂绕环 | `catalog/production/fitness-b15/recipes/h-standing-arm-circles.json` | `h-standing-arm-circles.js` `94dfe818` | 12 s / 360 |  |
| 35 | `h-standing-figure4-squat` | 站姿4字单腿蹲 | `catalog/production/fitness-b4/recipes/h-standing-figure4-squat.json` | `h-standing-figure4-squat.js` `e4ef9021` | 8 s / 240 |  |
| 36 | `h-standing-y-raise` | 站姿 Y 字上举 | `catalog/production/fitness-b14/recipes/h-standing-y-raise.json` | `h-standing-y-raise.js` `6b1e7812` | 8 s / 240 |  |
| 37 | `h-sumo-squat-calf-raise` | 马步提踵 | `catalog/production/fitness-b12/recipes/h-sumo-squat-calf-raise.json` | `h-sumo-squat-calf-raise.js` `bcbe9675` | 11 s / 330 |  |
| 38 | `h-supine-bent-knee-fallout` | 仰卧屈膝单腿外倒 | `catalog/production/fitness-b16/recipes/h-supine-bent-knee-fallout.json` | `h-supine-bent-knee-fallout.js` `4f7c0f97` | 10 s / 300 |  |
| 39 | `h-supine-overhead-arm-raise` | 仰卧直臂上举过头 | `catalog/production/fitness-b16/recipes/h-supine-overhead-arm-raise.json` | `h-supine-overhead-arm-raise.js` `b3a805a5` | 7 s / 210 |  |
| 40 | `h-towel-slider-pike` | 毛巾滑行直腿折体 | `catalog/production/fitness-b5/recipes/h-towel-slider-pike.json` | `h-towel-slider-pike.js` `36078862` | 6 s / 180 |  |
| 41 | `h-wall-leg-swing-fb` | 扶墙前后摆腿 | `catalog/production/fitness-b1/recipes/h-wall-leg-swing-fb.json` | `h-wall-leg-swing-fb.js` `42af3bae` | 8 s / 240 |  |
| 42 | `t-kneeling-fingertip-plank` | 跪姿指尖平板 | `catalog/production/fitness-b3/recipes/t-kneeling-fingertip-plank.json` | `t-kneeling-fingertip-plank.js` `1be3b3e5` | 9 s / 270 |  |
| 43 | `t-tabletop-leg-raise` | 桌面后撑单腿上举 | `catalog/production/fitness-b1/recipes/t-tabletop-leg-raise.json` | `t-tabletop-leg-raise.js` `0b8c6058` | 10 s / 300 |  |

## ② meta-r1 已渲 59 条（补标准格式，原 720×720 不透明成片作废）

| # | id | 中文名 | 配方 | spec（sha256Lf 前 8 位） | 时长 / 帧 | 备注 |
|---|---|---|---|---|---|---|
| 44 | `h-band-bent-over-row` | 踩带俯身双臂划船 | `catalog/production/fitness-b8-hark/recipes/h-band-bent-over-row.json` | `h-band-bent-over-row.js` `a049b782` | 10 s / 300 |  |
| 45 | `h-band-overhead-pull-apart` | 弹力带过头拉开 | `catalog/production/fitness-b8-hark/recipes/h-band-overhead-pull-apart.json` | `h-band-overhead-pull-apart.js` `8b357b19` | 10 s / 300 |  |
| 46 | `h-bear-bird-dog` | 熊式悬膝鸟狗 | `catalog/production/fitness-b9-anti/recipes/h-bear-bird-dog.json` | `h-bear-bird-dog.js` `4dcd66fb` | 6 s / 180 |  |
| 47 | `h-bowler-squat` | 保龄球手单腿蹲 | `catalog/production/fitness-b9-anti/recipes/h-bowler-squat.json` | `h-bowler-squat.js` `24bf483b` | 6 s / 180 |  |
| 48 | `h-bridge-knee-open` | 臀桥开合膝 | `catalog/production/fitness-b6-anti/recipes/h-bridge-knee-open.json` | `h-bridge-knee-open.js` `fcb2565a` | 8 s / 240 |  |
| 49 | `h-camel-pose` | 跪姿骆驼式 | `catalog/production/fitness-b5-hark/recipes/h-camel-pose.json` | `h-camel-pose.js` `14ec560a` | 9 s / 270 |  |
| 50 | `h-carioca-walk` | 慢速交叉步横移 | `catalog/production/fitness-b5-anti/recipes/h-carioca-walk.json` | `h-carioca-walk.js` `5f533a31` | 9 s / 270 |  |
| 51 | `h-chair-lateral-leg-swing` | 扶椅左右摆腿 | `catalog/production/fitness-b8-anti/recipes/h-chair-lateral-leg-swing.json` | `h-chair-lateral-leg-swing.js` `8334e590` | 6 s / 180 |  |
| 52 | `h-chair-seated-db-lateral-raise` | 坐椅哑铃侧平举 | `catalog/production/fitness-b11-anti/recipes/h-chair-seated-db-lateral-raise.json` | `h-chair-seated-db-lateral-raise.js` `a33a8eff` | 6.5 s / 195 |  |
| 53 | `h-chair-seated-db-shoulder-press` | 坐椅哑铃推举 | `catalog/production/fitness-b10-anti/recipes/h-chair-seated-db-shoulder-press.json` | `h-chair-seated-db-shoulder-press.js` `0cd724d8` | 6 s / 180 |  |
| 54 | `h-chair-sissy-squat` | 扶椅西西深蹲 | `catalog/production/fitness-b9-anti/recipes/h-chair-sissy-squat.json` | `h-chair-sissy-squat.js` `2f2d7e2e` | 6 s / 180 |  |
| 55 | `h-cross-legged-sit-to-stand` | 盘腿坐到站起（不扶手） | `catalog/production/fitness-b5-hark/recipes/h-cross-legged-sit-to-stand.json` | `h-cross-legged-sit-to-stand.js` `8c06e5ec` | 12 s / 360 |  |
| 56 | `h-db-arnold-press` | 站姿双哑铃阿诺德推举 | `catalog/production/fitness-b6-hark/recipes/h-db-arnold-press.json` | `h-db-arnold-press.js` `c2fc8370` | 10 s / 300 |  |
| 57 | `h-db-cuban-press` | 哑铃古巴推举 | `catalog/production/fitness-b5-hark/recipes/h-db-cuban-press.json` | `h-db-cuban-press.js` `c79a8903` | 10 s / 300 |  |
| 58 | `h-db-farmer-walk` | 双哑铃原地农夫走 | `catalog/production/fitness-b8-hark/recipes/h-db-farmer-walk.json` | `h-db-farmer-walk.js` `b138b4ca` | 8 s / 240 |  |
| 59 | `h-db-floor-pullover` | 仰卧屈膝哑铃上拉 | `catalog/production/fitness-b4-anti/recipes/h-db-floor-pullover.json` | `h-db-floor-pullover.js` `f4d7d272` | 7 s / 210 |  |
| 60 | `h-db-floor-skull-crusher` | 仰卧哑铃臂屈伸 | `catalog/production/fitness-b10-anti/recipes/h-db-floor-skull-crusher.json` | `h-db-floor-skull-crusher.js` `c4ee789b` | 6 s / 180 |  |
| 61 | `h-db-horse-stance-lateral-raise` | 马步双哑铃侧平举 | `catalog/production/fitness-b11-hark/recipes/h-db-horse-stance-lateral-raise.json` | `h-db-horse-stance-lateral-raise.js` `2467b152` | 8 s / 240 |  |
| 62 | `h-db-reverse-lunge` | 哑铃后撤步弓步蹲 | `catalog/production/fitness-b10-anti/recipes/h-db-reverse-lunge.json` | `h-db-reverse-lunge.js` `58d82f2b` | 8 s / 240 |  |
| 63 | `h-db-side-bend` | 单手哑铃站姿侧屈 | `catalog/production/fitness-b9-hark/recipes/h-db-side-bend.json` | `h-db-side-bend.js` `f7f550fc` | 10 s / 300 |  |
| 64 | `h-db-single-leg-rdl` | 哑铃单腿罗马尼亚硬拉 | `catalog/production/fitness-b10-anti/recipes/h-db-single-leg-rdl.json` | `h-db-single-leg-rdl.js` `3334184e` | 6 s / 180 |  |
| 65 | `h-db-staggered-stance-rdl` | 错步哑铃罗马尼亚硬拉 | `catalog/production/fitness-b11-anti/recipes/h-db-staggered-stance-rdl.json` | `h-db-staggered-stance-rdl.js` `db13c93d` | 6.5 s / 195 |  |
| 66 | `h-db-standing-alternating-front-raise` | 站姿哑铃交替前平举 | `catalog/production/fitness-b11-hark/recipes/h-db-standing-alternating-front-raise.json` | `h-db-standing-alternating-front-raise.js` `c23a3bd0` | 8 s / 240 |  |
| 67 | `h-db-upright-row` | 哑铃直立划船 | `catalog/production/fitness-b7-hark/recipes/h-db-upright-row.json` | `h-db-upright-row.js` `5dcd2833` | 10 s / 300 |  |
| 68 | `h-db-waiter-march` | 单手过头托哑铃原地踏步 | `catalog/production/fitness-b4-hark/recipes/h-db-waiter-march.json` | `h-db-waiter-march.js` `153cfd3f` | 8 s / 240 |  |
| 69 | `h-deep-squat-heel-raise` | 全蹲位提踵 | `catalog/production/fitness-b4-anti/recipes/h-deep-squat-heel-raise.json` | `h-deep-squat-heel-raise.js` `1154cdc4` | 7 s / 210 |  |
| 70 | `h-duck-walk` | 深蹲鸭子步 | `catalog/production/fitness-b4-anti/recipes/h-duck-walk.json` | `h-duck-walk.js` `5f10127c` | 8 s / 240 |  |
| 71 | `h-forearm-plank-hip-twist` | 前臂平板左右转髋 | `catalog/production/fitness-b6-anti/recipes/h-forearm-plank-hip-twist.json` | `h-forearm-plank-hip-twist.js` `37f67063` | 6 s / 180 |  |
| 72 | `h-forearm-plank-knee-tap` | 前臂平板交替点膝 | `catalog/production/fitness-b6-anti/recipes/h-forearm-plank-knee-tap.json` | `h-forearm-plank-knee-tap.js` `0e203722` | 6 s / 180 |  |
| 73 | `h-forearm-plank-rock` | 前臂平板前后摆 | `catalog/production/fitness-b6-anti/recipes/h-forearm-plank-rock.json` | `h-forearm-plank-rock.js` `d8bf9f2d` | 6 s / 180 |  |
| 74 | `h-gate-pose` | 跪姿门闩式侧伸 | `catalog/production/fitness-b4-anti/recipes/h-gate-pose.json` | `h-gate-pose.js` `2bddd738` | 9 s / 270 |  |
| 75 | `h-half-kneeling-hip-rock` | 半跪前后摇胯 | `catalog/production/fitness-b8-anti/recipes/h-half-kneeling-hip-rock.json` | `h-half-kneeling-hip-rock.js` `06b8ae97` | 6 s / 180 |  |
| 76 | `h-half-kneeling-overhead-reach` | 半跪双臂上举 | `catalog/production/fitness-b11-hark/recipes/h-half-kneeling-overhead-reach.json` | `h-half-kneeling-overhead-reach.js` `71b44203` | 10.6667 s / 320 |  |
| 77 | `h-horse-stance-twist-reach` | 马步平举转体 | `catalog/production/fitness-b11-hark/recipes/h-horse-stance-twist-reach.json` | `h-horse-stance-twist-reach.js` `f59d5b33` | 10.6667 s / 320 | fix-r1 改名「马步平举转体 / Horse Stance Trunk Rotation」，动作不变（spec 只改名字字段） |
| 78 | `h-pilates-saw` | 分腿坐锯式转体 | `catalog/production/fitness-b5-anti/recipes/h-pilates-saw.json` | `h-pilates-saw.js` `1cc1fbdf` | 9 s / 270 |  |
| 79 | `h-plank-alternating-arm-reach` | 直臂平板交替前伸手 | `catalog/production/fitness-b9-anti/recipes/h-plank-alternating-arm-reach.json` | `h-plank-alternating-arm-reach.js` `44996467` | 6 s / 180 |  |
| 80 | `h-prone-reverse-snow-angel` | 俯卧反向雪天使 | `catalog/production/fitness-b6-hark/recipes/h-prone-reverse-snow-angel.json` | `h-prone-reverse-snow-angel.js` `493fdc39` | 8 s / 240 |  |
| 81 | `h-prone-scorpion` | 俯卧蝎子摆腿 | `catalog/production/fitness-b2/recipes/h-prone-scorpion.json` | `h-prone-scorpion.js` `7cd5c0c6` | 11 s / 330 |  |
| 82 | `h-reverse-lunge-knee-drive` | 后撤弓步接提膝 | `catalog/production/fitness-b5-anti/recipes/h-reverse-lunge-knee-drive.json` | `h-reverse-lunge-knee-drive.js` `2c61e1ec` | 8 s / 240 |  |
| 83 | `h-shin-box-get-up` | 90/90 起身到跪立 | `catalog/production/fitness-b4-anti/recipes/h-shin-box-get-up.json` | `h-shin-box-get-up.js` `2352e90c` | 6 s / 180 |  |
| 84 | `h-shoulder-cars` | 站姿直臂肩部画圈 | `catalog/production/fitness-b4-anti/recipes/h-shoulder-cars.json` | `h-shoulder-cars.js` `99a40b42` | 16 s / 480 |  |
| 85 | `h-side-lying-neck-lift` | 侧卧侧抬头 | `catalog/production/fitness-b2/recipes/h-side-lying-neck-lift.json` | `h-side-lying-neck-lift.js` `89effbd8` | 7 s / 210 |  |
| 86 | `h-side-lying-oblique-v-up` | 侧卧 V 字起 | `catalog/production/fitness-b5-hark/recipes/h-side-lying-oblique-v-up.json` | `h-side-lying-oblique-v-up.js` `3b692067` | 8 s / 240 |  |
| 87 | `h-side-plank-reach-through-straight` | 侧桥穿手转体（直臂） | `catalog/production/fitness-b4-hark/recipes/h-side-plank-reach-through-straight.json` | `h-side-plank-reach-through-straight.js` `31ccaca0` | 11 s / 330 |  |
| 88 | `h-skater-squat` | 滑冰者单腿蹲 | `catalog/production/fitness-b9-anti/recipes/h-skater-squat.json` | `h-skater-squat.js` `4282ec0f` | 6 s / 180 |  |
| 89 | `h-split-stance-overhead-reach` | 分腿站双臂上举 | `catalog/production/fitness-b11-hark/recipes/h-split-stance-overhead-reach.json` | `h-split-stance-overhead-reach.js` `dd5240b0` | 10.6667 s / 320 |  |
| 90 | `h-squat-to-stand` | 抓脚尖深蹲到体前屈 | `catalog/production/fitness-b2/recipes/h-squat-to-stand.json` | `h-squat-to-stand.js` `7a833447` | 12 s / 360 |  |
| 91 | `h-standing-knee-to-elbow` | 站姿提膝碰肘 | `catalog/production/fitness-b4-anti/recipes/h-standing-knee-to-elbow.json` | `h-standing-knee-to-elbow.js` `2e228a95` | 9 s / 270 |  |
| 92 | `h-standing-trunk-rotation` | 站姿平举转体 | `catalog/production/fitness-b6-anti/recipes/h-standing-trunk-rotation.json` | `h-standing-trunk-rotation.js` `24f3c121` | 10 s / 300 | 与马步平举转体比对为不同动作，照常渲 |
| 93 | `h-sumo-shoulder-twist` | 马步压肩扭转 | `catalog/production/fitness-b9-anti/recipes/h-sumo-shoulder-twist.json` | `h-sumo-shoulder-twist.js` `823ea29e` | 6.5 s / 195 |  |
| 94 | `h-supine-alternating-leg-lower` | 仰卧交替直腿下放 | `catalog/production/fitness-b11-anti/recipes/h-supine-alternating-leg-lower.json` | `h-supine-alternating-leg-lower.js` `ef20c80d` | 8.5 s / 255 |  |
| 95 | `h-supine-band-march` | 仰卧套脚弹力带交替提膝 | `catalog/production/fitness-b9-hark/recipes/h-supine-band-march.json` | `h-supine-band-march.js` `ea02e3b8` | 8 s / 240 |  |
| 96 | `h-supine-toe-reach-crunch` | 仰卧直腿触脚尖卷腹 | `catalog/production/fitness-b9-anti/recipes/h-supine-toe-reach-crunch.json` | `h-supine-toe-reach-crunch.js` `60f7e561` | 6 s / 180 |  |
| 97 | `h-supine-toe-tap` | 仰卧屈膝交替点地 | `catalog/production/fitness-b6-anti/recipes/h-supine-toe-tap.json` | `h-supine-toe-tap.js` `fdc78210` | 8 s / 240 |  |
| 98 | `h-tall-kneeling-hip-hinge` | 跪立前倾挺髋 | `catalog/production/fitness-b2/recipes/h-tall-kneeling-hip-hinge.json` | `h-tall-kneeling-hip-hinge.js` `ffdb7803` | 9 s / 270 |  |
| 99 | `h-tall-kneeling-overhead-reach` | 跪立双臂上举 | `catalog/production/fitness-b11-hark/recipes/h-tall-kneeling-overhead-reach.json` | `h-tall-kneeling-overhead-reach.js` `9b41963d` | 10 s / 300 |  |
| 100 | `h-towel-overhead-side-bend` | 毛巾过头侧屈 | `catalog/production/fitness-b10-hark/recipes/h-towel-overhead-side-bend.json` | `h-towel-overhead-side-bend.js` `698ecca0` | 8.5 s / 255 |  |
| 101 | `h-toy-soldier-kick` | 直腿前踢碰手 | `catalog/production/fitness-b4-anti/recipes/h-toy-soldier-kick.json` | `h-toy-soldier-kick.js` `b5baa401` | 6 s / 180 |  |
| 102 | `h-typewriter-pushup` | 打字机俯卧撑 | `catalog/production/fitness-b9-anti/recipes/h-typewriter-pushup.json` | `h-typewriter-pushup.js` `2587a0ba` | 6 s / 180 |  |

## ③ fix-r1 第 1–3 项

| # | id | 中文名 | 配方 | spec（sha256Lf 前 8 位） | 时长 / 帧 | 备注 |
|---|---|---|---|---|---|---|
| 103 | `s-9090` | 90/90 坐姿拉胯 | `catalog/production/fix-r1/recipes/s-9090.json` | `s-9090-r7.js` `5b0c65b3` | 8 s / 240 | 新稿 90/90 坐姿拉胯（静态计时）；画面 = s-9090-r4 动作，配方指向其修复版 r7（手穿大腿/前臂扭转/ROM/抖动已修，动作时序机位同 r4）；回执到前包内仍是 r2-v44 |
| 104 | `h-short-side-plank` | 屈膝侧平板 | `catalog/production/fix-r1/recipes/h-short-side-plank.json` | `h-short-side-plank-hl1.js` `ada1805e` | 8 s / 240 | 只改高亮：腹斜肌 + 腹直肌两侧（原只亮贴地一侧）；姿势同 r2-v44 的 lfx1 |
| 105 | `h-pistol-box-squat` | 单腿坐椅站起 | `catalog/production/fix-r1/recipes/h-pistol-box-squat.json` | `h-pistol-box-squat-r3.js` `1a314a3a` | 4.5 s / 135 | spec r3：4.5 s（下 2.5 / 轻点 0.5 / 起 1.5），替换 12-04 的 r2 成片（5 s） |

## ④ 第 6 项：有文本、从没出过包的 54 条 + anti/fix-r1 两条

本沙盒全部做过 spec 加载检查（Node 导入 spec、时间轴 11 点采样无 NaN、配方 specSha256Lf 与 r2 依赖 sha 全部对得上），54/54 可加载。`design-only` 的 4 条和 n-passive-middle-split 另跑了 V5 求解 + 低清预览（见备注）。双配方的 22 条（t-*）取 extra-* 版（v3-text sources 指的版本，由 neck-relief-r1 原配方修订而来），neck-relief-r1 旧配方不用。

| # | id | 中文名 | 配方 | spec（sha256Lf 前 8 位） | 时长 / 帧 | 备注 |
|---|---|---|---|---|---|---|
| 106 | `h-alternating-heel-touch` | 仰卧左右交替摸脚跟 | `catalog/production/home-essentials-r3/recipes/h-alternating-heel-touch.json` | `h-alternating-heel-touch.js` `52f1054c` | 8 s / 240 |  |
| 107 | `h-archer-pushup` | 弓箭手俯卧撑 | `catalog/production/pushup-library-r1/recipes/h-archer-pushup.json` | `h-archer-pushup-r2.js` `06af05a3` | 8 s / 240 |  |
| 108 | `h-clap-pushup` | 击掌俯卧撑 | `catalog/production/pushup-library-r1/recipes/h-clap-pushup.json` | `h-clap-pushup.js` `9ecbcc3e` | 8 s / 240 |  |
| 109 | `h-decline-pushup` | 下斜俯卧撑（脚抬高） | `catalog/production/pushup-library-r1/recipes/h-decline-pushup.json` | `h-decline-pushup-r2.js` `f79cf7d0` | 8 s / 240 |  |
| 110 | `h-diamond-pushup` | 钻石俯卧撑 | `catalog/production/pushup-library-r1/recipes/h-diamond-pushup.json` | `h-diamond-pushup-r2.js` `c8d11e49` | 8 s / 240 |  |
| 111 | `h-hamstring-bridge-walkout` | 臀桥脚跟走出走回 | `catalog/production/home-essentials-r3/recipes/h-hamstring-bridge-walkout.json` | `h-hamstring-bridge-walkout.js` `ce3f4d22` | 9 s / 270 |  |
| 112 | `h-hand-release-pushup` | 离手俯卧撑 | `catalog/production/pushup-library-r1/recipes/h-hand-release-pushup.json` | `h-hand-release-pushup.js` `7cbb7f34` | 8 s / 240 |  |
| 113 | `h-happy-baby` | 仰卧扶踝快乐婴儿式 | `catalog/production/home-essentials-r3/recipes/h-happy-baby.json` | `h-happy-baby.js` `8006c861` | 10 s / 300 |  |
| 114 | `h-hindu-pushup` | 印度式俯卧撑 | `catalog/production/pushup-library-r1/recipes/h-hindu-pushup.json` | `h-hindu-pushup.js` `9bf384dd` | 8 s / 240 |  |
| 115 | `h-jumping-jack` | 标准开合跳 | `catalog/production/home-essentials-r2/recipes/h-jumping-jack.json` | `h-jumping-jack.js` `d27bb2ce` | 8 s / 240 |  |
| 116 | `h-lateral-squat-walk` | 半蹲侧向走 | `catalog/production/home-essentials-r3/recipes/h-lateral-squat-walk.json` | `h-lateral-squat-walk.js` `1e860846` | 8 s / 240 |  |
| 117 | `h-march-in-place` | 原地踏步摆臂 | `catalog/production/home-essentials-r2/recipes/h-march-in-place.json` | `h-march-in-place.js` `6cc602aa` | 8 s / 240 |  |
| 118 | `h-pause-pushup` | 底部停顿俯卧撑 | `catalog/production/pushup-library-r1/recipes/h-pause-pushup.json` | `h-pause-pushup.js` `26ea2c2e` | 8 s / 240 |  |
| 119 | `h-prone-pec-stretch` | 俯卧单臂开胸拉伸 | `catalog/production/home-essentials-r2/recipes/h-prone-pec-stretch.json` | `h-prone-pec-stretch.js` `9680dd78` | 10 s / 300 |  |
| 120 | `h-seated-towel-calf-stretch` | 坐姿毛巾直膝小腿拉伸 | `catalog/production/home-essentials-r2/recipes/h-seated-towel-calf-stretch.json` | `h-seated-towel-calf-stretch.js` `4c6ec9b8` | 10 s / 300 | 毛巾用 band 道具链（10 段），渲染机需支持 band 链 |
| 121 | `h-self-resisted-row` | 站姿徒手自阻划船 | `catalog/production/full-body-gaps-r1/recipes/h-self-resisted-row.json` | `h-self-resisted-row.js` `e01e684f` | 8 s / 240 | 配方 design-only：本次补跑 V5 求解 + 4 帧预览，0 穿地、无求解告警，姿势正常，可渲 |
| 122 | `h-side-lying-quad-stretch` | 侧卧拉带大腿前侧拉伸 | `catalog/production/full-body-gaps-r1/recipes/h-side-lying-quad-stretch.json` | `h-side-lying-quad-stretch.js` `35f7881a` | 8 s / 240 | 含 gripHand + band 道具链 |
| 123 | `h-single-leg-balance-hold` | 徒手单脚静站 | `catalog/production/home-essentials-r2/recipes/h-single-leg-balance-hold.json` | `h-single-leg-balance-hold.js` `99558ce8` | 8 s / 240 |  |
| 124 | `h-single-leg-pushup` | 单腿俯卧撑 | `catalog/production/pushup-library-r1/recipes/h-single-leg-pushup.json` | `h-single-leg-pushup-r2.js` `2266f499` | 8 s / 240 |  |
| 125 | `h-skater-bound` | 滑冰侧跳 | `catalog/production/home-essentials-r2/recipes/h-skater-bound.json` | `h-skater-bound.js` `cdd2daa8` | 8 s / 240 |  |
| 126 | `h-spiderman-pushup` | 蜘蛛侠俯卧撑 | `catalog/production/pushup-library-r1/recipes/h-spiderman-pushup.json` | `h-spiderman-pushup-r2.js` `c33a75f2` | 8 s / 240 |  |
| 127 | `h-staggered-pushup` | 前后错位俯卧撑 | `catalog/production/pushup-library-r1/recipes/h-staggered-pushup.json` | `h-staggered-pushup.js` `2a0329b3` | 8 s / 240 |  |
| 128 | `h-standard-pushup` | 标准俯卧撑 | `catalog/production/pushup-library-r1/recipes/h-standard-pushup.json` | `h-standard-pushup.js` `71d6273d` | 8 s / 240 |  |
| 129 | `h-step-back-squat-thrust` | 逐脚后撤立卧撑 | `catalog/production/home-essentials-r3/recipes/h-step-back-squat-thrust.json` | `h-step-back-squat-thrust.js` `78c3f462` | 8 s / 240 |  |
| 130 | `h-step-down-heel-tap` | 低台阶单腿下蹲点跟 | `catalog/production/home-essentials-r2/recipes/h-step-down-heel-tap.json` | `h-step-down-heel-tap.js` `37054877` | 8 s / 240 |  |
| 131 | `h-supine-active-hamstring-stretch` | 仰卧抱腿伸膝拉伸 | `catalog/production/full-body-gaps-r1/recipes/h-supine-active-hamstring-stretch.json` | `h-supine-active-hamstring-stretch.js` `e4d23816` | 8 s / 240 |  |
| 132 | `h-supine-cross-knee-press` | 仰卧交叉手膝对推 | `catalog/production/home-essentials-r2/recipes/h-supine-cross-knee-press.json` | `h-supine-cross-knee-press.js` `55b2c77e` | 8 s / 240 |  |
| 133 | `h-supine-knee-to-opposite-shoulder` | 仰卧屈膝斜抱臀部拉伸 | `catalog/production/home-essentials-r3/recipes/h-supine-knee-to-opposite-shoulder.json` | `h-supine-knee-to-opposite-shoulder.js` `51a67d4c` | 10 s / 300 |  |
| 134 | `h-tempo-pushup` | 慢速俯卧撑 | `catalog/production/pushup-library-r1/recipes/h-tempo-pushup.json` | `h-tempo-pushup.js` `3fe5b54a` | 8 s / 240 |  |
| 135 | `h-wall-pushup` | 靠墙俯卧撑 | `catalog/production/pushup-library-r1/recipes/h-wall-pushup.json` | `h-wall-pushup.js` `6643cf1d` | 8 s / 240 |  |
| 136 | `h-wall-triceps-extension` | 扶墙徒手臂屈伸 | `catalog/production/home-essentials-r3/recipes/h-wall-triceps-extension.json` | `h-wall-triceps-extension.js` `aac73439` | 8 s / 240 |  |
| 137 | `h-wide-pushup` | 宽距俯卧撑 | `catalog/production/pushup-library-r1/recipes/h-wide-pushup.json` | `h-wide-pushup.js` `ee01017a` | 8 s / 240 |  |
| 138 | `n-passive-middle-split` | 手撑被动横叉 | `catalog/production/extra-straddle-r1/recipes/n-passive-middle-split.json` | `n-passive-middle-split.js` `40f0dd17` | 5.5 s / 165 | 配方无 adaptation 字段（EP.02 横叉）：V5 4 帧预览正常、0 穿地（手 1.2 mm）、无求解告警，可渲 |
| 139 | `o-bicycle-crunch` | 仰卧自行车卷腹 | `catalog/production/full-body-gaps-r1/recipes/o-bicycle-crunch.json` | `o-bicycle-crunch.js` `d44fe62a` | 8 s / 240 |  |
| 140 | `o-floor-glute-bridge` | 双腿地面臀桥 | `catalog/production/full-body-gaps-r1/recipes/o-floor-glute-bridge.json` | `o-floor-glute-bridge.js` `1c2e231a` | 8 s / 240 |  |
| 141 | `o-squat-jump-stick` | 深蹲跳后站稳 | `catalog/production/full-body-gaps-r1/recipes/o-squat-jump-stick.json` | `o-squat-jump-stick.js` `fc354553` | 8 s / 240 |  |
| 142 | `t-crab-reach` | 蟹式单手过头伸展 | `catalog/production/extra-bboy-r1/recipes/t-crab-reach.json` | `t-crab-reach.js` `deed88fc` | 12 s / 360 | 配方 design-only：V5 4 帧预览姿势正常、0 穿地、无求解告警；胶囊自碰撞粗检 shinL|thighR 92 mm（f180 屈膝桌面式，胶囊近似偏大，画面无穿插），渲后请看 f150–210 |
| 143 | `t-plyo-pushup` | 双手离地俯卧撑 | `catalog/production/extra-bboy-r1/recipes/t-plyo-pushup.json` | `t-plyo-pushup.js` `82a011e9` | 6 s / 180 | 配方 design-only：V5 4 帧预览 0 穿地、无求解告警；胶囊粗检 shinR|thighL 65 mm 为脚并拢近似，画面正常；离地腾空帧未抽到，渲后请看腾空段 |
| 144 | `t-prone-y-raise` | 俯卧 Y 字抬臂 | `catalog/production/extra-neck-roller-r1/recipes/t-prone-y-raise.json` | `t-prone-y-raise-r2.js` `82a7572e` | 8 s / 240 |  |
| 145 | `t-quadruped-neck-control` | 四点支撑颈部控制 | `catalog/production/extra-neck-roller-r1/recipes/t-quadruped-neck-control.json` | `t-quadruped-neck-control.js` `6ec23ff0` | 12 s / 360 |  |
| 146 | `t-roll-chest-opener` | 纵向泡沫轴开胸 | `catalog/production/extra-neck-roller-r1/recipes/t-roll-chest-opener.json` | `t-roll-chest-opener-r2.js` `9b34f263` | 10 s / 300 | 泡沫轴道具 foamRoller |
| 147 | `t-roll-hamstrings` | 泡沫轴滚压大腿后侧 | `catalog/production/extra-neck-roller-r1/recipes/t-roll-hamstrings.json` | `t-roll-hamstrings.js` `b5da4980` | 12 s / 360 | 泡沫轴道具 foamRoller |
| 148 | `t-roll-lateral-thigh` | 泡沫轴滚压大腿外侧 | `catalog/production/extra-neck-roller-r1/recipes/t-roll-lateral-thigh.json` | `t-roll-lateral-thigh-r2.js` `3e09c54c` | 12 s / 360 | 泡沫轴道具 foamRoller |
| 149 | `t-roll-lats` | 泡沫轴滚压背阔肌 | `catalog/production/extra-neck-roller-r1/recipes/t-roll-lats.json` | `t-roll-lats.js` `70a3db57` | 12 s / 360 | 泡沫轴道具 foamRoller |
| 150 | `t-roll-quads` | 泡沫轴滚压大腿前侧 | `catalog/production/extra-neck-roller-r1/recipes/t-roll-quads.json` | `t-roll-quads.js` `51032fc6` | 12 s / 360 | 泡沫轴道具 foamRoller |
| 151 | `t-roll-upper-back` | 泡沫轴滚压上背 | `catalog/production/extra-neck-roller-r1/recipes/t-roll-upper-back.json` | `t-roll-upper-back-r2.js` `f755ba7a` | 12 s / 360 | 泡沫轴道具 foamRoller |
| 152 | `t-spanish-squat` | 西班牙深蹲 | `catalog/production/extra-bboy-r1/recipes/t-spanish-squat.json` | `t-spanish-squat.js` `ccf4b65d` | 10 s / 300 | 配方 design-only：V5 4 帧预览（弹力带 + 立柱）正常、0 穿地、无求解告警，可渲 |
| 153 | `t-standing-chin-tuck` | 站姿收下巴 | `catalog/production/extra-neck-roller-r1/recipes/t-standing-chin-tuck.json` | `t-standing-chin-tuck.js` `98b5ae92` | 12 s / 360 |  |
| 154 | `t-standing-levator-stretch` | 站姿转头低头拉后颈 | `catalog/production/extra-neck-roller-r1/recipes/t-standing-levator-stretch.json` | `t-standing-levator-stretch.js` `d3d43541` | 16 s / 480 |  |
| 155 | `t-standing-neck-extensor-stretch` | 站姿抱头低头 | `catalog/production/extra-neck-roller-r1/recipes/t-standing-neck-extensor-stretch.json` | `t-standing-neck-extensor-stretch.js` `fd505987` | 12 s / 360 |  |
| 156 | `t-standing-scalene-stretch` | 站姿歪头拉侧颈 | `catalog/production/extra-neck-roller-r1/recipes/t-standing-scalene-stretch.json` | `t-standing-scalene-stretch.js` `a4d74d36` | 16 s / 480 |  |
| 157 | `t-standing-shrug-release` | 耸肩-沉肩放松 | `catalog/production/extra-neck-roller-r1/recipes/t-standing-shrug-release.json` | `t-standing-shrug-release.js` `b4cb792d` | 12 s / 360 |  |
| 158 | `t-supine-chin-tuck-head-lift` | 仰卧收下巴抬头 | `catalog/production/extra-neck-roller-r1/recipes/t-supine-chin-tuck-head-lift.json` | `t-supine-chin-tuck-head-lift.js` `f1e3ccc5` | 12 s / 360 |  |
| 159 | `t-supine-head-rotation` | 仰卧左右转头 | `catalog/production/extra-neck-roller-r1/recipes/t-supine-head-rotation.json` | `t-supine-head-rotation.js` `abe1e5b0` | 16 s / 480 |  |
| 160 | `h-sphinx` | 狮身人面式 | `catalog/production/fitness-b8-anti/recipes/h-sphinx.json` | `h-sphinx.js` `b175e3fb` | 见配方 | anti/fix-r1 @b4f1b6f0 已并入（mhgd 审过） |
| 161 | `h-frog-rock` | 青蛙式前后摇 | `catalog/production/fitness-b8-anti/recipes/h-frog-rock.json` | `h-frog-rock.js` `62455515` | 见配方 | anti/fix-r1 @b4f1b6f0 已并入（mhgd 审过） |

共 161 条（43 + 59 + 3 + 54 + 2）。不在清单里：h-band-pallof（与 obliques-B 同一动作，不重渲，出包不给 App）。

