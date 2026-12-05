#!/usr/bin/env python3
"""fitness-r14 (qua, 2026-12-06): writes catalog/production/v3-text/<id>.json for the r14 qua actions that passed the sandbox self-check.
   STYLE.md r3 + §8 (voice-no-tempo-r1) + §9; audit-r1 / user-fix-r1 rules (difficulty <= 3, primary cue <= 24 zh chars no full stop,
   2 common errors + 2 cautions, unilateral text never fixes left/right, doseRange = reps [d//2, d+d//2] / seconds [d//2, 2d] with sets
   and rest kept as single points).   python3 tools/fitness-r14-qua/write_text.py <id> [<id> ...]"""
import json, os, sys
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
BANNED = ['医疗', '疗效', '防伤', '康复', '缓解', '治疗', '开髋']
c = lambda i, zh, en, p=False: {'id': 'cue%d' % i, 'primary': p, 'text': {'zh': zh, 'en': en}}
zhen = lambda z, e: {'zh': z, 'en': e}


def dose_range(d):
    r = {'sets': [d['sets'], d['sets']], 'restSeconds': [d['restSeconds'], d['restSeconds']]}
    if d['mode'] == 'reps':
        n = d['reps']; r['reps'] = [max(1, n // 2), n + n // 2]
    else:
        n = d['seconds']; r['seconds'] = [max(1, n // 2), 2 * n]
    return r


T = {}
T['h-triangle-stretch'] = dict(
    name=zhen('站姿三角式拉伸', 'Standing Triangle Stretch'),
    purpose=zhen('拉开大腿后侧、大腿内侧和侧腰，顺带开胯', 'Stretches the back and inside of your thighs and the side of your waist, and opens up your hips.'),
    cues=[c(1, '上身往前脚那边侧倒，手轻轻搭在小腿上', 'Tip sideways over your front leg and rest your hand on your shin', True),
          c(2, '两脚分开约一条腿长，前脚尖转向正侧面，后脚尖稍微往里扣；两条腿都伸直。', 'Step your feet about a leg length apart, turn the front toes straight out to the side and the back toes in a little; keep both legs straight.'),
          c(3, '另一只手伸直指向天花板，两条胳膊连成一条竖线，胸口朝前；一侧做完再换另一侧。', 'Reach the other arm straight up so both arms make one vertical line, chest facing forward. Finish one side before switching.')],
    errors=[zhen('为了手够得低，把前腿膝盖弯了', 'Bending the front knee to reach lower.'),
            zhen('胸口往地上转，上身往前栽', 'Rolling your chest toward the floor and folding forward.')],
    cautions=[zhen('大腿后面拉得太紧时，手搭高一点，放在大腿上也行', 'If the back of your thigh pulls too hard, rest your hand higher, even on your thigh.'),
              zhen('站不稳时，后脚跟贴着墙根站', 'If you wobble, set your back heel against the wall.')],
    tags={'category': 'stretch', 'activeMuscles': ['hamstrings', 'obliques'], 'synergistMuscles': ['adductors'], 'equipment': [], 'position': 'standing', 'difficulty': 2},
    unilateral=True, startingSide='right',
    dose={'mode': 'time', 'sets': 2, 'seconds': 30, 'restSeconds': 15},
    phases={'start': zhen('张开双臂', 'Arms wide'), 'peak': zhen('侧倒够小腿', 'Tip to the shin'), 'end': zhen('两臂连一线', 'Arms in one line')},
    training={'kind': 'hold', 'leadSeconds': 1, 'perSide': 'each-side-separately', 'source': 'timer'},
    voice={'format': 'pose-hub-voice-guide@1', 'status': 'script-only', 'mode': 'hold',
           'speechRate': {'zhCharsPerSecond': 4, 'enWordsPerSecond': 2.5}, 'sharedVocabulary': 'catalog/voice-v2/script.json#common',
           'set': [{'at': 0, 'key': 'p.go'},
                   {'at': 4, 'role': 'posture', 'zh': '前腿膝盖伸直，手只是轻轻搭着', 'en': 'Front knee straight, hand just resting on the shin', 'from': ['cue1', 'commonErrors[0]']},
                   {'at': 13, 'role': 'halfway', 'zh': '胸口朝前，上面的手往天花板够', 'en': 'Chest faces forward, top hand reaches for the ceiling', 'from': ['cue3', 'commonErrors[1]']},
                   {'at': 21, 'role': 'safety', 'zh': '腿后面太紧，手就搭高一点', 'en': 'Leg too tight? Rest your hand higher', 'from': ['cautions[0]']},
                   {'at': 27, 'key': 'n.3'}, {'at': 28, 'key': 'n.2'}, {'at': 29, 'key': 'n.1'}],
           'afterSet': {'moreSetsSameSide': ['p.rest', 'sec.15'], 'sideDone': ['p.release', 'p.switch_left'], 'allDone': ['p.release', 'p.nice']},
           'sides': {'order': ['right', 'left'], 'perSide': 'each-side-separately'}},
    changes=['fitness-r14（qua，2026-12-06）新动作，mhgd 派单：宽站、前腿直膝、体侧倾手落小腿、另一臂指天',
             '静态拉伸按 STYLE §5 每侧 2 组 × 30 秒，休 15 秒；站着原地换脚，不写 sideSwitchSeconds',
             '演示右侧（startingSide right），文字不写死左右；hold 计时，voiceGuide 3 句要领 + 倒数'])

T['h-wall-hspu-negative'] = dict(
    name=zhen('靠墙倒立屈臂下放', 'Wall Handstand Push-Up Negative'),
    purpose=zhen('面墙倒立，把头一点点放到垫子上，练肩膀和手臂后侧的推力，为倒立撑打底', 'Lower yourself from a chest-to-wall handstand until your head nears the mat, building shoulder and triceps strength for handstand push-ups.'),
    cues=[c(1, '手肘往两边略往后弯，头一点点落向垫子', 'Bend your elbows out and a little back as your head sinks toward the mat', True),
          c(2, '胸口朝墙倒立：双手与肩同宽、手指朝房间，脚尖轻贴墙，两腿并拢伸直。', 'Get into a chest-to-wall handstand: hands shoulder-width, fingers pointing into the room, toes lightly on the wall, legs straight and together.'),
          c(3, '头落在双手前面一点，和两只手成三角形；到底就屈膝下墙，重新上墙再做下一次。', 'Bring your head to a spot just in front of your hands so they make a triangle. At the bottom, bend your knees, come off the wall and walk back up for the next rep.')],
    errors=[zhen('越往下越快，最后一下砸到头', 'Speeding up near the bottom and dropping onto your head.'),
            zhen('手肘直直往两边张开，肩膀没处使劲', 'Flaring your elbows straight out to the sides.')],
    cautions=[zhen('肩膀或手腕疼时就停下，先练靠墙倒立保持', 'If your shoulders or wrists hurt, stop and go back to the wall handstand hold.'),
              zhen('先学会侧翻或走下墙退出再练，头下面多垫一块软垫', 'Learn to cartwheel or walk off the wall before you start, and put extra padding under your head.')],
    tags={'category': 'strength', 'activeMuscles': ['deltoids', 'triceps'], 'synergistMuscles': ['scapular', 'serratus', 'abs'], 'equipment': ['wall', 'mat'], 'position': 'other', 'difficulty': 3},
    unilateral=False,
    dose={'mode': 'reps', 'sets': 3, 'reps': 4, 'restSeconds': 90},
    phases={'start': zhen('倒立撑直', 'Stack up'), 'peak': zhen('头近垫子', 'Head near the mat'), 'end': zhen('屈膝下墙', 'Knees down')},
    training={'kind': 'rep_updown', 'leadSeconds': 1, 'phases': [{'id': 'go', 'seconds': 3.0}, {'id': 'back', 'seconds': 3.0}],
              'source': 'real-tempo r3'},
    voice={'format': 'pose-hub-voice-guide@1', 'status': 'script-only', 'mode': 'reps',
           'speechRate': {'zhCharsPerSecond': 4, 'enWordsPerSecond': 2.5}, 'sharedVocabulary': 'catalog/voice-v2/script.json#common',
           'repSeconds': 6.0, 'phaseCues': 'none', 'count': {'key': 'n.{rep}', 'at': 'rep-end'},
           'reminders': [{'afterRep': 1, 'role': 'form', 'zh': '手肘往两边略往后弯，别直直张开', 'en': 'Elbows bend out and a little back, not straight out', 'from': ['cue1', 'commonErrors[1]']},
                         {'afterRep': 3, 'key': 'p.last_rep'}],
           'afterSet': {'moreSets': ['p.rest', 'sec.90'], 'allDone': ['p.nice']}},
    changes=['fitness-r14（qua，2026-12-06）新动作，mhgd 派单：面墙倒立、慢速屈肘下放到头接近地面、屈膝落下复位',
             '节奏：复合一下 6 s（慢放 3 s + 屈膝下墙、重新上墙 3 s），超过 3–4 s 常规是因为每次都要下墙复位；剂量 3 组 × 4 次，休 90 秒，难度 3',
             '演示循环回到顶端只是复位示意（动画未画下墙—上墙全过程），要领 cue3 写明真实做法'],
    flags=['演示循环里从底部回到顶端看起来像推起，真实做法是屈膝下墙、重新上墙（cue3 已写）；是否要补画下墙—上墙全过程请审核定'])

T['h-db-squat-press'] = dict(
    name=zhen('哑铃深蹲推举', 'Dumbbell Squat to Press'),
    purpose=zhen('一下练全身：蹲下练腿和屁股，站起来顺势把哑铃推过头顶练肩膀', 'A full-body move: squat to work your legs and glutes, then stand and press the dumbbells overhead for your shoulders.'),
    cues=[c(1, '站直的劲顺上去，把哑铃推到头顶正上方', 'Ride the stand straight into pressing the dumbbells right over your head', True),
          c(2, '双脚与肩同宽、脚尖略朝外，哑铃架在肩前，掌心相对。', 'Feet shoulder-width, toes turned out a little, dumbbells resting at the front of your shoulders, palms facing each other.'),
          c(3, '屁股往后坐到大腿差不多水平，膝盖对着脚尖、脚后跟踩实；推完把哑铃放回肩前再蹲。', 'Sit back until your thighs are about level, knees over your toes and heels down; after the press, bring the dumbbells back to your shoulders before the next squat.')],
    errors=[zhen('蹲下时脚后跟抬起来，膝盖往里倒', 'Heels lifting and knees caving in as you squat.'),
            zhen('推的时候腰往后折，肚子往前挺', 'Arching your lower back and pushing your belly forward as you press.')],
    cautions=[zhen('肩膀举过头顶发紧时，换更轻的哑铃，推到耳朵高就行', 'If your shoulders feel tight overhead, use lighter dumbbells and press only to ear height.'),
              zhen('膝盖蹲深了疼，就只蹲到半蹲', 'If your knees hurt in the deep part, squat only halfway.')],
    tags={'category': 'strength', 'activeMuscles': ['quadriceps', 'glute-max', 'deltoids'], 'synergistMuscles': ['triceps', 'abs'], 'equipment': ['dumbbell'], 'position': 'standing', 'difficulty': 2},
    unilateral=False,
    dose={'mode': 'reps', 'sets': 3, 'reps': 10, 'restSeconds': 60},
    phases={'start': zhen('蹲下', 'Squat'), 'peak': zhen('推过头顶', 'Press overhead'), 'end': zhen('放回肩前', 'Back to shoulders')},
    training={'kind': 'rep_updown', 'leadSeconds': 1, 'phases': [{'id': 'go', 'seconds': 3.0}, {'id': 'hold', 'seconds': 0.3}, {'id': 'back', 'seconds': 1.2}, {'id': 'rest', 'seconds': 0.5}],
              'source': 'real-tempo r3'},
    voice={'format': 'pose-hub-voice-guide@1', 'status': 'script-only', 'mode': 'reps',
           'speechRate': {'zhCharsPerSecond': 4, 'enWordsPerSecond': 2.5}, 'sharedVocabulary': 'catalog/voice-v2/script.json#common',
           'repSeconds': 5.0, 'phaseCues': 'none', 'count': {'key': 'n.{rep}', 'at': 'rep-end'},
           'reminders': [{'afterRep': 2, 'role': 'form', 'zh': '脚后跟踩实，膝盖对着脚尖', 'en': 'Heels down, knees over your toes', 'from': ['cue3', 'commonErrors[0]']},
                         {'afterRep': 6, 'role': 'halfway', 'zh': '推到头顶时肚子绷住，腰别往后折', 'en': 'Brace your belly overhead, no arching', 'from': ['commonErrors[1]']},
                         {'afterRep': 9, 'key': 'p.last_rep'}],
           'afterSet': {'moreSets': ['p.rest', 'sec.60'], 'allDone': ['p.nice']}},
    changes=['fitness-r14（qua，2026-12-06）b7 跳过项重试：身体与手臂路径沿用 b7 第 3 轮，加前臂扭转补偿后 V5 肘夹过线',
             '节奏：复合一下 5 s（蹲下 + 站起推上 3.0 / 顶端 0.3 / 放回肩前 1.2 / 0.5），蹲和推连在一起，超过 3–4 s 常规；剂量 3 组 × 10 次，休 60 秒，难度 2'],
    flags=['与 h-db-press（哑铃推举）、h-goblet-squat（高脚杯深蹲）近似，但为蹲 + 推复合动作，按 mhgd 2026-12-06 定保留',
           '架肩位哑铃在侧视图里偏下巴前（b7 已注），肘 54°；如需更贴肩请审核定'])

T['h-tuck-jump'] = dict(
    name=zhen('抱膝跳', 'Tuck Jump'),
    purpose=zhen('原地连跳，在空中把膝盖提向胸口，练腿的爆发力，心跳也跟着上来', 'Jump on the spot and snap your knees up toward your chest in the air to build leg power and get your heart pumping.'),
    cues=[c(1, '膝盖提向胸口，双手往前迎向膝盖', 'Knees up to your chest, hands reaching forward to meet them', True),
          c(2, '双脚与髋同宽，先屈膝半蹲、手臂往后摆，再用前脚掌蹬地、手臂往前甩着跳起来。', 'Feet hip-width. Dip into a half squat with your arms swinging back, then drive through the balls of your feet and swing your arms forward as you jump.'),
          c(3, '落地前把腿放下来，前脚掌先着地，膝盖顺势弯曲卸掉冲劲，站稳了再跳下一个。', 'Let your legs drop before touch-down: balls of the feet first, knees bending to soak up the landing. Get steady before the next jump.')],
    errors=[zhen('落地时腿绷得笔直，砰的一声砸在地上', 'Landing stiff-legged with a loud thud.'),
            zhen('弯腰低头去够膝盖，膝盖其实没提上来', 'Hunching over to meet your knees instead of lifting them.')],
    cautions=[zhen('跳不动就改成原地高提膝，不离地，一条腿一条腿往胸口提', 'Too much? Do standing high knee lifts instead: no jumping, one knee up toward your chest at a time.'),
              zhen('穿好运动鞋，找块不滑的地方跳，膝盖或脚踝疼就停下', 'Wear trainers on a non-slip floor, and stop if your knees or ankles hurt.')],
    tags={'category': 'cardio', 'activeMuscles': ['quadriceps', 'glute-max', 'calves'], 'synergistMuscles': ['hip-flexors', 'abs'], 'equipment': [], 'position': 'standing', 'difficulty': 3},
    unilateral=False,
    dose={'mode': 'reps', 'sets': 3, 'reps': 8, 'restSeconds': 60},
    phases={'start': zhen('半蹲蓄力', 'Dip and load'), 'peak': zhen('提膝到胸', 'Knees to chest'), 'end': zhen('屈膝落地', 'Land soft')},
    training={'kind': 'rep_updown', 'leadSeconds': 1, 'phases': [{'id': 'go', 'seconds': 1.2}, {'id': 'back', 'seconds': 1.3}],
              'source': 'real-tempo r3'},
    voice={'format': 'pose-hub-voice-guide@1', 'status': 'script-only', 'mode': 'reps',
           'speechRate': {'zhCharsPerSecond': 4, 'enWordsPerSecond': 2.5}, 'sharedVocabulary': 'catalog/voice-v2/script.json#common',
           'repSeconds': 2.5, 'phaseCues': 'none', 'count': {'key': 'n.{rep}', 'at': 'rep-end'},
           'reminders': [{'afterRep': 2, 'role': 'form', 'zh': '前脚掌先着地', 'en': 'Toes land first', 'from': ['cue3', 'commonErrors[0]']},
                         {'afterRep': 5, 'role': 'halfway', 'zh': '膝盖往胸口提', 'en': 'Knees to chest', 'from': ['cue1', 'commonErrors[1]']},
                         {'afterRep': 7, 'key': 'p.last_rep'}],
           'afterSet': {'moreSets': ['p.rest', 'sec.60'], 'allDone': ['p.nice']}},
    changes=['fitness-r14 第二批（qua，2026-12-06）新动作，mhgd 03:37 派单：原地起跳、空中双膝提向胸口、落地屈膝缓冲',
             '节奏：一下 2.5 s（蹲起跳 1.2 / 落地站稳 1.3），每跳落地站稳再接下一个；剂量 3 组 × 8 次，休 60 秒，难度 3（封顶），退阶「原地高提膝不跳」写进注意事项',
             '演示 3 跳 6 s：腾空 0.52 s、骨盆最高升约 30 cm，空中大腿过水平、双手前伸到膝盖上方',
             'mhgd 04:02 审过：保留双手前伸不真抱膝；主提示统一为「膝盖提向胸口、双手往前迎向膝盖」（「前伸」念句不可用，text.py 拦），语音重合'],
    flags=[])

T['h-butt-kicks'] = dict(
    name=zhen('后踢腿跑', 'Butt Kicks'),
    purpose=zhen('原地小跑，把脚跟往屁股踢，用来热身、让心跳起来，顺带活动大腿前面', 'Jog on the spot kicking your heels toward your butt to warm up, raise your heart rate and loosen the front of your thighs.'),
    cues=[c(1, '脚跟往屁股踢，大腿保持朝下', 'Kick your heels toward your butt, thighs pointing down', True),
          c(2, '原地小跑，前脚掌轻轻落地，上身直立，手肘弯着前后自然摆。', 'Jog on the spot landing lightly on the balls of your feet, chest up, elbows bent and arms swinging naturally.'),
          c(3, '两条腿轮流踢，左右各踢一次算 1 次。', 'Kick with each leg in turn; one kick on each side counts as 1.')],
    errors=[zhen('踢的时候大腿往前抬，变成了高抬腿', 'Lifting the thigh forward so it turns into high knees.'),
            zhen('上身往前弯，脚后跟砰砰地砸地', 'Leaning forward and landing heavily on your heels.')],
    cautions=[zhen('跑不动就改成原地走：一只脚踩地，另一只脚跟往后勾', 'Too much? Walk it instead: one foot on the floor while the other heel curls back.'),
              zhen('大腿前面或膝盖发紧，就踢低一点，不用碰到屁股', 'If the front of your thigh or your knee feels tight, kick lower; you don\'t need to touch your butt.')],
    tags={'category': 'cardio', 'activeMuscles': ['hamstrings', 'calves'], 'synergistMuscles': ['quadriceps', 'glute-max'], 'equipment': [], 'position': 'standing', 'difficulty': 1},
    unilateral=True, startingSide='right',
    dose={'mode': 'reps', 'sets': 3, 'reps': 15, 'restSeconds': 30},
    phases={'start': zhen('脚跟后踢', 'Heel kicks back'), 'peak': zhen('踢向屁股', 'Toward the butt'), 'end': zhen('落地换脚', 'Land, other foot')},
    training={'kind': 'rep_alternate', 'leadSeconds': 1, 'phases': [{'id': 'go', 'seconds': 0.7}, {'id': 'back', 'seconds': 0.8}],
              'perSide': 'alternate', 'repUnit': 'left+right', 'source': 'real-tempo r3'},
    voice={'format': 'pose-hub-voice-guide@1', 'status': 'script-only', 'mode': 'reps',
           'speechRate': {'zhCharsPerSecond': 4, 'enWordsPerSecond': 2.5}, 'sharedVocabulary': 'catalog/voice-v2/script.json#common',
           'repSeconds': 3.0, 'repUnit': 'left+right', 'phaseCues': 'none', 'count': {'key': 'n.{rep}', 'at': 'rep-end'},
           'reminders': [{'afterRep': 3, 'role': 'form', 'zh': '大腿别往前抬', 'en': 'Thighs stay pointing down', 'from': ['cue1', 'commonErrors[0]']},
                         {'afterRep': 8, 'role': 'halfway', 'zh': '前脚掌轻轻落地', 'en': 'Land lightly, toes first', 'from': ['cue2', 'commonErrors[1]']},
                         {'afterRep': 14, 'key': 'p.last_rep'}],
           'before': ['p.right_first'],
           'afterSet': {'moreSets': ['p.rest', 'sec.30'], 'allDone': ['p.nice']}},
    changes=['fitness-r14 第二批（qua，2026-12-06）新动作，mhgd 03:37 派单：原地小跑、脚跟交替后踢向臀部、上身直立、手臂自然摆，低冲击有氧',
             '轮流计次按库里 h-march-in-place 写法：一左一右算 1 次，每侧 15 次 × 3 组，休 30 秒；一侧一下 1.5 s（0.7 / 0.8），一左一右 3.0 s；难度 1',
             '演示右脚先踢（startingSide right），一左一右 1.0 s × 5 对；文字不写死左右',
             'mhgd 04:4x 审过定：保留计次（与 h-march-in-place 同口径，App 语音报数更好跟），不改计时；flag 结清'],
    flags=[])

T['h-high-knees'] = dict(
    name=zhen('原地高抬腿跑', 'High Knees'),
    purpose=zhen('原地快跑，把膝盖抬到胯那么高，练大腿前面和胯前，让心跳很快上来', 'Run on the spot driving your knees up to hip height to work the front of your thighs and hips and get your heart rate up fast.'),
    cues=[c(1, '膝盖抬到和胯一样高，前脚掌着地', 'Drive your knees up to hip height, land on the balls of your feet', True),
          c(2, '上身挺直别往后仰，手肘弯着，跟腿交替前后摆。', 'Stay tall without leaning back; elbows bent, arms swinging opposite your legs.'),
          c(3, '两边膝盖都抬过一次，算 1 次。', 'One knee lift on each side counts as 1.')],
    errors=[zhen('膝盖只抬到一半，变成原地小碎步', 'Knees only halfway up, turning it into small shuffling steps.'),
            zhen('上身往后仰，靠甩腰把腿抬上去', 'Leaning back and swinging your hips to get the knee up.')],
    cautions=[zhen('跑不动就改成原地高抬腿走，不腾空，一条腿一条腿抬', 'Too much? Walk it instead: no hopping, one knee up at a time.'),
              zhen('落地要轻，膝盖或脚踝不舒服就放慢、抬低一点', 'Land softly; if your knees or ankles complain, slow down and lift lower.')],
    tags={'category': 'cardio', 'activeMuscles': ['hip-flexors', 'quadriceps'], 'synergistMuscles': ['calves', 'abs'], 'equipment': [], 'position': 'standing', 'difficulty': 2},
    unilateral=True, startingSide='right',
    dose={'mode': 'reps', 'sets': 3, 'reps': 15, 'restSeconds': 30},
    phases={'start': zhen('提膝到胯', 'Knee to hip'), 'peak': zhen('大腿抬平', 'Thigh level'), 'end': zhen('落地换脚', 'Land, other knee')},
    training={'kind': 'rep_alternate', 'leadSeconds': 1, 'phases': [{'id': 'go', 'seconds': 0.7}, {'id': 'back', 'seconds': 0.8}],
              'perSide': 'alternate', 'repUnit': 'left+right', 'source': 'real-tempo r3'},
    voice={'format': 'pose-hub-voice-guide@1', 'status': 'script-only', 'mode': 'reps',
           'speechRate': {'zhCharsPerSecond': 4, 'enWordsPerSecond': 2.5}, 'sharedVocabulary': 'catalog/voice-v2/script.json#common',
           'repSeconds': 3.0, 'repUnit': 'left+right', 'phaseCues': 'none', 'count': {'key': 'n.{rep}', 'at': 'rep-end'},
           'reminders': [{'afterRep': 3, 'role': 'form', 'zh': '膝盖抬到胯那么高', 'en': 'Knees to hip height', 'from': ['cue1', 'commonErrors[0]']},
                         {'afterRep': 8, 'role': 'halfway', 'zh': '上身别往后仰', 'en': "Don't lean back", 'from': ['cue2', 'commonErrors[1]']},
                         {'afterRep': 14, 'key': 'p.last_rep'}],
           'before': ['p.right_first'],
           'afterSet': {'moreSets': ['p.rest', 'sec.30'], 'allDone': ['p.nice']}},
    changes=['fitness-r14 第二批（qua，2026-12-06）新动作，mhgd 03:37 派单：原地快速交替抬膝至髋高、前脚掌着地、手臂配合摆动',
             '轮流计次按 h-march-in-place 写法：一左一右算 1 次，每侧 15 次 × 3 组，休 30 秒；一侧一下 1.5 s（0.7 / 0.8）；难度 2',
             '演示右膝先抬（startingSide right），一左一右 1.0 s × 5 对；与后踢腿跑共用原地跑步周期',
             '计次 vs 计时：按 mhgd 对 h-butt-kicks 的决定（保留计次、同 h-march-in-place 口径）一并处理，不另设 flag'],
    flags=['与 h-march-in-place（原地踏步摆臂）近似：本条是跑动节奏、膝抬到髋高、换脚有短暂腾空，按 mhgd 定保留',
           ])

T['h-db-renegade-row'] = dict(
    name=zhen('哑铃俯撑划船', 'Dumbbell Renegade Row'),
    purpose=zhen('撑在两只哑铃上，一边一下把哑铃拉到肋骨旁，同时练背和肚子，身子还要稳住不转', 'Hold a high plank on two dumbbells and row one up to your ribs at a time, working your back and abs while you keep your hips from twisting.'),
    cues=[c(1, '手肘贴着身体往后拉，屁股不转不塌', 'Drive your elbow back along your side, hips square and level', True),
          c(2, '双手握住立在垫上的哑铃，撑在肩膀正下方；双脚比胯稍宽，从头到脚跟一条直线。', 'Grip two dumbbells standing on the mat, right under your shoulders; feet a little wider than your hips, body straight from head to heels.'),
          c(3, '把哑铃拉到肋骨旁停一下，再放回原地换另一侧；两边各拉一次算 1 次。', 'Pause with the dumbbell by your ribs, set it back in the same spot and switch sides. One row on each side counts as 1.')],
    errors=[zhen('拉起哑铃时身子跟着转，屁股翘起来或往一边歪', 'Twisting your torso, lifting or tipping your hips as you row.'),
            zhen('腰往下塌，撑着的那只手肘弯了', 'Letting your lower back sag or bending your support elbow.')],
    cautions=[zhen('做不满或身子总在转，就改成跪姿版，膝盖着垫再拉', 'Can’t keep it square? Drop to your knees and row from there.'),
              zhen('用六角哑铃，放稳在垫上；手腕不舒服就停下', 'Use hex dumbbells that sit flat on the mat, and stop if your wrists hurt.')],
    tags={'category': 'strength', 'activeMuscles': ['lats', 'upper-back'], 'synergistMuscles': ['abs', 'biceps', 'deltoids'], 'equipment': ['dumbbell', 'mat'], 'position': 'plank', 'difficulty': 3},
    unilateral=True, startingSide='right',
    dose={'mode': 'reps', 'sets': 3, 'reps': 8, 'restSeconds': 60},
    phases={'start': zhen('撑稳拉起', 'Brace, row'), 'peak': zhen('拉到肋旁', 'Dumbbell to ribs'), 'end': zhen('放回换边', 'Set down, switch')},
    training={'kind': 'rep_alternate', 'leadSeconds': 1, 'phases': [{'id': 'go', 'seconds': 1.0}, {'id': 'hold', 'seconds': 0.5}, {'id': 'back', 'seconds': 1.5}],
              'perSide': 'alternate', 'repUnit': 'left+right', 'source': 'real-tempo r3'},
    voice={'format': 'pose-hub-voice-guide@1', 'status': 'script-only', 'mode': 'reps',
           'speechRate': {'zhCharsPerSecond': 4, 'enWordsPerSecond': 2.5}, 'sharedVocabulary': 'catalog/voice-v2/script.json#common',
           'repSeconds': 6.0, 'repUnit': 'left+right', 'phaseCues': 'none', 'count': {'key': 'n.{rep}', 'at': 'rep-end'},
           'reminders': [{'afterRep': 2, 'role': 'form', 'zh': '拉的时候屁股别转，两边胯一样高', 'en': 'No twisting, keep your hips level', 'from': ['cue1', 'commonErrors[0]']},
                         {'afterRep': 5, 'role': 'halfway', 'zh': '撑着的胳膊伸直，腰别往下塌', 'en': 'Support arm straight, don’t let your back sag', 'from': ['commonErrors[1]']},
                         {'afterRep': 7, 'key': 'p.last_rep'}],
           'before': ['p.right_first'],
           'afterSet': {'moreSets': ['p.rest', 'sec.60'], 'allDone': ['p.nice']}},
    changes=['fitness-r14 第三批（qua，2026-12-06）新动作，mhgd 04:34 派单：双手撑哑铃高位平板，一侧划船到肋旁，髋不转、不塌腰，放回换另一侧',
             '轮流计次：两边各拉一次算 1 次，每侧 8 次 × 3 组，休 60 秒；一侧一下 3.0 s（上拉 1.0 / 顶端 0.5 / 下放 1.5）；难度 3，cautions 退阶跪姿版',
             '演示右侧先拉（startingSide right），每侧 3 s、左右各一次 6 s；哑铃六角片平面着垫、握把沿身体方向'],
    flags=['与 h-db-plank-drag（俯撑拖哑铃：哑铃在地上从身下拖到另一侧，不离地）区分：本条把哑铃垂直拉离地面到肋旁再放回原位',
           '与 h-plank-shoulder-tap（直臂平板交替摸肩：徒手、手摸另一侧肩膀）区分：本条持哑铃、手肘向后划船，练背为主'])

T['h-db-single-arm-snatch'] = dict(
    name=zhen('单臂哑铃抓举', 'Single-Arm Dumbbell Snatch'),
    purpose=zhen('一只手把哑铃从两脚中间一口气送到头顶，靠屁股和腿发力，练全身爆发力，心跳也跟着上来', 'Drive one dumbbell from between your feet to overhead in one move, powered by your hips and legs, to build full-body power and get your heart rate up.'),
    cues=[c(1, '屁股往前一顶，哑铃贴着身体拉上去', 'Snap your hips forward and pull the dumbbell up close to your body', True),
          c(2, '双脚与胯同宽，屁股往后坐、背挺平，让哑铃垂到两脚中间。', 'Feet hip-width. Sit your hips back with a flat back and let the dumbbell hang between your feet.'),
          c(3, '哑铃过胸口时手腕翻过来，顺势推到头顶、手臂伸直；先放回肩前再放下。一侧做完再换另一侧。', 'As it passes your chest, flip your wrist under and punch it overhead to a straight arm; lower it to your shoulder first, then down. Finish one side before switching.')],
    errors=[zhen('光靠胳膊往上抡，屁股和腿没出力', 'Muscling it up with your arm instead of driving with your hips and legs.'),
            zhen('哑铃往前甩出一个大弧，离身体太远', 'Swinging the dumbbell out in a big arc away from your body.')],
    cautions=[zhen('先用轻哑铃把动作练顺，再慢慢加重', 'Start with a light dumbbell until the move feels smooth, then go heavier.'),
              zhen('举过头顶时肩膀发紧，就先练单臂哑铃推举', 'If your shoulder feels tight overhead, practise single-arm dumbbell presses first.')],
    tags={'category': 'strength', 'activeMuscles': ['glutes', 'hamstrings', 'deltoids'], 'synergistMuscles': ['quadriceps', 'upper-back', 'abs'], 'equipment': ['dumbbell'], 'position': 'standing', 'difficulty': 3},
    unilateral=True, startingSide='right',
    dose={'mode': 'reps', 'sets': 3, 'reps': 8, 'restSeconds': 60},
    phases={'start': zhen('屁股后坐', 'Sit back'), 'peak': zhen('推到头顶', 'Punch overhead'), 'end': zhen('放回肩前', 'Back to shoulder')},
    training={'kind': 'rep_updown', 'leadSeconds': 1, 'phases': [{'id': 'go', 'seconds': 0.8}, {'id': 'hold', 'seconds': 0.5}, {'id': 'back', 'seconds': 1.5}, {'id': 'rest', 'seconds': 0.4}],
              'perSide': 'each-side-separately', 'source': 'real-tempo r3'},
    voice={'format': 'pose-hub-voice-guide@1', 'status': 'script-only', 'mode': 'reps',
           'speechRate': {'zhCharsPerSecond': 4, 'enWordsPerSecond': 2.5}, 'sharedVocabulary': 'catalog/voice-v2/script.json#common',
           'repSeconds': 3.2, 'phaseCues': 'none', 'count': {'key': 'n.{rep}', 'at': 'rep-end'},
           'reminders': [{'afterRep': 2, 'role': 'form', 'zh': '靠屁股往前顶', 'en': 'Drive with your hips', 'from': ['cue1', 'commonErrors[0]']},
                         {'afterRep': 5, 'role': 'halfway', 'zh': '哑铃贴身，手臂伸直', 'en': 'Keep it close, arm straight', 'from': ['cue3', 'commonErrors[1]']},
                         {'afterRep': 7, 'key': 'p.last_rep'}],
           'before': ['p.right_first'],
           'afterSet': {'moreSets': ['p.rest', 'sec.60'], 'allDone': ['p.nice'], 'sideDone': ['p.switch_left']},
           'sides': {'order': ['right', 'left'], 'perSide': 'each-side-separately', 'note': '一侧全部组做完再换边'}},
    changes=['fitness-r14 第三批（qua，2026-12-06）新动作，mhgd 04:34 派单：屈髋屈膝把哑铃放到两脚间，伸髋发力沿身体前侧拉起，翻腕推到头顶锁肘，放回起点',
             '单侧先做完一侧再换（each-side-separately），每侧 8 次 × 3 组，休 60 秒；一下 3.2 s（爆发上 0.8 / 顶端 0.5 / 放回 1.5 / 0.4）；难度 3；站着原地换手，不写 sideSwitchSeconds',
             '演示右手（startingSide right），一次 4.0 s × 2；握法：下放时掌心朝内、上拉时拳眼朝前、头顶掌心朝前偏内'],
    flags=['与 h-kb-swing（壶铃摆荡）区分：摆荡是双手握壶铃、靠伸髋把壶铃荡到胸口高度就落回；本条单手、一直拉过头顶并锁肘',
           ])

ORDER = ['format', 'id', 'reviewStatus', 'sources', 'name', 'purpose', 'cues', 'commonErrors', 'cautions', 'tags', 'unilateral', 'startingSide',
         'defaultDose', 'doseRange', 'phases', 'training', 'review', 'voiceGuide']
for i in sys.argv[1:]:
    a = T[i]
    d = {'format': 'pose-hub-action-text@1', 'id': i, 'reviewStatus': 'ai-reviewed-r3-needs-user-review', 'sources': ['drill-anim/specs/%s.js' % i],
         'name': a['name'], 'purpose': a['purpose'], 'cues': a['cues'], 'commonErrors': a['errors'], 'cautions': a['cautions'], 'tags': a['tags'],
         'unilateral': a['unilateral'], **({'startingSide': a['startingSide']} if a['unilateral'] else {}),
         'defaultDose': a['dose'], 'doseRange': dose_range(a['dose']), 'phases': a['phases'], 'training': a['training'],
         'review': {'fitness-r14': {'changes': a['changes'], 'flags': a.get('flags', []), 'by': 'qua 2026-12-06'}}, 'voiceGuide': a['voice']}
    d = {k: d[k] for k in ORDER if k in d}
    s = json.dumps(d, ensure_ascii=False, indent=1) + '\n'
    bad = [w for w in BANNED if w in s]
    if bad: sys.exit('banned word in %s: %s' % (i, bad))
    open(os.path.join(ROOT, 'catalog/production/v3-text/%s.json' % i), 'w', encoding='utf-8', newline='\n').write(s)
    print('wrote', i)
