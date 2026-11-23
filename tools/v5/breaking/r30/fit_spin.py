"""r31 stack-spin refit (anim f S..E, knots every 4 frames): head clear of the arms like the source, hands and legs as r29.
Why: in r29 the head rests on the stacked hands (head centre ~0.16 m above the pivot wrist, grip hand at head level) and the
forearms / hands pass through it for most of the spin (check_move rightFA/head 204 frames up to 8 cm, leftFA/head 138 frames).
In clipA01 the head sits about half a head higher, between the forearms (ears ~20 px higher than the rig's at the fit camera).
Variables per knot: root dp, pelvis drot (world), spine bend (shared 0.5/0.9/1.6), neck, head, both upper arms (3 each) and
elbow flexion (1 each, about the elbow's current hinge axis). By construction the legs keep their r29 world orientation
(thigh world rotation = r29, shin/foot local = r29) and the hands keep their r29 world rotation.
Residuals: hands at their r29 point (3 mm) | head sphere vs forearm / hand / upper-arm capsules (check_move radii): centre
distance >= CF x (sum of radii) (3 mm hinge) | head at ear level toward the mirrored source ears at the fit camera (S2D px,
confidence-weighted) | stack phase (pivot hand down, grip hand up): elbows out to >= ELB x shoulder width (the source's diamond;
GVHMR 1.61 on its narrower shoulders = 1.3 on the rig) | head stays in the arms' plane as in r29 (r28d rule, 3 cm) | COM over the support palm(s) not worse than
max(r29, 6 cm) | hip-to-hip vector = r29 (5 mm; with the thighs' world rotation kept, the two legs keep their exact
relative layout, so no leg-leg contact changes) | pelvis yaw unchanged (2 deg) | trunk direction near r29 (TRK deg) | elbow 50..178 deg | wrist dorsiflexion
<= max(95, r29) (1 deg scale; 0.1 deg where r29 is already past 95) | neck <= 50 / head <= 35 deg local (or r29 + 2) | head world rotation near r29 (12 deg) | head above floor |
weak pull to r29 | 2nd-difference smoothness | deltas pinned to 0 over PIN knots at both ends.
python fit_spin.py <src.json> <out_deltas.npz> [S=428] [E=768] [iters=40]   env: CF=0.86 S2D=12 TRK=8 ELB=1.25 PIN=5 INIT=<npz>"""
import json, sys, os, time
import numpy as np
from scipy.optimize import least_squares
from scipy.sparse import lil_matrix
from scipy.spatial.transform import Rotation as Rot
sys.path.insert(0, os.path.dirname(__file__))
from fk import J, PAR, LP

SRC, OUT = sys.argv[1], sys.argv[2]
S0 = int(sys.argv[3]) if len(sys.argv) > 3 else 428
E = int(sys.argv[4]) if len(sys.argv) > 4 else 768
IT = int(sys.argv[5]) if len(sys.argv) > 5 else 40
env = lambda k, d: float(os.environ.get(k, d))
PIN = int(env('PIN', 5)); CF = env('CF', 0.86); S2D = env('S2D', 12); TRK = env('TRK', 8); ELB = env('ELB', 1.25)
KP = 'E:/AII-3D/3D-Pose-Hub-worktrees/ref-2000-video/ref/2000-video/clipA01/precision/kp2d'
a = json.load(open(SRC, encoding='utf8')); F = a['frames']
KJ = np.unique(np.r_[np.arange(S0, E, 4), E]); NK = len(KJ)
Q = lambda q: Rot.from_quat(q).as_matrix(); rodr = lambda v: Rot.from_rotvec(v).as_matrix()
nrm = lambda v: v / np.linalg.norm(v)
D2R = np.pi / 180; SPW = (0.5, 0.9, 1.6); NV = 23; UP = np.array([0, 1., 0])
SIDES = ('left', 'right'); SG = {'left': 1, 'right': -1}

def fk_frame(fr):
    loc = {b: Q(fr['q'][b]) for b in J}; Wd = {'pelvis': loc['pelvis']}; Pd = {'pelvis': np.array(fr['p'], float)}
    for b in J[1:]:
        p = PAR[b]; Pd[b] = Pd[p] + Wd[p] @ LP[b]; Wd[b] = Wd[p] @ loc[b]
    return Wd, Pd, loc
def hinge_axis(Rk, s):
    """elbow flexion axis in the upper-arm frame: rotating the forearm about it by +d only bends the elbow more"""
    u = nrm(LP[s + 'Forearm']); w = nrm(Rk @ LP[s + 'Hand']); ax = np.cross(u, w)
    return nrm(ax) if np.linalg.norm(ax) > 0.05 else np.array([0, -SG[s], 0.])
def build(W0, L0, P0root, v, hax):
    """new (Wd, Pd, loc) from an r29 frame (world rotations W0, local rotations L0, root) and a delta vector v"""
    loc = dict(L0); Wd = {'pelvis': rodr(v[3:6]) @ L0['pelvis']}; Pd = {'pelvis': P0root + v[0:3]}
    for i, b in enumerate(('spineLower', 'spineUpper', 'torso')): loc[b] = L0[b] @ rodr(v[6:9] * SPW[i] / 3)
    loc['neck'] = L0['neck'] @ rodr(v[9:12]); loc['head'] = L0['head'] @ rodr(v[12:15])
    loc['leftUpperArm'] = L0['leftUpperArm'] @ rodr(v[15:18]); loc['rightUpperArm'] = L0['rightUpperArm'] @ rodr(v[18:21])
    loc['leftForearm'] = rodr(hax['left'] * v[21]) @ L0['leftForearm']; loc['rightForearm'] = rodr(hax['right'] * v[22]) @ L0['rightForearm']
    for b in J[1:]:
        p = PAR[b]
        if b in ('leftThigh', 'rightThigh', 'leftHand', 'rightHand'): loc[b] = Wd[p].T @ W0[b]   # world rotation = r29
        Pd[b] = Pd[p] + Wd[p] @ LP[b]; Wd[b] = Wd[p] @ loc[b]
    return Wd, Pd, loc

REF = [fk_frame(F[f]) for f in KJ]
HAX = [{s: hinge_axis(REF[k][2][s + 'Forearm'], s) for s in SIDES} for k in range(NK)]
def pose(k, v): W0, P0, L0 = REF[k]; return build(W0, L0, P0['pelvis'], v, HAX[k])
# ---- geometry helpers (check_move capsules) ----
def segpt(p, a_, b_):
    ab = b_ - a_; t = np.clip((p - a_) @ ab / (ab @ ab), 0, 1); return np.linalg.norm(p - (a_ + ab * t))
def headc(Wd, Pd): return Pd['head'] + Wd['head'] @ np.array([0, 0.10, 0])
def armcaps(Wd, Pd, s):
    fing = Wd[s + 'Hand'] @ np.array([SG[s], 0, 0.])
    return [((Pd[s + 'Forearm'], Pd[s + 'Hand']), 0.040), ((Pd[s + 'Hand'] + fing * 0.03, Pd[s + 'Hand'] + fing * 0.15), 0.025),
            ((Pd[s + 'UpperArm'], Pd[s + 'Forearm']), 0.048)]
def com(Wd, Pd):
    ax = lambda j, v_: Wd[j] @ np.array(v_, float)
    segs = [(6.94, Pd['head'], Pd['head'] + ax('head', [0, 0.20, 0.02]), 0.5),
            (43.46, (Pd['leftThigh'] + Pd['rightThigh']) / 2, (Pd['leftUpperArm'] + Pd['rightUpperArm']) / 2, 0.45)]
    for s in SIDES:
        segs += [(2.71, Pd[s + 'UpperArm'], Pd[s + 'Forearm'], 0.436), (1.62, Pd[s + 'Forearm'], Pd[s + 'Hand'], 0.43),
                 (0.61, Pd[s + 'Hand'], Pd[s + 'Hand'] + ax(s + 'Hand', [SG[s] * 0.12, 0, 0]), 0.5),
                 (14.16, Pd[s + 'Thigh'], Pd[s + 'Shin'], 0.433), (4.33, Pd[s + 'Shin'], Pd[s + 'Foot'], 0.433),
                 (1.37, Pd[s + 'Foot'], Pd[s + 'Foot'] + ax(s + 'Foot', [0, -0.06, 0.15]), 0.5)]
    return sum(m * (p0 + (p1 - p0) * t) for m, p0, p1, t in segs) / sum(m for m, *_ in segs)
def palm(Wd, Pd, s): return Pd[s + 'Hand'] + Wd[s + 'Hand'] @ np.array([SG[s] * 0.07, -0.02, 0])
def armz_minus_head(Wd, Pd):
    T = Wd['torso']; o = Pd['neck']
    az = np.mean([(T.T @ (Pd[s + b] - o))[2] for s in SIDES for b in ('Forearm', 'Hand')])
    return az - (T.T @ (headc(Wd, Pd) - o))[2]
def ang(u, w): return np.degrees(np.arccos(np.clip(u @ w / np.linalg.norm(u) / np.linalg.norm(w), -1, 1)))
def elbow(Pd, s): return 180 - ang(Pd[s + 'Forearm'] - Pd[s + 'UpperArm'], Pd[s + 'Hand'] - Pd[s + 'Forearm'])
def wrist(Wd, Pd, s): return ang(Pd[s + 'Hand'] - Pd[s + 'Forearm'], Wd[s + 'Hand'] @ np.array([SG[s], 0, 0.]))
def trunk(Pd): return nrm((Pd['leftUpperArm'] + Pd['rightUpperArm']) / 2 - (Pd['leftThigh'] + Pd['rightThigh']) / 2)
# ---- fit camera and source ears ----
cam = a['cams']['vid']; C = np.array(cam['p']); T = np.array([-0.0795, 0.5309, -0.0244])
cz = (T - C) / np.linalg.norm(T - C); cx = np.cross(cz, UP); cx /= np.linalg.norm(cx); cy = np.cross(cx, cz)
FY = 540 / np.tan(np.radians(cam['f'] / 2))
def proj(X): d = X - C; return np.array([302 + FY * (d @ cx) / (d @ cz), 540 - FY * (d @ cy) / (d @ cz)])
def ear_src(af):
    def one(i):
        k_ = {p['name']: p for p in json.load(open(f'{KP}/{i:05d}.json'))['keypoints']}
        e = (np.array([604 - k_['left_ear']['x'], k_['left_ear']['y']]) + np.array([604 - k_['right_ear']['x'], k_['right_ear']['y']])) / 2
        return e, min(k_['left_ear']['confidence'], k_['right_ear']['confidence'])
    i0 = int(np.floor(af)); u = af - i0; e0, c0 = one(i0); e1, c1 = one(min(i0 + 1, 612))
    return e0 * (1 - u) + e1 * u, min(c0, c1)
EAR = [ear_src(384 + f * 299.7 / 1200) for f in KJ]
EAROFF = np.array([0, 0.07, 0])   # ear level above the head joint (as r22 kp_world / src2d.py)
# ---- r29 reference quantities ----
R0 = [pose(k, np.zeros(NV)) for k in range(NK)]
HAND0 = [{s: R0[k][1][s + 'Hand'].copy() for s in SIDES} for k in range(NK)]
PL = [{s: HAND0[k][s][1] < 0.07 for s in SIDES} for k in range(NK)]
STACK = [PL[k]['right'] and not PL[k]['left'] for k in range(NK)]
def espread(Pd): return np.linalg.norm(Pd['leftForearm'] - Pd['rightForearm']) / np.linalg.norm(Pd['leftUpperArm'] - Pd['rightUpperArm'])
def support(Wd, Pd, k):
    ps = [palm(Wd, Pd, s) for s in SIDES if PL[k][s]]; return np.mean(ps, 0) if ps else None
def com_off(Wd, Pd, k):
    s_ = support(Wd, Pd, k); c = com(Wd, Pd); return np.hypot(*(c - s_)[[0, 2]]) if s_ is not None else 0.0
OFF0 = [com_off(*R0[k][:2], k) for k in range(NK)]
AH0 = [armz_minus_head(*R0[k][:2]) for k in range(NK)]
TR0 = [trunk(R0[k][1]) for k in range(NK)]
HIP0 = [R0[k][1]['leftThigh'] - R0[k][1]['rightThigh'] for k in range(NK)]
WR0 = [{s: wrist(*R0[k][:2], s) for s in SIDES} for k in range(NK)]
NL0 = [max(50.0, np.degrees(np.linalg.norm(Rot.from_matrix(R0[k][2]['neck']).as_rotvec())) + 2) for k in range(NK)]
HL0 = [max(35.0, np.degrees(np.linalg.norm(Rot.from_matrix(R0[k][2]['head']).as_rotvec())) + 2) for k in range(NK)]
EDGE = np.array([max(0.0, 1 - k / PIN, 1 - (NK - 1 - k) / PIN) for k in range(NK)])
SC2 = np.concatenate([np.full(3, 0.012), np.full(NV - 3, 2.0 * D2R)])
def clear_terms(Wd, Pd):
    hc = headc(Wd, Pd); out = []
    for s in SIDES:
        for (a_, b_), r in armcaps(Wd, Pd, s): out.append(segpt(hc, a_, b_) - CF * (0.105 + r))
    return out
def res(xf, own=None):
    x = xf.reshape(NK, NV); r = []
    mark = lambda ks: own.append((sum(np.size(q) for q in r), ks)) if own is not None else None
    for k in range(NK):
        mark((k,)); v = x[k]; Wd, Pd, loc = pose(k, v)
        for s in SIDES: r.append((Pd[s + 'Hand'] - HAND0[k][s]) / 0.003)
        r.append(np.minimum(0.0, clear_terms(Wd, Pd)) / 0.003)
        e_src, cf_ = EAR[k]; w = np.clip(cf_ / 5, 0, 1.2)
        r.append((proj(Pd['head'] + Wd['head'] @ EAROFF) - e_src) * w / S2D)
        r.append([(armz_minus_head(Wd, Pd) - AH0[k]) / 0.03])
        if STACK[k]: r.append([max(0.0, ELB - espread(Pd)) / 0.08])
        if support(Wd, Pd, k) is not None: r.append([max(0.0, com_off(Wd, Pd, k) - max(OFF0[k], 0.06)) / 0.02])
        r.append([np.degrees(v[4]) / 2.0])                                           # pelvis yaw (world y of the rotation vector)
        r.append((Pd['leftThigh'] - Pd['rightThigh'] - HIP0[k]) / 0.005)
        r.append([ang(trunk(Pd), TR0[k]) / TRK])
        for s in SIDES:
            e = elbow(Pd, s); r.append([max(0.0, e - 178) / 2.0, max(0.0, 50 - e) / 2.0])
            r.append([max(0.0, wrist(Wd, Pd, s) - max(95.0, WR0[k][s])) / (0.1 if WR0[k][s] > 95 else 1.0)])   # never past r29 where r29 is already over
        r.append([max(0.0, np.degrees(np.linalg.norm(Rot.from_matrix(loc['neck']).as_rotvec())) - NL0[k]) / 3.0,
                  max(0.0, np.degrees(np.linalg.norm(Rot.from_matrix(loc['head']).as_rotvec())) - HL0[k]) / 3.0])
        r.append([np.degrees(np.linalg.norm(Rot.from_matrix(R0[k][0]['head'].T @ Wd['head']).as_rotvec())) / 12.0])
        r.append([max(0.0, 0.03 - (headc(Wd, Pd)[1] - 0.105)) / 0.005])
        r.append(np.degrees(v[3:]) / 30.0); r.append(v[:3] / 0.20)                  # weak pull to r29
        r.append(np.concatenate([np.degrees(v[3:]), v[:3] * 100]) * EDGE[k] / 0.2)    # pinned window ends
    dd = x[2:] - 2 * x[1:-1] + x[:-2]
    for k in range(NK - 2): mark((k, k + 1, k + 2)); r.append(dd[k] / SC2)
    mark(None)
    return np.concatenate([np.ravel(q) for q in r])
def report(x, tag):
    rows = []
    for k in range(NK):
        Wd, Pd, loc = pose(k, x[k]); cl = clear_terms(Wd, Pd)
        ear = proj(Pd['head'] + Wd['head'] @ EAROFF) - EAR[k][0]
        rows.append([min(cl), ear[1], com_off(Wd, Pd, k), max(np.linalg.norm(Pd[s + 'Hand'] - HAND0[k][s]) for s in SIDES), headc(Wd, Pd)[1],
                     elbow(Pd, 'left'), elbow(Pd, 'right'), espread(Pd)])
    R = np.array(rows); inside = R[:, 0] < 0
    print(f'{tag}: head clearance (vs CF x radii) min {R[:, 0].min() * 100:+.1f} cm, knots short {inside.sum()}/{NK} | ear dy median {np.median(R[:, 1]):+.0f} px | '
          f'COM off median {np.median(R[:, 2]) * 100:.1f} cm max {R[:, 2].max() * 100:.1f} | hand miss max {R[:, 3].max() * 1000:.1f} mm | '
          f'head centre y median {np.median(R[:, 4]):.3f} | elbow L {np.median(R[:, 5]):.0f} R {np.median(R[:, 6]):.0f} | elbow spread (stack) {np.median(R[np.array(STACK), 7]):.2f}', file=sys.stderr)
x0 = np.zeros((NK, NV))
if os.environ.get('INIT'): x0 = np.load(os.environ['INIT'])['x']; assert x0.shape == (NK, NV), x0.shape
report(np.zeros((NK, NV)), 'r29')
if os.environ.get('INIT'): report(x0, 'init')
r0 = res(x0.ravel()); own = []; res(x0.ravel(), own); S = lil_matrix((len(r0), x0.size), dtype=int)
for (st, ks), (en, _) in zip(own[:-1], own[1:]):
    for kk in ks: S[st:en, kk * NV:(kk + 1) * NV] = 1
print('knots', NK, f'f{KJ[0]}-{KJ[-1]}', 'vars', x0.size, 'residuals', len(r0), file=sys.stderr)
t0 = time.time()
sol = least_squares(res, x0.ravel(), jac_sparsity=S, loss='soft_l1', f_scale=3.0, max_nfev=IT, x_scale='jac')
x = sol.x.reshape(NK, NV)
print('time %.0fs nfev %d cost %.0f -> %.0f' % (time.time() - t0, sol.nfev, 0.5 * (r0 ** 2).sum(), sol.cost), file=sys.stderr)
report(x, 'fit')
np.savez(OUT, x=x, KJ=KJ)
