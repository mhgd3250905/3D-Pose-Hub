"""shared helpers: fit pkl -> world (ground y=0) arrays; anim json FK; body metrics."""
import json, pickle, math, numpy as np, sys
from scipy.spatial.transform import Rotation as Rot
REST = json.load(open('/workspace/work/af-r8/rest.json'))['out']
LP = {k: np.array(v['lp'], float) for k, v in REST.items()}
PAR = {'spineLower': 'pelvis', 'spineUpper': 'spineLower', 'torso': 'spineUpper', 'neck': 'torso', 'head': 'neck', 'leftScapula': 'torso', 'leftUpperArm': 'leftScapula', 'leftForearm': 'leftUpperArm', 'leftHand': 'leftForearm', 'rightScapula': 'torso', 'rightUpperArm': 'rightScapula', 'rightForearm': 'rightUpperArm', 'rightHand': 'rightForearm', 'leftThigh': 'pelvis', 'leftShin': 'leftThigh', 'leftFoot': 'leftShin', 'rightThigh': 'pelvis', 'rightShin': 'rightThigh', 'rightFoot': 'rightShin'}
J = ['pelvis', 'spineLower', 'spineUpper', 'torso', 'neck', 'head', 'leftScapula', 'leftUpperArm', 'leftForearm', 'leftHand', 'rightScapula', 'rightUpperArm', 'rightForearm', 'rightHand', 'leftThigh', 'leftShin', 'leftFoot', 'rightThigh', 'rightShin', 'rightFoot']
X3, Y3, Z3 = np.eye(3)
# segment masses (fraction) for an approximate COM: (bone start, bone end, mass)
SEG = [('pelvis', 'spineUpper', .142), ('spineUpper', 'neck', .213), ('neck', 'HEAD', .081)]
for s in ('left', 'right'):
    SEG += [(s + 'UpperArm', s + 'Forearm', .028), (s + 'Forearm', s + 'Hand', .016), (s + 'Hand', 'FING' + s, .006),
            (s + 'Thigh', s + 'Shin', .100), (s + 'Shin', s + 'Foot', .0465), (s + 'Foot', 'TOE' + s, .0145)]


def fk_seq(root, loc):
    """root (N,3), loc dict b->(N,3,3) local -> W, P dicts"""
    W = {'pelvis': loc['pelvis']}; P = {'pelvis': root}
    for b in J[1:]:
        p = PAR[b]; P[b] = P[p] + np.einsum('nij,j->ni', W[p], LP[b]); W[b] = W[p] @ loc[b]
    return W, P


def from_anim(a):
    fr = a['frames']; root = np.array([f['p'] for f in fr]); loc = {b: Rot.from_quat([f['q'][b] for f in fr]).as_matrix() for b in J}
    return root, loc


def extra(W, P):
    P = dict(P)
    P['HEAD'] = P['head'] + np.einsum('nij,j->ni', W['head'], [0, 0.12, 0])
    for s, sg in (('left', 1), ('right', -1)):
        P['FING' + s] = P[s + 'Hand'] + np.einsum('nij,j->ni', W[s + 'Hand'], sg * X3) * 0.17
        P['TOE' + s] = P[s + 'Foot'] + np.einsum('nij,j->ni', W[s + 'Foot'], Z3) * 0.17
    return P


def com(W, P):
    Q = extra(W, P); c = 0; m = 0
    for a, b, w in SEG: c = c + w * 0.5 * (Q[a] + Q[b]); m += w
    return c / m


def ang(u, v):
    return np.degrees(np.arccos(np.clip((u * v).sum(-1) / np.linalg.norm(u, axis=-1) / np.linalg.norm(v, axis=-1), -1, 1)))


def elbow(P, s):   # 180 = straight
    return 180 - ang(P[s + 'Forearm'] - P[s + 'UpperArm'], P[s + 'Hand'] - P[s + 'Forearm'])


def knee(P, s):
    return 180 - ang(P[s + 'Shin'] - P[s + 'Thigh'], P[s + 'Foot'] - P[s + 'Shin'])


def fit_world(pkl):
    """fit pkl (scene coords, 30 fps) -> root, loc (world: ground y=0, x image right, z toward camera), B, o"""
    sys.path.insert(0, '/workspace/work/af-r8/fit')
    from rig import Rig
    d = pickle.load(open(pkl, 'rb')); n_, d_ = d['ground']
    rg = Rig(d['R0']); W, P = rg.fk(d['x'])
    zc = Z3 - n_ * n_[2]; zc /= np.linalg.norm(zc); xw = np.cross(n_, zc); B = np.stack([xw, n_, zc])
    hm = P['pelvis'].mean(0); o = hm - n_ * (hm @ n_ - d_)
    Wg = {b: np.einsum('ij,njk->nik', B, W[b]) for b in J}
    root = (P['pelvis'] - o) @ B.T
    loc = {b: (Wg[b] if b == 'pelvis' else np.einsum('nji,njk->nik', Wg[PAR[b]], Wg[b])) for b in J}
    return root, loc, B, o, d
