#!/usr/bin/env python3
"""fitness-r14 (qua, 2026-12-06): writes catalog/ai-tags/actions/<id>.json for the r14 qua actions (same shape as the fitness-meta-r1
   write_ai_tags*.py files). difficulty = v3-text tags.difficulty; source.textSha256Lf pins the current text, so run after write_text.py.
   python3 tools/fitness-r14-qua/write_ai_tags.py <id> [<id> ...]"""
import hashlib, json, os, sys
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
sha = lambda p: hashlib.sha256(open(p, 'rb').read().replace(b'\r\n', b'\n')).hexdigest()
NS = ('knee', 'lumbar', 'shoulder', 'wrist', 'neck', 'ankle', 'hip')
js = lambda **k: {x: k.get(x, 'none') for x in NS}
T = {}
T['h-triangle-stretch'] = dict(
    scenes=['home', 'gym', 'hotel', 'outdoor'], space='in-place', floorRequired=False, impact='none', sweat='none',
    requiredEquipment=[], optionalEquipment=['wall'], substitutes=[], trainingType=['static-stretch'], movementPattern=[],
    contraction=['isometric'], plane=['frontal'], bodyRegion=['lower', 'core'],
    primaryMuscles=['hamstrings', 'obliques'], secondaryMuscles=['adductors'], stabilizers=['quadriceps', 'glute-max'],
    stretchedMuscles=['hamstrings', 'adductors', 'obliques'],
    joints=[{'joint': 'hip', 'actions': ['flexion', 'abduction']}, {'joint': 'lumbar-spine', 'actions': ['lateral-flexion']},
            {'joint': 'thoracic-spine', 'actions': ['lateral-flexion']}, {'joint': 'shoulder', 'actions': ['abduction']},
            {'joint': 'knee', 'actions': ['isometric-hold']}],
    intensity='low', prerequisites=[], laterality='unilateral', jointStress=js(knee='low', hip='low'),
    populationNotes=[], sessionRole=['warmup', 'cooldown'], goals=['mobility', 'posture'],
    alternatives=['o-stand-sidebend'], regressions=['o-stand-sidebend'], progressions=[],
    aiSummary={'zh': '宽站两腿伸直，上身侧倒到前腿、手搭小腿、另一臂指天，每侧保持 30 秒，拉大腿后侧、内侧和侧腰。',
               'en': 'Wide stance, legs straight, tip over the front leg with a hand on the shin and the other arm up; hold 30 s each side.'},
    confidence='high',
    diffReason='站姿宽距直腿侧倒，要大腿后侧有一点柔韧、单侧站稳，定 2')

T['h-wall-hspu-negative'] = dict(
    scenes=['home', 'gym'], space='mat', floorRequired=True, impact='none', sweat='moderate',
    requiredEquipment=['wall', 'mat'], optionalEquipment=[], substitutes=[], trainingType=['strength'], movementPattern=['push-vertical'],
    contraction=['dynamic'], plane=['sagittal'], bodyRegion=['upper'],
    primaryMuscles=['deltoids', 'triceps'], secondaryMuscles=['upper-traps', 'serratus'], stabilizers=['abs', 'forearms', 'scapular'],
    joints=[{'joint': 'shoulder', 'actions': ['flexion']}, {'joint': 'elbow', 'actions': ['flexion']},
            {'joint': 'scapulothoracic', 'actions': ['upward-rotation', 'elevation']}, {'joint': 'wrist', 'actions': ['extension']}],
    intensity='high', prerequisites=['wrist-loading', 'overhead-range', 'plank-30s', 'pushup-10'], laterality='bilateral',
    jointStress=js(shoulder='moderate', wrist='moderate', neck='low'),
    populationNotes=[], sessionRole=['main'], goals=['strength', 'performance'],
    alternatives=['h-pike-pushup'], regressions=['t-wall-handstand-hold', 'h-pike-pushup'], progressions=[],
    aiSummary={'zh': '面墙倒立后慢慢屈肘，把头放到双手前方接近垫面，到底屈膝下墙再上墙，练肩和手臂后侧。',
               'en': 'From a chest-to-wall handstand, bend the elbows slowly until the head nears the mat; come off the wall and reset each rep.'},
    confidence='medium',
    diffReason='要能稳住面墙倒立并控制慢放，入门者做不了，定 3（封顶）')

T['h-db-squat-press'] = dict(
    scenes=['home', 'gym', 'hotel'], space='in-place', floorRequired=False, impact='none', sweat='high',
    requiredEquipment=['dumbbell'], optionalEquipment=[], substitutes=[{'for': 'dumbbell', 'use': ['water-bottle', 'backpack'], 'loadNote': 'lighter'}],
    trainingType=['strength', 'cardio'], movementPattern=['squat', 'push-vertical'],
    contraction=['dynamic'], plane=['sagittal'], bodyRegion=['full'],
    primaryMuscles=['quadriceps', 'glute-max', 'deltoids'], secondaryMuscles=['triceps', 'adductors', 'upper-traps'], stabilizers=['abs', 'erectors', 'calves'],
    joints=[{'joint': 'hip', 'actions': ['flexion', 'extension']}, {'joint': 'knee', 'actions': ['flexion', 'extension']}, {'joint': 'ankle', 'actions': ['dorsiflexion']},
            {'joint': 'shoulder', 'actions': ['flexion', 'abduction']}, {'joint': 'elbow', 'actions': ['extension']}, {'joint': 'scapulothoracic', 'actions': ['upward-rotation']}],
    intensity='moderate', prerequisites=['overhead-range'], laterality='bilateral',
    jointStress=js(knee='low', shoulder='low', lumbar='low'),
    populationNotes=[], sessionRole=['main'], goals=['strength', 'fat-loss'],
    alternatives=['h-goblet-squat', 'h-db-press'], regressions=['h-goblet-squat'], progressions=[],
    aiSummary={'zh': '哑铃架肩深蹲到大腿水平，站起时顺势推过头顶再放回肩前，一个动作练腿、臀和肩。',
               'en': 'Squat with dumbbells at the shoulders, then stand and press them overhead; legs, glutes and shoulders in one move.'},
    confidence='high',
    diffReason='轻哑铃复合动作，要会深蹲和过头推，入门者用轻重量能做，定 2')

T['h-tuck-jump'] = dict(
    scenes=['home', 'gym', 'outdoor'], space='in-place', floorRequired=False, impact='high', sweat='high',
    requiredEquipment=[], optionalEquipment=[], substitutes=[], trainingType=['cardio', 'strength'], movementPattern=['squat'],
    contraction=['dynamic'], plane=['sagittal'], bodyRegion=['lower', 'full'],
    primaryMuscles=['quadriceps', 'glute-max', 'calves'], secondaryMuscles=['hip-flexors', 'hamstrings'], stabilizers=['abs'],
    joints=[{'joint': 'hip', 'actions': ['flexion', 'extension']}, {'joint': 'knee', 'actions': ['flexion', 'extension']},
            {'joint': 'ankle', 'actions': ['plantarflexion', 'dorsiflexion']}, {'joint': 'shoulder', 'actions': ['flexion', 'extension']}],
    intensity='high', prerequisites=[], laterality='bilateral', jointStress=js(knee='moderate', ankle='moderate', hip='low'),
    populationNotes=[], sessionRole=['main'], goals=['performance', 'fat-loss'],
    alternatives=['h-jumping-jack', 'o-squat-jump-stick'], regressions=['h-march-in-place'], progressions=[],
    aiSummary={'zh': '原地半蹲起跳，空中双膝快速提向胸口，落地前脚掌着地屈膝缓冲，练腿部爆发力和心肺。',
               'en': 'Dip and jump on the spot, snap both knees toward the chest in the air, then land softly on the balls of the feet.'},
    confidence='high',
    diffReason='高冲击连续跳、空中收腿要协调和腿部力量，入门者可能做不满，定 3（封顶）；退阶原地高提膝')

T['h-butt-kicks'] = dict(
    scenes=['home', 'gym', 'hotel', 'outdoor'], space='in-place', floorRequired=False, impact='low', sweat='moderate',
    requiredEquipment=[], optionalEquipment=[], substitutes=[], trainingType=['cardio'], movementPattern=['gait'],
    contraction=['dynamic'], plane=['sagittal'], bodyRegion=['lower'],
    primaryMuscles=['hamstrings', 'calves'], secondaryMuscles=['quadriceps', 'glute-max'], stabilizers=['abs'],
    stretchedMuscles=['quadriceps'],
    joints=[{'joint': 'knee', 'actions': ['flexion', 'extension']}, {'joint': 'ankle', 'actions': ['plantarflexion', 'dorsiflexion']},
            {'joint': 'hip', 'actions': ['extension']}, {'joint': 'shoulder', 'actions': ['flexion', 'extension']}],
    intensity='moderate', prerequisites=[], laterality='alternating', jointStress=js(knee='low', ankle='low'),
    populationNotes=[], sessionRole=['warmup'], goals=['fat-loss', 'performance'],
    alternatives=['h-march-in-place'], regressions=['h-march-in-place'], progressions=[],
    aiSummary={'zh': '原地小跑，前脚掌轻落地，摆动腿大腿朝下、脚跟交替往后踢向屁股，手臂自然摆，热身提心率。',
               'en': 'Jog on the spot landing lightly on the balls of the feet, kicking each heel back toward the butt with the thigh pointing down.'},
    confidence='high',
    diffReason='原地小跑踢腿、低冲击，谁都能做，定 1')

T['h-high-knees'] = dict(
    scenes=['home', 'gym', 'outdoor'], space='in-place', floorRequired=False, impact='high', sweat='high',
    requiredEquipment=[], optionalEquipment=[], substitutes=[], trainingType=['cardio'], movementPattern=['gait'],
    contraction=['dynamic'], plane=['sagittal'], bodyRegion=['lower', 'core'],
    primaryMuscles=['hip-flexors', 'quadriceps'], secondaryMuscles=['calves', 'glute-max'], stabilizers=['abs'],
    joints=[{'joint': 'hip', 'actions': ['flexion', 'extension']}, {'joint': 'knee', 'actions': ['flexion', 'extension']},
            {'joint': 'ankle', 'actions': ['plantarflexion', 'dorsiflexion']}, {'joint': 'shoulder', 'actions': ['flexion', 'extension']}],
    intensity='high', prerequisites=[], laterality='alternating', jointStress=js(knee='low', ankle='low', hip='low'),
    populationNotes=[], sessionRole=['warmup', 'main'], goals=['fat-loss', 'performance'],
    alternatives=['h-march-in-place', 'h-butt-kicks'], regressions=['h-march-in-place'], progressions=[],
    aiSummary={'zh': '原地快跑，膝盖交替抬到髋高、前脚掌着地，手臂屈肘配合摆动，快速提心率。',
               'en': 'Run on the spot driving each knee up to hip height, landing on the balls of the feet with the arms pumping.'},
    confidence='high',
    diffReason='原地跑、膝到髋高需要一点心肺和协调，入门者能做但难持续，定 2')

T['h-db-renegade-row'] = dict(
    scenes=['gym'], space='mat', floorRequired=True, impact='low', sweat='moderate',
    requiredEquipment=['dumbbell', 'mat'], optionalEquipment=[], substitutes=[],
    trainingType=['strength', 'stability-control'], movementPattern=['pull-horizontal', 'anti-rotation'],
    contraction=['dynamic', 'isometric'], plane=['sagittal', 'transverse'], bodyRegion=['upper', 'core'],
    primaryMuscles=['lats', 'scapular'], secondaryMuscles=['biceps', 'deltoids', 'abs'], stabilizers=['obliques', 'chest', 'triceps', 'glute-max'],
    joints=[{'joint': 'shoulder', 'actions': ['extension']}, {'joint': 'elbow', 'actions': ['flexion', 'extension']},
            {'joint': 'scapulothoracic', 'actions': ['retraction', 'protraction']}, {'joint': 'wrist', 'actions': ['isometric-hold']},
            {'joint': 'lumbar-spine', 'actions': ['isometric-hold']}],
    intensity='moderate', prerequisites=['wrist-loading', 'plank-30s'], laterality='alternating',
    jointStress=js(shoulder='low', wrist='moderate', lumbar='low'),
    populationNotes=[], sessionRole=['main'], goals=['strength', 'hypertrophy'],
    alternatives=['h-db-row'], regressions=['h-db-row', 'h-plank-alternating-arm-reach'], progressions=[],
    aiSummary={'zh': '双手撑哑铃做高位平板，左右轮流把哑铃划到肋旁再放回，髋不转，同时练背和核心抗旋。',
               'en': 'High plank on two dumbbells, rowing one to the ribs at a time without letting the hips twist; back plus anti-rotation core.'},
    confidence='high',
    diffReason='俯撑单手支撑加划船、髋不能转，需要平板基础和手腕承重，入门者多做不满（退阶跪姿版），定 3',
    notes=[{'field': 'scenes', 'existing': None, 'chosen': ['gym'], 'reason': '要撑在两只六角哑铃上，家用替代物（水瓶、背包）撑不住体重，没有可写的 substitutes；validate 规则下只留 gym（家里有六角哑铃也能做）'}])

T['h-db-single-arm-snatch'] = dict(
    scenes=['home', 'gym'], space='in-place', floorRequired=False, impact='low', sweat='high',
    requiredEquipment=['dumbbell'], optionalEquipment=[], substitutes=[{'for': 'dumbbell', 'use': ['water-bottle'], 'loadNote': 'lighter'}],
    trainingType=['strength', 'cardio'], movementPattern=['hinge', 'push-vertical'],
    contraction=['dynamic'], plane=['sagittal'], bodyRegion=['full'],
    primaryMuscles=['glute-max', 'hamstrings', 'deltoids'], secondaryMuscles=['quadriceps', 'upper-traps', 'triceps'], stabilizers=['abs', 'erectors', 'obliques', 'forearms'],
    joints=[{'joint': 'hip', 'actions': ['flexion', 'extension']}, {'joint': 'knee', 'actions': ['flexion', 'extension']},
            {'joint': 'shoulder', 'actions': ['abduction', 'flexion']}, {'joint': 'elbow', 'actions': ['flexion', 'extension']},
            {'joint': 'scapulothoracic', 'actions': ['elevation', 'upward-rotation']}, {'joint': 'forearm', 'actions': ['pronation', 'supination']}],
    intensity='high', prerequisites=['hip-hinge', 'overhead-range'], laterality='unilateral',
    jointStress=js(shoulder='moderate', lumbar='low', knee='low', wrist='low', hip='low'),
    populationNotes=[], sessionRole=['main'], goals=['performance', 'fat-loss', 'strength'],
    alternatives=['h-kb-swing'], regressions=['h-kb-swing'], progressions=[],
    aiSummary={'zh': '单手哑铃从两脚间屈髋下放，伸髋爆发把哑铃贴身拉起、翻腕推到头顶锁肘，一侧做完换边，练全身爆发力。',
               'en': 'One dumbbell from between the feet, hips drive it up close to the body, flip and punch it overhead to a locked arm; one side then the other.'},
    confidence='high',
    diffReason='髋铰链加爆发上拉、翻腕过头锁肘，动作链长、要求协调和肩部活动度，入门者需先练轻重量，定 3')

T['h-db-tate-press'] = dict(
    scenes=['home', 'gym', 'hotel'], space='mat', floorRequired=True, impact='none', sweat='light',
    requiredEquipment=['dumbbell', 'mat'], optionalEquipment=[], substitutes=[{'for': 'dumbbell', 'use': ['water-bottle'], 'loadNote': 'lighter'}],
    trainingType=['strength'], movementPattern=['isolation'],
    contraction=['dynamic'], plane=['frontal'], bodyRegion=['upper'],
    primaryMuscles=['triceps'], secondaryMuscles=['chest'], stabilizers=['deltoids', 'rotator-cuff', 'forearms'],
    joints=[{'joint': 'elbow', 'actions': ['flexion', 'extension']}, {'joint': 'shoulder', 'actions': ['abduction', 'adduction']}],
    intensity='moderate', prerequisites=['floor-transfer'], laterality='bilateral',
    jointStress=js(shoulder='low', wrist='low'),
    populationNotes=[], sessionRole=['main'], goals=['hypertrophy', 'strength'],
    alternatives=['h-db-floor-skull-crusher'], regressions=['h-db-floor-skull-crusher'], progressions=[],
    aiSummary={'zh': '仰卧屈膝，双哑铃在胸上方两头相对，肘向外张把哑铃内侧一头落到胸口轻碰，再伸肘推回，练大臂后面。',
               'en': 'Lying, knees bent, dumbbells end to end over the chest; flare the elbows to lower the inner ends to the chest, then press back up for the triceps.'},
    confidence='medium',
    diffReason='仰卧小重量、单关节伸肘为主，但肘外张下落轨迹需要控制、哑铃要轻碰胸口，定 2')

T['h-db-z-press'] = dict(
    scenes=['home', 'gym', 'hotel'], space='mat', floorRequired=True, impact='none', sweat='light',
    requiredEquipment=['dumbbell', 'mat'], optionalEquipment=[], substitutes=[{'for': 'dumbbell', 'use': ['water-bottle'], 'loadNote': 'lighter'}],
    trainingType=['strength'], movementPattern=['push-vertical'],
    contraction=['dynamic'], plane=['sagittal'], bodyRegion=['upper', 'core'],
    primaryMuscles=['deltoids', 'triceps'], secondaryMuscles=['upper-traps', 'serratus'], stabilizers=['abs', 'erectors', 'obliques'],
    joints=[{'joint': 'shoulder', 'actions': ['flexion', 'abduction']}, {'joint': 'elbow', 'actions': ['extension', 'flexion']},
            {'joint': 'scapulothoracic', 'actions': ['upward-rotation']}],
    intensity='moderate', prerequisites=['overhead-range', 'floor-transfer'], laterality='bilateral',
    jointStress=js(shoulder='low', lumbar='low'),
    populationNotes=[], sessionRole=['main'], goals=['strength', 'hypertrophy'],
    alternatives=['h-db-press', 'h-chair-seated-db-shoulder-press'], regressions=['h-chair-seated-db-shoulder-press'], progressions=[],
    aiSummary={'zh': '坐地双腿伸直并拢、背后无靠，双手哑铃从肩前推到头顶锁肘，练肩膀和大臂后面，上身靠腰腹坐直。',
               'en': 'Long-sit with legs straight and together, no back support; press two dumbbells from the shoulders to locked arms overhead.'},
    confidence='medium',
    diffReason='坐地直腿无靠背，躯干要自己撑直、大腿后侧要有柔韧，下肢无法借力，比站姿/坐椅推举难，定 3')

T['h-db-side-lying-lateral-raise'] = dict(
    scenes=['home', 'gym', 'hotel'], space='mat', floorRequired=True, impact='none', sweat='light',
    requiredEquipment=['dumbbell', 'mat'], optionalEquipment=[], substitutes=[{'for': 'dumbbell', 'use': ['water-bottle'], 'loadNote': 'lighter'}],
    trainingType=['strength'], movementPattern=['isolation'],
    contraction=['dynamic'], plane=['frontal'], bodyRegion=['upper'],
    primaryMuscles=['deltoids'], secondaryMuscles=['rotator-cuff'], stabilizers=['scapular', 'upper-traps', 'obliques'],
    joints=[{'joint': 'shoulder', 'actions': ['abduction', 'adduction']}],
    intensity='low', prerequisites=['floor-transfer'], laterality='unilateral',
    jointStress=js(shoulder='low'),
    populationNotes=[], sessionRole=['main'], goals=['hypertrophy', 'strength'],
    alternatives=['h-db-lateral', 'h-chair-seated-db-lateral-raise'], regressions=['h-side-er'], progressions=['h-db-lateral'],
    aiSummary={'zh': '左侧卧、下侧手臂当枕头，上侧手握哑铃从大腿前直臂举到约垂直地面再放回，练肩膀外侧，一侧做完换边。',
               'en': 'Side-lying with the bottom arm as a pillow; raise a dumbbell with a straight top arm from the thigh to vertical and lower it, then switch sides.'},
    confidence='medium',
    diffReason='单关节肩外展、躺着不能借力，动作简单但阻力在下半程更大，需用轻哑铃控制，定 2')

T['h-db-half-kneeling-press'] = dict(
    scenes=['home', 'gym', 'hotel'], space='mat', floorRequired=True, impact='none', sweat='light',
    requiredEquipment=['dumbbell', 'mat'], optionalEquipment=[], substitutes=[{'for': 'dumbbell', 'use': ['water-bottle'], 'loadNote': 'lighter'}],
    trainingType=['strength'], movementPattern=['push-vertical', 'anti-lateral-flexion'],
    contraction=['dynamic'], plane=['sagittal'], bodyRegion=['upper', 'core'],
    primaryMuscles=['deltoids', 'triceps'], secondaryMuscles=['upper-traps', 'serratus'], stabilizers=['abs', 'obliques', 'glute-max'],
    joints=[{'joint': 'shoulder', 'actions': ['flexion', 'abduction']}, {'joint': 'elbow', 'actions': ['extension', 'flexion']},
            {'joint': 'scapulothoracic', 'actions': ['upward-rotation']}],
    intensity='moderate', prerequisites=['overhead-range', 'kneeling-tolerance'], laterality='unilateral',
    jointStress=js(shoulder='low', knee='low'),
    populationNotes=[], sessionRole=['main'], goals=['strength', 'hypertrophy'],
    alternatives=['h-db-press', 'deltoids-C'], regressions=['h-db-press'], progressions=['h-db-z-press'],
    aiSummary={'zh': '半跪（前腿屈膝约 90°、后膝着垫），与后膝同一侧的手把哑铃从肩前竖直推到头顶锁肘再放回，躯干不侧倾，一侧做完换边。',
               'en': 'Half-kneeling; press one dumbbell on the kneeling-leg side from the shoulder straight up to a locked arm and back, trunk upright, then switch sides.'},
    confidence='medium',
    diffReason='单手过头推举加半跪窄支撑，需要稳住躯干不侧倾，但动作路径简单、重量可轻，定 2')

T['h-db-hang-clean'] = dict(
    scenes=['home', 'gym'], space='in-place', floorRequired=False, impact='low', sweat='high',
    requiredEquipment=['dumbbell'], optionalEquipment=[], substitutes=[{'for': 'dumbbell', 'use': ['water-bottle'], 'loadNote': 'lighter'}],
    trainingType=['strength', 'cardio'], movementPattern=['hinge'],
    contraction=['dynamic'], plane=['sagittal'], bodyRegion=['full'],
    primaryMuscles=['glute-max', 'hamstrings', 'quadriceps'], secondaryMuscles=['upper-traps', 'deltoids', 'calves'], stabilizers=['abs', 'erectors', 'forearms'],
    joints=[{'joint': 'hip', 'actions': ['flexion', 'extension']}, {'joint': 'knee', 'actions': ['flexion', 'extension']},
            {'joint': 'shoulder', 'actions': ['abduction', 'flexion']}, {'joint': 'elbow', 'actions': ['flexion', 'extension']},
            {'joint': 'scapulothoracic', 'actions': ['elevation']}, {'joint': 'forearm', 'actions': ['supination', 'pronation']}],
    intensity='high', prerequisites=['hip-hinge'], laterality='bilateral',
    jointStress=js(lumbar='low', knee='low', wrist='low', hip='low', shoulder='low'),
    populationNotes=[], sessionRole=['main'], goals=['performance', 'fat-loss', 'strength'],
    alternatives=['h-db-single-arm-snatch', 'h-kb-swing'], regressions=['h-kb-swing'], progressions=['h-db-single-arm-snatch'],
    aiSummary={'zh': '双手哑铃从大腿前屈髋下放到膝上方，伸髋爆发、肘高上提后翻肘接到肩前（微屈膝缓冲），站直再放回，练全身爆发力。',
               'en': 'Two dumbbells from the thighs: hinge to just above the knees, drive the hips and knees straight, pull elbows high and flip them to catch at the shoulders with a small knee dip, stand, lower.'},
    confidence='medium',
    diffReason='髋铰链加爆发上拉、翻肘接铃，动作顺序要练、要求手脚配合，入门者需先用轻哑铃练顺序，定 3')

T['h-db-overhead-squat'] = dict(
    scenes=['home', 'gym', 'hotel'], space='in-place', floorRequired=False, impact='none', sweat='moderate',
    requiredEquipment=['dumbbell'], optionalEquipment=[], substitutes=[{'for': 'dumbbell', 'use': ['water-bottle'], 'loadNote': 'lighter'}],
    trainingType=['strength'], movementPattern=['squat'],
    contraction=['dynamic', 'isometric'], plane=['sagittal'], bodyRegion=['lower', 'upper', 'core'],
    primaryMuscles=['quadriceps', 'glute-max', 'deltoids'], secondaryMuscles=['adductors', 'upper-traps', 'triceps'], stabilizers=['abs', 'erectors', 'serratus'],
    joints=[{'joint': 'hip', 'actions': ['flexion', 'extension']}, {'joint': 'knee', 'actions': ['flexion', 'extension']},
            {'joint': 'ankle', 'actions': ['dorsiflexion']}, {'joint': 'shoulder', 'actions': ['isometric-hold']},
            {'joint': 'scapulothoracic', 'actions': ['upward-rotation']}],
    intensity='moderate', prerequisites=['overhead-range', 'deep-squat-range'], laterality='bilateral',
    jointStress=js(shoulder='moderate', knee='low', lumbar='low', hip='low', wrist='low'),
    populationNotes=[], sessionRole=['main'], goals=['strength', 'mobility'],
    alternatives=['h-db-squat-press', 'h-goblet-squat'], regressions=['h-goblet-squat', 'h-horse-stance-overhead-reach'], progressions=[],
    aiSummary={'zh': '双手哑铃锁在头顶，胸口挺直下蹲到大腿约水平再站起，手臂全程不动，练腿和屁股，也练肩膀与上背托住重量。',
               'en': 'Two dumbbells locked overhead; squat to thighs about level and stand, arms still and chest tall, for legs, glutes and a steady overhead hold.'},
    confidence='medium',
    diffReason='过头锁肘加全蹲，需要肩膀活动度和上背力量把哑铃稳在头顶，入门者常手臂前倒，定 3')

T['h-db-halo'] = dict(
    scenes=['home', 'gym', 'hotel'], space='in-place', floorRequired=False, impact='none', sweat='light',
    requiredEquipment=['dumbbell'], optionalEquipment=[], substitutes=[{'for': 'dumbbell', 'use': ['water-bottle'], 'loadNote': 'lighter'}],
    trainingType=['strength', 'mobility'], movementPattern=['isolation'],
    contraction=['dynamic'], plane=['transverse', 'frontal'], bodyRegion=['upper', 'core'],
    primaryMuscles=['deltoids', 'triceps'], secondaryMuscles=['upper-traps', 'serratus'], stabilizers=['abs', 'obliques', 'erectors'],
    joints=[{'joint': 'shoulder', 'actions': ['flexion', 'abduction', 'circumduction']}, {'joint': 'elbow', 'actions': ['flexion', 'extension']},
            {'joint': 'scapulothoracic', 'actions': ['upward-rotation']}],
    intensity='low', prerequisites=['overhead-range'], laterality='bilateral',
    jointStress=js(shoulder='moderate', knee='low', lumbar='low', hip='low', wrist='low'),
    populationNotes=[], sessionRole=['warmup', 'main'], goals=['mobility', 'strength'],
    alternatives=['h-standing-arm-circles', 'h-db-floor-pullover'], regressions=['h-standing-arm-circles'], progressions=['h-db-overhead-squat'],
    aiSummary={'zh': '双手竖握一只哑铃，屈肘让哑铃贴着头绕一整圈、方向交替，躯干和胯不动，练肩膀和上臂后侧，也活动举手过头的范围。',
               'en': 'Both hands on one upright dumbbell; circle it close around the head, alternating direction, trunk and hips still, for shoulders, triceps and overhead range.'},
    confidence='medium',
    diffReason='轻哑铃绕头，主要考验肩膀活动范围和控制，躯干不动，入门可做，定 2')

T['h-frog-jump'] = dict(
    scenes=['home', 'gym', 'outdoor'], space='in-place', floorRequired=False, impact='high', sweat='high',
    requiredEquipment=[], optionalEquipment=[], substitutes=[], trainingType=['cardio', 'strength'], movementPattern=['squat'],
    contraction=['dynamic'], plane=['sagittal'], bodyRegion=['lower', 'full'],
    primaryMuscles=['quadriceps', 'glute-max', 'calves'], secondaryMuscles=['adductors', 'hamstrings'], stabilizers=['abs', 'erectors'],
    joints=[{'joint': 'hip', 'actions': ['flexion', 'extension']}, {'joint': 'knee', 'actions': ['flexion', 'extension']},
            {'joint': 'ankle', 'actions': ['plantarflexion', 'dorsiflexion']}, {'joint': 'shoulder', 'actions': ['flexion', 'extension']}],
    intensity='high', prerequisites=['deep-squat-range'], laterality='bilateral', jointStress=js(knee='moderate', ankle='moderate', hip='low'),
    populationNotes=[], sessionRole=['main'], goals=['performance', 'fat-loss'],
    alternatives=['o-squat-jump-stick', 'h-tuck-jump'], regressions=['h-squat'], progressions=['h-tuck-jump'],
    aiSummary={'zh': '宽站脚尖外开深蹲到底、指尖点地，向上跳起双臂过头、空中伸直，落地屈膝蹲回到底，原地连续跳，练腿部爆发力和心肺。',
               'en': 'Wide stance, toes out: squat to touch the floor, jump up with arms overhead and body straight, land softly back into the deep squat.'},
    confidence='high',
    diffReason='高冲击连续跳，每次都要蹲到底再起跳，需要腿部力量和下蹲活动度，定 3（封顶）；退阶深蹲手点地后起身踮脚')

T['h-sphinx-pushup'] = dict(
    scenes=['home', 'gym', 'hotel'], space='mat', floorRequired=True, impact='low', sweat='moderate',
    requiredEquipment=['mat'], optionalEquipment=[], substitutes=[],
    trainingType=['strength', 'stability-control'], movementPattern=['push-horizontal', 'anti-extension'],
    contraction=['dynamic', 'isometric'], plane=['sagittal'], bodyRegion=['upper', 'core'],
    primaryMuscles=['triceps'], secondaryMuscles=['chest', 'deltoids'], stabilizers=['abs', 'serratus', 'glute-max'],
    joints=[{'joint': 'elbow', 'actions': ['flexion', 'extension']}, {'joint': 'shoulder', 'actions': ['flexion', 'extension']},
            {'joint': 'wrist', 'actions': ['extension', 'flexion']}, {'joint': 'lumbar-spine', 'actions': ['isometric-hold']}],
    intensity='moderate', prerequisites=['plank-30s', 'wrist-loading'], laterality='bilateral',
    jointStress=js(elbow='moderate', wrist='moderate', shoulder='low', lumbar='low'),
    populationNotes=[], sessionRole=['main'], goals=['strength', 'hypertrophy'],
    alternatives=[], regressions=['h-forearm-plank'], progressions=[],
    aiSummary={'zh': '从前臂平板开始，手掌平放在肘前不挪，掌根压地把手肘推直、前臂离垫，再慢慢放回，主要练手臂后侧，身体保持一线。',
               'en': 'From a forearm plank with palms flat ahead of the elbows, press the elbows straight to lift the forearms, then lower back; triceps with a braced plank.'},
    confidence='high',
    diffReason='整个身体撑在手上反复伸肘，手臂后侧负荷大、还要保持平板一线，入门者多做不满（退阶双膝着地），定 3')

T['h-side-plank-crunch'] = dict(
    scenes=['home', 'gym', 'hotel'], space='mat', floorRequired=True, impact='none', sweat='moderate',
    requiredEquipment=['mat'], optionalEquipment=[], substitutes=[],
    trainingType=['strength', 'stability-control'], movementPattern=['anti-lateral-flexion', 'isolation'],
    contraction=['dynamic', 'isometric'], plane=['frontal', 'sagittal'], bodyRegion=['core'],
    primaryMuscles=['obliques'], secondaryMuscles=['abs', 'hip-flexors'], stabilizers=['deltoids', 'hip-abductors', 'serratus'],
    joints=[{'joint': 'hip', 'actions': ['flexion', 'extension']}, {'joint': 'knee', 'actions': ['flexion', 'extension']},
            {'joint': 'shoulder', 'actions': ['flexion', 'extension', 'isometric-hold']}, {'joint': 'elbow', 'actions': ['flexion', 'extension']}],
    intensity='moderate', prerequisites=['floor-transfer', 'plank-30s'], laterality='unilateral',
    jointStress=js(shoulder='moderate', lumbar='low'),
    populationNotes=[], sessionRole=['main'], goals=['strength'],
    alternatives=[], regressions=['t-forearm-side-plank'], progressions=[],
    aiSummary={'zh': '直腿前臂侧桥里，上侧手臂伸直过头，同一侧膝盖往前提、手肘往下收，肘膝靠近后再伸展，髋一直抬住，练腰两侧。',
               'en': 'In a straight-leg forearm side plank, draw the top knee forward and the top elbow down toward it, then reach long again with the hips held up.'},
    confidence='high',
    diffReason='要先撑稳直腿前臂侧桥，再在单侧支撑下动上侧手臂和腿，入门者撑不满（退阶下腿屈膝跪），定 3（封顶）')

T['h-db-curl-to-press'] = dict(
    scenes=['home', 'gym', 'hotel'], space='in-place', floorRequired=False, impact='none', sweat='moderate',
    requiredEquipment=['dumbbell'], optionalEquipment=[], substitutes=[{'for': 'dumbbell', 'use': ['water-bottle', 'backpack'], 'loadNote': 'lighter'}],
    trainingType=['strength'], movementPattern=['isolation', 'push-vertical'],
    contraction=['dynamic'], plane=['sagittal', 'frontal'], bodyRegion=['upper'],
    primaryMuscles=['biceps', 'deltoids'], secondaryMuscles=['triceps', 'forearms', 'upper-traps'], stabilizers=['abs', 'erectors', 'serratus'],
    joints=[{'joint': 'elbow', 'actions': ['flexion', 'extension']}, {'joint': 'shoulder', 'actions': ['flexion', 'abduction']}, {'joint': 'scapulothoracic', 'actions': ['upward-rotation']}],
    intensity='moderate', prerequisites=['overhead-range'], laterality='bilateral',
    jointStress=js(shoulder='low', elbow='low', lumbar='low'),
    populationNotes=[], sessionRole=['main'], goals=['strength'],
    alternatives=['h-db-hammer-curl', 'h-db-press'], regressions=['h-db-hammer-curl'], progressions=['h-db-arnold-press'],
    aiSummary={'zh': '站姿双哑铃，锤式弯举到肩前，转腕推过头顶，再原路放回体侧，一下练手臂前侧和肩膀。',
               'en': 'Standing with two dumbbells, hammer-curl to the shoulders, turn the wrists and press overhead, then lower the same way back to your sides.'},
    confidence='high',
    diffReason='轻哑铃双侧动作，会弯举和过头推就能做，比单做一个多一段，定 2')

T['h-flexed-arm-hang'] = dict(
    scenes=['home', 'gym', 'outdoor'], space='in-place', floorRequired=False, impact='none', sweat='moderate',
    requiredEquipment=['pullup-bar'], optionalEquipment=[], substitutes=[],
    trainingType=['strength'], movementPattern=['pull-vertical'],
    contraction=['isometric', 'dynamic'], plane=['frontal'], bodyRegion=['upper'],
    primaryMuscles=['lats', 'biceps'], secondaryMuscles=['scapular', 'forearms'], stabilizers=['abs', 'deltoids', 'rotator-cuff'],
    joints=[{'joint': 'shoulder', 'actions': ['adduction', 'isometric-hold']}, {'joint': 'elbow', 'actions': ['flexion', 'isometric-hold', 'extension']}, {'joint': 'scapulothoracic', 'actions': ['depression']}],
    intensity='high', prerequisites=['hang-30s', 'pullup-1'], laterality='bilateral',
    jointStress=js(shoulder='moderate', wrist='moderate'),
    populationNotes=[], sessionRole=['main'], goals=['strength'],
    alternatives=['h-doorway-bar-full-chin-up'], regressions=['h-straight-arm-hang-native', 'h-doorway-bar-negative-pull-up'], progressions=['h-doorway-bar-full-chin-up'],
    aiSummary={'zh': '正手握单杠，下巴停在杠上方屈臂挂住不动，计时保持后慢慢放到手臂伸直，练背、手臂前侧和握力。',
               'en': 'Overhand on a pull-up bar, hold your chin over the bar with bent arms for time, then lower slowly to straight arms.'},
    confidence='high',
    diffReason='要拉得到下巴过杠并屈臂挂住，入门者多数挂不住（退阶踩凳子或只做慢放），定 3（封顶）')

T['h-three-legged-dog'] = dict(
    scenes=['home', 'gym', 'hotel'], space='mat', floorRequired=True, impact='none', sweat='light',
    requiredEquipment=['mat'], optionalEquipment=[], substitutes=[],
    trainingType=['strength', 'mobility'], movementPattern=['isolation', 'anti-rotation'],
    contraction=['dynamic', 'isometric'], plane=['sagittal'], bodyRegion=['full'],
    primaryMuscles=['glute-max', 'deltoids'], secondaryMuscles=['hamstrings', 'triceps'], stabilizers=['abs', 'serratus', 'calves'],
    joints=[{'joint': 'hip', 'actions': ['extension', 'flexion']}, {'joint': 'shoulder', 'actions': ['flexion', 'isometric-hold']}, {'joint': 'wrist', 'actions': ['isometric-hold']}],
    intensity='low', prerequisites=['wrist-loading', 'overhead-range'], laterality='unilateral',
    jointStress=js(wrist='moderate', shoulder='low'),
    populationNotes=[], sessionRole=['main', 'warmup'], goals=['strength', 'mobility'],
    alternatives=['h-plank-to-down-dog'], regressions=['h-dd-shoulder'], progressions=[],
    aiSummary={'zh': '下犬式里一条腿伸直往后上方抬到和后背一线，停两秒放回，双手和撑地的脚不动，练肩和臀，也拉开支撑腿后侧。',
               'en': 'In downward dog, lift one straight leg up and back in line with your back, hold two seconds and lower; hands and standing foot stay put.'},
    confidence='high',
    diffReason='要先撑得住下犬式，再单腿支撑抬腿，入门者能做，定 2')

T['h-wide-leg-fold-twist'] = dict(
    scenes=['home', 'gym', 'hotel'], space='in-place', floorRequired=False, impact='none', sweat='none',
    requiredEquipment=['block'], optionalEquipment=['mat'], substitutes=[{'for': 'block', 'use': ['book'], 'loadNote': 'similar'}],
    trainingType=['static-stretch', 'mobility'], movementPattern=['rotation'],
    contraction=['isometric'], plane=['sagittal', 'transverse'], bodyRegion=['lower', 'core'],
    primaryMuscles=['hamstrings', 'adductors'], secondaryMuscles=['obliques'], stabilizers=['quadriceps', 'erectors'],
    stretchedMuscles=['hamstrings', 'adductors', 'obliques'],
    joints=[{'joint': 'hip', 'actions': ['flexion', 'abduction']}, {'joint': 'thoracic-spine', 'actions': ['rotation']},
            {'joint': 'shoulder', 'actions': ['flexion', 'abduction']}, {'joint': 'knee', 'actions': ['isometric-hold']}],
    intensity='low', prerequisites=[], laterality='unilateral', jointStress=js(lumbar='low', hip='low'),
    populationNotes=[], sessionRole=['warmup', 'cooldown'], goals=['mobility'],
    alternatives=['t-standing-straddle-hands-floor'], regressions=['t-standing-straddle-hands-floor'], progressions=[],
    aiSummary={'zh': '宽距站直腿前屈，一手扶两脚中间的瑜伽砖，另一臂指天、胸口转向上方手，每侧保持 20 秒，拉腿后侧和大腿内侧。',
               'en': 'Wide stance, legs straight, fold forward with one hand on a block between your feet and the other arm up as your chest turns; hold 20 s each side.'},
    confidence='high',
    diffReason='宽距直腿前屈加转体，有瑜伽砖垫高，入门者能做，定 2')

T['h-revolved-chair'] = dict(
    scenes=['home', 'office', 'gym', 'hotel', 'outdoor'], space='in-place', floorRequired=False, impact='none', sweat='light',
    requiredEquipment=[], optionalEquipment=[], substitutes=[],
    trainingType=['strength', 'mobility'], movementPattern=['squat', 'rotation'],
    contraction=['isometric'], plane=['sagittal', 'transverse'], bodyRegion=['lower', 'core'],
    primaryMuscles=['quadriceps', 'glute-max'], secondaryMuscles=['obliques', 'adductors'], stabilizers=['abs', 'erectors', 'calves'],
    joints=[{'joint': 'knee', 'actions': ['isometric-hold']}, {'joint': 'hip', 'actions': ['flexion', 'adduction']},
            {'joint': 'thoracic-spine', 'actions': ['rotation']}, {'joint': 'shoulder', 'actions': ['flexion']}],
    intensity='moderate', prerequisites=[], laterality='unilateral', jointStress=js(knee='low', lumbar='low'),
    populationNotes=[], sessionRole=['main', 'warmup'], goals=['strength', 'mobility'],
    alternatives=['w-wall-sit'], regressions=['w-wall-sit'], progressions=[],
    aiSummary={'zh': '双膝并拢坐成椅子式，上身转向一侧，一手扶另一侧大腿外侧、一臂向上伸直，每侧保持 20 秒，练大腿和臀。',
               'en': 'Chair pose with knees together, turn your chest to one side with a hand on the other outer thigh and the top arm up; hold 20 s each side.'},
    confidence='high',
    diffReason='屈膝坐低保持加转体，徒手站着做，入门者能做，定 2')

T['h-supine-band-leg-press'] = dict(
    scenes=['home', 'gym', 'hotel'], space='mat', floorRequired=True, impact='none', sweat='light',
    requiredEquipment=['band', 'mat'], optionalEquipment=[], substitutes=[],
    trainingType=['strength'], movementPattern=['squat'],
    contraction=['dynamic'], plane=['sagittal'], bodyRegion=['lower'],
    primaryMuscles=['quadriceps', 'glute-max'], secondaryMuscles=['hamstrings'], stabilizers=['abs', 'hip-flexors'],
    joints=[{'joint': 'knee', 'actions': ['flexion', 'extension']}, {'joint': 'hip', 'actions': ['flexion', 'extension']}],
    intensity='low', prerequisites=['floor-transfer'], laterality='unilateral', jointStress=js(knee='low', hip='low'),
    populationNotes=[], sessionRole=['main', 'warmup'], goals=['strength'],
    alternatives=['h-supine-heel-slide'], regressions=['h-supine-heel-slide'], progressions=[],
    aiSummary={'zh': '仰卧，弹力带套一只脚前脚掌、双手握两端放胸前，这条腿从 90/90 向斜上蹬直再慢收回，练大腿前侧和臀。',
               'en': 'Lying on your back with a band round one forefoot and the ends at your chest, press that leg straight out on a 45-degree diagonal and bend back slowly; 3 x 12 each side.'},
    confidence='high',
    diffReason='仰卧不负重，单腿对抗弹力带屈伸，动作简单，定 1')

T['h-pilates-double-leg-stretch'] = dict(
    scenes=['home', 'gym', 'hotel'], space='mat', floorRequired=True, impact='none', sweat='moderate',
    requiredEquipment=['mat'], optionalEquipment=[], substitutes=[],
    trainingType=['strength', 'stability-control'], movementPattern=['anti-extension'],
    contraction=['dynamic', 'isometric'], plane=['sagittal'], bodyRegion=['core'],
    primaryMuscles=['abs'], secondaryMuscles=['hip-flexors', 'obliques'], stabilizers=['deltoids', 'quadriceps'],
    joints=[{'joint': 'hip', 'actions': ['flexion', 'extension']}, {'joint': 'knee', 'actions': ['flexion', 'extension']},
            {'joint': 'shoulder', 'actions': ['flexion', 'abduction', 'extension']}, {'joint': 'thoracic-spine', 'actions': ['flexion']}],
    intensity='moderate', prerequisites=['floor-transfer'], laterality='bilateral', jointStress=js(neck='low', lumbar='low'),
    populationNotes=[], sessionRole=['main'], goals=['strength', 'posture'],
    alternatives=['w-dead-bug'], regressions=['w-dead-bug'], progressions=[],
    aiSummary={'zh': '仰卧头肩卷起、团身扶小腿，手往头后、腿往前斜上同时伸直，双臂画圈收回，腰贴垫，练腹部。',
               'en': 'Curled up on your back in a tuck, reach arms overhead and legs out on a diagonal together, then circle the arms back as the knees return.'},
    confidence='high',
    diffReason='头肩全程卷起、手脚同时伸缩还要腰贴垫，需要一定腹部耐力与协调，定 3')

T['h-wild-thing'] = dict(
    scenes=['home', 'gym', 'hotel'], space='mat', floorRequired=True, impact='none', sweat='light',
    requiredEquipment=['mat'], optionalEquipment=[], substitutes=[],
    trainingType=['strength', 'mobility'], movementPattern=['rotation'],
    contraction=['dynamic', 'isometric'], plane=['sagittal', 'transverse'], bodyRegion=['full'],
    primaryMuscles=['deltoids', 'glute-max'], secondaryMuscles=['triceps', 'obliques', 'hamstrings'], stabilizers=['abs', 'serratus', 'calves'],
    stretchedMuscles=['hip-flexors', 'chest'],
    joints=[{'joint': 'shoulder', 'actions': ['flexion', 'abduction', 'isometric-hold']}, {'joint': 'hip', 'actions': ['extension', 'abduction', 'external-rotation']},
            {'joint': 'thoracic-spine', 'actions': ['extension', 'rotation']}, {'joint': 'wrist', 'actions': ['isometric-hold']}],
    intensity='moderate', prerequisites=['wrist-loading', 'overhead-range'], laterality='unilateral',
    jointStress=js(wrist='moderate', shoulder='moderate', lumbar='low'),
    populationNotes=[], sessionRole=['main'], goals=['strength', 'mobility'],
    alternatives=['h-three-legged-dog'], regressions=['h-three-legged-dog'], progressions=['h-full-bridge-controlled-hold'],
    aiSummary={'zh': '三腿下犬里抬起的腿屈膝翻髋、翻身落脚到身后，同一侧手过头伸，胸口朝上髋上推成单手撑弓形，停 3 秒翻回。',
               'en': 'From three-legged dog, bend the lifted knee, flip over your supporting hand and land the foot behind you; reach the free arm overhead with chest up and hips high, hold 3 s and flip back.'},
    confidence='medium',
    diffReason='单手撑地翻身加后弯，要先撑得稳三腿下犬并有肩、胸活动度，入门者不容易，定 3')

T['h-revolved-side-angle'] = dict(
    scenes=['home', 'gym', 'hotel'], space='mat', floorRequired=True, impact='none', sweat='light',
    requiredEquipment=['block', 'mat'], optionalEquipment=[], substitutes=[{'for': 'block', 'use': ['book'], 'loadNote': 'similar'}],
    trainingType=['strength', 'mobility'], movementPattern=['lunge', 'rotation'],
    contraction=['isometric'], plane=['sagittal', 'transverse'], bodyRegion=['lower', 'core'],
    primaryMuscles=['quadriceps', 'glute-max'], secondaryMuscles=['obliques', 'adductors'], stabilizers=['abs', 'erectors', 'calves'],
    stretchedMuscles=['hip-flexors', 'obliques'],
    joints=[{'joint': 'knee', 'actions': ['isometric-hold']}, {'joint': 'hip', 'actions': ['flexion', 'extension']},
            {'joint': 'thoracic-spine', 'actions': ['rotation']}, {'joint': 'shoulder', 'actions': ['flexion']}],
    intensity='moderate', prerequisites=[], laterality='unilateral', jointStress=js(knee='low', lumbar='low'),
    populationNotes=[], sessionRole=['main', 'warmup'], goals=['strength', 'mobility'],
    alternatives=['h-revolved-chair'], regressions=['h-revolved-chair'], progressions=[],
    aiSummary={'zh': '前后分腿弓步、后脚跟抬起，上身转向前腿，另一侧手扶前脚外侧的砖、上方手臂指天，每侧保持 20 秒，练大腿和臀并转开上背。',
               'en': 'Long lunge with the back heel up, turn your chest to the front leg with the other hand on a block outside the front foot and the top arm up; hold 20 s each side.'},
    confidence='high',
    diffReason='弓步保持加转体，有瑜伽砖垫高，入门者能做，定 2')

T['h-quadruped-rainbow'] = dict(
    scenes=['home', 'gym', 'hotel'], space='mat', floorRequired=True, impact='none', sweat='light',
    requiredEquipment=['mat'], optionalEquipment=[], substitutes=[],
    trainingType=['strength', 'stability-control'], movementPattern=['isolation'],
    contraction=['dynamic'], plane=['frontal', 'transverse'], bodyRegion=['lower'],
    primaryMuscles=['hip-abductors', 'glute-max'], secondaryMuscles=[], stabilizers=['abs', 'obliques', 'serratus'],
    joints=[{'joint': 'hip', 'actions': ['abduction', 'adduction', 'extension']}],
    intensity='low', prerequisites=['floor-transfer', 'kneeling-tolerance', 'wrist-loading'], laterality='unilateral', jointStress=js(knee='low', wrist='low', hip='low'),
    populationNotes=[], sessionRole=['warmup', 'main'], goals=['strength', 'posture'],
    alternatives=['w-fire-hydrant'], regressions=['t-quadruped-straight-leg-raise'], progressions=['hip-abductors-A'],
    aiSummary={'zh': '跪撑，一条腿伸直从身后正中往同一侧外侧画弧（最高到胯）、脚尖点地再画回，胯放平，练臀侧和臀后。',
               'en': 'On hands and knees, sweep one straight leg in an arc from behind the middle out to the same side (no higher than the hips), tap and trace it back with level hips; 3 x 8 each side.'},
    confidence='high',
    diffReason='跪撑徒手，单腿伸直画弧要控制骨盆不翻，比四足直腿后上抬多一个方向，定 2')
T['h-band-d2-raise'] = dict(
    scenes=['home', 'gym', 'hotel', 'office'], space='in-place', floorRequired=False, impact='none', sweat='light',
    requiredEquipment=['band'], optionalEquipment=[], substitutes=[],
    trainingType=['strength'], movementPattern=['isolation'],
    contraction=['dynamic'], plane=['sagittal', 'frontal', 'transverse'], bodyRegion=['upper'],
    primaryMuscles=['deltoids', 'rotator-cuff'], secondaryMuscles=['upper-traps', 'serratus'], stabilizers=['scapular', 'abs'],
    joints=[{'joint': 'shoulder', 'actions': ['flexion', 'abduction', 'external-rotation']}, {'joint': 'scapulothoracic', 'actions': ['upward-rotation']},
            {'joint': 'forearm', 'actions': ['supination']}],
    intensity='low', prerequisites=['overhead-range'], laterality='unilateral', jointStress=js(shoulder='low'),
    populationNotes=[], sessionRole=['warmup', 'main'], goals=['strength', 'posture'],
    alternatives=['h-band-overhead-pull-apart'], regressions=['rotator-cuff-B'], progressions=[],
    aiSummary={'zh': '站姿把弹力带踩在一只脚下，另一侧手从踩带脚这边的胯前沿斜线拉到同一侧肩膀外上方再慢放，每侧 3 × 10，练肩膀。',
               'en': 'Standing on one end of a band, pull the other end with the opposite hand from in front of the hip on the band side up and out past the same shoulder, then lower slowly; 3 x 10 each side.'},
    confidence='high',
    diffReason='站姿、轻弹力带、单臂沿一条斜线上举，动作学一遍就会，定 1')

T['h-db-pullover-crunch'] = dict(
    scenes=['home', 'gym', 'hotel'], space='mat', floorRequired=True, impact='none', sweat='moderate',
    requiredEquipment=['dumbbell', 'mat'], optionalEquipment=[], substitutes=[{'for': 'dumbbell', 'use': ['water-bottle'], 'loadNote': 'lighter'}],
    trainingType=['strength'], movementPattern=['pull-vertical', 'isolation'],
    contraction=['dynamic'], plane=['sagittal'], bodyRegion=['core', 'upper'],
    primaryMuscles=['abs', 'lats'], secondaryMuscles=['chest', 'triceps', 'serratus'], stabilizers=['rotator-cuff', 'hip-flexors'],
    joints=[{'joint': 'shoulder', 'actions': ['extension', 'flexion']}, {'joint': 'thoracic-spine', 'actions': ['flexion']},
            {'joint': 'lumbar-spine', 'actions': ['flexion']}, {'joint': 'elbow', 'actions': ['isometric-hold']}],
    intensity='moderate', prerequisites=['overhead-range', 'floor-transfer'], laterality='bilateral',
    jointStress=js(shoulder='moderate', lumbar='low', neck='low'),
    populationNotes=[], sessionRole=['main'], goals=['strength'],
    alternatives=['h-db-floor-pullover'], regressions=['h-crunch', 'h-db-floor-pullover'], progressions=[],
    aiSummary={'zh': '仰卧屈膝双手托一只哑铃，直臂从头顶上方画弧拉到胸口上方，再卷起上背送向膝盖，停 1 秒原路放回，练背阔肌和腹部。',
               'en': 'Lying with knees bent, arc one dumbbell with straight arms from overhead to above the chest, curl up and reach it toward the knees, pause, then return overhead.'},
    confidence='high',
    diffReason='仰卧轻哑铃双侧动作，会做卷腹、肩膀能直臂举过头就能做，比单做上拉或卷腹多一段，定 2')

T['h-revolved-half-moon'] = dict(
    scenes=['home', 'gym', 'hotel'], space='mat', floorRequired=True, impact='none', sweat='light',
    requiredEquipment=['block', 'mat'], optionalEquipment=[], substitutes=[{'for': 'block', 'use': ['book'], 'loadNote': 'similar'}],
    trainingType=['balance', 'stability-control', 'mobility'], movementPattern=['hinge', 'rotation'],
    contraction=['isometric'], plane=['sagittal', 'transverse'], bodyRegion=['lower', 'core'],
    primaryMuscles=['glute-max', 'hamstrings'], secondaryMuscles=['obliques', 'quadriceps', 'erectors'], stabilizers=['abs', 'calves', 'hip-abductors'],
    stretchedMuscles=['hamstrings', 'obliques'],
    joints=[{'joint': 'hip', 'actions': ['flexion', 'extension', 'isometric-hold']}, {'joint': 'knee', 'actions': ['isometric-hold']},
            {'joint': 'thoracic-spine', 'actions': ['rotation']}, {'joint': 'ankle', 'actions': ['isometric-hold']}],
    intensity='moderate', prerequisites=[], laterality='unilateral', jointStress=js(knee='low', lumbar='low'),
    populationNotes=[], sessionRole=['main', 'cooldown'], goals=['strength', 'mobility'],
    alternatives=['h-revolved-side-angle'], regressions=['h-revolved-side-angle'], progressions=[],
    aiSummary={'zh': '单腿站、上身前折、后腿抬到胯高，另一侧手扶前方竖放的砖，胸口转向支撑腿、上方手臂指天，每侧保持 20 秒。',
               'en': 'Balance on one leg with your chest folded forward and the back leg at hip height, the other hand on a tall block in front of the standing foot; turn your chest to the standing leg with the top arm up and hold 20 s each side.'},
    confidence='high',
    diffReason='单腿站平衡加转体，比两脚着地的扭转侧角式更难稳住，有瑜伽砖垫高，定 3')

T['h-db-reverse-lunge-press'] = dict(
    scenes=['home', 'gym', 'hotel'], space='in-place', floorRequired=False, impact='none', sweat='moderate',
    requiredEquipment=['dumbbell'], optionalEquipment=[], substitutes=[{'for': 'dumbbell', 'use': ['water-bottle'], 'loadNote': 'lighter'}],
    trainingType=['strength'], movementPattern=['lunge', 'push-vertical'],
    contraction=['dynamic'], plane=['sagittal'], bodyRegion=['lower', 'upper'],
    primaryMuscles=['quadriceps', 'glute-max', 'deltoids'], secondaryMuscles=['triceps', 'hamstrings', 'adductors'], stabilizers=['abs', 'obliques', 'calves'],
    joints=[{'joint': 'hip', 'actions': ['flexion', 'extension']}, {'joint': 'knee', 'actions': ['flexion', 'extension']}, {'joint': 'ankle', 'actions': ['dorsiflexion']},
            {'joint': 'shoulder', 'actions': ['flexion', 'abduction']}, {'joint': 'elbow', 'actions': ['extension', 'flexion']}],
    intensity='moderate', prerequisites=['split-stance', 'overhead-range'], laterality='unilateral',
    jointStress=js(knee='low', shoulder='low'),
    populationNotes=[], sessionRole=['main'], goals=['strength', 'hypertrophy'],
    alternatives=['h-db-squat-press'], regressions=['h-db-reverse-lunge', 'h-db-half-kneeling-press'], progressions=[],
    aiSummary={'zh': '一手把哑铃托在同一侧肩前，同一侧的脚后撤一大步下蹲到后膝快碰地，前脚蹬回站直后把哑铃推过头顶停一秒再放回，一侧做完换边。',
               'en': 'With one dumbbell at the shoulder, step the same-side foot back into a lunge until the back knee nearly touches, drive back to standing, then press the dumbbell overhead, hold a second and lower; finish one side, then switch.'},
    confidence='medium',
    diffReason='后撤弓步加单手过头推举，要分腿稳住再推，但重量轻、两段动作都是基础动作，定 2')

T['h-lunge-to-half-split-flow'] = dict(
    scenes=['home', 'gym', 'hotel'], space='mat', floorRequired=True, impact='none', sweat='none',
    requiredEquipment=['mat', 'block'], optionalEquipment=[], substitutes=[{'for': 'block', 'use': ['book'], 'loadNote': 'similar'}],
    trainingType=['mobility', 'dynamic-stretch'], movementPattern=['lunge'],
    contraction=['dynamic', 'isometric'], plane=['sagittal'], bodyRegion=['lower'],
    primaryMuscles=[], secondaryMuscles=[], stabilizers=['abs'],
    stretchedMuscles=['hamstrings', 'hip-flexors', 'calves'],
    joints=[{'joint': 'hip', 'actions': ['flexion', 'extension']}, {'joint': 'knee', 'actions': ['flexion', 'extension']}, {'joint': 'ankle', 'actions': ['dorsiflexion']}],
    intensity='low', prerequisites=['floor-transfer', 'kneeling-tolerance', 'split-stance'], laterality='unilateral',
    jointStress=js(knee='low', lumbar='low', hip='low'),
    populationNotes=[{'population': 'beginner', 'flag': 'suitable', 'reasons': ['low-demand']}, {'population': 'older-adult', 'flag': 'modify', 'reasons': ['floor-transfer']}],
    sessionRole=['warmup', 'cooldown'], goals=['mobility', 'performance'],
    alternatives=['n-half-split', 's-lizard'], regressions=['s-kneel-hipflex'], progressions=['h-chair-progressive-front-split-native'],
    aiSummary={'zh': '后膝跪垫、双手扶砖，胯前送成低弓步停 2 秒，再后坐到后膝上方、前腿伸直勾脚尖停 2 秒，来回慢做。',
               'en': 'Kneel on the back knee with your hands on blocks beside the front foot; ease into a low lunge for 2 s, then sit back over the back knee with the front leg straight and toes up for 2 s, moving slowly back and forth; finish one side, then switch.'},
    confidence='high',
    diffReason='跪姿、双手扶砖、两个低强度拉伸位慢慢往返，不需要力量和平衡，定 1')

T['h-pigeon-back-leg-lift'] = dict(
    scenes=['home', 'gym', 'hotel'], space='mat', floorRequired=True, impact='none', sweat='none',
    requiredEquipment=['mat', 'block'], optionalEquipment=[], substitutes=[{'for': 'block', 'use': ['book'], 'loadNote': 'similar'}],
    trainingType=['mobility', 'stability-control'], movementPattern=['isolation'],
    contraction=['dynamic', 'isometric'], plane=['sagittal'], bodyRegion=['lower'],
    primaryMuscles=['glute-max'], secondaryMuscles=['hamstrings'], stabilizers=['abs'],
    stretchedMuscles=['hip-flexors'],
    joints=[{'joint': 'hip', 'actions': ['extension', 'external-rotation']}],
    intensity='low', prerequisites=['floor-transfer', 'kneeling-tolerance'], laterality='unilateral',
    jointStress=js(knee='low', lumbar='low', hip='low'),
    populationNotes=[{'population': 'older-adult', 'flag': 'modify', 'reasons': ['floor-transfer']}],
    sessionRole=['warmup', 'main'], goals=['mobility', 'performance'],
    alternatives=['h-9090-liftoff'], regressions=['s-pigeon'], progressions=[],
    aiSummary={'zh': '鸽子式双手扶砖坐高，后脚背贴垫不动，夹紧后腿一侧屁股把后膝和大腿抬离垫 3–5 厘米，停 2 秒轻放，一侧做完换边。',
               'en': 'In pigeon with your hands on blocks, keep the top of the back foot down and squeeze the back-leg glute to lift the back knee and thigh 3 to 5 cm off the mat, hold 2 s and lower softly; finish one side, then switch.'},
    confidence='medium',
    diffReason='鸽子式本身要一定开胯（s-pigeon 定 2），再加后腿主动抬起的臀部发力，但幅度只有几厘米、双手扶砖，定 2')

T['h-db-floor-fly-to-press'] = dict(
    scenes=['home', 'gym', 'hotel'], space='mat', floorRequired=True, impact='none', sweat='moderate',
    requiredEquipment=['dumbbell', 'mat'], optionalEquipment=[], substitutes=[{'for': 'dumbbell', 'use': ['water-bottle'], 'loadNote': 'lighter'}],
    trainingType=['strength'], movementPattern=['isolation', 'push-horizontal'],
    contraction=['dynamic'], plane=['transverse', 'sagittal'], bodyRegion=['upper'],
    primaryMuscles=['chest'], secondaryMuscles=['deltoids', 'triceps'], stabilizers=['biceps', 'rotator-cuff'],
    joints=[{'joint': 'shoulder', 'actions': ['horizontal-abduction', 'horizontal-adduction']}, {'joint': 'elbow', 'actions': ['flexion', 'extension']},
            {'joint': 'forearm', 'actions': ['pronation', 'supination']}],
    intensity='moderate', prerequisites=['floor-transfer'], laterality='bilateral',
    jointStress=js(shoulder='low'),
    populationNotes=[{'population': 'older-adult', 'flag': 'modify', 'reasons': ['floor-transfer']}, {'population': 'pregnancy', 'flag': 'modify', 'reasons': ['supine-position']}],
    sessionRole=['main'], goals=['strength', 'hypertrophy'],
    alternatives=['h-db-floor-press'], regressions=['h-db-floor-fly', 'h-db-floor-press'], progressions=[],
    aiSummary={'zh': '仰卧屈膝双手各拿一只哑铃，掌心相对微屈肘向两侧打开到大臂碰垫，再屈肘把哑铃收到胸口两侧、掌心转向脚，推回胸口上方。',
               'en': 'Lying with knees bent, open two dumbbells out to the sides with soft elbows until the upper arms touch the mat, bend the elbows to bring them to the sides of the chest, palms toward the feet, then press back up.'},
    confidence='high',
    diffReason='仰卧轻哑铃双侧动作，飞鸟和地板卧推都是 1 级，连起来要多控一段转手和换路线，定 2')

T['h-kang-squat'] = dict(
    scenes=['home', 'gym', 'hotel', 'outdoor'], space='in-place', floorRequired=False, impact='none', sweat='moderate',
    requiredEquipment=[], optionalEquipment=[], substitutes=[],
    trainingType=['strength'], movementPattern=['hinge', 'squat'],
    contraction=['dynamic'], plane=['sagittal'], bodyRegion=['lower', 'core'],
    primaryMuscles=['glute-max', 'hamstrings', 'quadriceps'], secondaryMuscles=['erectors', 'adductors'], stabilizers=['abs', 'deltoids'],
    joints=[{'joint': 'hip', 'actions': ['flexion', 'extension']}, {'joint': 'knee', 'actions': ['flexion', 'extension']},
            {'joint': 'ankle', 'actions': ['dorsiflexion']}, {'joint': 'shoulder', 'actions': ['isometric-hold']}],
    intensity='moderate', prerequisites=['deep-squat-range'], laterality='bilateral',
    jointStress=js(knee='low', lumbar='low', hip='low'),
    populationNotes=[], sessionRole=['main'], goals=['strength'],
    alternatives=['h-squat', 'h-good-morning'], regressions=['h-good-morning', 'h-squat'], progressions=[],
    aiSummary={'zh': '双臂前平举，背平俯身到上身近水平，保持上身角度沉到深蹲底、胸口抬到约 45 度，再回到俯身后站直，练屁股和大腿。',
               'en': 'Arms out in front, hinge with a flat back until the chest is near level, sink the hips into a squat as the chest rises to about 45 degrees, return to the hinge and stand, for glutes and the fronts and backs of the thighs.'},
    confidence='medium',
    diffReason='徒手双侧，早安式和徒手深蹲都是 1 级；连起来要在铰链位控制背平再下沉，比单做多一段控制，定 2')

T['h-bear-to-squat'] = dict(
    scenes=['home', 'gym', 'hotel'], space='mat', floorRequired=True, impact='none', sweat='moderate',
    requiredEquipment=['mat'], optionalEquipment=[], substitutes=[{'for': 'mat', 'use': ['towel'], 'loadNote': 'similar'}],
    trainingType=['strength', 'mobility'], movementPattern=['squat', 'anti-extension'],
    contraction=['dynamic', 'isometric'], plane=['sagittal'], bodyRegion=['lower', 'core', 'upper'],
    primaryMuscles=['quadriceps', 'glute-max', 'abs'], secondaryMuscles=['deltoids', 'hip-flexors', 'calves'], stabilizers=['serratus', 'triceps', 'erectors'],
    joints=[{'joint': 'hip', 'actions': ['flexion', 'extension']}, {'joint': 'knee', 'actions': ['flexion', 'extension']},
            {'joint': 'ankle', 'actions': ['dorsiflexion']}, {'joint': 'shoulder', 'actions': ['flexion']}, {'joint': 'wrist', 'actions': ['extension']}],
    intensity='moderate', prerequisites=['wrist-loading', 'floor-transfer', 'deep-squat-range'], laterality='bilateral',
    jointStress=js(knee='low', lumbar='low', hip='low', ankle='low', shoulder='low', wrist='moderate'),
    populationNotes=[], sessionRole=['main', 'warmup'], goals=['strength', 'mobility'],
    alternatives=['h-kneel-to-squat', 'h-bear-rock-back'], regressions=['h-bear-rock-back', 'h-squat'], progressions=[],
    aiSummary={'zh': '从膝盖悬空的熊式往后坐到深蹲底、双臂前伸停一下，再前倾按手回熊式，练大腿、屁股和腹部。',
               'en': 'From a bear hold with the knees hovering, sit back into the bottom of a squat with the arms forward, pause, then lean forward and plant the hands back into the bear, for thighs, glutes and abs.'},
    confidence='medium',
    diffReason='徒手双侧；熊式悬膝前后摇与徒手深蹲各 1–2 级，连起来要在手离垫、脚跟落地时控制重心，定 2')

for i in sys.argv[1:]:
    a = T[i]
    tp = os.path.join(ROOT, 'catalog/production/v3-text/%s.json' % i)
    text = json.load(open(tp, encoding='utf-8'))
    d = {'format': 'pose-hub-ai-tags@1', 'id': i, 'vocabularyVersion': '0.2.0', 'status': 'ai-draft',
         'source': {'text': 'catalog/production/v3-text/%s.json' % i, 'textSha256Lf': sha(tp), 'spec': 'drill-anim/specs/%s.js' % i, 'catalogV1': None}}
    for k in ('scenes', 'space', 'floorRequired', 'impact', 'sweat', 'requiredEquipment', 'optionalEquipment', 'substitutes', 'trainingType',
              'movementPattern', 'contraction', 'plane', 'bodyRegion', 'primaryMuscles', 'secondaryMuscles', 'stabilizers', 'stretchedMuscles', 'joints'):
        if k in a: d[k] = a[k]
    d['difficulty'] = text['tags']['difficulty']
    for k in ('intensity', 'prerequisites', 'laterality', 'jointStress', 'populationNotes', 'sessionRole', 'goals', 'alternatives', 'regressions',
              'progressions', 'aiSummary', 'confidence'):
        d[k] = a[k]
    d['notes'] = [{'field': 'difficulty', 'existing': None, 'chosen': d['difficulty'],
                   'reason': 'fitness-r14（qua，2026-12-06）新动作，与 v3 tags.difficulty 同值：' + a['diffReason']}] + a.get('notes', [])
    d['reviewNotes'] = ['fitness-r14 qua 线（分支 qua/fitness-r14），family fitness-r14-qua；未登记 candidates/index 之外的发布清单，待发布分支处理。']
    open(os.path.join(ROOT, 'catalog/ai-tags/actions/%s.json' % i), 'w', encoding='utf-8', newline='\n').write(json.dumps(d, ensure_ascii=False, indent=2) + '\n')
    print('wrote', i)
