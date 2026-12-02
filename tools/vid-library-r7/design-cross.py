#!/usr/bin/env python3
"""Video clip library r7 (2026-12-02, crossed-knee baby): offline solver for the left-arm / leg knobs of
drill-anim/specs/vid-d-baby-freeze-cross.js (BF). Trunk / right arm / head are vid-d-baby-freeze's (design.py, unchanged), so only:
  1. the left elbow: two-bone IK shoulder -> wrist (LH on the floor) with the pole = the v2 pole direction (LPOLE [0.05, 0.4, 0.08], made
     normal to the v2 shoulder-wrist line) swung SWING deg about the new shoulder-wrist line; 'back' = the olecranon direction (elbow minus the shoulder-wrist midpoint, in the arm plane);
  2. the right knee: the point on the circle {|K - right hip| = thigh, |K - left elbow joint| = DK} most along 'back' (DK = 66.5 mm
     puts the V5 knee skin on the elbow skin with ~0 mm mesh depth, sandbox 2026-12-02);
  3. LEG_R hip flexion / adduction (spec parameterisation) solved so the spec's legRest knee lands on K (knee flexion / hip rotation given).
It also prints the reach check (hip -> elbow distance vs thigh + DK) for the v2 left arm and the chosen one.
   PYTHONPATH=<numpy+scipy> python3 tools/vid-library-r7/design-cross.py [DX DZ SWING DK KNEE]   (default 0.04 -0.02 -15 0.0665 120)
2026-12-02 values = the BF in the spec: LH [-0.22, 0.08], LPOLE [0.6674, 0.6118, 0.4246], LEG_R [136.2, 120, -27.79, 0]."""
import json, os, sys
import numpy as np
from scipy.optimize import least_squares
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from design import body, rotm
R = {k: np.array(v) for k, v in {'pelvis': [0, 0.96332867, 0.0082285], 'leftHip': [0.081543, 0.91573807, 0.0036963], 'rightHip': [-0.081543, 0.91573807, 0.0036963],
     'leftShoulder': [0.1879072, 1.37005047, -0.0041962]}.items()}
UA, FA, TH, SH = 0.25678053, 0.22804645, 0.40974002, 0.41677254
BF = dict(ROLL=55, PITCH=22.713, FLEX=21.491, LAT=20.509, P=[-0.0014, 0.4829, -0.1877], LH=[-0.26, 0.10], WY=[0.029, 0.029], LPOLE=[0.05, 0.4, 0.08])
nrm = lambda v: v / np.linalg.norm(v)
def ik(S, W, pole):
    d = W - S; L = np.linalg.norm(d); u = d / L; x = (UA * UA - FA * FA + L * L) / (2 * L); h = np.sqrt(max(UA * UA - x * x, 0))
    p = pole - S; p = p - u * (p @ u); return S + u * x + nrm(p) * h
def legRest(L):   # right leg, as the spec's legRest (hip rotation 0)
    flex, knee, ad = L; H = R['rightHip']; fl = np.radians(flex)
    Kn = H + np.array([0, -np.cos(fl), np.sin(fl)]) * TH; return H, H + rotm([0, 0, 1], ad) @ (Kn - H)
def solve(DX, DZ, SWING, DK, KNEE):
    qP, qW, low, upf, W0 = body(BF); S = upf(R['leftShoulder']); H = low(R['rightHip'])
    out = {}
    W2 = np.array([BF['LH'][0], BF['WY'][0], BF['LH'][1]]); E2 = ik(S, W2, S + np.array(BF['LPOLE']))
    out['v2LeftArm'] = {'hipToElbowMm': round(np.linalg.norm(E2 - H) * 1000, 1), 'needMm(thigh+DK)': round((TH + DK) * 1000, 1)}
    W = np.array([BF['LH'][0] + DX, BF['WY'][0], BF['LH'][1] + DZ]); u = nrm(W - S)
    u0 = nrm(W2 - S); p0 = np.array(BF['LPOLE']); p0 = nrm(p0 - u0 * (p0 @ u0))   # v2 pole direction (normal to the v2 shoulder-wrist line)
    pole = S + rotm(u, SWING) @ p0; E = ik(S, W, pole)
    back = nrm(E - (S + W) / 2)
    d = E - H; L = np.linalg.norm(d); e = d / L; x = (TH ** 2 - DK ** 2 + L ** 2) / (2 * L); r = np.sqrt(TH ** 2 - x * x)
    a = nrm(np.cross(e, [0, 1, 0])); b = np.cross(e, a); th = np.linspace(0, 2 * np.pi, 1440, endpoint=False)
    C = H + e * x + np.outer(np.cos(th), a) * r + np.outer(np.sin(th), b) * r; i = np.argmax((C - E) @ back); Kt = C[i]
    f = lambda z: (low(legRest([z[0], KNEE, z[1]])[1]) - Kt) * 100
    z = least_squares(f, [130, -25]).x
    out.update({'hipToElbowMm': round(L * 1000, 1), 'forearmVsVerticalDeg': round(np.degrees(np.arccos(-nrm(W - E)[1])), 1),
                'knobs': {'LH': [round(W[0], 4), round(W[2], 4)], 'LPOLE': [round(v, 4) for v in pole - S], 'LEG_R': [round(z[0], 2), KNEE, round(z[1], 2), 0]},
                'kneeTargetWorld': [round(v, 4) for v in Kt], 'kneeBackCos': round(float((Kt - E) @ back / DK), 2), 'solveErrMm': round(float(np.abs(f(z)).max() * 10), 4)})
    return out
if __name__ == '__main__':
    a = [float(v) for v in sys.argv[1:6]] if len(sys.argv) > 5 else [0.04, -0.02, -15, 0.0665, 120]
    print(json.dumps(solve(*a), indent=1))
