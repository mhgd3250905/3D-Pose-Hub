#!/usr/bin/env python3
"""Video clip library r7 (2026-12-02): offline solver for the baby-freeze knobs in drill-anim/specs/vid-d-baby-freeze.js (BF).
Same rigid-body maths as the spec / drill-anim/page/engine.js body() (pelvis basis = prone, rolled ROLL right side down, head end tipped
PITCH down; waist flexion FLEX about the body's left axis + right side bend LAT about its front axis, in world axes about the posed waist
point) plus the V5 head (calib-head.json, v5r2 head rotation split neck 45 % / head 55 % as tools/flare2-moves-r3/v5/v5r2-ext.js).
Given ROLL, ELB (elbow target, pelvis rest frame), RH (right wrist on the floor) and the 3 cm wrist-behind-elbow offset, it solves
P, PITCH, FLEX, LAT, HEAD so that
  - the right elbow target is at the forearm's length above the right wrist (3 cm ahead of it), |right shoulder - elbow| = upper arm;
  - the lowest V5 head vertex is 0.5 mm into the floor (a resting touch) and the soft contact centroid sits at the right temple /
    forehead corner (head-bone frame [-0.08, 0.11, 0.05] m: right, up, front);
  - FLEX / LAT / HEAD stay small (regularised).
   PYTHONPATH=<numpy+scipy> python3 tools/vid-library-r7/design.py '<knobs json>'   -> solved knobs json
Values printed are what BF holds (2026-12-02: ROLL 55, ELB [-0.151, 1.05, 0.16], RH [0.03, -0.15])."""
import json, os, sys
import numpy as np
from scipy.optimize import least_squares

HERE = os.path.dirname(os.path.abspath(__file__))
R = {'pelvis': [0, 0.96332867, 0.0082285], 'waist': [0, 1.08534518, 0.00450109], 'rightShoulder': [-0.1879072, 1.37005027, -0.0041962]}
R = {k: np.array(v) for k, v in R.items()}
UA, FA = 0.25678053, 0.22804645

def rotm(ax, deg):
    ax = np.array(ax, float); ax /= np.linalg.norm(ax); a = np.radians(deg)
    K = np.array([[0, -ax[2], ax[1]], [ax[2], 0, -ax[0]], [-ax[1], ax[0], 0]])
    return np.eye(3) + np.sin(a) * K + (1 - np.cos(a)) * K @ K

BASE = np.column_stack([[0, 0, 1], [-1, 0, 0], [0, -1, 0]])   # rest left +X -> +Z, up +Y -> -X, front +Z -> -Y (prone, head -X)

def body(K):
    qP = rotm([0, 0, 1], K['PITCH']) @ rotm([1, 0, 0], -K['ROLL']) @ BASE
    left, up, front = qP[:, 0], qP[:, 1], qP[:, 2]
    qW = rotm(front, K['LAT']) @ rotm(left, K['FLEX'])
    P = np.array(K['P'], float)
    low = lambda s: P + qP @ (np.array(s) - R['pelvis'])
    W0 = low(R['waist'])
    upf = lambda s: W0 + qW @ qP @ (np.array(s) - R['waist'])
    return qP, qW, low, upf, W0

C = json.load(open(os.path.join(HERE, 'calib-head.json')))
hT, nT, dT, Qrel, Jt0 = (np.array(C[k]) for k in ('headVertsT', 'neckT', 'headT', 'Qrel', 'torsoOriginRest'))

def qa(h, k):
    fl, la, ro = h
    return rotm([0, 1, 0], ro * k) @ rotm([0, 0, 1], la * k) @ rotm([1, 0, 0], fl * k)

def head(K):
    qP, qW, low, upf, W0 = body(K); M = qW @ qP
    Jt = W0 + M @ (Jt0 - R['waist'])
    Rn, Rh = qa(K['HEAD'], 0.45), qa(K['HEAD'], 0.55)
    p = nT + Rn @ (dT - nT) + ((Rn @ Rh) @ (hT - dT).T).T
    Qh = M @ Rn @ Rh @ Qrel; Jh = Jt + M @ (nT + Rn @ (dT - nT))
    return Jt + p @ M.T, Qh, Jh

def solve(K, target=(-0.08, 0.11, 0.05), hmin=-0.0005, dx=0.03, tau=0.004):
    K = dict(K); FL = np.array(K['ELB']); EX, EZ = K['RH'][0] - dx, K['RH'][1]
    Ey = K['WY'][1] + (FA ** 2 - dx ** 2) ** 0.5
    def unpack(x):
        k = dict(K); k['P'] = list(x[:3]); k['PITCH'], k['FLEX'], k['LAT'] = x[3:6]; k['HEAD'] = list(x[6:9]); return k
    def res(x):
        k = unpack(x); qP, qW, low, upf, W0 = body(k)
        E = low(FL); S = upf(R['rightShoulder'])
        W, Qh, Jh = head(k); y = W[:, 1]; mn = y.min(); w = np.exp(-(y - mn) / tau); w /= w.sum()
        cl = ((W - Jh) @ Qh * w[:, None]).sum(0)
        return [(E[0] - EX) * 10, (E[2] - EZ) * 10, (E[1] - Ey) * 10, (np.linalg.norm(S - E) - UA) * 10, (mn - hmin) * 20, *((cl - np.array(target)) * 3),
                k['FLEX'] * 0.003, k['LAT'] * 0.003, x[6] * 0.002, x[7] * 0.001, x[8] * 0.003]
    r = least_squares(res, [*K['P'], K['PITCH'], K['FLEX'], K['LAT'], *K['HEAD']], diff_step=1e-4)
    k = unpack(r.x)
    k['P'] = [round(v, 4) for v in k['P']]; k['HEAD'] = [round(v, 4) for v in k['HEAD']]
    for kk in ('PITCH', 'FLEX', 'LAT'): k[kk] = round(k[kk], 3)
    return k, float(r.cost)

if __name__ == '__main__':
    K0 = json.loads(sys.argv[1])
    k, cost = solve(K0)
    print(json.dumps({'knobs': k, 'cost': cost}))
