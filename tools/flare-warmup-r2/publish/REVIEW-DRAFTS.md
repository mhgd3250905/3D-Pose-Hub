# Flare 练前热身 r2：进 r2-v27 的文字 / 目录草稿（待开哥看）

全部新动作文字是 AI 草稿（`reviewStatus: draft-ai-needs-user-review`），build 原样写进目录（目录里标未审，`reviewed` / `releaseEligible` = false）；剂量按开哥定稿。
依据：开哥 2026-11-26 16:14 看过样片三点都 OK（直腿后上抬去带版、两个保持动作静止、2 分钟那个 12 句提示保留），同意正式渲染、合成语音、上传、做新 pack；
**不切任何指针、不合并、不 tag、不提审**。做法与 r2-v26（`tools/flare-warmup-r1/publish/REVIEW-DRAFTS.md`）相同。指针不切，App 看不到。
改哪条，改对应文件、提交后从任务卡 E（语音）起重跑即可（画面不用重渲；文字稿不在渲染内容里）；只改 `pack-fields.json` 从 F 起重跑。

- 文字（名称、用途、要领、常见错误、注意、相位口令、剂量、节奏）与讲解稿 voiceGuide：`catalog/production/flare-warmup-r2/text/<id>.json`
  （3 个都过 `tools/action-package-v3/text.py`：0 错、0 警告、`--tempo` 命中 0、`--weak` 0）
- 新写的目录字段：`tools/flare-warmup-r2/publish/pack-fields.json`（doseRange 取文字稿）

## 总表
| 动作 | 名称（中 / 英） | 剂量（开哥定稿） | 范围 | 肌群 / 体位 / 类别 / 禁忌 | 场景（按器械+体位推导） |
|---|---|---|---|---|---|
| `t-quadruped-straight-leg-raise` | 四足直腿后上抬 / Quadruped Straight-Leg Raise | 每侧 10 次（一侧做完再换边，动画右腿、先右），1 组，休 10 秒 | 1–2 组、6–15 次、休 0–60 秒 | 臀大肌 / 四足跪撑 / 灵活 / 腰 | 家、健身房 |
| `t-standing-straddle-hands-floor` | 站姿分腿俯身撑地 / Wide Straddle Fold, Hands Down | 静态 120 秒，1 组，休 15 秒 | 1–2 组、60–180 秒 | 内收肌群、腘绳肌 / 站姿 / 拉伸 / 大腿内侧 | 家、健身房 |
| `t-reverse-plank-hold` | 直腿后撑静态 / Reverse Plank Hold | 静态 30 秒，1 组，休 15 秒 | 1–3 组、15–45 秒 | 臀大肌、腘绳肌、竖脊肌 / 仰卧 / 力量 / 手腕、肩 | 家、健身房 |

共 17 句自写讲解（中英 → 34 段语音）+ 3 × 5 句基础语音（名称、开组要领、三句相位，中英 = 30 段）= **64 段**。r2-v27 讲解句总数 = r2-v26 的 586 + 17 = 603。
共用词（`p.go`、`p.release`、`p.rest`、`sec.10`、`sec.15`、`n.1`–`n.3`、`p.last_rep`、`p.nice`）r2-v26 都有，不合成。

## 全文

### 1. `t-quadruped-straight-leg-raise` 四足直腿后上抬 / Quadruped Straight-Leg Raise
- 用途：跪姿四点支撑，一条腿伸直往后上方抬起再放下，徒手唤醒臀部和大腿后侧 / On hands and knees, raise one straight leg back and up, then lower it, to wake up the glutes and the backs of the thighs with no equipment.
- 开组要领（primary）：腿伸直，往后上方抬到和背差不多高 / Leg straight, lift it back to about the height of your back
- 要领：
  1. 跪姿四点支撑：手在肩膀正下方、掌心贴地，膝盖在髋下方，背放平。/ On hands and knees: hands under the shoulders, palms flat, knees under the hips, back flat.
  2. 一条腿向后伸直，脚尖轻点垫子；用屁股的力量把整条腿往后上方抬，再放回脚尖轻点垫子。/ Stretch one leg straight back with the toes lightly on the mat; use your glute to lift the whole leg back and up, then return the toes to the mat.
  3. 抬到腿和背差不多平就够了，腰不往下塌，两边胯一样高，不往一侧翻。/ Lifting to about level with your back is enough; don't sag your lower back, and keep both hips level without rolling to one side.
- 常见错误：膝盖弯了，做成驴踢 / Bending the knee into a donkey kick；抬太高，腰往下塌 / Lifting too high and sagging the lower back；胯往抬腿那一侧翻 / Hips rolling open toward the lifting leg
- 注意：腰有不舒服就抬低一点，还不舒服就停 / If your lower back complains, lift lower. Stop if it still does.
- 相位：脚尖点垫 / Toes on mat → 直腿抬起 / Straight leg up → 脚尖点垫 / Toes on mat
- 节奏：每次 4 秒（抬 1.4 s、顶端 0.7 s、落 1.5 s、0.4 s），每侧分开做，`startingSide: right`
- 讲解（第几次后）：报数 `n.{rep}` 每次结尾
  - 3：整条腿伸直，膝盖不弯 / Whole leg straight, knee never bends
  - 6：抬到和背差不多平，腰不塌 / About level with your back, no sagging
  - 9：`p.last_rep`（共用词）
  - 组后：还有组 `p.rest` + `sec.10`；做完 `p.nice`

### 2. `t-standing-straddle-hands-floor` 站姿分腿俯身撑地 / Wide Straddle Fold, Hands Down
- 用途：双脚大幅分开站，俯身双手撑地，靠上身的重量被动打开胯和大腿内侧 / Stand with your feet very wide, fold forward with both hands on the floor, and let your body's weight passively open your hips and inner thighs.
- 开组要领（primary）：双脚大开，双手撑地，让上身的重量往下挂 / Feet wide, hands down, let your upper body hang
- 要领：
  1. 双脚分开到比肩宽得多的位置，脚尖朝前，膝盖伸直但不锁死，从胯部往前俯身，双手掌心撑在垫子上。/ Step your feet much wider than your shoulders, toes forward, knees straight but not locked; fold from the hips and put both palms on the mat.
  2. 手只是撑着，头、肩膀和后背都放松挂下来，让重力把胯往下带。/ The hands only rest on the mat; head, shoulders and back relax and hang, letting gravity open your hips.
  3. 大腿内侧和后侧有拉的感觉就够了，喘气别停，不要往下弹压。/ A pull along your inner and back thighs is enough; keep breathing and don't bounce.
- 常见错误：膝盖往里扣、脚掌往里滚 / Knees caving in, feet rolling inward；往下弹压去够更低 / Bouncing to get lower；憋着气硬撑 / Holding your breath and forcing it
- 注意：拉得太紧或大腿内侧刺疼就把手放远一点、脚收窄一点 / If it pulls too hard or your inner thigh feels sharp, place your hands farther forward and bring your feet a little closer.
- 相位：双脚大开 / Feet wide → 双手撑地 / Hands down → 慢慢起身 / Rise up easy
- 讲解（组内第几秒，12 句，开哥 16:14 确认保留）：
  - 0：`p.go`
  - 4：双脚分得很开，脚尖朝前，膝盖伸直 / Feet very wide, toes forward, knees straight
  - 12：双手撑在垫子上，手臂放松伸长 / Hands on the mat, arms long and relaxed
  - 20：上身挂下来，让重量把胯往下带 / Let your upper body hang and its weight open your hips
  - 30：大腿内侧有拉的感觉就够了，别往下弹 / A pull along your inner thighs is enough, no bouncing
  - 40：头和脖子放松，跟上身一起垂着 / Head and neck relaxed, hanging with your upper body
  - 50：肩膀放松，手只是撑着，不用推地 / Shoulders easy, hands just rest on the mat, no pushing
  - 60：喘气别停，身体一点点放松下沉 / Keep breathing and let your body settle a little at a time
  - 70：双脚踩稳，脚掌全贴地，不往里滚 / Feet planted flat, not rolling inward
  - 80：膝盖朝前，不往里扣 / Kneecaps face forward, not caving in
  - 90：后背放松，不用刻意挺直 / Back relaxed, no need to force it flat
  - 100：拉得太紧就把手往前放远一点 / If it pulls too hard, place your hands farther forward
  - 108：大腿后面和内侧一点点被拉长 / The backs and insides of your thighs lengthen bit by bit
  - 117–119：`n.3` `n.2` `n.1`
  - 组后：还有组 `p.release` `p.rest` `sec.15`；做完 `p.release` `p.nice`

### 3. `t-reverse-plank-hold` 直腿后撑静态 / Reverse Plank Hold
- 用途：坐地双手撑在身后、双腿伸直，抬起臀部让身体成一条直线并保持，唤醒肩膀、臀部和后背 / Sit with your hands behind you and legs straight, lift your hips until your body is one straight line and hold it, waking up the shoulders, glutes and back.
- 开组要领（primary）：肩膀、臀部、脚跟连成一条直线 / Shoulders, hips and heels in one straight line
- 要领：
  1. 坐在垫子上，双手撑在臀部后面、掌心贴地、手指朝脚，双腿伸直并拢，脚跟着地。/ Sit on the mat with your hands behind your hips, palms flat and fingers toward your feet, legs straight together, heels down.
  2. 手臂伸直，手和脚跟往地上推，把臀部抬起来，让身体成一条直线。/ Arms straight, press through the hands and heels and lift your hips until your body forms one straight line.
  3. 屁股夹紧，胸口打开，肩膀往下离开耳朵，头跟身体在一条线上。/ Squeeze your glutes, open your chest, shoulders down away from your ears, head in line with your body.
- 常见错误：臀部往下掉，身体折成一个角 / Hips dropping so your body bends；耸肩，脖子缩起来 / Shrugging with the neck squeezed；手肘弯了 / Bending the elbows
- 注意：手腕或肩膀前面不舒服就把臀部放低一点，还不舒服就停 / If your wrists or the fronts of your shoulders complain, lower your hips a little. Stop if they still do.
- 相位：手撑身后 / Hands behind → 身体一条线 / Straight line → 臀部落回垫子 / Hips back down
- 讲解（组内第几秒）：
  - 0：`p.go`
  - 4：肩膀、臀部和脚跟连成一条线 / Shoulders, hips and heels in one line
  - 12：手肘伸直，手指朝着脚 / Elbows straight, fingers toward your feet
  - 20：肩膀往下，离耳朵远一点 / Shoulders down, away from your ears
  - 27–29：`n.3` `n.2` `n.1`
  - 组后：还有组 `p.release` `p.rest` `sec.15`；做完 `p.release` `p.nice`

## 需要开哥 / mhgd 拍板的点
1. **替代动作 alternative 一律 null**（同 r2-v26）。`n-wide-fold`（扶椅分腿俯身）可以当分腿俯身撑地的退阶，要填就改 `pack-fields.json` 从 F 起重跑。
2. **目录字段**：直腿后撑记「力量 / 仰卧」（同文字稿与 `erectors-A`），肌群 臀大肌 + 腘绳肌 + 竖脊肌（文字稿协同肌里的三角肌没写进目录肌群，同 `erectors-A`）；
   分腿俯身撑地记「拉伸」（文字稿类别），直腿后上抬记「灵活」（文字稿类别；同类 `glute-max-B` 记力量）。
3. **名称**：中文名「站姿分腿俯身撑地」「直腿后撑静态」按文字稿（actions.json 里的工作名是「站姿分腿俯身双手撑地」「直腿后撑静态（反向平板）」）。
4. **apps / tags**：`apps` 留空，`tags` = thomas、flare2:warmup-r2（Flare 不读目录 apps/tags；接入要把 id 加进 `app/lib/data/flare_action_scope.dart` 白名单 + `flare-plans.json`，本卡不做）。
