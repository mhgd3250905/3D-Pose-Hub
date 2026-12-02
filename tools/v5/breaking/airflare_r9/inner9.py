import sys, json, math, numpy as np
sys.path.insert(0, '/workspace/work/af-r8/tools')
from wt import *
path, la, lb, nl = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4])
a = json.load(open(path)); root, loc = from_anim(a); W, P = fk_seq(root, loc); CM = com(W, P)
i0, i1 = la + nl // 4, lb - nl // 4; h = CM[i0:i1][:, [0, 2]]
Am = np.c_[2 * h, np.ones(len(h))]; bb = (h ** 2).sum(1); cx, cz, k = np.linalg.lstsq(Am, bb, rcond=None)[0]; R = math.sqrt(k + cx * cx + cz * cz)
rr = np.linalg.norm(h - [cx, cz], axis=1)
print(json.dumps(dict(inner=[i0, i1], R=round(R, 3), maxdev=round(float(np.abs(rr - R).max()), 3), rms=round(float(np.sqrt(((rr - R) ** 2).mean())), 3), spread=round(float(rr.max() - rr.min()), 3))))
