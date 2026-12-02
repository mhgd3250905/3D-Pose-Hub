#!/usr/bin/env python3
"""Video clip library r7 v7 (2026-12-02, folded-waist crossed-knee baby, left thigh front to the front camera): self-check numbers for
vid-d-baby-freeze-v7 = selfcheck-r7-v6.py (unchanged; itself v5 + v4 + cross; hip angles in v6.hipAnatomical) plus what v7 is judged on:
  v7.frontView      the front view defined from the body: pelvis front axis (selfcheck-r7-cross.py hips frame: left x up) and chest front
                    axis (right -> left shoulder x spineUpper -> neck) in the world; the pelvis front points mostly into the floor, so the
                    front camera is the pelvis front with its vertical part dropped, raised to the side camera's 0.02 elevation
                    (FRONT below); its angle to the side camera and the cosine of the pelvis / chest front with each camera;
  v7.leftThigh      per camera (q34 / side / front / ref): thighAxisDotCam = cos(left hip -> knee, camera direction) (0 = the thigh lies in
                    the image plane), anteriorNormalDotCam = cos(thigh anterior normal, camera direction) (1 = the thigh front faces the
                    camera squarely); anterior normal = minus the knee-bend direction (shank minus its thigh-axis part), which is the way
                    the thigh mesh faces with alignBendPlanes on;
  v7.occlusion      (with the --mesh-dump dir of the same check-freeze-v7.mjs run) per rendered view: the share of the left shank + foot
                    pixels hidden behind the left thigh (hiddenByThighL) and behind anything (hiddenAny), occlusion-v7.py z-buffer.
   python3 tools/vid-library-r7/selfcheck-r7-v7.py <res.json> [frame] [mesh-dir]   -> JSON on stdout (needs numpy + scipy)"""
import importlib.util, json, math, os, subprocess, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
FRONT = [0.388, 0.02, 0.921]
CAMS = {'q34': [-0.62, 0.38, 0.69], 'side': [0, 0.02, 1], 'front': FRONT, 'ref': [0, 0.05, -1]}
resf = sys.argv[1]; fr = int(sys.argv[2]) if len(sys.argv) > 2 else None; mdir = sys.argv[3] if len(sys.argv) > 3 else None
base = json.loads(subprocess.check_output([sys.executable, os.path.join(HERE, 'selfcheck-r7-v6.py')] + sys.argv[1:3]))
res = json.load(open(resf)); S = next(s for s in res['samples'] if fr is None or s['f'] == fr); J = {k: np.array(v) for k, v in S['J'].items()}
n = lambda v: v / np.linalg.norm(v)
l = n(J['leftThigh'] - J['rightThigh']); u = J['spineLower'] - J['pelvis']; u = n(u - l * (u @ l)); pf = np.cross(l, u)
ls = n(J['leftUpperArm'] - J['rightUpperArm']); uc = J['neck'] - J['spineUpper']; uc = n(uc - ls * (uc @ ls)); cf = np.cross(ls, uc)
ph = n(np.array([pf[0], 0, pf[2]]))
cam = {k: n(np.array(v, float)) for k, v in CAMS.items()}
t = n(J['leftShin'] - J['leftThigh']); s = n(J['leftFoot'] - J['leftShin']); bend = n(s - t * (s @ t)); ant = -bend
r3 = lambda v: [round(float(x), 3) for x in v]
v7 = {'frontView': {'pelvisFrontWorld': r3(pf), 'chestFrontWorld': r3(cf), 'pelvisFrontHorizontal': r3(ph), 'frontCameraDir': FRONT,
                    'frontToSideDeg': round(math.degrees(math.acos(float(cam['front'] @ cam['side']))), 1),
                    'pelvisFrontDotCam': {k: round(float(pf @ c), 2) for k, c in cam.items()}, 'chestFrontDotCam': {k: round(float(cf @ c), 2) for k, c in cam.items()}},
      'leftThigh': {'axisWorld': r3(t), 'anteriorNormalWorld': r3(ant), 'shankWorld': r3(s),
                    'perCamera': {k: {'thighAxisDotCam': round(float(t @ c), 2), 'anteriorNormalDotCam': round(float(ant @ c), 2)} for k, c in cam.items()}}}
if mdir:
    sp = importlib.util.spec_from_file_location('occ', os.path.join(HERE, 'occlusion-v7.py')); oc = importlib.util.module_from_spec(sp); sp.loader.exec_module(oc)
    f0 = S['f']; v7['occlusion'] = {}
    for k in CAMS:
        if '%d-%s' % (f0, k) not in res.get('viewKp', {}): continue
        m = oc.measure(resf, mdir, f0, k)
        v7['occlusion'][k] = {'shinFootPx': m['coveragePx'], 'hiddenByThighL': m['hiddenByOccluderFrac'], 'hiddenAny': m['hiddenAnyFrac'], 'hiddenByPx': m['hiddenByPx']}
base['v7'] = v7
print(json.dumps(base, ensure_ascii=False, indent=1))
