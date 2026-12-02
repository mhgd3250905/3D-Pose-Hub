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
# wording r2-v29 publish (2026-11-26): the English twins of the approved zh edits (开哥 19:41 approved the zh; 19:58 approved the
# formal render / pack r2-v29). Only the phrases that said "fingers toward your feet" change, each to "fingers ... out to the sides",
# matching the approved zh (「手指朝两侧外」, caution 「手指朝两侧外撑地，掌根在肩下」). Exact substrings, counted like textEdits.
# Kept here (not in actions.json) so the render plan stays byte-identical to RENDER 39df8e7; text/ and this generator are not read by the renderer.
EN_EDITS = {
    'h-tabletop-fingers-out': [
        {'from': 'Fingers point toward your feet, arms straight.', 'to': 'Fingers point out to the sides, arms straight.', 'count': 1},
        {'from': 'Fingers toward your feet. If your wrists complain, turn them out.',
         'to': 'Fingers pointing out to the sides, heels of your hands under your shoulders.', 'count': 1},
    ],
    't-reverse-plank-hold-fingers-out': [
        {'from': 'palms flat and fingers toward your feet,', 'to': 'palms flat and fingers pointing out to the sides,', 'count': 1},
        {'from': 'Elbows straight, fingers toward your feet', 'to': 'Elbows straight, fingers out to the sides', 'count': 1},
    ],
}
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
    # mat r1b (2026-11-26 19:4x): the variant spec widens the inherited mat to 0.85 m (fingertips past the 0.61 m edge). A recipe that
    # carries output.matProp (h-tabletop: the remote-rotation-r1 auto-footprint suggestion) never applies it while the spec has a mat
    # (tools/action-completion-v3-r2/recipe.mjs adaptRecipe adds matProp only when spec.props has no mat), so it is set to mirror the
    # spec mat (plan specMat) to keep recipe and spec consistent; recipes without matProp stay without it.
    if 'matProp' in r.get('output', {}):
        m = a['specMat']
        r['output']['matProp'] = {'type': 'mat', 'at': m['at'], 'size': m['size'], 'yaw': m['yaw'],
                                  'source': 'fingers-out-r1 = widened variant spec mat (spec has a mat, so adaptRecipe does not apply matProp); base: '
                                            + r['output']['matProp'].get('source', '')}
    r['fingersOutR1']['mat'] = {'spec': a['specMat'], 'why': '手指朝外后 V5 指尖 |z|≈0.356 m，原垫宽 0.61 m（边 0.305）不够；加宽到 0.85 m（边 0.425，余量 ≥6.9 cm），长度/位置不变，只改道具'}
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
    # wording r1b (开哥 2026-11-26 19:41): only these zh phrases change (exact, counted over every string in the text incl. voiceGuide);
    # en text is left as copied. A changed voiceGuide line means its voice clip must be re-synthesised for the formal render.
    edits = a.get('textEdits', []) + EN_EDITS.get(a['id'], [])
    voice_hit = []
    def walk(o, path):
        if isinstance(o, dict): return {k: walk(v, path + [k]) for k, v in o.items()}
        if isinstance(o, list): return [walk(v, path + [str(i)]) for i, v in enumerate(o)]
        if isinstance(o, str):
            for e in edits:
                n = o.count(e['from'])
                if n:
                    hits[e['from']] += n; o = o.replace(e['from'], e['to'])
                    if path and path[0] == 'voiceGuide': voice_hit.append('.'.join(path))
        return o
    hits = {e['from']: 0 for e in edits}
    t = walk(t, [])
    for e in edits: assert hits[e['from']] == e['count'], (a['id'], e['from'], hits[e['from']])
    if edits:
        zh_e, en_e = a.get('textEdits', []), EN_EDITS.get(a['id'], [])
        t['sources'].append('文字改法 开哥 2026-11-26 19:41 批准：' + '；'.join('「' + e['from'] + '」→「' + e['to'] + '」' for e in zh_e) + '（只改中文这几句；原 id 文字不动）')
        if en_e:
            t['sources'].append('英文同义改（r2-v29 发布准备 2026-11-26，对应上面已批准的中文，只改「fingers toward your feet」几处）：'
                                + '；'.join('"' + e['from'] + '" → "' + e['to'] + '"' for e in en_e))
        t['fingersOutR1'] = {'wordingApproved': '开哥 2026-11-26 19:41', 'edits': zh_e, 'enUpdated': bool(en_e), 'enEdits': en_e,
                             'voiceResynthesisRequired': sorted(set(voice_hit)),
                             'voiceNote': ('上列 voiceGuide 句子文字已改，正式渲染/发版前需重新合成这些语音（样片不涉及语音）' if voice_hit else 'voiceGuide 无改动，语音不用重合成')}
    put(os.path.join(OUT, 'text', a['id'] + '.json'), t)
print(json.dumps({'actions': len(PLAN['actions']), 'changed': changed}, ensure_ascii=False))
if check and changed: sys.exit(1)
