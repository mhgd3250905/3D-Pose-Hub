#!/usr/bin/env python3
"""Video clip library r7 (2026-12-02), Breaking popular-science static pose No.2, tripod freeze tucked (vid-d-bboy-tripod): self-check
numbers from a tools/vid-library-r7/check-freeze-v7.mjs run = selfcheck-r7.py (unchanged: CoM segment model, support hull of every V5
vertex within 4 mm of the floor on the two hands and the head, wrists, floor per region, mesh clip) plus what the tripod is judged on:
  tripod.triangle     head / palm contact centroids (floor XZ), side lengths, head -> palm-line distance, palm-centre spacing vs the
                      shoulder joints;
  tripod.head         contact centroid in the V5 head-bone frame and its angle forward of the crown (0 = crown, ~45-50 = hairline on
                      this head; head-bone +Y up, +Z front), contact vertex count, lowest vertex;
  tripod.arms         per side: elbow angle, forearm off vertical, wrist extension (forearm vs fingers, 90 = forearm square to the palm),
                      upper arm off horizontal, where the elbow points (cos with world -X = away from the head);
  tripod.kneeArm      per side: mesh gaps thigh / shin <-> upper arm (mm, > 0 = inside, so ~0 = resting contact), the knee joint (V5
                      shin bone origin) distance to the upper-arm bone axis and how far up the arm it sits from the elbow, and the
                      direction from the arm axis to the knee (up = +Y, out = away from the midline);
  tripod.hips         hip joints / pelvis height, mid-hip floor projection: signed distance to the support hull (+ inside) and offset
                      from the triangle centroid; anatomical hip flexion (thigh vs the pelvis down axis), knee included angles;
  tripod.feet         lowest foot vertex, toe / ankle heights;
  tripod.meshClipAll  every --mesh-clip pair with worst depth, where along B (tB), and the worst depth beyond 35 % of B (distal).
   python3 tools/vid-library-r7/vid-d-bboy-tripod-selfcheck.py <res.json> [frame]   -> JSON on stdout (numpy)"""
import json, math, os, subprocess, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
base = json.loads(subprocess.check_output([sys.executable, os.path.join(HERE, 'selfcheck-r7.py')] + sys.argv[1:3]))
res = json.load(open(sys.argv[1])); fr = int(sys.argv[2]) if len(sys.argv) > 2 else None
S = next(s for s in res['samples'] if fr is None or s['f'] == fr); J = {k: np.array(v) for k, v in S['J'].items()}; H = {k: np.array(v) for k, v in S['H'].items()}
C = S['bf']['contact']; M = S.get('meshClip') or {}
n = lambda v: v / np.linalg.norm(v); deg = lambda a, b: math.degrees(math.acos(max(-1.0, min(1.0, float(n(a) @ n(b))))))
r = lambda v, k=3: [round(float(x), k) for x in v]
cen = lambda k: np.mean(np.array(C[k]['pts']), 0)
hd, pl, pr = cen('headBone'), cen('handL'), cen('handR')
hull = [tuple(p) for p in base['com']['supportHullXZ']]
def sd(q):   # signed distance of floor point q (x, z) to the support hull (+ inside), same rule as selfcheck-r7.py
    best, inside = 1e9, True
    for i in range(len(hull)):
        a, b = np.array(hull[i]), np.array(hull[(i + 1) % len(hull)]); e, w = b - a, q - a
        if e[0] * w[1] - e[1] * w[0] < 0: inside = False
        t = max(0, min(1, (e @ w) / (e @ e))); best = min(best, float(np.linalg.norm(w - e * t)))
    return best if inside else -best
pm = (pl + pr) / 2; e_, w_ = pr - pl, hd - pl; lineD = abs(float(e_[0] * w_[1] - e_[1] * w_[0])) / float(np.linalg.norm(pr - pl))
hc = S['bf']['headContact']['centroidHeadLocal']
tri = {'headXZ': r(hd), 'palmLXZ': r(pl), 'palmRXZ': r(pr), 'centroidXZ': r((hd + pl + pr) / 3),
       'sides_m': {'head-palmL': round(float(np.linalg.norm(hd - pl)), 3), 'head-palmR': round(float(np.linalg.norm(hd - pr)), 3), 'palmL-palmR': round(float(np.linalg.norm(pl - pr)), 3)},
       'headToPalmLine_m': round(lineD, 3), 'headToWristLine_m': round(abs(float(hd[0] - (J['leftHand'][0] + J['rightHand'][0]) / 2)), 3),
       'shoulderJointSpacing_m': round(float(np.linalg.norm(J['leftUpperArm'] - J['rightUpperArm'])), 3)}
head = {'contactCentroidHeadBone_m': hc, 'angleForwardOfCrownDeg': round(math.degrees(math.atan2(hc[2], hc[1])), 1) if hc else None,
        'contact4mmVerts': S['bf']['headContact']['n4mm'], 'minMm': S['bf']['headContact']['minMm'], 'lowestHeadBone_m': S['bf']['headContact'].get('lowestHeadLocal')}
arms, knee = {}, {}
for s, X in (('left', 'L'), ('right', 'R')):
    Sh, E, W = J[s + 'UpperArm'], J[s + 'Forearm'], J[s + 'Hand']; ua, fa = Sh - E, W - E
    out = np.array([0, 0, 1.0]) * (1 if np.sign(E[2]) >= 0 else -1)
    arms[s] = {'elbowDeg': round(deg(ua, fa), 1), 'forearmOffVerticalDeg': round(deg(-fa, [0, 1, 0]), 1),
               'wristExtDeg': base['hands'][s]['wristExtDeg'], 'upperArmOffHorizontalDeg': round(math.degrees(math.asin(float(n(ua)[1]))), 1),
               'elbowPointsAwayFromHeadCos': round(float(n(-(n(ua) + n(fa))) @ np.array([-1, 0, 0])), 2)}
    Kj = J[s + 'Shin']; a = n(Sh - E); t = float((Kj - E) @ a); foot = E + a * t; off = Kj - foot
    g = lambda k: (M.get(k) or {}).get('mm')
    knee[s] = {'mesh_mm': {k: g(k) for k in ('thigh%s>upperArm%s' % (X, X), 'upperArm%s>thigh%s' % (X, X), 'shin%s>upperArm%s' % (X, X), 'upperArm%s>shin%s' % (X, X))},
               'closestMm': round(max(v for v in (g('thigh%s>upperArm%s' % (X, X)), g('upperArm%s>thigh%s' % (X, X)), g('shin%s>upperArm%s' % (X, X)), g('upperArm%s>shin%s' % (X, X))) if v is not None), 1),
               'kneeJointToArmAxis_mm': round(float(np.linalg.norm(off)) * 1000, 1), 'kneeAlongArmFromElbow_mm': round(t * 1000, 1), 'upperArm_mm': round(float(np.linalg.norm(Sh - E)) * 1000, 1),
               'axisToKneeDir': {'up': round(float(n(off)[1]), 2), 'out': round(float(n(off) @ out), 2)}}
lf = n(J['leftThigh'] - J['rightThigh']); up = J['spineLower'] - J['pelvis']; up = n(up - lf * (up @ lf))
mh = (J['leftThigh'] + J['rightThigh']) / 2; ce = (hd + pl + pr) / 3
hips = {'hipJointY_m': {'left': round(float(J['leftThigh'][1]), 3), 'right': round(float(J['rightThigh'][1]), 3)}, 'pelvisY_m': round(float(J['pelvis'][1]), 3),
        'midHipXZ': r([mh[0], mh[2]]), 'midHipInsideSupportHull_mm': round(sd(np.array([mh[0], mh[2]])) * 1000, 1),
        'midHipFromTriangleCentroid_mm': round(float(np.linalg.norm(np.array([mh[0], mh[2]]) - ce)) * 1000, 1),
        'hipFlexionDeg': {s: round(deg(J[s + 'Shin'] - J[s + 'Thigh'], -up), 1) for s in ('left', 'right')},
        'kneeIncludedDeg': {'left': S['ang']['leftKnee'], 'right': S['ang']['rightKnee']},
        'torsoAxisOffVerticalDeg': round(deg(J['neck'] - J['pelvis'], [0, -1, 0]), 1)}
feet = {s: {'footMinMm': C['foot' + s[0].upper()]['minMm'], 'ankleY_m': round(float(J[s + 'Foot'][1]), 3), 'toeY_m': round(float(H[s + 'Toe'][1]), 3)} for s in ('left', 'right')}
allc = {k: {'mm': v['mm'], 'tB': v.get('tB'), 'mmBeyond35': v.get('mmBeyond35')} for k, v in M.items() if v['mm'] > -1e9}
base['tripod'] = {'triangle': tri, 'head': head, 'arms': arms, 'kneeArm': knee, 'hips': hips, 'feet': feet, 'meshClipAll': allc, 'spine': S.get('spine')}
print(json.dumps(base, ensure_ascii=False, indent=1))
