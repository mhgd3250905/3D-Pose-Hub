#!/usr/bin/env python3
"""Video clip library r6 (2026-12-02): write catalog/production/vid-library-r6/recipes/<render-id>.json for every render of kind "hub" in
tools/vid-library-r6/clips.json. Unlike r2-r5, the base recipe here is the v11 world's-greatest-stretch recipe itself
(catalog/production/vid-library-r5/recipes/vr5-wgs-<cam>.json, unchanged), copied as is with only
  - id / nameZh = the r6 render;
  - spec (+ specSha256Lf) = the r6 spec; vidDepsSha256Lf pins its shared-lib deps (+ the v11 spec it was copied from, for provenance);
  - a "vid" block (library, render, base recipe + sha256) and sampledOnly true / the four review flags false; adaptation/source say r6.
So camera, model, hands, output (mat), joint corrections are the v11 ones byte for byte. The right-version clips reuse the v11 recipes
directly (no new recipe). Nothing else is written.
   python3 tools/vid-library-r6/gen-recipes.py [--check]   (--check: exit 1 if any written recipe would change)"""
import copy, hashlib, json, os, sys
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
LIB = json.load(open(os.path.join(ROOT, 'tools/vid-library-r6/clips.json'), encoding='utf-8'))
OUT = os.path.join(ROOT, 'catalog/production/vid-library-r6/recipes')
_C = ['drill-anim/lib/home-anim.mjs', 'drill-anim/lib/flare2-r2.mjs', 'drill-anim/lib/ss-geo.mjs', 'tools/flare2-moves-r3/v5/v5r2-ext.js']
DEPS = {'drill-anim/specs/vid-c-wgs-p4-wrong-pelvis.js': _C}
lf = lambda p: hashlib.sha256(open(os.path.join(ROOT, p), 'rb').read().decode('utf-8').replace('\r\n', '\n').encode('utf-8')).hexdigest()
check = '--check' in sys.argv
os.makedirs(OUT, exist_ok=True)
changed, written = [], []
for r in LIB['renders']:
    if r['kind'] != 'hub' or r.get('reuse'):   # v11 renders: their recipe is used as is
        continue
    base = json.load(open(os.path.join(ROOT, r['baseRecipe']), encoding='utf-8'))
    rec = copy.deepcopy(base)
    rec['id'] = r['id']
    cam = r['id'].rsplit('-', 1)[1]
    rec['nameZh'] = '世界最伟大拉伸 P4 错误示范：骨盆跟着翻（' + ('斜前 3/4' if cam == 'q34' else '正侧') + '）'
    rec['spec'] = r['spec']
    rec['specSha256Lf'] = lf(rec['spec'])
    rec['vidDepsSha256Lf'] = {d: lf(d) for d in DEPS.get(r['spec'], [])}
    rec['adaptation'] = {'status': 'video-library-r6-sample',
                         'method': 'Copy of the v11 recipe (same camera / model / hands / mat); spec = v11 spec copy with the wrong P4 (pelvis rolls with the chest) only in 4.7-8.4 s.'}
    rec['source'] = {'copiedFromSpec': 'drill-anim/specs/vid-c-worlds-greatest-stretch.js', 'copiedFromSpecSha256Lf': lf('drill-anim/specs/vid-c-worlds-greatest-stretch.js'),
                     'v11ContentCommit': base.get('source', {}).get('contentCommit'), 'v11RenderCommit': base.get('source', {}).get('renderCommit'),
                     'registry': 'catalog/vid-library/index.json', 'usage': 'video-library'}
    rec['vid'] = {'library': LIB['library'], 'render': r['id'], 'baseRecipe': r['baseRecipe'], 'baseRecipeSha256Lf': lf(r['baseRecipe']), 'why': r.get('why', '')}
    rec['sampledOnly'] = True
    for k in ('fullCycleValidated', 'reviewed', 'userAccepted', 'releaseEligible'):
        rec[k] = False
    text = json.dumps(rec, ensure_ascii=False, indent=2) + '\n'
    f = os.path.join(OUT, r['id'] + '.json')
    old = open(f, encoding='utf-8', newline='').read().replace('\r\n', '\n') if os.path.exists(f) else None
    written.append(r['id'])
    if old != text:
        changed.append(r['id'])
        if not check:
            open(f, 'w', encoding='utf-8', newline='\n').write(text)
print(json.dumps({'recipes': written, 'changed': changed}, ensure_ascii=False))
if check and changed:
    sys.exit(1)
