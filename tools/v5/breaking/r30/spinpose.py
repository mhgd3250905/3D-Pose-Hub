"""Shared pose builder for the r31 spin refit (fit_spin.py) and its 120 fps apply step (make_r31.py).
A delta vector v (23 values) changes: root position (0:3), pelvis world rotation (3:6), spine bend shared 0.5/0.9/1.6 (6:9),
neck (9:12), head (12:15), left / right upper arm (15:18 / 18:21) and left / right elbow flexion about the elbow hinge axis
(21 / 22). Thighs and hands keep their source world rotation; shins, feet and every other local rotation stay as in the source."""
import numpy as np
from scipy.spatial.transform import Rotation as Rot
from fk import J, PAR, LP

Q = lambda q: Rot.from_quat(q).as_matrix(); rodr = lambda v: Rot.from_rotvec(v).as_matrix()
nrm = lambda v: v / np.linalg.norm(v)
SPW = (0.5, 0.9, 1.6); NV = 23; SIDES = ('left', 'right'); SG = {'left': 1, 'right': -1}
KEEP_WORLD = ('leftThigh', 'rightThigh', 'leftHand', 'rightHand')

def fk_frame(fr):
    """(world rotations, positions, local rotations) of one anim frame"""
    loc = {b: Q(fr['q'][b]) for b in J}; Wd = {'pelvis': loc['pelvis']}; Pd = {'pelvis': np.array(fr['p'], float)}
    for b in J[1:]:
        p = PAR[b]; Pd[b] = Pd[p] + Wd[p] @ LP[b]; Wd[b] = Wd[p] @ loc[b]
    return Wd, Pd, loc
def hinge_axis(Rk, s):
    """elbow flexion axis in the upper-arm frame: rotating the forearm about it by +d only bends the elbow more"""
    u = nrm(LP[s + 'Forearm']); w = nrm(Rk @ LP[s + 'Hand']); ax = np.cross(u, w)
    return nrm(ax) if np.linalg.norm(ax) > 0.05 else np.array([0, -SG[s], 0.])
def build(W0, L0, P0root, v, hax):
    """new (Wd, Pd, loc) from a source frame (world rotations W0, local rotations L0, root position) and a delta vector v"""
    loc = dict(L0); Wd = {'pelvis': rodr(v[3:6]) @ L0['pelvis']}; Pd = {'pelvis': P0root + v[0:3]}
    for i, b in enumerate(('spineLower', 'spineUpper', 'torso')): loc[b] = L0[b] @ rodr(v[6:9] * SPW[i] / 3)
    loc['neck'] = L0['neck'] @ rodr(v[9:12]); loc['head'] = L0['head'] @ rodr(v[12:15])
    loc['leftUpperArm'] = L0['leftUpperArm'] @ rodr(v[15:18]); loc['rightUpperArm'] = L0['rightUpperArm'] @ rodr(v[18:21])
    loc['leftForearm'] = rodr(hax['left'] * v[21]) @ L0['leftForearm']; loc['rightForearm'] = rodr(hax['right'] * v[22]) @ L0['rightForearm']
    for b in J[1:]:
        p = PAR[b]
        if b in KEEP_WORLD: loc[b] = Wd[p].T @ W0[b]
        Pd[b] = Pd[p] + Wd[p] @ LP[b]; Wd[b] = Wd[p] @ loc[b]
    return Wd, Pd, loc
