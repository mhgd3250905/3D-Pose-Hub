# fitness-yao-sk · Pose-Hub 健身动作 刀刻特Yao 补库（Hark hark-sk 段，沙盒草稿，2026-12-07）

开哥 2026-12-07 01:04 安排：B 站 UP 主「刀刻特Yao」（space.bilibili.com/396995209）投稿逐条看，把库里没有、又有用的动作做出来。两路分工：hark-mhgd 做第 1–212 条（分支 hark/fitness-yao），本份 hark-sk 做第 213–424 条（分支 sk/fitness-yao）。
Hark 沙盒草稿：只出低分辨率预览（240px 四相位 × 四视角），不渲染成片，未上传 R2、未切指针、未合 main。人体 `training-human-v3-armfix/0.1.0-r2`，V5 外观。未改 `drill-anim/page/props.js`、`drill-anim/models/current-approved-look.json` 与检查工具。配方 `reviewed/releaseEligible=false`。
每条交付：spec + recipe + v3-text（STYLE r3）+ ai-tags；family 已登记进 `tools/ai-tags/validate.py` CANDIDATE_FAMILIES。语音未合成。

筛选：212 条全看（每条 9–16 张关键帧 + 字幕）。非动作（讲解、vlog、反例、画图）约 62 条；只含库里已有或 hark-mhgd 已占/判重的动作约 132 条；模型做不出（脚趾分离、颞下颌、手指环、器物腕操）6 条；含新动作 12 条，归并为 3 个优先 + 若干备选。
查重：origin/main 与 13 个远端 fitness-r14* 分支的 v3-text、ai-tags、drill-anim/specs（共 1593 个 id），加 hark-mhgd 报备的 12 个 id 与其判重表。

| id | 中文名 | 来源 | 状态 | coverFrame |
|---|---|---|---|---|
| h-prone-bench-head-lift | 俯卧凳沿悬头抬头 | BV1s1ZLY6EoL | 预览通过（第 2 轮） | 72（2.4 s，头沉到底） |
| h-chair-pigeon-hip-rock | 椅面鸽子式前后送胯 | BV1gyP2zCEPn、BV1cKJ2zeEPi | 预览通过（第 4 轮；原报备 id h-front-foot-chair-lunge-rock，看片后改名） | 0（0.0 s，压向小腿） |
| h-wall-lean-side-leg-abduction | 扶墙俯身屈膝侧抬腿 | BV1PJbjz1Eop | 第二批，预览通过（第 2 轮） | 51（1.7 s，膝盖打开到顶） |

未做：h-kneeling-side-sit-drop 跪立侧坐落胯（BV1rAESzuECm）——膝、脚固定时屁股要落到脚外侧，另一侧大腿必然压在这一侧小腿正上方；两轮修改后小腿、脚已贴地，但底部左大腿仍压进右小腿约 45 mm、两大腿互压 50–60 mm，按规则停做，待换做法（例如让小腿随落胯向另一侧扫开）再议。

## 检测记录（30 fps 逐帧，tools/neck-relief-r1/check.mjs：check-b3 同款 V5 量法，另含 v5r2 头部与椅面盒距离）
- h-prone-bench-head-lift：8 s 两下。平凳（bench 道具，长 1.2 m、高 0.44 m，凳头齐胸口上沿），身体取 proneBody（t-prone-t-w 俯卧腿型）整体抬到凳面；头动作只在 V5（v5r2.head flex 0°→45°）：头最低点 500 → 408 mm。躯干最低 442 mm（凳面 440，+2 mm 贴凳）、腿 446–462 mm、脚 441.6 mm；双手在凳头两侧自然垂下，肘 129.4° 全程不变，指尖最低 37 mm（不碰地）；首尾帧一致。r2（2026-12-07，渲染回报脚踝求解告警）：t-prone-t-w 腿型的脚踝目标比真实腿长远 2–3 mm，每帧都报「脚踝按真实腿长限制」；脚踝目标向胯方向收 3 mm（spec CAL.ANK_UP）后 240 帧告警 0，膝 177.7°（腿仍伸长），大腿 +2.7 mm、小腿 +0.5 mm 贴凳（收 2 mm 仍告警，4 mm 膝弯到 173.9°，第 1 轮的 12 mm 膝弯到 163°、腿离凳）。胶囊自检 shinR|thighL 约 48.7 mm 为两腿并拢的胶囊重叠，与已发布 t-prone-t-w 相同。bench 道具无 QA 盒，身体–凳面距离按凳面高度相减。
- h-chair-pigeon-hip-rock：6 s 一下，右腿在椅上。椅子（座面 0.45 m、宽 0.5 m，座面朝人），右膝关节钉在座面靠近人的一半，右小腿向左前方横搭、外踝贴座面、勾脚；每帧按右胯到右膝距离 = 大腿长解骨盆高度，右膝极向每帧重建，膝全程落在钉点（关节误差 ≤0.1 mm）。A：骨盆前倾 42°、屁股往后往下，后膝约 122°；B：骨盆后倾 4°、胯前移 7 cm，后膝约 158°。右膝 99–102°。左脚平踩、0 mm 滑移；无求解警告；首尾帧一致。第 1 轮右小腿入座面 17 mm、脚入 22 mm；第 2 轮抬高膝踝后 B 相位左脚踝够不着（47 帧限幅），左脚前移 4 cm；第 3 轮无入模、小腿离座面 7–23 mm；第 4 轮膝踝再降 6–8 mm：右小腿离座面 0.5–16 mm（B 相位贴住，A 相位腿向外滚、小腿外侧离面约 1.6 cm）、右脚 +1.3 mm、右大腿 ≥ +41.7 mm，无入模；双手在胸前，胶囊自检 forearmL|torso 59.7 mm 为前臂贴近胸口的胶囊重叠，画面无穿插。
- h-wall-lean-side-leg-abduction（第二批）：8 s 两下，右腿抬。骨盆前倾 30°、左胯在左脚正上方略后，左膝 173.6° 全程不变、左脚 0 mm 滑移；右腿胯屈 35°、膝 90° 全程不变，外展 6°→45°；左手掌贴墙（墙面最近 +1.2 mm，第 1 轮 −1.8 mm 入墙，手腕外移 3 mm 后通过），右手叉腰（touch 贴身，胶囊 forearmR|torso 9.5 mm 为贴身接触，已登记 allowContact）；两大腿网格最近 −5～+1 mm（胯根处轻贴），右脚最低离地 258 mm；无求解警告；首尾帧一致。原片在大腿外侧压两本书加阻力，本版徒手，压书写进 cautions。

## 文档与训练说明核对（2026-12-07 r2，hark-sk）
- 15 条（本分支 3 条 + hark/fitness-yao 12 条）逐条核对 v3-text、ai-tags、README、family.json、组次/次数/休息、tags.difficulty 与 home-pr-candidates 登记；禁词、「髋部」「内旋/外旋」写法 0 命中。
- 本分支补：3 条各加一句呼吸要领（cues 第 4 条，非主要点）；h-wall-lean-side-leg-abduction 目的句删掉「……的人很合适」，改为只写练什么；3 条登记进 drill-anim/data/home-pr-candidates.json（fitness-yao-sk-sandbox-draft，reviewed/releaseEligible false）；ai-tags 的 source.textSha256Lf 按新 v3-text 更新（标签内容未变）。
- h-prone-bench-head-lift r2：渲染回报每帧报脚踝求解告警，改脚踝目标后 240 帧告警 0（见上方检测记录）。
