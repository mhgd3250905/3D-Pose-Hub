"""Single-frame pops: joint world-position second difference |p[f+1]-2p[f]+p[f-1]| (cm) above a threshold, grouped per joint.
A smooth 120 fps motion stays under ~1 cm; a one-frame jump of d cm shows as ~2d around that frame.
python popaudit.py <dump.npz> [thr_cm=2.0] [f0 f1]"""
import sys
import numpy as np
Z = np.load(sys.argv[1]); thr = float(sys.argv[2]) if len(sys.argv) > 2 else 2.0
J = [k[2:] for k in Z.files if k.startswith('P_')]
N = Z['P_pelvis'].shape[0]; f0, f1 = (int(sys.argv[3]), int(sys.argv[4])) if len(sys.argv) > 4 else (0, N - 1)
tot = 0
for j in J:
    p = Z['P_' + j]; a = np.zeros(N); a[1:-1] = np.linalg.norm(p[2:] - 2 * p[1:-1] + p[:-2], axis=1) * 100
    idx = [i for i in np.nonzero(a > thr)[0] if f0 <= i <= f1]
    if not idx: continue
    tot += len(idx)
    print(f'{j:14s} ' + ', '.join(f'f{i}:{a[i]:.1f}' for i in idx[:12]) + (' …' if len(idx) > 12 else ''))
print('frames over', thr, 'cm:', tot)
