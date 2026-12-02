#!/usr/bin/env python3
"""Video clip library r7 (2026-12-02, Breaking popular-science static pose No.3, air chair A): offline solver for the knobs of
drill-anim/specs/vid-d-bboy-airchair-a.js (BF). Same rigid-body maths as the spec / drill-anim/page/engine.js body() (pelvis basis = prone
rolled ROLL about the long axis, head end tipped PITCH, spine bend SP = pelvis-frame [flexion, side-bend, twist] as one world-axis waist
rotation about the posed waist point) + the hub two-bone arm IK + the V5 head (calib-head.json, v5r2 head split neck 45 % / head 55 %) +
the Dempster / Winter segment centre of mass of selfcheck-r7.py, plus two calibrations taken from one sandbox probe of the spec
(check-freeze-v7.mjs --mesh-dump, frame 0):
  - the V5 torso surface in the pelvis rest frame (torso vertices below the waist-bend, pelvis-rigid): for a flank point at rest height y
    and angle th around the body (0 = straight out of the right side, + = toward the back), the outermost torso vertex radius;
  - the right palm's floor-contact patch in the hand frame (wrist joint origin, finger axis, thumb axis = world up x finger).
Solved (least squares, scipy):
  - the right elbow joint sits on the right flank (waist / iliac-crest level, rest height y, angle th) at the torso surface + the elbow's
    skin radius (ARM_R), so the elbow skin just touches the flank;
  - |right shoulder - elbow| = upper arm (fixes the side-bend SP[1] for that y);
  - the forearm leaves the elbow perpendicular to the upper arm (elbow 90 deg) and ends at the wrist joint height WY above the floor;
  - wrist extension 90 deg (forearm vs the horizontal finger direction);
  - the whole-body centre of mass projects onto the palm-contact patch centre (COM_IN, hand frame);
  - soft: ROLL near ROLL0, forearm near vertical, fingers pointing out = horizontally away from the trunk centre, left arm direction.
The pelvis x / z is then set so the right wrist is at the world origin. Printed knobs go into BF; the browser measurement decides.
   PYTHONPATH=<numpy+scipy> python3 tools/vid-library-r7/vid-d-bboy-airchair-a-design.py <calib res.json> <calib mesh.json> '<knobs json>' ['<goals json>']"""
import json, math, os, sys
import numpy as np
from scipy.optimize import least_squares

HERE = os.path.dirname(os.path.abspath(__file__))
R = {'pelvis': [0, 0.96332867, 0.0082285], 'waist': [0, 1.08534518, 0.00450109], 'neck': [0, 1.40956167, -0.0023582], 'head': [0, 1.54201337, 0.0108698],
     'leftShoulder': [0.1879072, 1.37005047, -0.0041962], 'rightShoulder': [-0.1879072, 1.37005027, -0.0041962],
     'leftHip': [0.081543, 0.91573807, 0.0036963], 'rightHip': [-0.081543, 0.91573807, 0.0036963]}
R = {k: np.array(v) for k, v in R.items()}
UA, FA, TH, SH = 0.25678053, 0.22804645, 0.40974002, 0.41677254
FOOT = 0.18                                     # ankle -> toe tip (rest)
n = lambda v: np.asarray(v, float) / np.linalg.norm(v)

def rotm(ax, deg):
    ax = n(ax); a = np.radians(deg); K = np.array([[0, -ax[2], ax[1]], [ax[2], 0, -ax[0]], [-ax[1], ax[0], 0]])
    return np.eye(3) + np.sin(a) * K + (1 - np.cos(a)) * K @ K
BASE = np.column_stack([[0, 0, 1], [-1, 0, 0], [0, -1, 0]])
def spR(sp):
    fl, la, tw = sp; return rotm([0, 1, 0], tw) @ rotm([0, 0, 1], la) @ rotm([1, 0, 0], fl)

def body(K):
    qP = rotm([0, 1, 0], K.get('YAW', 0)) @ rotm([0, 0, 1], K['PITCH']) @ rotm([1, 0, 0], -K['ROLL']) @ BASE
    P = np.array(K['P'], float)
    low = lambda s: P + qP @ (np.asarray(s) - R['pelvis'])
    Rw = qP @ spR(K['SP']) @ qP.T
    W0 = low(R['waist'])
    up = lambda s: W0 + Rw @ qP @ (np.asarray(s) - R['waist'])
    return qP, Rw, low, up

C = json.load(open(os.path.join(HERE, 'calib-head.json')))
hT, nT, dT, Qrel, Jt0 = (np.array(C[k]) for k in ('headVertsT', 'neckT', 'headT', 'Qrel', 'torsoOriginRest'))
def qa(h, k):
    fl, la, ro = h; return rotm([0, 1, 0], ro * k) @ rotm([0, 0, 1], la * k) @ rotm([1, 0, 0], fl * k)
def head(K):
    qP, Rw, low, up = body(K); M = Rw @ qP
    Jt = up(Jt0)
    Rn, Rh = qa(K['HEAD'], 0.45), qa(K['HEAD'], 0.55)
    p = nT + Rn @ (dT - nT) + ((Rn @ Rh) @ (hT - dT).T).T
    W = Jt + p @ M.T
    face = M @ Rn @ Rh @ np.array([0, 0, 1.0])
    return W, face

def twobone(S, T, a, b, pole):
    u = T - S; d = min(np.linalg.norm(u), a + b - 1e-6); u = n(u)
    ap = (a * a - b * b + d * d) / (2 * d); h = math.sqrt(max(0, a * a - ap * ap)); m = pole - S; m = n(m - u * (m @ u))
    return S + u * ap + m * h

def legRest(s, L):
    flex, knee, ad, hr = (list(L) + [0])[:4]; sg = 1 if s == 'left' else -1; H = R[s + 'Hip']; fl = np.radians(flex); g = np.radians(flex - knee)
    Kn = H + np.array([0, -math.cos(fl), math.sin(fl)]) * TH; A = Kn + np.array([0, -math.cos(g), math.sin(g)]) * SH
    tAx = Kn - H
    if hr: A = Kn + rotm(tAx, sg * hr) @ (A - Kn)
    d = -sg * ad; Rz = rotm([0, 0, 1], d); Kn = H + Rz @ (Kn - H); A = H + Rz @ (A - H)
    fd = Rz @ rotm(tAx, sg * hr) @ rotm([1, 0, 0], K_PF.get(s, 30) - (flex - knee)) @ np.array([0, 0, 1.0])   # approx foot direction
    return Kn, A, fd
K_PF = {}

def fk(K):
    qP, Rw, low, up = body(K)
    J = {'pelvis': np.array(K['P'], float), 'RS': up(R['rightShoulder']), 'LS': up(R['leftShoulder']), 'neck': up(R['neck'])}
    for s, k in (('left', 'LEG_L'), ('right', 'LEG_R')):
        K_PF[s] = K['PF_L' if s == 'left' else 'PF_R']
        Kn, A, fd = legRest(s, K[k]); J[s + 'Hip'] = low(R[s + 'Hip']); J[s + 'Knee'] = low(Kn); J[s + 'Ankle'] = low(A); J[s + 'Toe'] = low(A) + qP @ fd * FOOT
    RW = np.array([K['RH'][0], K['WY'], K['RH'][1]]); E = low(K['ELB'])
    rpole = E + n(E - (J['RS'] + RW) / 2) * 0.25
    J['RW'] = RW; J['RE'] = twobone(J['RS'], RW, UA, FA, rpole)
    LW = np.array(K['LW'], float); J['LW'] = LW; J['LE'] = twobone(J['LS'], LW, UA, FA, J['LS'] + np.array(K['LPOLE']))
    J['RPalm'] = RW + n([K['FIN_R'][0], 0, K['FIN_R'][1]]) * 0.07; J['LPalm'] = LW + n(K['LFIN']) * 0.07
    HW, face = head(K); J['headC'] = HW.mean(0); J['headMinY'] = HW[:, 1].min(); J['face'] = face
    return J, qP

def com(J):
    lerp = lambda a, b, t: a + (b - a) * t
    seg = [(0.081, J['headC']), (0.497, lerp((J['leftHip'] + J['rightHip']) / 2, (J['LS'] + J['RS']) / 2, 0.5))]
    for S_, E_, W_, P_ in ((J['LS'], J['LE'], J['LW'], J['LPalm']), (J['RS'], J['RE'], J['RW'], J['RPalm'])):
        seg += [(0.028, lerp(S_, E_, 0.436)), (0.016, lerp(E_, W_, 0.43)), (0.006, lerp(W_, P_, 0.5))]
    for s in ('left', 'right'):
        seg += [(0.1, lerp(J[s + 'Hip'], J[s + 'Knee'], 0.433)), (0.0465, lerp(J[s + 'Knee'], J[s + 'Ankle'], 0.433)), (0.0145, lerp(J[s + 'Ankle'], J[s + 'Toe'], 0.5))]
    M = sum(m for m, _ in seg); return sum(m * p for m, p in seg) / M

# ---- calibration from a probe
def calib(resf, meshf):
    res = json.load(open(resf)); S = res['samples'][0]; m = json.load(open(meshf))
    pos = np.array(m['pos']).reshape(-1, 3); reg = np.array(m['reg']); ti = m['names'].index('torso')
    Qp = np.array(S['Q']['pelvis']); x, y, z, w = Qp
    Mq = np.array([[1-2*(y*y+z*z), 2*(x*y-z*w), 2*(x*z+y*w)], [2*(x*y+z*w), 1-2*(x*x+z*z), 2*(y*z-x*w)], [2*(x*z-y*w), 2*(y*z+x*w), 1-2*(x*x+y*y)]])
    T = (pos[reg == ti] - np.array(S['J']['pelvis'])) @ Mq + R['pelvis']
    return T[(T[:, 1] > 0.9) & (T[:, 1] < 1.2)]
def surf(T, y, th, cz=0.0):
    sel = T[np.abs(T[:, 1] - y) < 0.012]; d = sel[:, [0, 2]] - [0, cz]
    a = np.degrees(np.arctan2(-d[:, 1], -d[:, 0]))              # 0 = -x (right side), + = toward -z (back)
    s = sel[np.abs(((a - th + 180) % 360) - 180) < 6]; r = np.hypot(s[:, 0], s[:, 2] - cz)
    return float(r.max()) if len(r) else 0.15

def solve(Tsurf, K0, G):
    K0 = dict(K0)
    def unpack(x):
        K = dict(K0); roll, lat, y, th, phi, Py, la_az, la_el = x
        K['ROLL'] = roll; K['SP'] = [K0['SP'][0], lat, K0['SP'][2]]; K['P'] = [0, Py, 0]
        qP, Rw, low, up = body(K)
        r = surf(Tsurf, y, th) + G['ARM_R']; dirr = np.array([-math.cos(math.radians(th)), 0, -math.sin(math.radians(th))])
        Erest = np.array([0, y, 0]) + dirr * r; E = low(Erest)
        RS = up(R['rightShoulder']); u = n(E - RS); a = n(np.cross(u, [0, 1, 0])); b = np.cross(u, a)
        W = E + FA * (math.cos(phi) * a + math.sin(phi) * b)
        # translate so the wrist is at the origin (x, z)
        K['P'] = [-W[0], Py, -W[2]]; K['ELB'] = [float(v) for v in Erest]; K['RH'] = [0.0, 0.0]
        # left arm: straight, direction az/el in the world (az from +x around +y toward +z)
        J0, qP = fk({**K, 'LW': [0, 1, 0], 'FIN_R': [0, -1]})
        ld = np.array([math.cos(math.radians(la_el)) * math.cos(math.radians(la_az)), math.sin(math.radians(la_el)), math.cos(math.radians(la_el)) * math.sin(math.radians(la_az))])
        K['LW'] = [float(v) for v in J0['LS'] + ld * (UA + FA - 0.012)]; K['LFIN'] = [float(v) for v in ld]
        K['LPOLE'] = [float(v) for v in -n(np.cross(ld, np.cross(ld, [0, 1, 0]) if abs(ld[1]) < 0.95 else [1, 0, 0])) * 0.3]
        return K, W - np.array([W[0], 0, W[2]]), E - np.array([W[0], 0, W[2]]), RS - np.array([W[0], 0, W[2]])
    def finger(K, J):
        c = com(J); h = np.array([c[0], 0, c[2]]) - np.array([J['RW'][0], 0, J['RW'][2]])
        return n(np.array([J['RE'][0] - J['RW'][0], 0, J['RE'][2] - J['RW'][2]]) * 0 + G['FIN']) if G.get('FIN') else None
    def res(x):
        K, W, E, RS = unpack(x)
        fin = n([G['FIN'][0], 0, G['FIN'][1]]); K['FIN_R'] = [fin[0], fin[2]]
        J, qP = fk(K); c = com(J); u = n(np.cross([0, 1, 0], fin))
        tgt = J['RW'] + fin * G['COM_IN'][0] + u * G['COM_IN'][1]
        fa = n(W - E); wext = math.degrees(math.acos(np.clip(-fa @ fin, -1, 1)))   # angle forearm (elbow->wrist reversed) vs finger
        wext = math.degrees(math.acos(np.clip((E - W) @ fin / np.linalg.norm(E - W), -1, 1)))
        return [(np.linalg.norm(RS - E) - UA) * 50, (W[1] - K['WY']) * 50, (c[0] - tgt[0]) * 50, (c[2] - tgt[2]) * 50,
                (wext - G['WEXT']) * 0.05, (x[0] - G['ROLL0']) * 0.02, (x[1] - G['LAT0']) * 0.01, (x[3] - G['TH0']) * G.get('THW', 0.01),
                (x[6] - G['LAZ0']) * 0.005, (x[7] - G['LEL0']) * 0.005, (x[2] - G['Y0']) * G.get('YW', 2)]
    x0 = [G['ROLL0'], G['LAT0'], G['Y0'], G['TH0'], G.get('PHI0', 1.0), 0.45, G['LAZ0'], G['LEL0']]
    best = least_squares(res, x0, diff_step=1e-3, x_scale=[10, 5, 0.02, 10, 0.3, 0.05, 20, 20])
    K, W, E, RS = unpack(best.x); fin = n([G['FIN'][0], 0, G['FIN'][1]]); K['FIN_R'] = [float(fin[0]), float(fin[2])]
    J, qP = fk(K); c = com(J)
    info = {'x': [round(float(v), 4) for v in best.x], 'cost': float(best.cost), 'residual': [round(float(v), 4) for v in best.fun],
            'com': [round(float(v), 4) for v in c], 'elbow': [round(float(v), 4) for v in J['RE']], 'elbowTarget': [round(float(v), 4) for v in E],
            'shoulderR': [round(float(v), 4) for v in J['RS']], 'headMinY': round(float(J['headMinY']), 3), 'face': [round(float(v), 3) for v in J['face']],
            'feetY': [round(float(J['leftToe'][1]), 3), round(float(J['rightToe'][1]), 3), round(float(J['leftAnkle'][1]), 3)],
            'front': [round(float(v), 3) for v in qP[:, 2]]}
    return K, info

def rnd(K):
    o = {}
    for k, v in K.items():
        o[k] = [round(float(x), 4) for x in v] if isinstance(v, (list, tuple, np.ndarray)) else (round(float(v), 4) if isinstance(v, (float, np.floating)) else v)
    return o

if __name__ == '__main__':
    T = calib(sys.argv[1], sys.argv[2]); K0 = json.loads(sys.argv[3])
    G = {'ARM_R': 0.042, 'COM_IN': [0.035, 0.028], 'FIN': [0, -1], 'WEXT': 90, 'ROLL0': 140, 'LAT0': 10, 'TH0': 20, 'Y0': 1.04, 'LAZ0': -150, 'LEL0': 40}
    if len(sys.argv) > 4: G.update(json.loads(sys.argv[4]))
    K, info = solve(T, K0, G)
    print(json.dumps({'knobs': rnd(K), 'info': info}, ensure_ascii=False))
