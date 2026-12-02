"""r8 data channels (cached per clip window):
 - depth: VDA relative inverse depth sampled at the keypoints (depth_kp/*.json, already mask-intersected 5x5 medians; higher = nearer)
   -> ordinal front/back constraints for left/right limb pairs when |diff| >= 3 % of the person's median keypoint depth.
 - mask: outside-distance transform of the SAM2 person mask (960x540) -> silhouette consistency of projected rig points."""
import os, json, numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt
from cfg import P as PR, FR, N, WORK
from rig import KP_IDS
PAIRS = [(5, 6), (7, 8), (9, 10), (11, 12), (13, 14), (15, 16)]
CACHE = WORK + 'channels.npz'


def build(K, C):
    if os.path.exists(CACHE):
        z = np.load(CACHE); return {k: z[k] for k in z.files}
    DT = []; DP = np.zeros((N, len(PAIRS), 4))
    for i, f in enumerate(FR):
        m = np.array(Image.open(PR + f'mask/{f:05d}.png').convert('L')) > 127
        DT.append(distance_transform_edt(~m).astype(np.float16))   # half-res px
        dk = {k['id']: k['raw_depth'] for k in json.load(open(PR + f'depth_kp/{f:05d}.json'))['keypoints'] if k['raw_depth'] is not None}
        vals = [v for j, v in dk.items() if j < 23]; med = np.median(vals) if vals else 1.0
        for k, (a, b) in enumerate(PAIRS):
            DP[i, k, :2] = KP_IDS.index(a), KP_IDS.index(b)
            if a not in dk or b not in dk or C[i, a] <= 0 or C[i, b] <= 0: continue
            rel = (dk[a] - dk[b]) / med   # >0: a nearer the camera
            if abs(rel) >= 0.03: DP[i, k, 2] = np.sign(rel); DP[i, k, 3] = min(1.0, abs(rel) / 0.08)
    out = {'DT': np.stack(DT), 'DP': DP}
    np.savez_compressed(CACHE, **out); return out


def sample_dt(DT, uv):
    """bilinear outside-distance (px, full res) at (N,K,2) frame pixels"""
    n = np.arange(uv.shape[0])[:, None]; x = np.clip(uv[..., 0] / 2, 0, DT.shape[2] - 1.001); y = np.clip(uv[..., 1] / 2, 0, DT.shape[1] - 1.001)
    x0 = np.floor(x).astype(int); y0 = np.floor(y).astype(int); fx = x - x0; fy = y - y0
    g = lambda yy, xx: DT[n, yy, xx].astype(np.float64)
    v = (g(y0, x0) * (1 - fx) + g(y0, x0 + 1) * fx) * (1 - fy) + (g(y0 + 1, x0) * (1 - fx) + g(y0 + 1, x0 + 1) * fx) * fy
    return 2 * v
