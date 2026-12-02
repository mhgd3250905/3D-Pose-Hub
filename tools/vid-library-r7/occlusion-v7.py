#!/usr/bin/env python3
"""Video clip library r7 v7 (2026-12-02, baby freeze v7): how much of one body region is hidden behind another in a review view.
Input: a check-freeze-v7.mjs run (res.json with viewKp[<frame>-<view>].cam = camera position / target / fov / up, as rendered) and its
--mesh-dump <dir>/<frame>-mesh.json (skinned V5 body as drawn: world vertices, triangles, region per vertex by largest skin weight).
Software z-buffer at the render size (480 px, same perspective camera): for the target regions (default shinL + footL) it rasterizes
  coverage   = pixels the target covers when drawn alone;
  visible    = of those, pixels where the front-most surface of the whole body is the target;
  hiddenBy   = of those, pixels whose front-most surface is each other region (thighL = hidden behind the left thigh).
A triangle belongs to a region when at least two of its vertices do. Silhouette ink (outline meshes) is not drawn, so the numbers are
for the body surface; the ink line adds a few px of extra cover at the edges.
   python3 tools/vid-library-r7/occlusion-v7.py <res.json> <mesh-dir> <frame> <view> [shinL,footL] [occluder=thighL]   -> JSON"""
import json, math, os, sys
import numpy as np


def look(cam):
    p, t, up = np.array(cam['pos']), np.array(cam['target']), np.array(cam['up'], float)
    z = p - t; z /= np.linalg.norm(z); x = np.cross(up, z); x /= np.linalg.norm(x); y = np.cross(z, x)
    return p, x, y, z


def raster(V, F, cam, size):
    p, x, y, z = look(cam)
    rel = V - p; cx, cy, cz = rel @ x, rel @ y, rel @ z          # camera space, looking down -z
    f = 1 / math.tan(math.radians(cam['fov']) / 2)
    d = -cz; sx = (cx * f / cam.get('aspect', 1) / d + 1) / 2 * size; sy = (1 - cy * f / d) / 2 * size
    zb = np.full((size, size), np.inf); idb = np.full((size, size), -1, np.int64)
    P = np.stack([sx, sy, d], 1)
    for ti, (a, b, c) in enumerate(F):
        A, B, C = P[a], P[b], P[c]
        x0, x1 = int(max(0, math.floor(min(A[0], B[0], C[0])))), int(min(size - 1, math.ceil(max(A[0], B[0], C[0]))))
        y0, y1 = int(max(0, math.floor(min(A[1], B[1], C[1])))), int(min(size - 1, math.ceil(max(A[1], B[1], C[1]))))
        if x1 < x0 or y1 < y0: continue
        den = (B[1] - C[1]) * (A[0] - C[0]) + (C[0] - B[0]) * (A[1] - C[1])
        if abs(den) < 1e-12: continue
        gx, gy = np.meshgrid(np.arange(x0, x1 + 1) + 0.5, np.arange(y0, y1 + 1) + 0.5)
        w0 = ((B[1] - C[1]) * (gx - C[0]) + (C[0] - B[0]) * (gy - C[1])) / den
        w1 = ((C[1] - A[1]) * (gx - C[0]) + (A[0] - C[0]) * (gy - C[1])) / den
        w2 = 1 - w0 - w1
        m = (w0 >= 0) & (w1 >= 0) & (w2 >= 0)
        if not m.any(): continue
        dz = 1 / (w0 / A[2] + w1 / B[2] + w2 / C[2])           # perspective-correct depth
        sub = zb[y0:y1 + 1, x0:x1 + 1]; si = idb[y0:y1 + 1, x0:x1 + 1]
        w = m & (dz < sub); sub[w] = dz[w]; si[w] = ti
    return zb, idb


def measure(res, meshdir, frame, view, targets=('shinL', 'footL'), occluder='thighL', size=None):
    R = json.load(open(res)); cam = R['viewKp']['%d-%s' % (frame, view)]['cam']; size = size or R.get('size', 480)
    M = json.load(open(os.path.join(meshdir, '%04d-mesh.json' % frame)))
    V = np.array(M['pos']).reshape(-1, 3); F = np.array(M['idx']).reshape(-1, 3); reg = np.array(M['reg']); names = M['names']
    r3 = reg[F]
    treg = np.where((r3[:, 0] == r3[:, 1]) | (r3[:, 0] == r3[:, 2]), r3[:, 0], np.where(r3[:, 1] == r3[:, 2], r3[:, 1], r3[:, 0]))
    tid = [names.index(t) for t in targets if t in names]
    tmask = np.isin(treg, tid)
    _, idA = raster(V, F, cam, size)
    _, idT = raster(V, F[tmask], cam, size)
    cov = idT >= 0; front = np.where(idA >= 0, treg[np.maximum(idA, 0)], -1)
    n = int(cov.sum()); vis = int((cov & np.isin(front, tid)).sum())
    hid = {names[k]: int((cov & (front == k)).sum()) for k in set(front[cov].tolist()) if k >= 0 and k not in tid}
    oc = hid.get(occluder, 0)
    return {'frame': frame, 'view': view, 'targets': list(targets), 'coveragePx': n, 'visiblePx': vis, 'hiddenByPx': hid,
            'hiddenByOccluderFrac': round(oc / n, 3) if n else None, 'occluder': occluder,
            'hiddenAnyFrac': round(1 - vis / n, 3) if n else None, 'cam': cam}


if __name__ == '__main__':
    a = sys.argv[1:]
    tg = tuple(a[4].split(',')) if len(a) > 4 else ('shinL', 'footL')
    print(json.dumps(measure(a[0], a[1], int(a[2]), a[3], tg, a[5] if len(a) > 5 else 'thighL')))
