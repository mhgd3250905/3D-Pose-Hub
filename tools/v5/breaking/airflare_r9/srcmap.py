import pickle, numpy as np
M = pickle.load(open('/workspace/work/af-r8/r8/out_x_meta.pkl', 'rb')); T0 = M['T0']; NL = M['NL']; F = M['F']
L4 = [(44, 44, 58, 66, 76), (76, 77, 88, 96, 106), (106, 106, 119, 126, 137)]
def src(f):
    """final 120 fps frame -> AF4 source frame (float)"""
    if f < T0[0]: return f / 4.0
    for n in range(3):
        if f < T0[n + 1]: return float(np.interp((f - T0[n]) / NL, F, L4[n]))
    return min(153.0, 137 + (f - T0[3]) / 4.0)
