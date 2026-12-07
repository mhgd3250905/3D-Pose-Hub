#!/usr/bin/env python3
"""fitness-meta-r1 batch A (qua): one-off writer for 14 v3-text files (kept for the audit trail; the JSON files are the source).

Same shape as write_text_samples.py (the approved samples). Drafts from qua/fitness-b2/b4/b5/b6/b7/b8-hark rewritten to STYLE r3 + §8 + §9.
"""
import json
from pathlib import Path
REPO = Path(__file__).resolve().parents[2]
TD = REPO / 'catalog/production/v3-text'
B = lambda zh, en: {'zh': zh, 'en': en}
C = lambda i, p, zh, en: {'id': f'cue{i}', 'primary': p, 'text': B(zh, en)}
SR = {'zhCharsPerSecond': 4, 'enWordsPerSecond': 2.5}
SV = 'catalog/voice-v2/script.json#common'
RS = 'ai-reviewed-r3-needs-user-review'
R = lambda a, role, zh, en, frm: {'afterRep': a, 'role': role, 'zh': zh, 'en': en, 'from': frm}
L = lambda a: {'afterRep': a, 'key': 'p.last_rep'}
S = lambda at, role, zh, en, frm: {'at': at, 'role': role, 'zh': zh, 'en': en, 'from': frm}
NOTE_SW = '一侧全部组做完再换边；换边准备 10 秒（training.sideSwitchSeconds，App 未接入）'


def ph(*secs):
    return [{'id': i, 'seconds': s} for i, s in zip(('go', 'hold', 'back', 'rest'), secs) if s]


def write(aid, name, purpose, cues, errors, cautions, tags, dose, phases, training, changes, flags, guide,
          unilateral=False, side=None):
    d = {'format': 'pose-hub-action-text@1', 'id': aid, 'reviewStatus': RS, 'sources': [f'drill-anim/specs/{aid}.js'],
         'name': B(*name), 'purpose': B(*purpose),
         'cues': [C(i + 1, i == 0, *c) for i, c in enumerate(cues)],
         'commonErrors': [B(*x) for x in errors], 'cautions': [B(*x) for x in cautions],
         'tags': tags, 'unilateral': unilateral}
    if unilateral: d['startingSide'] = side
    d['defaultDose'] = dose
    d['phases'] = {'start': B(*phases[0]), 'peak': B(*phases[1]), 'end': B(*phases[2])}
    d['training'] = training
    d['review'] = {'r3': {'changes': changes, 'flags': flags}}
    d['voiceGuide'] = guide
    (TD / f'{aid}.json').write_text(json.dumps(d, ensure_ascii=False, indent=1) + '\n', 'utf-8')


def reps_guide(training, reminders, rest, before=None, sides=None, side_done=None):
    one = round(sum(p['seconds'] for p in training['phases']), 2)
    alt = training.get('repUnit') == 'left+right'
    g = {'format': 'pose-hub-voice-guide@1', 'status': 'script-only', 'mode': 'reps', 'speechRate': SR, 'sharedVocabulary': SV,
         'repSeconds': round(one * (2 if alt else 1), 2)}
    if alt: g['repUnit'] = 'left+right'
    g.update({'phaseCues': 'none', 'count': {'key': 'n.{rep}', 'at': 'rep-end'}, 'reminders': reminders})
    if before: g['before'] = before
    g['afterSet'] = {'moreSets': ['p.rest', f'sec.{rest}'], 'allDone': ['p.nice']}
    if side_done: g['afterSet']['sideDone'] = side_done
    if sides: g['sides'] = sides
    return g


def hold_guide(seconds, lines, after, sides=None):
    g = {'format': 'pose-hub-voice-guide@1', 'status': 'script-only', 'mode': 'hold', 'speechRate': SR, 'sharedVocabulary': SV,
         'set': [{'at': 0, 'key': 'p.go'}] + lines + [{'at': seconds - 3, 'key': 'n.3'}, {'at': seconds - 2, 'key': 'n.2'}, {'at': seconds - 1, 'key': 'n.1'}],
         'afterSet': after}
    if sides: g['sides'] = sides
    return g


def tr(kind, secs, **kw):
    t = {'kind': kind, 'leadSeconds': 1, 'phases': ph(*secs)}
    t.update(kw); t['source'] = 'real-tempo r3'
    return t


SIDES_R = {'order': ['right', 'left'], 'perSide': 'each-side-separately', 'note': NOTE_SW}
DRAFT = lambda b: f'fitness-meta-r1 批次 A（qua，2026-12-05）：{b} 草稿书面腔重，按 STYLE r3 + §8 + §9 全部重写'

# 1 ---------------------------------------------------------------------------------------------------------------
t = tr('rep_alternate', (2.0, 1.0, 1.5), perSide='alternate', repUnit='left+right')
write('h-prone-scorpion', ('俯卧蝎子摆腿', 'Prone Scorpion'),
      ('让胯和腰活动开，腿往对面翻、肩膀压着不动', 'Loosens your hips and lower back: the leg crosses over while your shoulders stay pinned.'),
      [('弯膝抬脚跟，把腿翻到另一边，脚尖点垫', 'Heel leads, swing the bent leg over to the other side'),
       ('趴好，两手往两边伸成 T 字，手掌按住垫子。', 'Lie face down, arms out in a T, palms pressed into the mat.'),
       ('两个肩膀像钉在垫子上，腿翻到对面时也不离地。', 'Both shoulders stay pinned to the mat while the leg crosses over.'),
       ('一条腿翻完换另一条，两条腿各翻一回才记 1 次。', 'One leg crosses, then the other; one turn for each leg counts as one.')],
      [('肩膀跟着腿一起翻起来，离开垫子', 'Shoulders peeling off the mat as the leg goes over.'),
       ('甩着腿翻，靠惯性砸到对面', 'Flinging the leg over with momentum.'),
       ('膝盖伸直了去够，腰被拧得太狠', 'Straightening the knee to reach, which twists your lower back too far.')],
      [('脚尖够不到对面垫子也没关系，翻到腰有拉扯感就停', "If your foot can't reach the far side, stop where your lower back feels the stretch."),
       ('腰拧着疼时，腿翻低一点，脚不用落地', "If your lower back hurts as you twist, keep the leg lower; the foot doesn't need to land.")],
      {'category': 'mobility', 'activeMuscles': ['obliques', 'glutes'], 'synergistMuscles': ['hip-flexors', 'lower-back', 'abs'],
       'equipment': ['mat'], 'position': 'prone', 'difficulty': 2},
      {'mode': 'reps', 'sets': 2, 'reps': 6, 'restSeconds': 30},
      [('腿翻到对面', 'Swing it over'), ('脚尖点垫', 'Toes down'), ('翻回趴平', 'Roll back flat')], t,
      [DRAFT('qua b2'), '单侧轮流：rep_alternate、perSide alternate、repUnit left+right、startingSide right（spec 0–5.5 s 右腿先翻），剂量每侧 6 次',
       '节奏按真实带练：一侧一下 4.5 s（翻过去 2.0 / 脚尖点垫 1.0 / 翻回 1.5），一左一右计 1 次 = 9.0 s；草稿 2-1-2 + 动画间隔不沿用',
       '休息 45 → 30 秒（活动类 2 组）；草稿 cue4「过去 2 秒、停 1 秒」念节奏的句子删掉，换成计数说明',
       'voiceGuide 2 句要领 + p.last_rep，phaseCues none，before p.right_first', '一侧 4.5 s 落在「大幅 4–6 s」区间；repSeconds 9.0 是左右各一下；cue 不写死左右（STYLE §4）', 'ai-tags 已建（difficulty 同值、textSha 钉住）'],
      [],
      reps_guide(t, [R(2, 'form', '腿往对面翻时，两个肩膀贴着垫子', 'Shoulders stay pinned while the leg crosses', ['cue3', 'commonErrors[0]']),
                     R(4, 'halfway', '膝盖弯着走，别伸直腿去够', "Keep the knee bent, don't reach with a straight leg", ['commonErrors[2]']),
                     L(5)], 30, before=['p.right_first']),
      unilateral=True, side='right')

# 2 ---------------------------------------------------------------------------------------------------------------
t = tr('rep_hold', (2.0, 1.0, 2.0))
write('h-squat-to-stand', ('抓脚尖深蹲到体前屈', 'Toe-Grab Squat to Stand'),
      ('让胯、大腿内侧和大腿后面活动开，练稳稳蹲到底', 'Loosens your hips, inner thighs and hamstrings, and teaches you to sink into a deep, steady squat.'),
      [('手指勾住鞋尖不松手，屁股往下蹲到底', 'Keep your fingers hooked on your toes and sink all the way down'),
       ('蹲到最低时脚后跟踩实，胸口往上抬，手肘在膝盖里面把膝盖往外撑。', 'At the bottom, heels down, chest up, elbows inside the knees pushing them out.'),
       ('手还勾着鞋尖，屁股往天花板抬，膝盖能伸多直伸多直。', 'Hands still on your toes, lift your hips toward the ceiling and straighten your knees as far as they go.')],
      [('蹲的时候脚跟抬起来，人往前栽', 'Heels coming up so you tip forward onto your toes.'),
       ('起身时手离开了鞋尖', 'Letting go of your toes on the way up.'),
       ('膝盖往里倒，跟脚尖不在一个方向', 'Knees caving in instead of following your toes.')],
      [('大腿后面紧，膝盖弯着点也行，别硬伸直', "If your hamstrings are tight, keep a bend in the knees. Don't force them straight."),
       ('起身头晕时，先在蹲位多待一会儿再起', 'If you get dizzy standing up, stay in the squat a moment before you rise.')],
      {'category': 'mobility', 'activeMuscles': ['hamstrings', 'adductors'], 'synergistMuscles': ['glutes', 'quadriceps', 'calves'],
       'equipment': [], 'position': 'standing', 'difficulty': 2},
      {'mode': 'reps', 'sets': 2, 'reps': 8, 'restSeconds': 30},
      [('抓脚下蹲', 'Sink down'), ('蹲在最低', 'Sit deep'), ('抬臀伸腿', 'Hips up')], t,
      [DRAFT('qua b2'), '改名「抓脚深蹲到体前屈往返」→「抓脚尖深蹲到体前屈」（去「往返」书面词，全库无重名）；英文名加 Toe-Grab 与常见 squat to stand 区分',
       '节奏按真实带练：一下 5.0 s（蹲下 2.0 / 蹲底停 1.0 / 抬臀伸腿 2.0），顶点 ≥0.8 s 用 rep_hold；剂量 2 组 × 8 次，休息 30 秒',
       '肌群去掉 core（活动类，草稿多列）；草稿 cue4 念节奏的句子删掉；cues 4 → 3', '「蹲底」作 hold、「体前屈」作起点：计数以蹲—起为一下，与动画一致',
       'voiceGuide 2 句要领 + p.last_rep，phaseCues none'],
      [],
      reps_guide(t, [R(2, 'form', '脚后跟踩实，胸口往上抬', 'Heels flat, chest lifted', ['cue2', 'commonErrors[0]']),
                     R(5, 'halfway', '手肘把膝盖往外撑，别让膝盖往里倒', "Elbows push the knees out, don't let them cave", ['cue2', 'commonErrors[2]']),
                     L(7)], 30))

# 3 ---------------------------------------------------------------------------------------------------------------
t = tr('rep_hold', (2.0, 1.0, 1.0))
write('h-tall-kneeling-hip-hinge', ('跪立前倾挺髋', 'Tall-Kneeling Hip Drive'),
      ('练屁股和大腿后面，学会用屁股带着上身前倾、起身', 'Works your glutes and hamstrings and teaches you to lean and rise by moving at the hips.'),
      [('屁股往后推，上身跟着往前倒，背是一块平板', 'Push your hips back and let your flat back tip forward'),
       ('膝盖和胯同宽跪好，脚背贴垫，从头到膝盖一条直线。', 'Kneel with knees hip-width, insteps on the mat, one straight line from head to knees.'),
       ('夹紧屁股把胯往前送，送到跪直为止，腰不往后仰。', "Squeeze your glutes to bring your hips forward until you're kneeling tall, without leaning back.")],
      [('弓着背往前够，背不平', 'Rounding your back to reach forward.'),
       ('屁股坐到脚后跟上', 'Sitting back onto your heels.'),
       ('起身时肚子往前顶，腰往后折', 'Pushing your belly forward and bending back at the waist as you come up.')],
      [('膝盖跪着硌，就垫条毛巾或叠两层垫子', 'If your knees feel the floor, kneel on a folded towel or a doubled mat.'),
       ('前倾时腰酸，就倒得少一点，倒到屁股有感觉就够', 'If your lower back aches as you lean, tip less and stop where your glutes feel it.')],
      {'category': 'strength', 'activeMuscles': ['glutes', 'hamstrings'], 'synergistMuscles': ['lower-back', 'abs'],
       'equipment': ['mat'], 'position': 'kneeling', 'difficulty': 1},
      {'mode': 'reps', 'sets': 3, 'reps': 10, 'restSeconds': 45},
      [('屁股后推', 'Hips back'), ('前倾停住', 'Hold the lean'), ('夹臀跪直', 'Squeeze up')], t,
      [DRAFT('qua b2'), '改名「跪立髋铰链」→「跪立前倾挺髋」：「髋铰链」是 STYLE 黑名单术语（name 会被念出），英文 hinge 同理改 Hip Drive；全库无重名',
       '节奏按真实带练：一下 4.0 s（后推前倾 2.0 / 停 1.0 / 夹臀顶回 1.0），rep_hold；剂量 2×10 → 3 组 × 10 次（力量动作），休息 45 秒',
       '草稿 cue4 念节奏的句子删掉；cues 4 → 3；cautions 改具体退法',
       'voiceGuide 2 句要领 + p.last_rep，phaseCues none'],
      [],
      reps_guide(t, [R(2, 'form', '背是一块平板，别弓起来', 'Flat back, no rounding', ['cue1', 'commonErrors[0]']),
                     R(5, 'halfway', '屁股离脚后跟远一点', 'Keep your hips off your heels', ['commonErrors[1]']),
                     L(9)], 45))

# 4 ---------------------------------------------------------------------------------------------------------------
t = tr('rep_hold', (1.0, 1.5, 1.5), perSide='each-side-separately', sideSwitchSeconds=10)
write('h-side-lying-neck-lift', ('侧卧侧抬头', 'Side-Lying Neck Lift'),
      ('练脖子侧面的力气，让脖子撑得住头', 'Strengthens the sides of your neck so it holds your head up better.'),
      [('耳朵往上面的肩膀靠，头抬到跟身体一条线', 'Tip your top ear toward your shoulder until your head lines up with your body'),
       ('侧躺，头枕在卷好的毛巾上，从头到脚一条直线。', 'Lie on your side, head on a rolled towel, one straight line from head to feet.'),
       ('脸一直朝前，头只往上侧抬，不往前低也不往后仰。', 'Face stays forward; the head tips straight up, not forward or back.')],
      [('头往前低或往后仰，不是直直往上抬', 'Dipping the chin or tipping the head back instead of lifting straight up.'),
       ('耸起上面的肩膀去够耳朵', 'Shrugging the top shoulder up to meet the ear.'),
       ('头一下砸回毛巾上', 'Dropping your head back onto the towel.')],
      [('脖子发紧就抬低一点，抬到一半也行', 'If your neck feels tight, lift only halfway.'),
       ('手发麻或头晕时，躺平歇一会儿', 'If your arm tingles or you feel dizzy, lie flat and rest.')],
      {'category': 'strength', 'activeMuscles': ['neck'], 'synergistMuscles': ['upper-back'],
       'equipment': ['mat', 'towel'], 'position': 'side-lying', 'difficulty': 1},
      {'mode': 'reps', 'sets': 2, 'reps': 8, 'restSeconds': 30},
      [('侧着抬头', 'Lift your head'), ('停在上面', 'Hold it up'), ('轻轻放回', 'Ease it down')], t,
      [DRAFT('qua b2'), '改名「侧卧颈侧屈抬头」→「侧卧侧抬头」（去「颈侧屈」书面词，全库无重名）',
       '单侧分开做：perSide each-side-separately，换边要翻身 sideSwitchSeconds 10；startingSide right（躺左侧、抬右耳那侧发力，口径 4）',
       '节奏按真实带练：一下 4.0 s（抬 1.0 / 停 1.5 / 放 1.5），小幅动作不照草稿 2-2-2 = 6 s；剂量 2 组 × 每侧 8 次，休息 30 秒',
       '协同肌 trapezius（库内无此码）→ upper-back；草稿 cue4 念节奏的句子删掉；cues 4 → 3',
       'voiceGuide 2 句要领 + p.last_rep，phaseCues none，sideDone p.switch_left', '毛巾卷用 foamRoller 道具代替（spec 注释），文案写「卷好的毛巾」'],
      [],
      reps_guide(t, [R(2, 'form', '脸朝前，头直直往上侧抬', 'Face forward, head tips straight up', ['cue3', 'commonErrors[0]']),
                     R(5, 'halfway', '上面的肩膀别耸去够耳朵', "Don't shrug your shoulder to your ear", ['commonErrors[1]']),
                     L(7)], 30, sides=SIDES_R, side_done=['p.switch_left']),
      unilateral=True, side='right')

# 5 ---------------------------------------------------------------------------------------------------------------
t = {'kind': 'hold', 'leadSeconds': 1, 'perSide': 'each-side-separately', 'source': 'timer'}
write('h-db-waiter-march', ('单手过头托哑铃原地踏步', 'Single-Arm Overhead Dumbbell March'),
      ('练肩膀和腰两侧，一只手举着重量踏步，身子也不歪', 'Works your shoulders and the sides of your waist: one arm holds a weight overhead and your body stays straight as you march.'),
      [('哑铃举在肩膀正上方，胳膊伸直，原地慢慢提膝', 'Dumbbell straight over your shoulder, arm locked, march in place'),
       ('膝盖抬到胯那么高，小腿垂直地面，两腿轮流。', 'Lift each knee to hip height with the shin hanging straight down, legs taking turns.'),
       ('上身别往没拿铃的那边歪，从头顶到脚一条竖线。', "Don't lean away from the weight; stay one vertical line from head to feet.")],
      [('举铃的手肘弯了，哑铃往下掉', 'Bending the elbow so the dumbbell sinks.'),
       ('身体往一边歪着踏步', 'Leaning to one side as you march.'),
       ('哑铃跑到头前面或后面', 'Letting the dumbbell drift in front of or behind your head.')],
      [('先用轻哑铃，胳膊举不直了就放下歇会儿', "Start light; if the arm won't stay straight, put the weight down and rest."),
       ('肩膀举着卡疼，就改成拎在体侧踏步', 'If your shoulder pinches overhead, hold the dumbbell at your side instead.')],
      {'category': 'stability', 'activeMuscles': ['deltoids', 'obliques'], 'synergistMuscles': ['triceps', 'abs', 'hip-flexors'],
       'equipment': ['dumbbell'], 'position': 'standing', 'difficulty': 2},
      {'mode': 'time', 'sets': 2, 'seconds': 30, 'restSeconds': 45},
      [('举铃提膝', 'Lift the knee'), ('膝到胯高', 'Knee to hip'), ('脚轻落地', 'Step down')], t,
      [DRAFT('qua b4'),
       '剂量改计时：草稿 rep_alternate 2×8 → 2 组 × 每侧 30 秒（App 计时）。举铃过头走是 waiter carry 的负重保持类，与已审样板 h-db-farmer-walk（原地走、计时）同口径；动画也是原地踏步，文案写「原地」',
       '单侧 = 举铃的手：unilateral true、startingSide right（spec 右手举铃），perSide each-side-separately，一侧组做完换手；站着原地换手，不加 sideSwitchSeconds',
       'voiceGuide hold：4 s 姿势、13 s 过半、21 s 注意，最后 3 秒倒数', 'coverFrame 60（2.0 s 左膝到顶）：先抬的是左腿，举铃手是右手'],
      ['计时 vs 计次：若想按「每侧 N 步」计次，需改 rep_alternate 并去掉「每侧=举铃手」的含义（两种单侧重叠），请定'],
      hold_guide(30, [S(4, 'posture', '手腕在肩膀正上方，胳膊伸直别弯', 'Wrist over your shoulder, arm straight', ['cue1', 'commonErrors[0]']),
                      S(13, 'halfway', '上身别往另一边歪，头顶往上长', "Don't lean away; grow tall through your head", ['cue3', 'commonErrors[1]']),
                      S(21, 'posture', '哑铃待在头顶正上方，别往前跑', 'Keep the dumbbell over your head, not in front', ['commonErrors[2]'])],
                 {'moreSetsSameSide': ['p.rest', 'sec.45'], 'sideDone': ['p.release', 'p.switch_left'], 'allDone': ['p.release', 'p.nice']},
                 sides={'order': ['right', 'left'], 'perSide': 'each-side-separately', 'note': '一侧（举铃手）全部组做完再换手；站着原地换手，不加换边准备时间'}),
      unilateral=True, side='right')

# 6 ---------------------------------------------------------------------------------------------------------------
t = tr('rep_hold', (2.0, 1.0, 1.5), perSide='each-side-separately', sideSwitchSeconds=10)
write('h-side-plank-reach-through-straight', ('侧桥穿手转体（直臂）', 'Straight-Arm Side Plank Reach-Through'),
      ('练腰两侧和肩膀，转身穿手时身体照样撑得住', 'Works the sides of your waist and your shoulders, holding the side plank while you turn and thread your arm under.'),
      [('胸口转向地面，上面的手从胸口下面穿过去', 'Turn your chest to the floor and thread your top hand under it'),
       ('撑地的手掌在肩膀正下方，胳膊伸直，屁股抬起成一条线。', 'Support hand right under the shoulder, arm straight, hips up in one line.'),
       ('打开时上面的手指向天花板，胸口跟着转向前面。', 'Open back up with the top hand pointing to the ceiling, chest turning to the front.')],
      [('屁股往下掉，身体弯成香蕉', 'Hips sagging so your body bends like a banana.'),
       ('撑地的手跑到肩膀前面', 'Support hand drifting out in front of the shoulder.'),
       ('甩着手穿过去，整个身子跟着晃', 'Swinging the arm through so your whole body wobbles.')],
      [('撑不住就把下面的膝盖跪在垫子上做', "If you can't hold it, drop the bottom knee to the mat."),
       ('撑地的手腕发疼，就改成前臂撑着做', 'If the support wrist hurts, do it on your forearm instead.')],
      {'category': 'strength', 'activeMuscles': ['obliques', 'abs'], 'synergistMuscles': ['deltoids', 'glutes'],
       'equipment': ['mat'], 'position': 'side-lying', 'difficulty': 3},
      {'mode': 'reps', 'sets': 2, 'reps': 6, 'restSeconds': 45},
      [('手往下穿', 'Thread under'), ('穿到最远', 'Reach through'), ('打开指天', 'Open up')], t,
      [DRAFT('qua b4'), '单侧分开做：perSide each-side-separately，换边要翻身 sideSwitchSeconds 10',
       'startingSide 草稿 left（着地侧）→ right：口径 4 侧撑类指发力/动作的手臂，spec 左手撑地、右手穿',
       '节奏按真实带练：一下 4.5 s（穿手 2.0 / 停 1.0 / 打开 1.5），难的动作 4–6 s；草稿 rest 0.5 去掉；剂量 2 组 × 每侧 6 次，休息 45 秒',
       '草稿 cue4、cautions「出现疼痛停下」套话改具体退法；voiceGuide 2 句要领 + p.last_rep，phaseCues none，sideDone p.switch_left'],
      ['startingSide right 指穿手的上侧手臂（右），撑地是左手；若批量把侧撑的「发力」理解为撑地手，改 left'],
      reps_guide(t, [R(2, 'form', '屁股一直抬着，身体别弯成香蕉', 'Hips stay up, no banana shape', ['cue2', 'commonErrors[0]']),
                     R(4, 'halfway', '撑地的手掌压在肩膀正下方', 'Support hand stays under your shoulder', ['cue2', 'commonErrors[1]']),
                     L(5)], 45, sides=SIDES_R, side_done=['p.switch_left']),
      unilateral=True, side='right')

# 7 ---------------------------------------------------------------------------------------------------------------
t = {'kind': 'hold', 'leadSeconds': 1, 'source': 'timer'}
write('h-camel-pose', ('跪姿骆驼式', 'Kneeling Camel Pose'),
      ('打开胸口和大腿前面，把弓着的上背伸展开', 'Opens up your chest and the front of your thighs, and stretches out a hunched upper back.'),
      [('胯先往前推，再抬胸往后仰，手扶脚跟', 'Hips forward first, then lift your chest and reach back for your heels'),
       ('跪直，膝盖和胯同宽，脚尖勾住踩在垫子上，脚跟立起来。', 'Kneel tall, knees hip-width, toes tucked under so your heels stand up.'),
       ('头跟着胸口走，别先把脖子往后甩。', "Your head follows your chest; don't throw your neck back first.")],
      [('屁股往后坐，胯没往前推', 'Sitting the hips back instead of pushing them forward.'),
       ('脖子先往后仰，胸口没打开', 'Dropping the head back before the chest opens.'),
       ('起身时猛一下弹起来', 'Snapping back up all at once.')],
      [('手够不到脚跟，就双手扶在后腰上往后仰', "If you can't reach your heels, keep your hands on your lower back as you lean."),
       ('腰被挤得疼，就少仰一点，把胯再往前送', 'If your lower back feels pinched, lean back less and push the hips further forward.')],
      {'category': 'stretch', 'activeMuscles': ['hip-flexors', 'chest'], 'synergistMuscles': ['quadriceps', 'abs', 'glutes'],
       'equipment': ['mat'], 'position': 'kneeling', 'difficulty': 2},
      {'mode': 'time', 'sets': 2, 'seconds': 30, 'restSeconds': 30},
      [('推胯后仰', 'Lean back'), ('扶住脚跟', 'Hands on heels'), ('胸口带着起', 'Rise chest first')], t,
      [DRAFT('qua b5'),
       '剂量改计时：草稿 rep_hold 4 次 × 9 s（照动画）→ 2 组 × 30 秒（App 计时）。骆驼式真实做法是进入后停住保持（STYLE §1/§5 静态拉伸统一 30 秒），动画的进—停—出只作演示',
       'category mobility → stretch；休息 30 秒',
       'voiceGuide hold：4 s 姿势、13 s 过半、21 s 注意，最后 3 秒倒数'],
      ['若想保留「进出几次」的动态做法，改回 reps（rep_hold，一下约 6 s）'],
      hold_guide(30, [S(4, 'posture', '胯一直往前推，别往后坐', "Keep the hips pushed forward, don't sit back", ['cue1', 'commonErrors[0]']),
                      S(13, 'halfway', '头跟着胸口走，脖子别甩向后面', 'Head follows the chest, neck stays long', ['cue3', 'commonErrors[1]']),
                      S(21, 'safety', '腰挤得疼就少仰一点', 'Pinch in your back? Lean back less', ['cautions[1]'])],
                 {'moreSets': ['p.release', 'p.rest', 'sec.30'], 'allDone': ['p.release', 'p.nice']}))

# 8 ---------------------------------------------------------------------------------------------------------------
t = tr('rep_updown', (2.5, 0.5, 3.0))
write('h-cross-legged-sit-to-stand', ('盘腿坐到站起（不扶手）', 'Cross-Legged Sit to Stand (No Hands)'),
      ('练腿和屁股的力气和身体协调，不用手也能从地上站起来', 'Builds leg and glute strength and coordination so you can get up off the floor without your hands.'),
      [('上身前倾，重心压到脚上，手不碰地直接站起', 'Lean forward, get your weight over your feet, and stand without your hands'),
       ('盘腿坐好，两臂往前平举，整个过程手都举着。', 'Sit cross-legged with both arms reaching forward, and keep them there the whole time.'),
       ('坐回垫子时先蹲低，屁股轻轻落到垫子上再盘回腿。', 'To sit back down, squat low first and let your hips touch down softly before the legs fold.')],
      [('手撑地或撑腿借力', 'Pushing off the floor or your legs with your hands.'),
       ('重心还在屁股上就硬站', 'Trying to stand before your weight is over your feet.'),
       ('坐下时一屁股砸回垫子', 'Dropping onto the mat when you sit back down.')],
      [('站不起来就先扶着椅子练，或者一只手轻撑地', "If you can't get up yet, hold a chair or touch one hand to the floor."),
       ('膝盖拧着疼就别盘腿，改成两脚平放蹲起', 'If your knees feel twisted, uncross the legs and stand up from a flat-footed squat.')],
      {'category': 'strength', 'activeMuscles': ['quadriceps', 'glutes'], 'synergistMuscles': ['hip-flexors', 'adductors', 'abs', 'calves'],
       'equipment': ['mat'], 'position': 'seated', 'difficulty': 3},
      {'mode': 'reps', 'sets': 3, 'reps': 5, 'restSeconds': 60},
      [('前倾站起', 'Lean and rise'), ('站直', 'Stand tall'), ('蹲低坐回', 'Squat and sit')], t,
      [DRAFT('qua b5'),
       '节奏按真实带练：一下 6.0 s（站起 2.5 / 站直 0.5 / 坐回 3.0），不照草稿动画 12 s；顶点 <0.8 s 用 rep_updown；剂量 2×5 → 3 组 × 5 次，休息 60 秒',
       'cues 4 → 3（站起、开始姿势、坐回）；cautions 改具体退法（扶椅、单手撑地、不盘腿）',
       'voiceGuide 2 句要领（第 1、3 下后）+ p.last_rep，phaseCues none'],
      ['coverFrame 102（3.4 s 交叉脚深蹲、手不碰地）比站直帧更能看出「不扶手从地上起」；如要站直帧可用 183（6.1 s）'],
      reps_guide(t, [R(1, 'form', '两臂一直往前举，手别碰地', 'Arms stay forward, hands off the floor', ['cue2', 'commonErrors[0]']),
                     R(3, 'halfway', '重心先到脚上，屁股再离地', 'Weight onto your feet before your hips lift', ['cue1', 'commonErrors[1]']),
                     L(4)], 60))

# 9 ---------------------------------------------------------------------------------------------------------------
t = tr('rep_updown', (3.0, 0.5, 2.5))
write('h-db-cuban-press', ('哑铃古巴推举', 'Dumbbell Cuban Press'),
      ('练肩膀后面和上背，让胳膊往外转、往上举更顺', 'Works the back of your shoulders and upper back so turning the arms out and reaching overhead feel smoother.'),
      [('手肘提到肩高，小臂往上转直，再推过头顶', 'Elbows to shoulder height, turn the forearms up, then press overhead'),
       ('提肘时大臂和地面平行，手肘弯成直角，哑铃垂在手肘下面。', 'As you lift, upper arms level, elbows bent to a right angle, dumbbells hanging below them.'),
       ('转小臂时大臂不动，转到小臂竖直、掌心朝前。', "Upper arms stay put while the forearms turn up until they're vertical, palms forward.")],
      [('提肘时肩膀往上顶到耳朵边', 'Hiking your shoulders up to your ears as you lift.'),
       ('转小臂时手肘往下掉', 'Elbows dropping as the forearms turn.'),
       ('推过头时腰往后仰', 'Arching your lower back as you press overhead.')],
      [('用很轻的哑铃，矿泉水瓶也行', 'Use very light dumbbells; water bottles work too.'),
       ('转小臂时肩膀里面疼，就只转到一半', 'If your shoulder hurts inside as you turn, only turn halfway.')],
      {'category': 'strength', 'activeMuscles': ['deltoids', 'rotator-cuff'], 'synergistMuscles': ['upper-back', 'triceps'],
       'equipment': ['dumbbell'], 'position': 'standing', 'difficulty': 2},
      {'mode': 'reps', 'sets': 3, 'reps': 8, 'restSeconds': 60},
      [('提肘转臂', 'Lift and turn'), ('推过头顶', 'Press overhead'), ('原路放回', 'Reverse it')], t,
      [DRAFT('qua b5'),
       '节奏按真实带练：一下 6.0 s（提肘+转臂+推 3.0 / 顶点 0.5 / 原路放回 2.5），三段式大幅动作取 4–6 s 上沿，不照动画 10 s；顶点 <0.8 s 用 rep_updown；剂量 2×8 → 3 组 × 8 次，休息 60 秒',
       '协同肌 trapezius（库内无此码）→ upper-back；cues 4 → 3',
       'voiceGuide 2 句要领 + p.last_rep，phaseCues none'],
      ['coverFrame 158（5.25 s 头顶伸直顶点，与阿诺德推举样板同口径）；若封面要突出古巴推举特有的「90/90 转臂」可改 108（3.6 s 小臂转到竖直）'],
      reps_guide(t, [R(2, 'form', '转小臂时大臂端平，手肘别掉', 'Upper arms stay level as the forearms turn', ['cue3', 'commonErrors[1]']),
                     R(5, 'halfway', '提肘时肩膀放低，别耸起来', 'Keep your shoulders low as the elbows rise', ['commonErrors[0]']),
                     L(7)], 60))

# 10 --------------------------------------------------------------------------------------------------------------
t = tr('rep_updown', (1.5, 0.5, 1.5), perSide='each-side-separately', sideSwitchSeconds=10)
write('h-side-lying-oblique-v-up', ('侧卧 V 字起', 'Side-Lying Oblique V-Up'),
      ('练腰两侧，侧躺着把上身和双腿一起抬起来', 'Works the sides of your waist by lifting your upper body and both legs together while lying on your side.'),
      [('上身和并拢的双腿一起抬，身体折成一个 V', 'Lift your upper body and both legs together into a V'),
       ('侧躺成一条直线，下面的手平放在胸前垫子上扶着，上面的手顺着身体往脚的方向伸。', 'Lie on your side in one line, bottom hand flat on the mat in front of your chest, top hand reaching along your body toward your feet.'),
       ('两条腿像粘在一起，抬起放下都不分开。', 'Keep your legs glued together the whole way.')],
      [('只抬腿或只抬上身，没有两头一起起', 'Lifting only the legs or only the upper body.'),
       ('两条腿抬着抬着分开了', 'Legs drifting apart as they rise.'),
       ('下面那只手使劲推地，把身体撑起来', 'Pushing hard through the bottom hand to prop yourself up.')],
      [('抬不高没关系，离开垫子一点就够', "It's fine if you only lift a little off the mat."),
       ('腰侧抽筋或腰疼，就只抬腿、上身躺着', 'If your side cramps or your back hurts, lift only the legs and keep your upper body down.')],
      {'category': 'strength', 'activeMuscles': ['obliques'], 'synergistMuscles': ['abductors', 'abs'],
       'equipment': ['mat'], 'position': 'side-lying', 'difficulty': 2},
      {'mode': 'reps', 'sets': 2, 'reps': 10, 'restSeconds': 45},
      [('两头一起抬', 'Lift both ends'), ('折成 V 字', 'Make a V'), ('轻轻放平', 'Lower softly')], t,
      [DRAFT('qua b5'), '改名「侧卧侧屈 V 字起」→「侧卧 V 字起」（去「侧屈」书面词，全库无重名）',
       '单侧分开做：perSide each-side-separately，换边要翻身 sideSwitchSeconds 10；startingSide right（躺左侧、右侧腰发力，口径 4）',
       '节奏按真实带练：一下 3.5 s（抬 1.5 / 停 0.5 / 放 1.5），顶点 <0.8 s 草稿 rep_hold → rep_updown；剂量 2 组 × 每侧 10 次，休息 45 秒',
       'cues 4 → 3；voiceGuide 2 句要领 + p.last_rep，phaseCues none，sideDone p.switch_left'],
      [],
      reps_guide(t, [R(2, 'form', '上身和腿一起离开垫子', 'Upper body and legs rise together', ['cue1', 'commonErrors[0]']),
                     R(5, 'halfway', '两条腿并拢，别分开', 'Legs glued, no gap', ['cue3', 'commonErrors[1]']),
                     L(9)], 45, sides=SIDES_R, side_done=['p.switch_left']),
      unilateral=True, side='right')

# 11 --------------------------------------------------------------------------------------------------------------
t = tr('rep_updown', (2.5, 0.5, 2.5))
write('h-prone-reverse-snow-angel', ('俯卧反向雪天使', 'Prone Reverse Snow Angel'),
      ('练上背和肩胛骨周围，对圆肩、含胸有帮助', 'Works your upper back and the muscles around your shoulder blades; good for rounded shoulders.'),
      [('胳膊伸直贴着垫子上方，从身侧画半圆到头顶', 'Arms straight, sweep a half circle just above the mat from your sides to overhead'),
       ('趴好，胸口和双手一起抬离垫子几厘米，眼睛一直看垫子。', 'Lie face down and lift your chest and hands a few centimetres off the mat, eyes on the mat.'),
       ('原路把胳膊画回身体两侧，再把胸口放回垫子。', 'Sweep the arms back the same way to your sides, then lower your chest.')],
      [('抬头看前面，脖子往后折', 'Looking forward so your neck bends back.'),
       ('胳膊弯了，或者手蹭到垫子', 'Bending the arms or dragging the hands on the mat.'),
       ('胸口抬太高，腰挤得慌', 'Lifting the chest too high so your lower back gets squeezed.')],
      [('胸口离垫子几厘米就够，腰不舒服就只抬手、胸口贴地', 'A few centimetres is plenty; if your back complains, lift only the arms and leave your chest down.'),
       ('胳膊画到头顶时肩膀卡着疼，就只画到 T 字', 'If your shoulders pinch near the top, sweep only to a T.')],
      {'category': 'strength', 'activeMuscles': ['upper-back'], 'synergistMuscles': ['deltoids', 'lower-back'],
       'equipment': ['mat'], 'position': 'prone', 'difficulty': 2},
      {'mode': 'reps', 'sets': 3, 'reps': 8, 'restSeconds': 45},
      [('抬起画弧', 'Lift and sweep'), ('画到头顶', 'Reach overhead'), ('画回放下', 'Sweep back down')], t,
      [DRAFT('qua b6'),
       '节奏按真实带练：一下 5.5 s（抬起+画到头顶 2.5 / 头顶停 0.5 / 画回放下 2.5），大幅动作 4–6 s；顶点 <0.8 s 草稿 rep_hold → rep_updown；草稿 perSide both（非法值）删除；剂量 2×8 → 3 组 × 8 次，休息 45 秒',
       'cues 4 → 3；cautions 改具体退法（只抬手、只画到 T）',
       'voiceGuide 2 句要领 + p.last_rep，phaseCues none'],
      [],
      reps_guide(t, [R(2, 'form', '眼睛看着垫子，脖子别往后折', "Eyes on the mat, don't crank your neck", ['cue2', 'commonErrors[0]']),
                     R(5, 'halfway', '胳膊伸直，手悬在垫子上方别蹭地', 'Arms straight, hands hovering off the mat', ['cue1', 'commonErrors[1]']),
                     L(7)], 45))

# 12 --------------------------------------------------------------------------------------------------------------
t = tr('rep_updown', (1.2, 0.5, 1.8))
write('h-db-upright-row', ('哑铃直立划船', 'Dumbbell Upright Row'),
      ('练肩膀侧面和上背', 'Works the sides of your shoulders and your upper back.'),
      [('手肘带着往外往上拉，哑铃贴着身体上来', 'Lead with your elbows out and up, dumbbells close to your body'),
       ('站直，双手握哑铃垂在大腿前，两手距离和肩同宽。', 'Stand tall with the dumbbells hanging in front of your thighs, hands shoulder-width apart.'),
       ('拉到哑铃在胸口下面，手肘比手稍高、但不超过肩膀。', 'Pull until the dumbbells are just below your chest, elbows a bit higher than your hands but not above your shoulders.')],
      [('手肘抬得比肩膀还高', 'Lifting the elbows above shoulder height.'),
       ('身子往后仰着把哑铃甩上来', 'Leaning back to swing the weights up.'),
       ('手腕往下折，手比手肘还高', 'Bending the wrists so the hands end up higher than the elbows.')],
      [('用轻哑铃，肩膀前面夹着疼就拉低一点', 'Go light, and stop lower if the front of your shoulder pinches.'),
       ('手肘最高到肩膀那么高，别再往上', 'Elbows go no higher than your shoulders.')],
      {'category': 'strength', 'activeMuscles': ['deltoids', 'upper-back'], 'synergistMuscles': ['biceps', 'forearms'],
       'equipment': ['dumbbell'], 'position': 'standing', 'difficulty': 2},
      {'mode': 'reps', 'sets': 3, 'reps': 10, 'restSeconds': 60},
      [('肘带着拉', 'Elbows lead'), ('拉到胸下', 'Pull to chest'), ('放到伸直', 'Lower to straight')], t,
      [DRAFT('qua b7'),
       '节奏按真实带练：一下 3.5 s（上拉 1.2 / 停 0.5 / 放下 1.8），草稿 rest 1.2 s（动画静止段）去掉；顶点 <0.8 s 草稿 rep_hold → rep_updown；剂量 3 组 × 10 次，休息 60 秒',
       '主动肌 trapezius（库内无此码）→ upper-back；cues 4 → 3',
       'voiceGuide 2 句要领 + p.last_rep，phaseCues none'],
      [],
      reps_guide(t, [R(2, 'form', '手肘比手高，别超过肩', 'Elbows above hands, below shoulders', ['cue3', 'commonErrors[0]']),
                     R(5, 'halfway', '别仰身借力甩铃', "No leaning to swing it", ['commonErrors[1]']),
                     L(9)], 60))

# 13 --------------------------------------------------------------------------------------------------------------
t = tr('rep_updown', (1.0, 0.5, 1.5))
write('h-band-overhead-pull-apart', ('弹力带过头拉开', 'Overhead Band Pull-Apart'),
      ('练上背和肩膀后面，帮你把肩膀往后打开', 'Works your upper back and the back of your shoulders, helping open them up.'),
      [('胳膊伸长，把头顶的弹力带往两边拉开', 'Arms long, pull the band apart overhead and out to the sides'),
       ('双手握带举过头顶，两手比肩宽一点，手肘微弯。', 'Hold the band overhead, hands a little wider than your shoulders, elbows soft.'),
       ('胳膊往两边往下打开到手和头一样高，弹力带落到脑后。', 'Open the arms out and down until your hands are at head height and the band sits behind your head.')],
      [('肚子往前挺，肋骨往外翻', 'Pushing your belly forward and flaring your ribs.'),
       ('肩膀往上提，脖子缩进去', 'Hiking your shoulders and losing your neck.'),
       ('让弹力带把胳膊弹回头顶', 'Letting the band snap your arms back overhead.')],
      [('用轻的弹力带，拉不开就把手握宽一点', "Use a light band; if you can't pull it apart, grip it wider."),
       ('胳膊举过头就疼，就改成在胸前拉开', 'If raising your arms overhead hurts, do the pull-apart in front of your chest.')],
      {'category': 'strength', 'activeMuscles': ['upper-back', 'deltoids'], 'synergistMuscles': ['rotator-cuff', 'lats'],
       'equipment': ['resistance-band'], 'position': 'standing', 'difficulty': 1},
      {'mode': 'reps', 'sets': 3, 'reps': 12, 'restSeconds': 45},
      [('往两边拉开', 'Pull apart'), ('手到头高', 'Hands to head height'), ('回到头顶', 'Back overhead')], t,
      [DRAFT('qua b8'),
       '节奏按真实带练：一下 3.0 s（拉开 1.0 / 停 0.5 / 回头顶 1.5），轻阻力小动作；草稿 rest 1.2 s（动画静止段）去掉；顶点 <0.8 s 草稿 rep_hold → rep_updown；剂量 3 组 × 12 次，休息 45 秒',
       'cues 4 → 3；voiceGuide 2 句要领 + p.last_rep，phaseCues none（一下 3 s，讲解句控制在 2 s 内）'],
      [],
      reps_guide(t, [R(2, 'form', '肋骨收住，肚子别挺', 'Ribs down, belly in', ['commonErrors[0]']),
                     R(6, 'halfway', '脖子拉长，肩膀压低', 'Long neck, shoulders low', ['commonErrors[1]']),
                     L(11)], 45))

# 14 --------------------------------------------------------------------------------------------------------------
t = tr('rep_updown', (1.2, 0.5, 1.8))
write('h-band-bent-over-row', ('踩带俯身双臂划船', 'Bent-Over Band Row (Band Under Feet)'),
      ('只用一根弹力带练背：踩住带子、俯身把两头拉向肋骨', 'Works your back with just a band: stand on it, lean forward and row both ends to your ribs.'),
      [('手肘贴着身体往后拉，双手拉到肋骨旁', 'Drive your elbows back along your sides, hands to your ribs'),
       ('两脚踩住弹力带中间，膝盖微弯，屁股往后坐、上身往前倒到约 45 度，后背平得像桌面。', 'Stand on the middle of the band, knees soft, sit your hips back and tip forward to about 45 degrees with a flat back.'),
       ('拉完让胳膊顺着弹力带伸直，别让带子把手拽下去。', 'Let the arms straighten with the band without letting it yank your hands down.')],
      [('脚没踩稳，弹力带从脚底滑出来', 'Band slipping out from under your feet.'),
       ('弓背或抬头看前面', 'Rounding your back or looking up ahead.'),
       ('让弹力带把胳膊弹回去', 'Letting the band snap your arms back down.')],
      [('先看看弹力带有没有裂口，两脚踩实再拉', 'Check the band for nicks and plant both feet before you pull.'),
       ('俯身时腰酸，就站高一点、上身少倒一些', 'If your lower back aches, stand a bit taller and lean less.')],
      {'category': 'strength', 'activeMuscles': ['lats', 'upper-back'], 'synergistMuscles': ['biceps', 'forearms', 'lower-back'],
       'equipment': ['resistance-band'], 'position': 'standing', 'difficulty': 2},
      {'mode': 'reps', 'sets': 3, 'reps': 12, 'restSeconds': 60},
      [('往后拉肘', 'Row back'), ('拉到肋旁', 'Hands to ribs'), ('顺着伸直', 'Arms long')], t,
      [DRAFT('qua b8'),
       '节奏按真实带练：一下 3.5 s（上拉 1.2 / 停 0.5 / 放回 1.8），草稿 rest 1.4 s（动画静止段）去掉；顶点 <0.8 s 草稿 rep_hold → rep_updown；剂量 3 组 × 12 次，休息 60 秒',
       '去掉「屈髋」「躯干」术语，改「屁股往后坐、上身往前倒」；cues 4 → 3',
       'voiceGuide 2 句要领 + p.last_rep，phaseCues none'],
      [],
      reps_guide(t, [R(2, 'form', '眼睛看地，背别弓', 'Eyes down, back flat', ['cue2', 'commonErrors[1]']),
                     R(6, 'halfway', '手肘贴着身体往后走', 'Elbows brush your sides', ['cue1']),
                     L(11)], 60))

print('ok')
