#!/usr/bin/env python3
"""Video clip library r1 (2026-12-01): sandbox pose self-check of the hub renders, from tools/flare2-moves-r3/check.mjs outputs.
   node tools/flare2-moves-r3/check.mjs --recipe catalog/production/vid-library-r1/recipes/<render>.json --stride 6 --out <dir>/<render>.json
   python3 tools/vid-library-r1/selfcheck-pose.py <dir> [--md <out.md>]
Per render (every <dir>/<render>.json present):
  - floor: lowest V5 vertex per region vs the floor the body stands on (check.mjs floorMinMm; < -2 mm = through the floor). When the
    recipe has raised props (yoga blocks) check.mjs measures against the prop top (floorY); then the true floor value = floorMinMm + floorY.
  - self-clip: capsule hulls (drill-anim/lib/qa.py radii), worst pair; < 0 mm = overlap.
  - loop seam: every hub joint at t = 0 vs t = duration (the endpoint master), max distance in mm (0 = seamless).
  - solver warnings (frames whose hub solve clamped a target).
Per B pair (renders vr-squat-kneein-* vs vr-squat-right-* with the same camera): max per-joint distance over every sample, so the two
halves can be seen to differ only at the set point (knees) - every other joint must be 0 mm."""
import json, math, os, sys
d = sys.argv[1]; md = sys.argv[sys.argv.index('--md') + 1] if '--md' in sys.argv else None
R = {}
for f in sorted(os.listdir(d)):
    if f.startswith('vr-') and f.endswith('.json'):
        R[f[:-5]] = json.load(open(os.path.join(d, f)))
rows, out = [], {}
for rid, c in R.items():
    s = c['summary']; S = c['samples']; fy = c.get('floorY', 0) or 0
    fl = {k: round(v + fy * 1000, 1) for k, v in s['floorMinMm'].items()}
    worst = min(fl.items(), key=lambda kv: kv[1])
    first, last = S[0], S[-1]
    seam = max(math.dist(first['H'][k], last['H'][k]) for k in first['H']) * 1000 if last['f'] == c['frames'] else None   # needs the endpoint sample (stride | frames)
    o = {'samples': len(S), 'lastT': last['t'], 'floorWorstMm': worst, 'floorY': fy, 'selfClipWorst': s['selfClipWorst'],
         'seamMm': None if seam is None else round(seam, 2), 'solverWarnFrames': s['solverWarnFrames'], 'pageErrors': s['pageErrors'],
         'kneeMin': s['kneeMin'], 'elbowMin': s['elbowMin']}
    o['ok'] = worst[1] >= -2 and s['selfClipWorst']['mm'] >= 0 and (seam is None or seam < 1) and s['pageErrors'] == 0
    out[rid] = o
pairs = {}
for rid in R:
    if 'kneein' in rid:
        twin = rid.replace('kneein', 'right')
        if twin in R:
            A, B = R[rid]['samples'], R[twin]['samples']
            n = min(len(A), len(B)); mx = {}
            for a, b in zip(A[:n], B[:n]):
                assert a['f'] == b['f']
                for k in a['H']:
                    mx[k] = max(mx.get(k, 0), math.dist(a['H'][k], b['H'][k]) * 1000)
            bottom = [x for x in A if abs(x['t'] - 2.0) < 1e-6] or A
            kb = [x for x in B if abs(x['t'] - 2.0) < 1e-6] or B
            ka, kr = bottom[0]['H'], kb[0]['H']
            pairs[rid + ' vs ' + twin] = {'samples': n, 'maxDiffMm': {k: round(v, 1) for k, v in mx.items()},
                                          'onlyKneesDiffer': all(v < 0.5 for k, v in mx.items() if 'Knee' not in k),
                                          'bottomT2s': {'wrong': {'kneeX': [round(ka['leftKnee'][0], 3), round(ka['rightKnee'][0], 3)], 'ankleX': [round(ka['leftAnkle'][0], 3), round(ka['rightAnkle'][0], 3)]},
                                                        'right': {'kneeX': [round(kr['leftKnee'][0], 3), round(kr['rightKnee'][0], 3)], 'ankleX': [round(kr['leftAnkle'][0], 3), round(kr['rightAnkle'][0], 3)]}}}
res = {'renders': out, 'pairs': pairs}
print(json.dumps(res, ensure_ascii=False, indent=1))
if md:
    L = ['| render | 样本 | 最低接地（真地面，mm） | 自穿模最差（mm，<0 = 穿） | 首尾接缝（mm） | 求解警告帧 | 结论 |', '|---|---|---|---|---|---|---|']
    for rid, o in out.items():
        L.append(f"| {rid} | {o['samples']} | {o['floorWorstMm'][0]} {o['floorWorstMm'][1]} | {o['selfClipWorst']['pair']} {o['selfClipWorst']['mm']} | {o['seamMm']} | {o['solverWarnFrames']} | {'过' if o['ok'] else '未过'} |")
    for k, p in pairs.items():
        L.append(''); L.append(f"- 错对 {k}：{p['samples']} 个样本逐关节比较，膝以外最大差 {max(v for kk, v in p['maxDiffMm'].items() if 'Knee' not in kk)} mm，"
                 f"膝最大差 {max(v for kk, v in p['maxDiffMm'].items() if 'Knee' in kk)} mm；蹲底（2.0 s）膝 x 错 {p['bottomT2s']['wrong']['kneeX']} / 对 {p['bottomT2s']['right']['kneeX']}，踝 x {p['bottomT2s']['right']['ankleX']}")
    open(md, 'w', encoding='utf-8').write('\n'.join(L) + '\n')
