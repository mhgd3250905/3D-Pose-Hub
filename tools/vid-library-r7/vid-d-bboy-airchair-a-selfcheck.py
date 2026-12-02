#!/usr/bin/env python3
"""Video clip library r7 (2026-12-02, Breaking popular-science static pose No.3, air chair A): self-check numbers for vid-d-bboy-airchair-a
= selfcheck-r7-open.py (unchanged; itself selfcheck-r7.py + leg shape) plus what the air chair is judged on:
  airchair.support      the only floor contact is the right palm: support polygon = convex hull of the right-hand vertices within 4 mm
                        of the floor (selfcheck-r7.py com.supportHullXZ; the left hand and the head touch nothing); its area, size along /
                        across the fingers, the centre of mass margin (com.marginMm, + = inside) and the best margin any point of this
                        polygon could have (Chebyshev centre, 1 mm grid), and where the COM sits in the hand frame (wrist joint origin,
                        along = finger direction, thumb = world up x finger);
  airchair.wrist        right wrist extension (forearm vs finger direction), forearm vs vertical, finger direction in the world, palm
                        segments (heel / knuckle / finger) lowest vertex and contact counts;
  airchair.elbowHip     right elbow <-> torso (check-freeze bf.elbow: closest skin distance, deepest arm vertex inside the torso, arm
                        vertices within 4 mm of torso skin, torso contact point in the pelvis frame: x left, y up, z front) + elbow angle,
                        and which body level the contact is at (pelvis-frame height vs the hip joint / waist joint / lowest rib proxy);
  airchair.body         pelvis front (belly) and chest front axes in the world and their elevation above the floor (90 = face up),
                        trunk line hip-mid -> shoulder-mid vs the floor (+ = head end up), right side-bend / flexion of the pelvis -> chest,
                        head face axis (head bone +Z) and its elevation;
  airchair.hips         hip flexion / adduction (selfcheck-r7-cross.py convention), knee included angles, thigh-thigh angle and the
                        closest thigh skin (thighL>thighR / thighR>thighL), thigh and shank directions vs the world;
  airchair.heightsM     lowest skin point per region (from check-freeze floor contacts) + joint heights: head joint, lowest head vertex,
                        pelvis, knees, ankles, toes, left hand;
  airchair.clips        every mesh-level pair (> 0 = A inside B, mm, with where along B) and the limb-into-torso depths.
   python3 tools/vid-library-r7/vid-d-bboy-airchair-a-selfcheck.py <res.json> [frame]   -> JSON on stdout (needs numpy)"""
import json, math, os, subprocess, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
base = json.loads(subprocess.check_output([sys.executable, os.path.join(HERE, 'selfcheck-r7-open.py')] + sys.argv[1:]))
res = json.load(open(sys.argv[1])); fr = int(sys.argv[2]) if len(sys.argv) > 2 else None
S = next(s for s in res['samples'] if fr is None or s['f'] == fr); J = {k: np.array(v) for k, v in S['J'].items()}; H = S['H']
n = lambda v: v / np.linalg.norm(v)
r3 = lambda v: [round(float(x), 3) for x in v]
deg = lambda a, b: round(math.degrees(math.acos(float(np.clip(n(a) @ n(b), -1, 1)))), 1)
elev = lambda v: round(math.degrees(math.asin(float(np.clip(n(v)[1], -1, 1)))), 1)
def qm(q):
    x, y, z, w = q
    return np.array([[1-2*(y*y+z*z), 2*(x*y-z*w), 2*(x*z+y*w)], [2*(x*y+z*w), 1-2*(x*x+z*z), 2*(y*z-x*w)], [2*(x*z-y*w), 2*(y*z+x*w), 1-2*(x*x+y*y)]])
# ---- support polygon
hull = np.array(base['com']['supportHullXZ']); com = np.array(base['com']['world'])
def margin(q):
    best, inside = 1e9, True
    for i in range(len(hull)):
        a, b = hull[i], hull[(i + 1) % len(hull)]; e = b - a; w = q - a
        if e[0] * w[1] - e[1] * w[0] < 0: inside = False
        t = np.clip(e @ w / (e @ e), 0, 1); best = min(best, np.linalg.norm(w - e * t))
    return best if inside else -best
lo, hi = hull.min(0) - 0.01, hull.max(0) + 0.01
g = np.mgrid[lo[0]:hi[0]:0.001, lo[1]:hi[1]:0.001].reshape(2, -1).T
m = np.array([margin(q) for q in g]); cheb = g[m.argmax()]
area = 0.5 * abs(sum(hull[i][0] * hull[(i + 1) % len(hull)][1] - hull[(i + 1) % len(hull)][0] * hull[i][1] for i in range(len(hull))))
hd = S['hands']['right']; W = np.array(hd['W']); K = np.array(hd['K']); fin = n(np.array([K[0] - W[0], 0, K[2] - W[2]])); thumb = np.cross([0, 1, 0], fin)
inHand = lambda p: [round(float((np.array([p[0], 0, p[1]]) - [W[0], 0, W[2]]) @ fin) * 1000, 1), round(float((np.array([p[0], 0, p[1]]) - [W[0], 0, W[2]]) @ thumb) * 1000, 1)]
along = [(np.array([p[0], 0, p[1]]) - [W[0], 0, W[2]]) @ fin for p in hull]; across = [(np.array([p[0], 0, p[1]]) - [W[0], 0, W[2]]) @ thumb for p in hull]
support = {'contacts': {'handR4mmVerts': base['hands']['right']['contact4mmVerts'], 'otherRegionsWithin4mm': base['nonSupportContacts']},
           'hullAreaCm2': round(area * 1e4, 1), 'hullAlongFingerMm': [round(min(along) * 1000, 1), round(max(along) * 1000, 1)],
           'hullAcrossMm(+ = thumb side)': [round(min(across) * 1000, 1), round(max(across) * 1000, 1)],
           'comMarginMm': base['com']['marginMm'], 'bestPossibleMarginMm': round(float(m.max()) * 1000, 1),
           'comInHandMm[along, thumb]': inHand(com[[0, 2]]), 'chebyshevCentreInHandMm': inHand(cheb),
           'comToChebyshevMm': round(float(np.linalg.norm(com[[0, 2]] - cheb)) * 1000, 1), 'comHeightM': base['com']['heightM']}
# ---- wrist
E = J['rightForearm']
wrist = {'wristExtDeg': base['hands']['right']['wristExtDeg'], 'forearmVsVerticalDeg': base['hands']['right']['forearmVsVerticalDeg'],
         'fingerDirWorld': r3(fin), 'fingerVsFloorDeg': base['hands']['right']['fingerDirVsFloorDeg'], 'palmSegments': base['hands']['right']['palm'],
         'handTwistDeg': base['hands']['right']['handTwistDeg'], 'elbowTwistDeg': base['hands']['right']['elbowTwistDeg'],
         'wristMeshMinRadius': base['hands']['right']['wristMeshMinRadius']}
# ---- elbow / hip (pelvis frame of selfcheck-r7-cross.py: x = right hip -> left hip, y = pelvis -> spineLower, z = front)
l = n(J['leftThigh'] - J['rightThigh']); u = J['spineLower'] - J['pelvis']; u = n(u - l * (u @ l)); f = np.cross(l, u); qP = np.column_stack([l, u, f])
loc = lambda p: qP.T @ (np.array(p) - J['pelvis'])
eb = base['elbowHip']; tp = np.array(eb['torsoPoint']) if eb.get('torsoPoint') else None
elbowHip = {'closestSkinMm': eb['closestMm'], 'deepestArmVertexInTorsoMm': eb['depthMm'], 'armVertsWithin4mmOfTorso': eb['armVertsWithin4mm'],
            'elbowDeg': base['hands']['right']['elbowDeg'], 'elbowJointPelvisFrame': r3(loc(J['rightForearm'])),
            'torsoContactPelvisFrame': r3(loc(tp)) if tp is not None else None,
            'levels_pelvisFrameY': {'rightHipJoint': round(float(loc(J['rightThigh'])[1]), 3), 'spineLower(~L3)': round(float(loc(J['spineLower'])[1]), 3),
                                    'spineUpper(~T12/L1)': round(float(loc(J['spineUpper'])[1]), 3)},
            'upperArmVsTrunkDeg': deg(J['rightForearm'] - J['rightUpperArm'], (J['leftThigh'] + J['rightThigh']) / 2 - (J['leftUpperArm'] + J['rightUpperArm']) / 2)}
# ---- body
ls = n(J['leftUpperArm'] - J['rightUpperArm']); uc = J['neck'] - J['spineUpper']; uc = n(uc - ls * (uc @ ls)); cf = np.cross(ls, uc)
hm = (J['leftThigh'] + J['rightThigh']) / 2; sm = (J['leftUpperArm'] + J['rightUpperArm']) / 2
Qh = qm(S['Q']['head']); face = Qh @ np.array([0, 0, 1.0])
Rpc = qP.T @ np.column_stack([ls, uc, cf])
lat = round(math.degrees(math.atan2(Rpc[1, 0], Rpc[0, 0])), 1)   # chest left axis tipped toward the pelvis up axis = right side-bend (+)
flex = round(math.degrees(math.atan2(Rpc[2, 1], Rpc[1, 1])), 1)
body = {'pelvisFrontWorld': r3(f), 'pelvisFrontElevDeg': elev(f), 'chestFrontWorld': r3(cf), 'chestFrontElevDeg': elev(cf),
        'trunkHipToShoulderElevDeg': elev(sm - hm), 'pelvisToChestSideBendRightDeg': lat, 'pelvisToChestFlexionDeg(V5 bones, includes the rest offset of the frames)': flex,
        'faceAxisWorld': r3(face), 'faceElevDeg': elev(face), 'headFlexDeg(+ = chin to chest)': S['headNeck']['flexDeg']}
# ---- hips / legs
def hip(s):
    t = n(J[s + 'Shin'] - J[s + 'Thigh']); sg = 1 if s == 'left' else -1
    return {'flexionDeg': round(math.degrees(math.atan2(t @ f, -(t @ u))), 1), 'adductionDeg': round(math.degrees(math.asin(-sg * (t @ l))), 1),
            'thighWorld': r3(t), 'thighElevDeg': elev(t), 'shankWorld': r3(n(J[s + 'Foot'] - J[s + 'Shin'])), 'shankElevDeg': elev(J[s + 'Foot'] - J[s + 'Shin'])}
MC = S.get('meshClip') or {}
hips = {'left': hip('left'), 'right': hip('right'), 'kneeIncludedDeg': base['legs']['kneeDeg'], 'thighToThighDeg': base['legs']['thighAngleDeg'],
        'kneeJointGapMm': round(float(np.linalg.norm(J['leftShin'] - J['rightShin'])) * 1000, 1),
        'thighSkin': {k: MC[k]['mm'] for k in ('thighL>thighR', 'thighR>thighL') if k in MC}}
fl = S['bf']['contact']
heights = {'lowestSkinMmPerRegion': {k: v['minMm'] for k, v in sorted(fl.items(), key=lambda x: x[1]['minMm'])},
           'headJointM': round(float(J['head'][1]), 3), 'headLowestVertexM': round(fl['headBone']['minMm'] / 1000, 3), 'pelvisM': round(float(J['pelvis'][1]), 3),
           'kneeM': {s: round(float(J[s + 'Shin'][1]), 3) for s in ('left', 'right')}, 'ankleM': {s: round(float(J[s + 'Foot'][1]), 3) for s in ('left', 'right')},
           'toeTipM': {s: round(H[s + 'Toe'][1], 3) for s in ('left', 'right')}, 'leftHandM': round(float(J['leftHand'][1]), 3),
           'rightElbowJointM': round(float(J['rightForearm'][1]), 3), 'rightShoulderJointM': round(float(J['rightUpperArm'][1]), 3)}
clips = {'meshClipMm': {k: {'mm': v['mm'], 'tB': v.get('tB'), 'mmBeyond35': v.get('mmBeyond35')} for k, v in sorted(MC.items(), key=lambda x: -x[1]['mm']) if v['mm'] > -1e9},
         'limbIntoTorso': base['into']}
base['airchair'] = {'support': support, 'wrist': wrist, 'elbowHip': elbowHip, 'body': body, 'hips': hips, 'heightsM': heights, 'clips': clips,
                    'leftArm': {'elbowDeg': base['hands']['left']['elbowDeg'], 'armElevDeg': elev(J['leftHand'] - J['leftUpperArm'])}}
print(json.dumps(base, ensure_ascii=False, indent=1))
