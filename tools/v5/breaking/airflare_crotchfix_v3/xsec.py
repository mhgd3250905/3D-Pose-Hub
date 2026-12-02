import json, base64, sys, numpy as np
from scipy.spatial import ConvexHull
TS = np.round(np.arange(-0.04, 0.301, 0.02), 3)
def load(tag):
    d = json.load(open(f'm_{tag}.json')); return d
def minwidth(P2):
    if len(P2) < 5: return np.nan, np.nan
    h = ConvexHull(P2); H = P2[h.vertices]; best = 1e9
    for i in range(len(H)):
        e = H[(i + 1) % len(H)] - H[i]; e = e / np.linalg.norm(e); nrm = np.array([-e[1], e[0]]); w = (H - H[i]) @ nrm; best = min(best, w.max() - w.min())
    return best, 2 * np.sqrt(h.volume / np.pi)
def prof(d, f, side):
    X = np.frombuffer(base64.b64decode(d['frames'][str(f)]), np.float32).reshape(-1, 3).astype(float); J = d['joints'][str(f)]
    H, K = np.array(J['lt' if side == 'L' else 'rt']), np.array(J['ls' if side == 'L' else 'rs']); Ho, Ko = np.array(J['rt' if side == 'L' else 'lt']), np.array(J['rs' if side == 'L' else 'ls'])
    dv = (K - H) / np.linalg.norm(K - H); do = (Ko - Ho) / np.linalg.norm(Ko - Ho)
    t = (X - H) @ dv; r = np.linalg.norm(X - H - np.outer(t, dv), axis=1)
    to = (X - Ho) @ do; ro = np.linalg.norm(X - Ho - np.outer(to, do), axis=1)
    mine = (r < 0.17) & ((r < ro) | (to < -0.02))
    a = np.cross(dv, [0, 1, 0]); a /= np.linalg.norm(a); b = np.cross(dv, a)
    out = []
    for tt in TS:
        m = mine & (np.abs(t - tt) < 0.007); P2 = np.c_[(X[m] - H) @ a, (X[m] - H) @ b]; out.append(minwidth(P2) if m.sum() >= 5 else (np.nan, np.nan))
    return np.array(out)
def neck(w):
    w = np.asarray(w); best = 0; at = None
    for i in range(1, len(w) - 1):
        if np.isnan(w[i]): continue
        env = min(np.nanmax(w[:i]), np.nanmax(w[i + 1:])); dp = env - w[i]
        if dp > best: best, at = dp, TS[i]
    return best, at
if __name__ == '__main__':
    tags = sys.argv[1].split(','); frames = [136, 201, 576, 303, 401]; R = {}
    for tg in tags:
        d = load(tg)
        for f in frames:
            for s in 'LR': R[(tg, f, s)] = prof(d, f, s)
    np.save('xsec.npy', {str(k): v for k, v in R.items()}, allow_pickle=True)
    for f in frames:
        for s in 'LR':
            print(f'f{f} {s}  t(cm): ' + ' '.join('%5.0f' % (x * 100) for x in TS))
            for tg in tags:
                w = R[(tg, f, s)][:, 0]; nk, at = neck(w)
                print('  %-8s minW ' % tg + ' '.join('%5.1f' % (x * 100) for x in w) + '   neck %.1f cm @%s' % (nk * 100, at))
