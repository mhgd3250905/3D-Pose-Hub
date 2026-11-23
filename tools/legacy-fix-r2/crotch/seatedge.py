# [legacy-fix-r2, 2026-11-23] crotchfix-v5-r2s ("seat edge"): crotchfix-v5-r2 with the patch eased on the buttock / seat-contact vertices
# where r2 sinks the shorts deeper into the seat or mat than the unpatched mesh does (full-library regression: n-seated-squeeze floor
# +2.2 mm, t-seated-straddle-lift-1leg floor +7.6 mm). Static weights only, same vertex set and original-weights checksum as r2, so the
# same applier (tools/v5/runtime/crotchfix-v5-r1.js) takes it unchanged.
# Linear blend skinning is linear in the weights, so moving a fraction a of a vertex's weight to a target moves the vertex exactly a of the
# way to the target position (before the 4-influence / 0..255 quantisation, which the regression rerun measures). Targets (SE_MODE):
#   orig    blend a toward the original glb weights (default)
#   pelvis  move a of the thigh weights onto pelvis (tried 2026-11-23: buttocks swing far off, bump 60-90 mm; do not use)
# Fade shape (SE_SHAPE): gauss (default) = one smooth bind-space bump around the sinking vertices, scaled just enough; env = per-vertex
# required fade + smoothing envelope (per-vertex fades left 8 mm spikes on t-seated-straddle-lift-1leg).
# required a = smallest fade that keeps every sampled frame's lowest patched vertex within MARGIN mm of the unpatched lowest vertex (or of the seat
# when the unpatched mesh stays above it), spread over the welded mesh as a smooth upper envelope (SE_RINGS x max(required, 1-ring mean)).
#   python3 seatedge.py <mesh.json> <r2.weights.json> <out.weights.json> <dump.json>...
import json, os, sys, numpy as np
import regress as R
MARGIN = float(os.environ.get('SE_MARGIN', 1.0)); RINGS = int(os.environ.get('SE_RINGS', 12)); MODE = os.environ.get('SE_MODE', 'orig')
SHAPE = os.environ.get('SE_SHAPE', 'gauss'); SIGMA = float(os.environ.get('SE_SIGMA', 0.05))

def target_weights(M, si1, sw1, idx):
    nb = len(M['bones']); n = len(idx); W1 = np.zeros((n, nb)); WT = np.zeros((n, nb)); r = np.arange(n)
    for c in range(4): np.add.at(W1, (r, si1[idx, c]), sw1[idx, c])
    if MODE == 'orig':
        for c in range(4): np.add.at(WT, (r, M['si'][idx, c]), M['sw'][idx, c])
    else:
        WT[:] = W1; th = [M['bones'].index('leftThigh'), M['bones'].index('rightThigh')]; pel = M['bones'].index('pelvis')
        WT[:, pel] += WT[:, th].sum(1); WT[:, th] = 0
    return W1, WT

def to_si_sw(Wd):
    o = np.argsort(-Wd, axis=1)[:, :4]; w = np.take_along_axis(Wd, o, 1); w = w / w.sum(1, keepdims=True)
    return o, w

def main():
    meshf, wf, outf, *dumps = sys.argv[1:]
    M = R.load_mesh(meshf); P = json.load(open(wf)); si1, sw1, idx = R.apply_patch(M, P)
    W1, WT = target_weights(M, si1, sw1, idx); siT, swT = to_si_sw(WT)
    siTf = si1.copy(); swTf = sw1.copy(); siTf[idx] = siT; swTf[idx] = swT
    a = np.zeros(len(idx))
    for d in dumps:
        D = json.load(open(d)); fl = D['floorY']
        for s in D['samples']:
            X0, _ = R.skin(M, s, M['si'], M['sw'], idx); X1, _ = R.skin(M, s, si1, sw1, idx); XT, _ = R.skin(M, s, siTf, swTf, idx)
            y0 = (X0[:, 1] - fl) * 1000; y1 = (X1[:, 1] - fl) * 1000; yT = (XT[:, 1] - fl) * 1000
            thr = min(0.0, y0.min()) - MARGIN
            need = np.where((y1 < thr) & (yT > y1 + 1e-6), (thr - y1) / np.maximum(1e-6, yT - y1), 0.0)
            a = np.maximum(a, np.clip(need, 0, 1))
    if SHAPE == 'gauss':   # one smooth bind-space bump: a = min(1, A * exp(-|p - c|^2 / 2 sigma^2)), c = fade-weighted centre, A = smallest that covers every vertex
        p = M['bpos'][idx]; c = (p * a[:, None]).sum(0) / max(1e-9, a.sum()); g = np.exp(-((p - c) ** 2).sum(1) / (2 * SIGMA ** 2))
        m = a > 1e-4; A = (a[m] / g[m]).max() if m.any() else 0.0; a = np.minimum(1.0, A * g); a[a < 2e-3] = 0
    else:
        inv = R.weld(M, None); nW = inv.max() + 1; W = np.zeros(nW); np.maximum.at(W, inv[idx], a)
        F = inv[M['index']]; E = np.unique(np.sort(np.r_[F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]], 1), axis=0)
        inpatch = np.zeros(nW, bool); inpatch[inv[idx]] = True; req = W.copy(); cnt = np.zeros(nW); np.add.at(cnt, E[:, 0], 1); np.add.at(cnt, E[:, 1], 1)
        for k in range(RINGS):
            acc = np.zeros(nW); np.add.at(acc, E[:, 0], W[E[:, 1]]); np.add.at(acc, E[:, 1], W[E[:, 0]])
            W = np.where(inpatch, np.maximum(req, acc / np.maximum(1, cnt)), 0)
        a = np.clip(W[inv[idx]], 0, 1)
    V = np.array(P['v'], np.int64).reshape(-1, 9).copy(); k = np.where(a > 1e-3)[0]
    si, sw = to_si_sw((1 - a[k, None]) * W1[k] + a[k, None] * WT[k])
    q = np.floor(sw * 255 + 0.5).astype(int); q[:, 0] += 255 - q.sum(1)
    V[k, 1:5] = si; V[k, 5:9] = q
    out = dict(P); out['version'] = os.environ.get('SE_VERSION', 'crotchfix-v5-r2s'); out['v'] = V.ravel().tolist()
    out['params'] = dict(P['params'], seatEdge=dict(base='crotchfix-v5-r2', mode=MODE, margin_mm=MARGIN, rings=RINGS, actions=[os.path.basename(d)[:-5] for d in dumps],
                         shape=SHAPE, sigma_m=SIGMA, faded=int(len(k)), maxFade=round(float(a.max()), 3), tool='tools/legacy-fix-r2/crotch/seatedge.py'))
    json.dump(out, open(outf, 'w'), separators=(',', ':'))
    print('mode', MODE, 'faded', len(k), 'a>0.5', int((a > 0.5).sum()), 'max', round(float(a.max()), 3))
if __name__ == '__main__': main()
