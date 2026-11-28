import sys, json, math, numpy as np
sys.path.insert(0, '/workspace/work/af-r8/tools'); sys.path.insert(0, '/workspace/work/af-r9')
from wt import *
from armv import armv, plants
out = {}
for tag, path in (('r8', '/workspace/work/af-r8/out/breaking-airflare-r8.json'), ('r9', '/workspace/work/af-r9/out/breaking-airflare-r9.json')):
    a = json.load(open(path)); root, loc = from_anim(a); W, P = fk_seq(root, loc); rows = armv(a, W, P); jobs = []; meta = []
    for k, r in enumerate(rows):
        n = r['f1'] - r['f0']; f = r['f0'] + n // 2; s = r['hand']; h = P[s + 'Hand'][f]; sh = P[s + 'UpperArm'][f]
        t = (h + sh) / 2; rad = np.array([h[0], 0, h[2]]); rad = rad / np.linalg.norm(rad); tan = np.cross(Y3, rad)
        for vn, d in (('front', rad), ('side', tan)):
            p = t + d * 3.6; p[1] = t[1] + 0.25
            jobs.append({'f': f, 'p': p.round(4).tolist(), 't': t.round(4).tolist(), 'fov': 32, 'name': f'{k}-{vn}'})
            v = sh - h; ang_ = math.degrees(math.acos(v[1] / np.linalg.norm(v)))
            meta.append({'k': k, 'view': vn, 'f': f, 'hand': s, 'sh': sh.tolist(), 'wr': h.tolist(), 'p': p.tolist(), 't': t.tolist(), 'ang': ang_, 'peak': r['peak'], 'whole': r['whole'], 'f0': r['f0'], 'f1': r['f1']})
    json.dump(jobs, open(f'rend/arm_{tag}_jobs.json', 'w')); out[tag] = meta
json.dump(out, open('rend/arm_meta.json', 'w'))
