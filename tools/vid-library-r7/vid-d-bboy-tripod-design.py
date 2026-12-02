#!/usr/bin/env python3
"""Video clip library r7 (2026-12-02), Breaking popular-science static pose No.2: tripod freeze (三角支撑, 收腿 tripod: head + both palms
on the floor, knees resting on the backs / outside of the upper arms just above the elbows). Offline solver for the knobs of
drill-anim/specs/vid-d-bboy-tripod.js (BF; makePose / makeSpec imported from vid-d-baby-freeze-v5.js, unchanged).
Same rigid-body maths as that makePose (pelvis basis prone, ROLL 0, head end tipped PITCH down, turned YAW 180 about +Y so the body
front (and the hands) face -X; hub lumbar segment LUMBAR = identity; upper body bent by THORAX about the posed waist point) plus the V5
head (calib-head.json; v5r2 head rotation split neck 45 % / head 55 %, as design.py).
Fixed inputs: the wrists (x, WY, +-z), fingers, the knee targets' rule. Solved:
  P (pelvis, z = 0 by symmetry), PITCH, THORAX flexion, HEAD flexion so that
  - each elbow is a forearm's length straight above its wrist (forearm vertical) and |shoulder - elbow| = upper arm;
  - the lowest V5 head vertex is 0.5 mm into the floor and the soft contact centroid is at the head-bone point TGT (crown /
    forehead-hairline area, midline);
  - the upper arm is about horizontal (elbow ~90 deg; soft);
  - the pelvis is over the support triangle's centroid (soft).
Then each knee: on the upper arm at fraction KT from the elbow toward the shoulder, offset KOFF along (up, outward) from the arm axis;
LEG = [hip flexion, knee flexion, adduction, rotation] (spec parameterisation) hitting that knee point, knee flexion / rotation given.
   PYTHONPATH=<numpy+scipy> python3 tools/vid-library-r7/vid-d-bboy-tripod-design.py ['<overrides json>']  -> knobs + geometry
No argument = FINAL (the spec's BF, 2026-12-02; the defaults D are the starting point, sandbox probes picked KOFF / HR / KNEE)."""
import json, os, sys
import numpy as np
from scipy.optimize import least_squares
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from design import rotm, hT, dT, nT, Qrel, Jt0, qa

R = {k: np.array(v) for k, v in {'pelvis': [0, 0.96332867, 0.0082285], 'waist': [0, 1.08534518, 0.00450109],
     'LS': [0.1879072, 1.37005047, -0.0041962], 'RS': [-0.1879072, 1.37005027, -0.0041962],
     'LH': [0.081543, 0.91573807, 0.0036963], 'RH': [-0.081543, 0.91573807, 0.0036963]}.items()}
UA, FA, TH, SH = 0.25678053, 0.22804645, 0.40974002, 0.41677254
B0 = np.column_stack([[0, 0, 1], [-1, 0, 0], [0, -1, 0]])
n = lambda v: np.asarray(v, float) / np.linalg.norm(v)
FINAL = {"HL": 0.33, "WSDY": 0.3, "HIPX": -0.18, "ANG": [28, 55], "FT": 14, "PB": [25, 100], "TB": [-10, 65], "KNEE": 130, "KOFF": [0.068, 0.05], "HR": -158, "WZ": 0.165}
D = dict(WX=-0.27, WZ=0.19, WY=0.029, TGT=[0.0, 0.170, 0.070], HIPX=None, KT=0.20, KOFF=[0.085, 0.025], KNEE=135, HR=0, PF=40,
         FIN_OUT=15, ANG=[25, 55], SDY=0.02, WSDY=3.0, HL=0.30, WHIP=1.0, PB=[55, 100], TB=[-10, 40], HB=[-50, 10], FT=0, KSLACK=0.0, WK=5.0, AZ=None)

def frames(K):
    qP = rotm([0, 1, 0], K['YAW']) @ rotm([0, 0, 1], K['PITCH']) @ rotm([1, 0, 0], -K['ROLL']) @ B0
    qTh = rotm(qP[:, 0], K['THX'])            # flexion about the body's left axis (world), = THORAX
    P = np.array(K['P'], float)
    low = lambda s: P + qP @ (np.asarray(s) - R['pelvis'])
    W0 = low(R['waist']); M = qTh @ qP
    up = lambda s: W0 + M @ (np.asarray(s) - R['waist'])
    return qP, qTh, M, low, up, W0

def head(K):
    qP, qTh, M, low, up, W0 = frames(K)
    Jt = W0 + M @ (Jt0 - R['waist'])
    Rn, Rh = qa(K['HEAD'], 0.45), qa(K['HEAD'], 0.55)
    p = nT + Rn @ (dT - nT) + ((Rn @ Rh) @ (hT - dT).T).T
    Qh = M @ Rn @ Rh @ Qrel; Jh = Jt + M @ (nT + Rn @ (dT - nT))
    return Jt + p @ M.T, Qh, Jh

def leg_world(K, side, L):
    """spec legRest + toW: returns hip, knee, ankle world"""
    qP, qTh, M, low, up, W0 = frames(K)
    flex, knee, ad, hr = L; sg = 1 if side == 'left' else -1; H = R['LH'] if side == 'left' else R['RH']
    fl, g = np.radians(flex), np.radians(flex - knee)
    Kn = H + np.array([0, -np.cos(fl), np.sin(fl)]) * TH; A = Kn + np.array([0, -np.cos(g), np.sin(g)]) * SH
    if hr: A = Kn + rotm(Kn - H, sg * hr) @ (A - Kn)
    d = -sg * ad; Kn = H + rotm([0, 0, 1], d) @ (Kn - H); A = H + rotm([0, 0, 1], d) @ (A - H)
    return low(H), low(Kn), low(A)

def solve(o):
    K = dict(ROLL=0.0, YAW=180.0, PITCH=76.0, THX=0.0, P=[-0.12, 0.70, 0.0], HEAD=[0.0, 0.0, 0.0]); K.update({k: v for k, v in o.items() if k in K})
    c = {**D, **o}
    W = {'right': np.array([c['WX'], c['WY'], c['WZ']]), 'left': np.array([c['WX'], c['WY'], -c['WZ']])}   # left = -Z (YAW 180)
    ft = np.radians(c['FT']); E = {s: W[s] + [-FA * np.sin(ft), FA * np.cos(ft), 0] for s in W}   # forearm tilted FT deg, elbow beyond the wrist (away from the head)
    tgt = np.array(c['TGT']); tau = 0.004
    fo = np.radians(c['FIN_OUT']); fin = {'right': [-np.cos(fo), np.sin(fo)], 'left': [-np.cos(fo), -np.sin(fo)]}
    palmC = {s: W[s] + 0.07 * np.array([fin[s][0], 0, fin[s][1]]) for s in W}
    def ktarget(S, s):
        sg = 1 if s == 'right' else -1      # outward = +Z for right, -Z for left
        a = n(S - E[s]); Pk = E[s] + c['KT'] * (S - E[s])
        upd = n(np.array([0, 1, 0]) - a * a[1]); outd = n(np.cross(a, upd)); outd = outd if outd[2] * sg > 0 else -outd
        return Pk + c['KOFF'][0] * upd + c['KOFF'][1] * outd
    def unpack(x):
        k = dict(K); k['P'] = [x[0], x[1], 0.0]; k['PITCH'], k['THX'] = x[2], x[3]; k['HEAD'] = [x[4], 0.0, 0.0]; return k
    def res(x):
        k = unpack(x); qP, qTh, M, low, up, W0 = frames(k)
        S = up(R['RS']); Hv, Qh, Jh = head(k); y = Hv[:, 1]; mn = y.min(); w = np.exp(-(y - mn) / tau); w /= w.sum()
        cl = ((Hv - Jh) @ Qh * w[:, None]).sum(0) - dT * 0   # head-bone frame relative to the head joint
        hc = (Hv * w[:, None]).sum(0)
        tri = (hc + palmC['left'] + palmC['right']) / 3
        an = np.degrees(np.arctan2(cl[2], cl[1])); hl = hc[0] - palmC['right'][0]
        r = [(np.linalg.norm(S - E['right']) - UA) * 10, (mn + 0.0005) * 20, max(0, c['ANG'][0] - an) * 0.05, max(0, an - c['ANG'][1]) * 0.05,
             (S[1] - E['right'][1] - c['SDY']) * c['WSDY'], (hl - c['HL']) * 5, (x[0] - (tri[0] if c['HIPX'] is None else c['HIPX'])) * c['WHIP'], x[3] * 0.002, x[4] * 0.001]
        r.append((np.linalg.norm(low(R['RH']) - ktarget(S, 'right')) - TH + c['KSLACK']) * c['WK'])
        return r
    lo, hi = [-0.5, 0.3, c['PB'][0], c['TB'][0], c['HB'][0]], [0.5, 1.2, c['PB'][1], c['TB'][1], c['HB'][1]]
    x0 = np.clip([K['P'][0], K['P'][1], K['PITCH'], K['THX'], K['HEAD'][0]], np.array(lo) + 1e-6, np.array(hi) - 1e-6)
    r = least_squares(res, x0, bounds=(lo, hi), diff_step=1e-4)
    k = unpack(r.x); qP, qTh, M, low, up, W0 = frames(k)
    S = {'right': up(R['RS']), 'left': up(R['LS'])}
    Hv, Qh, Jh = head(k); y = Hv[:, 1]; mn = y.min(); w = np.exp(-(y - mn) / tau); w /= w.sum(); hc = (Hv * w[:, None]).sum(0)
    cl = ((Hv - Jh) @ Qh * w[:, None]).sum(0)
    out = {'cost': float(r.cost), 'P': [round(v, 5) for v in k['P']], 'PITCH': round(k['PITCH'], 4), 'THX': round(k['THX'], 4), 'HEAD': [round(k['HEAD'][0], 4), 0, 0]}
    # legs: knee target on each upper arm
    legs = {}
    for s in ('left', 'right'):
        kt = ktarget(S[s], s)
        sg = 1 if s == 'right' else -1
        def lr(x):
            _, Kw, Aw = leg_world(k, s, [x[0], c['KNEE'], x[1], x[2]])
            return [*((Kw - kt) * 100), (Aw[2] - sg * c['AZ']) * (20 if c['AZ'] is not None else 0)] if c['AZ'] is not None else [*((Kw - kt) * 100), x[2] * 0.01 - c['HR'] * 0.01]
        best = None
        for x0 in ([140, 10, 0], [120, -10, 20], [150, 20, -20], [130, 0, 40], [125, 35, -40]):
            q = least_squares(lr, x0)
            if best is None or q.cost < best.cost: best = q
        L = [round(float(best.x[0]), 3), c['KNEE'], round(float(best.x[1]), 3), round(float(best.x[2]), 3)]
        Hw, Kw, Aw = leg_world(k, s, L)
        legs[s] = {'LEG': L, 'knee': Kw.round(4).tolist(), 'ankle': Aw.round(4).tolist(), 'hip': Hw.round(4).tolist(), 'kneeTarget': kt.round(4).tolist(), 'err_mm': round(float(np.linalg.norm(Kw - kt) * 1000), 2)}
    # right-arm pole target (ELB, pelvis rest frame) = a point 'behind' the elbow (-X) so the elbow points -X; left pole offset from LS
    pr = E['right'] + [-0.12, 0, 0.02]; ELB = qP.T @ (pr - np.array(k['P'])) + R['pelvis']
    pl = E['left'] + [-0.12, 0, -0.02]
    LPOLE = pl - S['left']  # spec: pole = LS + LPOLE ; v5 makePose right pole = E + 0.25 nrm(E - mid(RS, wrist)) with E = low(ELB)
    tri = (hc + palmC['left'] + palmC['right']) / 3
    BF = {'ROLL': 0, 'PITCH': out['PITCH'], 'YAW': 180, 'P': out['P'], 'LUMBAR': [[1, 0, 0], 0], 'THORAX': [[round(float(v), 6) for v in qP[:, 0]], out['THX']],
          'ELB': [round(float(v), 4) for v in ELB], 'RH': [c['WX'], c['WZ']], 'LH': [c['WX'], -c['WZ']], 'WY': [c['WY'], c['WY']],
          'FIN_R': [round(float(v), 4) for v in fin['right']], 'FIN_L': [round(float(v), 4) for v in fin['left']],
          'LPOLE': [round(float(v), 4) for v in LPOLE], 'LEG_R': legs['right']['LEG'], 'LEG_L': legs['left']['LEG'], 'PF': c['PF'], 'PF_L': c['PF'], 'HEAD': out['HEAD']}
    geo = {'shoulderR': S['right'].round(4).tolist(), 'forearmTiltDeg': c['FT'], 'elbowR': E['right'].round(4).tolist(), 'headContactWorld': hc.round(4).tolist(),
           'headContactHeadLocal': cl.round(4).tolist(), 'headMinMm': round(float(mn * 1000), 2), 'palmCentres': {s: palmC[s].round(4).tolist() for s in palmC},
           'triCentroidXZ': [round(float(tri[0]), 4), round(float(tri[2]), 4)], 'pelvisXY': out['P'][:2],
           'hipsY': round(float(low(R['RH'])[1]), 4), 'headToHandLine_m': round(float(hc[0] - c['WX'] + 0.07 * np.cos(np.radians(c['FIN_OUT']))), 4),
           'elbowDegApprox': round(float(np.degrees(np.arccos(n(S['right'] - E['right']) @ n(W['right'] - E['right'])))), 1), 'legs': legs}
    return {'BF': BF, 'geo': geo, 'cost': out['cost']}

if __name__ == '__main__':
    print(json.dumps(solve(json.loads(sys.argv[1]) if len(sys.argv) > 1 else FINAL), ensure_ascii=False, indent=1, default=float))
