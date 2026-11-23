# [legacy-fix-r2 b4, 2026-11-23] Hand <-> band / towel tube penetration on probe2 dumps, by capsule geometry instead of the mesh-sign rule.
# measure.py signs a hand vertex by the pseudo-normal of the nearest band triangles; a band that ENDS inside a fist is an open tube there,
# so fist vertices beyond the open end are signed "inside" with the distance to the rim (up to the 25 mm cap) although nothing is inside
# the band. Here each band mesh (prop_band*) is fitted as a straight capsule (axis = principal direction of its vertices, ends = extreme
# projections, radius = median radial distance) and a hand vertex (V5 hand region + hub fist) is inside when it is closer than the radius
# to the axis SEGMENT: depth = r - distance. Per hand: penMm = 8th deepest inside vertex over all bands (same 8th-vertex rule as
# measure.py), penMaxMm = deepest, gapMm = smallest surface distance (0 when inside), n = inside vertex count.
#   python3 bandpen.py <dump.json>  -> one JSON line per frame
import json, sys, os, numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../probe'))
from contact import meshes, region
def capsule(P):
    c = P.mean(0); u, s, vt = np.linalg.svd(P - c, full_matrices=False); ax = vt[0]; t = (P - c) @ ax
    a, b = c + ax * t.min(), c + ax * t.max(); rad = np.median(np.linalg.norm((P - c) - np.outer(t, ax), axis=1)); return a, b, rad
def segdist(H, a, b):
    ab = b - a; t = np.clip(((H - a) @ ab) / max(1e-12, ab @ ab), 0, 1); return np.linalg.norm(H - (a + np.outer(t, ab)), axis=1)
D = json.load(open(sys.argv[1]))
for s in D['samples']:
    ms = meshes(s); caps = [capsule(m['P']) for m in ms if (m['name'] or '').startswith('prop_band') and len(m['P']) >= 6]
    row = {'f': s['f']}
    for side, r in (('left', 'handL'), ('right', 'handR')):
        H, _ = region(ms, r)
        if not caps or not len(H): row[side] = None; continue
        dep = np.max([rad - segdist(H, a, b) for a, b, rad in caps], axis=0)   # >0 inside the nearest-in-depth band
        ins = np.sort(dep[dep > 0])[::-1]
        row[side] = dict(penMm=round(float(ins[7]) * 1000 if len(ins) >= 8 else 0.0, 1), penMaxMm=round(float(ins[0]) * 1000 if len(ins) else 0.0, 1),
                         gapMm=round(max(0.0, -float(dep.max())) * 1000, 1), n=int(len(ins)))
    print(json.dumps(row))
