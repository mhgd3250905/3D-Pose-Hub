# [legacy-fix-r2 b4b, 2026-11-23] Mesh check of the wrist angle on a probe2 dump, independent of measure.py's calibrated hand axes:
# fold = angle between the forearm axis (V5 forearm bone origin -> hand bone origin) and the direction from the wrist to the mean of the
# V5 hand vertices 60-90 mm from it (metacarpal heads); axial = hand vertex positions along the forearm axis from the wrist (mm, 5/50/95 %;
# negative = beside the forearm, i.e. the hand folded back); hub = the same angle on the hub joints (elbow -> wrist vs wrist -> palm).
#   python3 wristfold.py <dump.json>  -> one JSON line per frame
import json, sys, os, numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../probe'))
from contact import meshes, region, mat, wrist
U = lambda v: np.asarray(v, float) / np.linalg.norm(v)
D = json.load(open(sys.argv[1]))
for s in D['samples']:
    ms = meshes(s); row = {'f': s['f']}
    for side, r in (('left', 'handL'), ('right', 'handR')):
        P, _ = region(ms, r); W = mat(s['B'][side + 'Hand'])[:3, 3]; f = U(W - mat(s['B'][side + 'Forearm'])[:3, 3])
        d = np.linalg.norm(P - W, axis=1); o = U(P[(d > 0.06) & (d < 0.09)].mean(0) - W); t = (P - W) @ f
        H = s['H']; hub = np.degrees(np.arccos(np.clip(U(np.array(H[side + 'Palm']) - H[side + 'Wrist']) @ U(np.array(H[side + 'Wrist']) - H[side + 'Elbow']), -1, 1)))
        e, dv = wrist(s, side)
        row[side] = dict(foldDeg=round(float(np.degrees(np.arccos(np.clip(o @ f, -1, 1)))), 1), axialMm=[round(float(x) * 1000) for x in np.percentile(t, [5, 50, 95])],
                         hubDeg=round(float(hub), 1), measExt=round(float(e), 1), measDev=round(float(dv), 1))
    print(json.dumps(row))
