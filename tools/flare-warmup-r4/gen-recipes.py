#!/usr/bin/env python3
"""Flare 练前热身 r4 (2026-11-27, branch codex/flare-warmup-r4): copy of tools/flare-warmup-r2/gen-recipes.py with r4 paths (plan tools/flare-warmup-r4/actions.json, recipes catalog/production/flare-warmup-r4/recipes/).
r2: copy of tools/flare-warmup-r1/gen-recipes.py with warm-up r2 paths (plan tools/flare-warmup-r2/actions.json, recipes catalog/production/flare-warmup-r2/recipes/).
r1: Flare 练前热身（开哥实战版）r1 (2026-11-25): copy of tools/flare2-moves-r3/gen-recipes.py with warm-up paths (recipes catalog/production/flare-warmup-r2/recipes/).
r3: Flare 2.0 moves r3 batch 2a (2026-11-21, copy of tools/flare2-moves-r2/gen-recipes.py with r3 paths and deps). r2: (2026-11-21, copy of tools/flare2-moves/gen-recipes.py; r1: copy of tools/thomas-sup/gen-recipes.py): write catalog/production/flare2-moves-r3/recipes/<id>.json
from tools/flare2-moves-r3/actions.json
(spec LF sha256 recomputed every run). Actions with "baseRecipe" (an existing action corrected here, s-9090) copy that recipe and swap the spec. Same recipe format/model/corrections as the remaining219-r1 production recipes.
   python3 tools/flare-warmup-r4/gen-recipes.py [--check]   (--check: fail if any written recipe would change)"""
import hashlib, json, os, sys
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
PLAN = json.load(open(os.path.join(ROOT, 'tools/flare-warmup-r4/actions.json'), encoding='utf-8'))
OUT = os.path.join(ROOT, 'catalog/production/flare-warmup-r4/recipes')
DEPS = ['drill-anim/lib/flare2-r2.mjs', 'drill-anim/lib/flare2-r3.mjs', 'tools/flare2-moves-r3/v5/v5r2-ext.js']
check = '--check' in sys.argv
os.makedirs(OUT, exist_ok=True)
changed = []
for a in PLAN['actions']:
    spec = a['spec']
    raw = open(os.path.join(ROOT, spec), 'rb').read().decode('utf-8').replace('\r\n', '\n').encode('utf-8')
    r = {
        'format': 'pose-hub-action-recipe@1', 'id': a['id'], 'nameZh': a['nameZh'], 'spec': spec,
        'specSha256Lf': hashlib.sha256(raw).hexdigest(),
        # r2: the specs import drill-anim/lib/flare2-r3.mjs and V5 draws them with v5/v5r2-ext.js; their hashes are part of the recipe
        # so produce.mjs re-renders an action when either changes (resume compares the recipe sha256)
        'r2DepsSha256Lf': {d: hashlib.sha256(open(os.path.join(ROOT, d), 'rb').read().decode('utf-8').replace('\r\n', '\n').encode('utf-8')).hexdigest() for d in DEPS},
        'model': {'profile': 'training-human-v3-armfix', 'version': '0.1.0-r2'},
        'hands': a['hands'],
        'camera': {**{'pad': 0.12, 'k': 0.9, 'drift': 0, 'fitTimeline': True, 'orbitDegrees': 0, 'frontSweepDegrees': 0}, **a.get('camera', {})},
        'cameraScale': a.get('cameraScale', 1.15),
        'output': {'groundShadow': False, 'cameraMotion': False, 'wholeCycleContentRect': True, 'fps': 30, 'exerciseMat': a.get('exerciseMat', True),
                   **({'matProp': a['matProp']} if a.get('matProp') else {})},
        **({'v5CrotchFix': a['v5CrotchFix']} if 'v5CrotchFix' in a else {}),
        'jointCorrections': [{'profile': 'upper-arm-contour-r3', 'version': '0.1.0-r3'}, {'profile': 'ankle-join-r5', 'version': '0.1.0-r5'}],
        **({k: a[k] for k in ('fixedCorrectionStack', 'fixedBarGrip', 'fixedDumbbellsHidden') if k in a}),
        'adaptation': {'status': 'flare-warmup-r4-draft', 'method': 'New spec authored in the sandbox (CPU solve + V5 low-res preview); V5 720p sample render pending on the render machine.'},
        'source': {'brief': 'Flare 练前热身 r4 2026-11-27（开哥 22:00 确认，只到样片）' + a['item'], 'plans': a['plans']},
        'sampledOnly': True, 'fullCycleValidated': False, 'reviewed': False, 'userAccepted': False, 'releaseEligible': False,
    }
    if a.get('baseRecipe'):
        # 2026-11-25 (开哥同意): an EXISTING action corrected on this branch (s-9090): its published recipe (file unchanged) is copied as is
        # (camera, output, appearance, corrections, history) and only the spec is replaced; the new recipe lives under this branch's dir
        r = json.load(open(os.path.join(ROOT, a['baseRecipe']), encoding='utf-8'))
        prev = r['spec']
        assert r['id'] == a['baseId'] and prev == a['baseSpec'], a['id']
        # r4: a VARIANT with a NEW id (glute-max-A-straight-line): only id / nameZh / spec (+ LF sha256) change; the original files are untouched
        r['id'] = a['id']; r['nameZh'] = a['nameZh']
        r['spec'] = spec; r['specSha256Lf'] = hashlib.sha256(raw).hexdigest()
        r['flareWarmupR4'] = {'branch': 'codex/flare-warmup-r4', 'date': '2026-11-27', 'baseRecipe': a['baseRecipe'], 'variantOf': a['baseId'], 'from': prev, 'to': spec,
                              'why': a['plans'], 'standard': 'tools/flare-warmup-r4/standards/' + a['id'] + '.json', 'reviewed': False}
        r['sampledOnly'] = True
        for k in ('reviewed', 'userAccepted', 'releaseEligible'): r[k] = False
    text = json.dumps(r, ensure_ascii=False, indent=2) + '\n'
    f = os.path.join(OUT, a['id'] + '.json')
    old = open(f, encoding='utf-8').read() if os.path.exists(f) else None
    if old != text:
        changed.append(a['id'])
        if not check: open(f, 'w', encoding='utf-8', newline='\n').write(text)
print(json.dumps({'recipes': len(PLAN['actions']), 'changed': changed}))
if check and changed: sys.exit(1)
