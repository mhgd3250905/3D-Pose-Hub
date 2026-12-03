"""Prepare assets/ for EP.03 sit-fig4 (copied from EP.02 active-hip) (run via /workspace/bin/heavy).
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
    'o-seated-fig4': ('o-seated-fig4.mp4', 2, 'Pose-Hub pack r2-v1 o-seated-fig4 r2-v24 (media.uuugk.win)'),
    'slouch': ('hark-r2/vid-b-sit-slouch-wrong-side.mp4', 3, '3D-Pose-Hub 19a84a6 deliver/r2/clips vid-b-sit-slouch-wrong-side'),
    'standup': ('hark-r2/vid-a-desk-standupback-q34.mp4', 3, '3D-Pose-Hub 19a84a6 deliver/r2/clips vid-a-desk-standupback-q34'),
    'yawn': ('hark-r2/vid-c-stretch-yawn-q34.mp4', 3, '3D-Pose-Hub 19a84a6 deliver/r2/clips vid-c-stretch-yawn-q34'),
    'fig4-wrong': ('hark-r2/vid-b-sit-fig4-wrong-side.mp4', 3, '3D-Pose-Hub afa1ac9 deliver/r4/clips vid-b-sit-fig4-wrong-side'),
    'fig4-right': ('hark-r2/vid-b-sit-fig4-right-side.mp4', 3, '3D-Pose-Hub afa1ac9 deliver/r4/clips vid-b-sit-fig4-right-side'),
    'airflare': ('airflare/breaking-airflare-r7.rgb-alpha.mp4', 2, 'Pose-Hub breaking-airflare r7 (airflare/r7/dist, anim f150-350 step 8, keyed by key_airflare.py)'),
}
SHA = {
    'fig4-wrong': '8aa523504759d75c43ec5c9b30fc6cbf5bbcf703752a882894d7fee772b9f9c2',
    'fig4-right': 'c785a7e7cf55cc714bd75717ce8371748e2f5c97c8c07526b92004725714bba6',
    'o-seated-fig4': '455fbf2033d48078ce07d7cd8f93951f9f992b2604ca365637aaf9fb5064d7d2',
    'slouch': 'f07e068f209d9d96409624c244f10a99a0bc0b880b0f2482ddca88e3941be192',
    'standup': '61c597ceb06edd9129fa8623d44b97ab31ce8fe043d0b552f4b5c250e843321e',
    'yawn': '5ef5ddb34f22ceb0bbe24bac0a35a51f12736db51d721a5805835ac9ffa0c0ca',
}
SIZE = 640
meta = {'actions': {}}
tmp = '/tmp/ep3-prep'; os.makedirs(A, exist_ok=True)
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
d = os.path.join(A, 'pose', 'thomas'); shutil.copytree(THOMAS_SRC, d)
meta['actions']['thomas'] = {'frames': len(glob.glob(d + '/*.webp')), 'fps': 30,
                             'revision': 'V5 thomas (EP.01), 3D-Pose-Hub tools/v5/runtime/thomas.html (flare-arm8legs-v3r3), from wrist bboy promo'}
json.dump(meta, open(os.path.join(A, 'pose.json'), 'w'), indent=1)
ic = Image.open(os.path.join(HERE, 'brand', 'icon-1024.png')).convert('RGB').resize((512, 512), Image.LANCZOS)
ic.save(os.path.join(A, 'icon.png'))
for b in ['app-store-zh-cn.svg', 'google-play-zh-cn.svg']:
    shutil.copy(os.path.join(HERE, 'brand', b), os.path.join(A, b))
print('ok')
