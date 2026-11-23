# [legacy-fix-r2 b4c, 2026-11-23] Band / towel tube vs the body (not the hands) on a probe2 dump: same capsule fit as b4/bandpen.py
# (each prop_band* mesh = straight capsule: principal axis, extreme projections, median radius), then for each body region the vertices
# closer than the radius to the capsule axis segment are inside the band. Used for "the band does not pass through the forearm".
# Per region: n = inside vertex count, penMaxMm = deepest, gapMm = smallest surface distance (0 when anything is inside).
#   python3 bandbody.py <dump.json> [regions, default forearmL,forearmR,upperArmL,upperArmR,torso,head]  -> one JSON line per frame
import json, sys, os, numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../probe'))
from contact import meshes, region
def capsule(P):   # = b4/bandpen.py capsule()
    c = P.mean(0); u, s, vt = np.linalg.svd(P - c, full_matrices=False); ax = vt[0]; t = (P - c) @ ax
    a, b = c + ax * t.min(), c + ax * t.max(); rad = np.median(np.linalg.norm((P - c) - np.outer(t, ax), axis=1)); return a, b, rad
def segdist(H, a, b):   # = b4/bandpen.py segdist()
    ab = b - a; t = np.clip(((H - a) @ ab) / max(1e-12, ab @ ab), 0, 1); return np.linalg.norm(H - (a + np.outer(t, ab)), axis=1)
REG = (sys.argv[2] if len(sys.argv) > 2 else 'forearmL,forearmR,upperArmL,upperArmR,torso,head').split(',')
D = json.load(open(sys.argv[1]))
for s in D['samples']:
    ms = meshes(s); caps = [capsule(m['P']) for m in ms if (m['name'] or '').startswith('prop_band') and len(m['P']) >= 6]
    row = {'f': s['f']}
    for r in REG:
        H, _ = region(ms, r, fist=False)
        if not caps or not len(H): row[r] = None; continue
        dep = np.max([rad - segdist(H, a, b) for a, b, rad in caps], axis=0)
        ins = dep[dep > 0]
        row[r] = dict(n=int(len(ins)), penMaxMm=round(float(ins.max()) * 1000 if len(ins) else 0.0, 1), gapMm=round(max(0.0, -float(dep.max())) * 1000, 1))
    print(json.dumps(row))
