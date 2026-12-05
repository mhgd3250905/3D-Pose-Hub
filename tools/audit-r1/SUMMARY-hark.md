# audit-r1 · Hark 前半 223 条汇总（abs-A … h-seated-band-ankle-eversion）

分支 `hark/audit-r1`（= `hark/audit-r1-a` + `hark/audit-r1-b` 合并后第二轮）。2026-12-05，开哥授权 Hark 自行决定。
校验：`text.py` 446 条 0 错、`--tempo` 0；`tools/ai-tags/validate.py --strict` OK。每条改动明细见各 JSON 的 `review.audit-r1`。
未改 spec/recipe；未渲染、未上传、未切指针、未合 main。

## 口径决定（本轮已执行）
- 草稿（draft/draft-ai）全部按 r3 整条重写：教练口吻、主提示 ≤24 字不带句号、常见错误 2 条、注意事项 2 条（无保护/防伤/医疗词）、补 voiceGuide、单侧不写死左右、节奏按真实带练（source real-tempo r3），status `ai-reviewed-r3-needs-user-review`。前半已无草稿。
- 难度 1～3，3 为最高（已写进 STYLE §5b）：前半 text 与 ai-tags 的 4 全部改 3；前半 text/ai-tags 难度全部同值。

## 已改 id（46 条）
### 草稿 → r3 整条重写（28 条）
| id | 一句话 |
|---|---|
| h-archer-pushup | 示范：口吻、cautions、voiceGuide，难度 4→3 |
| h-clap-pushup | 示范：口吻、cautions、voiceGuide，节奏 3.0 s，难度 4→3 |
| h-countertop-wrist-weight-shift | 示范：口吻；计数改左右算 1 次，每侧 3.0 s |
| h-pause-pushup | 示范：口吻、cautions、voiceGuide、节奏 4.0 s；ai 难度 3→2 与文本对齐 |
| h-diamond-pushup | 示范：口吻、cautions、voiceGuide、真实节奏 |
| h-decline-pushup | 示范：口吻、cautions、voiceGuide、真实节奏 |
| h-alternating-heel-touch | 重写，去「右肩/右手」，每侧 2.0 s，新增 voiceGuide |
| h-anchored-nordic-eccentric-pause | 重写，节奏 8.6→6.5 s（rep_hold） |
| h-breaking-six-step-slow | 重写（留库），去「右左右…」，节奏 10→6.0 s |
| h-doorframe-assisted-pistol-squat | 重写，节奏 6.0→5.0 s |
| h-doorway-bar-negative-pull-up | 重写，节奏 7.0 s，ai 难度 4→3 |
| h-feet-elevated-pike-pushup | 重写，节奏 3.5 s |
| h-full-bridge-controlled-hold | 重写，节奏 10→8.0 s（rep_hold，不再超 text.py 上限），ai 难度 4→3 |
| h-half-kneeling-single-arm-band-pulldown | 重写，去「右肘/右脚/左膝」，节奏 3.5 s |
| h-hamstring-bridge-walkout | 重写，去「右脚跟先」，节奏 9→6.0 s，新增 voiceGuide |
| h-hand-release-pushup | 重写，4.0 s 改 rep_hold，补 cautions、新增 voiceGuide |
| h-hands-free-active-9090-transfer | 重写，计数类型改 rep_cycle（一去一回算 1 次），8.0 s |
| h-happy-baby | 重写，新增计时 voiceGuide（3 句） |
| h-hindu-pushup | 重写，一下 8.0→4.5 s，补 cautions、新增 voiceGuide |
| h-jumping-jack | 重写，1.6 s 保留，新增 voiceGuide（只报数+最后一次） |
| h-kneeling-ab-wheel-rollout | 重写，6.6→4.0 s，休息 75→60（sec.60） |
| h-lateral-squat-walk | 重写，去「往右/右脚」，8.0→5.0 s，新增 voiceGuide |
| h-long-lever-copenhagen-hold | 重写，每侧保持 8→15 秒，voiceGuide 2 句 |
| h-low-foot-assisted-elbow-support-shift | 重写，8.0→6.0 s（rep_hold），每组 3→4 次 |
| h-march-in-place | 重写，去「右膝/左手」，每侧 0.67→1.5 s，新增 voiceGuide |
| h-prone-lat-pulldown | 重写，节奏重切 4.0 s |
| h-prone-pec-stretch | 重写，去「右手/左掌/右胸」，换边准备 8→10 s，新增计时 voiceGuide |
| h-prone-y-back-extension-hold | 重写，5.0 s（rep_hold），休息 50→45（sec.45） |

### 逐条小改（18 条）
| id | 一句话 |
|---|---|
| h-hip-gate | 名称「扶椅站姿开髋门」→「扶椅站姿开胯门」（英文不变） |
| h-chair-progressive-front-split-native | 一把椅子：cautions/常见错/「大腿根」；英文引导改「Your hand on the chair…」 |
| h-db-calf-raise | 常见错改「只踮一半」；afterRep5 引导改「踮到脚尖最高处 / Rise onto your toes fully」 |
| h-dd-shoulder | 常见错去重；@20 引导改注意事项内容「腿后面紧就弯点膝盖」 |
| h-doorway-bar-full-chin-up | ai 难度 4→3 |
| h-half-kneeling-hip-rock | ai-tags：glute-max 从主肌群移到辅助，主目标按动画为被拉开的胯前/大腿前（stretchedMuscles），与文本对齐 |
| h-bridge-march | 常见错去重；每侧 2.0→3.0 s |
| h-crossbody | cue3 去重 |
| h-chair-elbow-triceps-stretch | cue3 去重 |
| h-db-reverse-curl | 常见错去重 |
| h-db-windmill | purpose 开胯口径 |
| h-doorframe-forearms-pec-native-r3 | cautions 去重 |
| h-incline-pushup | cautions 去重 |
| h-kneeling-pushup | cautions 去重 |
| h-mountain-climber | cautions 去重 |
| h-pike-scapular-elevation | cautions 与剂量冲突修正 |
| h-quadruped-palm-lift | purpose 去防伤说法 |
| h-russian-twist | cautions 空退阶修正 |

## 需重录/重跑语音（33 条）
改了 voiceGuide、主提示、名称或节奏的都算（节奏变了的需按新文本重跑语音包计数）：
- 草稿重写 28 条：h-archer-pushup、h-clap-pushup、h-countertop-wrist-weight-shift、h-pause-pushup、h-diamond-pushup、h-decline-pushup、h-alternating-heel-touch、h-anchored-nordic-eccentric-pause、h-breaking-six-step-slow、h-doorframe-assisted-pistol-squat、h-doorway-bar-negative-pull-up、h-feet-elevated-pike-pushup、h-full-bridge-controlled-hold、h-half-kneeling-single-arm-band-pulldown、h-hamstring-bridge-walkout、h-hand-release-pushup、h-hands-free-active-9090-transfer、h-happy-baby、h-hindu-pushup、h-jumping-jack、h-kneeling-ab-wheel-rollout、h-lateral-squat-walk、h-long-lever-copenhagen-hold、h-low-foot-assisted-elbow-support-shift、h-march-in-place、h-prone-lat-pulldown、h-prone-pec-stretch、h-prone-y-back-extension-hold
- 名称：h-hip-gate
- 单句引导：h-chair-progressive-front-split-native（英文 1 句）、h-db-calf-raise（1 句）、h-dd-shoulder（1 句）
- 只改节奏：h-bridge-march

## 仍待开哥定
1. 器械拼写 `pull-up-bar`（h-fixed-bar-vertical-pull、h-straight-arm-hang-native、scapular-B）与 `pullup-bar` 不统一：按指示没改，要先确认 App 按哪个值筛器械再统一。
2. 后半库（不在本次 223 条内）ai-tags 还有 2 条难度 4，按新规则也该改 3，留给后半审核。

## Hark 自行定的判断（开哥可随时改）
- h-jumping-jack 一开一合 1.6 s，不套 3～4 s（开合跳真实就是这个速度）；一下太短放不下讲解句，只报数。
- h-long-lever-copenhagen-hold 每侧 8→15 秒（8 秒是动画一圈的长度）。
- h-march-in-place 每组 15 次要用到报数 n.11–n.15（script.json 里已有，需确认已经合成）。
- h-biceps-self 一下 6 秒保留；其余一下超 4.5 s 的都是一下里含多个动作，保留。
