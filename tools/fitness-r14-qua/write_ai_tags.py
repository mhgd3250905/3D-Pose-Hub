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
