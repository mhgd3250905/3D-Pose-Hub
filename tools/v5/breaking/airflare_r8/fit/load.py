import json, csv, numpy as np
from cfg import P, FR, N, MIRROR, IW, PERM, GV_BAD
def kp2d():
    K = np.zeros((N, 135, 2)); C = np.zeros((N, 135)); Q = []; SIDE = []; FL = np.ones((N, 135))
    for i, f in enumerate(FR):
        a = json.load(open(P + f'kp2d/{f:05d}.json')); SIDE.append((a['side_assignment'], a['side_review']))
        for k in a['keypoints']:
            j = k['id']; x, y = k['x'], k['y']
            if x is None: continue
            K[i, j] = (x, y); C[i, j] = k['confidence']
            if k['quality'] in ('flagged_estimate', 'unresolved_derived_palm'): FL[i, j] = 0.6
        for pj, base in ((133, 91), (134, 112)):   # r8: palm centre = mean of hand root + index/middle/pinky MCP
            ids = [base, base + 5, base + 9, base + 17]
            if (C[i, ids] > 0).all(): K[i, pj] = K[i, ids].mean(0); C[i, pj] = C[i, ids].min()
        Q.append(a)
    if MIRROR:
        K[..., 0] = np.where(C > 0, IW - K[..., 0], 0); K = K[:, PERM]; C = C[:, PERM]; FL = FL[:, PERM]
    return K, C, SIDE, Q, FL
def drift():
    """frame_to_ref affine; untracked rows (empty) are filled by linear interpolation of the neighbouring tracked rows."""
    M = {}
    for r in csv.DictReader(open(P + 'labels/background_tracking.csv')):
        f = int(r['frame'])
        try: M[f] = np.array([[float(r['frame_to_ref_00']), float(r['frame_to_ref_01']), float(r['frame_to_ref_02'])], [float(r['frame_to_ref_10']), float(r['frame_to_ref_11']), float(r['frame_to_ref_12'])]])
        except ValueError: pass
    ks = np.array(sorted(M)); A = np.zeros((N, 2, 3))
    for i, f in enumerate(FR):
        if f in M: A[i] = M[f]; continue
        j = np.searchsorted(ks, f); a = ks[max(0, j - 1)]; b = ks[min(len(ks) - 1, j)]
        u = 0 if b == a else (f - a) / (b - a); A[i] = (1 - u) * M[a] + u * M[b]
    return A
def kp3d():
    C = np.zeros((N, 24, 3)); W = np.zeros((N, 24, 3)); D = []
    for i, f in enumerate(FR):
        g = GV_BAD.get(f, f)
        a = json.load(open(P + f'kp3d/{g:05d}.json')); C[i] = a['camera_xyz_model_m']; W[i] = a['world_xyz_model_m']
        a['smpl_x'] = a['smpl_x']; D.append(a)
    return C, W, D
