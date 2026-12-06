#!/usr/bin/env python3
"""fitness-r14 (qua, 2026-12-06): copy of tools/fitness-b12-hark/gen-recipes.py; only sandbox-passing actions go to recipes/; skipped ones to
   catalog/production/fitness-r14-qua/recipes-skipped/, work in progress to recipes-draft/ (the family recipes/ folder must hold exactly the family newIds for tools/ai-tags/validate.py).
fitness-b12-hark (2026-12-04): copy of tools/fitness-b8-hark (from b7)/gen-recipes.py, writes catalog/production/fitness-r14-qua/recipes.
   python3 tools/fitness-r14-qua/gen-recipes.py [--check]"""
import hashlib, json, os, sys
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
PLAN = json.load(open(os.path.join(ROOT, 'tools/fitness-r14-qua/actions.json'), encoding='utf-8'))
OUT = os.path.join(ROOT, 'catalog/production/fitness-r14-qua/recipes')
DEPS = ['drill-anim/lib/home-anim.mjs', 'drill-anim/lib/ss-geo.mjs']
lf = lambda p: hashlib.sha256(open(os.path.join(ROOT, p), 'rb').read().decode('utf-8').replace('\r\n', '\n').encode('utf-8')).hexdigest()
check = '--check' in sys.argv
os.makedirs(OUT, exist_ok=True)
changed = []
for a in PLAN['actions']:
    spec = a['spec']
    if not os.path.exists(os.path.join(ROOT, spec)): continue
    r = {
        'format': 'pose-hub-action-recipe@1', 'id': a['id'], 'nameZh': a['nameZh'], 'nameEn': a['nameEn'], 'spec': spec,
        'specSha256Lf': lf(spec),
        'r2DepsSha256Lf': {d: lf(d) for d in DEPS + a.get('deps', [])},
        'model': {'profile': 'training-human-v3-armfix', 'version': '0.1.0-r2'},
        'hands': a['hands'],
        'camera': {**{'pad': 0.12, 'k': 0.9, 'drift': 0, 'fitTimeline': True, 'orbitDegrees': 0, 'frontSweepDegrees': 0}, **a['camera']},
        'cameraScale': a.get('cameraScale', 1.15),
        'output': {'groundShadow': False, 'cameraMotion': False, 'wholeCycleContentRect': True, 'fps': 30, 'exerciseMat': a.get('exerciseMat', False)},
        'jointCorrections': [{'profile': 'upper-arm-contour-r3', 'version': '0.1.0-r3'}, {'profile': 'ankle-join-r5', 'version': '0.1.0-r5'}],
        'adaptation': {'status': 'source-designed', 'method': 'New spec authored in the sandbox (CPU solve + V5 low-res preview sheets); V5 mp4 left to the render machine.'},
        'source': {'brief': a.get('brief', PLAN['brief']) + '：' + a['item'], 'plans': a['plans'], 'selectedSpec': spec, **({'relatedPublishedAction': a['related']} if a.get('related') else {})},
        **a.get('recipeExtra', {}),
        'sampledOnly': True, 'fullCycleValidated': False, 'reviewed': False, 'userAccepted': False, 'releaseEligible': False,
    }
    text = json.dumps(r, ensure_ascii=False, indent=2) + '\n'
    st = a.get('status', '')
    d = OUT if st == 'sandbox-passing' else OUT + ('-skipped' if st.startswith('skipped') else '-draft')
    os.makedirs(d, exist_ok=True)
    for other in (OUT, OUT + '-skipped', OUT + '-draft'):
        o = os.path.join(other, a['id'] + '.json')
        if other != d and os.path.exists(o) and not check: os.remove(o)
    f = os.path.join(d, a['id'] + '.json')
    old = open(f, encoding='utf-8').read() if os.path.exists(f) else None
    if old != text:
        changed.append(a['id'])
        if not check: open(f, 'w', encoding='utf-8', newline='\n').write(text)
print(json.dumps({'recipes': len(PLAN['actions']), 'changed': changed}))
if check and changed: sys.exit(1)
