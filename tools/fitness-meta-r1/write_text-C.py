#!/usr/bin/env python3
"""fitness-meta-r1 batch C (Anti b4-b6, 17 actions): rewrite v3-text to STYLE r3 + §8 + §9 with real-tempo training.

    python3 tools/fitness-meta-r1/write_text-C.py

Anti drafts are replaced wholesale (not patched). Source of truth after writing is the JSON in catalog/production/v3-text.
"""
import json
from pathlib import Path
REPO = Path(__file__).resolve().parents[2]
DATE = '2026-12-05'


def bi(zh, en): return {'zh': zh, 'en': en}


def C(*rows):   # cues: first is primary
    return [{'id': f'cue{i + 1}', 'primary': i == 0, 'text': bi(*r)} for i, r in enumerate(rows)]


def R(after, role, zh, en, frm): return {'afterRep': after, 'role': role, 'zh': zh, 'en': en, 'from': frm}


A = {}

A['h-toy-soldier-kick'] = dict(
 name=('直腿前踢碰手', 'Toy Soldier Kick'),
 purpose=('让大腿后面和胯活动开，跑跳前热身用', 'Loosens the backs of your thighs and your hips before running or jumping.'),
 cues=C(('腿伸直往前踢，脚尖去碰另一边伸出的手', 'Kick a straight leg up toward the opposite outstretched hand'),
        ('站着的那只脚整个脚掌踩地，上身挺直，别弯腰去凑脚尖。', "Keep the standing foot flat and your chest tall; don't bend over to meet your toes."),
        ('两条腿轮流踢，一边踢一次合起来算 1 次；够不到手就踢到哪儿算哪儿。', "Kick with each leg in turn; one kick per leg makes one rep. If you can't reach your hand, kick as high as is comfortable.")),
 errors=[('为了踢高弯腰驼背，上身往前扑', 'Rounding your back and lunging forward to kick higher.'),
         ('踢的那条腿膝盖弯了', 'Bending the kicking knee.')],
 cautions=[('大腿后面拉得发紧时，踢低一点，别甩着硬踢', "If the back of your thigh pulls tight, kick lower and don't fling the leg."),
           ('单腿站不稳时，站在墙边，一只手扶墙', 'If balance is shaky, stand next to a wall and touch it with one hand.')],
 tags=dict(category='mobility', activeMuscles=['hamstrings', 'hip-flexors'], synergistMuscles=['quadriceps', 'abs'], equipment=[], position='standing', difficulty=1),
 unilateral=False, start='right',
 dose=dict(mode='reps', sets=2, reps=8, restSeconds=30),
 phases=(('抬腿前踢', 'Kick up'), ('脚碰到手', 'Touch your hand'), ('落脚站稳', 'Step down')),
 training=dict(kind='rep_alternate', phases=[('go', 1.2), ('back', 1.2)], perSide='alternate', repUnit='left+right'),
 reminders=[R(2, 'form', '上身挺直，别弯腰去凑脚尖', "Chest tall, don't bend to your toes", ['cue2', 'commonErrors[0]']),
            R(5, 'halfway', '踢的那条腿膝盖伸直', 'Keep the kicking knee straight', ['commonErrors[1]'])],
 changes=['名称「原地直腿前踢点手」改「直腿前踢碰手」：「点手」听不懂，「原地」多余',
          '草稿书面腔重，按 STYLE r3 + §8 + §9 全部重写',
          '左右轮流：rep_alternate、repUnit left+right、剂量每侧 8 次；startingSide right（spec 0–3 s 右腿先踢）',
          '节奏按真实带练：一侧一下 2.4 s（踢起 1.2 / 落下 1.2），小幅热身动作；一左一右计 1 次 = 4.8 s',
          '肌群码改库内常用 quadriceps/core；tags.scenes 移到 ai-tags',
          '左右轮流同样板：unilateral true + startingSide + perSide alternate'],
 flags=[]
)

A['h-shin-box-get-up'] = dict(
 name=('90/90 起身到跪立', 'Shin-Box Get-Up'),
 purpose=('练屁股发力和胯的转动，从 90/90 坐姿顶到跪直', 'Trains your glutes and hip turning as you drive from a 90/90 sit up to tall kneeling.'),
 cues=C(('两个膝盖压住垫子，夹紧屁股把胯往前顶到跪直', 'Press both knees into the mat and squeeze your butt to rise to tall kneeling'),
        ('坐成 90/90：前腿和后腿都弯成直角，两手放在胸前，不撑地。', 'Sit in 90/90: front and back legs both bent at right angles, hands in front of your chest, not on the floor.'),
        ('跪直时肩膀、胯、膝盖一条线，屁股别往后撅；一侧做完再换另一侧。', "At the top, shoulders, hips and knees line up; don't let your butt stick back. Finish one side before switching.")),
 errors=[('起身时手撑地借力', 'Pushing off the floor with your hands.'),
         ('跪起来后腰往前挺，屁股没夹紧', 'Arching your lower back at the top instead of squeezing your butt.')],
 cautions=[('膝盖压在硬地上疼时，垫子折两层再跪', 'If your knees hurt on a hard floor, fold the mat double.'),
           ('坐不进 90/90 时，两腿的角度放大一点，屁股下垫条折好的毛巾', "If you can't sit in 90/90, open the knee angles a bit and sit on a folded towel.")],
 tags=dict(category='strength', activeMuscles=['glutes', 'hip-rotators'], synergistMuscles=['quadriceps', 'abs'], equipment=['mat'], position='kneeling', difficulty=2),
 unilateral=True, start='right',
 dose=dict(mode='reps', sets=2, reps=6, restSeconds=30),
 phases=(('顶胯跪起', 'Rise up'), ('跪直夹臀', 'Squeeze tall'), ('坐回垫子', 'Sit down')),
 training=dict(kind='rep_hold', phases=[('go', 1.8), ('hold', 1.0), ('back', 1.7)], perSide='each-side-separately', sideSwitchSeconds=10),
 reminders=[R(1, 'form', '两个膝盖压住垫子，手别撑地', 'Knees press the mat, hands off the floor', ['cue1', 'commonErrors[0]']),
            R(3, 'halfway', '跪直时屁股夹紧，腰别往前挺', "Squeeze your butt tall, don't arch your back", ['cue3', 'commonErrors[1]'])],
 changes=['草稿书面腔重，按 STYLE r3 + §8 + §9 全部重写（名称保留）',
          '单侧分开做：startingSide right（spec 右腿在前、左腿在侧后），each-side-separately；换边要重新坐成另一边 90/90，sideSwitchSeconds 8→10',
          '节奏按真实带练：一下 4.5 s（顶起 1.8 / 跪直停 1.0 / 坐回 1.7），大幅动作；剂量每侧 6 次',
          '肌群码改库内常用 quadriceps/abs（腹部统一 abs）',
          'startingSide 取「前腿」那侧（右腿在前）；90/90 起身两侧都发力，若 App 侧向口径要按后腿算请改'],
 flags=[]
)

A['h-db-floor-pullover'] = dict(
 name=('仰卧屈膝哑铃上拉', 'Dumbbell Floor Pullover'),
 purpose=('练背两侧和胸口，也让胳膊举过头顶更顺', 'Works the sides of your back and your chest, and helps your arms reach overhead more freely.'),
 cues=C(('双手捧住哑铃，手肘微弯，往头后放再拉回胸口上方', 'Cup the dumbbell with soft elbows, take it behind your head and pull it back over your chest'),
        ('屈膝躺平，两脚踩实，两手掌心托住哑铃一头。', 'Lie on your back, knees bent and feet flat; both palms cradle one end of the dumbbell.'),
        ('哑铃到头后时腰贴住垫子，哑铃停在地面上方，别磕地。', 'As the dumbbell goes behind your head, keep your lower back on the mat and stop before it touches the floor.')),
 errors=[('哑铃往后放时腰拱起来离开垫子', 'Lower back arching off the mat as the weight goes back.'),
         ('手肘一会儿弯一会儿直，变成了推举', 'Bending and straightening the elbows so it turns into a press.')],
 cautions=[('肩膀到头后卡着疼时，只放到耳朵旁边就拉回来', 'If your shoulder pinches overhead, stop at ear level.'),
           ('先用轻哑铃，两手托不牢就别加重', "Start light; if your grip on the end feels shaky, don't go heavier.")],
 tags=dict(category='strength', activeMuscles=['lats', 'chest'], synergistMuscles=['triceps', 'serratus', 'abs'], equipment=['dumbbell', 'mat'], position='supine', difficulty=2),
 unilateral=False,
 dose=dict(mode='reps', sets=3, reps=10, restSeconds=60),
 phases=(('往头后放', 'Reach back'), ('停在头后', 'Stretch overhead'), ('拉回胸口', 'Pull over chest')),
 training=dict(kind='rep_updown', phases=[('go', 2.5), ('hold', 0.5), ('back', 1.5)]),
 reminders=[R(2, 'form', '腰贴住垫子，别跟着拱起来', 'Lower back stays flat on the mat', ['cue3', 'commonErrors[0]']),
            R(5, 'halfway', '手肘一直微弯，角度别变', 'Keep the same soft bend in your elbows', ['cue1', 'commonErrors[1]'])],
 changes=['草稿书面腔重，按 STYLE r3 + §8 + §9 全部重写（名称保留）',
          '节奏按真实带练：一下 4.5 s（往头后放 2.5 / 底部 0.5 / 拉回 1.5），不照动画 7 s；顶点 <0.8 s 改 rep_updown',
          '剂量 3 组 × 10 次，休息 45→60 秒（与样板力量动作一致）'],
 flags=[]
)

A['h-standing-knee-to-elbow'] = dict(
 name=('站姿提膝碰肘', 'Standing Knee to Elbow'),
 purpose=('练肚子两侧和单腿站稳，站着就能把身体活动热', 'Works the sides of your waist and one-leg balance; a quick standing warm-up.'),
 cues=C(('膝盖抬到腰高，转胸口让另一边手肘去碰它', 'Lift your knee to waist height and turn your chest so the other elbow meets it'),
        ('指尖轻搭在耳朵边，手肘往两边张开，别抱头拽脖子。', "Fingertips lightly by your ears, elbows wide; don't pull on your neck."),
        ('两边轮流抬膝，两边都碰过一次记 1 次；站着的腿踩稳别晃。', 'Alternate knees; once both sides have touched, that is one rep. Keep the standing leg steady.')),
 errors=[('低头弯腰去找膝盖，膝盖没抬起来', 'Hunching down to meet a knee that barely lifts.'),
         ('手拽着脖子往下拉', 'Pulling on your neck with your hands.')],
 cautions=[('单腿站着晃时，膝盖抬低一点，碰不到也没关系', "If you wobble on one leg, lift the knee lower; it's fine if they don't touch."),
           ('脖子发酸时，手离开头，两手交叉放在胸前', 'If your neck gets sore, take your hands off your head and cross them over your chest.')],
 tags=dict(category='strength', activeMuscles=['obliques', 'abs'], synergistMuscles=['hip-flexors', 'quadriceps'], equipment=[], position='standing', difficulty=1),
 unilateral=False, start='left',
 dose=dict(mode='reps', sets=2, reps=10, restSeconds=30),
 phases=(('抬膝转身', 'Knee up, turn'), ('肘碰膝盖', 'Elbow to knee'), ('落脚站好', 'Step down')),
 training=dict(kind='rep_alternate', phases=[('go', 1.3), ('hold', 0.5), ('back', 1.2)], perSide='alternate', repUnit='left+right'),
 reminders=[R(2, 'form', '胸口转向膝盖，别低头弯腰去找', "Turn your chest to the knee, don't hunch down", ['cue1', 'commonErrors[0]']),
            R(6, 'halfway', '手肘张开，手别拽着脖子', 'Elbows wide, hands off your neck', ['cue2', 'commonErrors[1]'])],
 changes=['名称「站姿对侧提膝碰肘」改「站姿提膝碰肘」：「对侧」是念句禁用术语；英文去掉 Cross-Body',
          '草稿书面腔重，按 STYLE r3 + §8 + §9 全部重写',
          '左右轮流：rep_alternate、repUnit left+right、每侧 10 次；startingSide left（spec 0–4.5 s 左膝先抬、右肘去碰）',
          '节奏按真实带练：一侧一下 3.0 s（抬膝转身 1.3 / 碰肘 0.5 / 落脚 1.2），不照动画 4.5 s；一左一右计 1 次 = 6.0 s',
          '肌群码改库内常用 quadriceps；手放耳边，cautions 写脖子酸的退法',
          'startingSide left（先抬的膝盖），无 p.left_first 共用词，voiceGuide 不加 before'],
 flags=[]
)

A['h-gate-pose'] = dict(
 name=('跪姿门闩式侧伸', 'Kneeling Gate Pose Side Stretch'),
 purpose=('拉开身体侧面和大腿内侧，侧弯更舒展', 'Stretches the side of your body and your inner thigh so side bends feel easier.'),
 cues=C(('胸口朝前，上面的胳膊贴着耳朵往伸腿那边够', 'Chest faces forward; reach the top arm past your ear toward the straight leg'),
        ('一边膝盖跪在垫上，另一条腿往正侧面伸直，整个脚掌踩地。', 'Kneel on one knee and stretch the other leg straight out to the side, whole foot down.'),
        ('下面的手顺着小腿轻轻滑，别压在膝盖上；一侧做完再换另一侧。', 'Slide the lower hand lightly along your shin, not pressing on the knee. Finish one side before switching.')),
 errors=[('身子往前倒，胸口冲着地', 'Folding forward so your chest turns to the floor.'),
         ('手压着膝盖硬往下弯', 'Leaning on your knee to force a deeper bend.')],
 cautions=[('跪着的膝盖疼时，膝盖下面多垫一条毛巾', 'If the kneeling knee hurts, put a folded towel under it.'),
           ('腰侧拉得发紧时，弯小一点，不用硬够', "If the side of your waist feels tight, bend less; don't force the reach.")],
 tags=dict(category='stretch', activeMuscles=['obliques', 'lats'], synergistMuscles=['adductors'], equipment=['mat'], position='kneeling', difficulty=1),
 unilateral=True, start='right',
 dose=dict(mode='time', sets=2, seconds=30, restSeconds=15),
 phases=(('跪好伸腿', 'Kneel, leg out'), ('侧弯够远', 'Bend to the side'), ('就停在这儿', 'Stay long')),
 training=dict(kind='hold', perSide='each-side-separately', sideSwitchSeconds=10),
 set=[{'at': 0, 'key': 'p.go'},
      {'at': 4, 'role': 'posture', 'zh': '胸口一直朝前，别往地上倒', 'en': 'Chest faces forward, not the floor', 'from': ['cue1', 'commonErrors[0]']},
      {'at': 13, 'role': 'halfway', 'zh': '下面的手顺着小腿放，别压膝盖', 'en': 'Bottom hand rests on the shin, not the knee', 'from': ['cue3', 'commonErrors[1]']},
      {'at': 21, 'role': 'safety', 'zh': '腰侧发紧就弯小一点，别硬够', 'en': "If your waist feels tight, bend less", 'from': ['cautions[1]']},
      {'at': 27, 'key': 'n.3'}, {'at': 28, 'key': 'n.2'}, {'at': 29, 'key': 'n.1'}],
 changes=['草稿书面腔重，按 STYLE r3 + §8 + §9 全部重写（名称保留）',
          '按真实练法做静态侧弯拉伸：每侧保持 30 秒（STYLE §5 静态拉伸 / 10:50 口径），2 组，组间 15 秒；training hold（App 计时）；草稿 rep_hold 每侧 6 次改掉',
          'startingSide right（伸直腿、往那边弯的一侧，spec 先往右弯）；换边要换跪的膝盖，sideSwitchSeconds 8→10',
          'coverFrame 取 spec stillAt 5.0 s 侧弯到最远的停留中点'],
 flags=['查重：与 o-stand-sidebend 站姿过头侧弯、h-seated-straddle-side-bend 都是侧弯，本条单膝跪、伸直腿侧弯，按不同动作照常做；若认为同一个请定']
)

A['h-duck-walk'] = dict(
 name=('深蹲鸭子步', 'Duck Walk'),
 purpose=('蹲到底往前往后走，练大腿、屁股和蹲着的平衡', 'Walking in a deep squat builds your thighs, butt and balance at the bottom.'),
 cues=C(('蹲到底不起身，抬脚往前迈一小步再踩实', 'Stay low in a deep squat and take small steps, planting each foot'),
        ('脚后跟尽量踩平，两手往前平伸帮你找平衡。', 'Keep your heels as flat as you can and reach both arms forward for balance.'),
        ('往前走四步再往后退四步；两只脚各迈出一步，算 1 次。', 'Four steps forward, four steps back; a step with each foot makes one rep.')),
 errors=[('走着走着屁股抬高，变成半蹲', 'Hips creeping up into a half squat as you go.'),
         ('脚尖蹭着地拖过去', 'Dragging your toes along the floor.')],
 cautions=[('膝盖蹲到底发疼时，蹲高一点走，或者换成普通深蹲', 'If your knees hurt at the bottom, walk a little higher or do regular squats instead.'),
           ('脚后跟踩不平、人往后倒时，先练蹲到底停住，再来走', 'If your heels lift or you tip backward, practice sitting in a deep squat before walking it.')],
 tags=dict(category='strength', activeMuscles=['quadriceps', 'glutes'], synergistMuscles=['calves', 'abs'], equipment=[], position='standing', difficulty=3),
 unilateral=False, start='right',
 dose=dict(mode='reps', sets=2, reps=8, restSeconds=45),
 phases=(('抬脚迈步', 'Step forward'), ('脚掌踩实', 'Plant the foot'), ('重心跟上', 'Shift your weight')),
 training=dict(kind='rep_alternate', phases=[('go', 1.2), ('back', 0.8)], perSide='alternate', repUnit='left+right'),
 reminders=[R(2, 'form', '屁股一直蹲低，别抬成半蹲', 'Hips stay low the whole way', ['cue1', 'commonErrors[0]']),
            R(5, 'halfway', '脚掌离地再迈，别蹭着地', "Lift your feet, don't drag your toes", ['commonErrors[1]'])],
 changes=['草稿书面腔重，按 STYLE r3 + §8 + §9 全部重写（名称保留）',
          '按步计次：左右脚各迈一步算 1 次（rep_alternate、left+right），每侧 8 次 = 往前 4 步退 4 步做两遍；startingSide right（spec 右脚先迈）',
          '节奏按真实带练：一步 2.0 s（迈步 1.2 / 踩实换重心 0.8），全蹲走得慢，不照动画 1 s/步；一左一右 = 4.0 s',
          '草稿 phases 只有 go 1.0 s，补全；肌群码改库内常用 quadriceps/abs',
          'difficulty 3：要能脚跟踩平蹲到底，入门者可能做不满'],
 flags=['一步 2.0 s 是按全蹲入门者偏慢的节奏，比 STYLE「3–4 s/下」短，因为计数单位是一步；若要按「往前 4 步再退回」整段计 1 次请定']
)

A['h-shoulder-cars'] = dict(
 name=('站姿直臂肩部画圈', 'Standing Straight-Arm Shoulder Circle'),
 purpose=('把肩膀能转的范围走一遍大圈，让举手、往后够更顺', 'Takes your shoulder around its full circle so reaching up and back feels freer.'),
 cues=C(('胳膊伸直，从前面举过头顶，再往身后画一个最大的圈', 'Straight arm up in front, overhead, then around behind you in your biggest circle'),
        ('另一只手叉腰，胸口一直朝前，身体别跟着转。', "Rest the other hand on your hip; your chest faces forward and your body doesn't turn with the arm."),
        ('举过头顶时掌心翻向外；往前画一圈、反着画一圈，各算 1 次。', 'Turn your palm outward as the arm passes overhead. One circle forward and one circle in reverse each count as one.')),
 errors=[('胳膊往后画时身体跟着扭，腰往后仰', 'Twisting your body or arching back as the arm goes behind.'),
         ('手肘弯了，圈画小了', 'Bending the elbow so the circle shrinks.')],
 cautions=[('肩膀转到某个位置卡着疼时，那一段画小一点绕开', 'If one part of the circle pinches your shoulder, make that part smaller and go around it.'),
           ('胳膊举不过头顶时，能举多高画多高，别耸肩硬抬', "If you can't get your arm overhead, circle as high as you can without shrugging.")],
 tags=dict(category='mobility', activeMuscles=['deltoids', 'rotator-cuff'], synergistMuscles=['scapular', 'serratus'], equipment=[], position='standing', difficulty=1),
 unilateral=True, start='right',
 dose=dict(mode='reps', sets=2, reps=4, restSeconds=30),
 phases=(('往前举高', 'Raise in front'), ('翻掌向外', 'Turn the palm out'), ('绕到身后', 'Circle behind')),
 training=dict(kind='rep_cycle', phases=[('go', 3.0), ('back', 3.0)], perSide='each-side-separately'),
 reminders=[R(1, 'form', '胸口一直朝前，身体别跟着胳膊转', 'Chest faces forward, only the arm moves', ['cue2', 'commonErrors[0]'])],
 changes=['名称「站姿肩关节控制画圈」改「站姿直臂肩部画圈」：去掉书面词「控制」；英文去掉缩写 CARs',
          '草稿书面腔重，按 STYLE r3 + §8 + §9 全部重写',
          '单侧分开做：startingSide right（spec 右臂画圈、左手叉腰），站着原地换手，不写 sideSwitchSeconds（草稿 6 去掉）',
          '计数：一圈算 1 次，往前一圈、反着一圈轮流（spec 0–8 s 往前、8–16 s 反向）；rep_cycle 一圈 6.0 s（举到头顶 3.0 / 绕到身后落下 3.0），不照动画 8 s；剂量每侧 4 圈',
          '肌群码 traps 不在库内常用码，改 scapular',
          '每侧只 4 次，次数组只放 1 句自写讲解（第 1 圈后）+ p.last_rep',
          '一圈 6 s 比「画圈约 5 s」稍慢：肩关节大圈要慢画，按真实带练定'],
 flags=[]
)

A['h-deep-squat-heel-raise'] = dict(
 name=('全蹲位提踵', 'Deep Squat Heel Raise'),
 purpose=('蹲到底再踮脚，练小腿和脚踝，蹲得更稳', 'Rising onto your toes at the bottom of a squat builds your calves and ankles for a steadier squat.'),
 cues=C(('屁股高度不变，踮起脚后跟到前脚掌，再轻轻放平', 'Keep hips at one height, rise onto the balls of your feet and set heels down softly'),
        ('两手往前平伸帮平衡，胸口挺起来，背别弓。', 'Arms reach forward for balance, chest up, back not rounded.'),
        ('踮起时大脚趾那边踩实，脚别往外侧翻，膝盖对着脚尖。', "On your toes, press through the big-toe side so your feet don't roll out; knees track over your toes.")),
 errors=[('踮脚时屁股跟着往上抬', 'Hips rising as you go up on your toes.'),
         ('脚往外侧翻，小脚趾那边吃力', 'Rolling onto the outer edges of your feet.')],
 cautions=[('蹲到底脚后跟就离地的人，先扶着门框或椅背做', 'If your heels already lift at the bottom, hold a doorframe or chair back.'),
           ('膝盖蹲深了疼时，蹲高一点再踮', 'If deep squatting hurts your knees, sit a little higher before rising.')],
 tags=dict(category='strength', activeMuscles=['calves'], synergistMuscles=['quadriceps', 'glutes'], equipment=[], position='standing', difficulty=2),
 unilateral=False,
 dose=dict(mode='reps', sets=2, reps=10, restSeconds=30),
 phases=(('踮起脚跟', 'Rise up'), ('踮着停住', 'Stay on your toes'), ('脚跟放平', 'Heels down')),
 training=dict(kind='rep_hold', phases=[('go', 1.0), ('hold', 1.0), ('back', 1.2)]),
 reminders=[R(2, 'form', '屁股高度别变', 'Hips stay level', ['cue1', 'commonErrors[0]']),
            R(5, 'halfway', '大脚趾那边踩实', 'Press through big toes', ['cue3'])],
 changes=['草稿书面腔重，按 STYLE r3 + §8 + §9 全部重写（名称保留）',
          '节奏按真实带练：一下 3.2 s（踮起 1.0 / 顶点停 1.0 / 放平 1.2），小幅动作，不照动画 2-2-2；顶点 ≥0.8 s 保持 rep_hold',
          '肌群码改库内常用 quadriceps；cautions 写扶门框/椅背和蹲高一点的退法'],
 flags=[]
)

A['h-carioca-walk'] = dict(
 name=('慢速交叉步横移', 'Slow Carioca Walk'),
 purpose=('交叉步横着走，让脚踝、膝盖和胯配合更灵活', 'Crossover side-stepping gets your ankles, knees and hips moving together.'),
 cues=C(('胸口朝前，后腿一次从前面、一次从后面交叉着横走', 'Chest faces forward as the trailing leg crosses in front, then behind, as you move sideways'),
        ('膝盖一直微微弯着，脚踩实了再迈下一步，不跳。', 'Keep your knees soft and plant each foot before the next step; no hopping.'),
        ('往一边横走四步，再往另一边走四步回到原地，算 1 次。', 'Four steps to one side, then four steps the other way back to the start, counts as one rep.')),
 errors=[('胸口跟着胯一起转，变成侧着身走', 'Chest turning with the hips so you walk side-on.'),
         ('腿伸得笔直，交叉时绊脚', 'Locked knees that make you trip on the cross.')],
 cautions=[('交叉时总绊脚，就把步子迈小一点', 'If you keep catching your feet, take smaller steps.'),
           ('地方不够宽时，每边只走两步就往回走', "If you're short on room, take just two steps each way.")],
 tags=dict(category='mobility', activeMuscles=['hip-rotators', 'adductors'], synergistMuscles=['abductors', 'calves', 'obliques'], equipment=[], position='standing', difficulty=2),
 unilateral=False, start='left',
 dose=dict(mode='reps', sets=2, reps=4, restSeconds=30),
 phases=(('前面交叉', 'Cross in front'), ('后面交叉', 'Cross behind'), ('横走回来', 'Step back across')),
 training=dict(kind='rep_alternate', phases=[('go', 4.0)], perSide='alternate', repUnit='left+right'),
 reminders=[R(1, 'form', '胸口一直朝前，只让胯跟着腿转', 'Chest faces forward, only your hips turn with the legs', ['cue1', 'commonErrors[0]'])],
 changes=['英文名去掉 Lateral（Slow Carioca Walk）；草稿书面腔重，按 STYLE r3 + §8 + §9 全部重写',
          '计数单位「次」：往一边走 4 步算一侧一下（spec 0–4.4 s 往左、4.4–8.85 s 往右回到原地），一左一右算 1 次；rep_alternate、left+right、每侧 4 次',
          '节奏按真实带练：慢速交叉步约 1 s 一步，往一边 4 步 4.0 s，一左一右 = 8.0 s；草稿 go 1.0 s 只是一步',
          'startingSide left（先往左走）；肌群码改库内常用 abductors',
          '每侧只 4 次，次数组只放 1 句自写讲解 + p.last_rep；startingSide left（先往左走），无 p.left_first，不加 before；交叉的那条腿每个方向固定，所以「侧」按走的方向算'],
 flags=['每次 8 s 处在 text.py 上限，若想更短可改每侧走 3 步，请定']
)

A['h-pilates-saw'] = dict(
 name=('分腿坐锯式转体', 'Seated Pilates Saw'),
 purpose=('坐着转身再往前够，让上背转得开，也拉一拉大腿后面', 'Twisting and reaching forward from a wide seat loosens your upper back and stretches the backs of your thighs.'),
 cues=C(('坐直分开腿，转身用手去够另一边脚的小脚趾外侧', 'Sit tall with legs wide, twist and reach your hand past the opposite little toe'),
        ('两边屁股坐稳在垫子上，转身往前够时，后面那边屁股别掀起来。', "Keep both sit bones on the mat; the back hip doesn't lift as you twist and reach."),
        ('两边轮流转，各够一次合起来算 1 次；后面那只手同时往后上方伸长。', 'Twist to each side in turn; a reach to both sides makes one rep. The back arm stretches long behind you.')),
 errors=[('屁股掀起一边去凑远', 'Lifting one hip to reach farther.'),
         ('只弯腰不转身，胸口冲着地', 'Folding forward without twisting, chest facing the floor.')],
 cautions=[('大腿后面太紧够不到脚时，膝盖微微弯一点', 'If tight backs of the thighs stop your reach, bend your knees slightly.'),
           ('往前弯时腰发紧，就坐在折好的毛巾上做', 'If your lower back feels tight bending forward, sit on a folded towel.')],
 tags=dict(category='mobility', activeMuscles=['obliques', 'hamstrings'], synergistMuscles=['lower-back', 'adductors'], equipment=['mat'], position='seated', difficulty=2),
 unilateral=False, start='left',
 dose=dict(mode='reps', sets=2, reps=6, restSeconds=30),
 phases=(('转身前够', 'Twist and reach'), ('够到脚外', 'Past the toe'), ('坐直打开', 'Sit tall')),
 training=dict(kind='rep_alternate', phases=[('go', 2.0), ('hold', 0.6), ('back', 1.4)], perSide='alternate', repUnit='left+right'),
 reminders=[R(1, 'form', '两边屁股都贴着垫子，别掀起一边', 'Both sit bones stay on the mat', ['cue2', 'commonErrors[0]']),
            R(3, 'halfway', '胸口先转向腿，别直接冲着地', 'Turn your chest toward the leg first', ['commonErrors[1]'])],
 changes=['名称「分腿坐锯式转体前伸」改「分腿坐锯式转体」：「前伸」是念句禁用术语',
          '草稿书面腔重，按 STYLE r3 + §8 + §9 全部重写',
          '左右轮流：rep_alternate、left+right、每侧 6 次；startingSide left（spec 0–4.5 s 先转向左腿、右手够左脚）',
          '节奏按真实带练：一侧一下 4.0 s（转身前够 2.0 / 够到停 0.6 / 坐直 1.4），大幅动作；一左一右 = 8.0 s',
          'difficulty 1→2：直腿分腿坐直并前够要一定柔韧；肌群码 erectors 改库内常用 lower-back',
          'startingSide left（先转向的那条腿），无 p.left_first，不加 before'],
 flags=[]
)

A['h-forearm-plank-rock'] = dict(
 name=('前臂平板前后摆', 'Forearm Plank Rock'),
 purpose=('前臂撑着身体往前往后挪，练肚子和肩膀扛得住', 'Rocking forward and back in a forearm plank trains your abs and shoulders to hold you steady.'),
 cues=C(('身体绷成一块板，脚尖蹬着往前挪过手肘，再往后推', 'Body stiff as a board, push off your toes to slide forward past your elbows, then back'),
        ('手肘在肩膀正下方，头到脚后跟一条直线。', 'Elbows under your shoulders, one straight line from head to heels.'),
        ('只靠肩膀前后推，屁股别撅高、腰别塌；往前再往后算 1 次。', "Move from your shoulders only; hips don't pike or sag. Forward and back is one rep.")),
 errors=[('往前挪时腰往下塌', 'Lower back sagging as you shift forward.'),
         ('屁股撅起来，身体像个小山', 'Hips piking up into a tent.')],
 cautions=[('腰发酸时，前后挪的距离小一点，或者膝盖跪着做', 'If your lower back aches, rock a shorter distance or do it from your knees.'),
           ('手肘压在硬地上疼，就垫条毛巾', 'If your elbows hurt on a hard floor, pad them with a towel.')],
 tags=dict(category='strength', activeMuscles=['abs', 'serratus'], synergistMuscles=['deltoids', 'quadriceps'], equipment=['mat'], position='plank', difficulty=2),
 unilateral=False,
 dose=dict(mode='reps', sets=3, reps=10, restSeconds=45),
 phases=(('往前挪', 'Rock forward'), ('过肘停住', 'Past the elbows'), ('推回原位', 'Push back')),
 training=dict(kind='rep_hold', phases=[('go', 1.5), ('hold', 0.8), ('back', 1.2)]),
 reminders=[R(2, 'form', '腰别塌，屁股别撅高', 'No sagging, no piking', ['commonErrors[0]', 'commonErrors[1]']),
            R(5, 'halfway', '手肘在肩膀正下方', 'Elbows under your shoulders', ['cue2'])],
 changes=['按次数计（mhgd 已定）：前后摆是一前一后来回动的动态动作，真实带练按来回次数数，不当计时平板；往前再往后算 1 次',
          '英文名 Body Saw 改 Forearm Plank Rock（库里 slider body saw 是另一个动作）；草稿书面腔重，按 STYLE r3 + §8 + §9 全部重写',
          '节奏按真实带练：一下 3.5 s（往前挪 1.5 / 过肘停 0.8 / 推回 1.2），不照动画 6 s 2-1-2-1；顶点 0.8 s 用 rep_hold',
          '肌群码 quads 改库内常用 quadriceps'],
 flags=['查重：与 h-slider-body-saw（直臂、脚踩滑盘前后滑）相近；本条前臂撑、脚尖蹬地无器械，按不同动作照常做']
)

A['h-forearm-plank-hip-twist'] = dict(
 name=('前臂平板左右转髋', 'Forearm Plank Hip Twist'),
 purpose=('前臂撑住，胯左右转，练腰两侧', 'Twisting your hips side to side in a forearm plank works the sides of your waist.'),
 cues=C(('肩膀和手肘不动，只转胯，让一边胯往垫子靠', 'Shoulders and elbows stay put; turn only your hips so one hip drops toward the mat'),
        ('两脚并拢，眼睛一直看两手中间，头别跟着歪。', "Feet together, eyes between your hands; your head doesn't tilt."),
        ('胯停在离垫子两指高，别砸地；两边各转过一次，记 1 次。', "Stop each hip two fingers above the mat, don't drop onto it. A turn to each side makes one rep.")),
 errors=[('肩膀跟着胯一起翻，变成侧撑', 'Shoulders rolling with the hips into a side plank.'),
         ('胯砸到垫子上借力', 'Dropping your hip onto the mat.')],
 cautions=[('腰扭着不舒服时，转小一点', 'If twisting bothers your lower back, turn less.'),
           ('做不满就膝盖跪着转', "If you can't finish the set, do it from your knees.")],
 tags=dict(category='strength', activeMuscles=['obliques', 'abs'], synergistMuscles=['deltoids', 'serratus'], equipment=['mat'], position='plank', difficulty=2),
 unilateral=False, start='right',
 dose=dict(mode='reps', sets=3, reps=8, restSeconds=45),
 phases=(('胯往下转', 'Twist the hips'), ('离垫两指', 'Just above the mat'), ('转回中间', 'Back to center')),
 training=dict(kind='rep_alternate', phases=[('go', 1.2), ('hold', 0.3), ('back', 1.0)], perSide='alternate', repUnit='left+right'),
 reminders=[R(2, 'form', '肩膀别跟着翻，只有胯在转', 'Shoulders stay square, only the hips turn', ['cue1', 'commonErrors[0]']),
            R(5, 'halfway', '胯悬在垫子上方，别砸地', 'Hips hover above the mat, no dropping', ['cue3', 'commonErrors[1]'])],
 changes=['按次数计（mhgd 已定）：左右轮流转胯是动态动作，真实带练按左右各转一次数 1 次，不当计时平板',
          '英文名 Hip Dips 改 Hip Twist（与中文一致）；草稿书面腔重，按 STYLE r3 + §8 + §9 全部重写',
          'rep_alternate、left+right、剂量每侧 8 次，休息 30→45 秒；startingSide right（spec 0–1.5 s 先转右边）',
          '节奏按真实带练：一侧一下 2.5 s（转下 1.2 / 停 0.3 / 转回 1.0），草稿 3.0 s；一左一右 = 5.0 s'],
 flags=[]
)

A['h-forearm-plank-knee-tap'] = dict(
 name=('前臂平板交替点膝', 'Forearm Plank Knee Taps'),
 purpose=('平板里轮流弯一条腿点地，练肚子撑得住不晃', 'Tapping one knee down at a time in a forearm plank trains your abs to stay steady.'),
 cues=C(('屁股和肩膀不动，一边膝盖弯下来轻点垫子再蹬直', 'Hips and shoulders stay still; bend one knee to tap the mat and straighten it'),
        ('另一条腿一直伸直蹬住，手肘压在肩膀正下方。', 'The other leg stays straight and pushing; elbows right under your shoulders.'),
        ('点到就走，别两腿一起跪下；两个膝盖轮流点，都点过一次是 1 次。', "Just a light tap; don't kneel on both legs. Knees take turns, and both tapping once is one rep.")),
 errors=[('点膝时屁股往上撅或往下塌', 'Hips popping up or sagging as you tap.'),
         ('膝盖重重砸在垫子上', 'Banging the knee into the mat.')],
 cautions=[('膝盖碰垫子疼时，垫子折两层', 'If your knee hurts touching down, fold the mat double.'),
           ('腰撑不住往下塌时，先练普通前臂平板', "If your lower back sags and you can't hold it, practice a regular forearm plank first.")],
 tags=dict(category='strength', activeMuscles=['abs'], synergistMuscles=['quadriceps', 'deltoids', 'hip-flexors'], equipment=['mat'], position='plank', difficulty=2),
 unilateral=False, start='right',
 dose=dict(mode='reps', sets=3, reps=10, restSeconds=30),
 phases=(('弯膝点垫', 'Tap the knee'), ('轻轻一点', 'Light touch'), ('腿再蹬直', 'Straighten the leg')),
 training=dict(kind='rep_alternate', phases=[('go', 1.0), ('hold', 0.3), ('back', 0.9)], perSide='alternate', repUnit='left+right'),
 reminders=[R(2, 'form', '屁股别撅也别塌，跟肩膀一样高', 'Hips level with your shoulders', ['cue1', 'commonErrors[0]']),
            R(6, 'halfway', '膝盖轻轻点到，别砸垫子', "Tap lightly, don't bang the knee", ['cue3', 'commonErrors[1]'])],
 changes=['草稿书面腔重，按 STYLE r3 + §8 + §9 全部重写（名称保留）',
          'rep_alternate、left+right、剂量每侧 10 次；startingSide right（spec 0–3 s 右膝先点）',
          '节奏按真实带练：一侧一下 2.2 s（弯膝 1.0 / 点地 0.3 / 蹬直 0.9），小幅动作；一左一右 = 4.4 s',
          '主动肌只留 abs（大腿前面是带着用力），quadriceps 移到协同'],
 flags=[]
)

A['h-bridge-knee-open'] = dict(
 name=('臀桥开合膝', 'Glute Bridge with Knee Opens'),
 purpose=('臀桥顶住再开合膝盖，屁股后面和侧面一起练', 'Opening your knees at the top of a bridge works the back and sides of your butt together.'),
 cues=C(('胯顶起来不掉，两个膝盖往外打开再并拢两次', 'Keep your hips up and open your knees out and back in twice'),
        ('屈膝躺平，两脚和胯一样宽踩实，手掌贴地放在身体两边。', 'Lie with knees bent, feet hip-width and flat, palms down by your sides.'),
        ('顶起后肩膀、胯、膝盖一条线；开合时脚掌别挪，开合两次再放下算 1 次。', 'At the top, shoulders, hips and knees line up, and your feet stay put. Two opens, then down, counts as one.')),
 errors=[('开膝盖时胯往下掉', 'Hips sinking as the knees open.'),
         ('脚掌跟着往外滑或翻起来', 'Feet sliding or rolling as the knees open.')],
 cautions=[('大腿后面抽筋时，脚往屁股挪近一点', 'If the backs of your thighs cramp, walk your feet closer to your butt.'),
           ('腰酸时胯别顶太高，先夹紧屁股再起', "If your lower back aches, don't push your hips as high; squeeze your butt to lift.")],
 tags=dict(category='strength', activeMuscles=['glutes', 'abductors'], synergistMuscles=['hamstrings', 'abs'], equipment=['mat'], position='supine', difficulty=1),
 unilateral=False,
 dose=dict(mode='reps', sets=3, reps=8, restSeconds=30),
 phases=(('顶起胯', 'Lift your hips'), ('膝盖开合', 'Open the knees'), ('放下胯', 'Hips down')),
 training=dict(kind='rep_hold', phases=[('go', 1.0), ('hold', 3.6), ('back', 1.4)]),
 reminders=[R(2, 'form', '膝盖打开时胯别往下掉', 'Hips stay up while the knees open', ['cue1', 'commonErrors[0]']),
            R(5, 'halfway', '两只脚掌贴住地，别跟着往外滑', "Feet stay flat, they don't slide out", ['cue3', 'commonErrors[1]'])],
 changes=['英文名去掉 Abduction（念句禁用术语）；草稿书面腔重，按 STYLE r3 + §8 + §9 全部重写',
          '计数：顶起—开合两次—放下算 1 次（与 spec 一致：1.2–6.6 s 顶住时开合两次）',
          '节奏按真实带练：一下 6.0 s（顶起 1.0 / 顶住开合两次 3.6 / 放下 1.4），不照动画 8 s',
          '肌群码 hip-abductors 不在 v3 常用码，改 abductors'],
 flags=['也可做成顶住不放、只数开合次数；这里按动画每次都放下']
)

A['h-supine-toe-tap'] = dict(
 name=('仰卧屈膝交替点地', 'Supine Alternating Toe Taps'),
 purpose=('腰贴着垫子轮流放腿点地，练肚子把腰按住', 'Tapping one foot down at a time while your lower back stays flat trains your abs.'),
 cues=C(('腰贴住垫子，膝盖弯着不变，一条腿往下轻点垫子', 'Lower back flat, knee angle fixed, lower one foot to tap the mat'),
        ('两条腿先抬成桌面：大腿竖直，小腿跟地面平行，手掌贴地。', 'Start in tabletop: thighs straight up, shins parallel to the floor, palms down.'),
        ('只从大腿根往下摆，另一条腿停在原位；两只脚轮流点，合起来点两下数 1 次。', 'Move only from the hip; the other leg stays where it is. Feet take turns, and two taps count as one rep.')),
 errors=[('腿往下放时腰拱起来离开垫子', 'Lower back arching off the mat as the leg goes down.'),
         ('膝盖越伸越直，腿往外甩', 'Straightening the knee so the leg swings out.')],
 cautions=[('腰拱起来压不住时，脚点得近一点、别放那么低', "If your back keeps arching, tap closer and don't go as low."),
           ('脖子发紧时，头下垫个薄枕头', 'If your neck tenses, put a thin pillow under your head.')],
 tags=dict(category='stability', activeMuscles=['abs'], synergistMuscles=['hip-flexors'], equipment=['mat'], position='supine', difficulty=1),
 unilateral=False, start='right',
 dose=dict(mode='reps', sets=3, reps=10, restSeconds=30),
 phases=(('一脚下点', 'Tap one foot'), ('轻碰垫子', 'Touch the mat'), ('抬回桌面', 'Back to tabletop')),
 training=dict(kind='rep_alternate', phases=[('go', 1.5), ('back', 1.3)], perSide='alternate', repUnit='left+right'),
 reminders=[R(2, 'form', '腰一直贴着垫子，别拱起来', 'Lower back stays glued to the mat', ['cue1', 'commonErrors[0]']),
            R(6, 'halfway', '膝盖弯的角度别变，腿别往外甩', 'Keep the same knee bend throughout', ['cue1', 'commonErrors[1]'])],
 changes=['草稿书面腔重，按 STYLE r3 + §8 + §9 全部重写（名称保留）',
          'rep_alternate、left+right、剂量每侧 10 次；startingSide right（spec 0–4 s 右腿先点）',
          '节奏按真实带练：一侧一下 2.8 s（放下点地 1.5 / 抬回 1.3），不照动画 4 s；一左一右 = 5.6 s'],
 flags=[]
)

A['h-standing-trunk-rotation'] = dict(
 name=('站姿平举转体', 'Standing Trunk Rotation'),
 purpose=('胯不动只转上身，让上背转得开', 'Turning only your upper body while your hips stay still loosens your upper back.'),
 cues=C(('胯和膝盖一直朝前，胸口带着平举的两手往一边转', 'Hips and knees face forward; your chest turns your straight arms to one side'),
        ('两脚比肩稍宽，膝盖微弯，两手往前平举到胸口高，中间隔一拳。', 'Feet a bit wider than your shoulders, knees soft, arms straight out at chest height a fist apart.'),
        ('头跟着胸口一起转，别光扭脖子；往两边各转一回，算 1 次。', 'Your head turns with your chest, not on its own. One turn each way is one rep.')),
 errors=[('胯和膝盖跟着一起转过去', 'Hips and knees turning along with you.'),
         ('只是胳膊甩过去，胸口没转', 'Swinging the arms without turning the chest.')],
 cautions=[('腰扭着发紧时，转小一点，有拉开的感觉就够了', 'If your lower back feels tight, turn less; a gentle stretch is enough.'),
           ('胳膊举累了，就两手交叉放在胸前转', 'If your arms tire, cross them over your chest and keep turning.')],
 tags=dict(category='mobility', activeMuscles=['obliques'], synergistMuscles=['abs', 'deltoids'], equipment=[], position='standing', difficulty=1),
 unilateral=False, start='right',
 dose=dict(mode='reps', sets=2, reps=8, restSeconds=30),
 phases=(('往一边转', 'Turn your chest'), ('转到最远', 'As far as it goes'), ('转回正中', 'Back to center')),
 training=dict(kind='rep_alternate', phases=[('go', 1.2), ('hold', 0.6), ('back', 1.0)], perSide='alternate', repUnit='left+right'),
 reminders=[R(2, 'form', '胯和膝盖一直朝前，只转上身', 'Hips face forward, only your upper body turns', ['cue1', 'commonErrors[0]']),
            R(5, 'halfway', '胸口带着手转，别光甩胳膊', "Turn your chest, don't just swing your arms", ['commonErrors[1]'])],
 changes=['名称「站姿锁髋转体」改「站姿平举转体」：「锁髋」是书面说法；英文去掉 Hip-Locked',
          '草稿书面腔重，按 STYLE r3 + §8 + §9 全部重写',
          'rep_alternate、left+right、剂量每侧 8 次；startingSide right（spec 先往右转）',
          '节奏按真实带练：一侧一下 2.8 s（转 1.2 / 停 0.6 / 转回 1.0），不照动画 5 s；一左一右 = 5.6 s'],
 flags=['查重（10:43 新规）：与 h-horse-stance-twist-reach 马步前平举转体（qua b11）相近——都是平举双手、胯不动转胸口；但那条是马步蹲住转，这条是站姿微屈膝，下盘负担不同，按「相近但不同」照常做；若开哥认为同一个，留旧删本条']
)

A['h-step-touch'] = dict(
 name=('侧点步律动', 'Step-Touch'),
 purpose=('左右迈步加脚尖点地，轻松把腿活动开、心跳带起来', 'Side steps with a toe tap warm up your legs and get your heart rate up.'),
 cues=C(('往一边迈一大步踩实，另一只脚并过来用脚尖轻点', 'Step wide to one side and bring the other foot in for a light toe tap'),
        ('膝盖微弯，迈步和点地时都顺势往下沉一点，两手跟着自然摆。', 'Knees soft; dip a little on each step and tap, and let your arms swing naturally.'),
        ('点地那只脚别踩实，直接往回迈；往两边各迈一次，计 1 次。', "The tapping foot takes no weight and steps straight back out. A step to each side counts as one rep.")),
 errors=[('点地的脚也踩实了，重心跟不上', 'Putting full weight on the tapping foot.'),
         ('腿伸得笔直，一点都不弯', 'Legs locked straight with no knee bend.')],
 cautions=[('膝盖一弯就疼时，步子迈小、别往下沉', 'If bending your knees hurts, take smaller steps and skip the dip.'),
           ('楼下有人时穿软底鞋，脚轻轻落地', 'If someone lives below you, wear soft shoes and land lightly.')],
 tags=dict(category='cardio', activeMuscles=['quadriceps', 'glutes'], synergistMuscles=['calves', 'abductors'], equipment=[], position='standing', difficulty=1),
 unilateral=False, start='right',
 dose=dict(mode='reps', sets=2, reps=12, restSeconds=30),
 phases=(('侧迈一步', 'Step out'), ('脚尖点地', 'Tap your toe'), ('往回迈步', 'Step back')),
 training=dict(kind='rep_alternate', phases=[('go', 1.0), ('back', 1.0)], perSide='alternate', repUnit='left+right'),
 reminders=[R(3, 'form', '点地的脚别踩实', 'Tapping foot stays light', ['cue3', 'commonErrors[0]']),
            R(7, 'halfway', '膝盖一直微微弯着', 'Keep your knees soft', ['cue2', 'commonErrors[1]'])],
 changes=['英文名去掉 Groove；草稿书面腔重，按 STYLE r3 + §8 + §9 全部重写（中文名保留）',
          'rep_alternate、left+right、剂量每侧 12 次；startingSide right（spec 右脚先往右迈）',
          '节奏按真实带练：一侧一下 2.0 s（迈步 1.0 / 点地 1.0），草稿 1.5 s（80 BPM 两拍）；一左一右 = 4.0 s',
          '肌群改 quadriceps/glutes 主动、calves/abductors 协同'],
 flags=['查重：与 h-step-jack 低冲击开合跳相近；那条是单脚出去再收回、双臂上举，本条是左右横移迈步加脚尖点地，按不同动作照常做', '跟音乐的有氧律动常见 1.5 s 一侧（草稿 80 BPM）；按「简单小幅 2–3 s」取 2.0 s，若要贴音乐请定']
)


def build(aid, a):
    t = {'format': 'pose-hub-action-text@1', 'id': aid, 'reviewStatus': 'ai-reviewed-r3-needs-user-review',
         'sources': [f'drill-anim/specs/{aid}.js'], 'name': bi(*a['name']), 'purpose': bi(*a['purpose']), 'cues': a['cues'],
         'commonErrors': [bi(*x) for x in a['errors']], 'cautions': [bi(*x) for x in a['cautions']], 'tags': a['tags'],
         'unilateral': a['unilateral']}
    if a['training'].get('perSide') == 'alternate': t['unilateral'] = True   # as sample h-reverse-lunge-knee-drive (unilateral true + alternate)
    if t['unilateral']: t['startingSide'] = a['start']
    t['defaultDose'] = a['dose']
    t['phases'] = dict(zip(('start', 'peak', 'end'), [bi(*p) for p in a['phases']]))
    tr = a['training']
    if a['dose']['mode'] == 'time':
        t['training'] = {'kind': 'hold', 'leadSeconds': 1, **{k: tr[k] for k in ('perSide', 'sideSwitchSeconds') if k in tr}, 'source': 'timer'}
        t['review'] = {'r3': {'changes': [f'fitness-meta-r1 批次 C（qua，{DATE}）'] + a['changes'], 'flags': a['flags']}}
        side = a.get('start')
        t['voiceGuide'] = {'format': 'pose-hub-voice-guide@1', 'status': 'script-only', 'mode': 'hold',
            'speechRate': {'zhCharsPerSecond': 4, 'enWordsPerSecond': 2.5}, 'sharedVocabulary': 'catalog/voice-v2/script.json#common', 'set': a['set'],
            'afterSet': {'moreSetsSameSide': ['p.rest', f"sec.{a['dose']['restSeconds']}"], 'sideDone': ['p.release', 'p.switch_left' if side == 'right' else 'p.switch_right'], 'allDone': ['p.release', 'p.nice']},
            'sides': {'order': [side, 'left' if side == 'right' else 'right'], 'perSide': 'each-side-separately', 'note': '一侧全部组做完再换边；换边准备 10 秒（training.sideSwitchSeconds，App 未接入）'}}
        return t
    tt = {'kind': tr['kind'], 'leadSeconds': 1, 'phases': [{'id': i, 'seconds': s} for i, s in tr['phases']]}
    for k in ('perSide', 'repUnit', 'sideSwitchSeconds'):
        if k in tr: tt[k] = tr[k]
    tt['source'] = 'real-tempo r3'
    t['training'] = tt
    one = round(sum(s for _, s in tr['phases']), 2)
    rep = round(one * (2 if tr.get('repUnit') == 'left+right' else 1), 2)
    t['review'] = {'r3': {'changes': [f'fitness-meta-r1 批次 C（qua，{DATE}）'] + a['changes'], 'flags': a['flags']}}
    N = a['dose']['reps']
    vg = {'format': 'pose-hub-voice-guide@1', 'status': 'script-only', 'mode': 'reps',
          'speechRate': {'zhCharsPerSecond': 4, 'enWordsPerSecond': 2.5}, 'sharedVocabulary': 'catalog/voice-v2/script.json#common',
          'repSeconds': rep}
    if tr.get('repUnit'): vg['repUnit'] = tr['repUnit']
    vg.update({'phaseCues': 'none', 'count': {'key': 'n.{rep}', 'at': 'rep-end'},
               'reminders': a['reminders'] + [{'afterRep': N - 1, 'key': 'p.last_rep'}]})
    side = a.get('start')
    if side == 'right' and t['unilateral']: vg['before'] = ['p.right_first']
    after = {'moreSets': ['p.rest', f"sec.{a['dose']['restSeconds']}"], 'allDone': ['p.nice']}
    if tr.get('perSide') == 'each-side-separately':
        after['sideDone'] = ['p.switch_left' if side == 'right' else 'p.switch_right']
    vg['afterSet'] = after
    t['voiceGuide'] = vg
    return t


for aid, a in A.items():
    p = REPO / f'catalog/production/v3-text/{aid}.json'
    p.write_text(json.dumps(build(aid, a), ensure_ascii=False, indent=1) + '\n', 'utf-8')
    print('wrote', aid)
