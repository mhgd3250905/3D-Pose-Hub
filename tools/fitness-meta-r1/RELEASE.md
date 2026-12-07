# release/fitness-meta-r1 · 健身动作元数据发布分支（2026-12-05）

基于 origin/main `9f22b132`。合入 hark/fitness-meta-r1 `cb6bcf0c`（50 条文本，其中 7 条 recipe 在 Anti 分支）、qua/fitness-meta-r1 `358f2c9a`（53 条），并从 antigravity/fitness-b10-anti、fitness-b11-anti 只带 7 条 recipe 及其 recipe 依赖 `tools/fitness-b10-anti/v5/v5r2-ext.js`、`tools/fitness-b11-anti/v5/v5r2-ext.js`（sha 与 recipe 钉值一致；spec 已在 hark 分支）。

**新增训练动作 103 条**（v3-text + ai-tags + recipe 一一对应），分 31 个 family（catalog/production/fitness-*/family.json，已登记进 tools/ai-tags/validate.py CANDIDATE_FAMILIES）。全部 `reviewed:false`、`releaseEligible:false`。

## 剔除
- 舞步不收：h-toprock-back-step-slow、h-toprock-charleston-step-slow、h-toprock-cross-step-slow、h-toprock-indian-step-slow、h-toprock-kick-step-slow、h-toprock-salsa-step-slow、h-toprock-side-tap-slow、h-toprock-twist-step-slow、h-uprock-jerk-slow（recipe + spec 删除；fitness-b9、fitness-b11 两个只有舞步的目录整体删除）。
- t-quadruped-fingertip-palm-lift（recipe + spec）。
- 已确认不在分支：h-chest-slide-isolation、h-step-touch（qua 已剔）；同一动作留旧条，已删的新重复 h-plank-shoulder-tap、h-prone-y-raise、h-side-plank-leg-lift、h-db-lying-triceps-extension 不在分支。

## 近似变体 flag
开哥 12-05 已定：同一动作只留库内旧条。h-plank-shoulder-tap≈rotator-cuff-A、h-prone-y-raise≈t-prone-y-raise、h-side-plank-leg-lift≈hip-abductors-A、h-db-lying-triceps-extension≈h-db-floor-skull-crusher 四组只留后者，新重复已删。本分支 103 条与库内中英文名查重 0 重名。

## 本分支按开哥默认口径的文本改动
- h-duck-walk：一步 2.0 s → 3.0 s（1.8/1.2，repSeconds 6.0），左右轮流每侧约 3 秒。
- h-kneel-to-squat：加 cue4「两只脚轮流先迈」，第 2、5 次提醒都写换脚（STYLE 限每组 2 句自写提醒）。
- h-db-farmer-walk：中文名改「双哑铃原地农夫走」（英文已含 in Place），按计时 3×30 s。
- 已符合无需改：阿诺德封面 84、古巴封面 158（手臂过头顶帧）；骆驼式、举哑铃踏步按时长；侧屈哑铃难度 1；马步静蹲 30 s；跪姿指尖平板 15 s；杰斐逊卷体难度 3 + beginner caution；无医疗词、无「开髋」。
- 以上 3 条文本已改，语音包需按新文本重跑（语音不入库）。

## 通用语音
catalog/voice-v2/script.json common 新增 p.di（第/Set）、p.set（第/Set，SDK 英文「Set N」用）、u.sets（组/sets）、p.last_set（最后一组/Last set）。音频不入 Git：/workspace/work/ph-meta-voice/out/voice/common/{zh,en}/*.m4a，清单 manifest-supplement.json，8 条技术审核全过。

## 成片（R2 fitness-20261205，2026-12-05 13:15 上传）
有成片 59 条：h-band-bent-over-row、h-band-overhead-pull-apart、h-bear-bird-dog、h-bowler-squat、h-bridge-knee-open、h-camel-pose、h-carioca-walk、h-chair-lateral-leg-swing、h-chair-seated-db-lateral-raise、h-chair-seated-db-shoulder-press、h-chair-sissy-squat、h-cross-legged-sit-to-stand、h-db-arnold-press、h-db-cuban-press、h-db-farmer-walk、h-db-floor-pullover、h-db-floor-skull-crusher、h-db-horse-stance-lateral-raise、h-db-reverse-lunge、h-db-side-bend、h-db-single-leg-rdl、h-db-staggered-stance-rdl、h-db-standing-alternating-front-raise、h-db-upright-row、h-db-waiter-march、h-deep-squat-heel-raise、h-duck-walk、h-forearm-plank-hip-twist、h-forearm-plank-knee-tap、h-forearm-plank-rock、h-gate-pose、h-half-kneeling-hip-rock、h-half-kneeling-overhead-reach、h-horse-stance-twist-reach、h-pilates-saw、h-plank-alternating-arm-reach、h-prone-reverse-snow-angel、h-prone-scorpion、h-reverse-lunge-knee-drive、h-shin-box-get-up、h-shoulder-cars、h-side-lying-neck-lift、h-side-lying-oblique-v-up、h-side-plank-reach-through-straight、h-skater-squat、h-split-stance-overhead-reach、h-squat-to-stand、h-standing-knee-to-elbow、h-standing-trunk-rotation、h-sumo-shoulder-twist、h-supine-alternating-leg-lower、h-supine-band-march、h-supine-toe-reach-crunch、h-supine-toe-tap、h-tall-kneeling-hip-hinge、h-tall-kneeling-overhead-reach、h-towel-overhead-side-bend、h-toy-soldier-kick、h-typewriter-pushup

无成片 44 条（不能进下一步发布 catalog）：h-bear-foot-lift、h-bear-rock-back、h-bear-shoulder-tap、h-bear-to-pike、h-bird-dog-crunch、h-chair-seated-arm-opener、h-chair-seated-db-concentration-curl、h-chair-seated-heel-dig、h-chair-seated-hinge-reach、h-chair-seated-hinge-reverse-fly、h-chair-seated-overhead-reach、h-chair-seated-toe-raise、h-crab-toe-touch、h-db-glute-bridge、h-db-sumo-squat、h-db-windmill、h-double-pigeon、h-frog-pump、h-hollow-arch-roll、h-horse-stance、h-horse-stance-arm-opener、h-horse-stance-overhead-reach、h-horse-stance-side-bend、h-jefferson-curl、h-kneel-to-squat、h-lateral-plank-walk、h-overhead-reach-calf-raise、h-pistol-box-squat、h-plank-to-down-dog、h-prone-alternating-leg-lift、h-quadruped-alternating-arm-reach、h-reverse-lunge-twist、h-rolling-like-a-ball、h-skandasana-hold、h-standing-arm-circles、h-standing-figure4-squat、h-standing-y-raise、h-sumo-squat-calf-raise、h-supine-bent-knee-fallout、h-supine-overhead-arm-raise、h-towel-slider-pike、h-wall-leg-swing-fb、t-kneeling-fingertip-plank、t-tabletop-leg-raise

## 校验
- python3 tools/ai-tags/validate.py --strict：0 ERROR（2 条旧动作 WARN）。
- python3 tools/action-package-v3/text.py：446 条 0 失败 0 警告，--tempo 0。
