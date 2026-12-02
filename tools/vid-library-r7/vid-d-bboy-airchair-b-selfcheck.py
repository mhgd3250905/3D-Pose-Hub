#!/usr/bin/env python3
"""Video clip library r7 (2026-12-02, Breaking popular-science static pose No.4, air chair B): self-check numbers for vid-d-bboy-airchair-b
= the air chair A self-check (tools/vid-library-r7/vid-d-bboy-airchair-a-selfcheck.py, run unchanged: support polygon / COM margin,
wrist, elbow <-> waist, body, hips, heights, every mesh-clip pair) plus what B is judged on, under 'figure4':
  legs         left (top) knee included angle (straight = 180), left leg hip -> ankle direction and its elevation above the floor / angle
               toward the feet end (the long diagonal), right (bottom) knee included angle, right ankle joint -> left knee joint distance
               and where along the left leg (0 = hip, 1 = ankle) the right ankle sits;
  footToKnee   from the --mesh-dump of the same frame: the right FOOT skin vs the left leg skin (check-freeze --mesh-clip has no foot
               region as B, so it is measured here): closest vertex-to-vertex distance footR <-> shinL / thighL, the left-leg point it is
               at (fraction along the left leg), and the deepest footR vertex inside the shinL / thighL surface with the same polar-bin
               test as check-freeze __tsMeshClip (15 mm height x 12 deg bins about the bone axis; > 0 = inside);
  feet         lowest skin point of each foot and the toe tips above the floor.
   python3 tools/vid-library-r7/vid-d-bboy-airchair-b-selfcheck.py <res.json> <frame> <mesh.json>   -> JSON on stdout (needs numpy, scipy)"""
import json, math, os, subprocess, sys
import numpy as np
from scipy.spatial import cKDTree
HERE = os.path.dirname(os.path.abspath(__file__))
base = json.loads(subprocess.check_output([sys.executable, os.path.join(HERE, 'vid-d-bboy-airchair-a-selfcheck.py')] + sys.argv[1:3]))
res = json.load(open(sys.argv[1])); fr = int(sys.argv[2]); mesh = json.load(open(sys.argv[3]))
S = next(s for s in res['samples'] if s['f'] == fr); J = {k: np.array(v) for k, v in S['J'].items()}
n = lambda v: v / np.linalg.norm(v)
ang = lambda a, b: round(math.degrees(math.acos(float(np.clip(n(a) @ n(b), -1, 1)))), 1)
elev = lambda v: round(math.degrees(math.asin(float(np.clip(n(v)[1], -1, 1)))), 1)
along = lambda p, a, b: round(float((p - a) @ (b - a) / ((b - a) @ (b - a))), 2)
pos = np.array(mesh['pos']).reshape(-1, 3); reg = np.array(mesh['reg']); R = lambda name: pos[reg == mesh['names'].index(name)]
legL = n(J['leftFoot'] - J['leftThigh'])
legs = {'leftKneeIncludedDeg': round(180 - ang(J['leftShin'] - J['leftThigh'], J['leftFoot'] - J['leftShin']), 1),
        'leftLegHipToAnkleWorld': [round(float(x), 3) for x in legL], 'leftLegElevDeg': elev(legL),
        'leftLegVsFeetEndDeg(+X)': ang(legL * [1, 0, 1], [1, 0, 0]) if abs(legL[1]) < 0.999 else None,
        'rightKneeIncludedDeg': round(180 - ang(J['rightShin'] - J['rightThigh'], J['rightFoot'] - J['rightShin']), 1),
        'rightAnkleToLeftKneeJointMm': round(float(np.linalg.norm(J['rightFoot'] - J['leftShin'])) * 1000, 1),
        'rightAnkleAlongLeftLeg(0 hip, 1 ankle)': along(J['rightFoot'], J['leftThigh'], J['leftFoot']),
        'leftKneeAlongLeftLeg': along(J['leftShin'], J['leftThigh'], J['leftFoot'])}
AX = {'thighL': ('leftThigh', 'leftShin'), 'shinL': ('leftShin', 'leftFoot')}
def inside(a_pts, b):
    P, Q = J[AX[b][0]], J[AX[b][1]]; ax = Q - P; L = np.linalg.norm(ax); ax = ax / L
    e1 = np.array([1.0, 0, 0]) if abs(ax[0]) < 0.9 else np.array([0, 0, 1.0]); e1 = n(e1 - ax * (e1 @ ax)); e2 = np.cross(ax, e1)
    def polar(X):
        d = X - P; h = d @ ax; r = d - np.outer(h, ax); an = np.arctan2(r @ e2, r @ e1)
        return np.floor(h / 0.015).astype(int), np.floor((an + math.pi) / (math.pi / 15)).astype(int), np.linalg.norm(r, axis=1), h
    hb, ab, rb, _ = polar(R(b)); bins = {}
    for k, r in zip(hb * 100 + ab, rb): bins[k] = max(bins.get(k, -1), r)
    ha, aa, ra, h = polar(a_pts); worst, at = -1e9, None
    for k, r, hh in zip(ha * 100 + aa, ra, h):
        if hh < 0 or hh > L or k not in bins: continue
        if bins[k] - r > worst: worst, at = bins[k] - r, hh / L
    return (round(worst * 1000, 1) if worst > -1e8 else None), (round(float(at), 2) if at is not None else None)
fR = R('footR'); foot = {}
for b in ('shinL', 'thighL'):
    Bp = R(b); d, i = cKDTree(Bp).query(fR); j = int(d.argmin())
    mm, tB = inside(fR, b)
    foot[b] = {'closestMm': round(float(d[j]) * 1000, 1), 'atLeftLeg(0 hip, 1 ankle)': along(Bp[i[j]], J['leftThigh'], J['leftFoot']),
               'footVertsWithin10mm': int((d < 0.010).sum()), 'deepestFootVertInsideMm': mm, 'tB': tB}
fl = S['bf']['contact']
feet = {'lowestSkinMm': {k: fl[k]['minMm'] for k in ('footR', 'footL') if k in fl}, 'toeTipM': {s: round(S['H'][s + 'Toe'][1], 3) for s in ('left', 'right')},
        'ankleJointM': {s: round(float(J[s + 'Foot'][1]), 3) for s in ('left', 'right')}}
base['figure4'] = {'legs': legs, 'footToKnee': foot, 'feet': feet}
print(json.dumps(base, ensure_ascii=False, indent=1))
