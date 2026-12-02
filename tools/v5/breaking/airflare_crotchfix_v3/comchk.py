import sys, json, numpy as np
sys.path.insert(0, '/workspace/work/af-r8/tools')
from wt import *
def m(path, la=176, lb=548):
    a = json.load(open(path)); root, loc = from_anim(a); W, P = fk_seq(root, loc); CM = com(W, P)
    h = CM[la:lb][:, [0, 2]]; Am = np.c_[2 * h, np.ones(len(h))]; bb = (h ** 2).sum(1); cx, cz, k = np.linalg.lstsq(Am, bb, rcond=None)[0]; Rc = np.sqrt(k + cx * cx + cz * cz)
    rr = np.linalg.norm(h - [cx, cz], axis=1); return CM, Rc, np.abs(rr - Rc).max(), np.sqrt(((rr - Rc) ** 2).mean())
a = m('/workspace/work/af-r9/out/breaking-airflare-r9.json'); b = m(sys.argv[1] if len(sys.argv) > 1 else 'breaking-airflare-r9b.json')
print('r9  R %.4f max %.4f rms %.4f' % a[1:]); print('r9b R %.4f max %.4f rms %.4f' % b[1:]); print('COM shift max %.4f m mean %.4f' % (np.linalg.norm(a[0] - b[0], axis=1).max(), np.linalg.norm(a[0] - b[0], axis=1).mean()))
