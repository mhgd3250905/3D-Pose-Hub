# [legacy-fix-r2 b1, 2026-11-23] Offline crotch regression: crotchfix-v5-r2 off vs on, mesh only (no image render).
# Input: dump-bones.mjs output per action (bone world matrices of the V5 shorts mesh CoachV3r3_3 every 10th frame) + mesh.json
# (same dumper, --mesh). Skins the mesh with the glb weights (off) and with crotchfix-v5-r2.weights.json applied exactly as
# tools/v5/runtime/crotchfix-v5-r1.js does (on). Same bone matrices for both: weights never move bones, so joint change is 0 by construction.
# Metrics per action (max over sampled frames):
#   bumpOff/bumpOn  regional crotch bump, mm (tools/legacy-audit-r1/audit.mjs crotch.bump definition: groin vertex displacement along its
#                   bind normal in the pelvis frame minus its 4 cm neighbourhood mean)
#   maxDeltaMm      largest vertex position difference on vs off (whole mesh; only the 7569 patched vertices can differ)
#   lapIncMm        largest one-ring Laplacian increase on vs off over welded patched vertices: |x - mean(1-ring)| on minus off (spike test)
#   foldsOff/On     sharp creases in the patched region: adjacent (welded) face pairs whose normals are > ~107 deg apart (dot < -0.3,
#                   tools/legacy-fix-r1 b2 folds.py rule); foldNew = max over frames of (on - off) (> 0 = new crease / fold)
#   floorNewMm      how much deeper the patched vertices go below the floor (mat top) with on than with off (0 = no new floor penetration)
#   python3 regress.py <dump-dir> <mesh.json> <weights.json> <out.json> [ids...]
import json, os, sys, numpy as np

def load_mesh(p):
    m = json.load(open(p)); n = len(m['pos']) // 3
    M = dict(name=m['name'], pos=np.array(m['pos'], float).reshape(n, 3), nor=np.array(m['nor'], float).reshape(n, 3),
             si=np.array(m['si'], np.int64).reshape(n, 4), sw=np.array(m['sw'], float).reshape(n, 4), index=np.array(m['index'], np.int64).reshape(-1, 3),
             bind=np.array(m['bindMatrix']).reshape(4, 4).T, bones=m['bones'], binv=np.array(m['boneInverses']).reshape(-1, 4, 4).transpose(0, 2, 1))
    M['bpos'] = M['pos'] @ M['bind'][:3, :3].T + M['bind'][:3, 3]
    nb = M['nor'] @ np.linalg.inv(M['bind'][:3, :3]); M['bnor'] = nb / np.maximum(1e-12, np.linalg.norm(nb, axis=1, keepdims=True))
    return M

def apply_patch(M, P):
    assert P['format'] == 'v5-crotchfix-weights@1' and P['mesh'] == M['name'] and P['vertexCount'] == len(M['pos']) and P['bones'] == M['bones']
    V = np.array(P['v'], np.int64).reshape(-1, 9); idx = V[:, 0]
    # same original-weights checksum as crotchfix-v5-r1.js (weights rounded to 1e-3)
    cs = 0
    for k, i in enumerate(idx):
        for c in range(4): cs += (i % 97 + 1) * (c + 1) * int(np.floor(M['sw'][i, c] * 1000 + 0.5)) * (M['si'][i, c] + 1)
    assert cs == P['origChecksum'], ('checksum', cs, P['origChecksum'])
    si = M['si'].copy(); sw = M['sw'].copy(); si[idx] = V[:, 1:5]; sw[idx] = V[:, 5:9] / 255.0
    return si, sw, idx

def skin(M, s, si, sw, rows=None):
    B = np.array(s['B']).reshape(-1, 4, 4).transpose(0, 2, 1) @ M['binv']
    p = M['bpos'] if rows is None else M['bpos'][rows]; si = si if rows is None else si[rows]; sw = sw if rows is None else sw[rows]
    ph = np.c_[p, np.ones(len(p))]; out = np.zeros((len(p), 3))
    for k in range(4): out += sw[:, k:k + 1] * np.einsum('nij,nj->ni', B[si[:, k]][:, :3, :], ph)
    MW = np.array(s['mw']).reshape(4, 4).T
    return out @ MW[:3, :3].T + MW[:3, 3], B

def groin(M):
    bi = lambda n: np.linalg.inv(M['binv'][M['bones'].index(n)])[:3, 3]
    pel0 = bi('pelvis'); L = bi('leftThigh'); R = bi('rightThigh'); hy = (L[1] + R[1]) / 2; hx = abs(L[0] - R[0]) / 2
    b = M['bpos']; sel = np.where((b[:, 1] < hy + 0.03) & (b[:, 1] > hy - 0.14) & (np.abs(b[:, 0] - pel0[0]) < 0.8 * hx))[0]
    B = b[sel] - pel0; fl = np.floor(B / 0.04).astype(int); cell = {}
    for k in range(len(sel)): cell.setdefault(tuple(fl[k]), []).append(k)
    NB = []
    for k in range(len(sel)):
        cx, cy, cz = fl[k]; nb = []
        for a in (-1, 0, 1):
            for bb in (-1, 0, 1):
                for c in (-1, 0, 1):
                    for j in cell.get((cx + a, cy + bb, cz + c), []):
                        if j != k and ((B[j] - B[k]) ** 2).sum() < 0.0016: nb.append(j)
        if len(nb) > 24: st = int(np.ceil(len(nb) / 24)); nb = [x for jj, x in enumerate(nb) if jj % st == 0]
        NB.append(np.array(nb, np.int64))
    return dict(sel=sel, B=B, N=M['bnor'][sel], NB=NB, pel=M['bones'].index('pelvis'))

def weld(M, rows):
    key = np.round(M['bpos'] / 1e-5).astype(np.int64); _, inv = np.unique(key, axis=0, return_inverse=True); inv = inv.ravel()
    return inv

def main():
    ddir, meshf, wf, outf = sys.argv[1:5]; only = set(sys.argv[5:])
    M = load_mesh(meshf); P = json.load(open(wf)); si1, sw1, idx = apply_patch(M, P)
    G = groin(M); inv = weld(M, None); nW = inv.max() + 1
    # patched region (+1 ring) rows to skin, welded topology for the Laplacian, faces touching patched vertices
    F = M['index']; pmask = np.zeros(len(M['pos']), bool); pmask[idx] = True
    fsel = F[pmask[F].any(1)]; rows = np.unique(np.r_[fsel.ravel(), G['sel']]); r_of = -np.ones(len(M['pos']), np.int64); r_of[rows] = np.arange(len(rows))
    Wf = inv[fsel]; edges = np.r_[Wf[:, [0, 1]], Wf[:, [1, 2]], Wf[:, [2, 0]]]; edges = np.unique(np.sort(edges, 1), axis=0)
    wp = np.unique(inv[idx])  # welded patched vertices
    rep = -np.ones(nW, np.int64); rep[inv[rows]] = rows  # one representative original vertex per welded vertex
    E = {}
    for fi, t in enumerate(Wf):
        for a, b in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0])): E.setdefault((min(a, b), max(a, b)), []).append(fi)
    pairs = np.array([v for v in E.values() if len(v) == 2])
    deg = np.zeros(nW); np.add.at(deg, edges[:, 0], 1); np.add.at(deg, edges[:, 1], 1)
    out = json.load(open(outf)) if os.path.exists(outf) else {}
    files = sorted(f for f in os.listdir(ddir) if f.endswith('.json'))
    for f in files:
        aid = f[:-5]
        if only and aid not in only: continue
        if aid in out and not only: continue
        D = json.load(open(os.path.join(ddir, f))); floor = D.get('floorY', 0.0)
        r = dict(bumpOff=-1e9, bumpOn=-1e9, fOff=None, fOn=None, maxDeltaMm=0.0, fDelta=None, lapIncMm=-1e9, fLap=None, foldsOff=0, foldsOn=0, foldNew=0, fFold=None, floorNewMm=0.0,
                 minYOffMm=1e9, minYOnMm=1e9, frames=len(D['samples']), stride=D['stride'], v5r2=D.get('v5r2', False))
        for s in D['samples']:
            X0, Bm = skin(M, s, M['si'], M['sw'], rows); X1, _ = skin(M, s, si1, sw1, rows)
            # pelvis world matrix (bone matrixWorld) for the bump frame
            Pw = np.array(s['B'][G['pel']]).reshape(4, 4).T; MW = np.array(s['mw']).reshape(4, 4).T; T = np.linalg.inv(Pw)
            for tag, X in (('Off', X0), ('On', X1)):
                Y = X[r_of[G['sel']]] @ T[:3, :3].T + T[:3, 3]
                # bind positions in the pelvis frame: bind world of pelvis bone = inv(binv) with mesh at bind; audit uses pelvis0 translation only
                D0 = Y - G['B']
                best = -1e9
                for k, nb in enumerate(G['NB']):
                    if len(nb) < 6: continue
                    v = (D0[k] - D0[nb].mean(0)) @ G['N'][k]
                    if v > best: best = v
                if best * 1000 > r['bump' + tag]: r['bump' + tag] = best * 1000; r['f' + tag] = s['f']
            dmax = np.linalg.norm(X1 - X0, axis=1).max() * 1000
            if dmax > r['maxDeltaMm']: r['maxDeltaMm'] = dmax; r['fDelta'] = s['f']
            for X, nm in ((X0, 'L0'), (X1, 'L1')):
                Wx = np.zeros((nW, 3)); Wx[inv[rows]] = X
                acc = np.zeros((nW, 3)); np.add.at(acc, edges[:, 0], Wx[edges[:, 1]]); np.add.at(acc, edges[:, 1], Wx[edges[:, 0]])
                lap = np.linalg.norm(Wx[wp] - acc[wp] / np.maximum(1, deg[wp])[:, None], axis=1)
                if nm == 'L0': L0 = lap
                else: L1 = lap
            li = (L1 - L0).max() * 1000
            if li > r['lapIncMm']: r['lapIncMm'] = li; r['fLap'] = s['f']
            def folds(X):
                a, b, c = X[r_of[fsel[:, 0]]], X[r_of[fsel[:, 1]]], X[r_of[fsel[:, 2]]]; n = np.cross(b - a, c - a)
                n = n / np.maximum(1e-15, np.linalg.norm(n, axis=1, keepdims=True)); return int(((n[pairs[:, 0]] * n[pairs[:, 1]]).sum(1) < -0.3).sum())
            k0, k1 = folds(X0), folds(X1); r['foldsOff'] = max(r['foldsOff'], k0); r['foldsOn'] = max(r['foldsOn'], k1)
            if k1 - k0 > r['foldNew']: r['foldNew'] = k1 - k0; r['fFold'] = s['f']
            y0 = (X0[r_of[idx]][:, 1].min() - floor) * 1000; y1 = (X1[r_of[idx]][:, 1].min() - floor) * 1000
            r['minYOffMm'] = min(r['minYOffMm'], y0); r['minYOnMm'] = min(r['minYOnMm'], y1)
            r['floorNewMm'] = max(r['floorNewMm'], max(0.0, -y1) - max(0.0, -y0))
        for k in list(r):
            if isinstance(r[k], float): r[k] = round(r[k], 1)
        out[aid] = r; json.dump(out, open(outf, 'w'), indent=0)
        print(aid, json.dumps(r), flush=True)

if __name__ == '__main__': main()
