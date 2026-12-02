"""clip registry for the r8 build: fit pickles, contact windows (clip frame numbers), speed (1 = real time)."""
import os, json, numpy as np, pickle
W = '/workspace/work/af-r8/w/'
CLIPS = {
    'AF4': dict(pkl=W + 'AF4_0_153/B2.pkl', F0=0, slow=1.0, role='entry+laps+exit',
                win={'leftHand': [(44, 58), (76, 88), (106, 119), (137, 144)], 'rightHand': [(18, 44), (66, 77), (96, 106), (126, 134)],
                     'rightFoot': [(0, 21)], 'leftFoot': [(142, 153)]}),
    'AF5': dict(pkl=W + 'AF5_0_233/B2.pkl', F0=0, slow=1.0, role='laps',
                win={'leftHand': [(24, 33), (49, 57), (74, 83), (99, 106), (123, 131), (147, 155), (171, 180), (195, 204), (219, 228)],
                     'rightHand': [(7, 25), (42, 49), (66, 74), (92, 99), (116, 122), (139, 147), (163, 171), (188, 195), (211, 220)]}),
    'AF2': dict(pkl=W + 'AF2_135_345/B2.pkl', F0=135, slow=4.0, role='laps (slow motion)',
                win={'leftHand': [(140, 184), (238, 284), (338, 345)], 'rightHand': [(135, 158), (209, 257), (311, 345)]}),
}


def laps(win):
    """laps from the hand windows: (Ld, Ru, Lu, Rc, Ld') in clip frames; Ld = left touch-down (double support starts)."""
    L = sorted(win['leftHand']); R = sorted(win['rightHand']); out = []
    for k in range(len(L) - 1):
        ld, lu = L[k]; ld2 = L[k + 1][0]
        rr = [r for r in R if r[0] < ld <= r[1] + 2]
        rc = [r for r in R if lu <= r[0] < ld2]
        if not rr or not rc: continue
        ru = max(rr[-1][1], ld)
        if ld <= ru <= lu <= rc[0][0] <= ld2: out.append((ld, ru, lu, rc[0][0], ld2))
    return out
