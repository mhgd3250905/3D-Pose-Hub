#!/usr/bin/env python3
"""Video clip library r4 (2026-12-01; copy of tools/vid-library-r2/gen-recipes.py, r4 paths + r4 spec deps): write catalog/production/vid-library-r4/recipes/<render-id>.json for every render of kind "hub" in
tools/vid-library-r4/clips.json. A clip recipe = its base action recipe (the one the live pack r2-v40 was rendered from) copied as is, with
  - id = the render id (vr-...), so masters never collide with a training action's;
  - spec (+ specSha256Lf) replaced only when the render names its own spec (new vid-* specs);
  - camera merged with the render's camera (dir / fit / pad / k / at), every other camera key kept;
  - hands / output merged when the render gives them;
  - a "vid" block (library, render, base recipe + its sha256) and the four review flags false.
The training recipes, specs and media are not touched. Deps of the new specs (shared libs) are pinned in vidDepsSha256Lf, so a change
in them changes the recipe sha256 (produce.mjs then re-renders that render).
   python3 tools/vid-library-r4/gen-recipes.py [--check]   (--check: exit 1 if any written recipe would change)"""
import copy, hashlib, json, os, sys
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
LIB = json.load(open(os.path.join(ROOT, 'tools/vid-library-r4/clips.json'), encoding='utf-8'))
OUT = os.path.join(ROOT, 'catalog/production/vid-library-r4/recipes')
_C = ['drill-anim/lib/home-anim.mjs', 'drill-anim/lib/flare2-r2.mjs', 'drill-anim/lib/ss-geo.mjs', 'tools/flare2-moves-r3/v5/v5r2-ext.js']
DEPS = {'drill-anim/specs/vid-f-nod.js': _C + ['drill-anim/specs/vid-f-idle-stand.js'],
        'drill-anim/specs/vid-f-point-side.js': _C,
        'drill-anim/specs/vid-c-rub-lowback.js': _C,
        'drill-anim/specs/vid-c-proud-handsonhips.js': _C,
        'drill-anim/specs/vid-b-phone-upright.js': _C,
        'drill-anim/specs/vid-b-phone-neck.js': _C + ['drill-anim/specs/vid-b-phone-upright.js'],
        'drill-anim/specs/vid-b-sit-fig4-right.js': _C,
        'drill-anim/specs/vid-b-sit-fig4-wrong.js': _C + ['drill-anim/specs/vid-b-sit-fig4-right.js']}
lf = lambda p: hashlib.sha256(open(os.path.join(ROOT, p), 'rb').read().decode('utf-8').replace('\r\n', '\n').encode('utf-8')).hexdigest()
check = '--check' in sys.argv
os.makedirs(OUT, exist_ok=True)
changed, written = [], []
for r in LIB['renders']:
    if r['kind'] != 'hub':
        continue
    base = json.load(open(os.path.join(ROOT, r['baseRecipe']), encoding='utf-8'))
    rec = copy.deepcopy(base)
    rec['id'] = r['id']
    rec['nameZh'] = base['nameZh'] + '（素材库 ' + r['id'] + '）'
    if r.get('spec'):
        rec['spec'] = r['spec']
    rec['specSha256Lf'] = lf(rec['spec'])
    if r['spec'] if r.get('spec') else False:
        rec['vidDepsSha256Lf'] = {d: lf(d) for d in DEPS.get(r['spec'], [])}
    rec['camera'] = {**base['camera'], **r['camera']}
    if r.get('hands'):
        rec['hands'] = r['hands']
    if r.get('output'):
        rec['output'] = {**base['output'], **r['output']}
        if rec['output'].get('exerciseMat') is False:
            rec['output'].pop('matProp', None)
    rec['vid'] = {'library': LIB['library'], 'render': r['id'], 'baseRecipe': r['baseRecipe'], 'baseRecipeSha256Lf': lf(r['baseRecipe']),
                  'why': r.get('why', '')}
    for k in ('sampledOnly',):
        rec[k] = True
    for k in ('fullCycleValidated', 'reviewed', 'userAccepted', 'releaseEligible'):
        rec[k] = False
    text = json.dumps(rec, ensure_ascii=False, indent=2) + '\n'
    f = os.path.join(OUT, r['id'] + '.json')
    old = open(f, encoding='utf-8', newline='').read().replace('\r\n', '\n') if os.path.exists(f) else None   # a Windows CRLF checkout compares equal
    written.append(r['id'])
    if old != text:
        changed.append(r['id'])
        if not check:
            open(f, 'w', encoding='utf-8', newline='\n').write(text)
print(json.dumps({'recipes': written, 'changed': changed}, ensure_ascii=False))
if check and changed:
    sys.exit(1)
