"""Leg swivel fix for a frame window: rotate one leg's thigh + shin about its own hip-ankle line by phi(f), so the knee moves on
its circle while the hip, the ankle point and the foot's world rotation (planted or not) stay exactly as the source. Only the
thigh and foot local rotations change (the shin local rotation is invariant under a common swivel of thigh and shin).
phi(f) (one value per frame) minimises: leg capsules (thigh 0.072, shin 0.050, foot 0.035 - check_move radii) vs both arms
(upper arm 0.048, forearm 0.040, hand 0.025), the torso (0.115), the head and the other leg: clearance >= radii + MARGIN (5 mm
scale) | ankle angles of the new foot-vs-shin within pitch -50..60, toe yaw +-35, sole roll +-30 (5 deg scale, never stricter than
the human range is the target even where the source is outside it) | hip flexion <= max(135, source) and adduction >= min(-30,
source) as in check_move (HIPS deg scale, default 0.2 = effectively hard) | |phi| / 30 deg | swivel rate (RATE deg/frame scale) and
second difference (smooth) | the knee's speed may not exceed the source's by more than 0.5 m/s | phi pinned to 0 at both window ends.
python leg_swivel.py <src.json> <out.json> --leg right --f0 770 --f1 850 [--tag r32]"""
import json, sys, os, copy, re, argparse
import numpy as np
from scipy.optimize import least_squares
from scipy.spatial.transform import Rotation as Rot
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from spinpose import fk_frame, nrm, SIDES, SG
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'b2000_video', 'r26_r29'))
from footaudit import ang as foot_angles

ap = argparse.ArgumentParser(); ap.add_argument('src'); ap.add_argument('out'); ap.add_argument('--leg', default='right')
ap.add_argument('--f0', type=int, required=True); ap.add_argument('--f1', type=int, required=True); ap.add_argument('--tag')
ap.add_argument('--margin', type=float, default=0.005); ap.add_argument('--pin', type=int, default=6); ap.add_argument('--rate', type=float, default=2.0); ap.add_argument('--hips', type=float, default=0.2)
A = ap.parse_args(); s = A.leg; o = 'left' if s == 'right' else 'right'
a = json.load(open(A.src, encoding='utf8')); F0 = a['frames']; G = copy.deepcopy(F0)
FR = list(range(A.f0, A.f1 + 1)); n = len(FR); D2R = np.pi / 180
rodr = lambda v: Rot.from_rotvec(v).as_matrix()
def segd(a_, b_, c_, d_):
    u, v, w = b_ - a_, d_ - c_, a_ - c_; A_, B_, C_, D_, E_ = u @ u, u @ v, v @ v, u @ w, v @ w
    den = A_ * C_ - B_ * B_; t1 = np.clip((B_ * E_ - C_ * D_) / den, 0, 1) if den > 1e-9 else 0.0
    t2 = np.clip((B_ * t1 + E_) / C_, 0, 1) if C_ > 1e-9 else 0.0; t1 = np.clip((B_ * t2 - D_) / A_, 0, 1) if A_ > 1e-9 else 0.0
    return np.linalg.norm(w + u * t1 - v * t2)
BASE = [fk_frame(F0[f]) for f in FR]
def body_caps(Wd, Pd):
    """everything the swivelled leg must stay clear of: (name, a, b, r)"""
    Y = np.array([0, 1., 0]); hd = Pd['head'] + Wd['head'] @ Y * 0.10
    c = [('torso', Pd['pelvis'] + Wd['pelvis'] @ Y * 0.05, Pd['neck'] - Wd['torso'] @ Y * 0.06, 0.115), ('head', hd, hd, 0.105)]
    for t in SIDES:
        fing = Wd[t + 'Hand'] @ np.array([SG[t], 0, 0.])
        c += [(t + 'UA', Pd[t + 'UpperArm'], Pd[t + 'Forearm'], 0.048), (t + 'FA', Pd[t + 'Forearm'], Pd[t + 'Hand'], 0.040),
              (t + 'Hand', Pd[t + 'Hand'] + fing * 0.03, Pd[t + 'Hand'] + fing * 0.15, 0.025)]
    c += [(o + 'Thigh', Pd[o + 'Thigh'], Pd[o + 'Shin'], 0.072), (o + 'Shin', Pd[o + 'Shin'], Pd[o + 'Foot'], 0.050)]
    return c
def leg_caps(H, K, Af, Wf):
    sole = Wf @ np.array([0, -1., 0]); toe = Wf @ np.array([0, 0, 1.])
    return [('Thigh', H, K, 0.072), ('Shin', K, Af, 0.050), ('Foot', Af + sole * 0.035 - toe * 0.04, Af + sole * 0.035 + toe * 0.15, 0.035)]
SKIP = {('Thigh', 'torso')}   # the thigh is attached to the pelvis end of the torso capsule
def swivel(i, phi):
    Wd, Pd, loc = BASE[i]; H, K0, Af = Pd[s + 'Thigh'], Pd[s + 'Shin'], Pd[s + 'Foot']
    R = rodr(nrm(Af - H) * phi); K = H + R @ (K0 - H)
    Wt = R @ Wd[s + 'Thigh']; Ws = R @ Wd[s + 'Shin']; Wf = Wd[s + 'Foot']
    return K, Wt, Ws, Wf, Ws.T @ Wf
def hip(Wd, H, K):
    tl = Wd['pelvis'].T @ (K - H); tl /= np.linalg.norm(tl)
    return np.degrees(np.arctan2(tl[2], -tl[1])), np.degrees(np.arcsin(np.clip(SG[s] * tl[0], -1, 1)))   # check_move flexion, abduction
def terms(i, phi):
    Wd, Pd, loc = BASE[i]; K, Wt, Ws, Wf, footloc = swivel(i, phi)
    cl = []
    for ln, la, lb, lr in leg_caps(Pd[s + 'Thigh'], K, Pd[s + 'Foot'], Wf):
        for bn, ba, bb, br in body_caps(Wd, Pd):
            if (ln, bn) in SKIP: continue
            cl.append(min(0.0, segd(la, lb, ba, bb) - (lr + br + A.margin)))
    return np.array(cl), np.array(foot_angles(Rot.from_matrix(footloc).as_quat())), np.array(hip(Wd, Pd[s + 'Thigh'], K))
CL0 = [terms(i, 0.0)[0] for i in range(n)]; AN0 = [terms(i, 0.0)[1] for i in range(n)]; HP0 = [terms(i, 0.0)[2] for i in range(n)]
HLIM = [(max(134.5, h[0]), min(-29.5, h[1])) for h in HP0]   # 0.5 deg inside check_move's 135 / -30 so interpolation never crosses them
def hip_terms(i, hp): return [max(0.0, hp[0] - HLIM[i][0]) / A.hips, max(0.0, HLIM[i][1] - hp[1]) / A.hips]
LIM = ((-50, 60), (-35, 35), (-30, 30))   # human ankle range; applied even where the source is outside (that is the fix)
EDGE = np.array([max(0.0, 1 - i / A.pin, 1 - (n - 1 - i) / A.pin) for i in range(n)])
V0 = np.linalg.norm(np.diff(np.array([BASE[i][1][s + 'Shin'] for i in range(n)]), axis=0), axis=1) * 120   # source knee speed (m/s)
def res(x, own=None):
    r = []
    mark = lambda ks: own.append((sum(np.size(q) for q in r), ks)) if own is not None else None
    for i in range(n):
        mark((i,)); cl, an, hp = terms(i, x[i]); r.append(hip_terms(i, hp))
        r.append(np.minimum(cl, 0.0) / 0.005)
        r.append([max(0.0, v - hi, lo - v) / 5.0 for v, (lo, hi) in zip(an, LIM)])
        r.append([x[i] / (30 * D2R), x[i] * EDGE[i] / (0.5 * D2R)])
    K = np.array([swivel(i, x[i])[0] for i in range(n)]); v = np.linalg.norm(np.diff(K, axis=0), axis=1) * 120
    for i in range(n - 2): mark((i, i + 1, i + 2)); r.append([(x[i + 2] - 2 * x[i + 1] + x[i]) / (0.6 * D2R)])
    for i in range(n - 1): mark((i, i + 1)); r.append([(x[i + 1] - x[i]) / (A.rate * D2R), max(0.0, v[i] - (V0[i] + 0.5)) / 0.2])
    mark(None)
    return np.concatenate([np.ravel(q) for q in r])
def frame_cost(i, g):
    cl, an, hp = terms(i, g)
    r_ = np.concatenate([np.minimum(cl, 0.0) / 0.005, [max(0.0, v - hi, lo - v) / 5.0 for v, (lo, hi) in zip(an, LIM)], hip_terms(i, hp), [g / (30 * D2R)]])
    return r_ @ r_
# start from the best per-frame grid value (smoothed), then solve jointly
grid = np.radians(np.arange(-90, 90.1, 3))
best = np.array([grid[int(np.argmin([frame_cost(i, g) for g in grid]))] for i in range(n)])
from scipy.ndimage import gaussian_filter1d
x0 = gaussian_filter1d(best, 3) * (1 - EDGE)
from scipy.sparse import lil_matrix
own = []; r0 = res(x0, own); S = lil_matrix((len(r0), n), dtype=int)
for (st, ks), (en, _) in zip(own[:-1], own[1:]):
    for kk in ks: S[st:en, kk] = 1
sol = least_squares(res, x0, method='trf', max_nfev=200, jac_sparsity=S)
phi = sol.x.copy()
# hard hip limit: find the smallest nudge (either direction, 0.05 deg steps) for every frame still past it, then add those nudges
# as one smooth curve (each nudge = smoothstep bump of +-BW frames, largest magnitude wins), so the knee does not pop
ok_hip = lambda i, p_: (lambda hp: hp[0] <= HLIM[i][0] and hp[1] >= HLIM[i][1])(terms(i, p_)[2])
nud = np.zeros(n)
for i in range(n):
    if ok_hip(i, phi[i]): continue
    for d in np.radians(np.arange(0.05, 10.01, 0.05)):
        hit = [e for e in (d, -d) if ok_hip(i, phi[i] + e)]
        if hit: nud[i] = hit[0]; break
if nud.any():
    BW = 7.0; k = np.arange(n); bump = np.zeros(n)
    for i in np.nonzero(nud)[0]:
        u = np.clip(1 - np.abs(k - i) / BW, 0, 1); b = nud[i] * u * u * (3 - 2 * u)
        bump = np.where(np.abs(b) > np.abs(bump), b, bump)
    phi = phi + bump
    left = [FR[i] for i in range(n) if not ok_hip(i, phi[i])]
    print('hip-limit nudges (frame: deg):', {FR[i]: round(float(np.degrees(nud[i])), 2) for i in np.nonzero(nud)[0]}, '| still over:', left)
for i, f in enumerate(FR):
    if abs(phi[i]) < 1e-6: continue
    Wd, Pd, loc = BASE[i]; K, Wt, Ws, Wf, footloc = swivel(i, phi[i])
    for b, M in ((s + 'Thigh', Wd['pelvis'].T @ Wt), (s + 'Foot', footloc)):
        q = Rot.from_matrix(M).as_quat(); q = -q if q @ np.array(F0[f]['q'][b]) < 0 else q
        G[f]['q'][b] = [round(float(v), 6) for v in q]
rep = []
for i, f in enumerate(FR):
    c0 = CL0[i].min() if len(CL0[i]) else 0; c1 = terms(i, phi[i])[0].min(); a0_, a1_ = AN0[i], terms(i, phi[i])[1]
    rep.append((f, np.degrees(phi[i]), c0 * 100, c1 * 100, *a0_, *a1_))
R_ = np.array(rep)
print(f'{s} leg swivel f{A.f0}-{A.f1}: phi {R_[:, 1].min():+.0f}..{R_[:, 1].max():+.0f} deg | worst clearance shortfall {R_[:, 2].min():+.1f} -> {R_[:, 3].min():+.1f} cm | '
      f'frames short {int((R_[:, 2] < 0).sum())} -> {int((R_[:, 3] < 0).sum())} | ankle |yaw| max {np.abs(R_[:, 5]).max():.0f} -> {np.abs(R_[:, 8]).max():.0f}, '
      f'|roll| max {np.abs(R_[:, 6]).max():.0f} -> {np.abs(R_[:, 9]).max():.0f}, pitch {R_[:, 4].min():.0f}..{R_[:, 4].max():.0f} -> {R_[:, 7].min():.0f}..{R_[:, 7].max():.0f}')
for row in rep[::6]: print('  f%d phi %+5.1f | short %+5.1f -> %+5.1f cm | ankle pf/yaw/roll %+4.0f %+4.0f %+4.0f -> %+4.0f %+4.0f %+4.0f' % row)
a['frames'] = G
if A.tag: a['name'] = re.sub(r'\s*r\d+[a-z]*(\s+r\d+[a-z]*)*$', '', a['name']) + A.tag
a['source'] = a['source'] + f'; {A.tag or "swivel"}: {s} leg swivel f{A.f0}-{A.f1} (knee clear of the arms, foot planted and aligned, hip and ankle kept)'
json.dump(a, open(A.out, 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
K1 = np.array([swivel(i, phi[i])[0] for i in range(n)]); v1 = np.linalg.norm(np.diff(K1, axis=0), axis=1) * 120
HP1 = np.array([terms(i, phi[i])[2] for i in range(n)]); HP0a = np.array(HP0)
print(f'hip flexion max {HP0a[:, 0].max():.0f} -> {HP1[:, 0].max():.0f} deg, adduction min {HP0a[:, 1].min():.0f} -> {HP1[:, 1].min():.0f} deg')
print(f'knee speed max: source {V0.max():.2f} m/s, new {v1.max():.2f} m/s (f{FR[1 + int(v1.argmax())]}); swivel rate max {np.degrees(np.abs(np.diff(phi))).max():.1f} deg/frame')
print('changed frames', sum(1 for i in range(len(F0)) if G[i] != F0[i]))
