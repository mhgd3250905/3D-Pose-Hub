# r7 沙箱自检：vid-d-bboy-handstand（Breaking 科普静态姿态 No.5：双手倒立，不靠墙）

新编静态定格（1 秒循环同一姿态，帧 0 与帧 15 复测：所有数差 0.0）。只出沙箱样帧：不派渲染机、不进 pack、不切指针。流程照 tripod / air chair A（spec + 配方 + check-freeze-v7 + 自检 + 交付），新文件全部以 `vid-d-bboy-handstand` 命名，其余文件未改。

- spec `drill-anim/specs/vid-d-bboy-handstand.js`（自带 makePose / makeSpec；手的朝向、肘扭转、脚尖绷直沿用已验收的 t-wall-handstand-hold 约定）
- 配方 `catalog/production/vid-library-r7/recipes/vid-d-bboy-handstand-{q34,side}.json`（`vid-d-bboy-handstand-gen-recipes.py`，gen-recipes-v7.py 的拷贝）
- 自检 `vid-d-bboy-handstand-selfcheck.py`（原始输出 `vid-d-bboy-handstand.selfcheck.json`，汇总在 `handstand` 块）；交付 `vid-d-bboy-handstand-deliver.py`；关键点 `vid-d-bboy-handstand.keypoints.json`
- 机位 q34 (-0.62, 0.38, 0.69) / side (0, 0.02, 1)。**取景半径 1.205 m（不是 1.01155）**：check-freeze 以骨骼包围盒中心取景（盒子到脚踝为止），倒立时绷直的脚尖 / 鞋在踝上方约 0.16 m，1.01155 会把鞋裁掉；1.205 是 q34 顶边留 4 px（side 8 px）的最小值。人物比例因此比 tripod / air chair A 小约 16 %。地面 y = 0，无垫子，透明底，光头 V5 平涂。

## 姿态（选择）
世界坐标：头朝下，胸 / 腹朝 -X（q34 机位一侧），背和手指朝 +X，身体左侧朝 -Z（远离 side 机位），腕关节在 x = 0、z = ∓0.19。
- **手**：双掌平贴，腕距 0.38 m（肩关节间距 0.376 m = 肩宽）；五指张开（V5r2 SPREAD 手型）；**手指朝背侧**＝倒立的"前方"（踢上去之前面对的方向、身体会倒过去的一侧），拇指在内侧，外旋 7.7° / 7.6°（FIN -6；FIN 0 会是 14°）。手指朝胸侧会让拇指在外侧＝手反了（2026-11-20 开哥「手的朝向不对」）。
- **手臂**：直臂锁肘 179.0° / 179.0°；肩完全打开、顶肩（上臂与躯干 178.6°，v5.scapulaShift + shoulders.shift 0.03 m）。
- **身体线**：腕-肩-髋 179.0°、肩-髋-踝 177.4°（侧视），整条线向手指侧倾 3.5°（LEAN 3）；髋在腕-踝直线胸侧 16 mm＝轻微自然弓，没有刻意塌腰或收腹。
- **腿**：并拢伸直（膝 177.5°），两大腿相贴，两鞋间隙 4.3 mm；脚背绷直（足与小腿夹角 32.9°，站立约 90°）。**不做分腿。**
- **头**：仰头 -55°（V5r2：颈 45 % / 头 55 %），视线低于水平 52°，落在双手前（胸侧）197 mm 的地面；耳朵在两臂之间，头与手臂最近 46 mm，头离地 213 mm。

## 1. 重心 vs 双掌支撑多边形
| 项 | 值 |
|---|---|
| 着地部位 | 只有双掌（左 60 / 右 19 个顶点 ≤ 4 mm）；其余最低：前臂 42.7 mm、头 212.9 mm |
| **重心投影在多边形内** | **32.2 mm**（帧 15 同）|
| 沿手指方向位置 | 57 %（0 = 掌跟边，1 = 指尖边），在多边形中心向手指侧 7.9 mm；横向偏 -1.3 mm |
| 重心高度 | 0.870 m |

重心按 Dempster / Winter 分段质量近似（同 selfcheck-r7.py）。

## 2. 掌接触 / 腕
| | 左 | 右 |
|---|---|---|
| ≤4 mm 顶点（掌跟 / 掌指 / 手指） | 60（14 / 43 / 3） | 19（11 / 8 / 0） |
| 最低点 | 2.7 mm | 3.1 mm（手指最低 4.1）|
| 腕背伸（前臂 vs 手） | **90.8°** | **90.8°** |
| 前臂离竖直 | 2.7° | 2.7° |
| 手指离地 | -1.8°（平贴） | -1.8° |

右掌接触点比左掌少：V5 右手网格在同样的 floor 手位下比左手高约 0.4–1 mm，手指最低 4.1 mm（擦地不压）。两掌都在 4 mm 内有掌跟和掌指接触。

## 3. 肘
锁肘 **179.0° / 179.0°**，肘扭转 ≈ 0（-0.05 / 0.05°），肘窝朝前（同墙倒立）。

## 4. 穿模（网格级 `--mesh-clip` 40 对；正值 = A 的顶点在 B 表面内，tB = 沿 B 的位置）
| 对 | mm | 说明 |
|---|---|---|
| torso>upperArmL / R | 63.4 @ 0.17 / 62.2 @ 0.12 | 举臂过头的腋下 / 肩根混合区；远端 65 % 内无压入（mmBeyond35 无）。同 tripod 腋下 54–58 mm 一类 |
| torso>thighL / R | 7.5 / 6.5 | 腹股沟根部混合 |
| thighL>thighR / thighR>thighL | 0.7 / 3.2 | 两大腿内侧相贴（并腿）；面间隙 -0.7 mm |
| thighR>shinR / thighL>shinL / shinR>thighR / shinL>thighL | 3.9 / 3.8 / 0.5 / 1.4 | 直腿膝关节处的骨段混合（tB 0 / 1），不是屈膝挤压 |
| 其余 30 对 | 全部 < 0 | 最近 shin—shin -27 mm；鞋—鞋面间隙 +4.3 mm |

头—手臂间隙 ≥ 46 mm。页面报错 0，posErr 0。求解器提示 2 帧（=帧 0 / 15 各一条）「手腕已限制在原始手臂能够到达的位置」：伸臂 reach 约束顶到臂长，hub 把腕目标夹回可达处；实测掌在地面 2.7 / 3.1 mm、posErr 0，不影响姿态（REACH 178 / 178.5 / 179 都一样）。

## 5. 高度（m）
脚尖 1.983、鞋最低点 1.783、踝 1.823、髋 0.999、肩 0.515、头质心 0.337（头最低 0.213）。

## 6. 怎么定的
浏览器探针（check-freeze-v7，每次单帧多变体）4 轮：
- base：前一次草稿把腰部弯曲轴写成世界 X（本世界坐标里是前后轴）→ 4° 侧屈，右肘只有 153°、左掌悬空 15 mm。改为绕身体左轴（leftAx），PT 改 0。
- v1/v2：头 -12 / -30 / -42 / -50 / -58 → 视线落点双手前 1458 / 635 / 370 / 255 / 165 mm；取 -55（197 mm），再大就是明显"抬头"。LEAN 2 / 3 / 5 → 余量 26 / 40 / 14 mm（5° 时重心移到指尖侧 82 %），取 3。
- v3：ANK 0.05 / 0.07 → 鞋重叠 -19.7 / 间隙 +20.3 mm，取 0.062（+4.3）；FIN 0 / -6 → 外旋 13.7 / 7.7°，余量 39.7 / 32.2 mm，取 -6（手指更"朝前"）。

## 7. 取舍 / 已知问题
1. **取景半径 1.205 m**（见上），比例与其他三个静态姿态不一致；若要同比例，只能接受裁鞋，或改 check-freeze 的取景中心（本次没改任何已有文件）。
2. **头仰 -55°**：任务写"头中立、看双手之间的地面"，两者矛盾；取"看地面"为主，落点在双手前 0.2 m（按 -50 / -58 的落点外推，看到双手之间需要约 -73°，颈部过伸）。
3. 手指朝背侧（见第"姿态"节），外旋 7.7°。
4. 腋下 62–63 mm 压入是举臂过头的肩根混合，远端无。
5. 右掌接触点少（19 vs 60），两掌都着地。
6. 无垫子 / 无地面阴影；沙箱不装 crotchfix-v5-r2；重心为分段质量近似。

## 复现（沙箱）
```
python3 tools/vid-library-r7/vid-d-bboy-handstand-gen-recipes.py
node tools/vid-library-r7/check-freeze-v7.mjs --recipe catalog/production/vid-library-r7/recipes/vid-d-bboy-handstand-q34.json --frames 0,15 --render 0 --size 480 \
  --view-radius 1.205 --png-dir <dir> --mesh-dump <dir>/mesh --out <dir>/res.json --views "q34:-0.62,0.38,0.69;side:0,0.02,1" \
  --gap footL:footR:auto,shinL:shinR:auto,thighL:thighR:auto \
  --mesh-clip thighL:thighR,thighR:thighL,shinL:shinR,shinR:shinL,thighL:shinR,shinR:thighL,shinL:thighR,thighR:shinL,thighR:shinR,shinR:thighR,thighL:shinL,shinL:thighL,torso:thighR,torso:thighL,torso:shinR,torso:shinL,torso:upperArmR,torso:forearmR,torso:upperArmL,torso:forearmL,forearmR:thighR,thighR:forearmR,upperArmR:thighR,thighR:upperArmR,shinR:forearmR,forearmR:shinR,forearmL:thighL,thighL:forearmL,upperArmL:thighL,thighL:upperArmL,forearmL:shinL,shinL:forearmL,upperArmL:shinL,forearmL:thighR,thighR:forearmL,forearmL:shinR,shinR:forearmL,forearmL:upperArmR,upperArmR:forearmL,upperArmL:upperArmR
python3 tools/vid-library-r7/vid-d-bboy-handstand-selfcheck.py <dir>/res.json 0 > <dir>/selfcheck.json
python3 tools/vid-library-r7/vid-d-bboy-handstand-deliver.py <dir>/res.json <dir>/selfcheck.json <dir> <out> <font.otf>
```
样帧 PNG 不入库（沙箱 `/workspace/work/vidr7/deliv/vid-d-bboy-handstand-{q34,side,preview}.png` + `.keypoints.json`）。
