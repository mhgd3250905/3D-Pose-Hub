"""Side-by-side / overlay of a vid-camera render against the mirrored source clip.
python cmp_src.py --render <dir of f-NNNN.png at cam=vid, 1080 square> --src <precision/frames dir> --a0 384 --out <dir>
  [--step 4] [--mirror 1] [--frames k0,k1,...]  (k = source frame offset from a0; anim frame = round(k*step))
Writes <out>/sbs.mp4 (source | render | overlay) and, with --frames, <out>/sheet.jpg."""
import argparse, os, glob, subprocess
import numpy as np
from PIL import Image, ImageDraw, ImageOps

ap = argparse.ArgumentParser()
ap.add_argument('--render', required=True); ap.add_argument('--src', required=True); ap.add_argument('--out', required=True)
ap.add_argument('--a0', type=int, default=384); ap.add_argument('--step', type=float, default=1200 / 299.7)
ap.add_argument('--mirror', type=int, default=1); ap.add_argument('--frames'); ap.add_argument('--h', type=int, default=540)
ap.add_argument('--label', default='3D'); ap.add_argument('--fps', type=float, default=30000 / 1001)
A = ap.parse_args(); os.makedirs(A.out, exist_ok=True)
srcs = sorted(glob.glob(os.path.join(A.src, '*.png')))
num = lambda p: int(os.path.splitext(os.path.basename(p))[0].split('-')[-1].lstrip('f') or 0)
src_by = {num(p): p for p in srcs}
ren = {num(p): p for p in glob.glob(os.path.join(A.render, 'f-*.png'))}
rk = sorted(ren)


def panel(k):
    sp = src_by.get(A.a0 + k)
    if sp is None: return None
    s = Image.open(sp).convert('RGB')
    if A.mirror: s = ImageOps.mirror(s)
    W, H = s.size
    f = int(round(k * A.step)); f = min(rk, key=lambda x: abs(x - f))
    r = Image.open(ren[f]).convert('RGBA'); R = r.size[0]
    # square render with the same vertical fov: crop the centre W*R/H columns
    cw = round(W * R / H); x0 = (R - cw) // 2
    r = r.crop((x0, 0, x0 + cw, R)).resize((W, H), Image.LANCZOS)
    bg = Image.new('RGBA', (W, H), (243, 242, 239, 255)); bg.alpha_composite(r); rr = bg.convert('RGB')
    ov = s.copy().convert('RGBA'); tint = Image.new('RGBA', (W, H), (0, 0, 0, 0)); tint.alpha_composite(r)
    a = np.array(tint)[..., 3:4] / 255.0 * 0.6
    o = (np.array(ov)[..., :3] * (1 - a) + np.array(tint)[..., :3] * a).astype(np.uint8)
    out = Image.new('RGB', (3 * W, H)); out.paste(s, (0, 0)); out.paste(rr, (W, 0)); out.paste(Image.fromarray(o), (2 * W, 0))
    d = ImageDraw.Draw(out); d.rectangle([0, 0, 3 * W, 30], fill=(0, 0, 0))
    d.text((8, 8), f'src {A.a0 + k} (mirrored)' if A.mirror else f'src {A.a0 + k}', fill=(255, 255, 255))
    d.text((W + 8, 8), f'{A.label} f{f}  {f / 120:.2f}s', fill=(255, 255, 255)); d.text((2 * W + 8, 8), 'overlay', fill=(255, 255, 255))
    sc = A.h / H
    return out.resize((round(3 * W * sc) // 2 * 2, A.h))


ks = [k for k in range(0, 10000) if A.a0 + k in src_by]
tmp = os.path.join(A.out, '_sbs'); os.makedirs(tmp, exist_ok=True)
n = 0
for k in ks:
    p = panel(k)
    if p is None: continue
    p.save(os.path.join(tmp, f'{n:04d}.jpg'), quality=90); n += 1
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', str(A.fps), '-i', os.path.join(tmp, '%04d.jpg'),
                '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', os.path.join(A.out, 'sbs.mp4')], check=True)
# half-speed copy for close review
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', os.path.join(A.out, 'sbs.mp4'), '-vf', 'setpts=2*PTS',
                '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', os.path.join(A.out, 'sbs-half.mp4')], check=True)
print('video', os.path.join(A.out, 'sbs.mp4'), n, 'frames')
if A.frames:
    ps = [panel(int(k)) for k in A.frames.split(',')]
    ps = [p for p in ps if p]
    S = Image.new('RGB', (ps[0].size[0], ps[0].size[1] * len(ps)))
    for i, p in enumerate(ps): S.paste(p, (0, i * p.size[1]))
    S.save(os.path.join(A.out, 'sheet.jpg'), quality=85); print('sheet', os.path.join(A.out, 'sheet.jpg'))
