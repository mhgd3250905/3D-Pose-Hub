#!/usr/bin/env python3
"""fingers-out r1 (2026-11-26, branch codex/fingers-out-r1): write catalog/production/fingers-out-r1/recipes/<id>.json and
catalog/production/fingers-out-r1/text/<id>.json from tools/fingers-out-r1/actions.json. Variant = NEW id: the original action's
published recipe (file unchanged, "baseRecipe") is copied as is (model, hands, camera, output, mat, appearance, corrections, history)
and only id / nameZh / spec (+ LF sha256, and the spec deps hash when the base recipe has one) change; the original text draft
("baseText", file unchanged) is copied with only id / name / sources changed. Same pattern as the baseRecipe path of
tools/flare-warmup-r2/gen-recipes.py.
   python3 tools/fingers-out-r1/gen-recipes.py [--check]   (--check: fail if any written file would change)"""
import hashlib, json, os, sys
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
PLAN = json.load(open(os.path.join(ROOT, 'tools/fingers-out-r1/actions.json'), encoding='utf-8'))
OUT = os.path.join(ROOT, 'catalog/production/fingers-out-r1')
SUF_ZH, SUF_EN = '（手指朝外）', ' (Fingers Out)'
lf = lambda p: hashlib.sha256(open(os.path.join(ROOT, p), 'rb').read().decode('utf-8').replace('\r\n', '\n').encode('utf-8')).hexdigest()
check = '--check' in sys.argv
changed = []
def put(f, obj):
    text = json.dumps(obj, ensure_ascii=False, indent=2) + '\n'
    old = open(f, encoding='utf-8').read() if os.path.exists(f) else None
    if old != text:
        changed.append(os.path.relpath(f, ROOT))
        if not check:
            os.makedirs(os.path.dirname(f), exist_ok=True); open(f, 'w', encoding='utf-8', newline='\n').write(text)
for a in PLAN['actions']:
    r = json.load(open(os.path.join(ROOT, a['baseRecipe']), encoding='utf-8'))
    assert r['id'] == a['baseId'] and r['spec'] == a['baseSpec'], a['id']
    assert a['nameZh'] == r['nameZh'] + SUF_ZH, a['id']
    r['id'] = a['id']; r['nameZh'] = a['nameZh']; r['spec'] = a['spec']; r['specSha256Lf'] = lf(a['spec'])
    if 'r2DepsSha256Lf' in r: r['r2DepsSha256Lf'] = {d: lf(d) for d in r['r2DepsSha256Lf']}
    r['fingersOutR1'] = {'branch': 'codex/fingers-out-r1', 'date': '2026-11-26', 'variantOf': a['baseId'], 'baseRecipe': a['baseRecipe'],
                         'baseSpec': a['baseSpec'], 'spec': a['spec'], 'why': a['plans'],
                         'request': '开哥 2026-11-26 19:07 提出、19:10 确认做成新 id 变体（原动作不动，只增不删）',
                         'standard': a['standard'], 'reviewed': False}
    r['sampledOnly'] = True
    for k in ('reviewed', 'userAccepted', 'releaseEligible'): r[k] = False
    put(os.path.join(OUT, 'recipes', a['id'] + '.json'), r)
    t = json.load(open(os.path.join(ROOT, a['baseText']), encoding='utf-8'))
    assert t['id'] == a['baseId'], a['id']
    t['id'] = a['id']
    t['name'] = {'zh': t['name']['zh'] + SUF_ZH, 'en': t['name']['en'] + SUF_EN}
    t['sources'] = ['fingers-out r1 2026-11-26（开哥 19:07/19:10）：' + a['baseId'] + ' 的手指朝外变体；文字为原动作草稿原样复制（' + a['baseText'] + '），只改 id/名称',
                    a['spec'], a['standard']]
    t['reviewStatus'] = 'draft-copied-from-' + a['baseId'] + '-needs-user-review'
    put(os.path.join(OUT, 'text', a['id'] + '.json'), t)
print(json.dumps({'actions': len(PLAN['actions']), 'changed': changed}, ensure_ascii=False))
if check and changed: sys.exit(1)
