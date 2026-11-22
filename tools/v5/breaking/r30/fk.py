"""Vectorised FK for Pose Studio v3 anims (same hierarchy as move.js) + npz dump for check_move.py.
python fk.py <anim.json> <out.npz>
REST: rest skeleton of coach-v3r3-wristfix.glb exported by `node tools/v5/breaking/probe.mjs <out.json>` (lab.html);
env R30_REST, default r30/rest-wristfix.json next to this file."""
import json, os, sys
import numpy as np
from scipy.spatial.transform import Rotation as Rot

REST = os.environ.get('R30_REST', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'rest-wristfix.json'))
J = ['pelvis', 'spineLower', 'spineUpper', 'torso', 'neck', 'head', 'leftScapula', 'leftUpperArm', 'leftForearm', 'leftHand',
     'rightScapula', 'rightUpperArm', 'rightForearm', 'rightHand', 'leftThigh', 'leftShin', 'leftFoot', 'rightThigh', 'rightShin', 'rightFoot']
PAR = {'spineLower': 'pelvis', 'spineUpper': 'spineLower', 'torso': 'spineUpper', 'neck': 'torso', 'head': 'neck',
       'leftScapula': 'torso', 'leftUpperArm': 'leftScapula', 'leftForearm': 'leftUpperArm', 'leftHand': 'leftForearm',
       'rightScapula': 'torso', 'rightUpperArm': 'rightScapula', 'rightForearm': 'rightUpperArm', 'rightHand': 'rightForearm',
       'leftThigh': 'pelvis', 'leftShin': 'leftThigh', 'leftFoot': 'leftShin', 'rightThigh': 'pelvis', 'rightShin': 'rightThigh', 'rightFoot': 'rightShin'}
LP = {k: np.array(v['lp'], float) for k, v in json.load(open(REST))['out'].items()}


def load(path):
    a = json.load(open(path, encoding='utf8'))
    return a


def quats(frames):
    """dict joint -> [N,4] xyzw"""
    return {j: np.array([fr['q'].get(j, [0, 0, 0, 1]) for fr in frames], float) for j in J}


def fk_q(Q, root):
    """Q: joint->[N,4], root [N,3] -> (P joint->[N,3], W joint->[N,3,3])"""
    W = {'pelvis': Rot.from_quat(Q['pelvis']).as_matrix()}
    P = {'pelvis': np.asarray(root, float)}
    for b in J[1:]:
        p = PAR[b]
        P[b] = P[p] + np.einsum('nij,j->ni', W[p], LP[b])
        W[b] = W[p] @ Rot.from_quat(Q[b]).as_matrix()
    return P, W


def fk_anim(a):
    F = a['frames']
    return fk_q(quats(F), np.array([fr['p'] for fr in F], float))


def dump(a, out):
    P, W = fk_anim(a)
    d = {'fps': np.array(float(a['fps']))}
    for j in J:
        d['P_' + j] = P[j]; d['W_' + j] = W[j]
    np.savez(out, **d)


if __name__ == '__main__':
    dump(load(sys.argv[1]), sys.argv[2]); print('wrote', sys.argv[2])
