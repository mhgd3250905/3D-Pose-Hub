# [legacy-fix-r2 b1, 2026-11-23] Offline contact measures on probe.mjs dumps (world-space meshes as rendered by V5).
#   python3 contact.py ankle <probe.json> [side=left]        hand <-> rear ankle / foot / shin, wrist angle (half-kneeling quad stretch)
#   python3 contact.py bar <probe.json> <BX> <BH> <R> <halfLen>   hands <-> two bars along Z at x=+-BX, y=BH, radius R (parallettes / dip bars)
#   python3 contact.py pair <probe.json> <regionA> <regionB>  signed nearest distance between two V5 regions (+ hub fist meshes for hand regions)
# Signed mesh distance (mm): nearest target vertex; sign = majority of (p - q).n_q over target vertices within d + 3 mm (r1 _tmp-audit-pair rule),
# negative = inside (penetration). Wrist (tools legacy-fix-r1 b5 wrist.py): hand axes calibrated on serratus-A palms-flat f0
# (left h = (0.9825, 0.0548, 0.1778), n = (0.0607, -0.9978, -0.0276) in the hand bone frame, right mirrored in x);
# f = elbow -> wrist (V5 forearm -> hand bone origins); ext = atan2(f.n, f.h) (+ = dorsiflexion / bent back), dev = asin(f.(h x n)).
import json, sys, numpy as np
from scipy.spatial import cKDTree
CAL = {'left': (np.array([0.982533, 0.054833, 0.177826]), np.array([0.060684, -0.997775, -0.027628]))}
CAL['right'] = (CAL['left'][0] * [-1, 1, 1], CAL['left'][1] * [-1, 1, 1])
U = lambda v: np.asarray(v, float) / np.linalg.norm(v)

def mat(e): return np.array(e, float).reshape(4, 4).T

def meshes(s):
    out = []
    for m in s['meshes']:
        P = np.array(m['pos'], float).reshape(-1, 3); N = np.zeros_like(P)
        if m['index']:
            I = np.array(m['index'], np.int64).reshape(-1, 3); fn = np.cross(P[I[:, 1]] - P[I[:, 0]], P[I[:, 2]] - P[I[:, 0]])
            for k in range(3): np.add.at(N, I[:, k], fn)
        N /= np.maximum(1e-12, np.linalg.norm(N, axis=1, keepdims=True))
        reg = np.array(m['reg'], dtype=object) if m['reg'] else None
        if reg is not None and m['index']:   # vertices no triangle uses (e.g. the V5 open hand cut away by hubGraspHands) are not drawn
            used = np.zeros(len(P), bool); used[np.asarray(m['index'], np.int64)] = True; reg[~used] = 'unused'
        out.append(dict(name=m['name'], v5=m['v5'], P=P, N=N, reg=reg))
    return out

def region(ms, r, fist=True):
    P, N = [], []
    for m in ms:
        if m['reg'] is not None and m['v5']:
            k = m['reg'] == r
            if k.any(): P.append(m['P'][k]); N.append(m['N'][k])
        elif fist and r in ('handL', 'handR') and m['name'] == 'WebXR_Clipped_Hand_' + ('left' if r == 'handL' else 'right'):
            P.append(m['P']); N.append(m['N'])
    return (np.concatenate(P), np.concatenate(N)) if P else (np.zeros((0, 3)), np.zeros((0, 3)))

def signed(A, B, BN, lim=0.03):
    """-> (signed min mm, unsigned min mm, point). Only hand points within lim of the target are signed (sign = majority of
    (p - q).n_q over the 8 nearest target vertices); a far point cannot be inside a limb-sized target."""
    if not len(A) or not len(B): return None, None, None
    t = cKDTree(B); d, j = t.query(A); ub = float(d.min())
    cand = np.where(d < lim)[0]
    if not len(cand): return ub * 1000, ub * 1000, A[int(np.argmin(d))]
    dk, jk = t.query(A[cand], k=8)
    s = np.einsum('nkj,nkj->nk', A[cand][:, None, :] - B[jk], BN[jk]); inside = (s < 0).sum(1) > 4
    v = np.where(inside, -d[cand], d[cand]); k = int(np.argmin(v))
    return float(v[k]) * 1000, ub * 1000, A[cand[k]]

def wrist(s, side):
    B = s['B']; H = mat(B[side + 'Hand']); F = mat(B[side + 'Forearm'])
    R = H[:3, :3] / np.linalg.norm(H[:3, :3], axis=0); h = R @ CAL[side][0]; n = R @ CAL[side][1]; u = np.cross(h, n)
    f = U(H[:3, 3] - F[:3, 3]); e = np.degrees(np.arctan2(f @ n, f @ h)); d = np.degrees(np.arcsin(np.clip(f @ u, -1, 1)))
    return e, (d if side == 'left' else -d)

def ankle(path, side='left'):
    D = json.load(open(path)); sd = 'L' if side == 'left' else 'R'; rows = []
    for s in D['samples']:
        ms = meshes(s); hand, hn = region(ms, 'hand' + sd); foot, fn = region(ms, 'foot' + sd); shin, sn = region(ms, 'shin' + sd)
        Hj = s['H']; ank = np.array(Hj[side + 'Ankle']); palm = np.array(Hj[side + 'Palm'])
        # ankle zone = foot + shin vertices within 7 cm of the ankle joint
        ak = np.r_[foot, shin]; akn = np.r_[fn, sn]; z = np.linalg.norm(ak - ank, axis=1) < 0.07
        e, dv = wrist(s, side)
        hf = signed(hand, foot, fn); hs = signed(hand, shin, sn); ha = signed(hand, ak[z], akn[z])
        # contact: hand vertices within 10 mm of the ankle zone; palm (hub palm point) to the ankle joint
        t = cKDTree(ak[z]); dd, _ = t.query(hand); nc = int((dd < 0.010).sum())
        # wrap: hand vertices within 10 mm of the ankle zone, angle around the shin axis (knee -> ankle) covered
        knee = np.array(Hj[side + 'Knee']); ax = U(ank - knee); c = hand[dd < 0.010]
        cov = 0.0
        if len(c) > 3:
            ref = U(np.cross(ax, [1, 0, 0])); ref2 = np.cross(ax, ref); q = c - ank; ang = np.degrees(np.arctan2(q @ ref2, q @ ref)) % 360
            hist = np.zeros(36, bool); hist[(ang // 10).astype(int)] = True; cov = int(hist.sum()) * 10
        rows.append(dict(f=s['f'], wristExt=round(e, 1), wristDev=round(dv, 1), handFoot=r1(hf), handShin=r1(hs), handAnkle=r1(ha),
                         palmToAnkleMm=round(np.linalg.norm(palm - ank) * 1000, 1), handVertsWithin10mm=nc, wrapDeg=cov, posErr=s.get('posErr')))
    return dict(id=D['id'], spec=D['spec'], v5=D['v5'], side=side, rows=rows)

def r1(x): return None if x[0] is None else [round(x[0], 1), round(x[1], 1)]

def bar(path, BX, BH, R, HL):
    D = json.load(open(path)); rows = []
    for s in D['samples']:
        ms = meshes(s); row = dict(f=s['f'])
        for side, sg in (('left', 1), ('right', -1)):
            hand, _ = region(ms, 'handL' if side == 'left' else 'handR')
            q = hand - [sg * BX, BH, 0]; inz = np.abs(q[:, 2]) <= HL; rad = np.hypot(q[:, 0], q[:, 1]) - R
            rr = rad[inz]; near = rr < 0.003
            ang = np.degrees(np.arctan2(q[inz][near, 1], q[inz][near, 0])) % 360 if near.any() else np.zeros(0)
            hist = np.zeros(36, bool); hist[(ang // 10).astype(int)] = True
            e, dv = wrist(s, side)
            fist = any(m['name'] == 'WebXR_Clipped_Hand_' + side for m in ms)
            row[side] = dict(gapMm=round(float(rr.min()) * 1000, 1) if len(rr) else None, penMm=round(max(0.0, -float(rr.min())) * 1000, 1) if len(rr) else None,
                             within3mm=int(near.sum()), wrapDeg=int(hist.sum() * 10), wristExt=round(e, 1), wristDev=round(dv, 1), hubFist=fist)
        rows.append(row)
    return dict(id=D['id'], spec=D['spec'], v5=D['v5'], rows=rows)

if __name__ == '__main__':
    c = sys.argv[1]
    if c == 'ankle': r = ankle(sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else 'left')
    elif c == 'bar': r = bar(sys.argv[2], *map(float, sys.argv[3:7]))
    elif c == 'pair':
        D = json.load(open(sys.argv[2])); r = []
        for s in D['samples']:
            ms = meshes(s); A, _ = region(ms, sys.argv[3]); B, BN = region(ms, sys.argv[4]); x = signed(A, B, BN); r.append(dict(f=s['f'], signed=r1(x)))
    print(json.dumps(r, ensure_ascii=False, indent=1))
