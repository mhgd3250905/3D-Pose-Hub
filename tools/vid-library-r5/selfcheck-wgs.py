#!/usr/bin/env python3
"""Video clip library r5 (2026-12-01): world's-greatest-stretch self-check numbers from one or more
tools/vid-library-r5/check-wgs.mjs outputs (--out json of the q34 and / or side recipe; both cameras share one spec, so the body
numbers are identical and only the first file with a given frame is used).
   python3 tools/vid-library-r5/selfcheck-wgs.py <check.json> [<check.json> ...] [--md out.md] [--json out.json]
Measured on the V5 body the renderer draws (bone world positions J / world quaternions Q, skinned-vertex floor heights):
  floor     lowest vertex per region above the mat top (mm; < -2 = through the floor), palm segments heel / knuckles / fingers
            (lowest vertex and vertices within 4 mm), feet contact extent;
  wrist     planted palm: wrist under the shoulder (horizontal offset, mm), arm straightness (elbow deg), wrist extension
            (angle between forearm and hand, deg; 90 = palm flat under a vertical forearm; > 100 would be a folded / reversed wrist),
            finger direction vs the head direction -X (deg);
  P2        front shin vs vertical (deg), knee-over-ankle offset (mm), back knee angle + its line deviation (mm), hip heights,
            trunk angle (mid-hip -> mid-shoulder vs horizontal, deg);
  P4        thorax rotation vs pelvis: twist of q_pelvis^-1 q_torso about the pelvis->torso axis (deg) and total angle; pelvis
            roll = tilt of the hip axis vs horizontal (deg); arms: angle between left arm (wrist->shoulder) and right arm
            (shoulder->wrist), right arm vs vertical, both-wrist line vs vertical (deg), shoulder line vs vertical;
  P5        front (right) knee angle, trunk angle, right ankle dorsiflexion (foot pitch), back knee height;
  P5 head   (v9, check-wgs headNeck) head vs thorax flexion (deg, + = chin toward the chest, - = extension) and neck joint line vs the
            thoracic axis; dowel test (back of the head above + / below - the straight edge on the sacrum and upper back, mm); gaze
            (deg below horizontal, floor point vs the head centroid along X: - = ahead toward the hands); smallest gap head <-> upper
            arms / forearms (mm); head vertices vs the plane through both shoulders and the elbows (centroid mm, share below = sunk);
  v10       plan D P5: fingertips vs the front toe tip (mm), palm drift per planted spot (palms re-plant around P5), loop seam
            (frame 360 vs 0, needs both frames in the input);
  clip      capsule self-clip (qa.py radii, mm; < 0 = overlap) per pair, worst over the given frames.
"""
import json, math, sys

files = [a for a in sys.argv[1:] if not a.startswith('--') and not a.endswith('.md') and not (a.endswith('.json') and sys.argv[sys.argv.index(a) - 1] == '--json')]
def opt(k):
    return sys.argv[sys.argv.index(k) + 1] if k in sys.argv else None
mdOut, jsOut = opt('--md'), opt('--json')
KEY = {'P1': 8, 'P2': 66, 'P3': 126, 'P4': 210, 'P5': 285}
S = {}
for f in files:
    if f in (mdOut, jsOut):
        continue
    for s in json.load(open(f))['samples']:
        S.setdefault(s['f'], s)
sub = lambda a, b: [a[i] - b[i] for i in range(3)]
add = lambda a, b: [a[i] + b[i] for i in range(3)]
mul = lambda a, k: [x * k for x in a]
dot = lambda a, b: sum(a[i] * b[i] for i in range(3))
norm = lambda a: math.sqrt(dot(a, a))
unit = lambda a: mul(a, 1 / norm(a))
ang = lambda a, b: math.degrees(math.acos(max(-1, min(1, dot(unit(a), unit(b))))))
mid = lambda a, b: mul(add(a, b), 0.5)
def qmul(a, b):
    ax, ay, az, aw = a; bx, by, bz, bw = b
    return [aw * bx + ax * bw + ay * bz - az * by, aw * by - ax * bz + ay * bw + az * bx, aw * bz + ax * by - ay * bx + az * bw, aw * bw - ax * bx - ay * by - az * bz]
qinv = lambda q: [-q[0], -q[1], -q[2], q[3]]
def qrot(q, v):
    p = qmul(qmul(q, [v[0], v[1], v[2], 0]), qinv(q)); return p[:3]
def twist_deg(q, axis):
    axis = unit(axis); p = dot(q[:3], axis); w = q[3]
    if w < 0: w, p = -w, -p
    t = 2 * math.atan2(p, w)
    return math.degrees(t)
def seg_dist(p1, q1, p2, q2):
    d1, d2, r = sub(q1, p1), sub(q2, p2), sub(p1, p2)
    a, e, f = dot(d1, d1), dot(d2, d2), dot(d2, r); c, b = dot(d1, r), dot(d1, d2); den = a * e - b * b
    s = max(0, min(1, (b * f - c * e) / den)) if den > 1e-12 else 0; t = (b * s + f) / e
    if t < 0: t, s = 0, max(0, min(1, -c / a))
    elif t > 1: t, s = 1, max(0, min(1, (b - c) / a))
    return norm(sub(add(p1, mul(d1, s)), add(p2, mul(d2, t))))
SEGS = {'torso': ['pelvis', 'neck', 115], 'upperArmL': ['leftUpperArm', 'leftForearm', 42], 'upperArmR': ['rightUpperArm', 'rightForearm', 42],
        'forearmL': ['leftForearm', 'leftHand', 34], 'forearmR': ['rightForearm', 'rightHand', 34], 'thighL': ['leftThigh', 'leftShin', 68],
        'thighR': ['rightThigh', 'rightShin', 68], 'shinL': ['leftShin', 'leftFoot', 48], 'shinR': ['rightShin', 'rightFoot', 48]}
ADJ = {tuple(sorted(x.split('|'))) for x in ['torso|upperArmL', 'torso|upperArmR', 'upperArmL|forearmL', 'upperArmR|forearmR', 'torso|thighL', 'torso|thighR', 'thighL|shinL', 'thighR|shinR', 'thighL|thighR']}
def clips(J):
    out = {}; n = list(SEGS)
    for i in range(len(n)):
        for j in range(i + 1, len(n)):
            k = tuple(sorted((n[i], n[j])))
            if k in ADJ: continue
            A, B = SEGS[n[i]], SEGS[n[j]]
            out['|'.join(k)] = round(seg_dist(J[A[0]], J[A[1]], J[B[0]], J[B[1]]) * 1000 - A[2] - B[2], 1)
    return out
def hand_metrics(s, side):
    J, H = s['J'], s['hands'][side]
    sh, el, wr = J[side + 'UpperArm'], J[side + 'Forearm'], J[side + 'Hand']
    fing = sub(H['K'], H['W'])
    return {'wristUnderShoulderMm': round(math.hypot(sh[0] - wr[0], sh[2] - wr[2]) * 1000, 1),
            'elbowDeg': round(s['ang'][side + 'Elbow'], 1),
            'wristExtDeg': round(ang(sub(wr, el), fing), 1),
            'fingerVsForwardDeg': round(math.degrees(math.atan2(abs(fing[2]), -fing[0])), 1),
            'palmTiltDeg': round(math.degrees(math.atan2(fing[1], math.hypot(fing[0], fing[2]))), 1),
            'contact': s['contact']['hand_' + side], 'minMm': s['minY']['hand' + side[0].upper()]}
res = {'frames': sorted(S), 'key': {}}
for name, f in KEY.items():
    s = S.get(f)
    if not s: continue
    J, Q = s['J'], s['Q']
    r = {'t': s['t'], 'floorMm': {k: v for k, v in s['minY'].items()}, 'contact': s['contact']}
    hipM, shM = mid(J['leftThigh'], J['rightThigh']), mid(J['leftUpperArm'], J['rightUpperArm'])
    r['trunkDeg'] = round(math.degrees(math.atan2(shM[1] - hipM[1], math.hypot(shM[0] - hipM[0], shM[2] - hipM[2]))), 1)   # + = shoulders above the hips
    r['hipY'] = round(hipM[1], 3); r['shoulderY'] = round(shM[1], 3)
    r['knee'] = {k: round(v, 1) for k, v in s['ang'].items() if 'Knee' in k}
    for side in ('left', 'right'):
        if s['contact']['hand_' + side]['heel']['minMm'] < 60:
            r['hand_' + side] = hand_metrics(s, side)
    # back leg straightness: knee distance from the hip-ankle line
    a, b, k = J['leftThigh'], J['leftFoot'], J['leftShin']; u = unit(sub(b, a)); d = sub(k, a)
    r['backLegLineMm'] = round(norm(sub(d, mul(u, dot(d, u)))) * 1000, 1)
    shin = sub(J['rightShin'], J['rightFoot'])
    r['frontShinVsVerticalDeg'] = round(ang(shin, [0, 1, 0]), 1)
    r['frontKneeOverAnkleMm'] = round(math.hypot(J['rightShin'][0] - J['rightFoot'][0], J['rightShin'][2] - J['rightFoot'][2]) * 1000, 1)
    r['frontKneeY'] = round(J['rightShin'][1], 3); r['frontHipY'] = round(J['rightThigh'][1], 3)
    # pelvis / thorax
    qp, qt = Q['pelvis'], Q['torso']
    rel = qmul(qinv(qp), qt)
    axisRest = unit(qrot(qinv(qp), sub(J['neck'], J['pelvis'])))   # trunk long axis in the pelvis frame
    r['thoraxVsPelvis'] = {'twistDeg': round(twist_deg(rel, axisRest), 1), 'totalDeg': round(math.degrees(2 * math.acos(min(1, abs(rel[3])))), 1)}
    hipAx = sub(J['leftThigh'], J['rightThigh'])
    r['pelvisRollDeg'] = round(math.degrees(math.atan2(hipAx[1], math.hypot(hipAx[0], hipAx[2]))), 1)
    shAx = sub(J['rightUpperArm'], J['leftUpperArm'])
    r['shoulderLineVsVerticalDeg'] = round(ang(shAx, [0, 1, 0]), 1)
    la, ra = sub(J['leftUpperArm'], J['leftHand']), sub(J['rightHand'], J['rightUpperArm'])
    r['arms'] = {'leftVsRightDeg': round(ang(la, ra), 1), 'rightArmVsVerticalDeg': round(ang(ra, [0, 1, 0]), 1), 'leftArmVsVerticalDeg': round(ang(la, [0, 1, 0]), 1),
                 'wristLineVsVerticalDeg': round(ang(sub(J['rightHand'], J['leftHand']), [0, 1, 0]), 1),
                 'rightElbowDeg': round(s['ang']['rightElbow'], 1), 'leftElbowDeg': round(s['ang']['leftElbow'], 1)}
    r['rightElbowY'] = round(J['rightForearm'][1], 3)
    fq = Q['rightFoot']; toe = qrot(fq, [0, 0, 1]); r['rightFootPitchDeg'] = round(math.degrees(math.atan2(toe[1], math.hypot(toe[0], toe[2]))), 1)
    r['clip'] = clips(J)
    r['head'] = s.get('v5r2Head')
    hn = s.get('headNeck')
    if hn:
        r['headNeck'] = {k: hn.get(k) for k in ('flexDeg', 'neckDeg', 'dowelHeadMm', 'gazeBelowHorizDeg', 'gapMm', 'armPlane')}
        if hn.get('gazeFloorXZ'):
            r['headNeck']['gazeFloorAheadOfHeadMm'] = round((hn['headCentroid'][0] - hn['gazeFloorXZ'][0]) * 1000, 1)
    res['key'][name] = r
# whole-run (all frames in the files)
allc = {}
for f, s in S.items():
    for k, v in clips(s['J']).items():
        if k not in allc or v < allc[k][0]: allc[k] = (v, f)
res['clipWorst'] = dict(sorted(allc.items(), key=lambda kv: kv[1][0])[:8])
res['floorWorst'] = {}
for f, s in S.items():
    for k, v in s['minY'].items():
        if k not in res['floorWorst'] or v < res['floorWorst'][k][0]: res['floorWorst'][k] = (v, f)
# contact drift of planted points across the frames: left palm W, left foot toe patch, right foot patch (P2-P4 flat frames)
def drift(pts):
    if len(pts) < 2: return None
    m = [sum(p[i] for p in pts) / len(pts) for i in range(3)]
    return round(max(norm(sub(p, m)) for p in pts) * 1000, 1)
# v10 plan D: the palms re-plant around P5 (spec WD: right lands on RW5 at 8.4 s, left hops LW -> LW5 at 8.45-8.8 s), so the palm
# drift is taken per planted spot (frames where that palm rests on it). v11 return, one hand at a time: right flies RW5 -> RW over
# 10.0-10.55 s (f300-316.5) while the left stays on LW5, then the left hops LW5 -> LW over 10.7-11.0 s (f321-330)
PLANT = {'leftHand': {'LW': [(0, 253), (330, 360)], 'LW5': [(264, 320)]}, 'rightHand': {'RW': [(0, 80), (317, 360)], 'RW5': [(252, 300)]}}
# v11 hands off the mat: a palm is OFF when its lowest vertex (heel / knuckles / fingers, check-wgs contact) is > 5 mm above the mat
OFF_MM = 5.0
def palmMin(s, sd): return min(s['contact'][sd][k]['minMm'] for k in ('heel', 'knuckle', 'finger'))
ho = {'thresholdMm': OFF_MM, 'frames': len(S), 'bothOff': [], 'leftOff': [], 'rightOff': []}
for f, s in sorted(S.items()):
    if 'contact' not in s: continue
    l, r = palmMin(s, 'hand_left') > OFF_MM, palmMin(s, 'hand_right') > OFF_MM
    if l and r: ho['bothOff'].append(f)
    if l: ho['leftOff'].append(f)
    if r: ho['rightOff'].append(f)
ho['bothOffCount'] = len(ho['bothOff'])
res['handsOff'] = ho
inw = lambda f, ws: any(a <= f <= b for a, b in ws)
res['palmDriftMm'] = {b + ':' + k: drift([S[f]['J'][b] for f in S if inw(f, ws)]) for b, spots in PLANT.items() for k, ws in spots.items()}
# loop seam: frame 360 vs frame 0 (every bone position, mm; head v5r2 angles)
if 0 in S and 360 in S:
    res['loopSeam'] = {'boneMaxMm': round(max(norm(sub(S[360]['J'][k], S[0]['J'][k])) for k in S[0]['J']) * 1000, 3),
                       'headSame': S[360].get('v5r2Head') == S[0].get('v5r2Head')}
# P5 (plan D): fingertips vs the front toe tip along X (front-most vertices, check-wgs contact.tip; + = fingertips behind the toe tip)
s5 = S.get(KEY['P5'])
if s5 and s5['contact'].get('tip'):
    tp = s5['contact']['tip']
    res['key']['P5']['fingertipVsToeTipMm'] = {'left': round((tp['handL'][0] - tp['footR'][0]) * 1000, 1), 'right': round((tp['handR'][0] - tp['footR'][0]) * 1000, 1)}
    res['key']['P5']['tips'] = tp
    res['key']['P5']['leftKneeOffMatMm'] = s5['minY'].get('shinL')
res['drift'] = {'leftWristMm': drift([S[f]['J']['leftHand'] for f in S if inw(f, PLANT['leftHand']['LW'])]),
                'leftToePatchMm': drift([S[f]['minP']['footLPatch'] for f in S if 'footLPatch' in S[f]['minP']]),
                'rightFootPatchFlatMm': drift([S[f]['minP']['footRPatch'] for f in S if 'footRPatch' in S[f]['minP'] and 51 <= f <= 234])}
# P5 window (hold 270-300 and the transitions 234-345): head <-> arm gaps over every sampled frame
hw = {}
for f, s in S.items():
    if 234 <= f <= 345 and s.get('headNeck'):
        for k, v in s['headNeck']['gapMm'].items():
            if k not in hw or v < hw[k][0]: hw[k] = (v, f)
if hw: res['p5HeadArmGapMinMm'] = hw
res['warnFrames'] = [(f, s['warnText'][:80]) for f, s in sorted(S.items()) if s['warn']]
res['posErrMaxMm'] = round(max(s['posErr'] for s in S.values()) * 1000, 2)
txt = json.dumps(res, ensure_ascii=False, indent=1)
if jsOut: open(jsOut, 'w').write(txt + '\n')
print(txt)
