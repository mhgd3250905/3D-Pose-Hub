# 视频素材库 r4（vid-library-r4）

第四批：**坐姿四字拉伸错对（hark-qua EP.03 定稿 P0，14:09 追加，本批最高优先）** + 练法库腕 / 肩 / 髋（复用线上动作换机位）+ 串场点头 / 指向讲解 + 反应揉后腰 / 得意叉腰 + 低头看手机空手错对（开哥 2026-12-01 10:06 / 11:12 授权 hark-sk 负责）。完整缺口清单与优先级见 `PLAN.md`。
**只在 Pose-Hub 本地建档，不进线上 pack、不改任何训练动作 / 配方 / 成片。** 合并 main、tag、发 pack、切指针仍先问开哥。

- 分支 `codex/vid-library-r4`，从 `codex/vid-library-r3` @ `fd770ee2` 开出（基准仍是 `codex/r2-v40-publish` `2168c283` = 线上 r2-v40 动作集）。r1–r3 文件一个字节都没改（produce.mjs 预检逐字节比对 `fd770ee2`）。
- 规格、命名、两层 clips.json、合成、关键点与 r2 相同（`tools/vid-library-r2/README.md`）：720×1440 30fps 上 RGB 下 alpha，V5 日漫平涂 + 描边，光头，hub 片段取母帧 [1, N]，每段 `<clip>.keypoints.json`（髋 / 膝 / 踝 / 肩 / 腕左右逐帧 2D 像素，与成片上半 RGB 同坐标系），index.json 引用。
- 本批 **13 段 / 13 套母帧**，全部 hub 渲染（需要 Vite）。为给四字错对腾位置删去 `vid-h-hip-gate-q34r`（次要 H 复用）；`vid-h-shoulder-claspchest-side` 因线上 t-standing-clasp-chest-opener 自带 forearmL|forearmR −12.1 mm 负间隙撤出（PLAN 标注）；`vid-h-hip-pelviscircle-q34`（线上 n-pelvis-circle 求解重，沙箱关键点两次 6 分钟无输出被看门狗杀，撤出顺延 r5）。本批刻意不做：需要撑地手 IK、倒立动画、新道具（桌子 / 手机）的项（见 `PLAN.md` 第 4 节）。

## 框架（复用 r2，未改 r2 文件）
| 文件 | 作用 |
|---|---|
| `clips.json` | r4 的 render + clip 定义 |
| `gen-recipes.py [--check]` | r2 同名脚本的拷贝（r4 路径 + r4 新 spec 的依赖钉住）→ `catalog/production/vid-library-r4/recipes/` |
| `produce.mjs` | r2 同名脚本的拷贝：r4 路径；去掉 r1 补关键点；加 r1–r3 文件不变的预检；关键点直接调用 **未改的** `tools/vid-library-r2/keypoints-v5r2.mjs`，合成直接调用 **未改的** `tools/vid-library-r2/compose-vid.py --lib tools/vid-library-r4/clips.json`；交付到 `qa/vid-library-r1` 的 `deliver/r4/`（只加不删） |
| `selfcheck-pose.py` | r2 同名脚本的拷贝（r4 路径；render id 前缀放宽为 `vr`） |
| `SELFCHECK-R4.md` | 沙箱自检 |
| `PLAN.md` | 缺口清单（r3 版 + r4 状态） |
| `cards/` | 渲染机样片卡 |

## 新 spec（`drill-anim/specs/`）
| spec | 内容 |
|---|---|
| `vid-f-nod.js` | = r1 `vid-f-idle-stand.js` 原样（structuredClone）+ V5 头部两次点头；身体逐帧与待机相同 |
| `vid-f-point-side.js` | 站立，左臂侧举、掌心转上「看这边」停 2.4 秒、头转向手再放下（V5 无食指指向手型，用摊掌示意）；6 秒 |
| `vid-c-rub-lowback.js` | 站立，双手绕过髋放到后腰（手位同 r2 `vid-a-desk-standup-backache`）画两个小圈揉、轻后仰抬下巴；8 秒 |
| `vid-c-proud-handsonhips.js` | 双手叉腰、挺胸沉肩、抬下巴、轻点头两下再放下；6 秒 |
| `vid-b-sit-fig4-right.js` / `vid-b-sit-fig4-wrong.js` | 错对（qua EP.03）：坐办公椅（无扶手）前半段，右踝搭左膝成「4」、双手轻放右小腿，5 秒：前倾→停 2 秒→回正。两半由同一 `fig4(mode)` 生成：腿 / 交叉脚 / 手 / 椅 / 时间 / 机位逐帧相同，只差脊柱和头（对 = 髋前倾 34° 直背、头随脊柱；错 = 髋 5°、腰屈 46° 圆背、圆肩、低头 45°）；每半的骨盆点按各自髋角补偿，使髋关节中心逐帧相同。交叉脚沿用线上 o-seated-fig4 的脚旋转，脚踝抬高外移，修掉线上 shinR\|thighL −10.9 mm 穿模。机位 = 右正侧 [-1, 0.1, 0]（右膝朝镜头落下，看得到「4」） |
| `vid-b-phone-upright.js` / `vid-b-phone-neck.js` | 错对：坐办公椅空手「看手机」（无手机模型）。对 = 坐正、「手机」抬到眼前；错 = 对 + 一条常量 `neck` 轨（「手机」落到腿上、低头 35°、骨盆后倾、背弓、圆肩）；呼吸 / 拇指点按 / 脚 / 椅 / 机位逐帧相同 |
