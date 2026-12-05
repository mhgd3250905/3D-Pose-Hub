#!/usr/bin/env python3
"""fitness-meta-r1 batch D: write catalog/ai-tags/actions/<id>.json pinned to the current v3-text (textSha256Lf). Copy of write_ai_tags.py with batch-D rows."""
import hashlib, json
from pathlib import Path
REPO = Path(__file__).resolve().parents[2]

def sha_lf(p): return hashlib.sha256(p.read_bytes().replace(b'\r\n', b'\n')).hexdigest()
JS0 = {'knee': 'none', 'lumbar': 'none', 'shoulder': 'none', 'wrist': 'none', 'neck': 'none', 'ankle': 'none', 'hip': 'none'}
DIFF_NOTE = lambda d, why: {'field': 'difficulty', 'existing': None, 'chosen': d, 'reason': f'fitness-meta-r1（2026-12-05）新动作，与 v3 tags.difficulty 同值：{why}'}
J = lambda joint, *a: {'joint': joint, 'actions': list(a)}
BEG = lambda *r: {'population': 'beginner', 'flag': 'modify', 'reasons': list(r)}
OLD = lambda *r: {'population': 'older-adult', 'flag': 'modify', 'reasons': list(r)}

ROWS = {
 'h-chest-slide-isolation': dict(
  scenes=['home', 'office', 'gym', 'hotel', 'outdoor'], space='in-place', floorRequired=False, impact='none', sweat='none',
  requiredEquipment=[], optionalEquipment=[], substitutes=[], trainingType=['mobility'], movementPattern=[], contraction=['dynamic'],
  plane=['frontal'], bodyRegion=['core'], primaryMuscles=['obliques'], secondaryMuscles=['abs'], stabilizers=['erectors', 'deltoids'],
  stretchedMuscles=[], joints=[J('thoracic-spine', 'lateral-flexion'), J('lumbar-spine', 'lateral-flexion')],
  difficulty=1, intensity='low', prerequisites=[], laterality='alternating', jointStress={**JS0, 'lumbar': 'low'},
  populationNotes=[], sessionRole=['warmup'], goals=['mobility', 'desk-relief', 'performance'],
  alternatives=[], regressions=[], progressions=[],
  aiSummary={'zh': '站着胯不动、胸口左右平移，活动腰两侧和肋骨，适合热身或工间做。', 'en': 'Standing rib-cage side slide with hips still; loosens the sides and ribs, good as a warm-up or desk break.'},
  confidence='medium', why='站着小幅活动、无负重，入门 1'),
 'h-chair-lateral-leg-swing': dict(
  scenes=['home', 'office', 'gym', 'hotel'], space='in-place', floorRequired=False, impact='none', sweat='light',
  requiredEquipment=['chair'], optionalEquipment=[], substitutes=[{'for': 'chair', 'use': ['wall', 'table'], 'loadNote': 'similar'}],
  trainingType=['dynamic-stretch', 'mobility'], movementPattern=[], contraction=['dynamic'], plane=['frontal'], bodyRegion=['lower'],
  primaryMuscles=['hip-abductors', 'adductors'], secondaryMuscles=['glute-max'], stabilizers=['abs', 'calves'],
  stretchedMuscles=['adductors', 'hip-abductors'], joints=[J('hip', 'abduction', 'adduction')],
  difficulty=1, intensity='low', prerequisites=['single-leg-supported'], laterality='unilateral', jointStress={**JS0, 'hip': 'low'},
  populationNotes=[OLD('balance-demand')], sessionRole=['warmup'], goals=['mobility', 'performance'],
  alternatives=['t-wall-leg-arc-swing'], regressions=[], progressions=[],
  aiSummary={'zh': '扶椅单腿站，另一条直腿左右钟摆，练腿前热身活动胯两侧和大腿内侧。', 'en': 'Chair-supported side-to-side leg swing; a warm-up that loosens the outer hips and inner thighs.'},
  confidence='high', why='扶椅、动态摆腿，入门 1'),
 'h-half-kneeling-hip-rock': dict(
  scenes=['home', 'gym', 'hotel'], space='mat', floorRequired=True, impact='none', sweat='none',
  requiredEquipment=['mat'], optionalEquipment=['towel'], substitutes=[{'for': 'mat', 'use': ['towel'], 'loadNote': 'similar'}],
  trainingType=['dynamic-stretch', 'mobility'], movementPattern=['lunge'], contraction=['dynamic'], plane=['sagittal'], bodyRegion=['lower'],
  primaryMuscles=['glute-max'], secondaryMuscles=['abs'], stabilizers=['hip-abductors'],
  stretchedMuscles=['hip-flexors', 'quadriceps'], joints=[J('hip', 'extension'), J('knee', 'flexion')],
  difficulty=1, intensity='low', prerequisites=['kneeling-tolerance'], laterality='unilateral', jointStress={**JS0, 'knee': 'low', 'lumbar': 'low', 'hip': 'low'},
  populationNotes=[OLD('floor-transfer')], sessionRole=['warmup', 'cooldown'], goals=['mobility', 'desk-relief', 'posture'],
  alternatives=['s-kneel-hipflex'], regressions=[], progressions=[],
  aiSummary={'zh': '半跪夹紧后侧屁股、胯前后摇，动态拉开胯前和大腿前面，久坐后或练腿前做。', 'en': 'Half-kneeling hip rock with the back glute squeezed; dynamic stretch for the front of the hip and thigh.'},
  confidence='high', why='半跪动态拉伸，入门 1'),
 'h-supine-toe-reach-crunch': dict(
  scenes=['home', 'gym', 'hotel'], space='mat', floorRequired=True, impact='none', sweat='light',
  requiredEquipment=['mat'], optionalEquipment=[], substitutes=[{'for': 'mat', 'use': ['towel'], 'loadNote': 'similar'}],
  trainingType=['strength'], movementPattern=['isolation'], contraction=['dynamic'], plane=['sagittal'], bodyRegion=['core'],
  primaryMuscles=['abs'], secondaryMuscles=['obliques'], stabilizers=['hip-flexors'], stretchedMuscles=[],
  joints=[J('thoracic-spine', 'flexion'), J('hip', 'isometric-hold')],
  difficulty=2, intensity='moderate', prerequisites=['floor-transfer'], laterality='bilateral', jointStress={**JS0, 'neck': 'low'},
  populationNotes=[{'population': 'pregnancy', 'flag': 'caution', 'reasons': ['supine-position', 'abdominal-pressure']},
                   {'population': 'postpartum', 'flag': 'caution', 'reasons': ['abdominal-pressure']}],
  sessionRole=['main'], goals=['strength', 'hypertrophy'], alternatives=['h-crunch'], regressions=['h-crunch'], progressions=[],
  aiSummary={'zh': '仰卧双腿竖直，卷腹时手够脚尖，练肚子上半段，居家垫上做。', 'en': 'Lying crunch with legs straight up, reaching for the toes; targets the upper abs on a mat.'},
  confidence='high', why='比普通卷腹多一份举腿和卷高，定 2'),
 'h-plank-alternating-arm-reach': dict(
  scenes=['home', 'gym', 'hotel'], space='mat', floorRequired=True, impact='none', sweat='light',
  requiredEquipment=['mat'], optionalEquipment=[], substitutes=[{'for': 'mat', 'use': ['towel'], 'loadNote': 'similar'}],
  trainingType=['stability-control', 'strength'], movementPattern=['anti-rotation', 'anti-extension'], contraction=['isometric', 'dynamic'],
  plane=['transverse', 'sagittal'], bodyRegion=['core'], primaryMuscles=['abs', 'deltoids'], secondaryMuscles=['obliques', 'triceps'],
  stabilizers=['serratus', 'glute-max', 'quadriceps'], stretchedMuscles=[],
  joints=[J('shoulder', 'flexion'), J('wrist', 'isometric-hold'), J('elbow', 'isometric-hold')],
  difficulty=2, intensity='moderate', prerequisites=['plank-30s', 'wrist-loading'], laterality='alternating',
  jointStress={**JS0, 'wrist': 'moderate', 'shoulder': 'low', 'lumbar': 'low'},
  populationNotes=[BEG('abdominal-pressure')], sessionRole=['main'], goals=['strength', 'posture'],
  alternatives=['rotator-cuff-A', 'h-plank-side-step'], regressions=[], progressions=[],
  aiSummary={'zh': '直臂平板左右手轮流前伸，身子不转不晃，练肚子和肩膀的稳。', 'en': 'High plank with alternating forward arm reaches, body kept square; abs and shoulder stability.'},
  confidence='high', why='直臂平板加单手离地，同俯撑交替触肩档 2'),
 'h-sumo-shoulder-twist': dict(
  scenes=['home', 'gym', 'hotel', 'outdoor'], space='in-place', floorRequired=False, impact='none', sweat='light',
  requiredEquipment=[], optionalEquipment=[], substitutes=[], trainingType=['mobility', 'dynamic-stretch'], movementPattern=['rotation', 'squat'],
  contraction=['dynamic', 'isometric'], plane=['transverse', 'frontal'], bodyRegion=['full'],
  primaryMuscles=['obliques', 'adductors'], secondaryMuscles=['quadriceps', 'glute-max'], stabilizers=['abs', 'erectors'],
  stretchedMuscles=['adductors'], joints=[J('thoracic-spine', 'rotation'), J('hip', 'abduction', 'external-rotation'), J('knee', 'flexion'), J('scapulothoracic', 'protraction')],
  difficulty=2, intensity='low', prerequisites=['deep-squat-range'], laterality='alternating', jointStress={**JS0, 'knee': 'low', 'hip': 'low'},
  populationNotes=[BEG('end-range-stretch')], sessionRole=['warmup'], goals=['mobility', 'performance'],
  alternatives=['h-sumo-pry'], regressions=[], progressions=[],
  aiSummary={'zh': '宽马步手撑大腿，左右轮流压肩转上背，开胯加上背转动的热身动作。', 'en': 'Wide sumo squat, hands on thighs, alternately pressing a shoulder in to twist; hip and upper-back warm-up.'},
  confidence='high', why='整组要蹲住宽马步，需要一点腿部力量和柔韧，定 2'),
 'h-bear-bird-dog': dict(
  scenes=['home', 'gym', 'hotel'], space='mat', floorRequired=True, impact='none', sweat='moderate',
  requiredEquipment=['mat'], optionalEquipment=[], substitutes=[{'for': 'mat', 'use': ['towel'], 'loadNote': 'similar'}],
  trainingType=['stability-control', 'strength'], movementPattern=['anti-rotation', 'anti-extension'], contraction=['isometric', 'dynamic'],
  plane=['transverse', 'sagittal'], bodyRegion=['full'], primaryMuscles=['abs', 'glute-max'], secondaryMuscles=['deltoids', 'quadriceps', 'erectors'],
  stabilizers=['obliques', 'serratus', 'hip-flexors'], stretchedMuscles=[],
  joints=[J('shoulder', 'flexion'), J('hip', 'extension'), J('wrist', 'isometric-hold'), J('knee', 'isometric-hold')],
  difficulty=3, intensity='moderate', prerequisites=['wrist-loading', 'plank-30s'], laterality='alternating',
  jointStress={**JS0, 'wrist': 'moderate', 'shoulder': 'low', 'lumbar': 'low'},
  populationNotes=[BEG('abdominal-pressure')], sessionRole=['main'], goals=['strength', 'posture'],
  alternatives=[], regressions=['w-bird-dog', 'h-bear-plank'], progressions=[],
  aiSummary={'zh': '熊式支撑膝盖悬空，轮流伸手和另一侧腿，比普通鸟狗更难，练腹臀和肩。', 'en': 'Bird dog from a hovering-knee bear plank, alternating arm and opposite leg; a harder bird dog for abs, glutes, shoulders.'},
  confidence='high', why='膝盖悬空加单手单脚支撑，新手要先会鸟狗和熊式支撑，定 3'),
 'h-skater-squat': dict(
  scenes=['home', 'gym', 'hotel', 'outdoor'], space='in-place', floorRequired=False, impact='none', sweat='moderate',
  requiredEquipment=[], optionalEquipment=['mat', 'chair'], substitutes=[], trainingType=['strength', 'balance'], movementPattern=['squat', 'lunge'],
  contraction=['dynamic'], plane=['sagittal'], bodyRegion=['lower'], primaryMuscles=['quadriceps', 'glute-max'], secondaryMuscles=['hamstrings'],
  stabilizers=['abs', 'hip-abductors', 'calves'], stretchedMuscles=[],
  joints=[J('knee', 'flexion', 'extension'), J('hip', 'flexion', 'extension'), J('ankle', 'dorsiflexion')],
  difficulty=3, intensity='moderate', prerequisites=['single-leg-unsupported', 'deep-squat-range'], laterality='unilateral',
  jointStress={**JS0, 'knee': 'moderate', 'hip': 'low', 'ankle': 'low'},
  populationNotes=[BEG('balance-demand'), OLD('balance-demand')], sessionRole=['main'], goals=['strength', 'performance', 'hypertrophy'],
  alternatives=[], regressions=['h-bulgarian', 'h-reverse-lunge'], progressions=[],
  aiSummary={'zh': '单脚站、后腿悬空往下蹲，徒手练大腿和屁股的单腿力量与平衡。', 'en': 'One-leg squat with the back knee drifting toward the floor; bodyweight single-leg strength and balance.'},
  confidence='high', why='不扶单腿深蹲，新手可能做不满，定 3'),
 'h-bowler-squat': dict(
  scenes=['home', 'gym', 'hotel', 'outdoor'], space='in-place', floorRequired=False, impact='none', sweat='moderate',
  requiredEquipment=[], optionalEquipment=['wall', 'chair'], substitutes=[], trainingType=['strength', 'balance'], movementPattern=['squat', 'hinge', 'rotation'],
  contraction=['dynamic'], plane=['sagittal', 'transverse', 'frontal'], bodyRegion=['lower'],
  primaryMuscles=['glute-max', 'hip-abductors'], secondaryMuscles=['quadriceps', 'hamstrings'], stabilizers=['abs', 'obliques', 'erectors', 'calves'], stretchedMuscles=[],
  joints=[J('hip', 'flexion', 'extension', 'internal-rotation'), J('knee', 'flexion', 'extension'), J('ankle', 'dorsiflexion')],
  difficulty=3, intensity='moderate', prerequisites=['single-leg-unsupported', 'hip-hinge'], laterality='unilateral',
  jointStress={**JS0, 'knee': 'low', 'hip': 'low', 'lumbar': 'low', 'ankle': 'low'},
  populationNotes=[BEG('balance-demand'), OLD('balance-demand')], sessionRole=['main'], goals=['strength', 'performance'],
  alternatives=[], regressions=['h-reverse-lunge'], progressions=[],
  aiSummary={'zh': '单腿蹲时后腿斜后划、手斜着够地，练屁股外侧和单腿站稳。', 'en': 'Single-leg squat with the free leg sweeping behind and a cross-body reach; side-glute strength and balance.'},
  confidence='medium', why='不扶单腿蹲加转体够地，定 3；spec 退修中'),
 'h-chair-sissy-squat': dict(
  scenes=['home', 'gym', 'hotel'], space='in-place', floorRequired=False, impact='none', sweat='moderate',
  requiredEquipment=['chair'], optionalEquipment=[], substitutes=[{'for': 'chair', 'use': ['wall', 'doorframe'], 'loadNote': 'similar'}],
  trainingType=['strength'], movementPattern=['squat'], contraction=['dynamic'], plane=['sagittal'], bodyRegion=['lower'],
  primaryMuscles=['quadriceps'], secondaryMuscles=['abs'], stabilizers=['calves', 'glute-max', 'tibialis'], stretchedMuscles=['hip-flexors'],
  joints=[J('knee', 'flexion', 'extension'), J('ankle', 'plantarflexion'), J('hip', 'isometric-hold')],
  difficulty=3, intensity='moderate', prerequisites=['single-leg-supported'], laterality='bilateral',
  jointStress={**JS0, 'knee': 'moderate', 'ankle': 'low'},
  populationNotes=[BEG('heavy-load')], sessionRole=['main'], goals=['strength', 'hypertrophy'],
  alternatives=[], regressions=['h-squat'], progressions=[],
  aiSummary={'zh': '扶椅踮脚、膝盖前顶身子后倒，徒手重练大腿前面，膝盖无不适的人用。', 'en': 'Chair-supported sissy squat on the toes, knees forward and body leaning back; heavy bodyweight quad work.'},
  confidence='medium', why='膝盖前顶后倒对大腿前面负荷大，新手可能做不满，定 3；spec 退修中'),
 'h-typewriter-pushup': dict(
  scenes=['home', 'gym', 'hotel'], space='mat', floorRequired=True, impact='none', sweat='moderate',
  requiredEquipment=[], optionalEquipment=['mat'], substitutes=[], trainingType=['strength'], movementPattern=['push-horizontal'],
  contraction=['dynamic', 'isometric'], plane=['sagittal', 'frontal'], bodyRegion=['upper'],
  primaryMuscles=['chest', 'triceps'], secondaryMuscles=['deltoids'], stabilizers=['abs', 'serratus', 'glute-max'], stretchedMuscles=[],
  joints=[J('shoulder', 'horizontal-adduction', 'horizontal-abduction'), J('elbow', 'flexion', 'extension'), J('wrist', 'isometric-hold')],
  difficulty=3, intensity='moderate', prerequisites=['pushup-10', 'wrist-loading'], laterality='bilateral',
  jointStress={**JS0, 'wrist': 'moderate', 'shoulder': 'moderate', 'elbow': None} if False else {**JS0, 'wrist': 'moderate', 'shoulder': 'moderate'},
  populationNotes=[BEG('heavy-load')], sessionRole=['main'], goals=['strength', 'hypertrophy'],
  alternatives=[], regressions=['h-kneeling-pushup', 'h-wide-pushup'], progressions=[],
  aiSummary={'zh': '宽距俯卧撑在底部左右平移，轮流压一只手，徒手进阶练胸和手臂后面。', 'en': 'Wide push-up that glides side to side at the bottom, loading one arm at a time; advanced chest and triceps.'},
  confidence='high', why='标准俯卧撑基础上单侧加重，新手要先能做 10 个俯卧撑，定 3'),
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
    out.update({k: r[k] for k in KEYS if k in r and not (k == 'stretchedMuscles' and not r[k])})
    out['notes'] = [DIFF_NOTE(r['difficulty'], why)]
    out['reviewNotes'] = ['fitness-meta-r1 批次 D，未登记 candidates/index/production family，待发布分支处理。']
    (REPO / f'catalog/ai-tags/actions/{aid}.json').write_text(json.dumps(out, ensure_ascii=False, indent=2) + '\n', 'utf-8')
    print(aid, out['source']['textSha256Lf'][:12])
