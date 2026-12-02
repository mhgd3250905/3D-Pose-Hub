#!/usr/bin/env python3
"""Video clip library r7 v7 (2026-12-02, folded-waist crossed-knee baby, left thigh front to the front camera): offline helper for the
only knob v7 changes, LEG_L of drill-anim/specs/vid-d-baby-freeze-v7.js (everything else = vid-d-baby-freeze-v6.js BF = v5 BF but LEG_L).
开哥 on v6: direction right; from the front view the left thigh's front faces the camera squarely and the shank is almost hidden behind it.
  Target, per camera c: the thigh axis lies in the image plane (thigh . c = 0) at image angle th (0 = image right = toward the feet,
  negative = down toward the floor), and the knee bends straight away from the camera (knee-bend direction = -c), so the anterior
  normal faces c and the shank / foot go behind the thigh. least_squares on [hip flexion, hip adduction, hip rotation] of the spec
  parameterisation (legRest in -v5.js, reproduced by design-v6.py seg) for a given knee flexion.
  Front camera (selfcheck-r7-v7.py v7.frontView): measured pelvis front (0.206, -0.848, 0.489) points into the floor, so FRONT = its
  horizontal part at the side camera's elevation = (0.388, 0.02, 0.921), 23 deg from the side camera (0, 0.02, 1). With the belly to
  the floor, every camera above the floor puts a flexed, in-plane thigh along the body toward the feet (th < 0: flexion 10-40 deg, some
  adduction); th = 0 is about neutral, th > 0 is extension.
  v7 pick (browser-measured, SELFCHECK-R7-V7.md): solved for MID = the bisector of FRONT and side, th = -15, knee flexion 120 ->
  [27.2, 120, 24.4, -53.9], rounded [27, 120, 24, -54]. Probes compared 28 candidates (side / mid / front x th -15..-30 x knee 95 / 120 /
  135 x full or damped rotation): knee 95 (85 deg included) leaves the hooked foot beside the knee (shin + foot behind the thigh 15-61 %); damping
  the hip rotation to ~-30 lifts the foot above the thigh (27-64 % in the front view); solving for FRONT alone needs 32-39 deg adduction
  (crotch thighR>thighL 36-49 mm); solving for side alone (knee 120) leaves the front view at 45-56 %.
   PYTHONPATH=<numpy+scipy> python3 tools/vid-library-r7/design-v7.py ['[["mid",-15,120],["front",-20,120]]']"""
import importlib.util, json, os, sys
import numpy as np
from scipy.optimize import least_squares
HERE = os.path.dirname(os.path.abspath(__file__))
sp = importlib.util.spec_from_file_location('d6', os.path.join(HERE, 'design-v6.py')); d6 = importlib.util.module_from_spec(sp); sp.loader.exec_module(d6)
CAMS = {'side': [0, 0.02, 1], 'mid': [0.196, 0.02, 0.98], 'front': [0.388, 0.02, 0.921]}
n = lambda v: np.asarray(v, float) / np.linalg.norm(v)
def target(cam, th):
    c = n(CAMS[cam]); e1 = n(np.cross([0, 1, 0], c)); e2 = np.cross(c, e1)
    return c, np.cos(np.radians(th)) * e1 + np.sin(np.radians(th)) * e2
def leg(L):
    H, K, A, _ = d6.seg(L); t = n(K - H); s = n(A - K); return t, s, n(s - t * (s @ t))
def solve(cam, th, knee):
    c, t0 = target(cam, th)
    def res(x):
        t, s, b = leg([x[0], knee, x[1], x[2]]); return np.r_[t - t0, (b + c) * 0.7]
    best = min((least_squares(res, x0) for x0 in [(40, 20, -50), (30, 30, -40), (20, 10, -20)]), key=lambda r: r.cost)
    x = [round(float(v), 1) for v in best.x]; x[2] = round(((x[2] + 180) % 360) - 180, 1)
    return [x[0], knee, x[1], x[2]]
def row(cam, th, knee):
    L = solve(cam, th, knee); t, s, b = leg(L)
    return {'cam': cam, 'th': th, 'LEG_L': L, **{'thighDot_' + k: round(float(t @ n(v)), 2) for k, v in CAMS.items()},
            **{'anteriorDot_' + k: round(float(-b @ n(v)), 2) for k, v in CAMS.items()}, 'comEdgeMarginProxyMm': d6.row(L)['comEdgeMarginProxyMm']}
if __name__ == '__main__':
    for c, th, kn in (json.loads(sys.argv[1]) if len(sys.argv) > 1 else [['mid', -15, 120], ['side', -20, 120], ['front', -20, 120]]):
        print(json.dumps(row(c, th, kn)))
