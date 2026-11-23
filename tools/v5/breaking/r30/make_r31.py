"""r31 = source anim + the fit_spin.py knot deltas applied at 120 fps (window = the delta knots' range).
Each frame is rebuilt with spinpose.build (thighs and hands keep their source world rotation, legs otherwise as the source),
the deltas fade to exactly 0 over the first / last TAPER frames of the window, and both hands are put back on their source
world point and rotation by two-bone arm IK (elbow keeps its new plane), so the pivot palm and the grip on the wrist are
exactly the source's. A wrist that ends past max(95 deg, source) gets its elbow swivelled back toward the source elbow until
it is within that bound (forearm direction is the only free part once shoulder, wrist point and hand rotation are fixed).
Frames outside the window are byte-identical to the source; inside it only changed joints are rewritten (source quaternion sign kept).
python make_r31.py <src.json> <deltas.npz> <out.json> [tag=r31] [taper=16]"""
import json, sys, os, copy, re
import numpy as np
from scipy.interpolate import CubicSpline
from scipy.spatial.transform import Rotation as Rot
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fk import J, PAR, LP
from spinpose import fk_frame, hinge_axis, build, nrm, SIDES

SRC, DN, OUT = sys.argv[1:4]; TAG = sys.argv[4] if len(sys.argv) > 4 else 'r31'; TAPER = int(sys.argv[5]) if len(sys.argv) > 5 else 16
a = json.load(open(SRC, encoding='utf8')); F0 = a['frames']; G = copy.deepcopy(F0); N = len(F0)
Z = np.load(DN); x, KJ = Z['x'], Z['KJ']; f0, f1 = int(KJ[0]), int(KJ[-1])
cs = CubicSpline(KJ, x, axis=0)
def q6(M, ref):
    q = Rot.from_matrix(M).as_quat()
    if q @ np.array(ref) < 0: q = -q                     # keep the source's quaternion sign (frame-to-frame continuity)
    return [round(float(v), 6) for v in q]
LA = {s: np.linalg.norm(LP[s + 'Forearm']) for s in SIDES}; LB = {s: np.linalg.norm(LP[s + 'Hand']) for s in SIDES}
def swing(a_, b_):
    a_, b_ = nrm(a_), nrm(b_); ax = np.cross(a_, b_); s = np.linalg.norm(ax)
    return np.eye(3) if s < 1e-12 else Rot.from_rotvec(ax / s * np.arctan2(s, a_ @ b_)).as_matrix()
def sm(u): u = np.clip(u, 0, 1); return u * u * (3 - 2 * u)
def wrist_deg(fa, Wh, s):   # check_move wrist angle: forearm axis vs the hand's finger axis
    fing = Wh @ np.array([1. if s == 'left' else -1., 0, 0]); return np.degrees(np.arccos(np.clip(fa @ fing / np.linalg.norm(fa), -1, 1)))
miss = []; changed = 0; guarded = []
for f in range(f0, f1 + 1):
    w = sm((f - f0) / TAPER) * sm((f1 - f) / TAPER)
    v = cs(f) * w
    if np.abs(v).max() < 1e-7: continue
    W0, P0, L0 = fk_frame(F0[f]); hax = {s: hinge_axis(L0[s + 'Forearm'], s) for s in SIDES}
    Wd, Pd, loc = build(W0, L0, P0['pelvis'], v, hax)
    for s in SIDES:   # hands back onto the source point and rotation
        S_ = Pd[s + 'UpperArm']; d_ = P0[s + 'Hand'] - S_; dist = min(np.linalg.norm(d_), LA[s] + LB[s] - 1e-5); n_ = nrm(d_)
        miss.append(np.linalg.norm(Pd[s + 'Hand'] - P0[s + 'Hand']))
        v_ = Pd[s + 'Forearm'] - S_; pole = v_ - (v_ @ n_) * n_; pole = nrm(pole) if np.linalg.norm(pole) > 1e-6 else nrm(np.cross(n_, [0, 1, 0]))
        ca = np.clip((LA[s] ** 2 + dist ** 2 - LB[s] ** 2) / (2 * LA[s] * dist), -1, 1); E_ = S_ + n_ * LA[s] * ca + pole * LA[s] * np.sqrt(1 - ca * ca)
        wb = max(95.0, wrist_deg(P0[s + 'Hand'] - P0[s + 'Forearm'], W0[s + 'Hand'], s)) + 0.0005
        if wrist_deg(S_ + n_ * dist - E_, W0[s + 'Hand'], s) > wb:   # swivel the elbow toward the source elbow until the wrist is in bounds
            C_ = S_ + n_ * LA[s] * ca; r_ = LA[s] * np.sqrt(1 - ca * ca); u0 = nrm(E_ - C_); v0 = np.cross(n_, u0)
            e0 = P0[s + 'Forearm'] - C_; tgt = np.arctan2(e0 @ v0, e0 @ u0)
            for th in np.linspace(0, tgt, 61)[1:]:
                E2 = C_ + r_ * (np.cos(th) * u0 + np.sin(th) * v0)
                if wrist_deg(S_ + n_ * dist - E2, W0[s + 'Hand'], s) <= wb: break
            E_ = E2; guarded.append(f)
        Wua = swing(Wd[s + 'UpperArm'] @ LP[s + 'Forearm'], E_ - S_) @ Wd[s + 'UpperArm']
        Wfa0 = Wua @ loc[s + 'Forearm']; Wfa = swing(Wfa0 @ LP[s + 'Hand'], S_ + n_ * dist - E_) @ Wfa0
        loc[s + 'UpperArm'] = Wd[s + 'Scapula'].T @ Wua; loc[s + 'Forearm'] = Wua.T @ Wfa; loc[s + 'Hand'] = Wfa.T @ W0[s + 'Hand']
    fr = G[f]; fr['p'] = [round(float(c), 5) for c in Pd['pelvis']]
    for b in J:   # only joints that changed; untouched ones keep the source quaternion verbatim
        M = Wd['pelvis'] if b == 'pelvis' else loc[b]
        if np.abs(M - L0[b]).max() > 1e-9: fr['q'][b] = q6(M, F0[f]['q'][b])
    changed += 1
a['frames'] = G
a['name'] = re.sub(r'\s*r\d+[a-z]*(\s+r\d+[a-z]*)*$', '', a['name']) + TAG
a['source'] = a['source'] + f'; {TAG}: stack spin f{f0}-{f1} refit (head clear of the arms toward the source head height, elbows out, hands and legs kept)'
json.dump(a, open(OUT, 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
same = sum(1 for i in range(N) if G[i] == F0[i])
print(f'window f{f0}-{f1}: changed {changed} frames, hand drift before re-lock max {max(miss) * 1000:.1f} mm, wrist guard on {len(guarded)} arm-frames'
      + (f' (f{min(guarded)}-{max(guarded)})' if guarded else '') + f', unchanged frames {same} / {N}')
