#!/usr/bin/env python3
"""Video clip library r6 (2026-12-02): copy of tools/vid-library-r2/compose-vid.py (that file unchanged) with ONE addition: a clip may give
"seq": [[from, to, step], ...] instead of "frames" - its frames are the master frames range(from, to, step) of each run in order (step
may be -1, i.e. played backward), so a P2 -> P4 -> P2 segment can be cut out of a 12 s master loop and its way back played in reverse.
For a seq clip: every frame must be 0..loopFrames; there is no full-loop seam check, instead the loop wrap (last clip frame -> first)
is measured like an ordinary step (seqWrapPx = pixels > 8/255 changed by the wrap, seqStepPxMax = the largest ordinary step in the
clip; ok needs wrap <= max(step) + 4); the index entry carries source.seq (and pairOf / variant when the clip gives them).
Everything else (crop = union over the cropGroup, keypoints, ffmpeg, preview, overview) is the r2 code.
---- original r2 header ----
Video clip library r2 (2026-12-01): masters -> library clips + index.json + self-check (+ per-clip keypoints, r2).
   python3 tools/vid-library-r2/compose-vid.py --root <run-dir> [--clips id,id] [--commit <render commit>] [--out-size 720]
        [--lib <clips.json>] [--masters-root <dir>] [--kp-root <dir>] [--need-kp] [--keypoints-only]
r2 additions (hark-qua 2026-12-01 11:31): <root>/clips/<clip-id>.keypoints.json per clip = hips, knees, ankles, shoulders, wrists (L/R)
per clip frame in px of the TOP (RGB) half of the S x 2S clip, from <kp-root>/keypoints/<render>/keypoints.json (master px, written by
tools/vid-library-r2/keypoints-v5r2.mjs / keypoints-move.mjs) through the same crop window and scale as the pixels; index.json entries
get "keypoints": "<clip-id>.keypoints.json". --keypoints-only (used for r1): no mp4 / preview; reads <masters-root>/clips/index.json and
writes it again to <root>/clips/index.json with the "keypoints" field added (every other field unchanged). --lib picks the library
(default tools/vid-library-r2/clips.json); --masters-root (default --root) is only read.

Input : <root>/masters/<render-id>/v5-toon/body/m-NNNN.png (straight-alpha RGBA master frames, the last one = loop endpoint = frame 0 again)
        + layer-manifest.json, from tools/flare2-moves-r3/v5/render-masters-v5r2.mjs (hub renders) or
        tools/vid-library-r1/breaking/render-vid-move.mjs (breaking anim renders).
Output: <root>/clips/<clip-id>.mp4   720 x 1440, 30 fps, H.264 yuv420p (crf 16): top 720x720 = straight (un-premultiplied) RGB, transparent
                                     pixels black; bottom 720x720 = alpha as grey (white = opaque). Loops seamlessly.
        <root>/preview/<clip-id>.light.mp4  720x720 the same clip over the light theme #f3f2ef (for review only, not a library file)
        <root>/clips/index.json      one entry per clip (id, category, technique, parts, seconds, frames, camera, commit, note, ...)
        <root>/_qa/selfcheck.json    per clip: loop seam (endpoint master vs frame 0), canvas-edge margin, crop, frame count
        <root>/_qa/clips-overview.jpg  one row per clip: 4 frames over the light theme
Crop  : every clip of one cropGroup gets the same square window = union of alpha (> 2/255) over every master frame of every render in the
        group, + 6 % margin, square, centred; outside the master = transparent. So a wrong/right pair has identical framing and scale.
Frames: clip frames = master frames from..to-1 taking every `every`-th, the whole list played `repeat` times (30 fps playback)."""
import argparse, hashlib, json, os, shutil, subprocess, sys, tempfile
import numpy as np
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
LIB = None
KP_JOINTS = ['leftHip', 'rightHip', 'leftKnee', 'rightKnee', 'leftAnkle', 'rightAnkle', 'leftShoulder', 'rightShoulder', 'leftWrist', 'rightWrist']
LIGHT = (243, 242, 239)
CAMS = {'q34': '斜前3/4（左前）', 'q34r': '斜前3/4（右前）', 'bq34': '后斜3/4', 'side': '侧面/平视', 'front': '正面', 'top': '俯视'}


def master_dir(root, rid):
    return os.path.join(root, 'masters', rid, 'v5-toon', 'body')


def master_files(root, rid):
    d = master_dir(root, rid)
    return sorted(f for f in os.listdir(d) if f.startswith('m-') and f.endswith('.png'))


def load(root, rid, k):
    return np.asarray(Image.open(os.path.join(master_dir(root, rid), f'm-{k:04d}.png')).convert('RGBA'), np.float32) / 255


def union_bbox(root, rids):
    box = None
    for rid in rids:
        for f in master_files(root, rid):
            a = np.asarray(Image.open(os.path.join(master_dir(root, rid), f)).getchannel('A'))
            ys, xs = np.nonzero(a > 2)
            if not len(xs):
                continue
            b = [xs.min(), ys.min(), xs.max() + 1, ys.max() + 1]
            box = b if box is None else [min(box[0], b[0]), min(box[1], b[1]), max(box[2], b[2]), max(box[3], b[3])]
    return box


def square(box, margin=0.06):
    x0, y0, x1, y1 = box
    side = max(x1 - x0, y1 - y0) * (1 + 2 * margin)
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    s = int(round(side / 2)) * 2
    return [int(round(cx - s / 2)), int(round(cy - s / 2)), s]


def crop_scale(img, win, out):
    """img straight RGBA float (H,W,4); win [x,y,s] (may leave the canvas: transparent); premultiplied Lanczos to out x out."""
    x, y, s = win
    H, W = img.shape[:2]
    can = np.zeros((s, s, 4), np.float32)
    sx0, sy0, sx1, sy1 = max(0, x), max(0, y), min(W, x + s), min(H, y + s)
    can[sy0 - y:sy1 - y, sx0 - x:sx1 - x] = img[sy0:sy1, sx0:sx1]
    pm = can.copy(); pm[..., :3] *= pm[..., 3:4]
    ch = [np.asarray(Image.fromarray(pm[..., i]).resize((out, out), Image.LANCZOS)) for i in range(4)]
    pm = np.clip(np.dstack(ch), 0, 1)
    a = pm[..., 3]
    rgb = np.where(a[..., None] > 1e-4, pm[..., :3] / np.maximum(a, 1e-4)[..., None], 0)
    return np.clip(rgb, 0, 1), a


def ffmpeg(pattern, out, n_hint):
    cmd = ['ffmpeg', '-y', '-loglevel', 'error', '-framerate', '30', '-i', pattern, '-c:v', 'libx264', '-crf', '16', '-preset', 'slow',
           '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out]
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode:
        raise SystemExit('ffmpeg failed: ' + r.stderr[-400:])


def clip_keypoints(kp_root, rid, seq, win, S, n_loop, cid, recipe_sha):
    """master-px keypoints of render rid -> clip px (top RGB half) per clip frame; None when the render has no keypoints file."""
    f = os.path.join(kp_root, 'keypoints', rid, 'keypoints.json')
    if not os.path.exists(f):
        return None, 'keypoints missing: ' + rid
    K = json.load(open(f, encoding='utf-8'))
    fr = {x['frame']: x for x in K['keypoints']['frames']}
    if sorted(fr) != list(range(n_loop + 1)):
        return None, f'{rid}: keypoints frames {len(fr)} != loopFrames+1 {n_loop + 1}'
    if recipe_sha and K.get('recipe', {}).get('sha256') not in (None, recipe_sha):
        return None, f'{rid}: keypoints recipe sha differs from the masters recipe'
    x0, y0, side = win
    k = S / side
    frames = []
    for i, m in enumerate(seq):
        kp = fr[m]['kp']
        frames.append({'i': i, 'master': m, 'kp': {j: [round((kp[j][0] - x0) * k, 2), round((kp[j][1] - y0) * k, 2)] for j in KP_JOINTS},
                       'depth': {j: kp[j][2] for j in KP_JOINTS}})
    return {'format': 'pose-hub-vid-keypoints@1', 'clip': cid, 'video': cid + '.mp4', 'fps': 30, 'frames_count': len(seq),
            'coords': f'px of the TOP (RGB) {S}x{S} half of the {S}x{2 * S} clip: x right, y down, origin = its top-left pixel corner '
                      '(the same pixels as the RGB image; the alpha half is not addressed)',
            'imageSize': [S, S], 'joints': KP_JOINTS,
            'jointDefinition': 'V5 bone origins: hip = thigh, knee = shin, ankle = foot, shoulder = upper arm, wrist = hand; projected through '
                               'the render camera (occluded joints included; depth = camera distance in m, smaller = nearer)',
            'source': {'render': rid, 'masterSize': K.get('size') or K.get('v5', {}).get('size'), 'cropWindowMasterPx': win,
                       'recipeSha256': K.get('recipe', {}).get('sha256'), 'keypointsFile': os.path.relpath(f, kp_root).replace(os.sep, '/')},
            'frames': frames}, None


def r_kind(c):
    return next((r['kind'] for r in LIB['renders'] if r['id'] == c['render']), None)


def main():
    global LIB
    ap = argparse.ArgumentParser()
    ap.add_argument('--root', required=True); ap.add_argument('--clips'); ap.add_argument('--commit', default='')
    ap.add_argument('--out-size', type=int, default=720)
    ap.add_argument('--lib', default='tools/vid-library-r2/clips.json'); ap.add_argument('--masters-root'); ap.add_argument('--kp-root')
    ap.add_argument('--need-kp', action='store_true'); ap.add_argument('--keypoints-only', action='store_true')
    a = ap.parse_args()
    LIB = json.load(open(os.path.join(ROOT, a.lib), encoding='utf-8'))
    root, S = os.path.abspath(a.root), a.out_size
    mroot = os.path.abspath(a.masters_root or a.root)
    kroot = os.path.abspath(a.kp_root or a.root)
    old_index = {}
    if a.keypoints_only:
        old_index = {c['id']: c for c in json.load(open(os.path.join(mroot, 'clips', 'index.json'), encoding='utf-8'))['clips']}
    renders = {r['id']: r for r in LIB['renders']}
    clips = LIB['clips'] if not a.clips else [c for c in LIB['clips'] if c['id'] in a.clips.split(',')]
    os.makedirs(os.path.join(root, 'clips'), exist_ok=True); os.makedirs(os.path.join(root, 'preview'), exist_ok=True)
    os.makedirs(os.path.join(root, '_qa'), exist_ok=True)
    ready = {c['render'] for c in clips if os.path.exists(os.path.join(mroot, 'masters', c['render'], 'layer-manifest.json'))}
    groups = {}
    for c in LIB['clips']:
        groups.setdefault(c['cropGroup'], set()).add(c['render'])
    wins, checks, index, rows = {}, {}, [], []
    for c in clips:
        rid = c['render']
        if rid not in ready:
            checks[c['id']] = {'ok': False, 'error': 'masters missing: ' + rid}
            continue
        g = c['cropGroup']
        if g not in wins:
            rids = sorted(r for r in groups[g] if r in ready)
            box = union_bbox(mroot, rids)
            wins[g] = {'renders': rids, 'unionBox': [int(v) for v in box], 'window': square(box)}
        win = wins[g]['window']
        man = json.load(open(os.path.join(mroot, 'masters', rid, 'layer-manifest.json'), encoding='utf-8'))
        files = master_files(mroot, rid)
        n_loop = man['loopFrames']
        if len(files) != n_loop + 1:
            checks[c['id']] = {'ok': False, 'error': f'{rid}: {len(files)} master files, expected loopFrames+1 = {n_loop + 1}'}
            continue
        if c.get('seq'):
            seq = [k for a0, a1, st in c['seq'] for k in range(a0, a1, st)] * c.get('repeat', 1)
            f0, f1 = min(seq), max(seq) + 1
            if not (0 <= f0 and f1 <= n_loop + 1):
                checks[c['id']] = {'ok': False, 'error': f'seq frames outside 0..{n_loop}'}
                continue
        else:
            f0, f1 = c['frames']
        # r2: a full loop may start at master 1 and end on the endpoint master (frames [1, loopFrames+1)): the hub renderer's frame 0 is
        # solved cold (no warm start) and can differ from the warm-solved endpoint (= the same instant) by a few px (sandbox: 2-3600 px)
        if not c.get('seq') and not (0 <= f0 < f1 <= n_loop + (1 if f0 >= 1 else 0)):
            checks[c['id']] = {'ok': False, 'error': f'frames {c["frames"]} outside 0..{n_loop}'}
            continue
        if not c.get('seq'):
            seq = list(range(f0, f1, c['every'])) * c['repeat']
        # seam: a full-loop clip (0..loopFrames) must close on itself: master endpoint == master 0 (same pose), measured in pixels
        m0, mE = load(mroot, rid, 0), load(mroot, rid, n_loop)
        full_loop = f1 - f0 == n_loop and not c.get('seq')
        px = lambda a, b: int((np.abs(a - b).max(-1) * 255 > 8).sum())
        seq_wrap = None
        if c.get('seq'):   # r6: the wrap last -> first must be no bigger than the clip's largest ordinary step
            steps = [px(load(mroot, rid, seq[i]), load(mroot, rid, seq[i + 1])) for i in range(len(seq) - 1)]
            wrap = px(load(mroot, rid, seq[-1]), load(mroot, rid, seq[0]))
            seq_wrap = {'seqWrapPx': wrap, 'seqStepPxMax': max(steps), 'ok': wrap <= max(steps) + 4}
            seam, seam_px, step_px = 0.0, 0, None
        elif f0 == 0:   # r1 rule: endpoint master == master 0
            seam = float(np.abs(m0 - mE).max()) * 255
            seam_px = px(m0, mE)
            step_px = None
        else:         # [1, n+1): the wrap n -> 1 must be no bigger than an ordinary step (endpoint = t0 warm-solved; 1 = t0 + 1 frame)
            m1, m2 = load(mroot, rid, 1), load(mroot, rid, 2)
            step_px = px(m1, m2)
            wrap_px = px(mE, m1)
            seam = float(np.abs(mE - m1).max()) * 255
            seam_px = max(0, wrap_px - 2 * step_px - 4)
        cold0_px = px(m0, mE)
        H, W = m0.shape[:2]
        ub = wins[g]['unionBox']
        edge = min(ub[0], ub[1], W - ub[2], H - ub[3])
        kpj, kerr = clip_keypoints(kroot, rid, seq, win, S, n_loop, c['id'], man.get('recipe', {}).get('sha256') if r_kind(c) == 'hub' else None)
        if kpj:
            json.dump(kpj, open(os.path.join(root, 'clips', c['id'] + '.keypoints.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
        if a.keypoints_only:
            ok = kpj is not None
            checks[c['id']] = {'ok': ok, 'render': rid, 'keypoints': bool(kpj), **({'error': kerr} if kerr else {}), 'cropWindow': win}
            if c['id'] in old_index:
                index.append({**old_index[c['id']], **({'keypoints': c['id'] + '.keypoints.json'} if kpj else {})})
            continue
        tmp = tempfile.mkdtemp(prefix='vid-')
        try:
            prev_rows = []
            for i, k in enumerate(seq):
                rgb, al = crop_scale(load(mroot, rid, k), win, S)
                top = (rgb * 255 + 0.5).astype(np.uint8)
                bot = np.repeat((al * 255 + 0.5).astype(np.uint8)[..., None], 3, -1)
                Image.fromarray(np.vstack([top, bot]), 'RGB').save(os.path.join(tmp, f's-{i:04d}.png'))
                lt = rgb * al[..., None] + np.array(LIGHT, np.float32)[None, None] / 255 * (1 - al[..., None])
                Image.fromarray((lt * 255 + 0.5).astype(np.uint8), 'RGB').save(os.path.join(tmp, f'p-{i:04d}.png'))
            out = os.path.join(root, 'clips', c['id'] + '.mp4')
            ffmpeg(os.path.join(tmp, 's-%04d.png'), out, len(seq))
            ffmpeg(os.path.join(tmp, 'p-%04d.png'), os.path.join(root, 'preview', c['id'] + '.light.mp4'), len(seq))
            picks = [0, len(seq) // 4, len(seq) // 2, 3 * len(seq) // 4]
            ims = []
            for i in picks:
                im = Image.open(os.path.join(tmp, f'p-{i:04d}.png')).resize((240, 240))
                if kpj:   # keypoints drawn on the overview only (red = left, blue = right), never on the clip
                    from PIL import ImageDraw
                    dr = ImageDraw.Draw(im)
                    for j, (x, y) in kpj['frames'][i]['kp'].items():
                        x, y = x * 240 / S, y * 240 / S
                        col = (220, 30, 30) if j.startswith('left') else (30, 90, 230)
                        dr.ellipse([x - 2.5, y - 2.5, x + 2.5, y + 2.5], fill=col)
                ims.append(im)
            rows.append((c['id'], ims))
        finally:
            shutil.rmtree(tmp, ignore_errors=True)
        sha = hashlib.sha256(open(out, 'rb').read()).hexdigest()
        edge_ok = edge >= 4 or c.get('allowEdge') == 'prop'
        ok = (not full_loop or seam_px == 0) and edge_ok and (kpj is not None or not a.need_kp) and (seq_wrap is None or seq_wrap['ok'])
        checks[c['id']] = {'ok': ok, 'render': rid, 'frames': len(seq), 'seconds': round(len(seq) / 30, 3), 'fullLoop': full_loop,
                           'seamMaxDelta': round(seam, 2), **({'seq': c['seq'], **seq_wrap} if seq_wrap else {}), 'seamPixelsOver8': seam_px, 'seamStepPx': step_px, 'coldFrame0Px': cold0_px, 'unionEdgeMarginPx': int(edge),
                           **({'allowEdge': c['allowEdge']} if c.get('allowEdge') else {}),
                           'cropWindow': win, 'cropGroup': g, 'mp4': os.path.relpath(out, root), 'sha256': sha, 'bytes': os.path.getsize(out),
                           'keypoints': bool(kpj), **({'keypointsError': kerr} if kerr else {})}
        cam = c['id'].split('-')[-2] if c.get('slow') else c['id'].split('-')[-1]
        r = renders[rid]
        index.append({'id': c['id'], 'file': c['id'] + '.mp4', 'category': c['category'], 'technique': c.get('technique'), 'parts': c.get('parts', []),
                      'seconds': round(len(seq) / 30, 3), 'frames': len(seq), 'fps': 30, 'size': [S, 2 * S], 'layout': 'top RGB / bottom alpha',
                      'loop': True, 'camera': cam, 'cameraZh': CAMS.get(cam, cam), 'slow': bool(c.get('slow')),
                      **({'pair': c['pair'], 'half': c['half']} if c.get('pair') else {}),
                      'commit': a.commit, 'note': c['note'],
                      'source': {'render': rid, 'kind': r['kind'], **({'baseRecipe': r['baseRecipe']} if r.get('baseRecipe') else {}),
                                 **({'spec': r['spec']} if r.get('spec') else {}), **({'anim': r['anim'], 'step': r['step']} if r.get('anim') else {}),
                                 **({'seq': c['seq'], 'masterFrameList': seq} if c.get('seq') else {'masterFrames': [f0, f1], 'every': c['every'], 'repeat': c['repeat']})},
                      **({'pairOf': c['pairOf'], 'variant': c['variant']} if c.get('pairOf') else {}), **({'keyPoses': c['keyPoses']} if c.get('keyPoses') else {}),
                      **({'keypoints': c['id'] + '.keypoints.json'} if kpj else {}), 'sha256': sha, 'reviewed': False})
    spec = {**LIB['spec'], 'keypoints': '<clip-id>.keypoints.json：髋/膝/踝/肩/腕（左右）逐帧 2D 像素坐标，与成片上半 RGB 同坐标系（r2 起）'}
    json.dump({'format': 'pose-hub-vid-index@1', 'library': LIB['library'], 'commit': a.commit, 'spec': spec, 'clips': index},
              open(os.path.join(root, 'clips', 'index.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    json.dump({'crop': wins, 'clips': checks}, open(os.path.join(root, '_qa', 'selfcheck.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    if rows:
        sheet = Image.new('RGB', (4 * 240 + 300, 240 * len(rows)), 'white')
        from PIL import ImageDraw
        d = ImageDraw.Draw(sheet)
        for j, (cid, ims) in enumerate(rows):
            for i, im in enumerate(ims):
                sheet.paste(im, (300 + i * 240, j * 240))
            d.text((6, j * 240 + 110), cid, fill='black')
        sheet.save(os.path.join(root, '_qa', 'clips-overview.jpg'), quality=85)
    bad = [k for k, v in checks.items() if not v['ok']]
    print(json.dumps({'ok': not bad, 'clips': len(index), 'failed': bad, 'checks': {k: {kk: v.get(kk) for kk in ('ok', 'error', 'seconds', 'seamPixelsOver8', 'unionEdgeMarginPx', 'keypoints', 'keypointsError')} for k, v in checks.items()}}, ensure_ascii=False))
    sys.exit(0 if not bad else 3)


if __name__ == '__main__':
    main()
