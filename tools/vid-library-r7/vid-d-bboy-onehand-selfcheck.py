#!/usr/bin/env python3
"""Video clip library r7 (2026-12-02, Breaking popular-science static pose No.6, one-hand handstand freeze): self-check numbers for
vid-d-bboy-onehand from tools/vid-library-r7/check-freeze-v7.mjs output (same measurements as vid-d-bboy-handstand-selfcheck.py, judged
for a one-hand balance on the right palm).
   python3 tools/vid-library-r7/vid-d-bboy-onehand-selfcheck.py <res.json> [frame]   -> JSON on stdout
  com        centre of mass: the selfcheck-r7.py segment model (Dempster / Winter fractions on the V5 bones; head = V5 head-vertex
             centroid). Support polygon = convex hull (floor XZ) of the V5 RIGHT-hand vertices within 4 mm of the floor (nothing else may
             touch). marginMm = signed distance of the COM ground projection to the hull boundary (+ = inside); alongFingers = where it
             sits between the heel-of-palm edge (0) and the fingertip edge (1) and its offset from the hull centroid (toward the fingers /
             toward the thumb), mm; bestPossibleMm = the hull's largest inscribed distance (the margin if the COM sat at the deepest point);
  palm       right hand: vertices within 4 mm, lowest vertex, heel / knuckle / finger segment contact, finger turn-out vs the body's back
             axis (+ = toward the body's right = out), finger vs floor;
  arm        wristExtDeg = forearm (elbow -> wrist) vs hand (wrist -> middle-finger root), 90 = right angle; forearm / whole arm off
             vertical; elbow (V5, 180 = straight); shoulderOverWristMm = horizontal distance shoulder joint -> wrist joint, and shoulder ->
             hull centroid; arm vs trunk (upper arm vs mid-shoulder -> mid-hip reversed, 180 = in line overhead);
  trunk      mid-hip -> mid-shoulder vs vertical (total / lateral toward the body's left / toward the chest), shoulder-line tilt;
  freeArm    left elbow, left hand lowest vertex above the floor, wrist height, arm direction vs horizontal;
  legs       knees, straddle (angle between the two hip -> ankle lines), each leg vs vertical, toe tip / foot lowest heights, foot vs shin;
  head       V5 head flex (- = extension), gaze below horizontal and where it meets the floor vs the right palm, head lowest, head-arm gaps;
  clips      every interpenetration measured: mesh self-clip pairs (A inside B, mm, + = inside; mmBeyond35 = away from the limb root),
             limb into torso (radial bins), capsule self-clip, floor (lowest vertex per region, < -2 mm = through the floor);
  onehand    the report summary (what the deliver caption and SELFCHECK.md quote)."""
import json, math, sys
res = json.load(open(sys.argv[1])); fr = int(sys.argv[2]) if len(sys.argv) > 2 else None
S = next(s for s in res['samples'] if fr is None or s['f'] == fr)
J, H, bf = S['J'], S['H'], S['bf']
sub = lambda a, b: [x - y for x, y in zip(a, b)]; addv = lambda a, b: [x + y for x, y in zip(a, b)]; mul = lambda a, k: [x * k for x in a]
dot = lambda a, b: sum(x * y for x, y in zip(a, b)); norm = lambda a: math.sqrt(dot(a, a)); unit = lambda a: mul(a, 1 / norm(a))
cross = lambda a, b: [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
lerp = lambda a, b, t: addv(a, mul(sub(b, a), t))
ang = lambda a, b: math.degrees(math.acos(max(-1, min(1, dot(a, b) / norm(a) / norm(b)))))
hz = lambda v: [v[0], 0, v[2]]
r1 = lambda x: round(x, 1)
# ---- centre of mass (selfcheck-r7.py model)
seg = [(0.081, S['headNeck']['headCentroid'])]
mh = lerp(J['leftThigh'], J['rightThigh'], 0.5); ms = lerp(J['leftUpperArm'], J['rightUpperArm'], 0.5)
seg.append((0.497, lerp(mh, ms, 0.5)))
for s in ('left', 'right'):
    seg += [(0.028, lerp(J[s + 'UpperArm'], J[s + 'Forearm'], 0.436)), (0.016, lerp(J[s + 'Forearm'], J[s + 'Hand'], 0.43)),
            (0.006, lerp(J[s + 'Hand'], H[s + 'Palm'], 0.5)), (0.100, lerp(J[s + 'Thigh'], J[s + 'Shin'], 0.433)),
            (0.0465, lerp(J[s + 'Shin'], J[s + 'Foot'], 0.433)), (0.0145, lerp(J[s + 'Foot'], H[s + 'Toe'], 0.5))]
M = sum(m for m, _ in seg); com = [sum(m * p[k] for m, p in seg) / M for k in range(3)]
C = bf['contact']
pts = [tuple(p) for p in C.get('handR', {}).get('pts', [])]
def hull(P):
    P = sorted(set(P))
    if len(P) < 3: return P
    cr = lambda o, a, b: (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
    lo, up = [], []
    for p in P:
        while len(lo) >= 2 and cr(lo[-2], lo[-1], p) <= 0: lo.pop()
        lo.append(p)
    for p in reversed(P):
        while len(up) >= 2 and cr(up[-2], up[-1], p) <= 0: up.pop()
        up.append(p)
    return lo[:-1] + up[:-1]
Hh = hull(pts); q = (com[0], com[2])
def margin(Hh, q):
    best = 1e9; inside = True
    for i in range(len(Hh)):
        a, b = Hh[i], Hh[(i + 1) % len(Hh)]; e = (b[0] - a[0], b[1] - a[1]); w = (q[0] - a[0], q[1] - a[1])
        if e[0] * w[1] - e[1] * w[0] < 0: inside = False
        L2 = e[0] ** 2 + e[1] ** 2; t = max(0, min(1, (e[0] * w[0] + e[1] * w[1]) / L2)); best = min(best, math.hypot(w[0] - e[0] * t, w[1] - e[1] * t))
    return best if inside else -best
mg = margin(Hh, q) if len(Hh) >= 3 else None
area = 0; cx = cz = 0
for i in range(len(Hh)):
    a, b = Hh[i], Hh[(i + 1) % len(Hh)]; c = a[0] * b[1] - b[0] * a[1]; area += c; cx += (a[0] + b[0]) * c; cz += (a[1] + b[1]) * c
cx /= 3 * area; cz /= 3 * area
# deepest point of the hull (grid search): the best margin any COM could have
xs = [p[0] for p in Hh]; zs = [p[1] for p in Hh]; best = (-1, None)
for i in range(81):
    for k in range(81):
        p = (min(xs) + (max(xs) - min(xs)) * i / 80, min(zs) + (max(zs) - min(zs)) * k / 80); m_ = margin(Hh, p)
        if m_ > best[0]: best = (m_, p)
# body axes: left = right hip -> left hip; up (toward the head) = mid-hip -> mid-shoulder; front = left x up... (chest side)
lax = unit(sub(J['leftThigh'], J['rightThigh'])); upx = sub(ms, mh); upx = unit(sub(upx, mul(lax, dot(upx, lax)))); front = cross(lax, upx)
back = mul(front, -1); bh = unit(hz(back))
hd = S['hands']['right']; E = J['rightForearm']; W = hd['W']; Kk = hd['K']; Sh = J['rightUpperArm']
fore = sub(W, E); fing = sub(Kk, W); fh = unit(hz(fing))
rgt = unit(hz(mul(lax, -1)))   # body right, horizontal
turn = math.degrees(math.atan2(dot(fh, rgt), dot(fh, bh)))   # + = toward the body's right = turned out for the right hand
thumb = unit(cross([0, 1, 0], fh))                              # up x finger = the thumb side of a palm-down right hand
proj = [p[0] * fh[0] + p[1] * fh[2] for p in Hh]; lo_, hi_ = min(proj), max(proj); qc = q[0] * fh[0] + q[1] * fh[2]
along = {'heelToFingertipEdgeMm': r1((hi_ - lo_) * 1000), 'comFrac(0 heel edge, 1 fingertip edge)': round((qc - lo_) / (hi_ - lo_), 3),
         'comMinusCentroidTowardFingersMm': r1(((q[0] - cx) * fh[0] + (q[1] - cz) * fh[2]) * 1000),
         'comMinusCentroidTowardThumbMm': r1(((q[0] - cx) * thumb[0] + (q[1] - cz) * thumb[2]) * 1000),
         'hullWidthAcrossMm': r1((max(p[0] * thumb[0] + p[1] * thumb[2] for p in Hh) - min(p[0] * thumb[0] + p[1] * thumb[2] for p in Hh)) * 1000),
         'polygonCentroidXZ': [round(cx, 4), round(cz, 4)], 'hullAreaCm2': r1(abs(area) / 2 * 1e4)}
down = unit(sub(mh, ms)); ua = sub(E, Sh)
arm = {'wristExtDeg': r1(ang(fore, fing)), 'forearmOffVerticalDeg': r1(ang(mul(fore, -1), [0, 1, 0])), 'armOffVerticalDeg(shoulder->wrist)': r1(ang(sub(Sh, W), [0, 1, 0])),
       'elbowDeg': r1(S['ang']['rightElbow']), 'elbowTwistDeg': S['arm']['right']['elbowTwistDeg'], 'elbowPitDeg': S['arm']['right'].get('elbowPitDeg'),
       'handTwistDeg': S['arm']['right']['handTwistDeg'],
       'shoulderOverWristMm': r1(norm(hz(sub(Sh, W))) * 1000), 'shoulderOverHullCentroidMm': r1(math.hypot(Sh[0] - cx, Sh[2] - cz) * 1000),
       'armVsTrunkDeg(180 = overhead in line)': r1(ang(ua, down)), 'shoulderHeightM': round(Sh[1], 3)}
palm = {'contact4mmVerts': C['handR']['n4mm'], 'lowestMm': C['handR']['minMm'], 'segments': S['contact']['hand_right'],
        'fingerTurnOutDeg(+ toward body right)': r1(turn), 'fingerDirVsBodyBackDeg': r1(abs(turn)), 'fingerVsFloorDeg': r1(math.degrees(math.asin(fing[1] / norm(fing))))}
tr = sub(ms, mh)   # mid-hip -> mid-shoulder (points down: inverted)
inv = mul(tr, -1)  # toward the feet end
trunk = {'offVerticalDeg': r1(ang(inv, [0, 1, 0])),
         'lateralDeg(+ hips toward body right / the hand)': r1(math.degrees(math.atan2(dot(hz(sub(mh, ms)), rgt), mh[1] - ms[1]))),
         'sagittalDeg(+ hips toward the chest side)': r1(math.degrees(math.atan2(dot(hz(sub(mh, ms)), mul(bh, -1)), mh[1] - ms[1]))),
         'shoulderLineVsHorizontalDeg(+ left shoulder higher)': r1(math.degrees(math.atan2(J['leftUpperArm'][1] - J['rightUpperArm'][1], norm(hz(sub(J['leftUpperArm'], J['rightUpperArm'])))))),
         'hipsOverPalmMm(horizontal mid-hip -> hull centroid)': r1(math.hypot(mh[0] - cx, mh[2] - cz) * 1000)}
LE, LW_, LS = J['leftForearm'], S['hands']['left']['W'], J['leftUpperArm']
freeArm = {'elbowDeg': r1(S['ang']['leftElbow']), 'handLowestAboveFloorMm': C['handL']['minMm'], 'wristHeightM': round(LW_[1], 3),
           'armVsHorizontalDeg(+ toward the feet)': r1(math.degrees(math.atan2(LW_[1] - LS[1], norm(hz(sub(LW_, LS)))))),
           'armOutFromBodyLeftDeg': r1(ang(hz(sub(LW_, LS)), hz(lax))), 'reachFromRightHandM': round(norm(hz(sub(LW_, W))), 3)}
legd = lambda s: sub(J[s + 'Foot'], J[s + 'Thigh'])
legs = {'kneesDeg': {s: r1(S['ang'][s + 'Knee']) for s in ('left', 'right')}, 'straddleDeg(hip->ankle lines)': r1(ang(legd('left'), legd('right'))),
        'legVsVerticalDeg': {s: r1(ang(legd(s), [0, 1, 0])) for s in ('left', 'right')},
        'thighVsTrunkDeg(180 = in line)': {s: r1(ang(sub(J[s + 'Shin'], J[s + 'Thigh']), tr)) for s in ('left', 'right')},
        'footVsShinDeg': {s: r1(ang(sub(J[s + 'Foot'], J[s + 'Shin']), sub(H[s + 'Toe'], J[s + 'Foot']))) for s in ('left', 'right')},
        'toeTipM': {s: round(H[s + 'Toe'][1], 3) for s in ('left', 'right')}, 'ankleM': {s: round(J[s + 'Foot'][1], 3) for s in ('left', 'right')},
        'footLowestM': {s: round(C['foot' + s[0].upper()]['minMm'] / 1000, 3) for s in ('left', 'right')},
        'toeSpanM': round(norm(sub(H['leftToe'], H['rightToe'])), 3)}
hn = S['headNeck']
gz = hn['gazeFloorXZ']
head = {'flexDeg(- = extension)': hn['flexDeg'], 'neckDeg': hn['neckDeg'], 'gazeBelowHorizDeg': hn['gazeBelowHorizDeg'], 'gazeFloorXZ': gz,
        'gazeHitFromPalmCentroidMm': r1(math.hypot(gz[0] - cx, gz[1] - cz) * 1000) if gz else None, 'headMinAboveFloorMm': bf['headContact']['minMm'],
        'headLowestRegionMm': C['head']['minMm'], 'gapToArmsMm': hn['gapMm'], 'v5r2Head': S.get('v5r2Head')}
clips = {'meshClip': S.get('meshClip'), 'gap': S.get('gap'), 'intoTorso': bf['into'],
         'capsuleSelfClipWorst': res['summary']['selfClipWorst'], 'floorMinMmPerRegion': {k: v['minMm'] for k, v in sorted(C.items(), key=lambda x: x[1]['minMm'])},
         'nonPalmFloorContacts4mm': {k: v['n4mm'] for k, v in C.items() if k != 'handR' and v['n4mm'] > 0}}
out = {'frame': S['f'],
       'com': {'world': [round(x, 4) for x in com], 'heightM': round(com[1], 3), 'marginMm': r1(mg * 1000) if mg is not None else None,
               'bestPossibleMm': r1(best[0] * 1000), 'deepestPointXZ': [round(best[1][0], 4), round(best[1][1], 4)],
               'comToDeepestMm': r1(math.hypot(q[0] - best[1][0], q[1] - best[1][1]) * 1000), 'alongFingers': along,
               'supportHullXZ': [[round(a, 4), round(b, 4)] for a, b in Hh], 'bodyBackAxisHoriz': [round(x, 3) for x in bh]},
       'palm': palm, 'arm': arm, 'trunk': trunk, 'freeArm': freeArm, 'legs': legs, 'head': head, 'clips': clips,
       'posErrMm': round(S['posErr'] * 1000, 2), 'warn': S['warn'], 'warnText': S['warnText'], 'pageErrors': len(res.get('pageErrors', []))}
mcl = S.get('meshClip') or {}
out['onehand'] = {
    'com': {'marginMm': out['com']['marginMm'], 'bestPossibleMm': out['com']['bestPossibleMm'], 'alongFrac': along['comFrac(0 heel edge, 1 fingertip edge)'],
            'towardFingersMm': along['comMinusCentroidTowardFingersMm'], 'towardThumbMm': along['comMinusCentroidTowardThumbMm'], 'heightM': out['com']['heightM'],
            'nonPalmContacts4mm': clips['nonPalmFloorContacts4mm'], 'nextLowestMm': {k: v for k, v in list(clips['floorMinMmPerRegion'].items())[1:3]}},
    'palm': {k: palm[k] for k in ('contact4mmVerts', 'lowestMm', 'segments', 'fingerTurnOutDeg(+ toward body right)', 'fingerVsFloorDeg')},
    'arm': {k: arm[k] for k in ('wristExtDeg', 'forearmOffVerticalDeg', 'armOffVerticalDeg(shoulder->wrist)', 'elbowDeg', 'shoulderOverWristMm', 'shoulderOverHullCentroidMm', 'armVsTrunkDeg(180 = overhead in line)')},
    'trunk': trunk, 'freeArm': freeArm,
    'legs': {k: legs[k] for k in ('kneesDeg', 'straddleDeg(hip->ankle lines)', 'legVsVerticalDeg', 'toeTipM', 'footLowestM', 'footVsShinDeg')},
    'head': {'flexDeg': head['flexDeg(- = extension)'], 'gazeBelowHorizDeg': head['gazeBelowHorizDeg'], 'gazeHitFromPalmMm': head['gazeHitFromPalmCentroidMm'],
             'headMinAboveFloorMm': head['headMinAboveFloorMm'], 'minGapToArmsMm': r1(min(hn['gapMm'].values()))},
    'clips': {**{k: v for k, v in mcl.items() if v['mm'] > -1e9}, 'nonTouchingPairs': sum(1 for v in mcl.values() if v['mm'] < -1e9)}}
print(json.dumps(out, ensure_ascii=False, indent=1))
