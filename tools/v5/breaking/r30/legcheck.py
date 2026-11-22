"""Is the stand/cross-step knee bend real or a depth artefact?
For source frames a0..a1: measured 2D bone lengths (mirrored source, sides swapped = 3D sides) vs
 (a) the anim's 3D bones projected through the vid camera, (b) the same bone laid perpendicular to the ray (max possible 2D length).
python legcheck.py <anim.json> [a0 a1]"""
import json, sys, os
import numpy as np
sys.path.insert(0, os.path.dirname(__file__))
from fk import load, fk_anim
KP = 'E:/AII-3D/3D-Pose-Hub-worktrees/ref-2000-video/ref/2000-video/clipA01/precision/kp2d'
a = load(sys.argv[1]); P, W = fk_anim(a)
a0, a1 = (int(sys.argv[2]), int(sys.argv[3])) if len(sys.argv) > 3 else (384, 444)
cam = a['cams']['vid']; C = np.array(cam['p']); T = np.array([-0.0795, 0.5309, -0.0244])
z = (T - C) / np.linalg.norm(T - C); x = np.cross(z, [0, 1, 0]); x /= np.linalg.norm(x); y = np.cross(x, z)
fy = 540 / np.tan(np.radians(cam['f'] / 2))
def proj(p):
    d = p - C; return np.array([302 + fy * (d @ x) / (d @ z), 540 - fy * (d @ y) / (d @ z)]), d @ z
# 3D side <- source name (mirror swaps anatomy)
SRC = {'left': 'right', 'right': 'left'}
rows = []
for af in range(a0, a1 + 1, 4):
    f = min(int(round((af - 384) * 1200 / 299.7)), len(a['frames']) - 1)
    k = {p['name']: p for p in json.load(open(f'{KP}/{af:05d}.json'))['keypoints']}
    g = lambda n: np.array([604 - k[n]['x'], k[n]['y']])      # mirrored image
    out = [af, f]
    for s in ('left', 'right'):
        sn = SRC[s]
        for b0, b1, n0, n1 in ((s + 'Thigh', s + 'Shin', sn + '_hip', sn + '_knee'), (s + 'Shin', s + 'Foot', sn + '_knee', sn + '_ankle')):
            m2 = np.linalg.norm(g(n1) - g(n0))
            u0, z0 = proj(P[b0][f]); u1, z1 = proj(P[b1][f])
            p3 = np.linalg.norm(u1 - u0)
            L = np.linalg.norm(P[b1][f] - P[b0][f]); full = fy * L / ((z0 + z1) / 2)
            out += [m2, p3, full]
        kn = np.degrees(np.arccos(np.clip(((P[s + 'Shin'][f] - P[s + 'Thigh'][f]) @ (P[s + 'Foot'][f] - P[s + 'Shin'][f])) /
                                          np.linalg.norm(P[s + 'Shin'][f] - P[s + 'Thigh'][f]) / np.linalg.norm(P[s + 'Foot'][f] - P[s + 'Shin'][f]), -1, 1)))
        out.append(kn)
    # torso scale: shoulder-mid to hip-mid
    m = np.linalg.norm((g('left_shoulder') + g('right_shoulder')) / 2 - (g('left_hip') + g('right_hip')) / 2)
    u0, _ = proj((P['leftUpperArm'][f] + P['rightUpperArm'][f]) / 2); u1, _ = proj((P['leftThigh'][f] + P['rightThigh'][f]) / 2)
    out += [m, np.linalg.norm(u1 - u0)]
    rows.append(out)
print(' src  anim | L thigh 2D/3D/full  L shin 2D/3D/full  Lknee | R thigh 2D/3D/full  R shin 2D/3D/full  Rknee | torso 2D/3D')
for r in rows:
    print('%4d %4d | %4.0f %4.0f %4.0f   %4.0f %4.0f %4.0f  %4.0f | %4.0f %4.0f %4.0f   %4.0f %4.0f %4.0f  %4.0f | %4.0f %4.0f' % tuple(r))
R = np.array(rows)
for nm, i in (('L thigh', 2), ('L shin', 5), ('R thigh', 9), ('R shin', 12)):
    print(f'{nm}: measured/full median {np.median(R[:, i] / R[:, i + 2]):.2f}   3D-proj/full {np.median(R[:, i + 1] / R[:, i + 2]):.2f}')
print('torso measured/3D median %.2f' % np.median(R[:, 16] / R[:, 17]))
