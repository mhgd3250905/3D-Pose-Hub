"""r8 assembly: per-clip fits -> laps (phase-normalised) -> rigid yaw alignment -> confidence-weighted fusion -> periodic canonical lap
-> timeline (AF4 entry + 3 canonical laps + AF4 exit) at 120 fps. Writes asm.npz + asm.json. Rules/export run after (rules.py, export.py)."""
import sys, json, math, pickle, numpy as np
sys.path.insert(0, '/workspace/work/af-r8/tools')
from scipy.spatial.transform import Rotation as Rot, Slerp
from scipy.interpolate import CubicSpline
from wt import fit_world, fk_seq, J, com, X3, Y3, Z3
from clips import CLIPS, laps

FPS = 120
NPH = 96   # phase samples per lap for fusion


def ry(th):
    c, s = math.cos(th), math.sin(th); return np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])


class Seq:
    def __init__(self, name):
        v = CLIPS[name]; self.name = name; self.F0 = v['F0']; self.slow = v['slow']; self.win = v['win']
        self.root, self.loc, self.B, self.o, d = fit_world(v['pkl'])
        self.N = len(self.root); self.t = np.arange(self.N, dtype=float)
        e = d['e']; w = pickle.load(open(v['pkl'].replace('B2.pkl', 'A.pkl'), 'rb'))
        # frame confidence: robust 2D error of the final fit over the well-observed points
        good = np.ones_like(e, bool)
        med = np.array([np.median(np.minimum(e[i], 80)) for i in range(self.N)])
        self.conf = np.exp(-(med / 14.0) ** 2)
        self.err = med
        self.cam = (np.zeros(3) - self.o) @ self.B.T
        q = {}
        for b in J:
            qq = Rot.from_matrix(self.loc[b]).as_quat()
            for i in range(1, self.N):
                if qq[i] @ qq[i - 1] < 0: qq[i] = -qq[i]
            q[b] = Slerp(self.t, Rot.from_quat(qq))
        self.sl = q; self.rs = CubicSpline(self.t, self.root)

    def at(self, f):
        """clip frame (float, clip numbering) -> root (n,3), loc dict (n,3,3)"""
        x = np.clip(np.atleast_1d(np.asarray(f, float)) - self.F0, 0, self.N - 1)
        return self.rs(x), {b: self.sl[b](x).as_matrix() for b in J}, np.interp(x, self.t, self.conf)


def transform(root, loc, th, t):
    R = ry(th); loc = dict(loc); loc['pelvis'] = np.einsum('ij,njk->nik', R, loc['pelvis'])
    r = root @ R.T; r[:, 0] += t[0]; r[:, 2] += t[1]; return r, loc


def keypts(root, loc):
    W, P = fk_seq(root, loc)
    return np.stack([P[b] for b in ('pelvis', 'neck', 'leftHand', 'rightHand', 'leftFoot', 'rightFoot', 'leftShin', 'rightShin')], 1)


def procrustes(A, Bq, w):
    """2D (x,z) weighted rigid fit: find yaw th, t with ry(th)@a + t ~ b. A,Bq (n,3), w (n,)"""
    a = A[:, [0, 2]]; b = Bq[:, [0, 2]]; w = w / w.sum(); ma = (w[:, None] * a).sum(0); mb = (w[:, None] * b).sum(0)
    a0 = a - ma; b0 = b - mb
    # x' = c x + s z ; z' = -s x + c z
    num = (w * (a0[:, 1] * b0[:, 0] - a0[:, 0] * b0[:, 1])).sum(); den = (w * (a0[:, 0] * b0[:, 0] + a0[:, 1] * b0[:, 1])).sum()
    th = math.atan2(num, den); R = ry(th)
    t = mb - (R @ np.array([ma[0], 0, ma[1]]))[[0, 2]]
    return th, t


def lap_frames(ev, F):
    """phase grid -> clip frames by piecewise-linear warp of the lap events onto the mean event fractions F"""
    ph = np.linspace(0, 1, NPH); return np.interp(ph, F, np.array(ev, float))


if __name__ == '__main__':
    import os; S = {c: Seq(c) for c in CLIPS if c not in os.environ.get('SKIP', '').split(',')}
    LAPS = [(c, k, ev) for c in S for k, ev in enumerate(laps(S[c].win))]
    fr = np.array([[(e[i] - e[0]) / (e[4] - e[0]) for i in range(5)] for _, _, e in LAPS])
    F = fr.mean(0); F[0], F[4] = 0, 1
    print('event fractions Ld/Ru/Lu/Rc/Ld\':', np.round(F, 3), file=sys.stderr)
    rt = [(e[4] - e[0]) / 30.0 / S[c].slow for c, _, e in LAPS]
    print('lap seconds per clip:', {c: [round((e[4] - e[0]) / 30 / S[c].slow, 3) for cc, _, e in LAPS if cc == c] for c in S}, file=sys.stderr)
    # reference lap = AF4 lap 2 (index 1)
    ref = [l for l in LAPS if l[0] == 'AF4' and l[1] == 1][0]
    rr, rl, _ = S['AF4'].at(lap_frames(ref[2], F)); KR = keypts(rr, rl)
    WK = np.array([1, 1, 3, 3, 1, 1, .5, .5])
    AL = {}
    for c, k, ev in LAPS:
        r, l, cf = S[c].at(lap_frames(ev, F)); K = keypts(r, l)
        th, t = procrustes(K.reshape(-1, 3), KR.reshape(-1, 3), np.tile(WK, NPH))
        r2, l2 = transform(r, l, th, t); K2 = keypts(r2, l2)
        res = np.sqrt(((K2 - KR)[:, :, [0, 2]] ** 2).sum(-1).mean())
        AL[(c, k)] = (th, t, r2, l2, cf, res)
        print('lap', c, k, ev, 'yaw %.0f deg t %s rms to ref %.3f m conf %.2f' % (math.degrees(th), np.round(t, 2), res, cf.mean()), file=sys.stderr)
    # fusion: confidence-weighted robust mean per joint and phase (IRLS on the angular distance to the running mean, start = reference
    # lap AF4 lap 2): at each phase the higher-confidence laps that agree dominate, outlier laps (flips, mis-fits) drop out
    CW = {'AF4': 1.0, 'AF5': 0.8, 'AF2': 1.2}
    keys = list(AL)
    base = {k: AL[k][4] * CW[k[0]] * math.exp(-(AL[k][5] / 0.35) ** 2) for k in keys}
    def qarr(k, b):
        return Rot.from_matrix(AL[k][3][b]).as_quat()
    root = AL[ref[0:2]][2].copy(); loc = {b: AL[ref[0:2]][3][b].copy() for b in J}
    LIMBW = {}
    for it in range(4):
        # per-lap agreement from the big segments (thighs, shins, pelvis, torso, upper arms), shared by all joints of that lap
        agree = {}
        for k in keys:
            ds = []
            Wk, Pk = fk_seq(AL[k][2], AL[k][3]); Wm, Pm = fk_seq(root, loc)
            for bb in ('pelvis', 'torso', 'leftThigh', 'rightThigh', 'leftShin', 'rightShin', 'leftUpperArm', 'rightUpperArm'):
                R_ = np.einsum('nji,njk->nik', Wm[bb], Wk[bb]); ds.append(np.degrees(np.linalg.norm(Rot.from_matrix(R_).as_rotvec(), axis=1)))
            d = np.mean(ds, 0); d = np.convolve(np.pad(d, 4, mode='wrap'), np.ones(9) / 9, 'valid')
            agree[k] = np.exp(-(d / 35.0) ** 2)
        wts = {k: base[k] * agree[k] + 1e-6 for k in keys}
        Wsum = sum(wts[k] for k in keys)
        root = sum(wts[k][:, None] * AL[k][2] for k in keys) / Wsum[:, None]
        for b in J:
            acc = np.zeros((NPH, 4)); q0 = Rot.from_matrix(loc[b]).as_quat()
            for k in keys:
                q = qarr(k, b); q = q * np.sign((q * q0).sum(1))[:, None]; acc += wts[k][:, None] * q
            loc[b] = Rot.from_quat(acc / np.linalg.norm(acc, axis=1)[:, None]).as_matrix()
        print('IRLS', it, 'mean weights', {('%s%d' % k): round(float(wts[k].mean()), 3) for k in keys}, file=sys.stderr)
    # light phase smoothing (Gaussian, sigma 1.2 samples, ends clamped) against residual weight switching
    ker = np.exp(-0.5 * (np.arange(-4, 5) / 1.2) ** 2); ker /= ker.sum()
    def sm(v): return np.stack([np.convolve(np.pad(v[:, j], 4, mode='edge'), ker, 'valid') for j in range(v.shape[1])], 1)
    root = sm(root)
    for b in J:
        q = Rot.from_matrix(loc[b]).as_quat()
        for i in range(1, NPH):
            if q[i] @ q[i - 1] < 0: q[i] = -q[i]
        q = sm(q); loc[b] = Rot.from_quat(q / np.linalg.norm(q, axis=1)[:, None]).as_matrix()
    # period transform G (lap k placement -> lap k+1 placement) from consecutive laps of the same clip
    ths, ts = [], []
    for c in S:
        ks = sorted(k for cc, k in AL if cc == c)
        for k in ks[:-1]:
            if k + 1 not in ks: continue
            thk, tk = AL[(c, k)][:2]; thn, tn = AL[(c, k + 1)][:2]
            # x_ref = A_k x  for lap k ; next lap in ref placement of lap k: A_k x ; in its own aligned frame: A_{k+1} x  -> G = A_k A_{k+1}^-1
            dth = thk - thn; Rk = ry(thk); Rn = ry(thn)
            tvec = np.array([tk[0], 0, tk[1]]) - Rk @ Rn.T @ np.array([tn[0], 0, tn[1]])
            ths.append(dth); ts.append(tvec[[0, 2]])
    ths = np.array(ths); Dth = math.atan2(np.sin(ths).mean(), np.cos(ths).mean()); tG = np.mean(ts, 0)
    print('period yaw per lap: %.1f deg (samples %s)' % (math.degrees(Dth), np.round(np.degrees((ths + np.pi) % (2 * np.pi) - np.pi), 0)), file=sys.stderr)
    RG = ry(Dth); A2 = (np.eye(3) - RG)[[0, 2]][:, [0, 2]]; cfix = np.linalg.solve(A2, tG)
    print('rotation centre (ref frame) %s, residual drift dropped' % np.round(cfix, 3), file=sys.stderr)
    def G(r, l, n=1):
        th = Dth * n; R = ry(th); c3 = np.array([cfix[0], 0, cfix[1]]); r2 = (r - c3) @ R.T + c3
        l2 = dict(l); l2['pelvis'] = np.einsum('ij,njk->nik', R, l['pelvis']); return r2, l2
    # periodic closure: C(1) must equal G C(0)
    g0r, g0l = G(root[:1], {b: loc[b][:1] for b in J})
    er = g0r[0] - root[-1]; ph = np.linspace(0, 1, NPH)
    print('closure gap root %.3f m' % np.linalg.norm(er), file=sys.stderr)
    root = root + ph[:, None] * er[None]
    for b in J:
        e = Rot.from_matrix(g0l[b][0] @ loc[b][-1].T).as_rotvec(); print('closure gap', b, '%.1f deg' % math.degrees(np.linalg.norm(e)), file=sys.stderr) if b in ('pelvis', 'torso', 'leftThigh', 'rightThigh') else None
        loc[b] = Rot.from_rotvec(ph[:, None] * e[None]).as_matrix() @ loc[b]
    pickle.dump({'F': F, 'root': root, 'loc': loc, 'Dth': Dth, 'cfix': cfix, 'ref': ref, 'AL': {k: v[:2] for k, v in AL.items()},
                 'wts': {k: float(v.mean()) for k, v in wts.items()}, 'wph': {k: v for k, v in wts.items()}, 'res': {k: v[5] for k, v in AL.items()}}, open('canon.pkl', 'wb'))
    print('canonical lap saved', file=sys.stderr)
