#!/usr/bin/env python3
"""Video clip library r7 v6 (2026-12-02, folded-waist crossed-knee baby, left hip flexed toward the body front / camera): self-check numbers
for vid-d-baby-freeze-v6 = selfcheck-r7-v5.py (unchanged; itself v4 + cross) plus what v6 is judged on:
  v6.hipAnatomical  per hip, from the rendered V5 joints in the pelvis frame of selfcheck-r7-cross.py hips (x = right hip -> left hip,
                    y = pelvis -> spineLower, z = front / belly), so flexion / abduction equal base hips (abduction = -adduction): flexionDeg = sagittal-plane angle of the thigh from straight down (atan2(front, down); + = flexion toward the
                    belly, - = extension), abductionDeg = angle of the thigh out of the sagittal plane (asin(lateral); + = abduction, away
                    from the midline), rotationDeg = swing-twist hip rotation: the knee-bend direction (shank minus its thigh-axis part)
                    against the rest knee-bend direction (backward) carried by the shortest-arc swing rest-thigh -> thigh, signed about the
                    thigh axis (+ = internal: foot swings lateral with the knee bent), plus the thigh direction in the world and its
                    cosine with each delivery camera direction (> 0 = toward that camera);
  v6.feetM          ankle / toe-tip / lowest foot vertex heights (m) per foot (from selfcheck v4 / summary).
   python3 tools/vid-library-r7/selfcheck-r7-v6.py <res.json> [frame]   -> JSON on stdout (needs numpy + scipy)"""
import json, math, os, subprocess, sys
import numpy as np
from scipy.spatial.transform import Rotation as Rot
HERE = os.path.dirname(os.path.abspath(__file__))
base = json.loads(subprocess.check_output([sys.executable, os.path.join(HERE, 'selfcheck-r7-v5.py')] + sys.argv[1:]))
res = json.load(open(sys.argv[1])); fr = int(sys.argv[2]) if len(sys.argv) > 2 else None
S = next(s for s in res['samples'] if fr is None or s['f'] == fr); J = {k: np.array(v) for k, v in S['J'].items()}
# pelvis frame = the one selfcheck-r7-cross.py 'hips' uses (left = right hip -> left hip, up = pelvis -> spineLower orthogonalised, front =
# left x up), so flexion / abduction here equal base['hips'] (abduction = -adduction) and add the rotation
_l = J['leftThigh'] - J['rightThigh']; _l /= np.linalg.norm(_l); _u = J['spineLower'] - J['pelvis']; _u -= _l * (_u @ _l); _u /= np.linalg.norm(_u)
qP = np.column_stack([_l, _u, np.cross(_l, _u)])
CAMS = {'q34': [-0.62, 0.38, 0.69], 'side': [0, 0.02, 1], 'ref': [0, 0.05, -1]}
def shortest(a, b):
    ax = np.cross(a, b); s = np.linalg.norm(ax); c = a @ b
    return np.eye(3) if s < 1e-12 else Rot.from_rotvec(ax / s * math.atan2(s, c)).as_matrix()
def hip(side):
    sg = 1 if side == 'left' else -1
    t = qP.T @ (J[side + 'Shin'] - J[side + 'Thigh']); t /= np.linalg.norm(t)
    s = qP.T @ (J[side + 'Foot'] - J[side + 'Shin']); s /= np.linalg.norm(s)
    flex = math.degrees(math.atan2(t[2], -t[1])); abd = math.degrees(math.asin(max(-1, min(1, sg * t[0]))))
    ref = shortest(np.array([0, -1.0, 0]), t) @ np.array([0, 0, -1.0]); ref -= t * (ref @ t); sp = s - t * (s @ t)
    rot = math.degrees(math.atan2(np.cross(ref, sp) @ t, ref @ sp)) * sg
    tw = qP @ t
    return {'flexionDeg': round(flex, 1), 'abductionDeg': round(abd, 1), 'rotationDeg': round(rot, 1), 'thighWorld': [round(float(x), 3) for x in tw],
            'thighDotCamera': {k: round(float(tw @ (np.array(v) / np.linalg.norm(v))), 2) for k, v in CAMS.items()}}
H4 = base['v4']['heightsM']
base['v6'] = {'hipAnatomical': {'left': hip('left'), 'right': hip('right')},
              'feetM': {s: {'ankle': H4['ankle'][s], 'toeTip': H4['toeTip'][s], 'lowestFootVertex': round(S['minY']['foot' + s[0].upper()] / 1000, 3)} for s in ('left', 'right')},
              'kneeIncludedDeg': base['legs']['kneeDeg']}
print(json.dumps(base, ensure_ascii=False, indent=1))
