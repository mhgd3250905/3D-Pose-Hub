"""Compare two check_move.py reports, restricted to issues whose frames touch [t0, t1] seconds.
Runs check_move.py itself on two dump npz files (so frame lists are complete, not the 6-range summary).
python chkdiff.py <base.npz> <new.npz> [t0 t1]   -> per issue: base worst / new worst, frames in window, verdict"""
import sys, os, subprocess, re
import numpy as np
here = os.path.dirname(os.path.abspath(__file__)); CM = os.path.join(here, '..', 'check_move.py')
base, new = sys.argv[1], sys.argv[2]; t0, t1 = (float(sys.argv[3]), float(sys.argv[4])) if len(sys.argv) > 4 else (0, 1e9)
def issues(npz):
    """re-run the checks in-process to get every flagged frame (check_move prints only 6 ranges per issue)"""
    src = open(CM, encoding='utf8').read().split('def report():')[0]
    g = {'__name__': 'chk', '__file__': CM}; sys.argv = ['check_move.py', npz, '--quiet']; exec(compile(src, CM, 'exec'), g)
    fps = g['fps']; out = {}
    for kind, name, idx, val in g['issues']:
        m = (idx / fps >= t0) & (idx / fps <= t1)
        if m.any(): out[(kind, name)] = (idx[m], val[m], fps)
    return out
A, B = issues(base), issues(new)
def worst(v): return v[np.argmax(np.abs(v))]
print(f'issues touching {t0:.2f}-{t1:.2f}s   base={os.path.basename(base)}  new={os.path.basename(new)}')
rows = []
for k in sorted(set(A) | set(B)):
    a, b = A.get(k), B.get(k)
    wa = worst(a[1]) if a else 0.0; wb = worst(b[1]) if b else 0.0
    na = len(a[0]) if a else 0; nb = len(b[0]) if b else 0
    worse = (abs(wb) > abs(wa) + 1e-3 and k[0] != 'clip') or (k[0] == 'clip' and wb < wa - 1e-3) or nb > na * 1.2 + 2
    better = (not worse) and ((abs(wb) < abs(wa) - 1e-3) or nb < na)
    tag = 'NEW' if not a else 'GONE' if not b else 'WORSE' if worse else 'better' if better else 'same'
    fr = lambda x: '' if not x else f'{x[0][0] / x[2]:.2f}-{x[0][-1] / x[2]:.2f}s'
    rows.append(f'{tag:6s} {k[0]:14s} {k[1]:22s} base {wa:+.3f} ({na:3d} fr {fr(a):13s})  new {wb:+.3f} ({nb:3d} fr {fr(b)})')
print('\n'.join(rows))
print('summary:', {t: sum(r.startswith(t) for r in rows) for t in ('NEW', 'WORSE', 'same', 'better', 'GONE')})
