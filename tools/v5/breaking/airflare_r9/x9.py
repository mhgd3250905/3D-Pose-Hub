"""r9 (= r8 + vertical support arms: shoulder stacked over the wrist in every load window; root offset and plant spots solved jointly)
r8 rules + export: asm.pkl (120 fps) -> AF rules (straight legs/arms, COM on a tight circle, flat palms with fingers out, plants along
the circle) -> contact IK, hip clamp, arm-twist DP (from airflare_r3/export.py) -> Pose Studio anim (v3, 120 fps, ground y = 0).
usage: x8.py out.json dump.npz"""
import sys, json, math, pickle, os, numpy as np
sys.path.insert(0, '/workspace/work/af-r8/tools'); sys.path.insert(0, '/workspace/work/af-r8/fit')
from scipy.spatial.transform import Rotation as Rot, Slerp
from scipy.optimize import least_squares
from scipy.sparse import lil_matrix
from wt import J, PAR, LP, fk_seq, com, elbow, knee, X3, Y3, Z3
from kf import aim, m2q
from armopt import metrics
OUT, DUMP = sys.argv[1], sys.argv[2]
FPS = 120; nrm = lambda v: v / np.linalg.norm(v)
L_UA = np.linalg.norm(LP['leftForearm']); L_FA = np.linalg.norm(LP['leftHand']); L_TH = np.linalg.norm(LP['leftShin']); L_SH = np.linalg.norm(LP['leftFoot'])
A = pickle.load(open('/workspace/work/af-r8/r8/asm.pkl', 'rb')); EV = A['EV']; T0 = EV['T0']; NL = EV['NL']; F = EV['F']
c0 = np.array([A['c'][0], 0, A['c'][1]])
root = A['root'] - c0; LOC = {b: A['loc'][b].copy() for b in J}; cam = A['cam'] - c0
CT = {b: [tuple(w) for w in v] for b, v in A['CT'].items()}
# ---------- exit tail: ease out with decaying velocity, right foot comes down (r7 ends with both feet on the floor) ----------
NX = int(os.environ.get('TAIL', 48))
if NX:
    n0 = len(root); v = root[-1] - root[-2]; tail = [root[-1] + v * (1 - math.exp(-(k + 1) / 10)) * 10 for k in range(NX)]
    root = np.concatenate([root, np.array(tail)])
    for b in J:
        rv = Rot.from_matrix(LOC[b][-1] @ LOC[b][-2].T).as_rotvec()
        ext = [Rot.from_rotvec(rv * (1 - math.exp(-(k + 1) / 10)) * 10).as_matrix() @ LOC[b][-1] for k in range(NX)]
        LOC[b] = np.concatenate([LOC[b], np.array(ext)])
    CT['rightFoot'].append((n0 + NX - 30, n0 + NX - 1)); CT['leftFoot'] = [(a, n0 + NX - 1) if b_ == n0 - 1 else (a, b_) for a, b_ in CT['leftFoot']]
NF = len(root); tt = np.arange(NF) / FPS
RAMP = 12; HW_F = float(os.environ.get('HWF', 1.6))


def sstep(x): x = np.clip(x, 0, 1); return x * x * (3 - 2 * x)


def cw(b, i, RAMP=RAMP):
    w = 0.0; k_ = None
    for k, (a, e) in enumerate(CT.get(b, [])):
        lo = a if a > 0 else -10 ** 6; hi = e if e < NF - 1 else 10 ** 6
        u = 1.0 if lo <= i <= hi else 1 - min(abs(i - lo), abs(i - hi)) / RAMP
        u = float(sstep(u))
        if u > w: w = u; k_ = k
    return w, k_


CWA = {b: np.array([cw(b, i)[0] for i in range(NF)]) for b in ('leftHand', 'rightHand', 'leftFoot', 'rightFoot')}
W0, P0 = fk_seq(root, LOC)
# ---------- plant targets ----------
HAND_Y, FOOT_Y = 0.045, 0.085
TG = {}
for b in CT:
    for k, (a, e) in enumerate(CT[b]):
        if 'Foot' in b and NX and a >= NF - NX - 1 and b == 'rightFoot':
            p = P0[b][a].copy(); vv = P0[b][a] - P0[b][a - 4]; p[[0, 2]] += vv[[0, 2]] * 2   # landing spot ahead of the descending foot
        else: p = P0[b][a:e + 1].mean(0)
        p[1] = HAND_Y if 'Hand' in b else FOOT_Y; TG[(b, k)] = p
# lap plants on one ring (compact circle) at their own angles; plants that are not in the laps (entry/exit) keep their spot
lapk = [(b, k) for b in ('leftHand', 'rightHand') for k, (a, e) in enumerate(CT[b]) if T0[0] <= a < T0[3]]
rr = np.median([np.linalg.norm(TG[q][[0, 2]]) for q in lapk]); RH = float(os.environ.get('RH', rr))
for q in lapk:
    v = TG[q][[0, 2]]; v = v / np.linalg.norm(v) * RH; TG[q][[0, 2]] = v
seq = sorted([(CT[b][k][0], b, k) for b in ('leftHand', 'rightHand') for k in range(len(CT[b]))])
print('hand ring radius %.3f (data median %.3f)' % (RH, rr), file=sys.stderr)
# ---------- straight limbs: knees and elbows keep only their twist ----------
def twist_only(Rm, a):
    q = Rot.from_matrix(Rm).as_quat(); p = (q[:, :3] @ a)[:, None] * a[None]; qt = np.concatenate([p, q[:, 3:]], 1)
    n = np.linalg.norm(qt, axis=1); qt[n < 1e-6] = [0, 0, 0, 1]; n[n < 1e-6] = 1; return Rot.from_quat(qt / n[:, None]).as_matrix()
for sd in ('left', 'right'):
    LOC[sd + 'Forearm'] = twist_only(LOC[sd + 'Forearm'], nrm(LP[sd + 'Hand']))
    LOC[sd + 'Shin'] = twist_only(LOC[sd + 'Shin'], nrm(LP[sd + 'Foot']))
POINT = Rot.from_euler('x', float(os.environ.get('PF', 35)), degrees=True).as_matrix()
for sd in ('left', 'right'):
    wa = 1 - np.minimum(1, np.convolve(np.pad(np.array([cw(sd + 'Foot', i)[0] for i in range(NF)]), 24, mode='edge'), np.ones(49) / 49, 'valid') * 1.5)
    q0 = Rot.from_matrix(LOC[sd + 'Foot']).as_quat(); q1 = Rot.from_matrix(np.broadcast_to(POINT, (NF, 3, 3))).as_quat()
    q1 *= np.sign((q0 * q1).sum(1))[:, None]; q = q0 * (1 - wa)[:, None] + q1 * wa[:, None]
    LOC[sd + 'Foot'] = Rot.from_quat(q / np.linalg.norm(q, axis=1)[:, None]).as_matrix()
# hip clamp (abduction <= ~72 deg soft, extension <= ~36 deg) against crotch pinching (airflare_r3 export)
def swing(a, b):
    a = nrm(a); b = nrm(b); ax = np.cross(a, b); s = np.linalg.norm(ax)
    if s < 1e-9: return np.eye(3)
    return Rot.from_rotvec(ax / s * math.atan2(s, a @ b)).as_matrix()
def soft(v, a, b): return v if v <= a else a + b * math.tanh((v - a) / b)
W1, P1 = fk_seq(root, LOC); HCL = 0
for i in range(NF):
    for sd, sg in (('left', 1), ('right', -1)):
        th = sd + 'Thigh'; Wp = W1['pelvis'][i]
        tl = Wp.T @ nrm(P1[sd + 'Shin'][i] - P1[th][i]); ab = math.degrees(math.asin(max(-1, min(1, sg * tl[0])))); fl = math.degrees(math.atan2(tl[2], -tl[1])); ab2 = soft(ab, 64, 8); t2 = tl.copy()
        if ab2 < ab - 1e-6:
            yz = np.array([tl[1], tl[2]]); n_yz = np.linalg.norm(yz)
            yz = yz / n_yz if n_yz > 0.05 else np.array([-math.cos(math.radians(fl)), math.sin(math.radians(fl))])
            c_ = math.cos(math.radians(ab2)); t2 = np.array([sg * math.sin(math.radians(ab2)), c_ * yz[0], c_ * yz[1]])
        fl2 = math.degrees(math.atan2(t2[2], -t2[1]))
        if fl2 < -30 and abs(fl2) < 90:
            e2 = -soft(-fl2, 30, 6); r_ = math.hypot(t2[1], t2[2]); t2 = np.array([t2[0], -r_ * math.cos(math.radians(e2)), r_ * math.sin(math.radians(e2))])
        if np.linalg.norm(t2 - tl) > 1e-5: LOC[th][i] = swing(tl, t2) @ LOC[th][i]; HCL += 1
print('hip clamp frames', HCL, file=sys.stderr)
W1, P1 = fk_seq(root, LOC); CM = com(W1, P1)
# ---------- COM target on a circle around the lap centre, constant angular speed ----------
DTH = A['Dth']; om = DTH / NL
lap_a, lap_b = T0[0], T0[3]
idx = np.arange(lap_a, lap_b); h = CM[idx][:, [0, 2]]; r = np.linalg.norm(h, axis=1); an = np.arctan2(h[:, 1], h[:, 0])
ph0 = np.angle(np.sum(r ** 2 * np.exp(1j * (an - om * (idx - lap_a)))))
RC = float(os.environ.get('RC', np.clip(np.median(r), 0.15, 0.25)))
thc = ph0 + om * (np.arange(NF) - lap_a)
CTG = np.stack([RC * np.cos(thc), RC * np.sin(thc)], 1)
wc = np.zeros(NF); ramp = int(0.25 * NL)
for i in range(NF):
    if lap_a <= i < lap_b: wc[i] = min(sstep((i - lap_a) / ramp), sstep((lap_b - i) / ramp))
print('COM circle radius %.3f (data median %.3f), %.1f deg per lap' % (RC, np.median(r), math.degrees(DTH)), file=sys.stderr)
# ---------- root offset solve: straight support arms, planted feet reachable, COM on the circle, floor clearance, smooth ----------
LT = 0.9985 * (L_UA + L_FA); LL = 0.998 * (L_TH + L_SH)
HT = {}
for b in ('leftHand', 'rightHand', 'leftFoot', 'rightFoot'):
    arr = np.zeros((NF, 3)); kk = np.full(NF, -1)
    for i in range(NF):
        w, k = cw(b, i)
        if k is not None: arr[i] = TG[(b, k)]; kk[i] = k
    HT[b] = arr
hd = P1['head'] + np.einsum('nij,j->ni', W1['head'], [0, 0.10, 0])
FLOOR = [(hd, 0.115), (P1['pelvis'], 0.16), (P1['leftUpperArm'], 0.11), (P1['rightUpperArm'], 0.11), (P1['leftShin'], 0.07), (P1['rightShin'], 0.07)]
from wt import extra
Q1 = extra(W1, P1)
for sd, sg in (('left', 1), ('right', -1)):
    FLOOR.append((P1[sd + 'Hand'], 0.06, 1 - CWA[sd + 'Hand'])); FLOOR.append((P1[sd + 'Foot'], 0.10, 1 - CWA[sd + 'Foot']))
    FLOOR.append((Q1['FING' + sd], 0.03, 1 - CWA[sd + 'Hand'])); FLOOR.append((Q1['TOE' + sd], 0.065, 1 - CWA[sd + 'Foot']))
    heel = P1[sd + 'Foot'] + np.einsum('nij,j->ni', W1[sd + 'Foot'], [0, -0.07, -0.055]); FLOOR.append((heel, 0.045, 1 - CWA[sd + 'Foot']))
SM, VM, MG = 0.0012, 0.03, 0.30
SV = float(os.environ.get('SV', 0.010))      # shoulder-over-wrist horizontal tolerance (m) in load windows
WCOM = float(os.environ.get('WCOM', 0.02))
PK = [(b, k) for b in ('leftHand', 'rightHand', 'leftFoot', 'rightFoot') for k in range(len(CT.get(b, [])))]
PI = {q: j for j, q in enumerate(PK)}; NP = len(PK)
TG0 = {q: TG[q].copy() for q in PK}
KK = {}
for b in ('leftHand', 'rightHand', 'leftFoot', 'rightFoot'):
    KK[b] = np.array([cw(b, i)[1] if cw(b, i)[1] is not None else -1 for i in range(NF)])
LOCKW = {b: np.array([1.0 if any(a <= i <= e for a, e in CT.get(b, [])) else 0.0 for i in range(NF)]) for b in ('leftHand', 'rightHand')}
# load-window profile (from AF4/AF2 footage): touch-down -> body still leaning along the rotation, arm slanted (shoulder trails the hand);
# load peak -> shoulder stacked over the wrist; push-off -> shoulder shrugs through, slightly past the hand.
LAND = float(os.environ.get('LAND', 0.09)); PUSH = float(os.environ.get('PUSH', 0.02)); SVE = float(os.environ.get('SVE', 0.025))
VOFF = {}; VSIG = {}
for b in ('leftHand', 'rightHand'):
    off = np.zeros((NF, 3)); sig = np.full(NF, 1e9); sh = P1[b.replace('Hand', 'UpperArm')]
    k_ = np.exp(-0.5 * (np.arange(-12, 13) / 5) ** 2); k_ /= k_.sum()
    vel = np.gradient(sh, axis=0); vel = np.stack([np.convolve(np.pad(vel[:, j], 12, mode='edge'), k_, 'valid') for j in range(3)], 1); vel[:, 1] = 0
    for a, e in CT.get(b, []):
        n = e - a; rl = max(4, min(0.3 * n, 15)); rp = max(4, min(0.3 * n, 12))
        for i in range(a, e + 1):
            t = vel[i] / max(1e-6, np.linalg.norm(vel[i])); ul = (i - a) / rl; up = (e - i) / rp
            if ul < 1: f_ = -LAND * (1 - sstep(ul)); s_ = SV + (SVE - SV) * (1 - sstep(ul))
            elif up < 1: f_ = PUSH * (1 - sstep(up)); s_ = SV + (SVE - SV) * (1 - sstep(up))
            else: f_ = 0.0; s_ = SV
            if b == 'rightHand' and a < T0[0]:   # entry (S2): the hand lands while the right foot still drives; the arm leans until the Power Kick lifts the hips over it
                fe = CT['rightFoot'][0][1] + 10
                if i < fe: f_ = 0.0; s_ = 0.15
                elif i < fe + 14: f_ = 0.0; s_ = SV + (0.15 - SV) * (1 - sstep((i - fe) / 14))
            if b == 'leftHand' and a >= T0[3] and i >= CT['leftFoot'][0][0] - 8:   # exit: once the left foot takes the weight the arm may lean as the body stands up
                f_ = 0.0; s_ = max(s_, SV + (0.08 - SV) * sstep((i - CT['leftFoot'][0][0] + 8) / 8))
            off[i] = t * f_; sig[i] = s_
    VOFF[b] = off; VSIG[b] = sig
def htarg(pv, b):
    kk = KK[b]; arr = np.zeros((NF, 3)); m_ = kk >= 0
    for k in set(kk[m_].tolist()):
        q = (b, k); sel = kk == k; arr[sel, 1] = TG0[q][1]; arr[sel, 0] = pv[PI[q], 0]; arr[sel, 2] = pv[PI[q], 1]
    return arr
def res(x):
    d = x[:NF * 3].reshape(NF, 3); pv = x[NF * 3:].reshape(NP, 2); out = []
    for sd in ('left', 'right'):
        T = htarg(pv, sd + 'Hand'); S = P1[sd + 'UpperArm'] + d; dist = np.linalg.norm(S - T, axis=1); w = CWA[sd + 'Hand']
        out.append(np.where(w > 0.999, (dist - LT) / float(os.environ.get('SL', 0.0006)), w * np.maximum(0, dist - LT) / 0.003))
        Hf = P1[sd + 'Hand'] + d; wh_ = sstep(np.minimum(1.0, w * HW_F))[:, None]; Tr = Hf + (T - Hf) * wh_; Tr[:, 1] = Hf[:, 1] + (T[:, 1] - Hf[:, 1]) * w
        dr = np.linalg.norm(S - Tr, axis=1)   # touch-down / push-off ramps: the hand's ramp path stays at straight-arm reach (the shoulder shrugs / rises, no elbow bend)
        out.append(np.where((w > 0) & (w <= 0.999), np.maximum(0, 0.9965 * (L_UA + L_FA) - dr) / 0.003, 0.0))
        lw = LOCKW[sd + 'Hand'] * VSC[0]; vo = VOFF[sd + 'Hand']; vs = VSIG[sd + 'Hand']; out.append(lw * (S[:, 0] - T[:, 0] - vo[:, 0]) / vs); out.append(lw * (S[:, 2] - T[:, 2] - vo[:, 2]) / vs)
        Tf = htarg(pv, sd + 'Foot'); Hh = P1[sd + 'Thigh'] + d; dl = np.linalg.norm(Hh - Tf, axis=1); w = CWA[sd + 'Foot']
        out.append(np.where(w > 0.999, (dl - 0.995 * (L_TH + L_SH)) / 0.005, w * np.maximum(0, dl - LL) / 0.003))
    ch = CM[:, [0, 2]] + d[:, [0, 2]]; out.append((wc[:, None] * (ch - CTG) / WCOM).T)
    a = np.zeros((NF, 3)); a[1:-1] = d[2:] - 2 * d[1:-1] + d[:-2]; out.append((a / SM).T)
    v = np.zeros((NF, 3)); v[1:] = d[1:] - d[:-1]; out.append((v / VM).T)
    out.append((d / MG).T)
    for it in FLOOR:
        p, cl = it[0], it[1]; wf = it[2] if len(it) > 2 else 1.0
        out.append(wf * np.maximum(0, cl - (p[:, 1] + d[:, 1])) / 0.004)
    r1 = np.concatenate([np.atleast_2d(o).reshape(-1, NF) for o in out], 0).T.reshape(-1)
    pr = [(pv[PI[q]] - TG0[q][[0, 2]]) / ((float(os.environ.get('XS', 0.002)) if q == RINGK[-1] else 0.25) if 'Hand' in q[0] else (float(os.environ.get('LFS', 0.005)) if q == ('leftFoot', 0) else (float(os.environ.get('RFS', 0.02)) if q == ('rightFoot', 0) else float(os.environ.get('RF1', 0.15))))) for q in PK]
    pr += [np.atleast_1d((np.linalg.norm(pv[PI[q]]) - RH) / (RSIG if q in lapk else float(os.environ.get('RSX', 0.04)))) for q in RINGK]
    return np.concatenate([r1, np.concatenate(pr)])
x0 = np.concatenate([np.zeros(NF * 3), np.array([TG0[q][[0, 2]] for q in PK]).reshape(-1)])
RSIG = float(os.environ.get('RSIG', 0.10)); RINGK = lapk + [('leftHand', len(CT['leftHand']) - 1)]
VSC = [1.0]
m = (res(x0).size - NP * 2 - len(RINGK)) // NF
Sp = lil_matrix((NF * m + NP * 2 + len(RINGK), NF * 3 + NP * 2), dtype=int)
for i in range(NF):
    Sp[i * m:(i + 1) * m, max(0, i - 1) * 3:min(NF, i + 2) * 3] = 1
    for b in ('leftHand', 'rightHand', 'leftFoot', 'rightFoot'):
        k = KK[b][i]
        if k >= 0: j = PI[(b, k)]; Sp[i * m:(i + 1) * m, NF * 3 + 2 * j:NF * 3 + 2 * j + 2] = 1
for j in range(NP): Sp[NF * m + 2 * j:NF * m + 2 * j + 2, NF * 3 + 2 * j:NF * 3 + 2 * j + 2] = 1
for jj, q in enumerate(RINGK): Sp[NF * m + NP * 2 + jj, NF * 3 + 2 * PI[q]:NF * 3 + 2 * PI[q] + 2] = 1
VSC = [0.0]; xc = x0
for vsc in [float(v) for v in os.environ.get('CONT', '0,0.2,1').split(',')]:   # continuation: r8 solution first, then the stacked-arm terms faded in
    VSC[0] = vsc; sol = least_squares(res, xc, jac_sparsity=Sp.tocsr(), method='trf', x_scale='jac', max_nfev=int(os.environ.get('NFEV', 100)), verbose=0); xc = sol.x
    print('  continuation %.2f cost %.1f' % (vsc, sol.cost), file=sys.stderr)
DL = sol.x[:NF * 3].reshape(NF, 3); PV = sol.x[NF * 3:].reshape(NP, 2)
for q in PK:
    TG[q][[0, 2]] = PV[PI[q]]
    print('plant %s %d moved %.3f m -> r %.3f ang %.0f' % (q[0], q[1], np.linalg.norm(PV[PI[q]] - TG0[q][[0, 2]]), np.linalg.norm(PV[PI[q]]), math.degrees(math.atan2(PV[PI[q]][1], PV[PI[q]][0]))), file=sys.stderr)
print('root offset solve: cost %.1f, |offset| max %.3f m mean %.3f' % (sol.cost, np.abs(DL).max(), np.linalg.norm(DL, axis=1).mean()), file=sys.stderr)
root = root + DL
# ---------- palm direction per plant: fingers out (radially away from the circle centre), anatomy may turn it by <= 35 deg ----------
def hdv(phi): return np.array([math.cos(math.radians(phi)), 0, math.sin(math.radians(phi))])
def fk1(i, loc):
    Wd = {'pelvis': loc['pelvis']}; Pd = {'pelvis': root[i].copy()}
    for b in J[1:]:
        p = PAR[b]; Pd[b] = Pd[p] + Wd[p] @ LP[b]; Wd[b] = Wd[p] @ loc[b]
    return Wd, Pd
def two_bone(Wd, Pd, rb, mb, eb, T, l1, l2):
    S = Pd[rb]; E = Pd[mb]; d_ = T - S; dl = np.linalg.norm(d_); dn = d_ / dl; dl = min(dl, (l1 + l2) * 0.9995)
    pole = E - S - dn * ((E - S) @ dn)
    fb = Wd[rb] @ (-Z3 if 'Arm' in rb else Z3); fb = fb - dn * (fb @ dn)
    if np.linalg.norm(pole) < 0.03 and np.linalg.norm(fb) > 1e-3: pole = nrm(pole + 0.03 * nrm(fb) * (1 - np.linalg.norm(pole) / 0.03))
    pole = nrm(pole) if np.linalg.norm(pole) > 1e-6 else nrm(np.cross(dn, X3))
    ca = (l1 * l1 + dl * dl - l2 * l2) / (2 * l1 * dl); a_ = math.acos(max(-1, min(1, ca)))
    E2 = S + (dn * math.cos(a_) + pole * math.sin(a_)) * l1; H2 = S + dn * dl
    R1 = swing(E - S, E2 - S); R2 = swing(R1 @ (Pd[eb] - E), H2 - E2)
    return R1 @ Wd[rb], R2 @ R1 @ Wd[mb]
def setw(loc, Wd, b, Wb): loc[b] = Wd[PAR[b]].T @ Wb
def ramp_t(p, tgt, w, lift, f=2.5):
    wh = float(sstep(min(1.0, w * f))); T = p + (tgt - p) * wh; T[1] = p[1] + (tgt[1] - p[1]) * w; return T
PREV = {}; LKNOW = {}
def ik_arm(i, loc, sd, tgt, w=1.0):
    Wd, Pd = fk1(i, loc); c = sd + 'Hand'; T = ramp_t(Pd[c], tgt, w, 0.10, HW_F) if w < 0.999 else tgt
    if w < 0.999:   # ramps: keep the arm locked straight (the hand peels off / reaches in on a straight arm, the shoulder carries it)
        S_ = Pd[sd + 'UpperArm']; Lr = 0.996 * (L_UA + L_FA); dv_ = T - S_; dn_ = np.linalg.norm(dv_)
        if dn_ < Lr:
            T = S_ + dv_ / dn_ * Lr
            if T[1] < HAND_Y:
                hz = np.array([T[0] - S_[0], 0, T[2] - S_[2]]); hr = math.sqrt(max(0.0, Lr * Lr - (S_[1] - HAND_Y) ** 2))
                T = np.array([S_[0], HAND_Y, S_[2]]) + (hz / max(1e-6, np.linalg.norm(hz))) * hr
    if os.environ.get('SKATE') == '1' and PREV.get(sd) is not None and PREV[sd][0] == i - 1 and T[1] < 0.08 and not LKNOW.get(sd, False):   # a hand near the floor never skates: cap its ground speed
        dxz = T[[0, 2]] - PREV[sd][1][[0, 2]]; nd = np.linalg.norm(dxz); cap = 0.24 / FPS
        if nd > cap: T = T.copy(); T[[0, 2]] = PREV[sd][1][[0, 2]] + dxz / nd * cap
    PREV[sd] = (i, T.copy())
    W1_, W2_ = two_bone(Wd, Pd, sd + 'UpperArm', sd + 'Forearm', c, T, L_UA, L_FA)
    setw(loc, Wd, sd + 'UpperArm', W1_); Wd, Pd = fk1(i, loc); setw(loc, Wd, sd + 'Forearm', W2_); return fk1(i, loc)
BG = np.arange(-90, 90.1, 10.0); GG = np.arange(-120, 120.1, 10.0)
def over(v, s): return np.maximum(0.0, np.abs(v) - s)
def node_cost(Wd, Pd, sd, sg, Hw, wh, br=0.0):
    hw, pr, ht, wr, disp, U, Fm = metrics(Wd['torso'], sg, Pd[sd + 'UpperArm'], Pd[sd + 'Forearm'], Pd[sd + 'Hand'], Wd[sd + 'UpperArm'], Wd[sd + 'Forearm'], Hw, BG + br, GG)
    return over(hw, 70) ** 2 + over(pr, 70) ** 2 + over(wh * ht, 60) ** 2 + 20 * (disp[:, None] / 0.03) ** 2 + 0.3 * (np.abs(BG)[:, None] / 30) ** 2 + 0.3 * (np.abs(GG)[None, :] / 30) ** 2
FING = {}; DEV = float(os.environ.get('DEV', 40))
for bnm in ('leftHand', 'rightHand'):
    sd = bnm[:-4]; sg = 1 if sd == 'left' else -1
    for k, (a, e) in enumerate(CT[bnm]):
        tg = TG[(bnm, k)]; out_ang = math.degrees(math.atan2(tg[2], tg[0]))
        idx = [int(round(a + u * (e - a))) for u in np.linspace(0, 1, 5)]
        states = []
        for i in idx:
            loc = {bb: LOC[bb][i].copy() for bb in J}; states.append(ik_arm(i, loc, sd, tg))
        best = None
        dmax = 5 if (bnm, k) in lapk else DEV
        for dv in np.arange(-dmax, dmax + 1, 5):
            for piv in (np.arange(-30, 31, 10) if e - a > 60 else [0]):
                cst = 2.0 * (dv / 20) ** 2 + 1.0 * (piv / 15) ** 2
                for j, (Wd, Pd) in enumerate(states):
                    Wfl = aim(sg * X3, -Y3, hdv(out_ang + dv + piv * (j / 4 - 0.5)), -Y3)
                    cst += float(node_cost(Wd, Pd, sd, sg, Wfl, 1.0).min()) / 5
                    fa = nrm(Pd[sd + 'Hand'] - Pd[sd + 'Forearm']); wr = math.degrees(math.acos(max(-1, min(1, fa @ (Wfl @ (sg * X3))))))
                    cst += 4.0 * max(0.0, wr - 88) ** 2 / 25
                if best is None or cst < best[0]: best = (cst, dv, piv)
        FING[(bnm, k)] = (out_ang + best[1], best[2], a, e)
        print('palm', bnm, k, 'outward %.0f, chosen dev %+d pivot %+d cost %.1f' % (out_ang, best[1], best[2], best[0]), file=sys.stderr)
def fing_at(key, i):
    phi, piv, a, e = FING[key]; u = min(1.0, max(0.0, (i - a) / max(1, e - a))); return hdv(phi + piv * (u - 0.5))
# ---------- pass 1: contact IK ----------
LOCS = []; HW = {'left': [], 'right': []}; WH = {'left': np.zeros(NF), 'right': np.zeros(NF)}; LK = []
for i in range(NF):
    loc = {b: LOC[b][i].copy() for b in J}; Wd, Pd = fk1(i, loc); lk = [False, False]
    for sd, sg in (('left', 1), ('right', -1)):
        c = sd + 'Foot'; w, k = cw(c, i)
        if w > 0:
            T = ramp_t(Pd[c], TG[(c, k)], w, 0.08, float(os.environ.get('TF', 1.2)) if (c, k) == ('rightFoot', 1) else 2.5) if w < 0.999 else TG[(c, k)]
            W1_, W2_ = two_bone(Wd, Pd, sd + 'Thigh', sd + 'Shin', c, T, L_TH, L_SH); setw(loc, Wd, sd + 'Thigh', W1_); Wd, Pd = fk1(i, loc)
            setw(loc, Wd, sd + 'Shin', W2_); Wd, Pd = fk1(i, loc)
            toe = Wd[c] @ Z3; th = np.array([toe[0], 0, toe[2]]); th = nrm(th) if np.linalg.norm(th) > 1e-3 else toe
            Wf = aim(Z3, -Y3, nrm(toe + w * (th - toe)), nrm(Wd[c] @ -Y3 + w * (-Y3 - Wd[c] @ -Y3))); setw(loc, Wd, c, Wf); Wd, Pd = fk1(i, loc)
        c = sd + 'Hand'; w, k = cw(c, i)
        if w > 0:
            a_, e_ = CT[c][k]; LKNOW[sd] = bool(a_ <= i <= e_)
            Wd, Pd = ik_arm(i, loc, sd, TG[(c, k)], w)
            a_, e_ = CT[c][k]; lk[0 if sd == 'left' else 1] = bool(a_ <= i <= e_)
            Hw = aim(sg * X3, -Y3, fing_at((c, k), i), -Y3)
            wo = max(w, cw(c, i, 30)[0])
        else:   # within 0.25 s of a plant the palm already turns flat with the plant's finger direction (no fingertips into the floor)
            wo, ko = cw(c, i, 30)
            Hw = aim(sg * X3, -Y3, fing_at((c, ko), i), -Y3) if wo > 0 else None
        HW[sd].append(Hw); WH[sd][i] = wo
    LOCS.append(loc); LK.append(lk)
# ---------- pass 2: arm twist DP (airflare_r3) ----------
def bref(Wd, Pd, sd, sg):
    S, E, H = Pd[sd + 'UpperArm'], Pd[sd + 'Forearm'], Pd[sd + 'Hand']; ax = nrm(H - S)
    rr_ = np.linalg.norm((E - S) - ax * ((E - S) @ ax)); s_ = float(np.clip(1 - rr_ / 0.035, 0, 1))
    h0 = metrics(Wd['torso'], sg, S, E, H, Wd[sd + 'UpperArm'], Wd[sd + 'Forearm'], Wd[sd + 'Hand'], np.zeros(1), np.zeros(1))[0][0, 0]
    return s_, float(h0)
SOL = {}; BR = {}
for sd, sg in (('left', 1), ('right', -1)):
    nb, ng = len(BG), len(GG); INF = 1e18; brs = []
    for i in range(NF):
        Wd, Pd = fk1(i, LOCS[i]); s_, h0 = bref(Wd, Pd, sd, sg); brs.append(-s_ * h0)
    BR[sd] = np.array(brs); bp = []
    for i in range(NF):
        Wd, Pd = fk1(i, LOCS[i]); Hw = HW[sd][i]
        if Hw is None: Hw = Wd[sd + 'Forearm']
        nc = node_cost(Wd, Pd, sd, sg, Hw, WH[sd][i], BR[sd][i])
        if i == 0: cost = nc + 0.0; bp.append(None); continue
        best = np.full((nb, ng), INF); arg = np.zeros((nb, ng, 2), int)
        for db in (-1, 0, 1):
            for dg in (-1, 0, 1):
                sh = np.full((nb, ng), INF)
                sb = slice(max(0, db), nb + min(0, db)); tb_ = slice(max(0, -db), nb + min(0, -db))
                sg_ = slice(max(0, dg), ng + min(0, dg)); tg_ = slice(max(0, -dg), ng + min(0, -dg))
                sh[tb_, tg_] = cost[sb, sg_] + 0.4 * (abs(db) + abs(dg))
                mm = sh < best; best[mm] = sh[mm]; arg[mm] = (db, dg)
        cost = best + nc; bp.append(arg)
    kb, kg = np.unravel_index(np.argmin(cost), cost.shape); path = [None] * NF
    for i in range(NF - 1, -1, -1):
        path[i] = (kb, kg)
        if i > 0: db, dg = bp[i][kb, kg]; kb, kg = kb + db, kg + dg
    SOL[sd] = path; print('arm', sd, 'DP cost %.0f' % cost.min(), file=sys.stderr)
KSIG = 5; BT = {}; GT = {}
for sd in ('left', 'right'):
    bt_ = np.degrees(np.unwrap(np.radians([BR[sd][i] + BG[SOL[sd][i][0]] for i in range(NF)]))); gt_ = np.array([GG[SOL[sd][i][1]] for i in range(NF)])
    k_ = np.exp(-0.5 * (np.arange(-15, 16) / KSIG) ** 2); k_ /= k_.sum(); pad = lambda v: np.concatenate([v[:1].repeat(15), v, v[-1:].repeat(15)])
    BT[sd] = np.convolve(pad(bt_), k_, 'valid'); GT[sd] = np.convolve(pad(gt_), k_, 'valid')
frames = []; DU = {}
for i in range(NF):
    loc = LOCS[i]; Wd, Pd = fk1(i, loc)
    for sd, sg in (('left', 1), ('right', -1)):
        c = sd + 'Hand'; Hw = HW[sd][i]; Hrel = loc[c]
        _, _, _, _, _, U, Fm = metrics(Wd['torso'], sg, Pd[sd + 'UpperArm'], Pd[sd + 'Forearm'], Pd[c], Wd[sd + 'UpperArm'], Wd[sd + 'Forearm'], Wd[c], BT[sd][i:i + 1], GT[sd][i:i + 1])
        setw(loc, Wd, sd + 'UpperArm', U[0]); Wd, Pd = fk1(i, loc); setw(loc, Wd, sd + 'Forearm', Fm[0, 0]); Wd, Pd = fk1(i, loc)
        if Hw is not None: setw(loc, Wd, c, Slerp([0, 1], Rot.from_matrix(np.stack([Wd[sd + 'Forearm'], Hw])))([WH[sd][i]]).as_matrix()[0])
        else: loc[c] = Slerp([0, 1], Rot.from_matrix(np.stack([np.eye(3), Hrel])))([0.4]).as_matrix()[0]
        Wd, Pd = fk1(i, loc)
        if not LK[i][0 if sd == 'left' else 1]:   # free / ramping hand: fingertips never below the floor (pitch the fingers up about the wrist)
            for _ in range(3):
                fv = Wd[c] @ (sg * X3) * 0.17; tip = Pd[c] + fv
                if tip[1] >= 0.008: break
                ax = np.cross(fv, Y3); ax = ax / max(1e-9, np.linalg.norm(ax)); need = math.asin(max(-1, min(1, (0.008 - Pd[c][1]) / 0.17))) - math.asin(max(-1, min(1, fv[1] / 0.17)))
                Rq = Rot.from_rotvec(ax * -need).as_matrix()
                if (Rq @ fv)[1] < fv[1]: Rq = Rq.T
                setw(loc, Wd, c, Rq @ Wd[c]); Wd, Pd = fk1(i, loc)
    frames.append({'p': [round(float(v), 5) for v in Pd['pelvis']], 'q': {b: [round(float(v), 6) for v in m2q(loc[b])] for b in J}, 'lock': LK[i]})
    for b in J: DU.setdefault('P_' + b, []).append(Pd[b]); DU.setdefault('W_' + b, []).append(Wd[b])
np.savez_compressed(DUMP, fps=np.array(float(FPS)), **{k: np.array(v) for k, v in DU.items()})
pickle.dump({'CT': CT, 'TG': TG, 'FING': FING, 'NF': NF, 'T0': T0, 'NL': NL, 'F': F, 'cam': cam, 'RC': RC, 'RH': RH, 'CTG': CTG, 'wc': wc, 'NX': NX, 'ne': EV['ne']}, open(DUMP.replace('.npz', '_meta.pkl'), 'wb'))
json.dump({'frames': frames, 'cam': cam.tolist()}, open(OUT, 'w'))
print('frames', NF, file=sys.stderr)
