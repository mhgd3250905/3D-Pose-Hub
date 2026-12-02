#!/usr/bin/env python3
"""Video clip library r6 (2026-12-02): self-check numbers for the EP.04 world's-greatest-stretch P4 pair, from
tools/vid-library-r5/check-wgs.mjs outputs (unchanged r5 checker) of the wrong recipe and of the v11 recipe:
   python3 tools/vid-library-r6/selfcheck-r6.py --wrong <wrong-q34.json> [<wrong-side.json>] --right <v11-q34.json> [<v11-side.json>]
          [--png wrong-q34-dir:v11-q34-dir,wrong-side-dir:v11-side-dir] [--json out.json]
Measured on the V5 body the renderer draws (bone world positions J / world quaternions Q, skinned-vertex floor heights):
  P4 (master 210)  thorax vs pelvis (twist of q_pelvis^-1 q_torso about the trunk axis, and total angle), pelvis roll (hip axis vs
                   horizontal, + = right hip up), pelvis / chest facing (rest +Z of each bone in world, angle to straight down and to each
                   other), right arm vs vertical, left palm segments (heel / knuckles / fingers lowest vertex, vertices within 4 mm),
                   feet (lowest vertex, vertices within 4 mm, sole extent), knees / elbows;
  whole window     lowest vertex per region over every sampled frame (mm; < -2 = through the floor), capsule self-clip worst (qa.py radii,
                   mm; < 0 = overlap; allowContact torso|thighR as v11), mesh-level clip worst (--mesh-clip pairs, mm inside);
  P2 identity      frames 81 / 82 / 111 (P2 start, clip end, P3): max joint distance wrong vs v11 (mm), and with --png the rendered stills
                   compared pixel by pixel (pixels with any channel differing > 8/255, and the largest difference)."""
import json, math, sys, os
a = sys.argv[1:]
def grab(flag):
    if flag not in a: return []
    i = a.index(flag) + 1; out = []
    while i < len(a) and not a[i].startswith('--'): out.append(a[i]); i += 1
    return out
W = [json.load(open(f)) for f in grab('--wrong')]
Rr = [json.load(open(f)) for f in grab('--right')]
png = grab('--png'); outj = grab('--json')
sub = lambda p, q: [p[i] - q[i] for i in range(3)]
dot = lambda p, q: sum(p[i] * q[i] for i in range(3))
norm = lambda p: math.sqrt(dot(p, p))
unit = lambda p: [x / norm(p) for x in p]
ang = lambda p, q: math.degrees(math.acos(max(-1, min(1, dot(unit(p), unit(q))))))
def qmul(x, y):
    ax, ay, az, aw = x; bx, by, bz, bw = y
    return [aw * bx + ax * bw + ay * bz - az * by, aw * by - ax * bz + ay * bw + az * bx, aw * bz + ax * by - ay * bx + az * bw, aw * bw - ax * bx - ay * by - az * bz]
qinv = lambda q: [-q[0], -q[1], -q[2], q[3]]
qrot = lambda q, v: qmul(qmul(q, [v[0], v[1], v[2], 0]), qinv(q))[:3]
def twist(q, axis):
    axis = unit(axis); p = dot(q[:3], axis); w = q[3]
    if w < 0: w, p = -w, -p
    return math.degrees(2 * math.atan2(p, w))
SEGS = {'torso': ['pelvis', 'neck', 115], 'upperArmL': ['leftUpperArm', 'leftForearm', 42], 'upperArmR': ['rightUpperArm', 'rightForearm', 42],
        'forearmL': ['leftForearm', 'leftHand', 34], 'forearmR': ['rightForearm', 'rightHand', 34], 'thighL': ['leftThigh', 'leftShin', 68],
        'thighR': ['rightThigh', 'rightShin', 68], 'shinL': ['leftShin', 'leftFoot', 48], 'shinR': ['rightShin', 'rightFoot', 48]}
ADJ = {tuple(sorted(x.split('|'))) for x in ['torso|upperArmL', 'torso|upperArmR', 'upperArmL|forearmL', 'upperArmR|forearmR', 'torso|thighL', 'torso|thighR', 'thighL|shinL', 'thighR|shinR', 'thighL|thighR']}
def seg_dist(p1, q1, p2, q2):
    d1, d2, r = sub(q1, p1), sub(q2, p2), sub(p1, p2)
    aa, e, f = dot(d1, d1), dot(d2, d2), dot(d2, r); c, b = dot(d1, r), dot(d1, d2); den = aa * e - b * b
    s = max(0, min(1, (b * f - c * e) / den)) if den > 1e-12 else 0; t = (b * s + f) / e
    if t < 0: t, s = 0, max(0, min(1, -c / aa))
    elif t > 1: t, s = 1, max(0, min(1, (b - c) / aa))
    return norm(sub([p1[i] + d1[i] * s for i in range(3)], [p2[i] + d2[i] * t for i in range(3)]))
def clips(J):
    out = {}; n = list(SEGS)
    for i in range(len(n)):
        for j in range(i + 1, len(n)):
            k = tuple(sorted((n[i], n[j])))
            if k in ADJ: continue
            A, B = SEGS[n[i]], SEGS[n[j]]
            out['|'.join(k)] = round(seg_dist(J[A[0]], J[A[1]], J[B[0]], J[B[1]]) * 1000 - A[2] - B[2], 1)
    return out
def frames(runs):
    S = {}
    for r in runs:
        for s in r['samples']: S.setdefault(s['f'], s)
    return S
def p4(s):
    J, Q = s['J'], s['Q']; qp, qt = Q['pelvis'], Q['torso']
    rel = qmul(qinv(qp), qt); axisRest = unit(qrot(qinv(qp), sub(J['neck'], J['pelvis'])))
    hip = sub(J['leftThigh'], J['rightThigh'])
    pf, cf = qrot(qp, [0, 0, 1]), qrot(qt, [0, 0, 1])
    ra = sub(J['rightHand'], J['rightUpperArm'])
    c = s['contact']
    return {'thoraxVsPelvisTwistDeg': round(twist(rel, axisRest), 1), 'thoraxVsPelvisTotalDeg': round(math.degrees(2 * math.acos(min(1, abs(rel[3])))), 1),
            'pelvisRollDeg_rightHipUp': round(math.degrees(math.atan2(-hip[1], math.hypot(hip[0], hip[2]))), 1),
            'pelvisFrontVsDownDeg': round(ang(pf, [0, -1, 0]), 1), 'chestFrontVsDownDeg': round(ang(cf, [0, -1, 0]), 1), 'chestVsPelvisFrontDeg': round(ang(pf, cf), 1),
            'rightArmVsVerticalDeg': round(ang(ra, [0, 1, 0]), 1), 'elbow': {k: round(v, 1) for k, v in s['ang'].items() if 'Elbow' in k},
            'knee': {k: round(v, 1) for k, v in s['ang'].items() if 'Knee' in k},
            'leftPalm': c['hand_left'], 'footR': c['footR'], 'footL': c['footL'], 'floorMm': {k: s['minY'][k] for k in ('handL', 'footR', 'footL', 'torso', 'thighL', 'shinL')}}
res = {}
SW, SR = frames(W), frames(Rr)
if 210 in SW: res['P4_wrong'] = p4(SW[210])
if 210 in SR: res['P4_right_v11'] = p4(SR[210])
fl = {}
for f, s in SW.items():
    for k, v in s['minY'].items():
        if k not in fl or v < fl[k][0]: fl[k] = (v, f)
res['wrongFloorWorst'] = dict(sorted(fl.items(), key=lambda kv: kv[1][0])[:6])
allow = {'thighR|torso'}
cw = {}
for f, s in SW.items():
    for k, v in clips(s['J']).items():
        if k in allow: continue
        if k not in cw or v < cw[k][0]: cw[k] = (v, f)
res['wrongCapsuleClipWorst'] = dict(sorted(cw.items(), key=lambda kv: kv[1][0])[:5])
mw = {}
for r in W:
    for k, v in (r['summary'].get('meshClipWorst') or {}).items():
        if k not in mw or v['mm'] > mw[k]['mm']: mw[k] = v
res['wrongMeshClipWorst'] = dict(sorted(mw.items(), key=lambda kv: -kv[1]['mm'])[:6])
res['wrongFrames'] = sorted(SW)
ident = {}
for f in (81, 82, 111, 141):
    if f in SW and f in SR:
        ident[f] = round(max(norm(sub(SW[f]['J'][j], SR[f]['J'][j])) for j in SW[f]['J']) * 1000, 4)
res['P2_jointMaxDiffMm_wrong_vs_v11'] = ident
if png:
    try:
        import numpy as np
        from PIL import Image
        px = {}
        for pair in png[0].split(','):
            wd, rd = pair.split(':')
            for f in sorted(os.listdir(wd)):
                if f.endswith('.png') and '-' not in f and os.path.exists(os.path.join(rd, f)) and int(f[:4]) <= 141:
                    x = np.asarray(Image.open(os.path.join(wd, f)).convert('RGBA'), np.int16); y = np.asarray(Image.open(os.path.join(rd, f)).convert('RGBA'), np.int16)
                    d = np.abs(x - y).max(-1)
                    px[os.path.basename(wd.rstrip('/')) + '/' + f] = {'pixelsOver8': int((d > 8).sum()), 'maxDelta': int(d.max())}
        res['P2_pixelDiff_wrong_vs_v11'] = px
    except Exception as e:
        res['P2_pixelDiff_error'] = str(e)
txt = json.dumps(res, ensure_ascii=False, indent=1)
if outj: open(outj[0], 'w', encoding='utf-8').write(txt + '\n')
print(txt)
