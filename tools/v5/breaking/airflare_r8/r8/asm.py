"""timeline at 120 fps: AF4 entry (0-44) -> lap 1 (crossfade AF4 lap -> canonical) -> lap 2 (canonical) -> lap 3 (canonical -> AF4)
-> AF4 exit (137-153). Writes asm.pkl (root, loc, contacts, events, camera, circle centre)."""
import sys, math, pickle, numpy as np, os
sys.path.insert(0, '/workspace/work/af-r8/tools')
from scipy.spatial.transform import Rotation as Rot, Slerp
from build import Seq, ry, transform, NPH, lap_frames
from wt import J, fk_seq, com
from clips import CLIPS, laps
FPS = 120
C = pickle.load(open('canon.pkl', 'rb')); F = C['F']; Dth = C['Dth']; cfix = C['cfix']
S4 = Seq('AF4'); L4 = laps(S4.win)               # 3 laps of AF4
ph_grid = np.linspace(0, 1, NPH)
qC = {}
for b in J:
    q = Rot.from_matrix(C['loc'][b]).as_quat()
    for i in range(1, NPH):
        if q[i] @ q[i - 1] < 0: q[i] = -q[i]
    qC[b] = Slerp(ph_grid, Rot.from_quat(q))


def canon(ph, n):
    """canonical lap at phases ph, placed as final lap n (1..3); C is in the AF4-lap-2 placement = lap 2"""
    r = np.stack([np.interp(ph, ph_grid, C['root'][:, k]) for k in range(3)], 1); l = {b: qC[b](ph).as_matrix() for b in J}
    th = Dth * (n - 2); R = ry(th); c3 = np.array([cfix[0], 0, cfix[1]]); r = (r - c3) @ R.T + c3
    l['pelvis'] = np.einsum('ij,njk->nik', R, l['pelvis']); return r, l


def af4_lap(ph, k, n):
    """AF4 lap k (data) warped to phases ph, placed by its fusion alignment then moved to final lap n"""
    th, t = C['AL'][('AF4', k)]; r, l, _ = S4.at(np.interp(ph, F, np.array(L4[k], float)))
    r, l = transform(r, l, th, t); th2 = Dth * (n - 2); R = ry(th2); c3 = np.array([cfix[0], 0, cfix[1]])
    r = (r - c3) @ R.T + c3; l['pelvis'] = np.einsum('ij,njk->nik', R, l['pelvis']); return r, l


def af4_frames(f, k, n):
    """AF4 raw frames placed with lap k's transform into final lap n placement (entry: k=0,n=1; exit: k=2,n=3)"""
    th, t = C['AL'][('AF4', k)]; r, l, _ = S4.at(f); r, l = transform(r, l, th, t)
    th2 = Dth * (n - 2); R = ry(th2); c3 = np.array([cfix[0], 0, cfix[1]])
    r = (r - c3) @ R.T + c3; l['pelvis'] = np.einsum('ij,njk->nik', R, l['pelvis']); return r, l


def blend(a, b, w):
    r = a[0] * (1 - w)[:, None] + b[0] * w[:, None]; l = {}
    for bb in J:
        qa = Rot.from_matrix(a[1][bb]).as_quat(); qb = Rot.from_matrix(b[1][bb]).as_quat(); qb *= np.sign((qa * qb).sum(1))[:, None]
        q = qa * (1 - w)[:, None] + qb * w[:, None]; l[bb] = Rot.from_quat(q / np.linalg.norm(q, axis=1)[:, None]).as_matrix()
    return r, l


def offset(c, tgt, cur, w):
    """add the boundary mismatch (tgt - cur at one phase) to the canonical lap c with weight w(phase): rotations as relative
    rotations scaled by w (no quaternion nlerp between distant poses -> no flips), root as a vector"""
    r = c[0] + w[:, None] * (tgt[0][0] - cur[0][0])[None]; l = {}
    for bb in J:
        if bb == 'pelvis': D = tgt[1][bb][0] @ cur[1][bb][0].T; l[bb] = Rot.from_rotvec(w[:, None] * Rot.from_matrix(D).as_rotvec()[None]).as_matrix() @ c[1][bb]
        else: D = cur[1][bb][0].T @ tgt[1][bb][0]; l[bb] = c[1][bb] @ Rot.from_rotvec(w[:, None] * Rot.from_matrix(D).as_rotvec()[None]).as_matrix()
    return r, l


def sstep(x): x = np.clip(x, 0, 1); return x * x * (3 - 2 * x)


TL = float(os.environ.get('TLAP', np.mean([(e[4] - e[0]) / 30 for e in L4])))   # lap seconds = AF4 measured mean
NL = int(round(TL * FPS))
E0, E1 = 0, L4[0][0]                     # entry AF4 frames 0..44
X0, X1 = L4[2][4], 153                   # exit AF4 frames 137..153
ne = int(round((E1 - E0) / 30 * FPS)); nx = int(round((X1 - X0) / 30 * FPS))
segs = []
fe = E0 + np.arange(ne) / FPS * 30; segs.append(af4_frames(fe, 0, 1))
for n in (1, 2, 3):
    ph = np.arange(NL) / NL; c = canon(ph, n)
    if n == 1: c = offset(c, af4_lap(np.array([0.0]), 0, 1), canon(np.array([0.0]), 1), 1 - sstep(ph / 0.45))
    if n == 3: c = offset(c, af4_lap(np.array([1.0]), 2, 3), canon(np.array([1.0]), 3), sstep((ph - 0.55) / 0.45))
    segs.append(c)
fx = X0 + np.arange(nx + 1) / FPS * 30; segs.append(af4_frames(fx, 2, 3))
root = np.concatenate([s[0] for s in segs]); loc = {b: np.concatenate([s[1][b] for s in segs]) for b in J}
NF = len(root); T0 = [ne + (n - 1) * NL for n in (1, 2, 3, 4)]   # lap start frames, T0[3] = exit start
print('frames', NF, 'entry', ne, 'lap', NL, 'exit', nx + 1, 'lap starts', T0, file=sys.stderr)
# contact windows (final frames)
f120 = lambda f: int(round(f / 30 * FPS))
CT = {'rightHand': [(f120(18), ne)], 'leftHand': [], 'rightFoot': [(0, f120(21))], 'leftFoot': [(T0[3] + f120(142 - 137), NF - 1)]}
for n in range(3):
    s = T0[n]; CT['leftHand'].append((s, s + int(round(F[2] * NL))))
    rc = s + int(round(F[3] * NL)); ru = T0[n + 1] + int(round(F[1] * NL)) if n < 2 else T0[3]
    CT['rightHand'].append((rc, ru))
CT['leftHand'].append((T0[3], T0[3] + f120(144 - 137)))
EV = {'T0': T0, 'NL': NL, 'F': F.tolist(), 'ne': ne}
W, P = fk_seq(root, loc)
cam = S4.cam.copy()
th, t = C['AL'][('AF4', 0)]; R = ry(th); cam = R @ cam + np.array([t[0], 0, t[1]]); R2 = ry(-Dth); c3 = np.array([cfix[0], 0, cfix[1]]); cam = R2 @ (cam - c3) + c3
pickle.dump({'root': root, 'loc': loc, 'CT': CT, 'EV': EV, 'cam': cam, 'c': cfix, 'Dth': Dth}, open('asm.pkl', 'wb'))
for b, v in CT.items(): print(b, v, file=sys.stderr)
# quick continuity check: max per-frame jump of joints
jump = max(np.linalg.norm(np.diff(P[b], axis=0), axis=1).max() for b in J)
print('max joint step per frame %.3f m' % jump, file=sys.stderr)
