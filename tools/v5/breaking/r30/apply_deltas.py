"""Apply knot deltas (fit_stand.py layout) to an anim at 120 fps, then re-lock planted feet onto the source anim's ankle points
(two-bone IK with the new knee plane) and restore their world foot rotation. Frames with zero delta are left byte-identical.
python apply_deltas.py <src.json> <deltas.npz> <out.json> <tag>"""
import json, sys, os, copy
import numpy as np
from scipy.interpolate import CubicSpline
from scipy.spatial.transform import Rotation as Rot
sys.path.insert(0, os.path.dirname(__file__))
from fk import fk_q, quats, J, PAR, LP

SRC, DN, OUT, TAG = sys.argv[1:5]
a = json.load(open(SRC, encoding='utf8')); F = a['frames']; F0 = copy.deepcopy(F)
Z = np.load(DN); x, KJ, BONES = Z['x'], Z['KJ'], list(Z['BONES'])
SPW = (0.5, 0.9, 1.6); rodr = lambda v: Rot.from_rotvec(v).as_matrix(); Q = lambda q: Rot.from_quat(q).as_matrix()
q6 = lambda M: [round(float(v), 6) for v in Rot.from_matrix(M).as_quat()]
nrm = lambda v: v / np.linalg.norm(v)
cs = CubicSpline(KJ, x, axis=0)
Q0 = quats(F0); R0 = np.array([fr['p'] for fr in F0]); P0, W0 = fk_q(Q0, R0)
touched = []
for i in range(KJ[0], KJ[-1] + 1):
    v = cs(i)
    if np.abs(v).max() < 1e-7: continue
    fr = F[i]; touched.append(i)
    fr['p'] = [round(float(c), 5) for c in np.array(fr['p']) + v[0:3]]
    fr['q']['pelvis'] = q6(rodr(v[3:6]) @ Q(fr['q']['pelvis']))
    for s, b in enumerate(('spineLower', 'spineUpper', 'torso')): fr['q'][b] = q6(Q(fr['q'][b]) @ rodr(v[6:9] * SPW[s] / 3))
    for m, b in enumerate(BONES): fr['q'][b] = q6(Q(fr['q'][b]) @ rodr(v[9 + 3 * m:12 + 3 * m]))
def fk1(fr):
    Qd = {j: np.array([fr['q'][j]]) for j in J}; P, W = fk_q(Qd, np.array([fr['p']])); return {k: v[0] for k, v in P.items()}, {k: v[0] for k, v in W.items()}
def swing(a_, b_):
    a_, b_ = nrm(a_), nrm(b_); ax = np.cross(a_, b_); s = np.linalg.norm(ax)
    return np.eye(3) if s < 1e-12 else rodr(ax / s * np.arctan2(s, a_ @ b_))
L1 = np.linalg.norm(LP['leftShin']); L2 = np.linalg.norm(LP['leftFoot'])
relock = 0
for i in touched:
    for s in ('left', 'right'):
        if P0[s + 'Foot'][i][1] >= 0.0855: continue
        P, W = fk1(F[i]); hip = P[s + 'Thigh']; T = P0[s + 'Foot'][i]; K = P[s + 'Shin']
        dv = T - hip; dl = min(np.linalg.norm(dv), (L1 + L2) * 0.9995); dn = nrm(dv)
        pole = (K - hip) - dn * ((K - hip) @ dn); pole = nrm(pole) if np.linalg.norm(pole) > 1e-6 else nrm(np.cross(dn, [1, 0, 0]))
        al = np.arccos(np.clip((L1 * L1 + dl * dl - L2 * L2) / (2 * L1 * dl), -1, 1)); Kn = hip + (dn * np.cos(al) + pole * np.sin(al)) * L1
        Wt = swing(W[s + 'Thigh'] @ LP[s + 'Shin'], Kn - hip) @ W[s + 'Thigh']
        Ws_pre = Wt @ (W[s + 'Thigh'].T @ W[s + 'Shin']); Ws = swing(Ws_pre @ LP[s + 'Foot'], T - Kn) @ Ws_pre
        F[i]['q'][s + 'Thigh'] = q6(W['pelvis'].T @ Wt); F[i]['q'][s + 'Shin'] = q6(Wt.T @ Ws)
        F[i]['q'][s + 'Foot'] = q6(Ws.T @ W0[s + 'Foot'][i]); relock += 1
a['name'] = (a['name'].rsplit(' r', 1)[0] if ' r' in a['name'] else a['name']) + ' ' + TAG
a['source'] = a['source'] + f'; {TAG}: stand/cross-step refit f{touched[0]}-{touched[-1]} (GVHMR posture priors, proportion-free 2D directions, planted feet kept)'
json.dump(a, open(OUT, 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
same = sum(1 for i in range(len(F)) if json.dumps(F[i]) == json.dumps(F0[i]))
print('touched', touched[0], '-', touched[-1], len(touched), 'relocked foot-frames', relock, 'unchanged frames', same, '/', len(F))
