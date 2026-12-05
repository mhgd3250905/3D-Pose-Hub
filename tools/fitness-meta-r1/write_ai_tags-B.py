#!/usr/bin/env python3
"""fitness-meta-r1 batch B: write catalog/ai-tags/actions/<id>.json, pinned to the current v3-text (textSha256Lf). Copy of write_ai_tags.py with batch-B rows."""
import hashlib, json
from pathlib import Path
REPO = Path(__file__).resolve().parents[2]

def sha_lf(p): return hashlib.sha256(p.read_bytes().replace(b'\r\n', b'\n')).hexdigest()
JS0 = {'knee': 'none', 'lumbar': 'none', 'shoulder': 'none', 'wrist': 'none', 'neck': 'none', 'ankle': 'none', 'hip': 'none'}
DIFF_NOTE = lambda d, why: {'field': 'difficulty', 'existing': None, 'chosen': d, 'reason': f'fitness-meta-r1（2026-12-05）新动作，与 v3 tags.difficulty 同值：{why}'}
J = lambda joint, *acts: {'joint': joint, 'actions': list(acts)}
BEG_OK = [{'population': 'beginner', 'flag': 'suitable', 'reasons': ['low-demand']}]
SUP = [{'population': 'pregnancy', 'flag': 'modify', 'reasons': ['supine-position']}]
DB_SUB = [{'for': 'dumbbell', 'use': ['water-bottle'], 'loadNote': 'lighter'}]
COMMON = dict(floorRequired=False, impact='none', substitutes=[], optionalEquipment=[], populationNotes=[], alternatives=[], regressions=[], progressions=[], prerequisites=[], confidence='high')

ROWS = {
 'h-supine-band-march': dict(scenes=['home', 'gym', 'hotel'], space='mat', floorRequired=True, sweat='light',
  requiredEquipment=['mini-band'], optionalEquipment=['mat'], trainingType=['strength', 'stability-control'], movementPattern=['anti-extension'],
  contraction=['dynamic'], plane=['sagittal'], bodyRegion=['core', 'lower'], primaryMuscles=['abs', 'hip-flexors'], secondaryMuscles=['obliques'],
  stabilizers=['glute-max'], joints=[J('hip', 'flexion', 'extension'), J('lumbar-spine', 'isometric-hold')], difficulty=2, intensity='low',
  prerequisites=['floor-transfer'], laterality='alternating', jointStress=dict(JS0, hip='low', lumbar='low'), populationNotes=SUP,
  sessionRole=['warmup', 'main'], goals=['strength', 'posture'], alternatives=['o-supported-march'], regressions=['o-supported-march'],
  aiSummary={'zh': '仰卧屈膝、迷你带套脚，腰贴地左右轮流提膝，练腹部和髋前侧。', 'en': 'Lying on your back with a mini band round both feet, lift one knee at a time while the low back stays down; abs and hip flexors.'},
  why='仰卧不难，但弹力带加阻力、全程腰贴地需要一点腹部力量'),
 'h-db-side-bend': dict(scenes=['home', 'gym'], space='in-place', sweat='light', requiredEquipment=['dumbbell'], substitutes=DB_SUB,
  trainingType=['strength'], movementPattern=['isolation'], contraction=['dynamic'], plane=['frontal'], bodyRegion=['core'],
  primaryMuscles=['obliques'], secondaryMuscles=['erectors'], stabilizers=['forearms', 'glute-max'], joints=[J('lumbar-spine', 'lateral-flexion'), J('thoracic-spine', 'lateral-flexion')],
  difficulty=1, intensity='low', laterality='unilateral', jointStress=dict(JS0, lumbar='low'), populationNotes=BEG_OK,
  sessionRole=['main'], goals=['strength'], alternatives=['o-stand-sidebend'], regressions=['o-stand-sidebend'],
  aiSummary={'zh': '站姿单手拎哑铃，胯不动往哑铃侧弯再拉回，一侧做完换手，练腰两侧。', 'en': 'Standing side bend toward a dumbbell held in one hand, pulling back up with the other side; one side then the other.'},
  why='轻哑铃站姿侧弯，入门就能做'),
 'h-towel-overhead-side-bend': dict(scenes=['home', 'office', 'gym', 'hotel', 'outdoor'], space='in-place', sweat='none', requiredEquipment=['towel'],
  substitutes=[{'for': 'towel', 'use': ['band'], 'loadNote': 'similar'}], trainingType=['mobility', 'dynamic-stretch'], movementPattern=['isolation'],
  contraction=['dynamic'], plane=['frontal'], bodyRegion=['core', 'upper'], primaryMuscles=['obliques'], secondaryMuscles=['lats'], stabilizers=['deltoids'],
  stretchedMuscles=['obliques', 'lats'], joints=[J('lumbar-spine', 'lateral-flexion'), J('thoracic-spine', 'lateral-flexion'), J('shoulder', 'flexion')],
  difficulty=1, intensity='low', prerequisites=['overhead-range'], laterality='alternating', jointStress=dict(JS0), populationNotes=BEG_OK,
  sessionRole=['warmup', 'cooldown'], goals=['mobility', 'desk-relief'], alternatives=['o-stand-sidebend'],
  aiSummary={'zh': '双手拉直毛巾举过头，左右轮流侧弯并停一下，拉开身体两侧。', 'en': 'Towel held taut overhead, bend to each side in turn with a short pause to stretch the sides of the body.'},
  why='站着就能做的侧弯拉伸，入门'),
 'h-db-horse-stance-lateral-raise': dict(scenes=['home', 'gym'], space='in-place', sweat='moderate', requiredEquipment=['dumbbell'], substitutes=DB_SUB,
  trainingType=['strength'], movementPattern=['isolation'], contraction=['dynamic', 'isometric'], plane=['frontal'], bodyRegion=['upper', 'lower'],
  primaryMuscles=['deltoids'], secondaryMuscles=['upper-traps', 'quadriceps', 'adductors'], stabilizers=['glute-max', 'abs'],
  joints=[J('shoulder', 'abduction'), J('hip', 'isometric-hold'), J('knee', 'isometric-hold')], difficulty=2, intensity='moderate',
  laterality='bilateral', jointStress=dict(JS0, knee='low', shoulder='low'), sessionRole=['main'], goals=['strength', 'hypertrophy'],
  alternatives=['h-db-lateral'], regressions=['h-db-lateral'],
  aiSummary={'zh': '蹲住宽马步不动，双哑铃向两侧平举到肩高，练肩中束，同时练大腿。', 'en': 'Hold a wide horse stance and raise two dumbbells out to shoulder height; side shoulders plus a thigh hold.'},
  why='侧平举本身入门，但全程蹲马步要腿力，定 2'),
 'h-db-standing-alternating-front-raise': dict(scenes=['home', 'gym'], space='in-place', sweat='light', requiredEquipment=['dumbbell'], substitutes=DB_SUB,
  trainingType=['strength'], movementPattern=['isolation'], contraction=['dynamic'], plane=['sagittal'], bodyRegion=['upper'],
  primaryMuscles=['deltoids'], secondaryMuscles=['serratus', 'upper-traps'], stabilizers=['abs', 'erectors'], joints=[J('shoulder', 'flexion')],
  difficulty=1, intensity='low', laterality='alternating', jointStress=dict(JS0, shoulder='low'), populationNotes=BEG_OK,
  sessionRole=['main'], goals=['strength', 'hypertrophy'], alternatives=['h-db-front-raise'], progressions=['h-db-front-raise'],
  aiSummary={'zh': '站直，左右手轮流把哑铃伸直前平举到肩高，练肩前束。', 'en': 'Standing tall, raise one dumbbell at a time straight in front to shoulder height; front shoulders.'},
  why='轻哑铃、一次一只手，入门可做'),
 'h-horse-stance-twist-reach': dict(scenes=['home', 'gym', 'hotel', 'outdoor'], space='in-place', sweat='moderate', requiredEquipment=[],
  trainingType=['strength', 'mobility'], movementPattern=['rotation'], contraction=['dynamic', 'isometric'], plane=['transverse'], bodyRegion=['core', 'lower'],
  primaryMuscles=['obliques', 'quadriceps'], secondaryMuscles=['adductors', 'glute-max'], stabilizers=['deltoids', 'abs'],
  joints=[J('thoracic-spine', 'rotation'), J('hip', 'isometric-hold'), J('knee', 'isometric-hold')], difficulty=2, intensity='moderate',
  laterality='alternating', jointStress=dict(JS0, knee='low', lumbar='low'), sessionRole=['warmup', 'main'], goals=['strength', 'mobility'],
  aiSummary={'zh': '蹲住宽马步、双臂前平举，胸口带手臂左右轮流转，练腰侧和大腿。', 'en': 'Hold a wide horse stance with arms out front and turn the chest side to side; obliques and thighs.'},
  why='转体不难，但全程马步加平举要力量，定 2'),
 'h-split-stance-overhead-reach': dict(scenes=['home', 'office', 'gym', 'hotel', 'outdoor'], space='in-place', sweat='none', requiredEquipment=[],
  trainingType=['mobility', 'stability-control'], movementPattern=['anti-extension'], contraction=['dynamic'], plane=['sagittal'], bodyRegion=['upper', 'core'],
  primaryMuscles=['deltoids', 'abs'], secondaryMuscles=['serratus', 'scapular'], stabilizers=['glute-max', 'calves'],
  joints=[J('shoulder', 'flexion'), J('scapulothoracic', 'upward-rotation')], difficulty=1, intensity='low', prerequisites=['split-stance', 'overhead-range'],
  laterality='unilateral', jointStress=dict(JS0), populationNotes=BEG_OK, sessionRole=['warmup'], goals=['mobility', 'posture', 'desk-relief'],
  alternatives=['h-tall-kneeling-overhead-reach'], regressions=['h-tall-kneeling-overhead-reach'],
  aiSummary={'zh': '前后分腿站，双臂伸直举过头并停一下，肋骨收住不挺肚子，一侧做完换脚。', 'en': 'In a split stance, reach both straight arms overhead with ribs down; one front leg, then the other.'},
  why='徒手举手过头，入门可做'),
 'h-tall-kneeling-overhead-reach': dict(scenes=['home', 'gym', 'hotel'], space='mat', floorRequired=True, sweat='none', requiredEquipment=[], optionalEquipment=['mat'],
  trainingType=['mobility', 'stability-control'], movementPattern=['anti-extension'], contraction=['dynamic'], plane=['sagittal'], bodyRegion=['upper', 'core'],
  primaryMuscles=['deltoids', 'abs'], secondaryMuscles=['serratus', 'scapular'], stabilizers=['glute-max'],
  joints=[J('shoulder', 'flexion'), J('scapulothoracic', 'upward-rotation'), J('hip', 'isometric-hold')], difficulty=1, intensity='low',
  prerequisites=['kneeling-tolerance', 'overhead-range'], laterality='bilateral', jointStress=dict(JS0, knee='low'), populationNotes=BEG_OK,
  sessionRole=['warmup'], goals=['mobility', 'posture', 'desk-relief'], alternatives=['h-half-kneeling-overhead-reach'], progressions=['h-half-kneeling-overhead-reach'],
  aiSummary={'zh': '跪直夹紧屁股，双臂先平举再举过头顶停一下，练举手时腰不往前顶。', 'en': 'Kneeling tall with the butt squeezed, raise both arms forward then overhead; reach up without arching.'},
  why='跪姿徒手上举，入门可做'),
 'h-half-kneeling-overhead-reach': dict(scenes=['home', 'gym', 'hotel'], space='mat', floorRequired=True, sweat='none', requiredEquipment=[], optionalEquipment=['mat'],
  trainingType=['mobility', 'stability-control'], movementPattern=['anti-extension'], contraction=['dynamic'], plane=['sagittal'], bodyRegion=['upper', 'core'],
  primaryMuscles=['deltoids', 'abs'], secondaryMuscles=['serratus', 'hip-flexors'], stabilizers=['glute-max'], stretchedMuscles=['hip-flexors'],
  joints=[J('shoulder', 'flexion'), J('scapulothoracic', 'upward-rotation'), J('hip', 'extension')], difficulty=1, intensity='low',
  prerequisites=['kneeling-tolerance', 'overhead-range'], laterality='unilateral', jointStress=dict(JS0, knee='low'), populationNotes=BEG_OK,
  sessionRole=['warmup'], goals=['mobility', 'posture', 'desk-relief'], alternatives=['h-tall-kneeling-overhead-reach'], regressions=['h-tall-kneeling-overhead-reach'],
  aiSummary={'zh': '半跪、跪着那侧屁股夹紧，双臂伸直举过头停一下，一侧做完换腿，练举手不顶腰、拉胯前。', 'en': 'Half kneeling with the kneeling-side butt squeezed, reach both arms overhead; one side then the other.'},
  why='半跪徒手上举，入门可做'),
 'h-reverse-tabletop-hip-lift': dict(scenes=['home', 'gym', 'hotel'], space='mat', floorRequired=True, sweat='light', requiredEquipment=[], optionalEquipment=['mat'],
  trainingType=['strength'], movementPattern=['hinge'], contraction=['dynamic'], plane=['sagittal'], bodyRegion=['lower', 'upper'],
  primaryMuscles=['glute-max', 'hamstrings'], secondaryMuscles=['triceps', 'deltoids'], stabilizers=['abs', 'scapular'],
  joints=[J('hip', 'extension'), J('shoulder', 'extension'), J('wrist', 'extension')], difficulty=2, intensity='moderate',
  prerequisites=['floor-transfer', 'wrist-loading'], laterality='bilateral', jointStress=dict(JS0, wrist='moderate', shoulder='low'),
  sessionRole=['main'], goals=['strength', 'posture'], alternatives=['h-tabletop'],
  aiSummary={'zh': '坐在垫上手撑身后，手脚推地把髋抬到和肩膝一线停一下，练臀和大腿后侧。', 'en': 'Seated with hands behind you, press through hands and feet to lift the hips into a tabletop; glutes and hamstrings.'},
  why='要手腕撑体重、把髋顶平，定 2'),
 'h-pistol-box-squat': dict(scenes=['home', 'gym', 'hotel'], space='in-place', sweat='moderate', requiredEquipment=['chair'],
  trainingType=['strength', 'balance'], movementPattern=['squat'], contraction=['dynamic'], plane=['sagittal'], bodyRegion=['lower'],
  primaryMuscles=['quadriceps', 'glute-max'], secondaryMuscles=['hip-abductors', 'adductors', 'calves'], stabilizers=['abs', 'obliques'],
  joints=[J('knee', 'flexion', 'extension'), J('hip', 'flexion', 'extension'), J('ankle', 'dorsiflexion')], difficulty=3, intensity='high',
  prerequisites=['single-leg-unsupported'], laterality='unilateral', jointStress=dict(JS0, knee='moderate', hip='low'),
  populationNotes=[{'population': 'beginner', 'flag': 'modify', 'reasons': ['balance-demand']}, {'population': 'older-adult', 'flag': 'modify', 'reasons': ['balance-demand']}],
  sessionRole=['main'], goals=['strength', 'performance'], alternatives=['h-chair-sit-to-stand'], regressions=['h-chair-sit-to-stand'],
  aiSummary={'zh': '单腿站、另一条腿前伸，屁股往后蹲到轻点椅面再单腿站起，一侧做完换腿，练腿臀。', 'en': 'One-leg squat back to tap a chair seat and stand up again on the same leg; one side then the other.'},
  why='单腿蹲起，入门者常做不满，定 3'),
}
KEYS = ['scenes', 'space', 'floorRequired', 'impact', 'sweat', 'requiredEquipment', 'optionalEquipment', 'substitutes', 'trainingType', 'movementPattern',
        'contraction', 'plane', 'bodyRegion', 'primaryMuscles', 'secondaryMuscles', 'stabilizers', 'stretchedMuscles', 'joints', 'difficulty', 'intensity',
        'prerequisites', 'laterality', 'jointStress', 'populationNotes', 'sessionRole', 'goals', 'alternatives', 'regressions', 'progressions', 'aiSummary', 'confidence']

for aid, row in ROWS.items():
    r = {**COMMON, **row}
    tp = REPO / f'catalog/production/v3-text/{aid}.json'
    text = json.loads(tp.read_text('utf-8'))
    assert text['tags']['difficulty'] == r['difficulty'], aid
    spec = json.loads(next(REPO.glob(f'catalog/production/*/recipes/{aid}.json')).read_text('utf-8'))['spec']
    out = {'format': 'pose-hub-ai-tags@1', 'id': aid, 'vocabularyVersion': '0.2.0', 'status': 'ai-draft',
           'source': {'text': f'catalog/production/v3-text/{aid}.json', 'textSha256Lf': sha_lf(tp), 'spec': spec, 'catalogV1': None}}
    out.update({k: r[k] for k in KEYS if k in r})
    out['notes'] = [DIFF_NOTE(r['difficulty'], r['why'])]
    out['reviewNotes'] = ['fitness-meta-r1 批次 B，未登记 candidates/index，待发布分支处理。']
    (REPO / f'catalog/ai-tags/actions/{aid}.json').write_text(json.dumps(out, ensure_ascii=False, indent=2) + '\n', 'utf-8')
    print(aid, out['source']['textSha256Lf'][:12])
