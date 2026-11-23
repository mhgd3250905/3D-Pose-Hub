"""Core-move audit (hinge -> plant -> kick -> handstand -> stack spin -> exit) for a dump npz (fk.py output) + its anim json.
Per frame: centre of mass (de Leva segment masses, segment COMs along the bones) vs the support (planted hands / feet),
body-axis tilt (support hand -> COM, and hip-centre -> shoulder-centre vs vertical), pelvis yaw rate, elbow and wrist angles,
leg separation (shin-shin axis distance), forearm-head clearance.
python audit_core.py <anim.json> <dump.npz> [f0 f1 step]"""
import json, sys
import numpy as np
A = json.load(open(sys.argv[1], encoding='utf8')); Z = np.load(sys.argv[2]); N = Z['P_pelvis'].shape[0]; fps = float(Z['fps'])
f0, f1, st = (int(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5])) if len(sys.argv) > 5 else (240, N - 1, 12)
P = lambda j: Z['P_' + j]; W = lambda j: Z['W_' + j]; Y = np.array([0, 1., 0])
ax = lambda j, v: np.einsum('nij,j->ni', W(j), np.array(v, float))
def ang(u, v): return np.degrees(np.arccos(np.clip((u * v).sum(-1) / np.linalg.norm(u, axis=-1) / np.linalg.norm(v, axis=-1), -1, 1)))
# segment COMs (de Leva 1996, male): (mass %, proximal, distal, fraction from proximal)
segs = [(6.94, P('head'), P('head') + ax('head', [0, 0.20, 0.02]), 0.5),
        (43.46, (P('leftThigh') + P('rightThigh')) / 2, (P('leftUpperArm') + P('rightUpperArm')) / 2, 0.45)]
for s, sg in (('left', 1), ('right', -1)):
    segs += [(2.71, P(s + 'UpperArm'), P(s + 'Forearm'), 0.436), (1.62, P(s + 'Forearm'), P(s + 'Hand'), 0.43),
             (0.61, P(s + 'Hand'), P(s + 'Hand') + ax(s + 'Hand', [sg * 0.12, 0, 0]), 0.5),
             (14.16, P(s + 'Thigh'), P(s + 'Shin'), 0.433), (4.33, P(s + 'Shin'), P(s + 'Foot'), 0.433),
             (1.37, P(s + 'Foot'), P(s + 'Foot') + ax(s + 'Foot', [0, -0.06, 0.15]), 0.5)]
COM = sum(m * (a + (b - a) * t) for m, a, b, t in segs) / sum(m for m, *_ in segs)
lock = np.array([fr.get('lock', [False, False]) for fr in A['frames']], bool)
palm = {s: P(s + 'Hand') + ax(s + 'Hand', [(1 if s == 'left' else -1) * 0.07, -0.02, 0]) for s in ('left', 'right')}
planted = {s: (P(s + 'Hand')[:, 1] < 0.07) for s in ('left', 'right')}
footdown = {s: (P(s + 'Foot')[:, 1] < 0.0856) for s in ('left', 'right')}
# pelvis yaw (forward = pelvis +Z projected) and rate
fw = ax('pelvis', [0, 0, 1.]); up_ = ax('pelvis', [0, 1., 0])
# in a handstand the body's long axis points down; use the pelvis 'forward' projected on the floor
yaw = np.degrees(np.unwrap(np.arctan2(fw[:, 0], fw[:, 2]))); rate = np.gradient(yaw) * fps
hipc = (P('leftThigh') + P('rightThigh')) / 2; shc = (P('leftUpperArm') + P('rightUpperArm')) / 2
trunk_tilt = ang(shc - hipc, np.tile(-Y, (N, 1)))            # 0 = shoulders straight below hips (vertical handstand)
def segd(a, b, c, d):
    u, v, w = b - a, d - c, a - c; A_ = (u * u).sum(1); B = (u * v).sum(1); C_ = (v * v).sum(1); D_ = (u * w).sum(1); E = (v * w).sum(1)
    den = A_ * C_ - B * B; s = np.clip(np.where(den > 1e-9, (B * E - C_ * D_) / np.maximum(den, 1e-9), 0), 0, 1)
    t = np.clip(np.where(C_ > 1e-9, (B * s + E) / np.maximum(C_, 1e-9), 0), 0, 1); s = np.clip(np.where(A_ > 1e-9, (B * t - D_) / np.maximum(A_, 1e-9), 0), 0, 1)
    return np.linalg.norm(w + u * s[:, None] - v * t[:, None], axis=1)
shin_d = segd(P('leftShin'), P('leftFoot'), P('rightShin'), P('rightFoot'))
hd = P('head') + ax('head', [0, 0.10, 0])
fa_head = {s: segd(P(s + 'Forearm'), P(s + 'Hand'), hd, hd) - 0.105 - 0.040 for s in ('left', 'right')}
elb = {s: 180 - ang(P(s + 'Forearm') - P(s + 'UpperArm'), P(s + 'Hand') - P(s + 'Forearm')) for s in ('left', 'right')}   # 180 = straight
wr = {s: ang(P(s + 'Hand') - P(s + 'Forearm'), ax(s + 'Hand', [(1 if s == 'left' else -1), 0, 0])) for s in ('left', 'right')}
ph = {p['f']: p['n'] for p in A.get('phases', [])}
print(' f     t  phase           sup  | COM-sup cm  axisTilt trunkTilt | yaw/s | elbow L R | wrist L R | shin-shin | FA-head L R | COM y')
for f in range(f0, f1 + 1, st):
    sup = [s[0].upper() for s in ('left', 'right') if planted[s][f]] + [s[0] + 'f' for s in ('left', 'right') if footdown[s][f]]
    hands = [palm[s][f] for s in ('left', 'right') if planted[s][f]]
    if hands:
        S = np.mean(hands, 0); d = COM[f] - S; off = np.hypot(d[0], d[2]) * 100; tilt = np.degrees(np.arctan2(np.hypot(d[0], d[2]), d[1]))
    else: off = tilt = np.nan
    pn = [n for k, n in ph.items() if k <= f]; pn = pn[-1] if pn else ''
    print(f'{f:4d} {f / fps:5.2f} {pn[:8]:8s} {"".join(sup):7s} | {off:6.1f}   {tilt:6.1f}   {trunk_tilt[f]:6.1f}  | {rate[f]:5.0f} | {elb["left"][f]:4.0f} {elb["right"][f]:4.0f} | {wr["left"][f]:4.0f} {wr["right"][f]:4.0f} | {shin_d[f]:.3f}    | {fa_head["left"][f]*100:5.1f} {fa_head["right"][f]*100:5.1f} | {COM[f, 1]:.2f}')
# spin summary over the stack (one planted hand, feet up)
m = (planted['right'] ^ planted['left']) & ~footdown['left'] & ~footdown['right']; idx = np.nonzero(m)[0]; idx = idx[idx >= 480]
if len(idx):
    a, b = idx[0], idx[-1]; S = np.where(planted['right'][:, None], palm['right'], palm['left'])
    off = np.hypot(*(COM - S)[:, [0, 2]].T) * 100
    print(f'\none-hand stack f{a}-{b} ({(b - a) / fps:.2f} s): total yaw {yaw[b] - yaw[a]:.0f} deg = {(yaw[b] - yaw[a]) / 360:.2f} turns, mean {(yaw[b] - yaw[a]) / ((b - a) / fps):.0f} deg/s, '
          f'rate range {rate[a:b].min():.0f}..{rate[a:b].max():.0f}')
    print(f'  COM offset from pivot palm: median {np.median(off[a:b]):.1f} cm, p90 {np.percentile(off[a:b], 90):.1f}, max {off[a:b].max():.1f} cm')
    tl = np.degrees(np.arctan2(np.hypot(*(COM - S)[:, [0, 2]].T), (COM - S)[:, 1]))
    print(f'  axis tilt (pivot->COM vs vertical): median {np.median(tl[a:b]):.1f}, max {tl[a:b].max():.1f} deg | trunk tilt median {np.median(trunk_tilt[a:b]):.1f}, max {trunk_tilt[a:b].max():.1f}')
    print(f'  shin-shin axis distance: median {np.median(shin_d[a:b]):.3f} m, min {shin_d[a:b].min():.3f}; frames < 0.08 m: {(shin_d[a:b] < 0.08).sum()} / {b - a + 1}')
    for s in ('left', 'right'): print(f'  {s} forearm-head clearance: min {fa_head[s][a:b].min() * 100:.1f} cm, frames < 0: {(fa_head[s][a:b] < 0).sum()}; elbow median {np.median(elb[s][a:b]):.0f}')
