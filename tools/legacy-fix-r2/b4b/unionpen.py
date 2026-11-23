# [legacy-fix-r2 b4b, 2026-11-23] Signed distance of region A to the UNION of regions B1+B2+... on a probe2 dump (contact.py signed rule).
# measure.py signs A against one region at a time; each V5 region is an open piece of the skin, so an A vertex next to the cut edge of B
# (e.g. a hand at the wrist seam of the other arm's forearm, or at the pelvis / thigh seam) can be signed "inside" B with the distance to
# the edge (reads -25..-30 mm) although it is outside the closed body surface. Against the union (forearm + its hand; thigh + pelvis) the
# seam is closed and the reading is the real one.   python3 unionpen.py <dump.json> <A> <B1,B2,...>   -> one JSON line per frame
import json, sys, os, numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../probe'))
from contact import meshes, region, signed
D = json.load(open(sys.argv[1])); A = sys.argv[2]; Bs = sys.argv[3].split(',')
for s in D['samples']:
    ms = meshes(s); P, _ = region(ms, A); R = [region(ms, b) for b in Bs]
    row = {'f': s['f'], **{A + '|' + b: round(signed(P, r[0], r[1])[0], 1) for b, r in zip(Bs, R)},
           A + '|' + '+'.join(Bs): round(signed(P, np.concatenate([r[0] for r in R]), np.concatenate([r[1] for r in R]))[0], 1)}
    print(json.dumps(row))
