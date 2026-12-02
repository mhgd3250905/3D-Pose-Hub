"""overlay of the fitted rig (projected, drift-inverse to the frame) on the source frames. usage: ov.py fit.pkl out.jpg f0,f1,step"""
import sys, pickle, numpy as np
from PIL import Image, ImageDraw
from rig import Rig, kp_points, proj, KP_IDS
from cfg import FR, CLIP
from load import drift
src, out, rng = sys.argv[1], sys.argv[2], sys.argv[3]
a, b, s = map(int, rng.split(','))
d = pickle.load(open(src, 'rb')); W, P = Rig(d['R0']).fk(d['x']); K = kp_points(W, P, d['g']); uv = proj(K)
M = drift(); A3 = np.concatenate([M, np.tile([[0, 0, 1.0]], (len(M), 1, 1))], 1); Mi = np.linalg.inv(A3)[:, :2]
uvf = np.einsum('nij,nkj->nki', Mi[:, :, :2], uv) + Mi[:, None, :, 2]
I = {k: i for i, k in enumerate(KP_IDS)}
E_ = [(5, 7), (7, 9), (6, 8), (8, 10), (11, 13), (13, 15), (12, 14), (14, 16), (5, 6), (11, 12), (5, 11), (6, 12), (0, 5), (0, 6)]
fs = list(range(a, b + 1, s)); cols = 6; rows = (len(fs) + cols - 1) // cols; tw, th = 320, 180
im = Image.new('RGB', (cols * tw, rows * th))
for k, f in enumerate(fs):
    i = f - FR[0]; fr = Image.open(f'/workspace/work/af-r8/frames/{CLIP}/{f + 1:05d}.jpg').resize((tw, th)); dr = ImageDraw.Draw(fr); sc = tw / 1920
    for p_, q_ in E_:
        col = (255, 60, 60) if (p_ % 2 == 0 and p_ > 4) else (60, 160, 255) if p_ > 4 else (255, 255, 0)
        dr.line([tuple(uvf[i, I[p_]] * sc), tuple(uvf[i, I[q_]] * sc)], fill=col, width=2)
    dr.text((4, 4), str(f), fill=(255, 255, 255)); im.paste(fr, ((k % cols) * tw, (k // cols) * th))
im.save(out, quality=80)
