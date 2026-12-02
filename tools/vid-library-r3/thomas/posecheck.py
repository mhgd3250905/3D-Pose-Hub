"""Video clip library r3: pose checks of a probe json (tools/vid-library-r3/probe-move.mjs output).
floor   : lowest skinned vertex per region (body / handL / handR / footL / footR), mm above the floor (y = 0); ok >= -2 mm.
selfclip: capsule hulls on the V5 joints with the same segments and radii as tools/flare2-moves-r3/check.mjs (drill-anim/lib/qa.py:
          torso 115, upper arm 42, forearm 34, thigh 68, shin 48 mm; adjacent pairs skipped), worst gap in mm (< 0 = overlap); ok >= 0."""
import json, sys
import numpy as np

SEGS = {'torso': ('pelvis', 'neck', 115), 'upperArmL': ('leftUpperArm', 'leftForearm', 42), 'upperArmR': ('rightUpperArm', 'rightForearm', 42),
        'forearmL': ('leftForearm', 'leftHand', 34), 'forearmR': ('rightForearm', 'rightHand', 34), 'thighL': ('leftThigh', 'leftShin', 68),
        'thighR': ('rightThigh', 'rightShin', 68), 'shinL': ('leftShin', 'leftFoot', 48), 'shinR': ('rightShin', 'rightFoot', 48)}
ADJ = {tuple(sorted(x.split('|'))) for x in ['torso|upperArmL', 'torso|upperArmR', 'upperArmL|forearmL', 'upperArmR|forearmR', 'torso|thighL',
                                               'torso|thighR', 'thighL|shinL', 'thighR|shinR', 'thighL|thighR']}


def seg_dist(p1, q1, p2, q2):
    d1, d2, r = q1 - p1, q2 - p2, p1 - p2
    a, e, f = d1 @ d1, d2 @ d2, d2 @ r
    c, b = d1 @ r, d1 @ d2
    den = a * e - b * b
    s = np.clip((b * f - c * e) / den, 0, 1) if den > 1e-12 else 0.0
    t = (b * s + f) / e
    if t < 0: t, s = 0.0, np.clip(-c / a, 0, 1)
    elif t > 1: t, s = 1.0, np.clip((b - c) / a, 0, 1)
    return float(np.linalg.norm(p1 + d1 * s - (p2 + d2 * t)))


def selfclip(J):
    worst = (1e9, None)
    names = list(SEGS)
    for i in range(len(names)):
        for j in range(i + 1, len(names)):
            k = tuple(sorted((names[i], names[j])))
            if k in ADJ: continue
            A, B = SEGS[names[i]], SEGS[names[j]]
            d = seg_dist(np.array(J[A[0]]), np.array(J[A[1]]), np.array(J[B[0]]), np.array(J[B[1]])) * 1000 - A[2] - B[2]
            if d < worst[0]: worst = (d, '|'.join(k))
    return worst


def check(probe):
    fl, sc = {}, (1e9, None, None)
    per = []
    for fr in probe['frames']:
        for k, v in fr['minY'].items():
            if k not in fl or v * 1000 < fl[k][0]: fl[k] = (v * 1000, fr['f'])
        d, pair = selfclip(fr['J'])
        per.append({'f': fr['f'], 'selfclip': round(d, 1), 'pair': pair, **{k: round(v * 1000, 1) for k, v in fr['minY'].items()}})
        if d < sc[0]: sc = (d, pair, fr['f'])
    return {'floorMinMm': {k: [round(v[0], 1), v[1]] for k, v in fl.items()},
            'selfClipWorst': {'mm': round(sc[0], 1), 'pair': sc[1], 'f': sc[2]},
            'ok': all(v[0] >= -2 for v in fl.values()) and sc[0] >= 0, 'perFrame': per}


if __name__ == '__main__':
    for f in sys.argv[1:]:
        r = check(json.load(open(f)))
        print(f, json.dumps({k: v for k, v in r.items() if k != 'perFrame'}, ensure_ascii=False))
