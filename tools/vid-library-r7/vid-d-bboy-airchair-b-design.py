#!/usr/bin/env python3
"""Video clip library r7 (2026-12-02, Breaking popular-science static pose No.4, air chair B = the open / figure-4 variant): offline solver
for the knobs of drill-anim/specs/vid-d-bboy-airchair-b.js (BF). Reuses the air chair A solver unchanged
(tools/vid-library-r7/vid-d-bboy-airchair-a-design.py: same rigid-body maths / two-bone IK / V5 head / segment centre of mass / torso-skin
and palm calibration from one --mesh-dump probe; imported, not copied) and adds the B legs:
  1. legs (pelvis frame, so independent of the body roll): the top / left leg is given (LEG_L = [hip flexion, knee, adduction, rotation];
     knee ~3 deg = straight, negative adduction = opened up / away from the right leg); the bottom / right leg is solved so its ankle joint
     sits FIG4_D from the left knee joint and level with it along the left leg (figure-4: foot by the extended leg's knee), with the knee
     flexion pulled toward KNEE0 and small adduction / rotation;
  2. body: A's least-squares solve with these legs (right elbow skin on the right flank, |shoulder - elbow| = upper arm, elbow 90 deg,
     wrist joint WY above the floor, wrist extension 90, whole-body centre of mass over the palm-contact patch point COM_IN, soft roll /
     side-bend / left-arm direction goals). The left arm goal is B's own (reaching out long toward the head end, low: the counter-weight
     to the long left leg), so A's up-and-back arm is not repeated.
   PYTHONPATH=<numpy+scipy> python3 tools/vid-library-r7/vid-d-bboy-airchair-b-design.py <calib res.json> <calib mesh.json> '<knobs json>' ['<goals json>']"""
import importlib.util, json, math, os, sys
import numpy as np
from scipy.optimize import least_squares
HERE = os.path.dirname(os.path.abspath(__file__))
_s = importlib.util.spec_from_file_location('acA', os.path.join(HERE, 'vid-d-bboy-airchair-a-design.py'))
A = importlib.util.module_from_spec(_s); _s.loader.exec_module(A)

def segd(p, a, b):
    t = float(np.clip((p - a) @ (b - a) / ((b - a) @ (b - a)), 0, 1)); return float(np.linalg.norm(p - a - (b - a) * t)), t

def solve_legs(K, G):
    K = dict(K)
    def res(x):
        K['LEG_R'] = [float(v) for v in x]; J, _ = A.fk(K)
        d = np.linalg.norm(J['rightAnkle'] - J['leftKnee']); dl, t = segd(J['rightAnkle'], J['leftHip'], J['leftAnkle'])
        return [(d - G['FIG4_D']) * 20, (dl - G['FIG4_D']) * 20, (t - 0.5) * 1.0, (x[1] - G['KNEE0']) * 0.05, x[3] * 0.005, x[2] * 0.005]
    best = None
    for x0 in ([60, 110, 0, 0], [80, 120, -10, -20], [40, 100, 10, 20], [70, 130, 0, 30]):
        r = least_squares(res, x0, bounds=([0, 40, -40, -45], [130, 150, 40, 45]))
        if best is None or r.cost < best.cost: best = r
    K['LEG_R'] = [round(float(v), 1) for v in best.x]
    J, _ = A.fk(K)
    return K['LEG_R'], {'ankleToLeftKneeM': round(float(np.linalg.norm(J['rightAnkle'] - J['leftKnee'])), 3), 'cost': round(float(best.cost), 5)}

if __name__ == '__main__':
    T = A.calib(sys.argv[1], sys.argv[2]); K0 = json.loads(sys.argv[3])
    G = {'ARM_R': 0.0325, 'COM_IN': [0.035, 0.028], 'FIN': [0, -1], 'WEXT': 90, 'ROLL0': 140, 'LAT0': 10, 'TH0': 20, 'Y0': 1.04,
         'LAZ0': 175, 'LEL0': 15, 'FIG4_D': 0.10, 'KNEE0': 105}
    if len(sys.argv) > 4: G.update(json.loads(sys.argv[4]))
    legInfo = None
    if not G.get('KEEP_LEGS'):
        K0['LEG_R'], legInfo = solve_legs(K0, G)
    K, info = A.solve(T, K0, G)
    info['legs'] = legInfo
    print(json.dumps({'knobs': A.rnd(K), 'info': info}, ensure_ascii=False))
