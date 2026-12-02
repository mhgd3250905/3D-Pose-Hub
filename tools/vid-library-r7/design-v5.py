#!/usr/bin/env python3
"""Video clip library r7 v5 (2026-12-02, folded-waist crossed-knee baby): offline solver for the knobs of
drill-anim/specs/vid-d-baby-freeze-v5.js (BF). 开哥 on v4: the waist folds in so the right knee reaches the left elbow; the left leg is
bent and hooked up behind.
  1. Support kept: the whole upper body is v4's (BF_V4 of vid-d-baby-freeze-v4.js): chest rotation M4 and the hub torso pivot T4
     (so shoulders, both arms, both hands / wrists, the right-elbow pole and the head / its floor contact are v4's exactly).
  2. Waist fold: total pelvis -> chest rotation qS = Ry(TWIST) Rz(LAT) Rx(FLEX) in the pelvis frame (x left, y up = toward the head,
     z front), so the pelvis is qP = M4 qS^T (ROLL / PITCH / YAW = its Euler angles in the spec's order).
  3. Spine chain: the V5 runtime (tools/v5/runtime/v5-hub.js fitSpine) splits pelvis -> chest over its spineLower / spineUpper joints
     with slerp fractions (a, b) in [0, 1] so that the V5 torso pivot lands on the hub's. The hub has only two pivots (pelvis joint via
     chest.body, waist via chest.waist), and its lumbar segment has a fixed length |waist - pelvis|, so only (a, b) on the curve
     |qP D1 + Qa D2 + Qb D3 - M4 (T0 - waist)| = |waist - pelvis| are reachable; this takes the point of that curve nearest the even
     split (1/3, 2/3) and sets P (pelvis) = T4 - (qP D1 + Qa D2 + Qb D3), the hub lumbar rotation LUMBAR (pelvis-carried lumbar vector
     onto that chain vector, shortest arc) and THORAX = M4 qB^T. Then V5 fitSpine picks exactly (a, b) (sandbox: |a - a*| < 0.002).
  4. ELB (right-elbow pole target, pelvis rest frame) = v4's world point re-expressed in the new pelvis frame (same right-arm pole).
  5. Legs are given: LEG_R was picked by a sandbox mesh search (V5 skin weights + linear blend skinning offline, every knee point on
     the circle |K - hip| = thigh, |K - left elbow| = 75-86 mm, hip rotation -25 / -10) for the least right-thigh-into-belly depth with
     the knee touching (-4..1 mm) the back / outside of the left elbow and no right-arm contact; LEG_L / PF_L chosen for the look
     (thigh up and behind the torso, knee 85 deg included, shank hooked back) and the centre of mass (see SELFCHECK-R7-V5.md).
   PYTHONPATH=<numpy+scipy> python3 tools/vid-library-r7/design-v5.py ['{"FLEX":20,"LAT":25,"TWIST":15}']   -> knobs + per-joint spine angles
2026-12-02 values = the BF in the spec."""
import json, os, sys
import numpy as np
from scipy.optimize import least_squares, minimize
from scipy.spatial.transform import Rotation as Rot
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from design import rotm

R = {k: np.array(v) for k, v in {'pelvis': [0, 0.96332867, 0.0082285], 'waist': [0, 1.08534518, 0.00450109],
     'T0': [0, 1.3700503653284275, -0.0041962], 'sl': [0, 1.0772107413284275, -0.01], 'su': [0, 1.2236305533284275, -0.02]}.items()}
D1, D2, D3 = R['sl'] - R['pelvis'], R['su'] - R['sl'], R['T0'] - R['su']   # V5 rest spine offsets (coach-v3r3-wristfix.glb)
BASE = np.column_stack([[0, 0, 1], [-1, 0, 0], [0, -1, 0]])
V4 = dict(ROLL=45, PITCH=65.234, FLEX=-7.578, LAT=-10.835, P=[-0.0598, 0.5548, -0.1486], ELB=[-0.1282, 1.2105, 0.1344])   # BF_V4
D = dict(FLEX=20, LAT=25, TWIST=15, LEG_R=[153.14, 130, -38.48, -25], LEG_L=[-30, 95, -45, 30], PF_L=10)

def qP_of(roll, pitch, yaw=0.0): return rotm([0, 1, 0], yaw) @ rotm([0, 0, 1], pitch) @ rotm([1, 0, 0], -roll) @ BASE
qP4 = qP_of(V4['ROLL'], V4['PITCH']); M4 = rotm(qP4[:, 2], V4['LAT']) @ rotm(qP4[:, 0], V4['FLEX']) @ qP4
P4 = np.array(V4['P']); W04 = P4 + qP4 @ (R['waist'] - R['pelvis']); T4 = W04 + M4 @ (R['T0'] - R['waist'])
def slerpM(A, B, t): return A @ Rot.from_rotvec(Rot.from_matrix(A.T @ B).as_rotvec() * t).as_matrix()
def aa(Rm):
    rv = Rot.from_matrix(Rm).as_rotvec(); a = np.linalg.norm(rv)
    return [[1, 0, 0], 0.0] if a < 1e-12 else [[round(float(x), 6) for x in rv / a], round(float(np.degrees(a)), 5)]
def euler_spec(qP):
    best = None
    for x0 in ([45, 30, 0], [30, 0, 30], [60, 60, -30], [20, -20, 20]):
        r = least_squares(lambda x: (qP_of(*x) - qP).ravel(), x0)
        if best is None or r.cost < best.cost: best = r
    return best.x
def eul(Rm):   # R = Ry(twist) Rz(lateral) Rx(flexion), in the proximal segment's frame
    e = Rot.from_matrix(Rm).as_euler('YZX', degrees=True); return dict(flex=round(e[2], 1), lat=round(e[1], 1), twist=round(e[0], 1))

def solve(o):
    o = {**D, **o}
    qS = rotm([0, 1, 0], o['TWIST']) @ rotm([0, 0, 1], o['LAT']) @ rotm([1, 0, 0], o['FLEX'])
    roll, pitch, yaw = euler_spec(M4 @ qS.T); qP = qP_of(roll, pitch, yaw)
    v = R['waist'] - R['pelvis']; Lv = np.linalg.norm(v)
    w = lambda a, b: qP @ D1 + slerpM(qP, M4, a) @ D2 + slerpM(qP, M4, b) @ D3 - M4 @ (R['T0'] - R['waist'])
    best = None
    for z0 in ((0.33, 0.67), (0.33, 1.0), (0.7, 0.67), (0.7, 1.0), (1.0, 0.67), (1.0, 1.0)):
        c = {'type': 'eq', 'fun': lambda z: (np.linalg.norm(w(*z)) - Lv) * 1000}
        r = minimize(lambda z: (z[0] - 1 / 3) ** 2 + (z[1] - 2 / 3) ** 2, z0, constraints=[c], bounds=[(0, 1), (0, 1)], method='SLSQP')
        if r.success and abs(c['fun'](r.x)) < 0.01 and (best is None or r.fun < best.fun - 1e-9): best = r
    if best is None: return {'error': 'no reachable spine split in [0, 1]^2 for this fold'}
    a, b = best.x; ww = w(a, b); P = T4 - (qP @ D1 + slerpM(qP, M4, a) @ D2 + slerpM(qP, M4, b) @ D3)
    vw = qP @ v; ax = np.cross(vw, ww); Rb = rotm(ax, np.degrees(np.arctan2(np.linalg.norm(ax), vw @ ww)))
    qB = Rb @ qP; Rw = M4 @ qB.T
    Ew = P4 + qP4 @ (np.array(V4['ELB']) - R['pelvis'])
    BF = {'ROLL': round(float(roll), 4), 'PITCH': round(float(pitch), 4), 'YAW': round(float(yaw), 4), 'P': [round(float(x), 5) for x in P],
          'LUMBAR': aa(Rb), 'THORAX': aa(Rw), 'ELB': [round(float(x), 4) for x in qP.T @ (Ew - P) + R['pelvis']],
          'LH': [-0.2, 0.0], 'FIN_L': [-0.225, 0.9743], 'LPOLE': [0.7903, 0.5644, 0.2386], 'LEG_R': o['LEG_R'], 'LEG_L': o['LEG_L'], 'PF_L': o['PF_L'],
          'HEAD': [2.7324, -44.4648, 5.8727]}
    segs, prev = {}, qP
    for name, t in (('spineLower joint (L3, lower lumbar)', a), ('spineUpper joint (T12/L1, upper lumbar)', b), ('torso joint (T7, lower thoracic)', 1.0)):
        Q = slerpM(qP, M4, t); segs[name] = eul(prev.T @ Q); prev = Q
    T = P + qB @ v + M4 @ (R['T0'] - R['waist'])
    return {'BF': BF, 'split': [round(float(a), 4), round(float(b), 4)], 'spinePerJointDeg': segs, 'spineTotalDeg': eul(qP.T @ M4),
            'hubTorsoPivotErrMm': round(float(np.linalg.norm(T - T4) * 1000), 4), 'pelvisWorld': [round(float(x), 4) for x in P]}

if __name__ == '__main__':
    print(json.dumps(solve(json.loads(sys.argv[1]) if len(sys.argv) > 1 else {}), ensure_ascii=False, indent=1))
