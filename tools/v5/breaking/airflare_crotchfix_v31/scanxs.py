import json, base64, sys, numpy as np, glob
from xsec import prof, neck, TS
def frames_of(fn):
    d = json.load(open(fn)); NS = d['sub']; A = np.frombuffer(base64.b64decode(d['data']), np.int16).reshape(len(d['frames']), NS, 3).astype(float) / 1e4
    for k, f in enumerate(d['frames']):
        yield f, A[k], d['joints'][str(f)]
def run(pattern, out):
    R = {}
    for fn in sorted(glob.glob(pattern)):
        for f, X, J in frames_of(fn):
            dd = {'frames': {str(f): base64.b64encode(X.astype(np.float32).tobytes()).decode()}, 'joints': {str(f): J}}
            R[f] = [neck(prof(dd, f, s)[:, 0]) for s in 'LR'] + [J.get('s')]
    json.dump({str(f): [[float(a[0][0]), a[0][1] and float(a[0][1])], [float(a[1][0]), a[1][1] and float(a[1][1])], a[2]] for f, a in R.items()}, open(out, 'w'))
    return R
if __name__ == '__main__':
    R = run(sys.argv[1], sys.argv[2])
    for f in sorted(R):
        if R[f][0][0] > 0.008 or R[f][1][0] > 0.008: print(f, 'L %.2f' % (R[f][0][0] * 100), 'R %.2f' % (R[f][1][0] * 100), 's', R[f][2])
