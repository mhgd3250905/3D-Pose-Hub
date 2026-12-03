"""Prepare assets/ for EP.02 active-hip (copied from EP.01 flare-hip) (run via /workspace/bin/heavy).
- Pose-Hub stretch / activation clips (rgb-alpha mp4, 720x1440: top colour, bottom alpha, 8 s / 240 f loop)
  -> RGBA WebP frames (every STEP-th frame, SIZE px) in assets/pose/<id>/NNN.webp + assets/pose.json
- Thomas flare (V5 runtime render, already matted, from the wrist bboy promo assets) copied as-is.
- Brand: app icon (3D-Body store/screens-1.0.15, AppIcon-1024) + official zh store badges (flare.uuugk.win/img).
Usage: python3 prep_assets.py
"""
import glob, json, os, shutil, subprocess
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); A = os.path.join(HERE, 'assets')
MEDIA = os.environ.get('MEDIA', '/workspace/work/breaking-sci/ep02-active-hip/media')
THOMAS_SRC = '/workspace/work/wrist-promo/repo/promo/2026-11-30-shorts/bboy/assets/pose/thomas-flare-arm8legs'
CLIPS = ['5A', '5B', '5D', '5E', 't-supine-straddle-open-close', 's-frog', 't-seated-straddle-lifts']   # v2: Pose-Hub r2-v40 pack + EP.02 new clips (media/ep02-new: 5A passive straddle hands on floor, 5B hands-free active fold)
NEW = {'5A', '5B', '5D', '5E'}   # v3: 5E = hands on floor in front, legs ~120° wide, hips sinking (on screen as passive; 5D kept). 5D = standing small straddle, bent over with hands on the floor, can't sink (replaces 5A on screen; 5A kept)
SIZE, STEP = 640, 3
REV = {l.split()[0]: l.split()[1].split('/')[2] for l in open('/workspace/work/breaking-sci/ep02-active-hip/list.txt') if l.strip()}
meta = {'actions': {}}
tmp = '/tmp/ep2-prep'; os.makedirs(A, exist_ok=True)
for cid in CLIPS:
    d = os.path.join(A, 'pose', cid); shutil.rmtree(d, ignore_errors=True); os.makedirs(d)
    shutil.rmtree(tmp, ignore_errors=True); os.makedirs(tmp)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', os.path.join(MEDIA, 'ep02-new' if cid in NEW else '', cid + '.mp4'), '-vf',
                    f"select='not(mod(n\\,{STEP}))',scale={SIZE}:{SIZE * 2}:flags=lanczos", '-vsync', '0', os.path.join(tmp, '%03d.png')], check=True)
    fs = sorted(glob.glob(os.path.join(tmp, '*.png')))
    box = None
    for i, f in enumerate(fs):
        im = np.asarray(Image.open(f).convert('RGB')).astype(np.float32)
        rgb, al = im[:SIZE], im[SIZE:, :, 0:1] / 255
        # un-premultiply against black where the matte is soft, to avoid dark fringes on a coloured background
        rgb = np.where(al > 0.02, np.clip(rgb / np.maximum(al, 0.02), 0, 255), 0)
        a8 = (al[..., 0] * 255).round().astype(np.uint8)
        ys, xs = np.nonzero(a8 > 20)
        b = [xs.min(), ys.min(), xs.max(), ys.max()]
        box = b if box is None else [min(box[0], b[0]), min(box[1], b[1]), max(box[2], b[2]), max(box[3], b[3])]
        Image.fromarray(np.dstack([rgb.astype(np.uint8), a8]), 'RGBA').save(os.path.join(d, f'{i:03d}.webp'), quality=88, method=4)
    meta['actions'][cid] = {'frames': len(fs), 'fps': 30 / STEP, 'box': [round(v / SIZE, 4) for v in box], 'revision': REV.get(cid, 'media/ep02-new (2026-12-01)' if cid in NEW else None)}
    print(cid, len(fs), meta['actions'][cid]['box'])
shutil.rmtree(tmp, ignore_errors=True)
d = os.path.join(A, 'pose', 'thomas'); shutil.rmtree(d, ignore_errors=True); shutil.copytree(THOMAS_SRC, d)
meta['actions']['thomas'] = {'frames': len(glob.glob(d + '/*.webp')), 'fps': 30,
                             'revision': 'V5 thomas, 3D-Pose-Hub tools/v5/runtime/thomas.html (flare-arm8legs-v3r3), from wrist bboy promo'}
json.dump(meta, open(os.path.join(A, 'pose.json'), 'w'), indent=1)
ic = Image.open(os.path.join(HERE, 'brand', 'icon-1024.png')).convert('RGB').resize((512, 512), Image.LANCZOS)
ic.save(os.path.join(A, 'icon.png'))
for b in ['app-store-zh-cn.svg', 'google-play-zh-cn.svg']:
    shutil.copy(os.path.join(HERE, 'brand', b), os.path.join(A, b))
print('ok')
