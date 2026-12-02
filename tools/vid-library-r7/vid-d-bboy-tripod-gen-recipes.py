#!/usr/bin/env python3
"""Video clip library r7 (2026-12-02, Breaking popular-science static pose No.2, tripod freeze tucked): write
catalog/production/vid-library-r7/recipes/vid-d-bboy-tripod-{q34,side}.json for drill-anim/specs/vid-d-bboy-tripod.js (makePose / makeSpec
imported from vid-d-baby-freeze-v5.js, BF base from -cross.js). Copy of gen-recipes-v7.py (that file and the baby-freeze recipes are unchanged). Base = the v11 world's-greatest-stretch q34 recipe
(catalog/production/vid-library-r5/recipes/vr5-wgs-q34.json, unchanged: model, V5 native hands, joint corrections), copied with only
  - id / nameZh / spec (+ specSha256Lf) / vidDepsSha256Lf (the spec's shared-lib deps);
  - camera: dir per view, fit = head / palms / toes / pelvis / knees, fitTimeline true (the pose is static, so it is the one pose);
  - output.exerciseMat false (no mat: floor y = 0, transparent background);
  - vid block; sampledOnly true, the four review flags false.
   python3 tools/vid-library-r7/vid-d-bboy-tripod-gen-recipes.py [--check]"""
import copy, hashlib, json, os, sys
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
BASE = 'catalog/production/vid-library-r5/recipes/vr5-wgs-q34.json'
SPECS = {'tripod': ('drill-anim/specs/vid-d-bboy-tripod.js', '收腿', ['drill-anim/specs/vid-d-baby-freeze-v5.js', 'drill-anim/specs/vid-d-baby-freeze-cross.js'])}
DEPS = ['drill-anim/lib/home-anim.mjs', 'drill-anim/lib/flare2-r2.mjs', 'drill-anim/lib/ss-geo.mjs', 'tools/flare2-moves-r3/v5/v5r2-ext.js']
VIEWS = {'q34': ('斜前 3/4', [-0.62, 0.38, 0.69]), 'side': ('正侧', [0, 0.02, 1])}
OUT = os.path.join(ROOT, 'catalog/production/vid-library-r7/recipes')
lf = lambda p: hashlib.sha256(open(os.path.join(ROOT, p), 'rb').read().decode('utf-8').replace('\r\n', '\n').encode('utf-8')).hexdigest()
check = '--check' in sys.argv
os.makedirs(OUT, exist_ok=True)
base = json.load(open(os.path.join(ROOT, BASE), encoding='utf-8'))
changed = []
for var, (SPEC, legZh, extra) in SPECS.items():
  for v, (zh, d) in VIEWS.items():
    rec = copy.deepcopy(base)
    rid = 'vid-d-bboy-%s-%s' % (var, v)
    rec['id'] = rid; rec['nameZh'] = 'Breaking 定格 三角支撑 tripod freeze（' + legZh + '，头 + 双掌三点着地，双膝搭肘上方，' + zh + '）'
    rec['spec'] = SPEC; rec['specSha256Lf'] = lf(SPEC)
    rec['vidDepsSha256Lf'] = {p: lf(p) for p in DEPS + extra}
    rec['camera'].update({'dir': d, 'fit': ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee'], 'at': 0.0, 'fitTimeline': True})
    rec['output']['exerciseMat'] = False
    rec['adaptation'] = {'status': 'video-library-r7-sample', 'method': 'Static still (1 s loop of one pose); copy of the v11 WGS recipe skeleton (model / hands / corrections), no mat.'}
    rec['source'] = {'registry': 'catalog/vid-library/index.json', 'usage': 'video-library'}
    rec['vid'] = {'library': 'vid-library-r7', 'render': rid, 'still': True, 'baseRecipe': BASE, 'baseRecipeSha256Lf': lf(BASE),
                  'why': '新编 %s（Breaking 科普静态姿态 No.2：三角支撑 tripod freeze，%s：头顶前额发际线区域 + 双掌三点着地，双膝搭在上臂肘上方后外侧，臀部高叠在三角上方，双脚离地脚尖绷）；q34 与 side 同一 spec，取景同 baby freeze v7' % (SPEC.split('/')[-1][:-3], legZh)}
    rec['sampledOnly'] = True
    for k in ('fullCycleValidated', 'reviewed', 'userAccepted', 'releaseEligible'):
        rec[k] = False
    text = json.dumps(rec, ensure_ascii=False, indent=2) + '\n'
    f = os.path.join(OUT, rid + '.json')
    old = open(f, encoding='utf-8').read() if os.path.exists(f) else None
    if old != text:
        changed.append(rid)
        if not check: open(f, 'w', encoding='utf-8', newline='\n').write(text)
print(json.dumps({'changed': changed}))
if check and changed: sys.exit(1)
