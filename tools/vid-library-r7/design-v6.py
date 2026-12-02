#!/usr/bin/env python3
"""Video clip library r7 v6 (2026-12-02, folded-waist crossed-knee baby, left hip flexed toward the body front / camera): offline helper
for the only knob v6 changes, LEG_L of drill-anim/specs/vid-d-baby-freeze-v6.js (everything else = vid-d-baby-freeze-v5.js BF).
开哥 on v5: the right leg and the left knee bend are right, the left THIGH points the wrong way: the whole left leg should point toward the
camera (the body's front). v5 had the left hip extended 30 / abducted 45 (thigh up and behind the body).
  Geometry (v5 pelvis, world): pelvis left axis (-0.09, 0.48, 0.87), toward-head axis (-0.93, -0.35, 0.10), front (belly) axis
  (0.36, -0.80, 0.48). The belly faces the floor and +Z, so hip FLEXION sends the thigh toward +Z = toward the q34 / side cameras
  (and somewhat down), abduction sends it up / +Z. The reference comparison camera looks from -Z, i.e. at the body's back, so there
  a flexed thigh goes AWAY from the camera (behind the torso) unless it is abducted / externally rotated enough to clear the trunk.
  For each LEG_L = [flex, knee 95, ad, hr] (spec parameterisation, see -v5.js legRest) this prints the hip angles (sagittal flexion =
  atan2(front, down), abduction = asin(out)) in the rest frame, the world thigh / shank directions, knee / ankle heights, the
  thigh . q34-camera cosine, and a centre-of-mass proxy: the v6-candidate shift of the segment-mass CoM (thigh 10 %, shank 4.65 %,
  foot 1.45 % of body mass, as selfcheck) applied to the measured v5 CoM, as the margin to the left-hand / right-hand support edge
  (the edge the forward leg pushes the CoM toward). Only a proxy: the browser numbers (check-freeze + selfcheck-r7-v6.py) decide.
  v6 pick (browser-measured, SELFCHECK-R7-V6.md): [40, 95, -70, -20]: thigh forward / out, visible beside the torso in the ref view,
  crotch thighR>thighL 8 mm (the more-abducted candidates [25-35, 95, -75..-90, *] were 41-57 mm), CoM margin 14.6 mm (they were
  15.6-26.5 mm). The opposite reading ("toward the ref camera" = -Z = hip extension + adduction) is [-50, 95, 15, 30], rendered only for the
  side-by-side.
   PYTHONPATH=<numpy> python3 tools/vid-library-r7/design-v6.py ['[[40,95,-70,-20],[-50,95,15,30]]']"""
import json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from design import rotm
BASE = np.column_stack([[0, 0, 1], [-1, 0, 0], [0, -1, 0]])
V5 = dict(ROLL=31.0382, PITCH=20.6301, YAW=6.3557, P=[0.00415, 0.47528, -0.16518], LEG_L=[-30, 95, -45, 30])
TH, SH = 0.40974002, 0.41677254
PEL = np.array([0, 0.96332867, 0.0082285]); LHIP = np.array([0.081543, 0.91573807, 0.0036963])
qP = rotm([0, 1, 0], V5['YAW']) @ rotm([0, 0, 1], V5['PITCH']) @ rotm([1, 0, 0], -V5['ROLL']) @ BASE
low = lambda s: np.array(V5['P']) + qP @ (np.array(s) - PEL)
Q34 = np.array([-0.62, 0.38, 0.69]) / np.linalg.norm([-0.62, 0.38, 0.69])
COM_V5 = np.array([-0.1007, 0.393, -0.1108])               # measured v5 CoM (selfcheck-r7-v5.json com.world)
EDGE = (np.array([0.039, -0.147]), np.array([-0.22, 0.038]))   # right-hand -> left-hand support-hull edge (XZ), v5 measurement
def legRest(L):
    flex, knee, ad, hr = L; fl, g = np.radians(flex), np.radians(flex - knee)
    Kn = LHIP + np.array([0, -np.cos(fl), np.sin(fl)]) * TH; A = Kn + np.array([0, -np.cos(g), np.sin(g)]) * SH
    if hr: A = Kn + rotm(Kn - LHIP, hr) @ (A - Kn)
    return LHIP + rotm([0, 0, 1], -ad) @ (Kn - LHIP), LHIP + rotm([0, 0, 1], -ad) @ (A - LHIP)
def seg(L):
    Kn, A = legRest(L); H, K, Aw = low(LHIP), low(Kn), low(A)
    return H, K, Aw, 0.1 * (H + (K - H) * 0.433) + 0.0465 * (K + (Aw - K) * 0.433) + 0.0145 * Aw
def row(L):
    Kn, A = legRest(L); v = (Kn - LHIP) / TH; H, K, Aw, m = seg(L); t = (K - H) / TH; s = (Aw - K) / SH
    c = COM_V5 + m - seg(V5['LEG_L'])[3]; a, b = EDGE; e = b - a; w = np.array([c[0], c[2]]) - a
    return {'LEG_L': L, 'hipFlexDeg': round(float(np.degrees(np.arctan2(v[2], -v[1]))), 1), 'hipAbdDeg': round(float(np.degrees(np.arcsin(v[0]))), 1),
            'thighWorld': t.round(2).tolist(), 'shankWorld': s.round(2).tolist(), 'thighDotQ34': round(float(t @ Q34), 2),
            'kneeM': round(float(K[1]), 3), 'ankleM': round(float(Aw[1]), 3), 'comEdgeMarginProxyMm': round(float((e[0] * w[1] - e[1] * w[0]) / np.linalg.norm(e) * 1000), 1)}
if __name__ == '__main__':
    Ls = json.loads(sys.argv[1]) if len(sys.argv) > 1 else [V5['LEG_L'], [40, 95, -70, -20], [40, 95, -60, -20], [30, 95, -80, -10], [-50, 95, 15, 30]]
    for L in Ls: print(json.dumps(row(L)))
