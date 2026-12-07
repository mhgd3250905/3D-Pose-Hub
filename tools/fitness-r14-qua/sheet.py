#!/usr/bin/env python3
"""fitness-b12-hark (2026-12-04): copy of tools/fitness-b8-hark (from b7)/sheet.py. fitness-b5-hark (2026-12-04): copy of tools/fitness-b4-hark/sheet.py + left dumbbell line (db2); b4: copy of tools/fitness-b3-hark/sheet.py + dumbbell grip line (check.mjs db) and elbow twist.
fitness-b2-hark (2026-12-04): 4 phases x 4 views self-check sheet (V5, sandbox) + per-phase numbers, from check.mjs output.
   python3 tools/fitness-r14-qua/sheet.py <id> <png-dir> <check.json> <out.png> [--json <metrics.json>]
Metrics per phase frame (nearest measured sample):
  knee/elbow = V5 joint angles (deg); kneeToe = top-view offset of the knee centre from the ankle->toe line (mm, + = outside, - = caved in;
  only while the knee is < 40 cm above the ankle, i.e. bent); elbowPinch = tools/pose-fix-1108/elbow-pinch-metric.js minRatio on the hub mesh of the same frame
  (reference >= 0.85); v5Pinch = the same caliper method on the V5 skin vs its bind pose (informative: published h-sumo-pry
  prayer hands read 0.80 at a 111 deg bend where the hub metric reads 0.93); gaps = check.mjs --gap surface gaps (mm, < 0 = into);
  wall = lowest signed skin distance to the wall face per region (mm); floor = lowest skin above the floor per region (mm)."""
import json, math, os, sys
from PIL import Image, ImageDraw, ImageFont
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
aid, vdir, chk, out = sys.argv[1:5]
jout = sys.argv[sys.argv.index('--json') + 1] if '--json' in sys.argv else None
plan = next(a for a in json.load(open(os.path.join(ROOT, 'tools/fitness-r14-qua/actions.json')))['actions'] if a['id'] == aid)
C = json.load(open(chk)); S = C['samples']
font = None; fontS = None
for f in ('/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc', '/usr/share/fonts/truetype/wqy/wqy-microhei.ttc', '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'):
    if os.path.exists(f): font = ImageFont.truetype(f, 13); fontS = ImageFont.truetype(f, 11); break
font = font or ImageFont.load_default(); fontS = fontS or font
frames = plan['sheetFrames']; labels = plan.get('sheetLabels', [''] * 4); views = [v.split(':')[0] for v in plan['sheetViews'].split(';')]
def ang2(a, b):
    x = math.degrees(math.atan2(a[0], a[1]) - math.atan2(b[0], b[1])); return abs((x + 180) % 360 - 180)
def metrics(s):
    H = s['H']; m = {'f': s['f'], 't': s['t'], 'kneeL': s['ang']['leftKnee'], 'kneeR': s['ang']['rightKnee'], 'elbowL': s['ang']['leftElbow'], 'elbowR': s['ang']['rightElbow']}
    for side, k in (('left', 'L'), ('right', 'R')):
        g = 1 if side == 'left' else -1
        A, T_, K = H[side + 'Ankle'], H[side + 'Toe'], H[side + 'Knee']
        fd = [T_[0] - A[0], T_[2] - A[2]]; L = math.hypot(*fd) or 1e-9; fd = [fd[0] / L, fd[1] / L]   # b6: guard toes straight up (supine)
        kv = [K[0] - A[0], K[2] - A[2]]
        # top view: knee centre offset from the ankle->toe line (mm), + = outside (little-toe side), - = caved in
        working = plan.get('workingLeg')   # optional: [[t0, t1, 'left'|'right'], ...] = only that leg's knee is scored in that window
        ok = working is None or any(a <= s['t'] <= b and side == w for a, b, w in working)
        m['kneeToe' + k] = round(1000 * g * (kv[0] * fd[1] - kv[1] * fd[0]), 1) if K[1] - A[1] < 0.40 and ok else None
        hp = (s.get('hubPinch') or {}).get(side) or {}
        m['elbowPinch' + k] = hp.get('minRatio')
        m['v5Pinch' + k] = s['pinch'][side]['minRatio'] if s.get('pinch') else None
    m['gaps'] = {k: v['mm'] for k, v in (s.get('gap') or {}).items() if v}
    if s.get('meshClip'): m['meshClip'] = {k: v['mm'] for k, v in s['meshClip'].items()}
    if s.get('fm') and s['fm'].get('wall'): m['wall'] = s['fm']['wall']
    m['floor'] = {k: v for k, v in s['minY'].items() if v < 40}
    if s.get('pen'): m['pen'] = {k: v['mm'] for k, v in s['pen'].items()}
    if s.get('db'): m['db'] = {k: s['db'].get(k) for k in ('floorMm', 'plateHandMm', 'handlePenMm', 'contact', 'bodyClearMm', 'axisDeg', 'centreMm')}
    if s.get('db2'): m['db2'] = {k: s['db2'].get(k) for k in ('floorMm', 'plateHandMm', 'handlePenMm', 'contact', 'bodyClearMm', 'axisDeg', 'centreMm')}
    m['elbowTwistL'] = s['arm']['left']['elbowTwistDeg']; m['elbowTwistR'] = s['arm']['right']['elbowTwistDeg']
    if plan.get('headLow'): m['headLow'] = s['minY'].get('head')
    return m
near = lambda fr: min(S, key=lambda s: abs(s['f'] - fr))
TW = 300; TXT = 52
sheet = Image.new('RGB', (TW * len(views), 24 + len(frames) * (TW + TXT)), 'white'); d = ImageDraw.Draw(sheet)
d.text((4, 4), f"{aid}  {plan['nameEn']}  ·  views: " + ' / '.join(views) + '  ·  V5 coach-v3r3-wristfix, sandbox', fill='black', font=font)
rows = []
for r, fr in enumerate(frames):
    y0 = 24 + r * (TW + TXT)
    for c, v in enumerate(views):
        p = os.path.join(vdir, f'{fr:04d}-{v}.png')
        im = Image.open(p).convert('RGBA'); bg = Image.new('RGBA', im.size, (244, 244, 244, 255)); bg.alpha_composite(im)
        sheet.paste(bg.convert('RGB').resize((TW, TW), Image.LANCZOS), (c * TW, y0)); d.rectangle([c * TW, y0, c * TW + TW - 1, y0 + TW - 1], outline=(200, 200, 200))
    m = metrics(near(fr)); rows.append({'label': labels[r], **m})
    l1 = f"{labels[r]} f{fr} t={fr/30:.2f}s | knee {m['kneeL']:.0f}/{m['kneeR']:.0f}° elbow {m['elbowL']:.0f}/{m['elbowR']:.0f}° | elbowPinch L/R {m['elbowPinchL']}/{m['elbowPinchR']}"
    if m['kneeToeL'] is not None or m['kneeToeR'] is not None: l1 += f" | knee off toe line L/R {m['kneeToeL']}/{m['kneeToeR']} mm"
    l2 = ' '.join(f"{k} {v:.1f}" for k, v in m['gaps'].items())
    if 'wall' in m: l2 += ' | wall ' + ' '.join(f"{k} {v:.1f}" for k, v in m['wall'].items() if v < 60)
    l2 += ' | floor ' + ' '.join(f"{k} {v:.1f}" for k, v in m['floor'].items())
    l1 += f" | elbowTwist L/R {m['elbowTwistL']:.0f}/{m['elbowTwistR']:.0f}°"
    if 'db' in m: l2 = 'dumbbell plate-hand {plateHandMm} handlePen {handlePenMm} contact {contact} body {bodyClearMm} axis {axisDeg}° ctr {centreMm} | '.format(**m['db']) + l2
    if 'db2' in m: l2 = 'L-db plate-hand {plateHandMm} handlePen {handlePenMm} contact {contact} body {bodyClearMm} axis {axisDeg}° | '.format(**m['db2']) + l2
    if 'pen' in m: l2 = 'pen ' + ' '.join(f"{k} {v:.0f}" for k, v in m['pen'].items()) + ' | ' + l2
    if 'meshClip' in m: l2 = 'clip ' + ' '.join(f"{k} {v:.0f}" for k, v in m['meshClip'].items()) + ' | ' + l2
    if 'headLow' in m: l1 += f" | head above mat {m['headLow']:.1f} mm" 
    d.text((4, y0 + TW + 3), l1, fill='black', font=fontS); d.text((4, y0 + TW + 19), l2[:150], fill='black', font=fontS); d.text((4, y0 + TW + 34), l2[150:300], fill='black', font=fontS)
sheet.save(out)
allm = [metrics(s) for s in S]
summ = {'id': aid, 'samples': len(S), 'stride': C['stride'], 'summary': C.get('summary'),
        'elbowPinchMin': min([x for m in allm for x in (m['elbowPinchL'], m['elbowPinchR']) if x is not None] or [None]),
        'v5PinchMin': min(x for m in allm for x in (m['v5PinchL'], m['v5PinchR']) if x is not None),
        'kneeToeRange': (lambda v: [min(v), max(v)] if v else None)([x for m in allm for x in (m['kneeToeL'], m['kneeToeR']) if x is not None]),
        'gapMin': {k: min(m['gaps'][k] for m in allm if k in m['gaps']) for k in allm[0]['gaps']},
        'gapMax': {k: max(m['gaps'][k] for m in allm if k in m['gaps']) for k in allm[0]['gaps']},
        'phases': rows}
if any('meshClip' in m for m in allm):
    ks = allm[0]['meshClip'].keys(); summ['meshClipMax'] = {k: max(m['meshClip'][k] for m in allm) for k in ks}
if any('wall' in m for m in allm):
    ks = set(k for m in allm for k in m.get('wall', {})); summ['wallMin'] = {k: min(m['wall'][k] for m in allm if k in m.get('wall', {})) for k in ks}
summ['floorMin'] = {k: min(s_['minY'].get(k, 1e9) for s_ in S) for k in set(k for s_ in S for k in s_['minY'])}
if jout: json.dump(summ, open(jout, 'w'), ensure_ascii=False, indent=1)
print(json.dumps({k: summ[k] for k in summ if k not in ('phases', 'summary')}, ensure_ascii=False))
