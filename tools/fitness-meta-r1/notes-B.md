# fitness-meta-r1 批次 B（qua 线，11 条 → 做 10 条）

## 重复（10:43 新规则：同一动作只留一条）
- h-reverse-tabletop-hip-lift：与 h-tabletop 重复，留旧。h-tabletop（main，「桌面式后撑抬髋 / Reverse Tabletop Bridge」）同样是坐垫上屈膝、手放臀后指向脚、手脚推地把髋抬到肩髋膝一线停住再落下，与 b12 修正版（@6b7c43eb）动作相同。已从本分支删除 v3-text、ai-tags、recipe、spec 和只它用的 _fb12h.mjs；未生成语音。

## 相近但动作不同，照常做（已写 review.flags）
- h-db-standing-alternating-front-raise vs main h-db-front-raise：本条左右手轮流，那条两手同时。
- h-towel-overhead-side-bend vs main o-stand-sidebend：那条单手举、一侧、计时静态拉伸；本条双手拉毛巾、左右轮流动态计次。
- h-horse-stance-twist-reach vs 同轮 hark/fitness-meta-r1 h-horse-stance-*（静蹲/开合/上举/侧屈）：动作不同。
- h-pistol-box-squat vs qua/fitness-b10-hark h-doorframe-assisted-pistol-squat：扶门框手枪蹲 vs 单腿蹲到椅面，不同。

## 口径说明
- 分腿站/半跪双臂上举：动画每下换一次前腿；按真实带练做成一侧做完再换（each-side-separately），半跪加 sideSwitchSeconds 10。startingSide 指在前的脚。
- h-pistol-box-squat：Codex 动作，命名待开哥定（暂「单腿坐椅站起」），spec 用 recipe 指向的 h-pistol-box-squat-r2.js。
- 共享脚本未改；本批写入脚本 write_text-B.py / write_ai_tags-B.py / meta_check-B.py（meta_check.py 的复制，COVER_AT 换成本批，输出 meta-B.json）。
- voice_fill.py 每次运行都会覆盖共享产出根的 voice-run.json（脚本行为，各批次共用）；本批另存 voice-run-B.json。
