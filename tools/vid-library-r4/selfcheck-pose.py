#!/usr/bin/env python3
"""Video clip library r4 (copy of tools/vid-library-r2/selfcheck-pose.py, r4 paths); r2 header: (2026-12-01): sandbox pose self-check of the hub renders, from tools/flare2-moves-r3/check.mjs outputs.
Same checks as tools/vid-library-r1/selfcheck-pose.py, generalised to every wrong/right pair of tools/vid-library-r4/clips.json:
   node tools/flare2-moves-r3/check.mjs --recipe catalog/production/vid-library-r4/recipes/<render>.json --stride 6 --out <dir>/<render>.json
   python3 tools/vid-library-r4/selfcheck-pose.py <dir> [--md <out.md>]
Per render: floor (lowest V5 region vs the true floor, < -2 mm = through it), capsule self-clip (< 0 mm = overlap, allowed pairs skipped by
check.mjs), loop seam (every hub joint t=0 vs t=duration, mm), solver-warning frames, page errors; for renders with an office chair /
chair: seat contact = lowest thigh / torso point minus the seat top on the seated samples (pelvis within 5 mm of its lowest), mm (~0 = sitting on it,
< -25 = sunk in, > 10 = floating).
Per pair (clips with the same "pair", halves wrong/right, same camera): per hub joint the max distance over all samples, and the max
change of the wrong-minus-right offset over time ("motion identical" when every joint's offset varies < 3 mm - rotations of the
breathing compose with the set-point rotation, so a rotated joint moves by a few tenths of its breathing path: the halves differ only by
a set point, breathing / timing / feet identical)."""
import json, math, os, sys
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
LIB = json.load(open(os.path.join(ROOT, 'tools/vid-library-r4/clips.json'), encoding='utf-8'))
d = sys.argv[1]; md = sys.argv[sys.argv.index('--md') + 1] if '--md' in sys.argv else None
R = {}
for f in sorted(os.listdir(d)):
    if f.startswith('vr') and f.endswith('.json'):
        R[f[:-5]] = json.load(open(os.path.join(d, f)))
SEAT = {r['id']: r.get('seatY') for r in LIB['renders']}   # clips.json: seat top (m) of the chair the render sits on
out = {}
for rid, c in R.items():
    s = c['summary']; S = c['samples']; fy = c.get('floorY', 0) or 0
    fl = {k: round(v + fy * 1000, 1) for k, v in s['floorMinMm'].items()}
    worst = min(fl.items(), key=lambda kv: kv[1])
    first, last = S[0], S[-1]
    seam = max(math.dist(first['H'][k], last['H'][k]) for k in first['H']) * 1000 if last['f'] == c['frames'] else None
    seat = None
    sy = SEAT.get(rid)
    if sy:
        py0 = min(x['H']['pelvis'][1] for x in S)
        seated = [x for x in S if x['H']['pelvis'][1] <= py0 + 0.005]   # sitting still on the seat (not the rise / sit-down frames)
        if seated:
            v = [min(x['minP'][k][1] for k in ('thighL', 'thighR', 'torso') if k in x['minP']) for x in seated]
            seat = {'samples': len(seated), 'minMm': round((min(v) - sy) * 1000, 1), 'maxMm': round((max(v) - sy) * 1000, 1)}
    o = {'samples': len(S), 'floorWorstMm': worst, 'selfClipWorst': s['selfClipWorst'], 'seamMm': None if seam is None else round(seam, 2),
         'solverWarnFrames': s['solverWarnFrames'], 'pageErrors': s['pageErrors'], 'kneeMin': s['kneeMin'], 'elbowMin': s['elbowMin'], 'seat': seat}
    o['ok'] = (worst[1] >= -2 and s['selfClipWorst']['mm'] >= 0 and (seam is None or seam < 1) and s['pageErrors'] == 0
               and (seat is None or (seat['minMm'] > -25 and seat['maxMm'] < 10)))
    out[rid] = o
pairs = {}
by = {}
for cl in LIB['clips']:
    if cl.get('pair'):
        by.setdefault((cl['pair'], cl['cropGroup']), {})[cl['half']] = cl['render']
for (pair, grp), h in by.items():
    if 'wrong' in h and 'right' in h and h['wrong'] in R and h['right'] in R:
        A, B = R[h['wrong']]['samples'], R[h['right']]['samples']
        n = min(len(A), len(B)); mx, var = {}, {}
        offs = {}
        for a, b in zip(A[:n], B[:n]):
            assert a['f'] == b['f']
            for k in a['H']:
                dvec = [a['H'][k][i] - b['H'][k][i] for i in range(3)]
                offs.setdefault(k, []).append(dvec)
                mx[k] = max(mx.get(k, 0), math.hypot(*dvec) * 1000)
        for k, L in offs.items():
            m = [sum(v[i] for v in L) / len(L) for i in range(3)]
            var[k] = max(math.dist(v, m) for v in L) * 1000
        pairs[f'{pair} ({grp})'] = {'wrong': h['wrong'], 'right': h['right'], 'samples': n, 'maxDiffMm': {k: round(v, 1) for k, v in mx.items()},
                                     'offsetVariationMm': {k: round(v, 2) for k, v in var.items()},
                                     'motionIdentical': all(v < 3 for v in var.values()),
                                     'unchangedJoints': sorted(k for k, v in mx.items() if v < 0.5)}
res = {'renders': out, 'pairs': pairs}
print(json.dumps(res, ensure_ascii=False, indent=1))
if md:
    L = ['| render | 样本 | 最低接地（真地面，mm） | 自穿模最差（mm，<0 = 穿） | 首尾接缝（mm） | 求解警告帧 | 坐面接触（mm，坐着的样本 最低–最高） | 结论 |',
         '|---|---|---|---|---|---|---|---|']
    for rid, o in out.items():
        st = f"{o['seat']['minMm']}–{o['seat']['maxMm']}（{o['seat']['samples']} 样本）" if o['seat'] else '—'
        L.append(f"| {rid} | {o['samples']} | {o['floorWorstMm'][0]} {o['floorWorstMm'][1]} | {o['selfClipWorst']['pair']} {o['selfClipWorst']['mm']} | {o['seamMm']} | {o['solverWarnFrames']} | {st} | {'过' if o['ok'] else '未过'} |")
    for k, p in pairs.items():
        big = sorted(p['maxDiffMm'].items(), key=lambda kv: -kv[1])[:5]
        L.append('')
        L.append(f"- 错对 {k}：{p['samples']} 个样本逐关节比较；错−对偏移随时间的最大变化 {max(p['offsetVariationMm'].values())} mm"
                 f"（{'动作逐帧同步，只差设定点' if p['motionIdentical'] else '偏移随时间变化，动作不同步'}）；完全不变的关节：{'、'.join(p['unchangedJoints']) or '无'}；"
                 f"差最大的关节：{'、'.join(f'{a} {b} mm' for a, b in big)}")
    open(md, 'w', encoding='utf-8').write('\n'.join(L) + '\n')
