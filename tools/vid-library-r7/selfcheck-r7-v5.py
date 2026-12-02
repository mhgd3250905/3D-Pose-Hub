#!/usr/bin/env python3
"""Video clip library r7 v5 (2026-12-02, folded-waist crossed-knee baby): self-check numbers for vid-d-baby-freeze-v5 = selfcheck-r7-v4.py
(unchanged; itself selfcheck-r7-cross.py + leg angles / heights / hips stack / trunk angle / thigh into torso) plus what v5 is judged on:
  v5.spine          the V5 spine as rendered: fitSpine split (a, b) and, per V5 spine joint, the rotation of the segment above against the
                    segment below decomposed as R = Ry(twist) Rz(lateral) Rx(flexion) in the lower segment's frame (x left, y up toward
                    the head, z front; + flexion = forward, + lateral = toward the body's right side, + twist = chest turned to the left),
                    joints: spineLower (~L3, carries the lower lumbar), spineUpper (~T12/L1), torso (~T7); plus the total pelvis -> chest;
  v5.leftLeg        thigh direction vs the pelvis frame (+ back = posterior, + head = toward the head) and vs the world (+ up), knee
                    included angle, ankle / toe heights;
  v5.rightLegHip    right hip anatomical flexion / adduction (= base hips.right), for the "not more hip flexion" comparison with v4.
   python3 tools/vid-library-r7/selfcheck-r7-v5.py <res.json> [frame]   -> JSON on stdout (needs numpy + scipy)"""
import json, math, os, subprocess, sys
import numpy as np
from scipy.spatial.transform import Rotation as Rot
HERE = os.path.dirname(os.path.abspath(__file__))
base = json.loads(subprocess.check_output([sys.executable, os.path.join(HERE, 'selfcheck-r7-v4.py')] + sys.argv[1:]))
res = json.load(open(sys.argv[1])); fr = int(sys.argv[2]) if len(sys.argv) > 2 else None
S = next(s for s in res['samples'] if fr is None or s['f'] == fr); J, Q, sp = S['J'], S['Q'], S['spine']
M = {n: Rot.from_quat(Q[n]).as_matrix() for n in ('pelvis', 'spineUpper', 'torso')}
def slerp(A, B, t): return A @ Rot.from_rotvec(Rot.from_matrix(A.T @ B).as_rotvec() * t).as_matrix()
def eul(Rm):
    e = Rot.from_matrix(Rm).as_euler('YZX', degrees=True); return {'flex': round(e[2], 1), 'lat': round(e[1], 1), 'twist': round(e[0], 1), 'total': round(math.degrees(Rot.from_matrix(Rm).magnitude()), 1)}
SL = slerp(M['pelvis'], M['torso'], sp['a']) if sp.get('fitted') else None
SU = M['spineUpper']
joints = {'spineLower (~L3)': eul(M['pelvis'].T @ SL) if SL is not None else None, 'spineUpper (~T12/L1)': eul(SL.T @ SU) if SL is not None else None,
          'torso (~T7)': eul(SU.T @ M['torso'])}
qP = M['pelvis']; v = np.array(J['leftShin']) - np.array(J['leftThigh']); v = v / np.linalg.norm(v)
base['v5'] = {
    'spine': {'fitSplit': [round(sp.get('a', 0), 4), round(sp.get('b', 0), 4)], 'stretchM': sp.get('stretch'), 'residualM': sp.get('e'),
              'perJointDeg': joints, 'totalPelvisToChestDeg': eul(qP.T @ M['torso'])},
    'leftLeg': {'thighVsPelvis': {'back': round(float(-v @ qP[:, 2]), 2), 'towardHead': round(float(v @ qP[:, 1]), 2), 'left': round(float(v @ qP[:, 0]), 2)},
                'thighWorldUp': round(float(v[1]), 2), 'kneeIncludedDeg': base['legs']['kneeDeg']['left'],
                'ankleM': base['v4']['heightsM']['ankle']['left'], 'toeTipM': base['v4']['heightsM']['toeTip']['left'], 'kneeM': base['v4']['heightsM']['knee']['left']},
    'rightLegHip': base['hips']['right'],
}
print(json.dumps(base, ensure_ascii=False, indent=1))
