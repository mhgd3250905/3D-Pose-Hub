# [legacy-fix-r2 b2, 2026-11-23] Generic contact / penetration / wrist / ground measure on probe.mjs dumps (V5 as rendered).
#   PYTHONPATH=<numpy+scipy> python3 measure.py <probe.json> [--targets handL:thighR,handR:prop ...] > out.json
# Per sample frame and per hand (V5 hand region + hub fist mesh of that side when hubGraspHands is on):
#   prop: the nearest prop mesh (every visible non-V5 mesh except hub body / shadow plane / thin mats) by exact point-to-triangle
#         distance; gapMm = min distance of any hand vertex to that prop surface (0 when inside), penMm = deepest hand vertex inside
#         it (8th deepest inside vertex; sign = pseudo-normal of the closest triangles, depth capped at 25 mm), n3 = hand
#         vertices within 3 mm of the surface.
#   wrist ext / dev (deg): contact.py convention (+ext = bent back, dev = radial/ulnar), calibrated on the V5 hand bone.
#   body: signed nearest distance of the hand to every V5 body region except its own hand / forearm (contact.py signed rule,
#         negative = inside); worst = most negative.
# Per frame: self (arm regions vs non-adjacent regions, most negative signed mm per pair, only pairs < 3 mm reported),
#   groundMm = lowest drawn V5 / fist vertex y (mm; < 0 = under the floor plane; mats are 6 mm above it).
import json, sys, numpy as np
from scipy.spatial import cKDTree
sys.path.insert(0, __file__.rsplit('/', 2)[0] + '/probe')
from contact import meshes, region, signed, wrist   # noqa: E402

ARM = ['handL', 'handR', 'forearmL', 'forearmR', 'upperArmL', 'upperArmR']
ALL = ARM + ['torso', 'pelvis', 'head', 'thighL', 'thighR', 'shinL', 'shinR', 'footL', 'footR']
ADJ = {('handL', 'forearmL'), ('handR', 'forearmR'), ('forearmL', 'upperArmL'), ('forearmR', 'upperArmR'), ('upperArmL', 'torso'),
       ('upperArmR', 'torso'), ('upperArmL', 'head'), ('upperArmR', 'head')}

def is_prop(m, P, head=None):
    n = m['name'] or ''
    if head is not None and np.ptp(P, 0).max() < 0.06 and np.linalg.norm(P.mean(0) - head) < 0.2: return False   # eyes (not a prop)
    if m['v5'] or n.startswith('CoachV3r3') or n.startswith('V5_') or n.startswith('WebXR_Clipped_Hand_') or n.startswith('V3_'): return False
    lo, hi = P.min(0), P.max(0); d = hi - lo
    if d[1] < 0.013 and max(d[0], d[2]) > 0.3 and hi[1] < 0.02: return False   # floor mat
    return True

def tris(D_mesh):
    P = np.array(D_mesh['pos'], float).reshape(-1, 3)
    I = np.array(D_mesh['index'], np.int64).reshape(-1, 3) if D_mesh['index'] else np.arange(len(P)).reshape(-1, 3)
    return P, I

def closest_on_tri(p, a, b, c):
    """vectorised closest point on triangles (Ericson). p,a,b,c: (n,3)"""
    ab, ac, ap = b - a, c - a, p - a
    d1, d2 = (ab * ap).sum(1), (ac * ap).sum(1)
    bp = p - b; d3, d4 = (ab * bp).sum(1), (ac * bp).sum(1)
    cp = p - c; d5, d6 = (ab * cp).sum(1), (ac * cp).sum(1)
    va = d3 * d6 - d5 * d4; vb = d5 * d2 - d1 * d6; vc = d1 * d4 - d3 * d2
    den = np.where(np.abs(va + vb + vc) < 1e-18, 1e-18, va + vb + vc)
    v = vb / den; w = vc / den; out = a + ab * v[:, None] + ac * w[:, None]
    m = (d1 <= 0) & (d2 <= 0); out[m] = a[m]
    m = (d3 >= 0) & (d4 <= d3); out[m] = b[m]
    m = (d6 >= 0) & (d5 <= d6); out[m] = c[m]
    m = (vc <= 0) & (d1 >= 0) & (d3 <= 0); t = d1 / np.where(d1 - d3 == 0, 1e-18, d1 - d3); out[m] = (a + ab * t[:, None])[m]
    m = (vb <= 0) & (d2 >= 0) & (d6 <= 0); t = d2 / np.where(d2 - d6 == 0, 1e-18, d2 - d6); out[m] = (a + ac * t[:, None])[m]
    m = (va <= 0) & ((d4 - d3) >= 0) & ((d5 - d6) >= 0); t = (d4 - d3) / np.where((d4 - d3) + (d5 - d6) == 0, 1e-18, (d4 - d3) + (d5 - d6))
    out[m] = (b + (c - b) * t[:, None])[m]
    return out

def surf(H, P, I, k=12):
    """signed distance of points H to the triangle surface (P, I): (dist, sign<0 inside)"""
    A, B, C = P[I[:, 0]], P[I[:, 1]], P[I[:, 2]]; cen = (A + B + C) / 3
    fn = np.cross(B - A, C - A); fn /= np.maximum(1e-12, np.linalg.norm(fn, axis=1, keepdims=True))
    if len(cen) <= 600: J = np.broadcast_to(np.arange(len(cen)), (len(H), len(cen)))   # small prop: every triangle (long cylinder sides have far centroids)
    else: t = cKDTree(cen); k = min(32, len(cen)); _, J = t.query(H, k=k); J = J.reshape(len(H), -1)
    D = np.empty(J.shape); Q = np.empty(J.shape + (3,))
    for j in range(J.shape[1]):
        jj = J[:, j]; Q[:, j] = closest_on_tri(H, A[jj], B[jj], C[jj]); D[:, j] = np.linalg.norm(H - Q[:, j], axis=1)
    best = D.min(1); jb = D.argmin(1); q = Q[np.arange(len(H)), jb]
    # sign: pseudo-normal = sum of the normals of every candidate triangle that reaches the same closest distance (edge / corner safe)
    tie = D <= best[:, None] + 1e-6; pn = (fn[J] * tie[..., None]).sum(1)
    s = np.sign(((H - q) * pn).sum(1)); sgn = np.where(s == 0, 1, s)
    return best, sgn

def prop_metrics(hand, props):
    best = None
    for name, P, I in props:
        lo, hi = P.min(0) - 0.15, P.max(0) + 0.15
        near = ((hand > lo) & (hand < hi)).all(1)
        if not near.any(): continue
        d, s = surf(hand, P, I)
        gap = float(d.min()); inside = (s < 0) & (d < 0.025)
        dep = np.sort(d[inside])[::-1]
        pen = float(dep[7]) if len(dep) >= 8 else 0.0   # 8th deepest: a few sign-flipped vertices on thin / curved prop parts are not a penetration
        penMax = float(dep[0]) if len(dep) else 0.0
        g = 0.0 if pen > 0 else gap
        key = g - pen
        if best is None or key < best['_k']:
            best = dict(_k=key, prop=name, gapMm=round(g * 1000, 1), penMm=round(pen * 1000, 1), penMaxMm=round(penMax * 1000, 1), nIn=int(inside.sum()), n3=int((d < 0.003).sum()),
                        bbox=[round(x, 3) for x in ((P.min(0) + P.max(0)) / 2).tolist()])
    if best: best.pop('_k')
    return best

def frame(s, extra):
    ms = meshes(s)
    props = []; head = np.array(s['B']['head'], float).reshape(4, 4).T[:3, 3]
    for k, m in enumerate(s['meshes']):
        P = np.array(m['pos'], float).reshape(-1, 3)
        if len(P) < 3 or not is_prop(m, P, head): continue
        P, I = tris(m); props.append(((m['name'] or 'prop') + '#' + str(k), P, I))
    R = {r: region(ms, r) for r in ALL}
    out = dict(f=s['f'], posErr=s.get('posErr'))
    for side, hr, fa in (('left', 'handL', 'forearmL'), ('right', 'handR', 'forearmR')):
        H, _ = R[hr]
        e, dv = wrist(s, side)
        body = {}
        for r in ALL:
            if r in (hr, fa) or not len(R[r][0]): continue
            x = signed(H, R[r][0], R[r][1]); body[r] = round(x[0], 1)
        worst = min(body.items(), key=lambda kv: kv[1]) if body else None
        fist = any(m['name'] == 'WebXR_Clipped_Hand_' + side for m in ms)
        out[side] = dict(ext=round(float(e), 1), dev=round(float(dv), 1), fist=fist, prop=prop_metrics(H, props) if props else None,
                         body=body, worstBody=worst)
    sp = {}
    for a in ARM:
        for b in ALL:
            if a == b or (a, b) in ADJ or (b, a) in ADJ or (b in ARM and ARM.index(b) < ARM.index(a)): continue
            A, _ = R[a]; Bp, Bn = R[b]
            if not len(A) or not len(Bp): continue
            x = signed(A, Bp, Bn)
            if x[0] is not None and x[0] < 3: sp[a + '|' + b] = round(x[0], 1)
    out['self'] = sp
    lo = min(float(R[r][0][:, 1].min()) for r in ALL if len(R[r][0]))
    out['groundMm'] = round(lo * 1000, 1)
    for t in extra:
        a, b = t.split(':')
        A, _ = R[a]
        if b == 'prop': continue
        x = signed(A, R[b][0], R[b][1]); out.setdefault('targets', {})[t] = None if x[0] is None else round(x[0], 1)
    return out

if __name__ == '__main__':
    path = sys.argv[1]; extra = []
    if '--targets' in sys.argv: extra = sys.argv[sys.argv.index('--targets') + 1].split(',')
    D = json.load(open(path))
    res = dict(id=D['id'], spec=D['spec'], v5=D['v5'], frames=[frame(s, extra) for s in D['samples']])
    print(json.dumps(res, ensure_ascii=False))
