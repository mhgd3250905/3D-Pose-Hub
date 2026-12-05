# fitness-meta-r1 批次 C（qua，2026-12-05）— Anti 线 b4–b6 共 17 条

来源：全部从 origin/antigravity/fitness-b4（含 b4/b5/b6-anti）checkout spec、recipe、Anti v3-text 草稿；helper `_fb4a-body.mjs`（已在基线）、`_fb6a-plank.mjs`（新带入）。Anti 草稿全部按 STYLE r3 + §8 + §9 重写，并按 brief「追加（10:50）」自查：cue/voiceGuide 不写死左右、mobility/拉伸停留改计时 30 s、腹部码统一 abs、flags 只留需拍板项、计数单位「次」。

写入脚本：`write_text-C.py`（v3-text）、`write_ai_tags-C.py`（ai-tags，钉 textSha256Lf）、`meta_check-C.py`（meta_check.py 的批次副本，只改 COVER_AT 与输出 meta-C.json）。共享脚本未改。

## 查重（10:43 新规）
全库（origin/main + 全部远端分支 v3-text + ai-tags release-text）按中英名和动作内容查过，**17 条无与旧动作同一个的，无删除**。相近但动作不同、已写 review.flags 的：
- h-standing-trunk-rotation ↔ h-horse-stance-twist-reach（马步前平举转体，B 批次同时在做）：上身一样，下盘一个站姿微屈膝、一个马步蹲住 — 最需要开哥定
- h-forearm-plank-rock ↔ h-slider-body-saw（直臂+滑盘）
- h-step-touch ↔ h-step-jack（低冲击开合跳）
- h-gate-pose ↔ o-stand-sidebend / h-seated-straddle-side-bend（体位不同）

## 改名
- h-toy-soldier-kick：原地直腿前踢点手 → 直腿前踢碰手
- h-standing-knee-to-elbow：站姿对侧提膝碰肘 → 站姿提膝碰肘（「对侧」念句禁用）
- h-shoulder-cars：站姿肩关节控制画圈 → 站姿直臂肩部画圈（去「控制」、英文去 CARs）
- h-pilates-saw：分腿坐锯式转体前伸 → 分腿坐锯式转体（「前伸」念句禁用）
- h-standing-trunk-rotation：站姿锁髋转体 → 站姿平举转体
- 英文：Forearm Plank Rock / Forearm Plank Hip Twist / Glute Bridge with Knee Opens / Slow Carioca Walk / Step-Touch / Standing Knee to Elbow

## 逐条
| id | 中文名 | 剂量 | kind | 一侧/一下 s | repSeconds | startingSide | 难度 | coverFrame/frames | 语音（基础+引导） |
|---|---|---|---|---|---|---|---|---|---|
| h-toy-soldier-kick | 直腿前踢碰手 | 2×每侧 8，休 30 | rep_alternate / alternate | 2.4 | 4.8 | right | 1 | 41/180 | 10+4，technical-passed ×2，auditFailed [] |
| h-shin-box-get-up | 90/90 起身到跪立 | 2×每侧 6，休 30 | rep_hold / each-side-separately | 4.5 | 4.5 | right | 2 | 87/180 | 10+4，technical-passed ×2，auditFailed [] |
| h-db-floor-pullover | 仰卧屈膝哑铃上拉 | 3×10，休 60 | rep_updown | 4.5 | 4.5 | — | 2 | 120/210 | 10+4，technical-passed ×2，auditFailed [] |
| h-standing-knee-to-elbow | 站姿提膝碰肘 | 2×每侧 10，休 30 | rep_alternate / alternate | 3.0 | 6.0 | left | 1 | 72/270 | 10+4，technical-passed ×2，auditFailed [] |
| h-gate-pose | 跪姿门闩式侧伸 | 2×每侧 30 s，休 15 | hold / each-side-separately | — | — | right | 1 | 150/270 | 10+6，technical-passed ×2，auditFailed [] |
| h-duck-walk | 深蹲鸭子步 | 2×每侧 8，休 45 | rep_alternate / alternate | 2.0 | 4.0 | right | 3 | 75/240 | 10+4，technical-passed ×2，auditFailed [] |
| h-shoulder-cars | 站姿直臂肩部画圈 | 2×每侧 4，休 30 | rep_cycle / each-side-separately | 6.0 | 6.0 | right | 1 | 114/480 | 10+2，technical-passed ×2，auditFailed [] |
| h-deep-squat-heel-raise | 全蹲位提踵 | 2×10，休 30 | rep_hold | 3.2 | 3.2 | — | 2 | 102/210 | 10+4，technical-passed ×2，auditFailed [] |
| h-carioca-walk | 慢速交叉步横移 | 2×每侧 4，休 30 | rep_alternate / alternate | 4.0 | 8.0 | left | 2 | 90/270 | 10+2，technical-passed ×2，auditFailed [] |
| h-pilates-saw | 分腿坐锯式转体 | 2×每侧 6，休 30 | rep_alternate / alternate | 4.0 | 8.0 | left | 2 | 68/270 | 10+4，technical-passed ×2，auditFailed [] |
| h-forearm-plank-rock | 前臂平板前后摆 | 3×10，休 45 | rep_hold | 3.5 | 3.5 | — | 2 | 75/180 | 10+4，technical-passed ×2，auditFailed [] |
| h-forearm-plank-hip-twist | 前臂平板左右转髋 | 3×每侧 8，休 45 | rep_alternate / alternate | 2.5 | 5.0 | right | 2 | 45/180 | 10+4，technical-passed ×2，auditFailed [] |
| h-forearm-plank-knee-tap | 前臂平板交替点膝 | 3×每侧 10，休 30 | rep_alternate / alternate | 2.2 | 4.4 | right | 2 | 42/180 | 10+4，technical-passed ×2，auditFailed [] |
| h-bridge-knee-open | 臀桥开合膝 | 3×8，休 30 | rep_hold | 6.0 | 6.0 | — | 1 | 78/240 | 10+4，technical-passed ×2，auditFailed [] |
| h-supine-toe-tap | 仰卧屈膝交替点地 | 3×每侧 10，休 30 | rep_alternate / alternate | 2.8 | 5.6 | right | 1 | 54/240 | 10+4，technical-passed ×2，auditFailed [] |
| h-standing-trunk-rotation | 站姿平举转体 | 2×每侧 8，休 30 | rep_alternate / alternate | 2.8 | 5.6 | right | 1 | 75/300 | 10+4，technical-passed ×2，auditFailed [] |
| h-step-touch | 侧点步律动 | 2×每侧 12，休 30 | rep_alternate / alternate | 2.0 | 4.0 | right | 1 | 42/180 | 10+4，technical-passed ×2，auditFailed [] |

## 需拍板（review.flags 摘要）
- h-gate-pose：查重：与 o-stand-sidebend 站姿过头侧弯、h-seated-straddle-side-bend 都是侧弯，本条单膝跪、伸直腿侧弯，按不同动作照常做；若认为同一个请定
- h-duck-walk：一步 2.0 s 是按全蹲入门者偏慢的节奏，比 STYLE「3–4 s/下」短，因为计数单位是一步；若要按「往前 4 步再退回」整段计 1 次请定
- h-carioca-walk：每次 8 s 处在 text.py 上限，若想更短可改每侧走 3 步，请定
- h-forearm-plank-rock：查重：与 h-slider-body-saw（直臂、脚踩滑盘前后滑）相近；本条前臂撑、脚尖蹬地无器械，按不同动作照常做
- h-bridge-knee-open：也可做成顶住不放、只数开合次数；这里按动画每次都放下
- h-standing-trunk-rotation：查重（10:43 新规）：与 h-horse-stance-twist-reach 马步前平举转体（qua b11）相近——都是平举双手、胯不动转胸口；但那条是马步蹲住转，这条是站姿微屈膝，下盘负担不同，按「相近但不同」照常做；若开哥认为同一个，留旧删本条
- h-step-touch：查重：与 h-step-jack 低冲击开合跳相近；那条是单脚出去再收回、双臂上举，本条是左右横移迈步加脚尖点地，按不同动作照常做
- h-step-touch：跟音乐的有氧律动常见 1.5 s 一侧（草稿 80 BPM）；按「简单小幅 2–3 s」取 2.0 s，若要贴音乐请定

## 校验
- text.py 17 条 0 报错 0 警告、--tempo 0、--weak 0；--dupes 本批 0 条句子（只有短口令）。
- ai-tags validate：本批 17 个文件 0 错 0 警告；全库唯一 ERROR 是新 id 未登记 production family（预期）。
- meta_check-C：17 条 definitionComplete true、missingRequiredFields 空；语音 17 条两份 manifest 均 technical-passed、auditFailed 空，definition.json 钉的是当前 v3-text。

## 其他
- forearm-plank-rock、hip-twist 按次数计（mhgd 已定），理由写进各自 review.r3.changes。
- h-gate-pose 按 10:50 口径改成每侧保持 30 秒（hold），不再是往返计次。
- 交替动作 startingSide 为 left 的（knee-to-elbow、carioca、pilates-saw）无 p.left_first 共用词，voiceGuide 不加 before；交替动作同样板写 unilateral true + startingSide。
- voice_fill.py 每次运行会覆盖共享产出根的 voice-run.json（各批次互相覆盖），以 packages/<id>/ 下 manifest 为准。

## mhgd 审改（2026-12-05）
- 剔除 h-step-touch：按「舞步不收」规矩，删 v3-text、ai-tags、recipe（fitness-b6-anti）、spec；helper _fb4a-body.mjs / fitness-b6-anti v5r2-ext.js 仍有其它动作在用，保留；语音包移到 /workspace/work/meta-r1-out/removed/。
