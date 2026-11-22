"""r30 = r29 + stand / cross-step legs straightened (f0..F1, tapered out by F2).
Cause: the rig's legs are ~20% longer relative to the torso than the performer's (leg/torso 1.82 vs GVHMR 1.49), so a fit that
matches the torso in the clipA view has to fold the knees toward the camera (side view = half squat, knee 60-117 deg while
GVHMR's own 3D gives 25-45 deg and a ~12 cm higher pelvis).
Fix: per frame raise the root by dh (pelvis world rotation and every upper-body local rotation unchanged), then two-bone IK
each leg back onto its r29 ankle point with its r29 knee plane; foot world rotation kept (no sole flip). dh is the lift that brings
the planted legs' knee bend to the GVHMR target (side-mapped, mirror), limited so no leg goes past 0.99 reach, smoothed, tapered.
Frames outside [0, F2] are byte-identical to r29.
python make_r30.py <r29.json> <out.json> [F1 F2]"""
import json, sys, os, copy
import numpy as np
from scipy.spatial.transform import Rotation as Rot
from scipy.ndimage import gaussian_filter1d
sys.path.insert(0, os.path.dirname(__file__))
from fk import fk_q, quats, J, PAR, LP

SRC, OUT = sys.argv[1], sys.argv[2]
F1, F2 = (int(sys.argv[3]), int(sys.argv[4])) if len(sys.argv) > 4 else (200, 236)
KP3 = 'E:/AII-3D/3D-Pose-Hub-worktrees/ref-2000-video/ref/2000-video/clipA01/precision/kp3d'
a = json.load(open(SRC, encoding='utf8')); F = a['frames']; N = len(F)
G = copy.deepcopy(F)
Q = quats(F); root = np.array([fr['p'] for fr in F]); P, W = fk_q(Q, root)
L1 = np.linalg.norm(LP['leftShin']); L2 = np.linalg.norm(LP['leftFoot'])
nrm = lambda v: v / np.linalg.norm(v)
def kneeang(d):   # knee bend (0 = straight) for hip-ankle distance d
    c = (L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2); return 180 - np.degrees(np.arccos(np.clip(c, -1, 1)))
def dist_for(th):
    return np.sqrt(L1 * L1 + L2 * L2 + 2 * L1 * L2 * np.cos(np.radians(th)))

# ---- GVHMR knee target per anim frame (mirror: our left = performer right) ----
def gv_knee(af):
    d = json.load(open(f'{KP3}/{af:05d}.json')); G_ = dict(zip(d['joint_order'], map(np.array, d['world_xyz_model_m'])))
    k = {}
    for s in ('left', 'right'):
        u = G_[s + '_hip'] - G_[s + '_knee']; v = G_[s + '_ankle'] - G_[s + '_knee']
        k[s] = 180 - np.degrees(np.arccos(u @ v / np.linalg.norm(u) / np.linalg.norm(v)))
    return {'left': k['right'], 'right': k['left']}
afs = np.arange(384, 445); ff = (afs - 384) * 1200 / 299.7
gk = {s: np.interp(np.arange(N), ff, gaussian_filter1d([gv_knee(x)[s] for x in afs], 1.5)) for s in ('left', 'right')}

# ---- lift per frame ----
FL = 0.0855   # planted ankle height (r22/r29 lock rule)
dh = np.zeros(N); info = []
for f in range(0, F2 + 1):
    need, cap = [], []
    for s in ('left', 'right'):
        hip, ank = P[s + 'Thigh'][f], P[s + 'Foot'][f]
        # largest lift keeping reach <= 0.99
        dx = ank - hip; h = dx[[0, 2]]; lim = np.sqrt(max(0.0, (0.99 * (L1 + L2)) ** 2 - h @ h)) - (-dx[1])
        cap.append(lim)
        if ank[1] < FL + 0.02:   # planted: lift that reaches the target bend (never bend more than r29)
            th = max(15.0, min(gk[s][f], kneeang(np.linalg.norm(dx))))
            need.append(np.sqrt(max(0.0, dist_for(th) ** 2 - h @ h)) - (-dx[1]))
    dh[f] = max(0.0, min(min(need) if need else 0.0, min(cap)))
raw = dh.copy()
dh[:F2 + 1] = gaussian_filter1d(dh[:F2 + 1], 10, mode='nearest')
# never exceed the per-frame reach cap after smoothing
capv = np.array([min(np.sqrt(max(0.0, (0.99 * (L1 + L2)) ** 2 - ((P[s + 'Foot'][f] - P[s + 'Thigh'][f])[[0, 2]] ** 2).sum())) + (P[s + 'Foot'][f] - P[s + 'Thigh'][f])[1] for s in ('left', 'right')) for f in range(N)])
dh = np.minimum(dh, np.maximum(capv, 0))
u = np.clip((np.arange(N) - F1) / (F2 - F1), 0, 1); w = 1 - u * u * (3 - 2 * u); dh *= w; dh[F2 + 1:] = 0

# ---- apply ----
q6 = lambda M: [round(float(v), 6) for v in Rot.from_matrix(M).as_quat()]
def swing(a_, b_):
    a_, b_ = nrm(a_), nrm(b_); ax = np.cross(a_, b_); s = np.linalg.norm(ax)
    return np.eye(3) if s < 1e-12 else Rot.from_rotvec(ax / s * np.arctan2(s, a_ @ b_)).as_matrix()
changed = []
for f in range(0, F2 + 1):
    if dh[f] < 1e-5: continue
    fr = G[f]; fr['p'] = [round(float(fr['p'][0]), 5), round(float(fr['p'][1] + dh[f]), 5), round(float(fr['p'][2]), 5)]
    for s in ('left', 'right'):
        Wp = W['pelvis'][f]; hip = P[s + 'Thigh'][f] + np.array([0, dh[f], 0]); T = P[s + 'Foot'][f]; K0 = P[s + 'Shin'][f]
        dv = T - hip; dl = min(np.linalg.norm(dv), (L1 + L2) * 0.9995); dn = nrm(dv)
        # keep r29's knee plane: pole = r29 knee offset from its own hip->ankle line
        h0 = P[s + 'Thigh'][f]; d0 = nrm(T - h0); pole = (K0 - h0) - d0 * ((K0 - h0) @ d0)
        pole = pole - dn * (pole @ dn); pole = nrm(pole) if np.linalg.norm(pole) > 1e-6 else nrm(np.cross(dn, [1, 0, 0]))
        ca = np.clip((L1 * L1 + dl * dl - L2 * L2) / (2 * L1 * dl), -1, 1); al = np.arccos(ca)
        Kn = hip + (dn * np.cos(al) + pole * np.sin(al)) * L1
        # thigh: rotate r29 thigh world frame so its bone points at the new knee
        Wt0 = W[s + 'Thigh'][f]; Wt = swing(Wt0 @ LP[s + 'Shin'], Kn - hip) @ Wt0
        # remove any twist change about the bone: swing() is minimal, so twist is preserved
        Ws0 = W[s + 'Shin'][f]; Ws_pre = Wt @ (Wt0.T @ Ws0)            # shin carried with the thigh
        Ws = swing(Ws_pre @ LP[s + 'Foot'], T - Kn) @ Ws_pre
        fr['q'][s + 'Thigh'] = q6(Wp.T @ Wt); fr['q'][s + 'Shin'] = q6(Wt.T @ Ws)
        fr['q'][s + 'Foot'] = q6(Ws.T @ W[s + 'Foot'][f])          # foot keeps its r29 world rotation
    changed.append(f)
a['frames'] = G
a['name'] = a['name'].split(' r')[0] + ' r30' if ' r' in a['name'] else a['name'] + ' r30'
a['source'] = a['source'] + f'; r30: stand/cross-step f0-{F2} legs straightened toward GVHMR knee angles (root lifted, ankles/feet kept, upper body unchanged)'
json.dump(a, open(OUT, 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
print('changed frames', changed[0] if changed else None, '-', changed[-1] if changed else None, len(changed))
for f in range(0, F2 + 1, 12): print(f, 'dh %.3f raw %.3f' % (dh[f], raw[f]), 'gv L %.0f R %.0f' % (gk['left'][f], gk['right'][f]))
