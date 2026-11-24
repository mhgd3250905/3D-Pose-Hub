# [legacy-fix-r2 b2] contact offset per sampled frame for one hand (world metres), from a probe2 dump:
#   python3 offset.py <dump.json> <handL|handR> <target: region name | prop> <want_mm> [frame: world|hips|chest]
# gap > want: move along (closest target point - closest hand point) by gap - want; inside (pen): move along the target normal at the
# deepest point by pen + want. 'prop' = nearest prop surface (measure.py rules). Output JSON [[t, [dx, dy, dz]], ...] in the hand
# target's frame: world as is; hips / chest = the V5 pelvis / torso bone world rotation (= the hub's) inverted onto the offset.
import json, sys, numpy as np
sys.path.insert(0, __file__.rsplit('/', 1)[0]); sys.path.insert(0, __file__.rsplit('/', 2)[0] + '/probe')
from contact import meshes, region, mat
from measure import is_prop, tris, closest_on_tri
from scipy.spatial import cKDTree
D = json.load(open(sys.argv[1])); hr, tg, want = sys.argv[2], sys.argv[3], float(sys.argv[4]) / 1000; fr = sys.argv[5] if len(sys.argv) > 5 else 'world'
out = []
for s in D['samples']:
    ms = meshes(s); H, _ = region(ms, hr)
    if tg == 'prop':
        head = np.array(s['B']['head'], float).reshape(4, 4).T[:3, 3]; best = None
        for m in s['meshes']:
            P = np.array(m['pos'], float).reshape(-1, 3)
            if len(P) < 3 or not is_prop(m, P, head): continue
            P, I = tris(m); A, B, C = P[I[:, 0]], P[I[:, 1]], P[I[:, 2]]; fn = np.cross(B - A, C - A); fn /= np.maximum(1e-12, np.linalg.norm(fn, axis=1, keepdims=True))
            # every hand vertex vs every triangle is too much: hand vertices nearest the prop's vertices first
            t = cKDTree(P); d0, _ = t.query(H); cand = np.argsort(d0)[:200]
            for i in cand:
                q = closest_on_tri(np.repeat(H[i:i + 1], len(A), 0), A, B, C); d = np.linalg.norm(q - H[i], axis=1); j = int(np.argmin(d))
                tie = d <= d[j] + 1e-6; pn = fn[tie].sum(0); sg = np.sign((H[i] - q[j]) @ pn) or 1
                sd = sg * d[j]
                if best is None or sd < best[0]: best = (sd, H[i], q[j], pn / max(1e-12, np.linalg.norm(pn)))
        sd, p, q, n = best
    else:
        T, TN = region(ms, tg); t = cKDTree(T); d, j = t.query(H); k = int(np.argmin(d))
        # signed: the most negative (p - q).n among hand points within 30 mm
        cand = np.where(d < 0.03)[0]
        if len(cand):
            sdv = np.einsum('ij,ij->i', H[cand] - T[j[cand]], TN[j[cand]]); kk = int(np.argmin(sdv))
            if sdv[kk] < 0: k = cand[kk]
        p, q, n = H[k], T[j[k]], TN[j[k]]; sd = float((p - q) @ n) if (p - q) @ n < 0 else float(np.linalg.norm(p - q))
    if sd < 0: off = n * (-sd + want)
    else: off = (q - p) / max(1e-9, np.linalg.norm(q - p)) * (sd - want) if sd > want else np.zeros(3)
    if fr != 'world':
        Mx = mat(s['B']['pelvis' if fr == 'hips' else 'torso']); R = Mx[:3, :3] / np.linalg.norm(Mx[:3, :3], axis=0); off = R.T @ off
    out.append([s['f'] / 30, [round(float(x), 5) for x in off], round(sd * 1000, 1)])
print(json.dumps(out))
