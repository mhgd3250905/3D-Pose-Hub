#!/usr/bin/env python3
"""Write catalog/ai-tags/actions/<id>.json for the fitness-meta-r1 samples, pinned to the current v3-text (textSha256Lf)."""
import hashlib, json
from pathlib import Path
REPO = Path(__file__).resolve().parents[2]

def sha_lf(p): return hashlib.sha256(p.read_bytes().replace(b'\r\n', b'\n')).hexdigest()
JS0 = {'knee': 'none', 'lumbar': 'none', 'shoulder': 'none', 'wrist': 'none', 'neck': 'none', 'ankle': 'none', 'hip': 'none'}
DIFF_NOTE = lambda d, why: {'field': 'difficulty', 'existing': None, 'chosen': d, 'reason': f'fitness-meta-r1（2026-12-05）新动作，与 v3 tags.difficulty 同值：{why}'}

ROWS = {
 'h-reverse-lunge-knee-drive': dict(
  scenes=['home', 'gym', 'hotel', 'outdoor'], space='in-place', floorRequired=False, impact='none', sweat='moderate',
  requiredEquipment=[], optionalEquipment=['chair'], substitutes=[], trainingType=['strength', 'balance'],
  movementPattern=['lunge'], contraction=['dynamic'], plane=['sagittal'], bodyRegion=['lower'],
  primaryMuscles=['quadriceps', 'glute-max'], secondaryMuscles=['hip-flexors', 'hamstrings'], stabilizers=['abs', 'hip-abductors', 'calves'],
  joints=[{'joint': 'hip', 'actions': ['flexion', 'extension']}, {'joint': 'knee', 'actions': ['flexion', 'extension']}, {'joint': 'ankle', 'actions': ['dorsiflexion']}],
  difficulty=2, intensity='moderate', prerequisites=['split-stance', 'single-leg-unsupported'], laterality='alternating',
  jointStress={**JS0, 'knee': 'low', 'hip': 'low'},
  populationNotes=[{'population': 'beginner', 'flag': 'modify', 'reasons': ['balance-demand']}, {'population': 'older-adult', 'flag': 'modify', 'reasons': ['balance-demand']}],
  sessionRole=['main'], goals=['strength', 'fat-loss', 'performance'],
  alternatives=['h-reverse-lunge'], regressions=['h-reverse-lunge'], progressions=[],
  aiSummary={'zh': '后撤弓步蹲到底，前脚蹬起站直并把后膝提到胯高，左右轮流，练腿臀和单腿站稳。', 'en': 'Reverse lunge that drives up into a standing knee lift, alternating legs; builds legs, glutes and one-leg balance.'},
  confidence='high', why='比后撤弓步多一段单腿提膝站稳，与后撤弓步同档 2；入门者晃可迈小步或扶椅'),
 'h-db-farmer-walk': dict(
  scenes=['home', 'gym'], space='in-place', floorRequired=False, impact='none', sweat='light',
  requiredEquipment=['dumbbell'], optionalEquipment=[], substitutes=[{'for': 'dumbbell', 'use': ['backpack', 'water-bottle'], 'loadNote': 'lighter'}],
  trainingType=['strength', 'stability-control'], movementPattern=['carry', 'gait'], contraction=['isometric', 'dynamic'], plane=['sagittal', 'frontal'], bodyRegion=['full'],
  primaryMuscles=['forearms'], secondaryMuscles=['upper-traps', 'scapular'], stabilizers=['abs', 'obliques', 'erectors', 'glute-max'],
  joints=[{'joint': 'wrist', 'actions': ['isometric-hold']}, {'joint': 'scapulothoracic', 'actions': ['depression']}, {'joint': 'hip', 'actions': ['flexion', 'extension']}],
  difficulty=2, intensity='moderate', prerequisites=[], laterality='bilateral',
  jointStress={**JS0, 'lumbar': 'low', 'shoulder': 'low'},
  populationNotes=[], sessionRole=['main'], goals=['strength', 'posture', 'performance'],
  alternatives=['h-bilateral-farmer-hold-native'], regressions=['h-bilateral-farmer-hold-native'], progressions=['h-suitcase-hold'],
  aiSummary={'zh': '双手各拎一只哑铃垂在体侧原地小步走，计时，练握力、上背和站直。', 'en': 'Timed in-place march holding a dumbbell at each side; builds grip, upper back and tall posture.'},
  confidence='high', why='比原地双手持铃保持（1）多了走动中保持不晃，定 2'),
 'h-db-arnold-press': dict(
  scenes=['home', 'gym'], space='in-place', floorRequired=False, impact='none', sweat='light',
  requiredEquipment=['dumbbell'], optionalEquipment=[], substitutes=[{'for': 'dumbbell', 'use': ['water-bottle'], 'loadNote': 'lighter'}],
  trainingType=['strength'], movementPattern=['push-vertical'], contraction=['dynamic'], plane=['frontal', 'transverse'], bodyRegion=['upper'],
  primaryMuscles=['deltoids'], secondaryMuscles=['triceps', 'upper-traps', 'serratus'], stabilizers=['abs', 'erectors', 'rotator-cuff'],
  joints=[{'joint': 'shoulder', 'actions': ['abduction', 'flexion', 'external-rotation']}, {'joint': 'elbow', 'actions': ['extension', 'flexion']},
          {'joint': 'forearm', 'actions': ['pronation', 'supination']}, {'joint': 'scapulothoracic', 'actions': ['upward-rotation']}],
  difficulty=2, intensity='moderate', prerequisites=['overhead-range'], laterality='bilateral',
  jointStress={**JS0, 'lumbar': 'low', 'shoulder': 'moderate'},
  populationNotes=[], sessionRole=['main'], goals=['strength', 'hypertrophy'],
  alternatives=['h-db-press'], regressions=['h-db-press'], progressions=[],
  aiSummary={'zh': '站姿双哑铃从下巴前掌心朝内起，边推边转腕到头顶掌心朝前，练肩前侧和中束。', 'en': 'Standing dumbbell press that turns the palms from facing you to facing forward overhead; front and side shoulders.'},
  confidence='high', why='转腕推举对肩活动范围要求比普通哑铃推举高，同档 2'),
}

for aid, r in ROWS.items():
    tp = REPO / f'catalog/production/v3-text/{aid}.json'
    text = json.loads(tp.read_text('utf-8'))
    assert text['tags']['difficulty'] == r['difficulty'], aid
    why = r.pop('why')
    out = {'format': 'pose-hub-ai-tags@1', 'id': aid, 'vocabularyVersion': '0.2.0', 'status': 'ai-draft',
           'source': {'text': f'catalog/production/v3-text/{aid}.json', 'textSha256Lf': sha_lf(tp), 'spec': f'drill-anim/specs/{aid}.js', 'catalogV1': None}}
    out.update({k: r[k] for k in ['scenes', 'space', 'floorRequired', 'impact', 'sweat', 'requiredEquipment', 'optionalEquipment', 'substitutes',
        'trainingType', 'movementPattern', 'contraction', 'plane', 'bodyRegion', 'primaryMuscles', 'secondaryMuscles', 'stabilizers', 'joints',
        'difficulty', 'intensity', 'prerequisites', 'laterality', 'jointStress', 'populationNotes', 'sessionRole', 'goals',
        'alternatives', 'regressions', 'progressions', 'aiSummary', 'confidence']})
    out['notes'] = [DIFF_NOTE(r['difficulty'], why)]
    out['reviewNotes'] = ['fitness-meta-r1 样板，未登记 candidates/index，待发布分支处理。']
    (REPO / f'catalog/ai-tags/actions/{aid}.json').write_text(json.dumps(out, ensure_ascii=False, indent=2) + '\n', 'utf-8')
    print(aid, out['source']['textSha256Lf'])
