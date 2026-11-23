"""2D check of an anim against the clipA01 source keypoints at the fit camera (mirrored source: rig left = performer right).
python src2d.py <dump.npz> [a0 a1 step]  -> per source frame: image dy (px, + = rig lower than source) for head/shoulders/elbows/wrists,
plus scale-free ratios: (head - wrists) / (shoulders - wrists) vertical extent, elbow spread / shoulder spread."""
import json, sys, os
import numpy as np
KP = 'E:/AII-3D/3D-Pose-Hub-worktrees/ref-2000-video/ref/2000-video/clipA01/precision/kp2d'
Z = np.load(sys.argv[1]); P = lambda j: Z['P_' + j]; Wm = lambda j: Z['W_' + j]
a0, a1, st = (int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4])) if len(sys.argv) > 4 else (440, 612, 4)
C = np.array([-0.0795, 0.1164, 4.2556]); T = np.array([-0.0795, 0.5309, -0.0244])
z = (T - C) / np.linalg.norm(T - C); x = np.cross(z, [0, 1, 0]); x /= np.linalg.norm(x); y = np.cross(x, z); fy = 540 / np.tan(np.radians(47.15 / 2))
def pr(p): d = p - C; return np.array([302 + fy * (d @ x) / (d @ z), 540 - fy * (d @ y) / (d @ z)])
SW = {'left': 'right', 'right': 'left'}
rows = []
print(' src anim | dy px: head  Lsh  Rsh  Lel  Rel  Lwr  Rwr | (head-wr)/(sh-wr) src rig | elbow/shoulder spread src rig | conf head')
for af in range(a0, a1 + 1, st):
    f = min(int(round((af - 384) * 1200 / 299.7)), P('pelvis').shape[0] - 1)
    k = {p['name']: p for p in json.load(open(f'{KP}/{af:05d}.json'))['keypoints']}
    g = lambda n: np.array([604 - k[n]['x'], k[n]['y']]); cf = lambda n: k[n]['confidence']
    head_s = (g('left_ear') + g('right_ear')) / 2; head_r = pr(P('head')[f] + Wm('head')[f] @ np.array([0, 0.07, 0.0]))   # ear level on the rig
    out = [af, f, head_r[1] - head_s[1]]
    for s in ('left', 'right'):
        out.append(pr(P(s + 'UpperArm')[f])[1] - g(SW[s] + '_shoulder')[1])
    for s in ('left', 'right'):
        out.append(pr(P(s + 'Forearm')[f])[1] - g(SW[s] + '_elbow')[1])
    for s in ('left', 'right'):
        out.append(pr(P(s + 'Hand')[f])[1] - g(SW[s] + '_wrist')[1])
    ws = (g('left_wrist') + g('right_wrist')) / 2; ss = (g('left_shoulder') + g('right_shoulder')) / 2
    wr = (pr(P('leftHand')[f]) + pr(P('rightHand')[f])) / 2; sr = (pr(P('leftUpperArm')[f]) + pr(P('rightUpperArm')[f])) / 2
    out.append((head_s[1] - ws[1]) / (ss[1] - ws[1])); out.append((head_r[1] - wr[1]) / (sr[1] - wr[1]))
    out.append(abs(g('left_elbow')[0] - g('right_elbow')[0]) / max(1, abs(g('left_shoulder')[0] - g('right_shoulder')[0])))
    out.append(abs(pr(P('leftForearm')[f])[0] - pr(P('rightForearm')[f])[0]) / max(1, abs(sr[0] - pr(P('rightUpperArm')[f])[0]) * 2))
    out.append(min(cf('left_ear'), cf('right_ear')))
    rows.append(out)
    print('%4d %4d | %6.0f %4.0f %4.0f %4.0f %4.0f %4.0f %4.0f | %6.2f %5.2f | %6.2f %5.2f | %4.1f' % tuple(out))
R = np.array(rows)
print('median dy px: head %.0f, shoulders %.0f/%.0f, elbows %.0f/%.0f, wrists %.0f/%.0f | head ratio src %.2f rig %.2f | elbow spread src %.2f rig %.2f' %
      tuple(np.median(R[:, 2:13], 0)))
