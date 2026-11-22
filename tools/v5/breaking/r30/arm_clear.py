"""Arm-vs-body clearance pass for a frame window: per arm and contact episode, a smooth hand-offset trajectory (knots every
4 frames, cubic) found by least squares, applied by two-bone IK (elbow keeps its plane, hand keeps its world rotation).
Capsules and radii are check_move.py's (forearm 0.040 / hand 0.025 vs torso 0.115, thighs 0.072, shins 0.050).
Requirement per pair and frame (clearance c = distance - radii):
  c >= max(min(c_ref, KEEP), min(c_in, KEEP), FLOOR)   never worse than the better of the reference and the input;
                                     KEEP = 2 mm: pairs clear there stay clear by up to 2 mm;
                                     FLOOR (--floor, default -inf): deepest overlap allowed even where the reference is deeper
                                     (e.g. -0.01 = hands may rest on the hips/thighs as in the source, at most 1 cm into the capsule)
Objective: hinge(requirement - c)/3 mm + |offset|/5 cm + 2nd difference of knots/CURV (6 mm); episodes padded by PAD (14) frames, offsets
pinned to 0 at the padded ends, so frames outside the episodes stay byte-identical.
python arm_clear.py <in.json> <ref.json> <out.json> --f0 0 --f1 236 [--floor -0.01] [--tag r30]"""
import json, sys, os, copy, argparse, re
import numpy as np
from scipy.interpolate import CubicSpline
from scipy.optimize import least_squares
from scipy.spatial.transform import Rotation as Rot
sys.path.insert(0, os.path.dirname(__file__))
from fk import fk_q, J, LP

ap = argparse.ArgumentParser(); ap.add_argument('src'); ap.add_argument('ref'); ap.add_argument('out')
ap.add_argument('--f0', type=int, required=True); ap.add_argument('--f1', type=int, required=True)
ap.add_argument('--floor', type=float, default=-1e9); ap.add_argument('--tag')
ap.add_argument('--pad', type=int, default=14); ap.add_argument('--curv', type=float, default=0.006)
ap.add_argument('--arms', default='left,right')
A = ap.parse_args()
a = json.load(open(A.src, encoding='utf8')); F = a['frames']; G = copy.deepcopy(F); N = len(F)
R0 = json.load(open(A.ref, encoding='utf8'))['frames']
Q = lambda q: Rot.from_quat(q).as_matrix(); q6 = lambda M: [round(float(v), 6) for v in Rot.from_matrix(M).as_quat()]
nrm = lambda v: v / np.linalg.norm(v)
def swing(a_, b_):
    a_, b_ = nrm(a_), nrm(b_); ax = np.cross(a_, b_); s = np.linalg.norm(ax)
    return np.eye(3) if s < 1e-12 else Rot.from_rotvec(ax / s * np.arctan2(s, a_ @ b_)).as_matrix()
def fk1(fr):
    Qd = {j: np.array([fr['q'][j]]) for j in J}; P_, W_ = fk_q(Qd, np.array([fr['p']])); return {k: v[0] for k, v in P_.items()}, {k: v[0] for k, v in W_.items()}
LA = {s: np.linalg.norm(LP[s + 'Forearm']) for s in ('left', 'right')}; LB = {s: np.linalg.norm(LP[s + 'Hand']) for s in ('left', 'right')}
def arm_ik(fr, P_, W_, s, ht, write=True):
    S = P_[s + 'UpperArm']; d = ht - S; dist = min(np.linalg.norm(d), LA[s] + LB[s] - 1e-5); n = nrm(d)
    v = P_[s + 'Forearm'] - S; pole = v - (v @ n) * n; pole = nrm(pole) if np.linalg.norm(pole) > 1e-6 else nrm(np.cross(n, [0, 1, 0]))
    ca = np.clip((LA[s] ** 2 + dist ** 2 - LB[s] ** 2) / (2 * LA[s] * dist), -1, 1)
    E = S + n * LA[s] * ca + pole * LA[s] * np.sqrt(1 - ca * ca); Hn = S + n * dist
    if write:
        Wua = swing(W_[s + 'UpperArm'] @ LP[s + 'Forearm'], E - S) @ W_[s + 'UpperArm']
        Wfa0 = Wua @ Q(fr['q'][s + 'Forearm']); Wfa = swing(Wfa0 @ LP[s + 'Hand'], Hn - E) @ Wfa0
        fr['q'][s + 'UpperArm'] = q6(W_[s + 'Scapula'].T @ Wua); fr['q'][s + 'Forearm'] = q6(Wua.T @ Wfa); fr['q'][s + 'Hand'] = q6(Wfa.T @ W_[s + 'Hand'])
    return E, Hn
def segc(a_, b_, c_, d_):
    u, v, w = b_ - a_, d_ - c_, a_ - c_; A_, B_, C_, D_, E_ = u @ u, u @ v, v @ v, u @ w, v @ w
    den = A_ * C_ - B_ * B_; t1 = np.clip((B_ * E_ - C_ * D_) / den, 0, 1) if den > 1e-9 else 0.0
    t2 = np.clip((B_ * t1 + E_) / C_, 0, 1) if C_ > 1e-9 else 0.0; t1 = np.clip((B_ * t2 - D_) / A_, 0, 1) if A_ > 1e-9 else 0.0
    return np.linalg.norm(w + u * t1 - v * t2)
def clearances(P_, W_, s, E, Hn):
    """dict (armpart, bodypart) -> clearance (m)"""
    sg = 1 if s == 'left' else -1; fing = W_[s + 'Hand'] @ np.array([sg, 0, 0.]); Y = np.array([0, 1., 0])
    arm = {'FA': ((E, Hn), 0.040), 'Hand': ((Hn + fing * 0.03, Hn + fing * 0.15), 0.025)}
    body = {'torso': ((P_['pelvis'] + W_['pelvis'] @ Y * 0.05, P_['neck'] - W_['torso'] @ Y * 0.06), 0.115)}
    for o in ('left', 'right'): body[o + 'Thigh'] = ((P_[o + 'Thigh'], P_[o + 'Shin']), 0.072); body[o + 'Shin'] = ((P_[o + 'Shin'], P_[o + 'Foot']), 0.050)
    return {(an, bn): segc(*ca_, *cb_) - ra - rb for an, (ca_, ra) in arm.items() for bn, (cb_, rb) in body.items()}
KEEP = 0.002
def required(cref, cin): return {k: max(min(c, KEEP), min(cin[k], KEEP), A.floor) for k, c in cref.items()}
log = []
for s in A.arms.split(','):
    base = {f: fk1(F[f]) for f in range(A.f0, A.f1 + 1)}
    REQ = {}; bad = []
    for f in range(A.f0, A.f1 + 1):
        P_, W_ = base[f]; c = clearances(P_, W_, s, P_[s + 'Forearm'], P_[s + 'Hand'])
        Pr, Wr = fk1(R0[f]); REQ[f] = required(clearances(Pr, Wr, s, Pr[s + 'Forearm'], Pr[s + 'Hand']), c)
        if any(c[k] < REQ[f][k] - 1e-4 for k in c): bad.append(f)
    if not bad: log.append(f'{s}: no violations'); continue
    eps = []; st = pv = bad[0]
    for f in bad[1:]:
        if f > pv + 12: eps.append((st, pv)); st = f
        pv = f
    eps.append((st, pv))
    for e0, e1 in eps:
        p0, p1 = max(A.f0, e0 - A.pad), min(A.f1, e1 + A.pad)
        kn = np.unique(np.r_[np.arange(p0, p1, 4), p1]); nk = len(kn)
        if nk < 3: log.append(f'{s} f{e0}-{e1}: window too short'); continue
        def knots(xv):
            X = np.zeros((nk, 3)); X[1:-1] = xv.reshape(nk - 2, 3); return X
        def offs(xv): return CubicSpline(kn, knots(xv), axis=0, bc_type='clamped')(np.arange(p0, p1 + 1))
        def res(xv):
            O = offs(xv); r = []
            for i, f in enumerate(range(p0, p1 + 1)):
                P_, W_ = base[f]; E, Hn = arm_ik(None, P_, W_, s, P_[s + 'Hand'] + O[i], write=False)
                c = clearances(P_, W_, s, E, Hn)
                r += [max(0.0, REQ[f][k] - c[k]) / 0.003 for k in sorted(c)]
            X = knots(xv); r += list((X / 0.05).ravel()); r += list(((X[2:] - 2 * X[1:-1] + X[:-2]) / A.curv).ravel())
            return np.array(r)
        sol = least_squares(res, np.zeros((nk - 2) * 3), method='trf', max_nfev=300, diff_step=1e-3)
        O = offs(sol.x)
        for i, f in enumerate(range(p0, p1 + 1)):
            if np.linalg.norm(O[i]) < 1e-5: continue
            P_, W_ = base[f]; arm_ik(G[f], P_, W_, s, P_[s + 'Hand'] + O[i])
        worst = (0.0, None)
        for f in range(p0, p1 + 1):
            P_, W_ = fk1(G[f]); c = clearances(P_, W_, s, P_[s + 'Forearm'], P_[s + 'Hand'])
            for k in c:
                if REQ[f][k] - c[k] > worst[0]: worst = (REQ[f][k] - c[k], (f, k))
        log.append(f'{s} episode f{e0}-{e1} (solved f{p0}-{p1}, {sol.nfev} evals): max hand offset {np.linalg.norm(O, axis=1).max() * 100:.1f} cm, '
                   f'worst remaining shortfall {worst[0] * 100:.1f} cm {worst[1] or ""}')
for l_ in log: print(l_)
a['frames'] = G
if A.tag: a['name'] = re.sub(r'\s*r\d+[a-z]*(\s+r\d+[a-z]*)*$', '', a['name']) + A.tag
a['source'] = a['source'] + f'; arm clearance f{A.f0}-{A.f1} (floor {A.floor:g} m, ref {os.path.basename(A.ref)})'
json.dump(a, open(A.out, 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
print('changed frames', sum(1 for i in range(N) if G[i] != F[i]), '| outside window changed', sum(1 for i in range(N) if (i < A.f0 or i > A.f1) and G[i] != F[i]))
