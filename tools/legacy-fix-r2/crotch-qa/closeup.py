# [legacy-fix-r2 crotch QA, 2026-11-23] Crotch close-up, crotchfix-v5-r2 off vs on, same frame (the frame with the most new sharp face pairs).
# Offline: skins the V5 shorts mesh (CoachV3r3_3, mesh.json) with the bone matrices dump-bones.mjs saved for that frame, with the original
# weights (off) and with crotchfix-v5-r2 (on), exactly as regress.py does; flat-shaded orthographic painter render with PIL (no browser).
# Rows: 3 views in the pelvis frame (front-low, back-low, toward the new folds); columns: off | on | on with the new sharp face pairs in red.
#   python3 closeup.py <dump-dir> <mesh.json> <r2.weights.json> <out-dir> <id>:<frame> ...
import json, os, sys, numpy as np
from PIL import Image, ImageDraw, ImageFont
sys.path.insert(0, os.environ.get('CROTCH_DIR', os.path.join(os.path.dirname(os.path.abspath(__file__)), '../crotch'))); import regress as R
PANEL = 300; SS = 2; RAD = 0.2
def render(X, F, nrm, cam, ctr, mark=None, base=(176, 186, 200)):
    f = -cam / np.linalg.norm(cam); up0 = np.array([0, 1.0, 0]) if abs(f[1]) < 0.95 else np.array([0, 0, 1.0])
    r = np.cross(f, up0); r /= np.linalg.norm(r); u = np.cross(r, f)
    P = X - ctr; xs = P @ r; ys = P @ u; zs = P @ f
    tri_d = zs[F].mean(1); vis = (nrm @ f) < 0.0 + 1  # draw both sides, shade abs
    sc = PANEL * SS / (2 * RAD * 0.85); W = PANEL * SS
    px = W / 2 + xs * sc; py = W / 2 - ys * sc
    L = np.array(-f + u * 0.6 + r * 0.3); L /= np.linalg.norm(L)
    sh = 0.35 + 0.65 * np.abs(nrm @ L); back = (nrm @ f) > 0
    img = Image.new('RGB', (W, W), (245, 245, 245)); d = ImageDraw.Draw(img)
    for t in np.argsort(-tri_d):
        c = tuple(int(v * sh[t] * (0.8 if back[t] else 1)) for v in base)
        if mark is not None and mark[t]: c = (220, 40, 40)
        d.polygon([(px[i], py[i]) for i in F[t]], fill=c)
    return img.resize((PANEL, PANEL), Image.LANCZOS)
def main():
    ddir, meshf, wf, outd, *jobs = sys.argv[1:]
    M = R.load_mesh(meshf); P = json.load(open(wf)); si1, sw1, idx = R.apply_patch(M, P)
    inv = R.weld(M, None); pm = np.zeros(len(M['pos']), bool); pm[idx] = True; Fall = M['index']; pel = M['bones'].index('pelvis')
    fsel = np.where(pm[Fall].any(1))[0]; Wf = inv[Fall[fsel]]; E = {}
    for k, t in enumerate(Wf):
        for a, b in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0])): E.setdefault((min(a, b), max(a, b)), []).append(k)
    pairs = np.array([v for v in E.values() if len(v) == 2])
    try: font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 16)
    except Exception: font = ImageFont.load_default()
    os.makedirs(outd, exist_ok=True); res = {}
    for job in jobs:
        aid, fr = job.split(':'); fr = int(fr); D = json.load(open(os.path.join(ddir, aid + '.json'))); s = [x for x in D['samples'] if x['f'] == fr][0]
        X0, _ = R.skin(M, s, M['si'], M['sw']); X1, _ = R.skin(M, s, si1, sw1)
        Pw = np.array(s['B'][pel]).reshape(4, 4).T; MW = np.array(s['mw']).reshape(4, 4).T; Rw = (MW[:3, :3] @ Pw[:3, :3]); Rw = Rw / np.linalg.norm(Rw, axis=0)
        ctr = X0[idx].mean(0)
        keep = np.where((np.linalg.norm(X0[Fall].mean(1) - ctr, axis=1) < RAD * 1.1) | (np.linalg.norm(X1[Fall].mean(1) - ctr, axis=1) < RAD * 1.1))[0]
        F = Fall[keep]
        def fn(X):
            a, b, c = X[F[:, 0]], X[F[:, 1]], X[F[:, 2]]; n = np.cross(b - a, c - a); return n / np.maximum(1e-15, np.linalg.norm(n, axis=1, keepdims=True))
        def folds(X):
            a, b, c = X[Fall[fsel, 0]], X[Fall[fsel, 1]], X[Fall[fsel, 2]]; n = np.cross(b - a, c - a); n /= np.maximum(1e-15, np.linalg.norm(n, axis=1, keepdims=True))
            return (n[pairs[:, 0]] * n[pairs[:, 1]]).sum(1) < -0.3
        k0, k1 = folds(X0), folds(X1); newp = pairs[k1 & ~k0]
        mk = np.zeros(len(Fall), bool); mk[fsel[newp.ravel()]] = True; mark = mk[keep]
        # toward the new folds: from patch centre to the new-fold centroid (fallback: below)
        if len(newp): fc = X1[Fall[fsel[newp.ravel()]]].reshape(-1, 3).mean(0); vf = fc - ctr; vf = vf / max(1e-9, np.linalg.norm(vf))
        else: vf = Rw @ np.array([0, -1.0, 0])
        views = [('front-low', Rw @ np.array([0, -0.6, 1.0])), ('back-low', Rw @ np.array([0, -0.6, -1.0])), ('to new\nfolds', vf + 0.0)]
        n0, n1 = fn(X0), fn(X1)
        sheet = Image.new('RGB', (PANEL * 3 + 110, PANEL * 3 + 60), 'white'); d = ImageDraw.Draw(sheet)
        d.text((8, 6), f'{aid}  f{fr}  sharp pairs off {int(k0.sum())} -> on {int(k1.sum())} (net +{int(k1.sum()-k0.sum())}; pairs new in on: {int(len(newp))})  patch crotchfix-v5-r2', fill='black', font=font)
        for j, h in enumerate(['OFF (orig weights)', 'ON (r2)', 'ON + new sharp pairs red']): d.text((110 + j * PANEL + 8, 32), h, fill='black', font=font)
        for i, (nm, cv) in enumerate(views):
            d.text((6, 60 + i * PANEL + PANEL // 2), nm, fill='black', font=font)
            for j, (X, n, m) in enumerate(((X0, n0, None), (X1, n1, None), (X1, n1, mark))):
                sheet.paste(render(X, F, n, cv, ctr, m), (110 + j * PANEL, 56 + i * PANEL))
        of = os.path.join(outd, f'{aid}_f{fr:03d}.png'); sheet.save(of, optimize=True)
        res[aid] = dict(frame=fr, newFoldPairs=int(len(newp)), foldsOff=int(k0.sum()), foldsOn=int(k1.sum()), png=os.path.basename(of))
        print(json.dumps({aid: res[aid]}), flush=True)
    rf = os.path.join(outd, 'closeup.json'); old = json.load(open(rf)) if os.path.exists(rf) else {}; old.update(res); json.dump(old, open(rf, 'w'), indent=1, ensure_ascii=False)
if __name__ == '__main__': main()
