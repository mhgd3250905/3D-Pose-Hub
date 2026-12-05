#!/usr/bin/env python3
"""fitness-meta-r1 batch D (Anti b7-b9, 11 actions): write catalog/production/v3-text/<id>.json (full STYLE r3 rewrite of the Anti drafts)."""
import json
from pathlib import Path
REPO = Path(__file__).resolve().parents[2]
B = lambda zh, en: {'zh': zh, 'en': en}
def cue(i, zh, en, primary=False): return {'id': f'cue{i}', 'primary': primary, 'text': B(zh, en)}
def line(after, role, zh, en, frm): return {'afterRep': after, 'role': role, 'zh': zh, 'en': en, 'from': frm}
SPEECH = {'zhCharsPerSecond': 4, 'enWordsPerSecond': 2.5}
SIDE_NOTE = '一侧全部组做完再换边'

def build(aid, name, purpose, cues, errors, cautions, tags, dose, phases, tr, reminders, changes, flags,
          unilateral=False, start=None, perSide=None, switch=None):
    phs = [{'id': k, 'seconds': v} for k, v in tr['phases']]
    training = {'kind': tr['kind'], 'leadSeconds': 1, 'phases': phs}
    if perSide: training['perSide'] = perSide
    if perSide == 'alternate': training['repUnit'] = 'left+right'
    if switch: training['sideSwitchSeconds'] = switch
    training['source'] = 'real-tempo r3'
    one = round(sum(v for _, v in tr['phases']) * (2 if perSide == 'alternate' else 1), 2)
    vg = {'format': 'pose-hub-voice-guide@1', 'status': 'script-only', 'mode': 'reps', 'speechRate': SPEECH,
          'sharedVocabulary': 'catalog/voice-v2/script.json#common', 'repSeconds': one}
    if perSide == 'alternate': vg['repUnit'] = 'left+right'
    vg.update({'phaseCues': 'none', 'count': {'key': 'n.{rep}', 'at': 'rep-end'},
               'reminders': reminders + [{'afterRep': dose['reps'] - 1, 'key': 'p.last_rep'}]})
    if start == 'right': vg['before'] = ['p.right_first']
    after = {'moreSets': ['p.rest', f"sec.{dose['restSeconds']}"], 'allDone': ['p.nice']}
    if perSide == 'each-side-separately':
        after['sideDone'] = ['p.switch_left' if start == 'right' else 'p.switch_right']
    vg['afterSet'] = after
    if perSide == 'each-side-separately':
        vg['sides'] = {'order': [start, 'left' if start == 'right' else 'right'], 'perSide': perSide,
                       'note': SIDE_NOTE + ('；换边准备 10 秒（training.sideSwitchSeconds，App 未接入）' if switch else '')}
    t = {'format': 'pose-hub-action-text@1', 'id': aid, 'reviewStatus': 'ai-reviewed-r3-needs-user-review',
         'sources': [f'drill-anim/specs/{aid}.js'], 'name': B(*name), 'purpose': B(*purpose),
         'cues': [cue(i + 1, *c, primary=(i == 0)) for i, c in enumerate(cues)],
         'commonErrors': [B(*x) for x in errors], 'cautions': [B(*x) for x in cautions], 'tags': tags,
         'unilateral': unilateral}
    if unilateral: t['startingSide'] = start
    t.update({'defaultDose': dose, 'phases': {k: B(*v) for k, v in zip(('start', 'peak', 'end'), phases)},
              'training': training,
              'review': {'r3': {'changes': ['fitness-meta-r1 批次 D（qua，2026-12-05）：Anti 草稿书面腔重，按 STYLE r3 + §8 + §9 全部重写'] + changes + [f"ai-tags 已建（catalog/ai-tags/actions/{aid}.json），difficulty {tags['difficulty']} 两边同值；未登记 candidates/index/production family"],
                                'flags': flags}},
              'voiceGuide': vg})
    (REPO / f'catalog/production/v3-text/{aid}.json').write_text(json.dumps(t, ensure_ascii=False, indent=1) + '\n', 'utf-8')
    print(aid, one)

def tags(cat, act, syn, eq, pos, diff): return {'category': cat, 'activeMuscles': act, 'synergistMuscles': syn, 'equipment': eq, 'position': pos, 'difficulty': diff}
R = lambda n, rest, sets=3: {'mode': 'reps', 'sets': sets, 'reps': n, 'restSeconds': rest}
SPEC_FLAG = 'spec 取自 origin/antigravity/fitness-b9-anti @e3b1ff3f（Anti 正在退修本动作）：spec 可能随退修更新，若更新需重跑 definition/语音'

build('h-chest-slide-isolation', ('站姿胸腔左右平移', 'Standing Rib-Cage Side Slide'),
 ('活动腰两侧和肋骨，让胸口能左右平着滑，胯不跟着跑', 'Loosens your sides and ribs so your chest can slide left and right while your hips stay put.'),
 [('胯和腿钉住不动，只让胸口往一侧平着滑', 'Hips stay still; slide only your chest sideways'),
  ('两臂侧平举、掌心朝下，像有根线把胸口往旁边拉，两边肩膀一样高。', 'Arms out to the sides, palms down. Picture a string pulling your chest sideways, shoulders level.'),
  ('往一边滑过去，再滑到另一边，两边各滑一趟算 1 次。', 'Slide to one side, then the other; one trip each way counts as one.')],
 [('胯跟着往两边甩，变成扭屁股', 'Hips swinging side to side, turning it into a hip wiggle.'),
  ('上身往一侧歪，一边肩膀掉下去，成了侧弯', 'Leaning over so one shoulder drops, which makes it a side bend.')],
 [('胯老跟着动时，双手叉腰按住胯骨再滑', 'If your hips keep moving, put your hands on them to pin them.'),
  ('腰侧发紧时滑小一点，别硬推', 'If your side feels pinched, slide a little less.')],
 tags('mobility', ['obliques'], ['abs'], [], 'standing', 1), R(8, 30, 2),
 [('胸口滑出', 'Slide out'), ('滑到最远', 'Farthest point'), ('滑回中间', 'Back to center')],
 {'kind': 'rep_alternate', 'phases': [('go', 1.0), ('hold', 0.5), ('back', 1.0)]},
 [line(2, 'form', '胯骨像钉在原地，只有胸口在滑', 'Hips pinned in place, only the chest slides', ['cue1', 'commonErrors[0]']),
  line(5, 'halfway', '两边肩膀一样高，别歪成侧弯', 'Shoulders stay level, no leaning over', ['cue2', 'commonErrors[1]'])],
 ['左右平移按次数（口径 7）：rep_alternate，一侧一下 2.5 s（滑出 1.0 / 停 0.5 / 回中 1.0，简单小幅），左右各一趟计 1 次 = 5.0 s；Anti 6 s/侧重算',
  'unilateral true、startingSide left（spec 0.2–1.85 s 胸口先往 +X 即身体左侧滑）；剂量 2 组 × 每侧 8 次，休 30 s',
  '肌群 obliques + abs，去掉 deltoids（手臂只是侧平举摆位）；tags.scenes 移到 ai-tags'],
 [], unilateral=True, start='left', perSide='alternate')

build('h-chair-lateral-leg-swing', ('扶椅左右摆腿', 'Chair-Supported Lateral Leg Swing'),
 ('让胯两侧和大腿内侧活动开，练腿前热身正合适', 'Loosens the outer hips and inner thighs; a good warm-up before leg work.'),
 [('摆动腿伸直，像钟摆一样往外甩再往里扫', 'Keep the swinging leg straight, like a pendulum out and across'),
  ('一只手扶椅背，另一只手叉腰，站着那只脚整个脚掌踩实。', 'One hand on the chair back, the other on your hip; standing foot flat on the floor.'),
  ('往里扫时从站着那条腿前面过，别踢到小腿；外甩一次加里扫一次算 1 次。', 'Sweep across in front of the standing leg without clipping your shin; out plus across counts as one.')],
 [('上身跟着腿往两边歪，好让腿甩得更高', 'Torso tipping side to side so the leg can swing higher.'),
  ('摆动腿膝盖弯了，变成踢小腿', 'Bending the swinging knee so it turns into a kick.')],
 [('站不稳时两只手都扶椅背，腿甩低一点', 'If you feel unsteady, hold the chair with both hands and swing lower.'),
  ('胯外侧有夹痛感时往外少甩一点', 'If the outside of your hip pinches, swing out less.')],
 tags('mobility', ['abductors', 'adductors'], ['glutes'], ['chair'], 'standing', 1), R(10, 20, 2),
 [('往外甩', 'Swing out'), ('往里扫', 'Sweep across'), ('腿回中间', 'Leg to center')],
 {'kind': 'rep_cycle', 'phases': [('go', 1.2), ('back', 1.3)]},
 [line(3, 'form', '上身别跟着歪', 'Torso stays upright', ['commonErrors[0]']),
  line(6, 'halfway', '膝盖一直伸直', 'Knee stays straight', ['cue1', 'commonErrors[1]'])],
 ['摆腿真实是连续钟摆不停顿 → rep_cycle，一下 2.5 s（外甩 1.2 / 里扫 1.3），不照动画 6 s（Anti 2.0/1.0/3.0 重算）',
  '单侧分开做：each-side-separately、startingSide right（spec 右腿摆、左手扶椅）；剂量 2 组 × 每侧 10 次，休 20 s',
  '换边只需转身换手扶椅，按站姿原地换腿处理，不加 sideSwitchSeconds',
  '肌群 hip-abductors 改用库内码 abductors；一下 2.5 s，讲解句压到 6 字以内（≤ repSeconds−1）'],
 ['查重（开哥 10:43 同一动作只留一条）：与 t-wall-leg-arc-swing 面墙画弧摆腿（面墙双手扶、直腿高位新月弧）和 h-wall-leg-swing-fb 扶墙前后摆腿（前后方向）相近但不同：本条扶椅单手、低位左右钟摆，照常做', '换边要转身改用另一只手扶椅，若认为算「重新摆姿势」可加 sideSwitchSeconds 10'],
 unilateral=True, start='right', perSide='each-side-separately')

build('h-half-kneeling-hip-rock', ('半跪前后摇胯', 'Half-Kneeling Hip Rock'),
 ('拉开跪着那条腿的胯前面和大腿前面，久坐后胯前发紧时做正好', 'Opens the front of the hip and thigh on the kneeling side; great after a long day of sitting.'),
 [('夹紧后侧屁股，把胯平着往前送', 'Squeeze the back-side glute and glide your hips forward'),
  ('后膝跪在垫子上，前脚整个踩实，双手叉腰，上身一直竖直。', 'Back knee on the mat, front foot flat, hands on hips, chest tall the whole time.'),
  ('往前送到大腿前面有拉扯感，停一小会儿，再平着往后收。', 'Glide forward until the front of the thigh feels a pull, pause briefly, then glide back.')],
 [('腰往前挺、肚子往前凸，拉到的是腰不是胯', 'Arching the lower back and pushing the belly out, so the stretch lands in your back, not your hip.'),
  ('前膝往里倒，或者跑到脚尖前面很远', 'Front knee caving in or drifting far past the toes.')],
 [('跪着的膝盖硌得疼时，膝下多垫一层毛巾', 'If the kneeling knee hurts, fold a towel under it.'),
  ('腰后面发紧时往前少送一点，屁股夹得更紧', 'If your lower back tightens, glide less and squeeze the glute harder.')],
 tags('stretch', ['hip-flexors', 'quadriceps'], ['glutes'], ['mat'], 'half-kneeling', 1), R(8, 30, 2),
 [('胯往前送', 'Glide forward'), ('拉开停住', 'Feel the pull'), ('平着后收', 'Glide back')],
 {'kind': 'rep_hold', 'phases': [('go', 1.2), ('hold', 1.0), ('back', 1.2)]},
 [line(2, 'form', '上身竖直，腰别往前挺', "Chest tall, don't arch your back", ['cue2', 'commonErrors[0]']),
  line(5, 'halfway', '后侧屁股一直夹紧', 'Keep the back-side glute squeezed', ['cue1'])],
 ['改名「半跪髋前推摇」→「半跪前后摇胯」：原名「髋前推摇」念着拗口，新名已与 main + 全部远端分支 v3-text 查重无重名',
  '动态拉伸按次数：rep_hold，一下 3.4 s（前送 1.2 / 停 1.0 / 后收 1.2），Anti 6 s 重算',
  '单侧分开做：each-side-separately、startingSide right（spec 右膝跪地、拉右侧胯前）；跪姿换腿要重新摆 → sideSwitchSeconds 10；剂量 2 组 × 每侧 8 次，休 30 s'],
 ['查重（开哥 10:43 同一动作只留一条）：与 s-kneel-hipflex 半跪髋前侧拉伸同一跪姿，但旧条是静态保持 30 s、本条是胯前后摇的动态次数，判为不同动作照常做；若认为同一个请改为留旧删本条'], unilateral=True, start='right', perSide='each-side-separately', switch=10)

build('h-supine-toe-reach-crunch', ('仰卧直腿触脚尖卷腹', 'Supine Toe Reach Crunch'),
 ('双腿竖直举着做卷腹，专门练肚子上半段', 'A crunch with your legs straight up that zeroes in on your upper abs.'),
 [('肚子发力把肩胛骨卷离垫子，手去够脚尖', 'Curl your shoulder blades off the mat and reach for your toes'),
  ('双腿并拢竖直朝天，膝盖伸直，整组都别让腿往下倒。', "Legs together and pointing at the ceiling, knees straight; don't let them drift down."),
  ('下巴和胸口留一拳距离，靠肚子卷起来，别拿脖子往前探。', "Keep a fist of space under your chin; curl with your abs, don't crane your neck.")],
 [('只是手臂往上甩，肩胛骨根本没离开垫子', 'Just flinging the arms up while the shoulder blades never leave the mat.'),
  ('腿越做越往脸这边倒，变成腿在帮忙', 'Legs tipping toward your face so they start doing the work.')],
 [('脖子发酸时一只手托住后脑，另一只手去够', 'If your neck gets sore, cradle your head with one hand and reach with the other.'),
  ('大腿后面太紧伸不直时，膝盖微弯也可以', 'If tight hamstrings stop your knees straightening, a slight bend is fine.')],
 tags('strength', ['abs'], ['hip-flexors'], ['mat'], 'supine', 2), R(12, 45),
 [('卷起够脚', 'Curl and reach'), ('肚子挤紧', 'Squeeze'), ('肩背躺平', 'Lie flat')],
 {'kind': 'rep_hold', 'phases': [('go', 1.2), ('hold', 0.8), ('back', 1.5)]},
 [line(3, 'form', '肩胛骨要卷离垫子', 'Shoulder blades leave the mat', ['cue1', 'commonErrors[0]']),
  line(7, 'halfway', '双腿一直竖直朝天', 'Legs stay pointing at the ceiling', ['cue2', 'commonErrors[1]'])],
 ['节奏按真实带练：rep_hold 一下 3.5 s（卷起 1.2 / 顶点挤 0.8 / 躺下 1.5），Anti 6 s 重算',
  '剂量 3 组 × 12 次，休息 30 → 45 s（力量组口径 45–60 s）；spec 取 origin/antigravity/fitness-b9-anti 最新 44d0b9c5 复修版'],
 ['查重（开哥 10:43 同一动作只留一条）：与 h-crunch 卷腹相近：本条双腿竖直举起、手够脚尖，判为不同动作'])

build('h-plank-alternating-arm-reach', ('直臂平板交替前伸手', 'High Plank Alternating Arm Reach'),
 ('练肚子和肩膀，一只手离地时身子照样不歪不转', 'Builds abs and shoulders by keeping your body square while one hand leaves the floor.'),
 [('一只手伸向前方时，屁股和肩膀都别转', 'Reach one arm forward without letting hips or shoulders turn'),
  ('双脚比肩稍宽，从头到脚跟一条直线，屁股别翘也别塌。', 'Feet a bit wider than your shoulders; head to heels in one line, hips neither up nor sagging.'),
  ('两只手轮流伸，各伸出去一回才记 1 次。', 'Hands take turns; it counts as one once each hand has reached.')],
 [('伸手时屁股往一边晃，或者翘高', 'Hips swaying to one side or popping up as you reach.'),
  ('撑地那只手的手肘弯了，肩膀往下沉', 'The support elbow bending and the shoulder sinking.')],
 [('做不满时膝盖跪地，用跪姿平板来伸手', "If you can't finish, drop your knees and reach from a kneeling plank."),
  ('手腕疼时握拳撑地，让手腕立直', 'If your wrists hurt, make fists so your wrists stay straight.')],
 tags('strength', ['abs', 'deltoids'], ['obliques', 'triceps'], ['mat'], 'plank', 2), R(8, 45),
 [('伸手向前', 'Reach forward'), ('伸直别晃', 'Stay square'), ('手落回地', 'Hand down')],
 {'kind': 'rep_alternate', 'phases': [('go', 1.0), ('hold', 1.0), ('back', 1.0)]},
 [line(2, 'form', '伸手的时候，屁股像顶着一碗水别洒', 'Keep your hips level, like balancing a bowl of water', ['cue1', 'commonErrors[0]']),
  line(5, 'halfway', '撑地那条胳膊伸直，把地往下推', 'Keep the support arm straight and push the floor away', ['commonErrors[1]'])],
 ['左右手轮流 → rep_alternate（Anti 写 rep_hold 且缺 perSide）：一侧一下 3.0 s（伸 1.0 / 停 1.0 / 收 1.0），左右各一次计 1 次 = 6.0 s',
  'startingSide left（spec 0.2–2.8 s 左手先伸）；剂量 3 组 × 每侧 8 次，休 45 s；spec 取 Anti 最新 44d0b9c5 复修版'],
 ['查重（开哥 10:43 同一动作只留一条）：与 h-quadruped-alternating-arm-reach 四点支撑交替前伸臂（跪撑）相近：本条直臂平板、膝盖离地，判为不同（进阶版）'], unilateral=True, start='left', perSide='alternate')

build('h-sumo-shoulder-twist', ('马步压肩扭转', 'Sumo Squat Shoulder Twist'),
 ('马步开胯，同时让上背左右转开，练腿前热身很好用', 'Opens the hips in a wide squat while turning the upper back side to side; a great warm-up.'),
 [('手撑大腿，一侧肩膀往前下压，上背转过去', 'Hands on thighs, press one shoulder forward and turn your upper back'),
  ('双脚比肩宽很多、脚尖朝外，蹲到大腿接近水平，扭的时候屁股高度不变。', 'Feet very wide, toes out, sink until thighs are nearly level; hips stay at the same height as you turn.'),
  ('两边肩膀轮流压，这边压完那边也压一回，才算 1 次。', 'Shoulders take turns; one press on each side makes one.')],
 [('一扭身子屁股就站高了', 'Standing up out of the squat every time you twist.'),
  ('膝盖往里倒，没对着脚尖', 'Knees caving in instead of tracking over the toes.')],
 [('大腿内侧拉得太紧时站高一点、两脚收窄一点', 'If your inner thighs feel too tight, stand a bit higher and bring your feet in.'),
  ('膝盖不舒服时蹲浅一些，手撑的位置往上挪', 'If your knees complain, squat shallower and move your hands higher up your thighs.')],
 tags('mobility', ['adductors', 'obliques'], ['quadriceps', 'glutes'], [], 'standing', 2), R(8, 30, 2),
 [('压肩转身', 'Press and turn'), ('转到有感觉', 'Feel the twist'), ('转回正面', 'Face forward')],
 {'kind': 'rep_alternate', 'phases': [('go', 1.2), ('hold', 0.8), ('back', 1.0)]},
 [line(2, 'form', '扭的时候屁股高度别变，一直蹲着', 'Hips stay low the whole time you twist', ['cue2', 'commonErrors[0]']),
  line(5, 'halfway', '膝盖对着脚尖，别往里倒', 'Knees track over your toes, not inward', ['commonErrors[1]'])],
 ['spec 用复修版 origin/antigravity/fitness-b9-anti @e3b1ff3f（6.5 s / 195 帧，首尾补 0.5 s 中立）',
  '左右轮流 → rep_alternate：一侧一下 3.0 s（压肩转 1.2 / 停 0.8 / 转回 1.0），左右各一次计 1 次 = 6.0 s；startingSide left（spec 0.5–3.1 s 先压左肩）',
  '剂量 2 组 × 每侧 8 次，休 30 s；文案用「开胯」',
  'difficulty 1 → 2：整组要一直蹲住宽马步（约 50 s），需要一点腿部力量和大腿内侧柔韧',
  '器械去掉 mat（站姿不需要垫子）；协同肌 deltoids 换 glutes（肩只是压，不发力推举）'],
 [], unilateral=True, start='left', perSide='alternate')

build('h-bear-bird-dog', ('熊式悬膝鸟狗', 'Bear Plank Bird Dog'),
 ('膝盖悬空做鸟狗，比普通鸟狗更练肚子、屁股和肩膀', 'A bird dog with your knees hovering, much harder on your abs, glutes and shoulders than the regular one.'),
 [('膝盖离地悬着，伸一只手和另一侧的腿', 'Knees hover; reach one arm and the opposite leg'),
  ('双手在肩膀下面、膝盖在胯下面，膝盖只离地一点点，背平得能放一杯水。', 'Hands under shoulders, knees under hips and just off the floor; back flat enough to balance a cup.'),
  ('一只手配另一侧的腿，两组手脚各伸一回记 1 次；撑地那侧的膝盖整组都不落地。', 'One arm with the opposite leg; once both pairs have reached, that is one. The support knee never touches down.')],
 [('伸腿时屁股往一边翻，腿踢得比屁股还高', 'Hips rolling open and the leg kicking higher than your butt.'),
  ('撑地那侧的膝盖落到垫子上歇着', 'Letting the support knee drop to the mat for a rest.')],
 [('做不满时膝盖跪地，先做普通鸟狗', "If you can't finish, put your knees down and do a regular bird dog."),
  ('手腕吃不住劲时，手指张开抓地分担一下', 'If your wrists complain, spread your fingers and grip the floor to share the load.')],
 tags('strength', ['abs', 'glutes'], ['quadriceps', 'deltoids', 'lower-back'], ['mat'], 'quadruped', 3), R(6, 45),
 [('伸手蹬腿', 'Reach out'), ('身子放平', 'Stay flat'), ('手脚收回', 'Tuck back in')],
 {'kind': 'rep_alternate', 'phases': [('go', 1.2), ('hold', 1.0), ('back', 1.2)]},
 [line(2, 'form', '腿往后蹬到和屁股一样高就够，别往上踢', 'Kick back only to hip height, not higher', ['commonErrors[0]']),
  line(4, 'halfway', '撑地那侧膝盖一直悬着，别落到垫子上', 'The support knee keeps hovering, never resting on the mat', ['cue3', 'commonErrors[1]'])],
 ['改名「熊式悬膝对侧伸展」→「熊式悬膝鸟狗」：「对侧伸展」书面，鸟狗是常用叫法；已与 main + 全部远端分支查重（库内有「鸟狗式」，不重名）',
  '左右轮流 → rep_alternate（Anti 写 rep_hold 且缺 perSide）：一侧一下 3.4 s（伸 1.2 / 停 1.0 / 收 1.2），左右各一次计 1 次 = 6.8 s',
  'startingSide left：spec 0.2–2.8 s 左手 + 右腿先伸，按先伸的手臂记；剂量 3 组 × 每侧 6 次，休 45 s',
  '肌群 erectors 改用库内码 lower-back'],
 ['startingSide 按先伸的手臂（左手）记；若约定按伸出的腿记应为 right', '查重（开哥 10:43 同一动作只留一条）：与 w-bird-dog 鸟狗式（膝盖跪地）相近：本条膝盖悬空熊式支撑，判为不同（进阶版）'],
 unilateral=True, start='left', perSide='alternate')

build('h-skater-squat', ('滑冰者单腿蹲', 'Skater Squat'),
 ('单腿往下蹲，练大腿前面和屁股，也练单腿站得稳', 'A one-leg squat that builds your thighs and butt and one-leg balance.'),
 [('屁股往后坐，后腿膝盖往地面轻轻靠', 'Sit your hips back and let the back knee drift toward the floor'),
  ('后腿弯着悬在身后，双手往前伸到肩高，帮你配重。', 'Bend the back leg behind you and reach your arms forward to shoulder height as a counterweight.'),
  ('站着那只脚整个脚掌踩实，蹲到最低停一下，用脚后跟蹬起来。', 'Keep the whole standing foot down; pause at the bottom and drive up through the heel.')],
 [('站着那条腿的膝盖往里倒', 'Standing knee caving in.'),
  ('后腿膝盖砸到地上借力弹起来', 'Dropping the back knee onto the floor and bouncing off it.')],
 [('做不满就一只手扶椅背，或者只蹲一半', "If you can't finish, hold a chair back or squat halfway."),
  ('膝盖前面疼时蹲浅一点，屁股多往后坐', 'If the front of your knee hurts, squat shallower and sit back more.')],
 tags('strength', ['quadriceps', 'glutes'], ['hamstrings', 'abs'], [], 'standing', 3), R(6, 60),
 [('屁股后坐', 'Sit back'), ('蹲到最低', 'Bottom'), ('蹬地站起', 'Drive up')],
 {'kind': 'rep_updown', 'phases': [('go', 2.2), ('hold', 0.6), ('back', 1.4)]},
 [line(2, 'form', '站着的膝盖对着脚尖', 'Standing knee points over your toes', ['commonErrors[0]']),
  line(4, 'halfway', '后腿膝盖轻轻靠近地面，别砸', 'Back knee drifts down softly, no bouncing', ['cue1', 'commonErrors[1]'])],
 ['节奏按真实带练：rep_updown 一下 4.2 s（下蹲 2.2 / 底部 0.6 / 站起 1.4，单腿大幅），Anti rep_hold 6 s 重算',
  '单侧分开做：each-side-separately、startingSide left（spec 左脚站、右腿悬后）；站姿原地换腿不加 sideSwitchSeconds；剂量 3 组 × 每侧 6 次，休 60 s',
  '器械去掉 mat（spec 后膝不着地，垫子可选，写进 ai-tags optionalEquipment）'],
 ['查重（开哥 10:43 同一动作只留一条）：与 h-shrimp-squat 虾式单腿蹲（origin/qua/fitness-b3，手握后脚背）相近：本条后脚不握、双手前伸配重，判为不同动作'], unilateral=True, start='left', perSide='each-side-separately')

build('h-bowler-squat', ('保龄球手单腿蹲', 'Bowler Squat'),
 ('单腿蹲加斜着够地，专练屁股外侧和单腿站稳', 'A one-leg squat with a cross-body reach that works the side of your butt and one-leg balance.'),
 [('后腿往斜后方划，另一侧手去够站腿脚外侧', 'Sweep the back leg diagonally behind; the opposite hand reaches past the standing foot'),
  ('像打保龄球出手那样，屁股往后坐、上身往前倒，后背是平的。', 'Like rolling a bowling ball: hips back, chest forward, back flat.'),
  ('后脚整组悬空不着地，站着那只脚踩实，夹紧屁股站直。', 'The back foot never touches down; standing foot flat, squeeze your butt to stand tall.')],
 [('站腿膝盖跟着往里倒，胯往外顶', 'Standing knee caving in and the hip jutting out to the side.'),
  ('弯腰去够，背拱得像虾米', 'Rounding your back to reach instead of sitting the hips back.')],
 [('站不稳就一只手扶墙或椅背，够得浅一点', "If you're wobbly, hold a wall or chair back and don't reach as far."),
  ('腰后面发紧时少往前倒，手够到小腿就行', 'If your lower back tightens, lean less and reach only to the shin.')],
 tags('strength', ['glutes', 'abductors'], ['quadriceps', 'hamstrings'], [], 'standing', 3), R(6, 60),
 [('后腿斜划', 'Sweep back'), ('伸手够地', 'Reach down'), ('站直收腿', 'Stand tall')],
 {'kind': 'rep_updown', 'phases': [('go', 2.2), ('hold', 0.6), ('back', 1.4)]},
 [line(2, 'form', '屁股往后坐，背是平的', 'Hips back and your back flat', ['cue2', 'commonErrors[1]']),
  line(4, 'halfway', '站腿膝盖别往里倒', "Standing knee doesn't cave in", ['commonErrors[0]'])],
 ['节奏按真实带练：rep_updown 一下 4.2 s（下蹲够地 2.2 / 底部 0.6 / 站起 1.4），Anti rep_hold 6 s 重算',
  '单侧分开做：each-side-separately、startingSide left（spec 左腿站、右腿斜后划）；站姿原地换腿不加 sideSwitchSeconds；剂量 3 组 × 每侧 6 次，休 60 s',
  '肌群 hip-abductors 改用库内码 abductors；器械去掉 mat（站姿、后脚悬空）'],
 [SPEC_FLAG], unilateral=True, start='left', perSide='each-side-separately')

build('h-chair-sissy-squat', ('扶椅西西深蹲', 'Chair-Supported Sissy Squat'),
 ('膝盖往前、身子往后倒，把劲全压在大腿前面', 'Knees travel forward while you lean back, loading the front of your thighs hard.'),
 [('踮起脚，膝盖往前顶，肩到膝盖一条线往后倒', 'On your toes, knees forward, lean back in one line'),
  ('一只手轻扶椅背帮着平衡，别拽着椅子借力。', "Rest one hand lightly on the chair back for balance; don't haul on it."),
  ('屁股夹紧别往后坐，肩、胯、膝像一块木板一起往后倒。', "Squeeze your butt so it doesn't sit back; shoulders, hips and knees tip back together like a board.")],
 [('屁股往后坐，做成了普通深蹲', 'Sitting the hips back so it turns into a regular squat.'),
  ('脚后跟落地，膝盖顶不出去', "Heels dropping so the knees can't travel forward.")],
 [('做不满就往后倒少一点，蹲浅些', "If you can't finish, lean back less and stay shallower."),
  ('膝盖前面发疼时别硬做，换成普通深蹲', 'If the front of your knee feels sore, switch to a regular squat.')],
 tags('strength', ['quadriceps'], ['abs', 'calves'], ['chair'], 'standing', 3), R(8, 60),
 [('膝盖前顶', 'Knees forward'), ('倒到最低', 'Lowest point'), ('推地站直', 'Rise tall')],
 {'kind': 'rep_updown', 'phases': [('go', 2.2), ('hold', 0.6), ('back', 1.4)]},
 [line(2, 'form', '屁股夹紧，别往后坐', "Squeeze your butt, don't sit back", ['cue3', 'commonErrors[0]']),
  line(5, 'halfway', '脚后跟一直踮着', 'Heels stay up the whole set', ['cue1', 'commonErrors[1]'])],
 ['节奏按真实带练：rep_updown 一下 4.2 s（往后倒 2.2 / 底部 0.6 / 站起 1.4），Anti rep_hold 6 s 重算',
  '双腿同时做，左手扶椅只为平衡 → unilateral false；剂量 3 组 × 8 次，休 60 s'],
 [SPEC_FLAG])

build('h-typewriter-pushup', ('打字机俯卧撑', 'Typewriter Push-Up'),
 ('宽距俯卧撑在最低处左右平移，轮流把重量压到一只手上，练胸和手臂后面', 'A wide push-up that shifts side to side at the bottom, loading one arm at a time for chest and triceps.'),
 [('胸口贴近地面，平着移到一只手上方再移到另一边', 'Chest near the floor, glide over one hand, then the other'),
  ('双手比肩宽很多，移到哪边哪边手肘弯，另一只胳膊伸直。', 'Hands very wide; the side you shift toward bends, the other arm goes straight.'),
  ('移到一只手上方，再移到另一只手上方，回到中间推起来算 1 次。', "Shift over one hand, then the other; back to the middle and press up, that's one.")],
 [('平移时身子升高了，变成先推起再挪', 'Rising up as you shift, so it becomes a push-up and then a shuffle.'),
  ('屁股翘起来或者腰塌下去', 'Hips piking up or the lower back sagging.')],
 [('做不满就膝盖跪地做', "If you can't finish, do it from your knees."),
  ('肩膀前面疼时双手收窄一点、移得小一点', 'If the front of your shoulder hurts, bring your hands in and shift less.')],
 tags('strength', ['chest', 'triceps'], ['deltoids', 'abs'], ['mat'], 'plank', 3), R(6, 60),
 [('俯身到底', 'Drop low'), ('左右平移', 'Slide across'), ('推地撑起', 'Press up')],
 {'kind': 'rep_hold', 'phases': [('go', 1.0), ('hold', 3.0), ('back', 1.0)]},
 [line(2, 'form', '平移时胸口一直贴近地面', 'Chest stays low as you glide across', ['cue1', 'commonErrors[0]']),
  line(4, 'halfway', '屁股不翘，腰也不塌', 'Hips level, no piking or sagging', ['commonErrors[1]'])],
 ['节奏按真实带练：rep_hold 一下 5.0 s（俯身 1.0 / 底部左右平移 3.0 / 撑起 1.0），左右各移一趟在同一下里，计 1 次；Anti 6 s 重算',
  '一次俯卧撑里左右都做 → unilateral false（spec 1.05–2.35 s 先移向左手；按 §4 cue 不写死左右）；剂量 3 组 × 6 次，休 60 s'],
 [])
