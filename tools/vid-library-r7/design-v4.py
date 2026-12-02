#!/usr/bin/env python3
"""Video clip library r7 v4 (2026-12-02, hips-high crossed-knee baby): offline solver for the knobs of
drill-anim/specs/vid-d-baby-freeze-v4.js (BF_V4). Same rigid-body maths as design.py / design-cross.py (both unchanged; this imports
design.py's body() / head() / rotm()). Kept from v3 (vid-d-baby-freeze-cross): right hand the main support, right elbow driven into the
right flank, right temple on the floor (same head-contact target), both palms flat, right knee on the back / outside of the LEFT elbow.
What v4 changes (开哥 2026-12-02, reference photo 1):
  1. trunk: the pelvis tipped further head-down (PITCH target, default 65 deg; v3 22.7) and ROLL 45 (v3 55), so the hips stack over the
     hands / head instead of the near-horizontal v3 trunk. design.py's solve() is reused with a soft PITCH target (P, PITCH, FLEX, LAT,
     HEAD solved for: right elbow a forearm above the right wrist, right shoulder an upper arm from it, lowest V5 head vertex 0.5 mm into
     the floor, contact centroid at the right temple). The right-elbow contact point on the flank (ELB, pelvis rest frame) moves up the
     side to [-0.1282, 1.2105, 0.1344] (v3 [-0.151, 1.05, 0.16]): with the trunk this steep the elbow at forearm height above the wrist
     meets the flank at the waist / lowest ribs; x / z = the V5 flank surface there (measured: elbow-skin to torso-skin 2.6 mm);
  2. left arm: wrist LH [-0.2, 0.0] (v3 [-0.22, 0.08]) and the elbow pole at POLE_DEG about the shoulder-wrist line u (pole =
     cos * a + sin * b, a = unit(u x +Y), b = u x a), chosen by a sandbox grid search (wrist x / z in 4 cm steps, pole in 20 deg steps)
     for the largest right-thigh clearance from the trunk with the left forearm < 20 deg off vertical;
  3. right knee: the point on the circle {|K - right hip| = thigh, |K - left elbow joint| = DK} that maximises the distance of the
     mid-thigh from the trunk axis (pelvis -> neck) while staying on the back side of the elbow (olecranon cosine > 0.5). DK 78.5 mm puts
     the V5 knee skin on the elbow / proximal forearm skin with ~0 mm mesh depth for this knee orientation (sandbox 2026-12-02;
     v3 66.5 mm). LEG_R hip flexion / adduction solved so the spec's legRest knee lands there; knee flexion and hip rotation given
     (130 / -25: shin folded back up, foot at hip height next to the hips);
  4. left (free) leg: knee flexion 10 (knee ~170 deg), hip flexion / adduction solved so the hip -> ankle line makes SIDE_DEG with the
     floor in the side camera (world XY) and the ankle stays in the hip's Z plane (the leg reads as one long diagonal in the side view).
   PYTHONPATH=<numpy+scipy> python3 tools/vid-library-r7/design-v4.py ['{"PITCH_T":65,"SIDE_DEG":65,"KNEE":130,"HR":-25}']
2026-12-02 values = the BF_V4 in the spec."""
import json, os, sys
import numpy as np
from scipy.optimize import least_squares
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from design import body, head, rotm

R = {k: np.array(v) for k, v in {'pelvis': [0, 0.96332867, 0.0082285], 'leftShoulder': [0.1879072, 1.37005047, -0.0041962],
     'rightShoulder': [-0.1879072, 1.37005027, -0.0041962], 'leftHip': [0.081543, 0.91573807, 0.0036963], 'rightHip': [-0.081543, 0.91573807, 0.0036963]}.items()}
UA, FA, TH, SH = 0.25678053, 0.22804645, 0.40974002, 0.41677254
NECK = np.array([0, 1.52, 0])   # trunk axis end (upper-body rest frame), for the thigh-clearance proxy only
nrm = lambda v: v / np.linalg.norm(v)
D = dict(ROLL=45, PITCH_T=65, ELB=[-0.1282, 1.2105, 0.1344], RH=[0.03, -0.15], WY=[0.029, 0.029], LH=[-0.2, 0.0], POLE_DEG=280,
         DK=0.0785, KNEE=130, HR=-25, SIDE_DEG=65, FIN_R=[-0.6428, -0.766], FIN_L=[-0.225, 0.9743], PF=40)

def solve_upper(K, pitch, target=(-0.08, 0.11, 0.05), hmin=-0.0005, dx=0.03, tau=0.004, wP=0.3):
    """design.py solve() + a soft PITCH target (weight wP)."""
    K = dict(K); EX, EZ = K['RH'][0] - dx, K['RH'][1]; Ey = K['WY'][1] + (FA ** 2 - dx ** 2) ** 0.5
    def unpack(x):
        k = dict(K); k['P'] = list(x[:3]); k['PITCH'], k['FLEX'], k['LAT'] = x[3:6]; k['HEAD'] = list(x[6:9]); return k
    def res(x):
        k = unpack(x); qP, qW, low, upf, W0 = body(k); E = low(k['ELB']); S = upf(R['rightShoulder'])
        W, Qh, Jh = head(k); y = W[:, 1]; mn = y.min(); w = np.exp(-(y - mn) / tau); w /= w.sum(); cl = ((W - Jh) @ Qh * w[:, None]).sum(0)
        return [(E[0] - EX) * 10, (E[2] - EZ) * 10, (E[1] - Ey) * 10, (np.linalg.norm(S - E) - UA) * 10, (mn - hmin) * 20, *((cl - np.array(target)) * 3),
                k['FLEX'] * 0.003, k['LAT'] * 0.003, x[6] * 0.002, x[7] * 0.001, x[8] * 0.003, (k['PITCH'] - pitch) * 0.05 * wP]
    r = least_squares(res, [-0.0014, 0.4829, -0.1877, 22.713, 21.491, 20.509, -5.0766, -38.0414, -1.0672], diff_step=1e-4)
    return unpack(r.x), float(r.cost)

def ik(S, W, pole):
    d = W - S; L = np.linalg.norm(d); u = d / L; x = (UA * UA - FA * FA + L * L) / (2 * L); h = np.sqrt(max(UA * UA - x * x, 0))
    p = pole - S; p = p - u * (p @ u); return S + u * x + nrm(p) * h

def legRest(s, L):   # as the spec's legRest (knee / ankle in the rest frame)
    flex, knee, ad, hr = L; sg = 1 if s == 'left' else -1; H = R['leftHip'] if s == 'left' else R['rightHip']
    fl, g = np.radians(flex), np.radians(flex - knee)
    Kn = H + np.array([0, -np.cos(fl), np.sin(fl)]) * TH; A = Kn + np.array([0, -np.cos(g), np.sin(g)]) * SH
    if hr: A = Kn + rotm(Kn - H, sg * hr) @ (A - Kn)
    d = -sg * ad; return H + rotm([0, 0, 1], d) @ (Kn - H), H + rotm([0, 0, 1], d) @ (A - H)

def axdist(X, A, B):
    u = B - A; s = np.clip((X - A) @ u / (u @ u), 0, 1); return np.linalg.norm(X - (A + u * s))

def solve(o):
    o = {**D, **o}
    k, cost = solve_upper(dict(ROLL=o['ROLL'], ELB=o['ELB'], RH=o['RH'], WY=o['WY']), o['PITCH_T'])
    qP, qW, low, upf, W0 = body(k)
    S, H, LH = upf(R['leftShoulder']), low(R['rightHip']), low(R['leftHip'])
    W = np.array([o['LH'][0], o['WY'][0], o['LH'][1]]); u = nrm(W - S); a = nrm(np.cross(u, [0, 1, 0])); b = np.cross(u, a)
    t = np.radians(o['POLE_DEG']); pole = np.cos(t) * a + np.sin(t) * b; E = ik(S, W, S + pole)
    A0, A1 = low(R['pelvis']), upf(NECK)
    back = nrm(E - (S + W) / 2); d = E - H; L = np.linalg.norm(d); DK = o['DK']
    out = {'upperCost': round(cost, 4), 'hipToElbowMm': round(L * 1000, 1), 'needMm(thigh+DK)': round((TH + DK) * 1000, 1)}
    if L > TH + DK: out['reach'] = 'short by %.1f mm' % ((L - TH - DK) * 1000); return out
    e = d / L; x = (TH ** 2 - DK ** 2 + L ** 2) / (2 * L); rr = np.sqrt(TH ** 2 - x * x); ca = nrm(np.cross(e, [0, 1, 0])); cb = np.cross(e, ca)
    th = np.linspace(0, 2 * np.pi, 720, endpoint=False); C = H + e * x + np.outer(np.cos(th), ca) * rr + np.outer(np.sin(th), cb) * rr
    m50 = np.array([axdist(H + (c - H) * 0.5, A0, A1) for c in C]); bc = (C - E) @ back / DK
    i = np.argmax(np.where(bc > 0.5, m50, -1)); Kt = C[i]
    f = lambda z: (low(legRest('right', [z[0], o['KNEE'], z[1], o['HR']])[0]) - Kt) * 100
    zR = least_squares(f, [140, -15]).x
    def g(z):
        _, A = legRest('left', [z[0], 10, z[1], 0]); v = low(A) - LH
        return [(np.degrees(np.arctan2(v[1], abs(v[0]))) - o['SIDE_DEG']) * 0.1, v[2] * 2]
    zL = least_squares(g, [0, -20]).x
    BF = {'ROLL': o['ROLL'], 'PITCH': round(k['PITCH'], 3), 'FLEX': round(k['FLEX'], 3), 'LAT': round(k['LAT'], 3), 'P': [round(v, 4) for v in k['P']],
          'ELB': o['ELB'], 'RH': o['RH'], 'LH': o['LH'], 'WY': o['WY'], 'FIN_R': o['FIN_R'], 'FIN_L': o['FIN_L'], 'LPOLE': [round(v, 4) for v in pole],
          'LEG_R': [round(zR[0], 2), o['KNEE'], round(zR[1], 2), o['HR']], 'LEG_L': [round(zL[0], 2), 10, round(zL[1], 2), 0], 'PF': o['PF'],
          'HEAD': [round(v, 4) for v in k['HEAD']]}
    out.update({'BF': BF, 'kneeTargetWorld': [round(v, 4) for v in Kt], 'kneeBackCos': round(float(bc[i]), 2), 'midThighToTrunkAxisMm': round(m50[i] * 1000),
                'pelvisWorld': [round(v, 3) for v in low(R['pelvis'])], 'leftForearmVsVerticalDeg': round(float(np.degrees(np.arccos(-nrm(W - E)[1]))), 1),
                'solveErrMm': round(float(np.abs(f(zR)).max() * 10), 4)})
    return out

if __name__ == '__main__':
    print(json.dumps(solve(json.loads(sys.argv[1]) if len(sys.argv) > 1 else {}), indent=1))
