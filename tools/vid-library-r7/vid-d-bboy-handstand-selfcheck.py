#!/usr/bin/env python3
"""Video clip library r7 (2026-12-02, Breaking basics still No.5, freestanding handstand): self-check numbers for vid-d-bboy-handstand from
tools/vid-library-r7/check-freeze-v7.mjs output (same measurements as the baby-freeze self-checks, judged for a handstand).
   python3 tools/vid-library-r7/vid-d-bboy-handstand-selfcheck.py <res.json> [frame]   -> JSON on stdout
  com            centre of mass: the selfcheck-r7.py segment model (Dempster / Winter fractions on the V5 bones; head = V5 head-vertex
                 centroid). Support polygon = convex hull (floor XZ) of the V5 hand vertices within 4 mm of the floor (both palms, nothing
                 else may touch). marginMm = signed distance of the COM ground projection to the hull boundary (+ = inside);
                 alongFingers = where the COM sits along the finger direction between the back edge (heel of the palm, 0) and the front
                 edge (fingertips, 1) of the polygon, and its offset from the polygon centroid (+ = toward the fingers), mm;
  palms          per hand: vertices within 4 mm, lowest vertex, heel / knuckle / finger segment lowest + contact counts (check-freeze
                 contact), contact centroid, finger direction (wrist -> middle-finger root) vs the body's back axis and turn-out;
  wrists         wristExtDeg = angle between the forearm (elbow -> wrist) and the hand (wrist -> middle-finger root), 90 = right angle;
  elbows         V5 elbow angle (180 = straight), elbow twist;
  shoulders      flexionDeg = angle between the upper arm (shoulder -> elbow) and the trunk's downward axis (mid-shoulder -> mid-hip),
                 180 = arm overhead in line with the trunk; also the arm-to-trunk angle in the side view (XY plane);
  line           shoulder-hip-ankle angle (mid points; 3D and side view XY), wrist-shoulder-hip angle, the line's lean from vertical;
                 deviation = 180 - angle; knees; feet gap; foot vs shin (pointing);
  head           V5 head flex vs thorax (- = extension), gaze below horizontal and where it meets the floor vs the hands, head-arm gaps;
  clips          every interpenetration measured: mesh self-clip pairs (A inside B, mm, + = inside; mmBeyond35 = away from the limb root),
                 surface gaps (feet / shins / thighs, - = sunk), limb into torso (radial bins), capsule self-clip, floor (lowest vertex per
                 region, < -2 mm = through the floor);
  handstand      the report summary (what the deliver caption and SELFCHECK.md quote): com / palms / arms / line / feet / head / clips."""
import json, math, sys
res = json.load(open(sys.argv[1])); fr = int(sys.argv[2]) if len(sys.argv) > 2 else None
S = next(s for s in res['samples'] if fr is None or s['f'] == fr)
J, H, bf = S['J'], S['H'], S['bf']
sub = lambda a, b: [x - y for x, y in zip(a, b)]; addv = lambda a, b: [x + y for x, y in zip(a, b)]; mul = lambda a, k: [x * k for x in a]
dot = lambda a, b: sum(x * y for x, y in zip(a, b)); norm = lambda a: math.sqrt(dot(a, a)); unit = lambda a: mul(a, 1 / norm(a))
lerp = lambda a, b, t: addv(a, mul(sub(b, a), t))
ang = lambda a, b: math.degrees(math.acos(max(-1, min(1, dot(a, b) / norm(a) / norm(b)))))
xy = lambda v: [v[0], v[1], 0]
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
pts = [tuple(p) for k in ('handL', 'handR') for p in C.get(k, {}).get('pts', [])]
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
# body axes: left = right hip -> left hip; up (toward the head) = mid-hip -> mid-shoulder; back = left x up (chest front = -back)
lax = unit(sub(J['leftThigh'], J['rightThigh'])); upx = sub(ms, mh); upx = unit(sub(upx, mul(lax, dot(upx, lax)))); front = [lax[1] * upx[2] - lax[2] * upx[1], lax[2] * upx[0] - lax[0] * upx[2], lax[0] * upx[1] - lax[1] * upx[0]]
back = mul(front, -1); bh = unit([back[0], 0, back[2]])
# polygon along the finger (= back) direction
proj = [p[0] * bh[0] + p[1] * bh[2] for p in Hh]; lo_, hi_ = min(proj), max(proj); qc = q[0] * bh[0] + q[1] * bh[2]
area = 0; cx = cz = 0
for i in range(len(Hh)):
    a, b = Hh[i], Hh[(i + 1) % len(Hh)]; c = a[0] * b[1] - b[0] * a[1]; area += c; cx += (a[0] + b[0]) * c; cz += (a[1] + b[1]) * c
cx /= 3 * area; cz /= 3 * area
along = {'backEdgeToFrontEdgeMm': r1((hi_ - lo_) * 1000), 'comFrac(0 heel edge, 1 fingertip edge)': round((qc - lo_) / (hi_ - lo_), 3),
         'comMinusCentroidTowardFingersMm': r1(((q[0] - cx) * bh[0] + (q[1] - cz) * bh[2]) * 1000),
         'comLateralFromCentroidMm': r1(((q[0] - cx) * bh[2] - (q[1] - cz) * bh[0]) * 1000), 'polygonCentroidXZ': [round(cx, 4), round(cz, 4)]}
cen = lambda k: [round(sum(p[i] for p in C[k]['pts']) / len(C[k]['pts']), 4) for i in (0, 1)] if C.get(k, {}).get('pts') else None
# ---- per side: palms, wrists, elbows, shoulders
side = {}
down = unit(sub(mh, ms))
for s in ('left', 'right'):
    hd = S['hands'][s]; E = J[s + 'Forearm']; W = hd['W']; K = hd['K']; Sh = J[s + 'UpperArm']
    fore = sub(W, E); fing = sub(K, W); fh = unit([fing[0], 0, fing[2]])
    turn = math.degrees(math.atan2(dot(fh, lax), dot(fh, bh)))   # + = toward the body's left
    tout = turn if s == 'left' else -turn                         # + = turned out (left hand toward the body's left)
    ua = sub(E, Sh)
    side[s] = {
        'palm': {'contact4mmVerts': C['hand' + s[0].upper()]['n4mm'], 'lowestMm': C['hand' + s[0].upper()]['minMm'], 'segments': S['contact']['hand_' + s],
                 'contactCentroidXZ': cen('hand' + s[0].upper())},
        'fingers': {'dirVsBackAxisDeg': r1(abs(turn)), 'turnOutDeg(+ out)': r1(tout), 'fingerDirVsFloorDeg': r1(math.degrees(math.asin(fing[1] / norm(fing))))},
        'wristExtDeg': r1(ang(fore, fing)), 'forearmVsVerticalDeg': r1(ang(mul(fore, -1), [0, 1, 0])),
        'elbowDeg': S['ang'][s + 'Elbow'], 'elbowTwistDeg': S['arm'][s]['elbowTwistDeg'], 'handTwistDeg': S['arm'][s]['handTwistDeg'],
        'shoulderFlexionDeg': r1(ang(ua, down)), 'shoulderFlexionSideViewDeg': r1(ang(xy(ua), xy(down))),
        'armAbductionFromSagittalDeg': r1(math.degrees(math.asin(max(-1, min(1, dot(unit(ua), lax)))))),
        'wristUnderShoulder_dXmm': r1((W[0] - Sh[0]) * 1000),
    }
# ---- line
ma = lerp(J['leftFoot'], J['rightFoot'], 0.5); mw = lerp(J['leftHand'], J['rightHand'], 0.5)
line = {'shoulderHipAnkleDeg': r1(ang(sub(ms, mh), sub(ma, mh))), 'shoulderHipAnkleSideViewDeg': r1(ang(xy(sub(ms, mh)), xy(sub(ma, mh)))),
        'wristShoulderHipDeg': r1(ang(sub(mw, ms), sub(mh, ms))), 'wristShoulderHipSideViewDeg': r1(ang(xy(sub(mw, ms)), xy(sub(mh, ms)))),
        'leanFromVerticalDeg(wrist->ankle, + toward fingers)': r1(math.degrees(math.atan2(dot(sub(ma, mw), bh), ma[1] - mw[1]))),
        'leanHipAnkleDeg': r1(math.degrees(math.atan2(dot(sub(ma, mh), bh), ma[1] - mh[1]))), 'leanShoulderHipDeg': r1(math.degrees(math.atan2(dot(sub(mh, ms), bh), mh[1] - ms[1]))),
        'leanWristShoulderDeg': r1(math.degrees(math.atan2(dot(sub(ms, mw), bh), ms[1] - mw[1]))),
        'kneesDeg': {'left': S['ang']['leftKnee'], 'right': S['ang']['rightKnee']},
        'ankleGapMm': r1(norm(sub(J['leftFoot'], J['rightFoot'])) * 1000), 'toeGapMm': r1(norm(sub(H['leftToe'], H['rightToe'])) * 1000),
        'footVsShinDeg': {s: r1(ang(sub(J[s + 'Foot'], J[s + 'Shin']), sub(H[s + 'Toe'], J[s + 'Foot']))) for s in ('left', 'right')},
        'heightsM': {'toes': round(max(H['leftToe'][1], H['rightToe'][1]), 3), 'ankles': round(ma[1], 3), 'hips': round(mh[1], 3), 'shoulders': round(ms[1], 3), 'head': round(S['headNeck']['headCentroid'][1], 3)}}
# side-view perpendicular deviation of hip / shoulder from the wrist -> ankle straight line (+ = toward the back / fingers)
def offl(p):
    d = unit(xy(sub(ma, mw))); v = xy(sub(p, mw)); return (v[0] * d[1] - v[1] * d[0])
line['offWristAnkleLineMm(side view, + toward fingers)'] = {'shoulders': r1(offl(ms) * 1000), 'hips': r1(offl(mh) * 1000), 'knees': r1(offl(lerp(J['leftShin'], J['rightShin'], 0.5)) * 1000)}
hn = S['headNeck']
mhands = lerp(J['leftHand'], J['rightHand'], 0.5)
head = {'flexDeg(- = extension)': hn['flexDeg'], 'neckDeg': hn['neckDeg'], 'gazeBelowHorizDeg': hn['gazeBelowHorizDeg'], 'gazeFloorXZ': hn['gazeFloorXZ'],
        'gazeHitFromHandsMidMm(+ toward chest side)': r1(-((hn['gazeFloorXZ'][0] - mhands[0]) * bh[0] + (hn['gazeFloorXZ'][1] - mhands[2]) * bh[2]) * 1000) if hn['gazeFloorXZ'] else None,
        'headMinAboveFloorMm': bf['headContact']['minMm'], 'gapToArmsMm': hn['gapMm'], 'armPlane': hn['armPlane'], 'v5r2Head': S.get('v5r2Head')}
clips = {'meshClip': S.get('meshClip'), 'gap': S.get('gap'), 'intoTorso': bf['into'],
         'capsuleSelfClipWorst': res['summary']['selfClipWorst'], 'floorMinMmPerRegion': {k: v['minMm'] for k, v in sorted(C.items(), key=lambda x: x[1]['minMm'])},
         'nonPalmFloorContacts4mm': {k: v['n4mm'] for k, v in C.items() if k not in ('handL', 'handR') and v['n4mm'] > 0}}
out = {'frame': S['f'],
       'com': {'world': [round(x, 4) for x in com], 'heightM': round(com[1], 3), 'marginMm': r1(mg * 1000) if mg is not None else None, 'alongFingers': along,
               'supportHullXZ': [[round(a, 4), round(b, 4)] for a, b in Hh], 'bodyBackAxisHoriz': [round(x, 3) for x in bh]},
       'hands': side, 'line': line, 'head': head, 'clips': clips,
       'posErrMm': round(S['posErr'] * 1000, 2), 'warn': S['warn'], 'warnText': S['warnText'], 'pageErrors': len(res.get('pageErrors', []))}

# ---- summary block (deliver caption / SELFCHECK.md)
fl = clips['floorMinMmPerRegion']; mcl = S.get('meshClip') or {}
mw_ = lambda s: S['hands'][s]['W']
hs = {'com': {'marginMm': out['com']['marginMm'], 'alongFrac': along['comFrac(0 heel edge, 1 fingertip edge)'], 'towardFingersMm': along['comMinusCentroidTowardFingersMm'],
              'lateralMm': along['comLateralFromCentroidMm'], 'heightM': out['com']['heightM'], 'headLowestMm': fl.get('headBone'), 'forearmLowestMm': min(fl['forearmL'], fl['forearmR']),
              'nonPalmContacts4mm': clips['nonPalmFloorContacts4mm']},
      'palms': {**{s: {'contact4mmVerts': side[s]['palm']['contact4mmVerts'], 'lowestMm': side[s]['palm']['lowestMm'], 'segments': side[s]['palm']['segments'],
                       'turnOutDeg': side[s]['fingers']['turnOutDeg(+ out)'], 'fingerVsFloorDeg': side[s]['fingers']['fingerDirVsFloorDeg']} for s in ('left', 'right')},
                'wristSpacingM': round(norm(sub(mw_('left'), mw_('right'))), 3), 'shoulderJointSpacingM': round(norm(sub(J['leftUpperArm'], J['rightUpperArm'])), 3)},
      'arms': {s: {'wristExtDeg': side[s]['wristExtDeg'], 'forearmOffVerticalDeg': side[s]['forearmVsVerticalDeg'], 'elbowDeg': r1(side[s]['elbowDeg']),
                   'shoulderFlexionDeg': side[s]['shoulderFlexionDeg'], 'elbowTwistDeg': side[s]['elbowTwistDeg']} for s in ('left', 'right')},
      'line': {'wristShoulderHipSideViewDeg': line['wristShoulderHipSideViewDeg'], 'shoulderHipAnkleSideViewDeg': line['shoulderHipAnkleSideViewDeg'],
               'leanDeg': line['leanFromVerticalDeg(wrist->ankle, + toward fingers)'], 'hipsOffLineMm': line['offWristAnkleLineMm(side view, + toward fingers)']['hips'],
               'kneesDeg': {k: r1(v) for k, v in line['kneesDeg'].items()}, 'heightsM': line['heightsM']},
      'feet': {'shoeGapMm': (S.get('gap') or {}).get('footL>footR', {}).get('mm'), 'thighGapMm': (S.get('gap') or {}).get('thighL>thighR', {}).get('mm'),
               'toeTipM': line['heightsM']['toes'], 'footLowestM': round(min(fl['footL'], fl['footR']) / 1000, 3), 'footVsShinDeg': line['footVsShinDeg']},
      'head': {'flexDeg': head['flexDeg(- = extension)'], 'gazeBelowHorizDeg': head['gazeBelowHorizDeg'], 'gazeHitInFrontOfHandsMm': head['gazeHitFromHandsMidMm(+ toward chest side)'],
               'headMinAboveFloorMm': head['headMinAboveFloorMm'], 'minGapToArmsMm': r1(min(head['gapToArmsMm'].values()))},
      'clips': {**{k: v for k, v in mcl.items() if v['mm'] > -1e9}, 'nonTouchingPairs': sum(1 for v in mcl.values() if v['mm'] < 0)}}
out['handstand'] = hs
print(json.dumps(out, ensure_ascii=False, indent=1))
