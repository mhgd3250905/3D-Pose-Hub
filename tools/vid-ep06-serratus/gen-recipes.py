#!/usr/bin/env python3
"""EP.06 push-up plus clips (hark/vid-ep06-serratus, 2026-12-07): write catalog/production/vid-ep06-serratus/recipes/<render>.json for every
render in tools/vid-ep06-serratus/clips.json. Base recipe per render (unchanged: model training-human-v3-armfix 0.1.0-r2, support hands,
joint corrections, mat prop); only id / nameZh / spec (+ sha) / deps sha / camera / vid block change.
   python3 tools/vid-ep06-serratus/gen-recipes.py [--check]"""
import copy, hashlib, json, os, sys
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
LIB = json.load(open(os.path.join(ROOT, 'tools/vid-ep06-serratus/clips.json'), encoding='utf-8'))
DEPS = ['drill-anim/specs/_ep06-serratus.mjs', 'drill-anim/specs/_floor-pushup-r1.mjs', 'drill-anim/specs/t-kneeling-scap-pushup.js',
        'drill-anim/specs/h-kneeling-pushup-gc2.js']
OUT = os.path.join(ROOT, 'catalog/production/vid-ep06-serratus/recipes')
lf = lambda p: hashlib.sha256(open(os.path.join(ROOT, p), 'rb').read().decode('utf-8').replace('\r\n', '\n').encode('utf-8')).hexdigest()
check = '--check' in sys.argv
os.makedirs(OUT, exist_ok=True)
changed = []
for r in LIB['renders']:
    base = json.load(open(os.path.join(ROOT, r['baseRecipe']), encoding='utf-8'))
    rec = copy.deepcopy(base)
    rec['id'] = r['id']; rec['nameZh'] = r['nameZh']
    rec['spec'] = r['spec']; rec['specSha256Lf'] = lf(r['spec'])
    rec.pop('r2DepsSha256Lf', None)
    rec['vidDepsSha256Lf'] = {p: lf(p) for p in DEPS}
    rec['camera'] = {**{k: v for k, v in base['camera'].items() if k not in ('dir', 'fit', 'at', 'pad', 'k')}, **r['camera'], 'fitTimeline': True, 'drift': 0}
    rec['cameraScale'] = r.get('cameraScale', base.get('cameraScale', 1.15))
    rec['adaptation'] = {'status': 'vid-ep06-sample', 'method': 'EP.06 video clip; base recipe skeleton (model / support hands / corrections / mat) unchanged.'}
    rec['source'] = {'registry': 'tools/vid-ep06-serratus/clips.json', 'usage': 'video-library'}
    rec['vid'] = {'library': 'vid-ep06-serratus', 'render': r['id'], 'baseRecipe': r['baseRecipe'], 'baseRecipeSha256Lf': lf(r['baseRecipe']), 'why': r['why']}
    rec['sampledOnly'] = True
    for k in ('fullCycleValidated', 'reviewed', 'userAccepted', 'releaseEligible'):
        rec[k] = False
    text = json.dumps(rec, ensure_ascii=False, indent=2) + '\n'
    f = os.path.join(OUT, r['id'] + '.json')
    old = open(f, encoding='utf-8').read() if os.path.exists(f) else None
    if old != text:
        changed.append(r['id'])
        if not check: open(f, 'w', encoding='utf-8', newline='\n').write(text)
print(json.dumps({'changed': changed}))
if check and changed: sys.exit(1)
