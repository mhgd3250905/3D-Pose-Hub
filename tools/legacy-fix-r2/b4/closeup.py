# [legacy-fix-r2 b4, 2026-11-23] Mesh close-up sheet from a probe2 dump (offline, PIL painter, no browser; same idea as crotch-qa/closeup.py).
# Draws every dumped triangle (V5 skinned meshes by region, hub fist, props) whose centroid is within RAD of a centre point, flat-shaded,
# orthographic, from several views; optional red marking of the vertices of region A that the measure counts as inside region B
# (contact.py signed rule: majority of the 8 nearest B vertices see it behind their normal, within 30 mm).
#   python3 closeup.py <dump.json> <frame> <centre: regionName|x,y,z> <out.png> [--rad 0.12] [--mark A:B] [--views fx,fy,fz;...|axis:jointA-jointB]
#                      [--alpha region,region] [--title t]
# --views axis:leftKnee-leftAnkle = 6 views in that limb's frame (down the axis, up the axis, 4 around it); --alpha draws those regions
# see-through (alpha 0.45) so what is behind / inside them stays visible.
import json, sys, os, numpy as np
from PIL import Image, ImageDraw, ImageFont
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../probe'))
from contact import meshes, region
from scipy.spatial import cKDTree
PANEL = 420; SS = 2
COL = {'handL': (236, 190, 160), 'handR': (236, 190, 160), 'forearmL': (226, 178, 148), 'forearmR': (226, 178, 148), 'shinL': (120, 150, 200), 'shinR': (120, 150, 200),
       'thighL': (150, 175, 215), 'thighR': (150, 175, 215), 'footL': (110, 110, 120), 'footR': (110, 110, 120), 'torso': (170, 190, 170), 'pelvis': (150, 170, 150)}
def opt(k, d):
    a = sys.argv; return a[a.index(k) + 1] if k in a else d
def main():
    dump, fr, cen, out = sys.argv[1:5]; fr = int(fr); RAD = float(opt('--rad', '0.12')); mark = opt('--mark', None); title = opt('--title', ''); ALPHA = set((opt('--alpha', '') or '').split(',')) - {''}
    D = json.load(open(dump)); s = [x for x in D['samples'] if x['f'] == fr][0]; ms = meshes(s)
    if ',' in cen: C = np.array([float(v) for v in cen.split(',')])
    else: C = region(ms, cen)[0].mean(0)
    red = None
    if mark:
        a, b = mark.split(':'); A, _ = region(ms, a); B, BN = region(ms, b); t = cKDTree(B); d, _ = t.query(A); red = set()
        cand = np.where(d < 0.03)[0]
        if len(cand):
            dk, jk = t.query(A[cand], k=8); sg = np.einsum('nkj,nkj->nk', A[cand][:, None, :] - B[jk], BN[jk]); ins = (sg < 0).sum(1) > 4
            red = {tuple(np.round(A[cand][i], 5)) for i in np.where(ins)[0]}
    tris = []   # (3x3 pts, colour, is_marked)
    for m in s['meshes']:
        P = np.array(m['pos'], float).reshape(-1, 3)
        if len(P) < 3: continue
        I = np.array(m['index'], np.int64).reshape(-1, 3) if m['index'] else np.arange(len(P) - len(P) % 3).reshape(-1, 3)
        cen_t = P[I].mean(1); keep = np.linalg.norm(cen_t - C, axis=1) < RAD
        if not keep.any(): continue
        reg = m['reg']; name = m['name'] or ''
        for t in np.where(keep)[0]:
            ii = I[t]
            if reg:
                rg = reg[ii[0]]; c = COL.get(rg, (190, 190, 190))
            elif name.startswith('WebXR_Clipped_Hand_'): rg = 'fist'; c = (236, 190, 160)
            else: rg = 'prop'; c = (200, 120, 90) if 'band' in name else (120, 120, 130)
            mk = red is not None and any(tuple(np.round(P[i], 5)) in red for i in ii)
            tris.append((P[ii], c, mk, rg in ALPHA))
    hip = np.array(s['B']['pelvis'], float).reshape(4, 4).T[:3, :3]; hip = hip / np.linalg.norm(hip, axis=0)
    vs = opt('--views', None)
    if vs and vs.startswith('axis:'):
        ja, jb = vs[5:].split('-'); A = np.array(s['H'][ja]); B_ = np.array(s['H'][jb]); ax = (B_ - A) / np.linalg.norm(B_ - A)
        p1 = np.cross(ax, [0, 1.0, 0]) if abs(ax[1]) < 0.9 else np.cross(ax, [1.0, 0, 0]); p1 /= np.linalg.norm(p1); p2 = np.cross(ax, p1)
        views = [tuple(v) for v in (-ax, ax, p1, p2, -p1, -p2)]; names = ['down ' + ja + '->' + jb, 'up the axis', 'side +1', 'side +2', 'side -1', 'side -2']
    else:
        views = [tuple(float(x) for x in v.split(',')) for v in vs.split(';')] if vs else [(0, 0, 1), (1, 0, 0), (-1, 0, 0), (0, 1, 0.01), (0, 0, -1), (0, -1, 0.01)]; names = None
    try: font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 15)
    except Exception: font = ImageFont.load_default()
    cols = 3; rows = (len(views) + cols - 1) // cols
    sheet = Image.new('RGB', (PANEL * cols, PANEL * rows + 34), 'white'); dd = ImageDraw.Draw(sheet)
    dd.text((8, 8), title or f"{D['id']} f{fr}  r={RAD*1000:.0f} mm" + (f'  red = {mark} inside' if mark else ''), fill='black', font=font)
    for k, v in enumerate(views):
        cam = np.array(v, float); f = -cam / np.linalg.norm(cam); up0 = np.array([0, 1.0, 0]) if abs(f[1]) < 0.95 else np.array([0, 0, 1.0])
        r = np.cross(f, up0); r /= np.linalg.norm(r); u = np.cross(r, f); W = PANEL * SS; sc = W / (2 * RAD * 1.05)
        L = -f + u * 0.6 + r * 0.3; L /= np.linalg.norm(L)
        img = Image.new('RGB', (W, W), (246, 246, 246)); d = ImageDraw.Draw(img, 'RGBA')
        order = sorted(range(len(tris)), key=lambda i: -((tris[i][0] - C) @ f).mean())
        for i in order:
            T, c, mk, al = tris[i]; Q = T - C; n = np.cross(T[1] - T[0], T[2] - T[0]); nn = np.linalg.norm(n)
            sh = 0.4 + 0.6 * (abs(n @ L) / nn if nn > 0 else 0.5)
            col = (220, 30, 30, 255) if mk else tuple(int(x * sh) for x in c) + ((115,) if al else (255,))
            d.polygon([(W / 2 + q @ r * sc, W / 2 - q @ u * sc) for q in Q], fill=col)
        img = img.resize((PANEL, PANEL), Image.LANCZOS); sheet.paste(img, ((k % cols) * PANEL, 34 + (k // cols) * PANEL))
        dd.text(((k % cols) * PANEL + 6, 34 + (k // cols) * PANEL + 4), names[k] if names else 'view ' + ','.join(f'{x:g}' for x in v), fill='black', font=font)
    sheet.save(out, optimize=True); print('ok', out, len(tris), 'tris', 0 if red is None else len(red), 'marked verts')
if __name__ == '__main__': main()
