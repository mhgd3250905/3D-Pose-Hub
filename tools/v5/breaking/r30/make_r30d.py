"""r30d = r29 + stand/cross-step posture from the fit_stand.py deltas, with both feet kept exactly on r29's world trajectory.
Why: r30c (apply_deltas.py) let the swing foot follow the fit, and the fit moved it up to 14 cm because its hip/knee-ahead prior is
measured from the mean of both ankles; the swing foot then snapped onto its r29 lock at touchdown (new 1.4-4.5 m/s slides).
Legs: hip from the fitted pelvis; ankle target = r29 ankle; knee keeps the fitted local rotation except an extra flexion about the
thigh's hinge axis (local x) that sets the hip-ankle distance; the thigh is the minimal rotation from its fitted orientation that
aims the leg at the target plus a swivel phi about the hip-ankle axis; foot world rotation = r29 (planted and swing).
Knee flexion is searched only on the flexed side (bend 3..150 deg), never through straight into hyperextension.
Feet: planted frames (ankle y < 0.0856) stay on r29's lock point. Swing frames follow r29's path with two clean-ups:
single-frame jumps (velocity more than 1.2 cm/frame off the local median) are spread over a smooth ramp, the horizontal
motion of the last/first K=6 frames before touchdown / after lift-off is re-timed (same path, velocity eases to 0 at the lock),
and a low step (travel > 6 cm, ankle never above 0.13 m) gets a smooth sin^2 lift up to 0.13 m.
Swing-foot world rotation jumps (step > max(4 deg, 2.5x local median)) and the knee's off-hinge rotation (varus/twist of the
fitted shin, Gaussian sigma 2 frames, tapered out over the last 12 window frames) are smoothed the same way.
Where the swing shin would pass through the standing shin (closer than check_move's 0.08 m + 5 mm), the swing foot target is
pushed across its travel direction (in front of / behind the standing shin, side fixed per frame once chosen), smoothed and windowed to 0 at lift-off/touchdown and below 0.10 m ankle
height (so the detour never reads as a slide), shared between two swing feet by that window, legs re-solved (<= 5 rounds).
Arm-vs-body clearance is a separate pass (arm_clear.py).
phi per frame minimises (phi/20)^2 + ankle soft limits (roll +-28, toe yaw +-33, toe pitch -50..58; 5 deg scale), smoothed in time.
Frames outside the delta window (and frames whose delta is ~0) are byte-identical to the source.
Planted hands (source lock flag and palm y < 0.07) are re-locked onto the source hand point and world rotation by two-bone arm IK.
PINS says which window ends are pinned to the source (deltas -> 0 there): 'end' (stand window f0-236), 'start' (landing window
that runs to the clip end), 'both'. Tapers of the leg swivel / knee smoothing run toward the pinned ends only.
python make_r30d.py <src.json> <deltas.npz> <out.json> [tag=r30d] [pins=end]"""
import json, sys, os, copy, re
import numpy as np
from scipy.interpolate import CubicSpline
from scipy.ndimage import gaussian_filter1d
from scipy.spatial.transform import Rotation as Rot
sys.path.insert(0, os.path.dirname(__file__))
from fk import fk_q, quats, J, LP

SRC, DN, OUT = sys.argv[1:4]; TAG = sys.argv[4] if len(sys.argv) > 4 else 'r30d'; PINS = sys.argv[5] if len(sys.argv) > 5 else 'end'
a = json.load(open(SRC, encoding='utf8')); F0 = a['frames']; G = copy.deepcopy(F0); N = len(F0)
Z = np.load(DN); x, KJ, BONES = Z['x'], Z['KJ'], list(Z['BONES'])
SPW = (0.5, 0.9, 1.6); rodr = lambda v: Rot.from_rotvec(v).as_matrix(); Q = lambda q: Rot.from_quat(q).as_matrix()
q6 = lambda M: [round(float(v), 6) for v in Rot.from_matrix(M).as_quat()]
nrm = lambda v: v / np.linalg.norm(v)
def swing(a_, b_):
    a_, b_ = nrm(a_), nrm(b_); ax = np.cross(a_, b_); s = np.linalg.norm(ax)
    return np.eye(3) if s < 1e-12 else rodr(ax / s * np.arctan2(s, a_ @ b_))
Q0 = quats(F0); P0, W0 = fk_q(Q0, np.array([fr['p'] for fr in F0]))
# ---- body posture from the fit (same delta layout as apply_deltas.py) ----
cs = CubicSpline(KJ, x, axis=0); touched = []
for i in range(KJ[0], KJ[-1] + 1):
    v = cs(i)
    if np.abs(v).max() < 1e-7: continue
    fr = G[i]; touched.append(i)
    fr['p'] = [round(float(c), 5) for c in np.array(fr['p']) + v[0:3]]
    fr['q']['pelvis'] = q6(rodr(v[3:6]) @ Q(fr['q']['pelvis']))
    for s, b in enumerate(('spineLower', 'spineUpper', 'torso')): fr['q'][b] = q6(Q(fr['q'][b]) @ rodr(v[6:9] * SPW[s] / 3))
    for m, b in enumerate(BONES): fr['q'][b] = q6(Q(fr['q'][b]) @ rodr(v[9 + 3 * m:12 + 3 * m]))
T_ = np.array(touched); WS, WE = int(T_[0]), int(T_[-1])
Q1 = quats([G[i] for i in T_]); P1, W1 = fk_q(Q1, np.array([G[i]['p'] for i in T_]))
def taper(L):
    """0 at the pinned window end(s), smoothstep to 1 over L frames"""
    d = np.full(len(T_), np.inf)
    if PINS in ('end', 'both'): d = np.minimum(d, T_[-1] - T_)
    if PINS in ('start', 'both'): d = np.minimum(d, T_ - T_[0])
    u = np.clip(d / L, 0, 1); return u * u * (3 - 2 * u)
# ---- ankle angles relative to the shin (same convention as b2000_video/r26_r29/footaudit.py) ----
def ankle(M):
    t = M @ np.array([0, 0, 1.]); u = M @ np.array([0, 1, 0.])
    pf = np.degrees(np.arctan2(-t[1], np.hypot(t[0], t[2]))); yaw = np.degrees(np.arctan2(t[0], t[2]))
    yp = np.array([0, 1, 0.]) - t[1] * t; yp /= np.linalg.norm(yp)
    return pf, yaw, np.degrees(np.arctan2(np.cross(yp, u) @ t, yp @ u))
ex = lambda v, lo, hi: max(0.0, v - hi, lo - v) / 5.0
def _sm(u): u = np.clip(u, 0, 1); return u * u * (3 - 2 * u)
def rot_depop(Rs, label):
    """spread single-frame jumps of a world-rotation track (array [n,3,3], end frames are locks and stay fixed)"""
    n = len(Rs); R = Rot.from_matrix(Rs); out = R; log = []
    st = np.array([np.degrees((R[i].inv() * R[i + 1]).magnitude()) for i in range(n - 1)])
    for j in range(n - 1):
        med = np.median(np.r_[st[max(0, j - 3):j], st[j + 1:j + 4]]) if n > 3 else 0.0
        if st[j] <= max(4.0, 2.5 * med): continue
        c = j + 0.5; Rr = min(4.0, c - 0.5, n - 1.5 - c)
        if Rr < 1: continue
        Cj = (R[j + 1] * R[j].inv()).as_rotvec()               # world-frame jump j -> j+1
        typ = Rot.from_rotvec(Cj / max(np.linalg.norm(Cj), 1e-9) * np.radians(med))
        Cx = (Rot.from_rotvec(Cj) * typ.inv()).as_rotvec()    # remove the typical per-frame turn, keep the excess
        m = np.arange(n); w = _sm((m - (c - Rr)) / (2 * Rr)) - (m >= j + 1)
        out = Rot.from_rotvec(Cx[None] * w[:, None]) * out
        log.append(f'{label} rot pop {st[j]:.1f} deg (local {med:.1f}) spread over {2 * Rr:.0f} frames')
    return out.as_matrix(), log
def foot_targets(s, E):
    S = P0[s + 'Foot'][:E + 1].copy(); T = S.copy(); RT = W0[s + 'Foot'][:E + 1].copy(); pl = S[:, 1] < 0.0856; segs = []; st = None
    for i, sw in enumerate(~pl):
        if sw and st is None: st = i
        if not sw and st is not None: segs.append((st, i - 1)); st = None
    if st is not None: segs.append((st, E))
    log = []
    for s0, s1 in segs:
        if s1 < WS: continue
        lift, land = s0 > WS, s1 < E                                 # a lock bounds this swing inside the window at that end
        if not (lift or land): continue
        idx = np.arange(s0 - 1 if lift else WS, s1 + 2 if land else E + 1); X = S[idx].copy(); n = len(idx)
        v = np.diff(X, axis=0); vm = np.stack([np.array([np.median(v[max(0, j - 3):j + 4, c]) for j in range(n - 1)]) for c in range(3)], 1)
        for j in np.nonzero(np.linalg.norm(v - vm, axis=1) > 0.012)[0]:
            D = v[j] - vm[j]; c = j + 0.5; R = min(4.0, c - 0.5, n - 1.5 - c)
            if R < 1: continue
            m = np.arange(n); X += D[None] * (_sm((m - (c - R)) / (2 * R)) - (m >= j + 1))[:, None]
            log.append(f'{s} pop f{idx[j]}->{idx[j + 1]} {np.linalg.norm(D) * 100:.1f} cm spread over {2 * R:.0f} frames')
        K = min(6, (n - 1) // 3)
        if K >= 2:
            tq = lambda u: -u ** 3 + u ** 2 + u                     # Hermite ease: w(0)=0, w'(0)=1, w(1)=1, w'(1)=0
            H = X[:, [0, 2]].copy(); t = np.arange(n, dtype=float)
            for end in [e_ for e_, ok_ in ((n - 1, land), (0, lift)) if ok_]:   # touchdown, then lift-off (mirrored)
                sg = 1 if end == n - 1 else -1; t0 = end - sg * K
                for m in range(min(t0, end), max(t0, end) + 1):
                    u = (m - t0) / (end - t0); w = t0 + (end - t0) * tq(u)
                    lo_ = int(np.floor(w)); fr_ = w - lo_; hi_ = min(lo_ + 1, n - 1)
                    X[m, [0, 2]] = H[lo_] * (1 - fr_) + H[hi_] * fr_
        # low step: a swing that travels > 6 cm but never lifts the ankle above 0.13 m reads as a slide; add a smooth lift
        trav = np.linalg.norm(X[-1, [0, 2]] - X[0, [0, 2]]); pk = X[1:-1, 1].max() if n > 2 else 0.0
        if lift and land and trav > 0.06 and pk < 0.13 and n >= 5:
            m = np.arange(n); bump = np.sin(np.pi * m / (n - 1)) ** 2 * (0.13 - pk)
            X[:, 1] += bump; log.append(f'{s} f{idx[0]}-{idx[-1]} low step (travel {trav * 100:.0f} cm, peak {pk:.3f} m): lifted to 0.13 m')
        T[idx] = X
        RT[idx], lg = rot_depop(RT[idx], f'{s} f{idx[0]}-{idx[-1]}'); log += lg
    return T, RT, log
_KN = {}
RK0 = {}
for s in ('left', 'right'):
    Rk_ = np.einsum('nji,njk->nik', W1[s + 'Thigh'], W1[s + 'Shin']); rv = Rot.from_matrix(Rk_).as_rotvec()
    hx = rv[:, 0]; off = (Rot.from_rotvec(np.c_[-hx, 0 * hx, 0 * hx]) * Rot.from_matrix(Rk_)).as_rotvec()
    u_ = taper(12.0)
    offs = off + (gaussian_filter1d(off, 2, axis=0, mode='nearest') - off) * u_[:, None]
    RK0[s] = (Rot.from_rotvec(np.c_[hx, 0 * hx, 0 * hx]) * Rot.from_rotvec(offs)).as_matrix()
def knee(k, s):
    """knee flexion added about the thigh hinge axis so the hip-ankle distance matches the target (flexed side only); cached"""
    if (k, s) in _KN: return _KN[(k, s)]
    H = P1[s + 'Thigh'][k]; T = TGT[s][T_[k]]; Wt0 = W1[s + 'Thigh'][k]; Rk0 = RK0[s][k]
    dist = np.linalg.norm(T - H); u = LP[s + 'Shin']; w0 = Rk0 @ LP[s + 'Foot']
    ths = np.radians(np.arange(-120, 120.1, 0.5)); Rx = Rot.from_rotvec(ths[:, None] * np.array([1., 0, 0])).as_matrix()
    ws = Rx @ w0; bs = np.degrees(np.arccos(np.clip(ws @ u / np.linalg.norm(u) / np.linalg.norm(w0), -1, 1)))
    rs = np.linalg.norm(u[None] + ws, axis=1); i0 = int(np.argmin(bs)); seg = np.arange(i0, len(ths))
    lo_i = seg[np.argmax(bs[seg] >= 3.0)]; hi_i = seg[np.argmax(bs[seg] >= 150.0)] if (bs[seg] >= 150).any() else len(ths) - 1
    lo, hi = ths[lo_i], ths[hi_i]; reach = lambda th: np.linalg.norm(u + rodr([th, 0, 0]) @ w0)
    if dist >= rs[lo_i]: th = lo                         # out of reach: nearly straight, the ankle falls short
    elif dist <= rs[hi_i]: th = hi
    else:
        for _ in range(40):
            m = 0.5 * (lo + hi)
            if reach(m) > dist: lo = m
            else: hi = m
        th = 0.5 * (lo + hi)
    Rk = rodr([th, 0, 0]) @ Rk0; _KN[(k, s)] = (th, Rk, u + Rk @ LP[s + 'Foot'], H, T, Wt0); return _KN[(k, s)]
def leg(k, s, phi):
    """one leg at touched index k with swivel phi (rad): (thigh local, shin local, foot local, ankle angles, extra flexion deg)"""
    th, Rk, v, H, T, Wt0 = knee(k, s)
    Wt = rodr(nrm(T - H) * phi) @ swing(Wt0 @ v, T - H) @ Wt0
    Ws = Wt @ Rk; Rf = Ws.T @ RTG[s][T_[k]]
    return W1['pelvis'][k].T @ Wt, Rk, Rf, ankle(Rf), np.degrees(th)
def cost(k, s, phi):
    pf, yaw, roll = leg(k, s, phi)[3]
    return (np.degrees(phi) / 20.0) ** 2 + ex(roll, -28, 28) ** 2 + ex(yaw, -33, 33) ** 2 + ex(pf, -50, 58) ** 2
TGT, RTG = {}, {}
for s in ('left', 'right'):
    TGT[s], RTG[s], lg = foot_targets(s, WE)
    for l_ in lg: print(l_)
PH = np.radians(np.arange(-45, 45.1, 1.5))
def solve(verbose):
    """swivel per leg (grid search, smoothed, tapered at the window end), then write thigh/shin/foot of every touched frame"""
    _KN.clear(); phis = {}; worst = {s: [] for s in ('left', 'right')}
    for s in ('left', 'right'):
        raw = np.array([PH[np.argmin([cost(k, s, p) for p in PH])] for k in range(len(T_))])
        sm = gaussian_filter1d(raw, 4, mode='nearest')
        phis[s] = sm * taper(24.0)
        if verbose: print(s, 'phi deg raw range %.0f..%.0f, smoothed %.0f..%.0f' % (np.degrees(raw.min()), np.degrees(raw.max()), np.degrees(phis[s].min()), np.degrees(phis[s].max())))
    for k, i in enumerate(T_):
        for s in ('left', 'right'):
            qt, Rk, Rf, ang_, th = leg(k, s, phis[s][k])
            G[i]['q'][s + 'Thigh'] = q6(qt); G[i]['q'][s + 'Shin'] = q6(Rk); G[i]['q'][s + 'Foot'] = q6(Rf)
            worst[s].append((i, *ang_, th))
    if verbose:
        for s in ('left', 'right'):
            A = np.array(worst[s])
            print(s, 'ankle pf %.0f..%.0f |yaw| %.0f roll %.0f..%.0f | extra knee flexion %.0f..%.0f deg' % (A[:, 1].min(), A[:, 1].max(), np.abs(A[:, 2]).max(), A[:, 3].min(), A[:, 3].max(), A[:, 4].min(), A[:, 4].max()))
def fk1(fr):
    Qd = {j: np.array([fr['q'][j]]) for j in J}; P_, W_ = fk_q(Qd, np.array([fr['p']])); return {k: v[0] for k, v in P_.items()}, {k: v[0] for k, v in W_.items()}
def closest(a_, b_, c_, d_):
    u, v, w = b_ - a_, d_ - c_, a_ - c_; A_, B_, C_, D_, E_ = u @ u, u @ v, v @ v, u @ w, v @ w
    den = A_ * C_ - B_ * B_; t1 = np.clip((B_ * E_ - C_ * D_) / den, 0, 1) if den > 1e-9 else 0.0
    t2 = np.clip((B_ * t1 + E_) / C_, 0, 1) if C_ > 1e-9 else 0.0; t1 = np.clip((B_ * t2 - D_) / A_, 0, 1) if A_ > 1e-9 else 0.0
    return a_ + u * t1, c_ + v * t2, t1, t2
# ---- swing shin must pass the standing shin, not through it (check_move shin/shin limit 0.08 m + 5 mm) ----
SHIN_MIN = 0.085; OTH = {'left': 'right', 'right': 'left'}
SWING = {s: P0[s + 'Foot'][T_, 1] >= 0.0856 for s in ('left', 'right')}

def segs_of(mask):
    out, st = [], None
    for k, v in enumerate(mask):
        if v and st is None: st = k
        if not v and st is not None: out.append((st, k - 1)); st = None
    if st is not None: out.append((st, len(mask) - 1))
    return out
def _ss(u): u = np.clip(u, 0, 1); return u * u * (3 - 2 * u)
WIN = {}
for s_ in ('left', 'right'):   # detour weight: 0 at lift-off/touchdown, and only while the foot is clearly up (r29 ankle 0.10 -> 0.16 m)
    w = np.zeros(len(T_)); y = P0[s_ + 'Foot'][T_, 1]
    for a0, a1 in segs_of(SWING[s_]):
        R = max(2.0, min(10.0, (a1 - a0 + 1) / 3.0)); kk = np.arange(a0, a1 + 1)
        w[kk] = _ss((kk - a0 + 1) / R) * _ss((a1 + 1 - kk) / R)
    WIN[s_] = w * _ss((y - 0.10) / 0.06)
SIDE = {}   # (leg, frame index) -> unit horizontal detour direction, fixed once chosen so the rounds do not flip sides
for it in range(6):
    solve(verbose=(it == 0))
    need = {s: np.zeros((len(T_), 3)) for s in ('left', 'right')}; worst_d = 1.0; nb = 0
    for k, i in enumerate(T_):
        P_, _ = fk1(G[i]); pa, pb, ta, tb = closest(P_['leftShin'], P_['leftFoot'], P_['rightShin'], P_['rightFoot'])
        d = np.linalg.norm(pa - pb); worst_d = min(worst_d, d)
        if d >= SHIN_MIN: continue
        movers = [s for s in ('left', 'right') if WIN[s][k] > 1e-3]
        if not movers: continue
        nb += 1; wsum = sum(WIN[m][k] for m in movers)
        for s in movers:
            me, ot = (pa, pb) if s == 'left' else (pb, pa); t = ta if s == 'left' else tb
            if (s, k) not in SIDE:
                # pass in front of / behind the standing shin: perpendicular to the swing foot's travel, on the side it already leans to
                k0, k1 = max(0, k - 3), min(len(T_) - 1, k + 3); vel = TGT[s][T_[k1]] - TGT[s][T_[k0]]; vel[1] = 0.0
                perp = np.cross([0, 1., 0], vel); perp = nrm(perp) if np.linalg.norm(perp) > 1e-6 else nrm(np.array([(me - ot)[0], 0, (me - ot)[2]]) + 1e-9)
                nb_ = [SIDE[(s, kk)] for kk in range(k - 6, k + 7) if (s, kk) in SIDE]
                if nb_: sg_ = np.sign(sum(perp @ v_ for v_ in nb_)) or 1.0
                else: sg_ = np.sign(perp @ (me - ot)) or 1.0
                SIDE[(s, k)] = perp * sg_
            need[s][k] = SIDE[(s, k)] * (SHIN_MIN - d) / max(t, 0.35) * WIN[s][k] / wsum
    if it == 0: d0 = worst_d
    if nb == 0: break
    for s in ('left', 'right'):
        if not need[s].any(): continue
        mag = np.linalg.norm(need[s], axis=1); dil = need[s].copy()
        for k in range(len(T_)):
            lo_, hi_ = max(0, k - 5), min(len(T_), k + 6); dil[k] = need[s][lo_ + int(np.argmax(mag[lo_:hi_]))]
        prof = gaussian_filter1d(dil, 3, axis=0) * 1.2
        TGT[s][T_] += prof * WIN[s][:, None]
    print('shin detour iteration', it + 1, 'frames under %.3f m: %d, closest %.3f m' % (SHIN_MIN, nb, worst_d))
P_last = [fk1(G[i])[0] for i in T_]
dl = [np.linalg.norm(np.subtract(*closest(P['leftShin'], P['leftFoot'], P['rightShin'], P['rightFoot'])[:2])) for P in P_last]
print('shin/shin closest: before detour %.3f m, after %.3f m (frame %d); swing-foot path change max %.1f cm' % (
    d0, min(dl), int(T_[int(np.argmin(dl))]), max(np.linalg.norm(TGT[s][T_] - P0[s + 'Foot'][T_], axis=1).max() for s in ('left', 'right')) * 100))
# ---- planted hands: back onto the source contact (the spline-interpolated arm deltas drift a few mm between knots) ----
LA = {s: np.linalg.norm(LP[s + 'Forearm']) for s in ('left', 'right')}; LB = {s: np.linalg.norm(LP[s + 'Hand']) for s in ('left', 'right')}
nh = 0; hd = []
for i in T_:
    for hi_, s in enumerate(('left', 'right')):
        if not (F0[i].get('lock', [False, False])[hi_] and P0[s + 'Hand'][i][1] < 0.07): continue
        Qd = {j: np.array([G[i]['q'][j]]) for j in J}; P_, W_ = fk_q(Qd, np.array([G[i]['p']])); P_ = {k: v[0] for k, v in P_.items()}; W_ = {k: v[0] for k, v in W_.items()}
        hd.append(np.linalg.norm(P_[s + 'Hand'] - P0[s + 'Hand'][i]))
        S_ = P_[s + 'UpperArm']; d_ = P0[s + 'Hand'][i] - S_; dist = min(np.linalg.norm(d_), LA[s] + LB[s] - 1e-5); n_ = nrm(d_)
        v_ = P_[s + 'Forearm'] - S_; pole = v_ - (v_ @ n_) * n_; pole = nrm(pole) if np.linalg.norm(pole) > 1e-6 else nrm(np.cross(n_, [0, 1, 0]))
        ca = np.clip((LA[s] ** 2 + dist ** 2 - LB[s] ** 2) / (2 * LA[s] * dist), -1, 1); E_ = S_ + n_ * LA[s] * ca + pole * LA[s] * np.sqrt(1 - ca * ca)
        Wua = swing(W_[s + 'UpperArm'] @ LP[s + 'Forearm'], E_ - S_) @ W_[s + 'UpperArm']
        Wfa0 = Wua @ Q(G[i]['q'][s + 'Forearm']); Wfa = swing(Wfa0 @ LP[s + 'Hand'], S_ + n_ * dist - E_) @ Wfa0
        G[i]['q'][s + 'UpperArm'] = q6(W_[s + 'Scapula'].T @ Wua); G[i]['q'][s + 'Forearm'] = q6(Wua.T @ Wfa); G[i]['q'][s + 'Hand'] = q6(Wfa.T @ W0[s + 'Hand'][i]); nh += 1
if nh: print('planted hands re-locked on', nh, 'hand-frames; drift before %.1f mm max' % (max(hd) * 1000))
a['frames'] = G
a['name'] = re.sub(r'\s*r\d+[a-z]*(\s+r\d+[a-z]*)*$', '', a['name']) + TAG   # '...）r22' -> '...）r30d'
a['source'] = a['source'] + f'; {TAG}: stand/cross-step posture f{T_[0]}-{T_[-1]} (fit_stand deltas: GVHMR posture priors, proportion-free 2D directions), feet kept on the source world trajectory, legs re-solved (knee flexion + swivel)'
json.dump(a, open(OUT, 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
same = sum(1 for i in range(N) if G[i] == F0[i])
print('touched', T_[0], '-', T_[-1], len(T_), 'unchanged frames', same, '/', N)
