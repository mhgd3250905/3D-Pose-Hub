#!/usr/bin/env python3
"""Video clip library r7 (2026-12-02): self-check numbers for the baby-freeze still from tools/vid-library-r7/check-freeze.mjs output.
   python3 tools/vid-library-r7/selfcheck-r7.py <res.json> [frame]   -> JSON on stdout
Centre of mass: segment model on the V5 bones (Dempster / Winter mass fractions: head 8.1 %, trunk 49.7 %, upper arm 2.8 %, forearm 1.6 %,
hand 0.6 %, thigh 10 %, shank 4.65 %, foot 1.45 %; segment COM at the usual fraction from the proximal joint; head COM = centroid of
the V5 head vertices, trunk COM = midpoint of mid-hip and mid-shoulder). Support polygon = convex hull (floor plane XZ) of every V5
vertex within 4 mm of the floor on the two hands and the head; margin = signed distance of the COM ground projection to the hull
boundary (+ = inside)."""
import json, math, sys
res = json.load(open(sys.argv[1])); fr = int(sys.argv[2]) if len(sys.argv) > 2 else None
S = next(s for s in res['samples'] if fr is None or s['f'] == fr)
J, H, bf = S['J'], S['H'], S['bf']
sub = lambda a, b: [x - y for x, y in zip(a, b)]; addv = lambda a, b: [x + y for x, y in zip(a, b)]; mul = lambda a, k: [x * k for x in a]
dot = lambda a, b: sum(x * y for x, y in zip(a, b)); norm = lambda a: math.sqrt(dot(a, a))
lerp = lambda a, b, t: addv(a, mul(sub(b, a), t))
ang = lambda a, b: math.degrees(math.acos(max(-1, min(1, dot(a, b) / norm(a) / norm(b)))))
seg = []
seg.append((0.081, S['headNeck']['headCentroid']))
mh = lerp(J['leftThigh'], J['rightThigh'], 0.5); ms = lerp(J['leftUpperArm'], J['rightUpperArm'], 0.5)
seg.append((0.497, lerp(mh, ms, 0.5)))
for s in ('left', 'right'):
    seg += [(0.028, lerp(J[s + 'UpperArm'], J[s + 'Forearm'], 0.436)), (0.016, lerp(J[s + 'Forearm'], J[s + 'Hand'], 0.43)),
            (0.006, lerp(J[s + 'Hand'], H[s + 'Palm'], 0.5)), (0.100, lerp(J[s + 'Thigh'], J[s + 'Shin'], 0.433)),
            (0.0465, lerp(J[s + 'Shin'], J[s + 'Foot'], 0.433)), (0.0145, lerp(J[s + 'Foot'], H[s + 'Toe'], 0.5))]
M = sum(m for m, _ in seg); com = [sum(m * p[k] for m, p in seg) / M for k in range(3)]
C = bf['contact']
pts = [tuple(p) for k in ('handL', 'handR', 'headBone') for p in C.get(k, {}).get('pts', [])]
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
        c = e[0] * w[1] - e[1] * w[0]
        if c < 0: inside = False
        L2 = e[0] ** 2 + e[1] ** 2; t = max(0, min(1, (e[0] * w[0] + e[1] * w[1]) / L2)); d = math.hypot(w[0] - e[0] * t, w[1] - e[1] * t); best = min(best, d)
    return best if inside else -best
mg = margin(Hh, q) if len(Hh) >= 3 else None
cen = lambda k: [sum(p[i] for p in C[k]['pts']) / len(C[k]['pts']) for i in (0, 1)] if C.get(k, {}).get('pts') else None
wr = {}
for s in ('left', 'right'):
    hd = S['hands'][s]; E = J[s + 'Forearm']; W = hd['W']; K = hd['K']
    fore = sub(W, E); fing = sub(K, W)
    wr[s] = {'wristExtDeg': round(ang(fore, fing), 1), 'forearmVsVerticalDeg': round(ang(mul(fore, -1), [0, 1, 0]), 1),
             'fingerDirVsFloorDeg': round(math.degrees(math.asin(fing[1] / norm(fing))), 1), 'elbowDeg': S['ang'][s + 'Elbow'],
             'handTwistDeg': S['arm'][s]['handTwistDeg'], 'elbowTwistDeg': S['arm'][s]['elbowTwistDeg'],
             'wristMeshMinRadius': min(m['radius'] for m in S['arm'][s]['mesh'] if m['radius'] is not None and m['at'][0] >= 0.5),
             'palm': {k: v for k, v in S['contact']['hand_' + s].items()}, 'contact4mmVerts': C['hand' + s[0].upper()]['n4mm'],
             'handMinMm': C['hand' + s[0].upper()]['minMm']}
low = min(((k, v['minMm']) for k, v in C.items()), key=lambda x: x[1])
out = {
    'frame': S['f'],
    'hands': wr,
    'head': {'minMm': bf['headContact']['minMm'], 'contact4mmVerts': bf['headContact']['n4mm'], 'contactCentroidHeadLocal_m(+X left,+Y up,+Z front)': bf['headContact']['centroidHeadLocal'],
             'headLocalBox': bf['headContact']['headLocalBox'], 'v5r2Head': S.get('v5r2Head')},
    'elbowHip': bf['elbow'],
    'into': bf['into'],
    'lowestOverall': low,
    'floorMinMmPerRegion': {k: v['minMm'] for k, v in sorted(C.items(), key=lambda x: x[1]['minMm'])},
    'feet': {'footR_minMm': C['footR']['minMm'], 'footL_minMm': C['footL']['minMm'], 'shinR_minMm': C['shinR']['minMm'], 'shinL_minMm': C['shinL']['minMm']},
    'knees': {'right': S['ang']['rightKnee'], 'left': S['ang']['leftKnee']},
    'meshClip': {k: v for k, v in (S.get('meshClip') or {}).items() if v['mm'] > -1e9},
    'com': {'world': [round(x, 4) for x in com], 'heightM': round(com[1], 3), 'supportHullXZ': [[round(a, 3), round(b, 3)] for a, b in Hh], 'marginMm': round(mg * 1000, 1) if mg is not None else None,
            'contactCentroidsXZ': {k: [round(x, 3) for x in cen(k)] if cen(k) else None for k in ('handL', 'handR', 'headBone')}},
    'nonSupportContacts': {k: v['n4mm'] for k, v in C.items() if k not in ('handL', 'handR', 'headBone') and v['n4mm'] > 0},
    'warn': S['warn'], 'pageErrors': len(res.get('pageErrors', [])),
}
print(json.dumps(out, ensure_ascii=False, indent=1))
