"""Prepare assets/ for EP.04 wgs (copied from EP.03 sit-fig4) (run via /workspace/bin/heavy).
- Pose-Hub rgb-alpha clips (720x1440: top colour, bottom alpha), all in ../media (sha256 checked against SHA below)
  -> RGBA WebP frames (every STEP-th frame, SIZE px) in assets/pose/<id>/NNN.webp + assets/pose.json
- Thomas flare (EP.01 V5 runtime render, already matted, from the wrist bboy promo assets) copied as-is.
- Brand: app icon (3D-Body store/screens-1.0.15, AppIcon-1024) + official zh store badges (flare.uuugk.win/img).
Usage: python3 prep_assets.py
To swap the wrong/right placeholder: add the two new clips to CLIPS (+SHA), run this, then point episode.json clips.wrong / clips.right at them.
"""
import glob, hashlib, json, os, shutil, subprocess
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); A = os.path.join(HERE, 'assets')
MEDIA = os.environ.get('MEDIA', os.path.join(HERE, '..', 'media'))
THOMAS_SRC = '/workspace/work/wrist-promo/repo/promo/2026-11-30-shorts/bboy/assets/pose/thomas-flare-arm8legs'
# id: (file under MEDIA, keep every STEP-th source frame, revision note)
CLIPS = {
    'wgs-q34': ('wgs/vid-c-worlds-greatest-stretch-q34.mp4', 2, '3D-Pose-Hub qa/vid-library-r1 7f34b72 deliver/r5-wgs (render commit 8b1f066) vid-c-worlds-greatest-stretch-q34'),
    'wgs-side': ('wgs/vid-c-worlds-greatest-stretch-side.mp4', 2, '3D-Pose-Hub qa/vid-library-r1 7f34b72 deliver/r5-wgs (render commit 8b1f066) vid-c-worlds-greatest-stretch-side'),
    # r6 P4 pair (EP.04 wrong scene), 201 frames P2->P3->P4 hold (i 78-123, master 210 = i 99)->P2; side camera used on screen
    'wgs-wrong': ('wgs/vid-c-wgs-p4-wrong-pelvis-side.mp4', 2, '3D-Pose-Hub qa/vid-library-r1 1ea9520b deliver/r6-wgs-p4 (render commit 4a3dc87) vid-c-wgs-p4-wrong-pelvis-side'),
    'wgs-right': ('wgs/vid-c-wgs-p4-right-side.mp4', 2, '3D-Pose-Hub qa/vid-library-r1 1ea9520b deliver/r6-wgs-p4 (render commit 4a3dc87) vid-c-wgs-p4-right-side'),
}
SHA = {
    'wgs-wrong': 'cee3d3867b7ad29e84cf0ff6be02a075b3372f42cd5c19d5269780d07942d5e9',
    'wgs-right': 'ca07d48e783be1287694033ff628e074016c2cf310a7cc620b4dd7e9358adb77',
    'wgs-q34': 'db71bbe86ff3ea5ce2f8414827717d5b7c9a6633541c29ec6c278a2f1fc9f4d6',
    'wgs-side': 'e2b48fa349b5f53fd080fd95fba321eae2229fe1ad2bc7964218b3d95c2428b6',
}
SIZE = 640
meta = {'actions': {}}
tmp = '/tmp/ep4-prep'; os.makedirs(A, exist_ok=True)
shutil.rmtree(os.path.join(A, 'pose'), ignore_errors=True)
for cid, (fn, step, rev) in CLIPS.items():
    src = os.path.join(MEDIA, fn)
    if cid in SHA:
        h = hashlib.sha256(open(src, 'rb').read()).hexdigest()
        assert h == SHA[cid], f'{cid}: sha256 {h} != {SHA[cid]}'
    d = os.path.join(A, 'pose', cid); os.makedirs(d)
    shutil.rmtree(tmp, ignore_errors=True); os.makedirs(tmp)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-vf',
                    f"select='not(mod(n\\,{step}))',scale={SIZE}:{SIZE * 2}:flags=lanczos", '-vsync', '0', os.path.join(tmp, '%03d.png')], check=True)
    fs = sorted(glob.glob(os.path.join(tmp, '*.png')))
    box = None
    for i, f in enumerate(fs):
        im = np.asarray(Image.open(f).convert('RGB')).astype(np.float32)
        rgb, al = im[:SIZE], im[SIZE:, :, 0:1] / 255
        rgb = np.where(al > 0.02, np.clip(rgb / np.maximum(al, 0.02), 0, 255), 0)   # un-premultiply soft matte edges
        a8 = (al[..., 0] * 255).round().astype(np.uint8)
        ys, xs = np.nonzero(a8 > 20)
        b = [xs.min(), ys.min(), xs.max(), ys.max()]
        box = b if box is None else [min(box[0], b[0]), min(box[1], b[1]), max(box[2], b[2]), max(box[3], b[3])]
        Image.fromarray(np.dstack([rgb.astype(np.uint8), a8]), 'RGBA').save(os.path.join(d, f'{i:03d}.webp'), quality=88, method=4)
    meta['actions'][cid] = {'frames': len(fs), 'fps': 30 / step, 'box': [round(v / SIZE, 4) for v in box], 'revision': rev}
    print(cid, len(fs), meta['actions'][cid]['box'])
shutil.rmtree(tmp, ignore_errors=True)
# keypoints (px of the 720 RGB half) -> assets/kp-<id>.json as [frame][joint] = [x/720, y/720]
for cid, (fn, step, rev) in CLIPS.items():
    kp = json.load(open(os.path.join(MEDIA, fn.replace('.mp4', '.keypoints.json'))))
    J = kp['joints']
    json.dump({'joints': J, 'frames': [[[round(f['kp'][j][0] / 720, 4), round(f['kp'][j][1] / 720, 4)] for j in J] for f in kp['frames']]},
              open(os.path.join(A, f'kp-{cid}.json'), 'w'), separators=(',', ':'))
json.dump(meta, open(os.path.join(A, 'pose.json'), 'w'), indent=1)
ic = Image.open(os.path.join(HERE, 'brand', 'icon-1024.png')).convert('RGB').resize((512, 512), Image.LANCZOS)
ic.save(os.path.join(A, 'icon.png'))
for b in ['app-store-zh-cn.svg', 'google-play-zh-cn.svg']:
    shutil.copy(os.path.join(HERE, 'brand', b), os.path.join(A, b))
print('ok')
