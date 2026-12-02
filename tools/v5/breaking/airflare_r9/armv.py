"""support-arm verticality per plant (lock window from frames' lock flags).
angle = shoulder(UpperArm joint)->wrist(Hand joint) vs vertical; peak window = central 40% of the lock window."""
import sys, json, math, numpy as np
sys.path.insert(0, '/workspace/work/af-r8/tools')
from wt import *
def plants(a):
    lk = np.array([f['lock'] for f in a['frames']]); NF = len(lk); ev = []
    for j, s in enumerate(('left', 'right')):
        m = lk[:, j]; i = 0
        while i < NF:
            if m[i]:
                e = i
                while e + 1 < NF and m[e + 1]: e += 1
                ev.append((i, e, s)); i = e + 1
            else: i += 1
    return sorted(ev)
def armv(a, W=None, P=None):
    if P is None:
        root, loc = from_anim(a); W, P = fk_seq(root, loc)
    rows = []
    for i, e, s in plants(a):
        v = P[s + 'UpperArm'][i:e + 1] - P[s + 'Hand'][i:e + 1]; ang_ = np.degrees(np.arccos(np.clip(v[:, 1] / np.linalg.norm(v, axis=1), -1, 1)))
        n = e - i + 1; p0 = i + int(round(0.3 * (n - 1))); p1 = i + int(round(0.7 * (n - 1)))
        el = elbow({k: P[k][i:e + 1] for k in P}, s)
        hx = np.linalg.norm(v[:, [0, 2]], axis=1)
        rows.append(dict(f0=i, f1=e, hand=s, peak=float(ang_[p0 - i:p1 - i + 1].max()), whole=float(ang_.max()), whole_f=int(i + ang_.argmax()), mid=float(ang_[(n - 1) // 2]), elbow_min=float(el.min()), elbow_f=int(i + el.argmin()), hoff=float(hx.max())))
    return rows
if __name__ == '__main__':
    a = json.load(open(sys.argv[1]))
    for r in armv(a): print('%4d-%4d %-5s peak %5.1f whole %5.1f@%d mid %5.1f elbow %5.1f@%d hoff %.2f' % (r['f0'], r['f1'], r['hand'], r['peak'], r['whole'], r['whole_f'], r['mid'], r['elbow_min'], r['elbow_f'], r['hoff']))
