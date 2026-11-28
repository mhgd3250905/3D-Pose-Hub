"""extra same-basis numbers: COM circle deviation in the inner loops (ramps excluded) and support-elbow percentiles."""
import sys, json, math, numpy as np
sys.path.insert(0, '/workspace/work/af-r8/tools')
from wt import *
for path, la, lb, nl in (('/workspace/work/af-r8/out/breaking-airflare-r8.json', 176, 548, 124), ('/tmp/r7.json', 200, 568, 123)):
    a = json.load(open(path)); root, loc = from_anim(a); W, P = fk_seq(root, loc); CM = com(W, P); lk = np.array([f['lock'] for f in a['frames']])
    i0, i1 = la + nl // 4, lb - nl // 4; h = CM[i0:i1][:, [0, 2]]
    Am = np.c_[2 * h, np.ones(len(h))]; bb = (h ** 2).sum(1); cx, cz, k = np.linalg.lstsq(Am, bb, rcond=None)[0]; R = math.sqrt(k + cx * cx + cz * cz)
    rr = np.linalg.norm(h - [cx, cz], axis=1)
    sup = np.concatenate([elbow(P, s)[lk[:, j]] for j, s in enumerate(('left', 'right'))])
    print(path.split('/')[-1], 'inner loops %d-%d: R %.3f maxdev %.3f rms %.3f spread %.3f | support elbow p5 %.1f median %.1f, frames <150: %d, <160: %d' % (i0, i1, R, np.abs(rr - R).max(), np.sqrt(((rr - R) ** 2).mean()), rr.max() - rr.min(), np.percentile(sup, 5), np.median(sup), (sup < 150).sum(), (sup < 160).sum()))
