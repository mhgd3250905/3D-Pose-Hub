"""r30 stand / cross-step refit (anim f0..E, knots every 4 frames = source frames).
Why: the rig's leg/torso ratio is 1.82 vs the performer's 1.49 (GVHMR), so the single-view fit folded the knees toward
the camera and pitched the trunk forward (side view = half squat). GVHMR's own 3D (independent monocular estimate) has the
trunk near upright and the knees 3-25 cm ahead of the ankles.
Variables per knot: root dp, pelvis drot, spine bend (shared 0.5/0.9/1.6), thigh/shin/foot and upper/fore-arm local drot.
Residuals: vid-camera 2D of r29 (upper body 5 px, legs 10 px) | GVHMR posture priors, scale free (trunk lean 5 deg, knee bend
8 deg, knee/hip ahead of ankles in leg lengths 0.06) | planted feet keep r29 ankle point (4 mm) and foot world rotation (3 deg) |
floor | knee hinge (no twist/varus) | weak pull to r29 | 2nd-difference smoothness | deltas pinned to 0 over the last PIN knots.
Options (env, default off = the r30b/r30c fit): SWINGPIN=1 keeps swing feet on the source trajectory (S_SW m, 6 deg);
ANKLIM=1 soft-limits ankle roll/yaw/pitch relative to the shin (never stricter than the source frame; scale ANK_S deg, default 5); W_CLR_ARM = clearance
scale for arm-vs-thigh pairs (default W_CLR).
Other windows (r31 landing): S = first frame (default 0), PINL / PINR = knots pinned to 0 at the window start / end (default 0 /
PIN); HANDLOCK=1 adds both hands to the variables and keeps planted hands (source lock flag, palm y < 0.07) on their source point
(4 mm) and world rotation (3 deg); AHEADLOCK=1 applies the hip/knee-ahead priors only while a foot is planted; CLR2=1 adds
upper-arm/forearm vs thigh/shin clearance pairs. The trunk-lean residual is wrap-safe (inverted frames).
python fit_stand.py <src.json> <out_deltas.npz> [E=236] [iters=40]"""
import json, sys, os, time
import numpy as np
from scipy.optimize import least_squares
from scipy.sparse import lil_matrix
from scipy.spatial.transform import Rotation as Rot
from scipy.ndimage import gaussian_filter1d
sys.path.insert(0, os.path.dirname(__file__))
from fk import J, PAR, LP

SRC, OUT = sys.argv[1], sys.argv[2]
E = int(sys.argv[3]) if len(sys.argv) > 3 else 236
IT = int(sys.argv[4]) if len(sys.argv) > 4 else 40
PIN = int(os.environ.get('PIN', 6)); S0 = int(os.environ.get('S', 0)); PINL = int(os.environ.get('PINL', 0)); PINR = int(os.environ.get('PINR', PIN))
HANDLOCK = int(os.environ.get('HANDLOCK', 0)); AHEADLOCK = int(os.environ.get('AHEADLOCK', 0)); CLR2 = int(os.environ.get('CLR2', 0))
W_LEAN, W_KNEE, W_AHEAD = float(os.environ.get('W_LEAN', 5)), float(os.environ.get('W_KNEE', 8)), float(os.environ.get('W_AHEAD', 0.06))
S_UP, S_LEG = float(os.environ.get('S_UP', 5)), float(os.environ.get('S_LEG', 10))
KP3 = 'E:/AII-3D/3D-Pose-Hub-worktrees/ref-2000-video/ref/2000-video/clipA01/precision/kp3d'
a = json.load(open(SRC, encoding='utf8')); F = a['frames']
KJ = np.arange(S0, E + 1, 4); NK = len(KJ)
AF = 384 + KJ * 299.7 / 1200      # source frame (float) per knot
Q = lambda q: Rot.from_quat(q).as_matrix(); rodr = lambda v: Rot.from_rotvec(v).as_matrix()
BONES = ['leftThigh', 'leftShin', 'leftFoot', 'rightThigh', 'rightShin', 'rightFoot', 'leftUpperArm', 'leftForearm', 'rightUpperArm', 'rightForearm', 'neck']
if HANDLOCK: BONES += ['leftHand', 'rightHand']
SPW = (0.5, 0.9, 1.6); NV = 6 + 3 + 3 * len(BONES)
UP = np.array([0, 1., 0])
cam = a['cams']['vid']; C = np.array(cam['p']); T = np.array([-0.0795, 0.5309, -0.0244])
cz = (T - C) / np.linalg.norm(T - C); cx = np.cross(cz, UP); cx /= np.linalg.norm(cx); cy = np.cross(cx, cz)
FY = 540 / np.tan(np.radians(cam['f'] / 2))
def proj(X):
    d = X - C; z = d @ cz; return np.stack([FY * (d @ cx) / z, -FY * (d @ cy) / z], -1)
KPJ = ['head', 'leftUpperArm', 'rightUpperArm', 'leftForearm', 'rightForearm', 'leftHand', 'rightHand', 'leftThigh', 'rightThigh', 'leftShin', 'rightShin', 'leftFoot', 'rightFoot']
UPPER = np.array([j in ('head', 'leftUpperArm', 'rightUpperArm', 'leftForearm', 'rightForearm', 'leftHand', 'rightHand') for j in KPJ] + [False, False])   # + 2 toes

def pose(k, v):
    fr = F[KJ[k]]; loc = {b: Q(fr['q'][b]) for b in J}
    Wd = {'pelvis': rodr(v[3:6]) @ loc['pelvis']}; Pd = {'pelvis': np.array(fr['p']) + v[0:3]}
    for s, b in enumerate(('spineLower', 'spineUpper', 'torso')): loc[b] = loc[b] @ rodr(v[6:9] * SPW[s] / 3)
    for m, b in enumerate(BONES): loc[b] = loc[b] @ rodr(v[9 + 3 * m:12 + 3 * m])
    for b in J[1:]:
        p = PAR[b]; Pd[b] = Pd[p] + Wd[p] @ LP[b]; Wd[b] = Wd[p] @ loc[b]
    toe = {s: Pd[s + 'Foot'] + Wd[s + 'Foot'] @ np.array([0, -0.06, 0.15]) for s in ('left', 'right')}
    return Wd, Pd, loc, toe
def kps(P, toe): return np.stack([P[j] for j in KPJ] + [toe['left'], toe['right']])
def body_metrics(P):
    """lean (deg, + = forward), hip-ahead, knee-ahead (in leg lengths), knee bends (L, R) for the rig (own anatomical sides)."""
    fwd = np.cross(P['leftThigh'] - P['rightThigh'], UP); fwd /= np.linalg.norm(fwd)
    t = P['neck'] - P['pelvis']; lean = np.degrees(np.arctan2(t @ fwd, t @ UP))
    ank = (P['leftFoot'] + P['rightFoot']) / 2; L = 0.826
    hip = ((P['leftThigh'] + P['rightThigh']) / 2 - ank) @ fwd / L; kn = ((P['leftShin'] + P['rightShin']) / 2 - ank) @ fwd / L
    def bend(s):
        u = P[s + 'Shin'] - P[s + 'Thigh']; w = P[s + 'Foot'] - P[s + 'Shin']
        return np.degrees(np.arccos(np.clip(u @ w / np.linalg.norm(u) / np.linalg.norm(w), -1, 1)))
    return lean, hip, kn, bend('left'), bend('right')
def gv_metrics(af):
    d = json.load(open(f'{KP3}/{af:05d}.json')); G = dict(zip(d['joint_order'], map(np.array, d['world_xyz_model_m'])))
    fwd = np.cross(G['left_hip'] - G['right_hip'], UP); fwd /= np.linalg.norm(fwd)
    t = G['neck'] - G['pelvis']; lean = np.degrees(np.arctan2(t @ fwd, t @ UP))
    L = np.linalg.norm(G['left_hip'] - G['left_knee']) + np.linalg.norm(G['left_knee'] - G['left_ankle'])
    ank = (G['left_ankle'] + G['right_ankle']) / 2
    hip = ((G['left_hip'] + G['right_hip']) / 2 - ank) @ fwd / L; kn = ((G['left_knee'] + G['right_knee']) / 2 - ank) @ fwd / L
    def bend(s):
        u = G[s + '_knee'] - G[s + '_hip']; w = G[s + '_ankle'] - G[s + '_knee']
        return np.degrees(np.arccos(np.clip(u @ w / np.linalg.norm(u) / np.linalg.norm(w), -1, 1)))
    return lean, hip, kn, bend('right'), bend('left')     # mirror: our left knee = performer's right
# GVHMR targets, lightly smoothed over source frames
afs = np.arange(max(384, int(np.floor(AF.min())) - 2), min(613, int(np.ceil(AF.max())) + 9)); GV = np.array([gv_metrics(x) for x in afs])
GV[:, 0] = np.degrees(np.unwrap(np.radians(GV[:, 0]))); GV = gaussian_filter1d(GV, 1.0, axis=0)
TGT = np.stack([np.interp(AF, afs, GV[:, i]) for i in range(5)], 1)
# GVHMR's lean sign convention check is done on the reference itself below (print)
REF = [pose(k, np.zeros(NV)) for k in range(NK)]
UV0 = [proj(kps(r[1], r[3])) for r in REF]
REFM = [body_metrics(r[1]) for r in REF]
UVP0 = [proj(r[1]['pelvis'][None])[0] for r in REF]
MODE = os.environ.get('MODE', 'dir'); S_PY = float(os.environ.get('S_PY', 40))
IX = {j: i for i, j in enumerate(KPJ + ['leftToe', 'rightToe'])}
_seg = [('leftUpperArm', 'leftForearm', 4), ('leftForearm', 'leftHand', 5), ('rightUpperArm', 'rightForearm', 4), ('rightForearm', 'rightHand', 5),
        ('leftUpperArm', 'rightUpperArm', 4), ('leftThigh', 'rightThigh', 6), ('leftThigh', 'leftUpperArm', 3), ('rightThigh', 'rightUpperArm', 3),
        ('leftUpperArm', 'head', 5), ('rightUpperArm', 'head', 5),
        ('leftThigh', 'leftShin', 6), ('leftShin', 'leftFoot', 6), ('rightThigh', 'rightShin', 6), ('rightShin', 'rightFoot', 6),
        ('leftFoot', 'leftToe', 12), ('rightFoot', 'rightToe', 12)]
SEG = [(IX[a_], IX[b_]) for a_, b_, _ in _seg]; SEGS = [s_ for _, _, s_ in _seg]
LOCK = {s: np.array([F[KJ[k]] and REF[k][1][s + 'Foot'][1] < 0.0855 for k in range(NK)]) for s in ('left', 'right')}
EDGE = np.array([max(0.0, (1 - k / PINL) if PINL else 0.0, (1 - (NK - 1 - k) / PINR) if PINR else 0.0) for k in range(NK)])
LOCKH = {s: np.array([bool(F[KJ[k]].get('lock', [False, False])[i]) and REF[k][1][s + 'Hand'][1] < 0.07 for k in range(NK)])
         for i, s in enumerate(('left', 'right'))}
print('knots', NK, 'locks L', LOCK['left'].sum(), 'R', LOCK['right'].sum(), file=sys.stderr)
for k in range(0, NK, 6):
    print('k%2d f%3d r29 lean %5.1f hip %5.2f knee %5.2f bend %3.0f %3.0f | GV lean %5.1f hip %5.2f knee %5.2f bend %3.0f %3.0f'
          % (k, KJ[k], *body_metrics(REF[k][1]), *TGT[k]), file=sys.stderr)
D2R = np.pi / 180
def segd(a_, b_, c_, d_):
    u, v, w = b_ - a_, d_ - c_, a_ - c_; A_, B_, C_, D_, E_ = u @ u, u @ v, v @ v, u @ w, v @ w
    den = A_ * C_ - B_ * B_; s = np.clip((B_ * E_ - C_ * D_) / den, 0, 1) if den > 1e-9 else 0.0
    t = np.clip((B_ * s + E_) / C_, 0, 1) if C_ > 1e-9 else 0.0; s = np.clip((B_ * t - D_) / A_, 0, 1) if A_ > 1e-9 else 0.0
    return np.linalg.norm(w + u * s - v * t)
def caps(P, Wd):
    tor = (P['pelvis'] + Wd['pelvis'] @ np.array([0, 0.05, 0]), P['neck'] - Wd['torso'] @ np.array([0, 0.06, 0]))
    c = {'torso': tor}
    for s, sg in (('left', 1), ('right', -1)):
        fing = Wd[s + 'Hand'] @ np.array([sg, 0, 0.])
        c[s + 'FA'] = (P[s + 'Forearm'], P[s + 'Hand']); c[s + 'Hand'] = (P[s + 'Hand'] + fing * 0.03, P[s + 'Hand'] + fing * 0.15)
        c[s + 'UA'] = (P[s + 'UpperArm'], P[s + 'Forearm'])
        c[s + 'Thigh'] = (P[s + 'Thigh'], P[s + 'Shin']); c[s + 'Shin'] = (P[s + 'Shin'], P[s + 'Foot'])
    return c
CLR = [('leftFA', 'torso', 0.155), ('leftHand', 'torso', 0.14), ('rightFA', 'torso', 0.155), ('rightHand', 'torso', 0.14),
       ('leftHand', 'leftThigh', 0.10), ('rightHand', 'rightThigh', 0.10), ('leftHand', 'rightThigh', 0.10), ('rightHand', 'leftThigh', 0.10),
       ('leftFA', 'leftThigh', 0.11), ('rightFA', 'rightThigh', 0.11), ('leftShin', 'rightShin', 0.09), ('leftThigh', 'rightThigh', 0.13)]
if CLR2: CLR += [(s + a_, s + b_, lim) for s in ('left', 'right') for a_, b_, lim in (('UA', 'Thigh', 0.125), ('UA', 'Shin', 0.10), ('FA', 'Shin', 0.09))]
W_CLR = float(os.environ.get('W_CLR', 0.015)); W_CLR_ARM = float(os.environ.get('W_CLR_ARM', W_CLR))
SWINGPIN = int(os.environ.get('SWINGPIN', 0)); S_SW = float(os.environ.get('S_SW', 0.01)); ANKLIM = int(os.environ.get('ANKLIM', 0)); ANK_S = float(os.environ.get('ANK_S', 5.0))
def ankle(M):   # toe pitch / toe yaw / sole roll of the foot relative to the shin (b2000_video/r26_r29/footaudit.py convention)
    t = M @ np.array([0, 0, 1.]); u = M @ np.array([0, 1, 0.])
    pf = np.degrees(np.arctan2(-t[1], np.hypot(t[0], t[2]))); yaw = np.degrees(np.arctan2(t[0], t[2]))
    yp = np.array([0, 1, 0.]) - t[1] * t; yp /= np.linalg.norm(yp)
    return pf, yaw, np.degrees(np.arctan2(np.cross(yp, u) @ t, yp @ u))
ALIM = {}
for s_ in ('left', 'right'):   # per knot limits: human range, widened to the source value where the source is already outside
    A0 = np.array([ankle(REF[k][2][s_ + 'Foot']) for k in range(NK)])
    ALIM[s_] = [((min(-50, A0[k, 0] - 2), max(58, A0[k, 0] + 2)), (min(-33, A0[k, 1] - 2), max(33, A0[k, 1] + 2)),
                 (min(-28, A0[k, 2] - 2), max(28, A0[k, 2] + 2))) for k in range(NK)]
ARMLEG = {('leftHand', 'leftThigh'), ('rightHand', 'rightThigh'), ('leftHand', 'rightThigh'), ('rightHand', 'leftThigh'), ('leftFA', 'leftThigh'), ('rightFA', 'rightThigh')}
ARMLEG |= {(s + a_, s + b_) for s in ('left', 'right') for a_, b_ in (('UA', 'Thigh'), ('UA', 'Shin'), ('FA', 'Shin'))}
SC2 = np.concatenate([np.full(3, 0.012), np.full(NV - 3, 2.0 * D2R)])
def res(xf, own=None):
    x = xf.reshape(NK, NV); r = []; FT = []
    mark = lambda ks: own.append((sum(np.size(q) for q in r), ks)) if own is not None else None
    for k in range(NK):
        mark((k,))
        v = x[k]; Wd, Pd, loc, toe = pose(k, v); X = kps(Pd, toe); FT.append({s: Pd[s + 'Foot'] for s in ('left', 'right')})
        U = proj(X)
        if MODE == 'pos':
            e = (U - UV0[k]); e[UPPER] /= S_UP; e[~UPPER] /= S_LEG; r.append(e.ravel())
        else:   # proportion-free: image direction of every bone segment + loose absolute placement (root x tight, y loose)
            for (i0, i1), sg in zip(SEG, SEGS):
                d1 = U[i1] - U[i0]; d0 = UV0[k][i1] - UV0[k][i0]
                if np.linalg.norm(d0) < 8: continue
                r.append([np.degrees(np.arctan2(d1[0] * d0[1] - d1[1] * d0[0], d1 @ d0)) / sg])
            pc = proj(Pd['pelvis'][None])[0] - UVP0[k]; r.append([pc[0] / 8.0, pc[1] / S_PY])
        lean, hip, kn, bl, br = body_metrics(Pd); t = TGT[k]
        aw = 1.0 if not AHEADLOCK or LOCK['left'][k] or LOCK['right'][k] else 0.0
        r.append([((lean - t[0] + 180) % 360 - 180) / W_LEAN, aw * (hip - t[1]) / W_AHEAD, aw * (kn - t[2]) / W_AHEAD])
        for b, tb, s in ((bl, t[3], 'left'), (br, t[4], 'right')):
            if LOCK[s][k]: r.append([(b - tb) / W_KNEE])
            else: r.append([max(0.0, b - max(tb, REFM[k][3 if s == 'left' else 4])) / W_KNEE])   # swing leg: never bend more than r29 / GVHMR
        for s in ('left', 'right'):
            if LOCK[s][k]:
                r.append((Pd[s + 'Foot'] - REF[k][1][s + 'Foot']) / 0.004)
                r.append(np.degrees(Rot.from_matrix(REF[k][0][s + 'Foot'].T @ Wd[s + 'Foot']).as_rotvec()) / 3.0)
            else:
                r.append([min(0.0, Pd[s + 'Foot'][1] - 0.085) / 0.005])
                if SWINGPIN:
                    r.append((Pd[s + 'Foot'] - REF[k][1][s + 'Foot']) / S_SW)
                    r.append(np.degrees(Rot.from_matrix(REF[k][0][s + 'Foot'].T @ Wd[s + 'Foot']).as_rotvec()) / 6.0)
            if ANKLIM:
                an = ankle(loc[s + 'Foot']); r.append([max(0.0, v_ - hi_, lo_ - v_) / ANK_S for v_, (lo_, hi_) in zip(an, ALIM[s][k])])
            rv = Rot.from_matrix(loc[s + 'Shin']).as_rotvec(); r.append(np.degrees(rv[1:]) / 6.0)   # knee hinge about local x
        if HANDLOCK:
            for s in ('left', 'right'):
                if LOCKH[s][k]:
                    r.append((Pd[s + 'Hand'] - REF[k][1][s + 'Hand']) / 0.004)
                    r.append(np.degrees(Rot.from_matrix(REF[k][0][s + 'Hand'].T @ Wd[s + 'Hand']).as_rotvec()) / 3.0)
        # head keeps r29's world orientation (gaze); toes stay above the floor; body parts keep clearance
        r.append(np.degrees(Rot.from_matrix(REF[k][0]['head'].T @ Wd['head']).as_rotvec()) / 4.0)
        r.append(np.minimum(0.0, np.array([toe['left'][1], toe['right'][1]]) - 0.0) / 0.004)
        cp = caps(Pd, Wd)
        for p_, q_, lim in CLR: r.append([max(0.0, lim - segd(*cp[p_], *cp[q_])) / (W_CLR_ARM if (p_, q_) in ARMLEG else W_CLR)])
        r.append(np.degrees(v[3:]) / 30.0); r.append(v[:3] / 0.20)                                # weak pull to r29
        r.append(np.concatenate([np.degrees(v[3:]), v[:3] * 100]) * EDGE[k] / 0.2)                 # pin at the window end
    for s in ('left', 'right'):
        for k in range(1, NK):
            if LOCK[s][k] and LOCK[s][k - 1]: mark((k - 1, k)); r.append((FT[k][s] - FT[k - 1][s])[[0, 2]] / 0.003)
    dd = x[2:] - 2 * x[1:-1] + x[:-2]
    for k in range(NK - 2): mark((k, k + 1, k + 2)); r.append((dd[k] / SC2))
    mark(None)
    return np.concatenate([np.ravel(q) for q in r])
def _unused():
    dd = None
    sc = None
    r.append((dd / sc).ravel())
    return np.concatenate([np.ravel(q) for q in r])
x0 = np.zeros((NK, NV)); r0 = res(x0.ravel())
if os.environ.get('INIT'):   # warm start from an earlier delta file (missing bones start at 0)
    Z0 = np.load(os.environ['INIT']); b0 = list(Z0['BONES']); xi = Z0['x']
    x0[:, :9] = xi[:, :9]
    for m, b in enumerate(BONES):
        if b in b0: j = b0.index(b); x0[:, 9 + 3 * m:12 + 3 * m] = xi[:, 9 + 3 * j:12 + 3 * j]
    print('warm start from', os.environ['INIT'], 'cost %.0f' % (0.5 * (res(x0.ravel()) ** 2).sum()), file=sys.stderr)
r0 = res(x0.ravel()); rz = res(np.zeros(x0.size))
own = []; res(x0.ravel(), own); S = lil_matrix((len(r0), x0.size), dtype=int)
for (st, ks), (en, _) in zip(own[:-1], own[1:]):
    for kk in ks: S[st:en, kk * NV:(kk + 1) * NV] = 1
t0 = time.time()
sol = least_squares(res, x0.ravel(), jac_sparsity=S, loss='soft_l1', f_scale=3.0, max_nfev=IT, x_scale='jac')
x = sol.x.reshape(NK, NV)
print('time %.0fs nfev %d cost %.0f -> %.0f' % (time.time() - t0, sol.nfev, 0.5 * (r0 ** 2).sum(), sol.cost), file=sys.stderr)
e2 = []
for k in range(0, NK, 6):
    Wd, Pd, loc, toe = pose(k, x[k]); d = np.linalg.norm(proj(kps(Pd, toe)) - UV0[k], axis=1)
    print('k%2d f%3d new lean %5.1f hip %5.2f knee %5.2f bend %3.0f %3.0f | 2D shift upper %4.1f legs %4.1f px (1080)'
          % (k, KJ[k], *body_metrics(Pd), d[UPPER].mean(), d[~UPPER].mean()), file=sys.stderr)
np.savez(OUT, x=x, KJ=KJ, BONES=np.array(BONES))
