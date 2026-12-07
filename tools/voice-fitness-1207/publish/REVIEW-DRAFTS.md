# r2-v46 语音：7 个缺 voiceGuide 的健身新动作讲解稿（待 mhgd 审）

AI 草稿，按 STYLE §8「讲解不是指挥」：只讲怎么做对，不念相位/节拍口令（phaseCues none）。已写进 `catalog/production/v3-text/<id>.json` 的 `voiceGuide`（status script-only，发包时改 ready），生成脚本 `tools/voice-fitness-1207/drafts.py`。

校验（本分支）：`text.py --ids <7 个>` 0 错 0 警告 0 弱词；全库 `--tempo` 节拍词 0；`--dupes` 套话句 26（与基线 2a19e25c 相同，未新增）。

审改方式：改对应 JSON 的 voiceGuide（或改 drafts.py 重跑），重跑 text.py 后按卡 PUBLISH-r2-v46 的语音步骤重合成即可。

| 动作 | 剂量 / 计数 | 何时念 | 中文 | English | 出处 |
|---|---|---|---|---|---|
| 侧坐椅边胯前拉伸 `h-chair-side-sit-hip-flexor-stretch` | 3×30s，每侧（each-side-separately） | 第 4 秒 | 靠椅那条大腿坐实，上身别往前倒 | Keep the seated thigh down and your chest upright | cue2, commonErrors[0] |
| | | 第 13 秒 | 后腿膝盖朝着地，脚尖轻轻点地就行 | Back knee faces the floor, toes barely touching | cue3 |
| | | 第 21 秒 | 胯往前送，送到大腿前面有拉伸感就够了 | Ease your hips forward until the front of the thigh opens | cue1, cautions[1] |
| 扶桌哥萨克蹲 `h-table-assisted-cossack-squat` | 3×6，每侧（alternate） | 第 1 下报数后 | 蹲那侧整只脚贴着地，膝盖对着脚尖 | Bent-side foot stays flat, knee follows the toes | cue3, commonErrors[0] |
| | | 第 3 下报数后 | 桌子只用来扶稳，别靠手把身体拉向另一侧 | The table is for balance, not for pulling yourself across | cue2, commonErrors[1] |
| 单脚搭桌持铃俯身 `h-table-heel-loaded-hinge` | 3×10，每侧（each-side-separately） | 第 2 下报数后 | 背拉长放平，屁股往身后够，别低头弓背 | Keep your back long and let your hips reach behind you | cue1, commonErrors[0] |
| | | 第 5 下报数后 | 搭桌那条腿一直伸直，哑铃别碰到大腿 | Raised leg stays straight and the dumbbell clears that thigh | commonErrors[1] |
| 坐椅压毛巾静力侧平举 `h-towel-isometric-lateral-raise` | 3×5 | 第 1 下报数后 | 手留在原地不往上走，劲往两边使，肩膀离耳朵远一点 | Hands stay put while you press outward, shoulders away from your ears | cue1, commonErrors[0] |
| | | 第 3 下报数后 | 身子坐正别往一边歪，肩膀发紧就少使点劲 | Sit square without leaning, and ease off if your shoulders strain | commonErrors[0], cautions[0] |
| 推墙死虫 `h-wall-dead-bug` | 3×10 | 第 2 下报数后 | 手臂伸直，手掌压着墙不滑 | Arms straight, palms fixed on the wall | cue1, commonErrors[1] |
| | | 第 5 下报数后 | 腰一翘起来，脚跟就抬高点 | Back arching? Aim the heel higher | commonErrors[0], cautions[0] |
| 后脚背抵墙分腿蹲 `h-wall-rear-foot-split-squat` | 3×8，每侧（each-side-separately） | 第 2 下报数后 | 前脚整只踩实，前膝对着脚尖别往里倒 | Front foot flat, front knee tracking over the toes | cue1, commonErrors[0] |
| | | 第 5 下报数后 | 上身立直，后脚背一直贴着墙 | Chest tall and the back foot stays on the wall | cue3, commonErrors[1] |
| 背靠墙举臂下滑蹲 `h-wall-slide-squat-overhead` | 3×10 | 第 2 下报数后 | 后脑、上背、屁股和手背都贴着墙 | Head, upper back, hips and hands all touch the wall | cue1, commonErrors[1] |
| | | 第 5 下报数后 | 脚跟踩实，侧面看膝盖不超过脚尖 | Heels flat, knees stay behind your toes | cue4, commonErrors[0] |

共用词：计时组开头 p.go、末尾 n.3/n.2/n.1；次数组每下报数 n.{rep}，倒数第 2 下后 p.last_rep；休息/换边/结束用 script.json common 键（p.rest+sec.N、p.switch_left/right、p.nice）。

请 mhgd 定的点：
1. 推墙死虫第二句「腰一翘起来，脚跟就抬高点 / Back arching? Aim the heel higher」：一下 4 秒，句子必须 ≤3 秒，所以写得偏短；可接受吗。
2. 扶桌哥萨克蹲 repSeconds 8.0（左右各一次算 1 次，4.0×2），只放 2 句；这是当初「讲解不是指挥」起因的同类动作，已避开「蹲过去/踩住」。
3. 毛巾静力侧平举每组 5 次，第 1、3 下后各一句，第 4 下后「最后一次」。
4. 先做左侧的三个单侧动作（侧坐胯前拉伸、单脚搭桌俯身、后脚抵墙分腿蹲）没有 p.left_first 共用词，所以开组前不念「先做右边」，换边念 p.switch_right；推墙死虫 startingSide=left 但非单侧，同样不念先做哪边。
