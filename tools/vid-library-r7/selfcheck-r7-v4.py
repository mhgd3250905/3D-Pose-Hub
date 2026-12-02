#!/usr/bin/env python3
"""Video clip library r7 v4 (2026-12-02, hips-high crossed-knee baby): self-check numbers for vid-d-baby-freeze-v4 = selfcheck-r7-cross.py
(unchanged; itself selfcheck-r7-open.py / selfcheck-r7.py + knee-elbow, hip angles, leg clearances) plus what v4 is judged on:
  v4.sideViewFromFloorDeg  angle of each leg line with the floor as the side camera (world XY) shows it: hip joint -> ankle joint, hip -> toe
                           tip, and the thigh alone (0 = level, 90 = straight up);
  v4.heightsM              ankle / toe-tip / knee joint heights, lowest foot vertex (mm, from check-freeze), head joint and head-bone heights;
  v4.hipsStack             pelvis / hip-joint midpoint height and the signed distance (mm) of their ground projection to the support hull
                           (hands + head floor contact; > 0 = inside, i.e. the hips are stacked over the support);
  v4.trunkFromFloorDeg     pelvis -> neck line vs the floor (3D, and in the side view);
  v4.thighIntoTorso        mesh-level torso>thighR / torso>thighL (max depth, where along the thigh, and the worst over the distal 65 %).
   python3 tools/vid-library-r7/selfcheck-r7-v4.py <res.json> [frame]   -> JSON on stdout"""
import json, math, os, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__))
base = json.loads(subprocess.check_output([sys.executable, os.path.join(HERE, 'selfcheck-r7-cross.py')] + sys.argv[1:]))
res = json.load(open(sys.argv[1])); fr = int(sys.argv[2]) if len(sys.argv) > 2 else None
S = next(s for s in res['samples'] if fr is None or s['f'] == fr); J, H, M = S['J'], S['H'], S.get('meshClip') or {}
sub = lambda a, b: [x - y for x, y in zip(a, b)]
side = lambda a, b: round(math.degrees(math.atan2(b[1] - a[1], abs(b[0] - a[0]))), 1)
def ang3(a, b):
    v = sub(b, a); return round(math.degrees(math.asin(v[1] / math.sqrt(sum(x * x for x in v)))), 1)
hull = [tuple(p) for p in base['com']['supportHullXZ']]
def margin(q):
    best = 1e9; inside = True
    for i in range(len(hull)):
        a, b = hull[i], hull[(i + 1) % len(hull)]; e = (b[0] - a[0], b[1] - a[1]); w = (q[0] - a[0], q[1] - a[1])
        if e[0] * w[1] - e[1] * w[0] < 0: inside = False
        L2 = e[0] ** 2 + e[1] ** 2 or 1e-12; t = max(0, min(1, (e[0] * w[0] + e[1] * w[1]) / L2)); best = min(best, math.hypot(w[0] - e[0] * t, w[1] - e[1] * t))
    return round((best if inside else -best) * 1000, 1)
hm = [(a + b) / 2 for a, b in zip(J['leftThigh'], J['rightThigh'])]
clip = lambda k: {'mm': M[k]['mm'], 'tB': M[k].get('tB'), 'mmBeyond35': M[k].get('mmBeyond35'), 'tBd': M[k].get('tBd')} if k in M and M[k]['mm'] > -1e9 else None
base['v4'] = {
    'sideViewFromFloorDeg': {s: {'hipToAnkle': side(J[s + 'Thigh'], J[s + 'Foot']), 'hipToToe': side(J[s + 'Thigh'], H[s + 'Toe']), 'thigh': side(J[s + 'Thigh'], J[s + 'Shin'])} for s in ('left', 'right')},
    'legFromFloor3dDeg': {s: ang3(J[s + 'Thigh'], J[s + 'Foot']) for s in ('left', 'right')},
    'heightsM': {'ankle': {s: round(J[s + 'Foot'][1], 3) for s in ('left', 'right')}, 'toeTip': {s: round(H[s + 'Toe'][1], 3) for s in ('left', 'right')},
                 'knee': {s: round(J[s + 'Shin'][1], 3) for s in ('left', 'right')}, 'footLowestVertexMm': {'left': base['feet']['footL_minMm'], 'right': base['feet']['footR_minMm']},
                 'headJoint': round(J['head'][1], 3), 'pelvis': round(J['pelvis'][1], 3)},
    'hipsStack': {'pelvisWorld': [round(x, 3) for x in J['pelvis']], 'hipMidWorld': [round(x, 3) for x in hm],
                  'pelvisInsideSupportMm': margin((J['pelvis'][0], J['pelvis'][2])), 'hipMidInsideSupportMm': margin((hm[0], hm[2]))},
    'trunkFromFloorDeg': {'3d': ang3(J['neck'], J['pelvis']), 'sideView': side(J['neck'], J['pelvis'])},
    'thighIntoTorso': {'torso>thighR': clip('torso>thighR'), 'torso>thighL': clip('torso>thighL')},
}
print(json.dumps(base, ensure_ascii=False, indent=1))
