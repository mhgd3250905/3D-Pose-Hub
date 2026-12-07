#!/usr/bin/env python3
"""fitness-meta-r1 batch A (qua): catalog/ai-tags/actions/<id>.json for 14 actions, pinned to the current v3-text (textSha256Lf).
Copy of write_ai_tags.py (shared, not edited) with this batch's rows."""
import hashlib, json
from pathlib import Path
REPO = Path(__file__).resolve().parents[2]

def sha_lf(p): return hashlib.sha256(p.read_bytes().replace(b'\r\n', b'\n')).hexdigest()
JS0 = {'knee': 'none', 'lumbar': 'none', 'shoulder': 'none', 'wrist': 'none', 'neck': 'none', 'ankle': 'none', 'hip': 'none'}
DIFF_NOTE = lambda d, why: {'field': 'difficulty', 'existing': None, 'chosen': d, 'reason': f'fitness-meta-r1（2026-12-05）新动作，与 v3 tags.difficulty 同值：{why}'}
MAT3 = ['home', 'gym', 'hotel']
BEG_FLOOR = {'population': 'older-adult', 'flag': 'modify', 'reasons': ['floor-transfer']}
PRONE_PREG = {'population': 'pregnancy', 'flag': 'caution', 'reasons': ['prone-position']}

def row(**k):
    base = dict(space='in-place', floorRequired=False, impact='none', sweat='light', requiredEquipment=[], optionalEquipment=[], substitutes=[],
                contraction=['dynamic'], stabilizers=[], prerequisites=[], populationNotes=[], sessionRole=['main'],
                alternatives=[], regressions=[], progressions=[], confidence='high', jointStress=dict(JS0))
    js = k.pop('js', {}); base.update(k); base['jointStress'].update(js); return base

ROWS = {
 'h-prone-scorpion': row(
  scenes=MAT3, space='mat', floorRequired=True, requiredEquipment=['mat'], trainingType=['mobility', 'dynamic-stretch'],
  movementPattern=['rotation'], plane=['transverse'], bodyRegion=['core', 'lower'],
  primaryMuscles=['obliques', 'glute-max'], secondaryMuscles=['hip-flexors', 'erectors'], stabilizers=['scapular'],
  stretchedMuscles=['hip-flexors', 'obliques'],
  joints=[{'joint': 'hip', 'actions': ['extension', 'rotation']}, {'joint': 'lumbar-spine', 'actions': ['rotation']}, {'joint': 'knee', 'actions': ['flexion']}],
  difficulty=2, intensity='low', prerequisites=['floor-transfer'], laterality='alternating', js={'lumbar': 'moderate', 'hip': 'low'},
  populationNotes=[PRONE_PREG, BEG_FLOOR], sessionRole=['warmup', 'cooldown'], goals=['mobility', 'desk-relief'],
  alternatives=['h-kneeling-thread-needle'],
  aiSummary={'zh': '俯卧手成 T 字，屈膝把一条腿翻到身体另一侧脚尖点垫，肩膀压着不动，左右轮流，活动胯和腰。', 'en': 'Face down with arms in a T, swing a bent leg over to the far side while the shoulders stay down, alternating; hip and lower-back mobility.'},
  why='腰要转到较大范围、需要肩膀压住不动的协调，定 2'),
 'h-squat-to-stand': row(
  scenes=['home', 'gym', 'hotel', 'outdoor'], trainingType=['mobility', 'dynamic-stretch'], movementPattern=['squat', 'hinge'],
  plane=['sagittal'], bodyRegion=['lower'], primaryMuscles=['hamstrings', 'adductors'], secondaryMuscles=['glute-max', 'quadriceps', 'calves'],
  stretchedMuscles=['hamstrings', 'adductors', 'calves'],
  joints=[{'joint': 'hip', 'actions': ['flexion']}, {'joint': 'knee', 'actions': ['flexion', 'extension']}, {'joint': 'ankle', 'actions': ['dorsiflexion']}],
  difficulty=2, intensity='low', prerequisites=['deep-squat-range'], laterality='bilateral', js={'knee': 'low', 'hip': 'low', 'ankle': 'low'},
  populationNotes=[{'population': 'hypertension', 'flag': 'caution', 'reasons': ['head-below-heart']}], sessionRole=['warmup'], goals=['mobility'],
  aiSummary={'zh': '弯腰勾住鞋尖，手不松开蹲到底再抬臀伸腿回到体前屈，往返做，活动胯和大腿后侧。', 'en': 'Hook your fingers over your toes, sink into a deep squat, then lift the hips into a forward fold; hip and hamstring mobility.'},
  why='要能脚跟着地蹲到底，定 2'),
 'h-tall-kneeling-hip-hinge': row(
  scenes=MAT3, space='mat', floorRequired=True, requiredEquipment=['mat'], optionalEquipment=['towel'], trainingType=['strength'],
  movementPattern=['hinge'], plane=['sagittal'], bodyRegion=['lower'], primaryMuscles=['glute-max', 'hamstrings'], secondaryMuscles=['erectors'],
  stabilizers=['abs'], joints=[{'joint': 'hip', 'actions': ['flexion', 'extension']}],
  difficulty=1, intensity='low', prerequisites=['kneeling-tolerance'], laterality='bilateral', js={'knee': 'low', 'lumbar': 'low'},
  sessionRole=['warmup', 'main'], goals=['strength', 'posture'], progressions=['h-good-morning'],
  aiSummary={'zh': '跪直后屁股往后推、平背前倾约 45 度，再夹臀把胯送回跪直，练臀和大腿后侧、学会用胯发力。', 'en': 'From tall kneeling, push the hips back with a flat back to about 45 degrees, then squeeze the glutes to come up; glutes and hamstrings.'},
  why='跪姿支撑面大、自重小幅，第一次就能做对，定 1'),
 'h-side-lying-neck-lift': row(
  scenes=MAT3, space='mat', floorRequired=True, requiredEquipment=['mat', 'towel'], trainingType=['strength'], movementPattern=['isolation'],
  plane=['frontal'], bodyRegion=['upper'], primaryMuscles=['neck'], secondaryMuscles=['upper-traps'],
  joints=[{'joint': 'cervical-spine', 'actions': ['lateral-flexion']}],
  difficulty=1, intensity='low', prerequisites=['floor-transfer'], laterality='unilateral', js={'neck': 'low'},
  populationNotes=[BEG_FLOOR], goals=['strength', 'posture', 'desk-relief'], alternatives=['t-standing-neck-isometric'],
  aiSummary={'zh': '侧躺头枕毛巾卷，把头往上侧抬到与身体一条线再慢慢放回，一侧做完翻身换边，练脖子侧面。', 'en': 'Lying on your side with the head on a towel roll, tip the head up in line with the body and lower it; side-of-neck strength, one side then the other.'},
  why='只抬头的小幅动作，躺着支撑面大，定 1'),
 'h-db-waiter-march': row(
  scenes=['home', 'gym'], impact='low', requiredEquipment=['dumbbell'], substitutes=[{'for': 'dumbbell', 'use': ['water-bottle'], 'loadNote': 'lighter'}],
  trainingType=['stability-control', 'strength'], movementPattern=['carry', 'gait', 'anti-lateral-flexion'], contraction=['isometric', 'dynamic'],
  plane=['frontal', 'sagittal'], bodyRegion=['full'], primaryMuscles=['deltoids', 'obliques'], secondaryMuscles=['triceps', 'upper-traps', 'serratus', 'hip-flexors'],
  stabilizers=['abs', 'rotator-cuff', 'hip-abductors'],
  joints=[{'joint': 'shoulder', 'actions': ['isometric-hold']}, {'joint': 'scapulothoracic', 'actions': ['upward-rotation']}, {'joint': 'hip', 'actions': ['flexion', 'extension']}],
  difficulty=2, intensity='moderate', prerequisites=['overhead-range'], laterality='unilateral', js={'shoulder': 'moderate', 'lumbar': 'low'},
  goals=['strength', 'posture'], alternatives=['h-db-farmer-walk'], regressions=['h-db-farmer-walk'],
  aiSummary={'zh': '一只手把哑铃举在头顶伸直，原地轮流提膝到胯高，计时，身体不歪，一侧做完换手，练肩膀和腰两侧。', 'en': 'Timed in-place march with one dumbbell locked out overhead, body staying upright; shoulders and the sides of the waist, then switch hands.'},
  why='单手过头负重 + 踏步不歪，需要基本肩部活动度和控制，定 2'),
 'h-side-plank-reach-through-straight': row(
  scenes=MAT3, space='mat', floorRequired=True, requiredEquipment=['mat'], trainingType=['strength', 'stability-control'],
  movementPattern=['rotation', 'anti-lateral-flexion'], contraction=['dynamic', 'isometric'], plane=['transverse', 'frontal'], bodyRegion=['core', 'upper'],
  primaryMuscles=['obliques', 'abs'], secondaryMuscles=['deltoids', 'serratus', 'glute-max'], stabilizers=['hip-abductors', 'rotator-cuff', 'scapular'],
  joints=[{'joint': 'thoracic-spine', 'actions': ['rotation']}, {'joint': 'shoulder', 'actions': ['isometric-hold', 'flexion', 'horizontal-adduction']}, {'joint': 'wrist', 'actions': ['isometric-hold']}],
  difficulty=3, intensity='moderate', prerequisites=['wrist-loading', 'plank-30s'], laterality='unilateral', js={'wrist': 'moderate', 'shoulder': 'moderate', 'lumbar': 'low'},
  populationNotes=[{'population': 'beginner', 'flag': 'modify', 'reasons': ['abdominal-pressure']}], goals=['strength', 'performance'],
  aiSummary={'zh': '直臂侧桥，上面的手从指天转到穿过胸口下方再打开，屁股一直抬着，一侧做完换边，练腰两侧和肩膀。', 'en': 'Straight-arm side plank, threading the top arm under the chest and opening back to the ceiling with the hips up; obliques and shoulders, one side then the other.'},
  why='单手直臂全身侧撑还要转体，新手撑不满，定 3；退阶下膝跪地'),
 'h-camel-pose': row(
  scenes=MAT3, space='mat', floorRequired=True, requiredEquipment=['mat'], trainingType=['static-stretch'], movementPattern=[], contraction=['isometric'],
  plane=['sagittal'], bodyRegion=['full'], primaryMuscles=[], secondaryMuscles=['glute-max'], stretchedMuscles=['hip-flexors', 'chest', 'quadriceps', 'abs'],
  joints=[{'joint': 'thoracic-spine', 'actions': ['extension']}, {'joint': 'lumbar-spine', 'actions': ['extension']}, {'joint': 'hip', 'actions': ['extension']}, {'joint': 'shoulder', 'actions': ['extension']}],
  difficulty=2, intensity='low', prerequisites=['kneeling-tolerance'], laterality='bilateral', js={'lumbar': 'moderate', 'knee': 'low', 'neck': 'low'},
  populationNotes=[{'population': 'pregnancy', 'flag': 'caution', 'reasons': ['end-range-stretch']}], sessionRole=['cooldown'], goals=['mobility', 'posture'],
  aiSummary={'zh': '跪立把胯往前推、抬胸后仰，双手扶住脚跟停住 30 秒，打开胸口和大腿前侧。', 'en': 'Kneeling backbend: hips forward, chest lifted, hands on the heels, held for 30 seconds; opens the chest and front of the thighs.'},
  why='后仰扶脚跟需要一定的胸背柔韧，扶不到可扶腰，定 2'),
 'h-cross-legged-sit-to-stand': row(
  scenes=MAT3, space='mat', floorRequired=True, requiredEquipment=['mat'], optionalEquipment=['chair'], sweat='moderate',
  trainingType=['strength', 'balance'], movementPattern=['squat'], plane=['sagittal'], bodyRegion=['lower'],
  primaryMuscles=['quadriceps', 'glute-max'], secondaryMuscles=['adductors', 'hip-flexors', 'calves'], stabilizers=['abs', 'hip-rotators'],
  joints=[{'joint': 'hip', 'actions': ['flexion', 'extension', 'external-rotation']}, {'joint': 'knee', 'actions': ['flexion', 'extension']}, {'joint': 'ankle', 'actions': ['dorsiflexion']}],
  difficulty=3, intensity='moderate', prerequisites=['floor-transfer', 'deep-squat-range'], laterality='bilateral', js={'knee': 'moderate', 'hip': 'low', 'ankle': 'low'},
  populationNotes=[{'population': 'older-adult', 'flag': 'modify', 'reasons': ['floor-transfer', 'balance-demand']}, {'population': 'overweight', 'flag': 'modify', 'reasons': ['floor-transfer']}],
  goals=['strength', 'performance'], alternatives=['h-chair-sit-to-stand'], regressions=['h-chair-sit-to-stand'],
  aiSummary={'zh': '盘腿坐在垫上、双臂前举，前倾收脚不用手直接站起，再原路蹲低坐回，练腿臀力量和协调。', 'en': 'From a cross-legged seat with arms forward, stand up without using your hands and sit back down the same way; leg strength and coordination.'},
  why='不扶手从地上起身需要深蹲活动度和腿部力量，新手常做不满，定 3'),
 'h-db-cuban-press': row(
  scenes=['home', 'gym'], requiredEquipment=['dumbbell'], substitutes=[{'for': 'dumbbell', 'use': ['water-bottle'], 'loadNote': 'lighter'}],
  trainingType=['strength'], movementPattern=['push-vertical'], plane=['frontal', 'transverse'], bodyRegion=['upper'],
  primaryMuscles=['rotator-cuff', 'deltoids'], secondaryMuscles=['scapular', 'upper-traps', 'triceps'], stabilizers=['abs', 'serratus'],
  joints=[{'joint': 'shoulder', 'actions': ['abduction', 'external-rotation', 'flexion']}, {'joint': 'elbow', 'actions': ['flexion', 'extension']}, {'joint': 'scapulothoracic', 'actions': ['upward-rotation']}],
  difficulty=2, intensity='low', prerequisites=['overhead-range'], laterality='bilateral', js={'shoulder': 'moderate'},
  sessionRole=['warmup', 'main'], goals=['strength', 'posture'], alternatives=['h-db-arnold-press'],
  aiSummary={'zh': '轻哑铃提肘到肩高、小臂往上转到竖直，再推过头顶，原路放回，练肩膀后侧和外转。', 'en': 'Light dumbbells: lift the elbows to shoulder height, turn the forearms up, press overhead and reverse; rear shoulders and external rotation.'},
  why='三段动作要协调、需要肩部外转活动度，定 2'),
 'h-side-lying-oblique-v-up': row(
  scenes=MAT3, space='mat', floorRequired=True, requiredEquipment=['mat'], trainingType=['strength'], movementPattern=['isolation'],
  plane=['frontal'], bodyRegion=['core'], primaryMuscles=['obliques'], secondaryMuscles=['hip-abductors', 'abs'], stabilizers=['erectors'],
  joints=[{'joint': 'lumbar-spine', 'actions': ['lateral-flexion']}, {'joint': 'hip', 'actions': ['abduction']}],
  difficulty=2, intensity='moderate', prerequisites=['floor-transfer'], laterality='unilateral', js={'lumbar': 'low', 'hip': 'low'},
  populationNotes=[BEG_FLOOR], goals=['strength'],
  aiSummary={'zh': '侧躺把上身和并拢的双腿同时抬起成 V 字再放下，一侧做完翻身换边，练腰两侧。', 'en': 'Lying on your side, lift the upper body and stacked legs together into a V and lower; obliques, one side then the other.'},
  why='两头同时抬起要协调和腰侧力量，定 2'),
 'h-prone-reverse-snow-angel': row(
  scenes=MAT3, space='mat', floorRequired=True, requiredEquipment=['mat'], trainingType=['strength'], movementPattern=['isolation'],
  plane=['frontal', 'transverse'], bodyRegion=['upper'], primaryMuscles=['scapular'], secondaryMuscles=['deltoids', 'rotator-cuff', 'erectors'],
  joints=[{'joint': 'shoulder', 'actions': ['abduction', 'external-rotation']}, {'joint': 'scapulothoracic', 'actions': ['retraction', 'upward-rotation']}, {'joint': 'thoracic-spine', 'actions': ['extension']}],
  difficulty=2, intensity='low', prerequisites=['floor-transfer'], laterality='bilateral', js={'shoulder': 'low', 'lumbar': 'low'},
  populationNotes=[PRONE_PREG], goals=['posture', 'strength', 'desk-relief'], alternatives=['h-wall-angel'],
  aiSummary={'zh': '俯卧胸口和手微微抬离垫子，伸直的胳膊从体侧画半圆到头顶再画回，练上背和肩胛周围。', 'en': 'Face down with chest and hands just off the mat, sweep straight arms from your sides to overhead and back; upper back and shoulder blades.'},
  why='胳膊悬空画大半圆需要上背耐力和肩部活动度，定 2'),
 'h-db-upright-row': row(
  scenes=['home', 'gym'], requiredEquipment=['dumbbell'], substitutes=[{'for': 'dumbbell', 'use': ['water-bottle', 'backpack'], 'loadNote': 'lighter'}],
  trainingType=['strength'], movementPattern=['pull-vertical'], plane=['frontal'], bodyRegion=['upper'],
  primaryMuscles=['deltoids', 'upper-traps'], secondaryMuscles=['biceps', 'forearms', 'scapular'], stabilizers=['abs', 'erectors'],
  joints=[{'joint': 'shoulder', 'actions': ['abduction', 'internal-rotation']}, {'joint': 'elbow', 'actions': ['flexion']}, {'joint': 'scapulothoracic', 'actions': ['elevation', 'upward-rotation']}],
  difficulty=2, intensity='moderate', laterality='bilateral', js={'shoulder': 'moderate', 'wrist': 'low'},
  goals=['strength', 'hypertrophy'], alternatives=['h-db-overhead-shrug'],
  aiSummary={'zh': '站姿双哑铃从大腿前沿身体拉到胸口下方，手肘领路、不超过肩高，练肩膀侧面和上斜方。', 'en': 'Standing dumbbell pull from the thighs to just below the chest, elbows leading and no higher than the shoulders; side shoulders and upper traps.'},
  why='轻中负重的常见肩部动作，需注意手肘高度，定 2'),
 'h-band-overhead-pull-apart': row(
  scenes=['home', 'gym', 'hotel'], requiredEquipment=['band'], substitutes=[{'for': 'band', 'use': ['towel'], 'loadNote': 'lighter'}],
  trainingType=['strength', 'mobility'], movementPattern=['pull-vertical'], plane=['frontal'], bodyRegion=['upper'],
  primaryMuscles=['scapular', 'deltoids'], secondaryMuscles=['rotator-cuff', 'lats'], stabilizers=['abs'],
  joints=[{'joint': 'shoulder', 'actions': ['adduction', 'abduction']}, {'joint': 'scapulothoracic', 'actions': ['retraction', 'depression']}],
  difficulty=1, intensity='low', prerequisites=['overhead-range'], laterality='bilateral', js={'shoulder': 'low'},
  sessionRole=['warmup', 'main'], goals=['posture', 'desk-relief', 'strength'], alternatives=['h-band-pull-apart'],
  aiSummary={'zh': '双手握弹力带举过头顶，伸长胳膊往两侧拉开到手与头同高、带子落到脑后，再回头顶，练上背和肩后侧。', 'en': 'Band held overhead, pull it apart and lower the arms to head height with the band behind your head, then return; upper back and rear shoulders.'},
  why='轻阻力站姿动作、跟着口令就能做对，定 1'),
 'h-band-bent-over-row': row(
  scenes=['home', 'gym', 'hotel'], requiredEquipment=['band'], trainingType=['strength'], movementPattern=['pull-horizontal', 'hinge'],
  contraction=['dynamic', 'isometric'], plane=['sagittal'], bodyRegion=['upper'],
  primaryMuscles=['lats', 'scapular'], secondaryMuscles=['biceps', 'forearms', 'deltoids'], stabilizers=['erectors', 'hamstrings', 'glute-max'],
  joints=[{'joint': 'shoulder', 'actions': ['extension']}, {'joint': 'elbow', 'actions': ['flexion']}, {'joint': 'scapulothoracic', 'actions': ['retraction']}, {'joint': 'hip', 'actions': ['isometric-hold']}],
  difficulty=2, intensity='moderate', prerequisites=['hip-hinge', 'neutral-spine'], laterality='bilateral', js={'lumbar': 'moderate'},
  goals=['strength', 'posture'], alternatives=['h-band-row'], regressions=['h-band-row'],
  aiSummary={'zh': '双脚踩住弹力带中段、平背俯身约 45 度，手肘贴身把两端拉到肋骨旁，练背阔和上背。', 'en': 'Stand on the band, hinge to about 45 degrees with a flat back, and row both ends to your ribs; lats and upper back.'},
  why='俯身平背保持 + 划船，需要会屁股后坐保持背平，定 2'),
}

KEYS = ['scenes', 'space', 'floorRequired', 'impact', 'sweat', 'requiredEquipment', 'optionalEquipment', 'substitutes',
        'trainingType', 'movementPattern', 'contraction', 'plane', 'bodyRegion', 'primaryMuscles', 'secondaryMuscles', 'stabilizers', 'stretchedMuscles', 'joints',
        'difficulty', 'intensity', 'prerequisites', 'laterality', 'jointStress', 'populationNotes', 'sessionRole', 'goals',
        'alternatives', 'regressions', 'progressions', 'aiSummary', 'confidence']
for aid, r in ROWS.items():
    tp = REPO / f'catalog/production/v3-text/{aid}.json'
    text = json.loads(tp.read_text('utf-8'))
    assert text['tags']['difficulty'] == r['difficulty'], aid
    why = r.pop('why')
    out = {'format': 'pose-hub-ai-tags@1', 'id': aid, 'vocabularyVersion': '0.2.0', 'status': 'ai-draft',
           'source': {'text': f'catalog/production/v3-text/{aid}.json', 'textSha256Lf': sha_lf(tp), 'spec': f'drill-anim/specs/{aid}.js', 'catalogV1': None}}
    out.update({k: r[k] for k in KEYS if k in r})
    out['notes'] = [DIFF_NOTE(r['difficulty'], why)]
    out['reviewNotes'] = ['fitness-meta-r1 批次 A，未登记 candidates/index，待发布分支处理。']
    (REPO / f'catalog/ai-tags/actions/{aid}.json').write_text(json.dumps(out, ensure_ascii=False, indent=2) + '\n', 'utf-8')
    print(aid, out['source']['textSha256Lf'][:12])
