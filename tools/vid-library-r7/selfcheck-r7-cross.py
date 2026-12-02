#!/usr/bin/env python3
"""Video clip library r7 (2026-12-02, crossed-knee baby): self-check numbers for vid-d-baby-freeze-cross / -cross-alt = selfcheck-r7-open.py
(itself selfcheck-r7.py + leg-shape numbers; both unchanged) plus what the crossed-knee pose is judged on:
  kneeElbow.jointDistMm        right knee joint (V5 rightShin origin) <-> left elbow joint (leftForearm origin);
  kneeElbow.meshMm             mesh-level depth of every right-leg <-> left-arm pair from --mesh-clip (> 0 = A's vertices inside B's
                               surface, < 0 = clearance); contact = the largest value of the thighR / shinR vs upperArmL / forearmL pairs;
  kneeElbow.sideOfElbow        where the knee sits around the left elbow: cosines of (elbow -> knee) with the olecranon direction
                               ('back' = away from the elbow bend, in the arm plane) and the arm-plane normal ('outside');
  kneeElbow.contactAlongUpperArm tB of the deepest thighR>upperArmL vertex bin (1 = elbow end of the upper arm);
  hips                          anatomical hip angles from the V5 bones in the pelvis frame (up = pelvis -> spineLower, left = right hip ->
                               left hip): sagittal flexion (0 = straight down the body), adduction (+ = across the midline), total;
  legClearance                  left leg vs right leg / left arm (the left leg rests on nothing).
   python3 tools/vid-library-r7/selfcheck-r7-cross.py <res.json> [frame]   -> JSON on stdout"""
import json, math, os, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__))
base = json.loads(subprocess.check_output([sys.executable, os.path.join(HERE, 'selfcheck-r7-open.py')] + sys.argv[1:]))
res = json.load(open(sys.argv[1])); fr = int(sys.argv[2]) if len(sys.argv) > 2 else None
S = next(s for s in res['samples'] if fr is None or s['f'] == fr); J, M = S['J'], S.get('meshClip') or {}
sub = lambda a, b: [x - y for x, y in zip(a, b)]; dot = lambda a, b: sum(x * y for x, y in zip(a, b)); n = lambda a: math.sqrt(dot(a, a))
nrm = lambda a: [x / n(a) for x in a]; cross = lambda a, b: [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
mm = lambda k: M[k]['mm'] if k in M and M[k]['mm'] > -1e9 else None
LS, LE, LW, RK = J['leftUpperArm'], J['leftForearm'], J['leftHand'], J['rightShin']
mid = [(a + b) / 2 for a, b in zip(LS, LW)]; ar = nrm(sub(LW, LS)); bk = sub(LE, mid); bk = nrm(sub(bk, [x * dot(bk, ar) for x in ar]))
pn = nrm(cross(sub(LW, LE), sub(LS, LE))); dk = nrm(sub(RK, LE))
pairs = ['thighR>upperArmL', 'upperArmL>thighR', 'thighR>forearmL', 'forearmL>thighR', 'shinR>upperArmL', 'upperArmL>shinR', 'shinR>forearmL', 'forearmL>shinR']
vals = {k: mm(k) for k in pairs}
up = sub(J['spineLower'], J['pelvis']); left = nrm(sub(J['leftThigh'], J['rightThigh'])); up = nrm(sub(up, [x * dot(up, left) for x in left])); front = cross(left, up)
def hip(s):
    t = nrm(sub(J[s + 'Shin'], J[s + 'Thigh'])); sg = 1 if s == 'left' else -1
    return {'flexionDeg': round(math.degrees(math.atan2(dot(t, front), -dot(t, up))), 1), 'adductionDeg': round(math.degrees(math.asin(-sg * dot(t, left))), 1),
            'fromStraightDownDeg': round(math.degrees(math.acos(max(-1, min(1, -dot(t, up))))), 1)}
base['kneeElbow'] = {
    'jointDistMm': round(n(sub(RK, LE)) * 1000, 1),
    'meshMm': vals, 'contactMm': max(v for v in vals.values() if v is not None),
    'contactAlongUpperArm': M.get('thighR>upperArmL', {}).get('tB'),
    'sideOfElbow': {'backCos': round(dot(dk, bk), 2), 'outsideCos': round(dot(dk, pn), 2)},
    'leftForearmVsVerticalDeg': base['hands']['left']['forearmVsVerticalDeg'],
}
base['hips'] = {s: hip(s) for s in ('right', 'left')}
cl = lambda ks: {k: mm(k) for k in ks if mm(k) is not None}
base['legClearance'] = {'leftLeg_vs_rightLeg': cl(['thighL>thighR', 'thighR>thighL', 'shinL>shinR', 'shinR>shinL', 'shinL>thighR', 'thighL>shinR']),
                        'leftLeg_vs_leftArm': cl(['thighL>upperArmL', 'shinL>upperArmL', 'thighL>forearmL', 'forearmL>thighL', 'upperArmL>thighL', 'shinL>forearmL', 'forearmL>shinL']),
                        'rightLeg_vs_rightArm': cl(['forearmR>thighR', 'upperArmR>thighR', 'thighR>forearmR', 'thighR>upperArmR'])}
print(json.dumps(base, ensure_ascii=False, indent=1))
