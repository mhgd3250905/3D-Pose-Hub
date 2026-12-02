#!/usr/bin/env python3
"""vid-library r8 (2026-12-02): Air Flare loop keypoints export + self-check, run after tools/vid-library-r2/compose-vid.py.
   python tools/vid-library-r8/kp-export.py --root <run-dir> [--lib tools/vid-library-r8/clips.json] [--frames-check all|0,62,123]
Reads  <root>/keypoints/<render>/keypoints.json (tools/vid-library-r8/render-af-vid.mjs --keypoints: per video frame k = 0..124, joint ->
       [x, y master px, camera depth m, world x, y, z m]), <root>/_qa/selfcheck.json (compose crop windows), <root>/clips/<clip>.mp4.
Writes <root>/clips/vid-d-airflare-loop.keypoints3d.json  one file for both cameras, per clip frame i = 0..123: world xyz (m) +
       q34 / side screen coords normalised 0..1 on the RGB half of each clip (u = x / 720, v = y / 720, origin top-left);
       <root>/_qa/kp3d-selfcheck.json + _qa/kp3d-overlay.jpg (frames 0 / 62 / 123 of both clips, keypoints drawn).
Checks (all must pass, exit 3 otherwise): both renders give the same world coordinates (same track, camera-independent, <= 0.01 mm);
endpoint k=124 == k=0; an independent numpy re-projection of the world points through the recorded camera + view window + crop equals the
page projection (<= 0.05 px of the 720 clip); every keypoint lies on the clip's own alpha (decoded from the mp4: distance to the nearest
alpha >= 0.5 pixel, toes included); compose's 2D <clip>.keypoints.json equals this file's px (<= 0.01 px)."""
import argparse, hashlib, json, os, subprocess, sys, tempfile
import numpy as np
from PIL import Image, ImageDraw

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
OUT_NAME = 'vid-d-airflare-loop.keypoints3d.json'
JOINTS = ['leftToe', 'rightToe', 'leftAnkle', 'rightAnkle', 'leftKnee', 'rightKnee', 'leftHip', 'rightHip', 'pelvisCenter', 'pelvisRoot',
          'leftShoulder', 'rightShoulder', 'leftWrist', 'rightWrist']
# r2-v40 catalog breaking-airflare motionTrack.loop (https://media.uuugk.win/pack/r2-v40/catalog.json, sha256 46f43086…): loop-track frames
LOOP_PHASES = [["圈1 右手接撑", 16], ["圈2 左手单撑", 58], ["圈2 胸朝上", 97], ["圈2 腾空展开", 101], ["圈2 右手接撑", 140],
               ["圈3 左手单撑", 182], ["圈3 胸朝上", 221], ["圈3 腾空展开", 225]]
LOOP_SEGMENTS = [[0, "loop3", "循环3 右手单撑接回", 18, 58], [1, "loop1", "循环1 左手单撑", 58, 102], [2, "loop2", "循环2 推地腾空", 102, 142],
                 [3, "loop3", "循环3 右手单撑接回", 142, 180], [4, "loop1", "循环1 左手单撑", 180, 226], [5, "loop2", "循环2 推地腾空", 226, 266]]
FLIGHT_LOOP_FRAMES = [[104, 137], [228, 13]]


def sha(f):
    return hashlib.sha256(open(f, 'rb').read()).hexdigest()


def look_at_view(p, t):
    p, t = np.array(p, float), np.array(t, float)
    z = p - t; z /= np.linalg.norm(z)
    x = np.cross([0, 1, 0], z); x /= np.linalg.norm(x)
    y = np.cross(z, x)
    R = np.stack([x, y, z])          # rows = camera axes in world
    return R, p


def project(world, cam, win, size):
    """three PerspectiveCamera(fov, aspect 1).lookAt(t) + setViewOffset(size, size, win*size/1080) -> px of the size canvas."""
    R, p = look_at_view(cam['p'], cam['t'])
    c = (np.asarray(world) - p) @ R.T
    f = 1 / np.tan(np.radians(cam['f']) / 2)
    ndc = np.stack([f * c[..., 0] / -c[..., 2], f * c[..., 1] / -c[..., 2]], -1)
    full = np.stack([(ndc[..., 0] + 1) / 2 * 1080, (1 - ndc[..., 1]) / 2 * 1080], -1)   # px of the 1080 full view
    return np.stack([(full[..., 0] - win['x']) * size / win['w'], (full[..., 1] - win['y']) * size / win['w']], -1), -c[..., 2]


def decode_alpha(mp4, idx, S):
    tmp = tempfile.mkdtemp(prefix='kp3d-')
    subprocess.run(['ffmpeg', '-v', 'error', '-nostdin', '-i', mp4, '-vsync', '0', os.path.join(tmp, 'f-%04d.png')], check=True)
    out = {}
    for i in idx:
        im = np.asarray(Image.open(os.path.join(tmp, f'f-{i + 1:04d}.png')).convert('RGB'))
        out[i] = (im[:S].copy(), im[S:, :, 0].astype(np.float32) / 255)
    for f in os.listdir(tmp):
        os.remove(os.path.join(tmp, f))
    os.rmdir(tmp)
    return out


def dist_to_alpha(alpha, x, y, thr=0.5):
    ys, xs = np.nonzero(alpha >= thr)
    if not len(xs):
        return 1e9
    return float(np.min(np.hypot(xs + 0.5 - x, ys + 0.5 - y)))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--root', required=True); ap.add_argument('--lib', default='tools/vid-library-r8/clips.json')
    ap.add_argument('--frames-check', default='all')
    a = ap.parse_args()
    root = os.path.abspath(a.root)
    LIB = json.load(open(os.path.join(ROOT, a.lib), encoding='utf-8'))
    renders = {r['id']: r for r in LIB['renders']}
    crop = json.load(open(os.path.join(root, '_qa', 'selfcheck.json'), encoding='utf-8'))['crop']
    index = {c['id']: c for c in json.load(open(os.path.join(root, 'clips', 'index.json'), encoding='utf-8'))['clips']}
    S = 720
    cams, world_ref, problems, stats = {}, None, [], {}
    per_cam = {}
    for c in LIB['clips']:
        cam_key = c['id'].split('-')[-1]
        rid = c['render']; r = renders[rid]
        K = json.load(open(os.path.join(root, 'keypoints', rid, 'keypoints.json'), encoding='utf-8'))
        fr = K['keypoints']['frames']; size = K['size']; vid = K['vid']
        n = len(fr) - 1
        if [x['frame'] for x in fr] != list(range(n + 1)) or n != c['frames'][1] - c['frames'][0]:
            problems.append(f'{rid}: keypoint frames {n + 1}'); continue
        if vid['anim'] != r['anim'] or vid['cam'] != {'p': r['cam']['p'], 't': r['cam']['t'], 'f': r['cam']['f']}:
            problems.append(f'{rid}: keypoints camera / track differ from clips.json'); continue
        raw = {j: np.array([x['kp'][j] for x in fr], float) for j in K['keypoints']['joints']}
        world = {j: raw[j][:, 3:6] for j in raw}
        world['pelvisCenter'] = (world['leftHip'] + world['rightHip']) / 2
        world['pelvisRoot'] = world.pop('pelvis')
        px = {j: raw[j][:, 0:2] for j in raw}; px['pelvisRoot'] = px.pop('pelvis')
        # pelvisCenter has no page projection: projected here (checked against the page on every other joint)
        win = {'x': vid['win']['x'], 'y': vid['win']['y'], 'w': vid['win']['w']}
        reproj = {j: project(world[j], vid['cam'], win, size)[0] for j in world}
        err = max(float(np.abs(reproj[j] - px[j]).max()) for j in px)
        px['pelvisCenter'] = reproj['pelvisCenter']
        x0, y0, side = crop[c['cropGroup']]['window']
        k = S / side
        clip_px = {j: np.stack([(px[j][:, 0] - x0) * k, (px[j][:, 1] - y0) * k], -1) for j in JOINTS}
        depth = {j: (project(world[j], vid['cam'], win, size)[1]) for j in JOINTS}
        stats[cam_key] = {'render': rid, 'reprojMaxErrMasterPx': round(err, 4), 'reprojMaxErrClipPx': round(err * k, 4), 'masterSize': size,
                          'endpointEqualsFrame0': bool(all(np.abs(raw[j][n] - raw[j][0]).max() < 1e-9 for j in raw))}
        if err * k > 0.05: problems.append(f'{cam_key}: numpy re-projection differs from the page by {err * k:.3f} clip px')
        if not stats[cam_key]['endpointEqualsFrame0']: problems.append(f'{cam_key}: endpoint keypoints != frame 0')
        if world_ref is None: world_ref = world
        else:
            d = max(float(np.abs(world[j] - world_ref[j]).max()) for j in world)
            stats['worldMaxDiffBetweenRendersM'] = d
            if d > 1e-5: problems.append(f'world coordinates differ between renders by {d * 1000:.3f} mm')
        # compose's own 2D file (10 joints) must agree
        cf = os.path.join(root, 'clips', c['id'] + '.keypoints.json')
        if os.path.exists(cf):
            C2 = json.load(open(cf, encoding='utf-8'))
            dd = max(abs(C2['frames'][i]['kp'][j][q] - clip_px[j][i][q]) for i in range(n) for j in C2['joints'] for q in (0, 1))
            stats[cam_key]['composeKpMaxDiffPx'] = round(dd, 4)
            if dd > 0.011: problems.append(f'{cam_key}: compose keypoints differ by {dd:.3f} px')
        else:
            problems.append(f'{cam_key}: missing {c["id"]}.keypoints.json')
        mp4 = os.path.join(root, 'clips', c['id'] + '.mp4')
        idx = list(range(n)) if a.frames_check == 'all' else [int(v) for v in a.frames_check.split(',')]
        dec = decode_alpha(mp4, idx, S)
        dist = {j: [dist_to_alpha(dec[i][1], *clip_px[j][i]) for i in idx] for j in JOINTS}
        stats[cam_key]['onAlpha'] = {'framesChecked': len(idx), 'maxDistPx': {j: round(max(v), 2) for j, v in dist.items()},
                                     'fractionOnAlpha': {j: round(sum(x == 0 or x < 0.71 for x in v) / len(v), 3) for j, v in dist.items()}}
        worst = max(max(v) for v in dist.values())
        stats[cam_key]['onAlpha']['worstPx'] = round(worst, 2)
        if worst > 3: problems.append(f'{cam_key}: a keypoint is {worst:.1f} px off the clip alpha')
        per_cam[cam_key] = {'clip': c['id'], 'k': k, 'crop': [x0, y0, side], 'px': clip_px, 'depth': depth, 'dec': dec, 'vid': vid, 'size': size,
                            'mp4': mp4, 'index': index.get(c['id'], {})}
    if problems or len(per_cam) != 2 or world_ref is None:
        json.dump({'ok': False, 'problems': problems, 'stats': stats}, open(os.path.join(root, '_qa', 'kp3d-selfcheck.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        print(json.dumps({'ok': False, 'problems': problems}, ensure_ascii=False)); sys.exit(3)
    q = per_cam['q34']; n = len(world_ref['leftHip']) - 1
    vid = q['vid']
    out = {
        'format': 'pose-hub-vid-keypoints3d@1', 'library': 'vid-library-r8', 'actionId': 'breaking-airflare', 'nameZh': '空中托马斯', 'nameEn': 'Air Flare',
        'pack': {'id': 'r2-v40', 'catalog': 'https://media.uuugk.win/pack/r2-v40/catalog.json',
                 'catalogSha256': '46f43086451154ce860825a399d2be8aa4f9c90582098de97f1e1f1a7ff85172',
                 'channel': 'stable = beta = dev = r2-v40 (2026-12-02)'},
        'track': {'revision': vid['animRevision'], 'repoPath': vid['anim'], 'sha256': vid['animSha256'],
                  'packPath': 'media/breaking-airflare/r2-v39/breaking-airflare.loop-track.json' if vid['animRevision'] == 'r9g-loop-r1' else 'tools/airflare-loop/breaking-airflare-r9f-loop.json (r2-v35 video source)',
                  'fps': 120, 'frames': 248, 'source': {'revision': vid['animRevision'][:3], 'range': [246, 493], 'rule': '循环轨道帧 i ↔ 源轨道帧 246 + i'}},
        'videos': {ck: {'file': pc['clip'] + '.mp4', 'sha256': sha(pc['mp4']), 'frames': n, 'fps': 30, 'size': [S, 2 * S],
                        'layout': 'top 720x720 RGB (straight) / bottom 720x720 alpha'} for ck, pc in per_cam.items()},
        'coordinateSystems': {
            'world': 'three.js 世界坐标，单位米，右手系，+Y 向上，地面 = y 0；原点 = AF 轨道的世界原点（转圈中心附近，不是人体）；线上成片相机 cams.v0 在 +Z 方向看向 -Z。'
                     '同一帧两机位的世界坐标完全相同（与机位无关）。',
            'screen': '每机位 [u, v]：成片上半 RGB 720x720 的归一化坐标，u = x / 720 向右，v = y / 720 向下，原点 = 左上角像素的外角（像素 (i, j) 的中心 = ((i + 0.5) / 720, (j + 0.5) / 720)）；'
                      '乘 720 = 像素。被遮挡的关节照给（看 depth 判断前后）。',
            'depth': '每机位 depth = 关节到该机位相机平面的距离（米），越小越近。',
        },
        'joints': JOINTS,
        'jointDefinition': {
            'leftToe/rightToe': '脚尖 = 脚部蒙皮里离踝最远的顶点（绑定姿态选定 = 鞋尖；逐帧按蒙皮算实际位置，与画面同一网格）',
            'leftAnkle/rightAnkle': 'V5 foot 骨原点', 'leftKnee/rightKnee': 'V5 shin 骨原点', 'leftHip/rightHip': 'V5 thigh 骨原点（髋关节中心）',
            'pelvisCenter': '骨盆中心 = 左右髋关节中点（建议用这个）', 'pelvisRoot': 'V5 pelvis 根骨原点 = 轨道 frames[].p（App 读的根位置；在髋中点上方约 48 mm，固定偏移）',
            'leftShoulder/rightShoulder': 'V5 upperArm 骨原点（肩关节中心）', 'leftWrist/rightWrist': 'V5 hand 骨原点（腕关节中心）',
            'left/right': '人物自己的左右（不是画面左右）'},
        'frameMapping': {'clipFrame': 'i = 0…123（两段成片逐帧对齐：同一 i 同一时刻）', 'loopTrackFrame': '2i（120 fps 循环轨道）',
                         'sourceTrackFrame': '246 + 2i（' + vid['animRevision'][:3] + ' 全长轨道，661 帧 @120）', 'timeSeconds': 'i / 30',
                         'speed': '0.5x（= App 与线上 r2-v35 循环成片的播放速度）'},
        'cycle': {
            'fullLoop': {'startClipFrame': 0, 'endClipFrame': 123, 'frames': 124, 'seconds': 4.133, 'seamless': True,
                         'note': '整段就是一个完整无缝循环：第 123 帧的下一帧 = 第 0 帧（轨道第 248 帧 ≡ 第 0 帧）。一个循环 = AF 两圈（单圈首尾身体朝向差约 163°，不能单圈闭合，见 tools/airflare-loop/README.md）。接缝在腾空里（两手离地）。'},
            'oneLap': {'startClipFrame': 29, 'endClipFrame': 90, 'frames': 62, 'phase': '圈2 左手单撑（循环帧 58）→ 下一圈同相位前一帧（圈3 左手单撑 = 循环帧 182 = 第 91 帧）',
                       'note': '只作「一圈」分析用；单圈首尾朝向不同，不能单独循环播放'},
            'phases': [{'name': nm, 'loopTrackFrame': f, 'clipFrame': f / 2} for nm, f in LOOP_PHASES],
            'segments': [{'index': i, 'phaseKey': pk, 'nameZh': nm, 'startClipFrame': s / 2, 'endClipFrame': e / 2 if e <= 248 else (e - 248) / 2,
                          'wraps': e > 248} for i, pk, nm, s, e in LOOP_SEGMENTS],
            'flightClipFrames': [[a_ / 2, b_ / 2] for a_, b_ in FLIGHT_LOOP_FRAMES],
            'source': 'r2-v40 catalog motionTrack.loop.phases / segments（循环轨道帧 ÷ 2 = 成片帧；segments 的 revision 写的是 r9f-loop-r1，r9g 的段界两侧锁地标记相同）'},
        'cameras': {ck: {'clip': pc['clip'], 'position': pc['vid']['cam']['p'], 'target': pc['vid']['cam']['t'], 'fovYDeg': pc['vid']['cam']['f'], 'up': [0, 1, 0],
                         'viewWindow1080': pc['vid']['win'], 'masterSize': pc['size'], 'cropWindowMasterPx': pc['crop'],
                         'projection': 'three PerspectiveCamera(fovY, aspect 1).lookAt(target) → 1080 全视图 px → 减 viewWindow 并 ×masterSize/w → 母帧 px → 减 crop 并 ×720/crop边长 → 成片 px'}
                    for ck, pc in per_cam.items()},
        'frames': [],
    }
    r5 = lambda v: [round(float(x), 5) for x in v]
    for i in range(n):
        out['frames'].append({'i': i, 'loopTrackFrame': 2 * i, 'sourceTrackFrame': 246 + 2 * i, 't': round(i / 30, 4),
                              'world': {j: r5(world_ref[j][i]) for j in JOINTS},
                              **{ck: {j: [round(pc['px'][j][i][0] / S, 5), round(pc['px'][j][i][1] / S, 5)] for j in JOINTS} for ck, pc in per_cam.items()},
                              'depth': {ck: {j: round(float(pc['depth'][j][i]), 4) for j in JOINTS} for ck, pc in per_cam.items()}})
    of = os.path.join(root, 'clips', OUT_NAME)
    json.dump(out, open(of, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    # overlay: frames 0 / 62 / 123 (if decoded) of both clips over light grey, keypoints drawn (red = left, blue = right, green = pelvis)
    picks = [i for i in (0, 62, 123) if all(i in pc['dec'] for pc in per_cam.values())]
    T = 360
    sheet = Image.new('RGB', (T * len(picks), T * 2 + 20), 'white'); d = ImageDraw.Draw(sheet)
    for r_, ck in enumerate(['q34', 'side']):
        pc = per_cam[ck]
        for c_, i in enumerate(picks):
            rgb, al = pc['dec'][i]
            im = (rgb.astype(np.float32) * al[..., None] + np.array([243, 242, 239], np.float32) * (1 - al[..., None])).astype(np.uint8)
            im = Image.fromarray(im).resize((T, T)); dr = ImageDraw.Draw(im)
            for j in JOINTS:
                x, y = pc['px'][j][i] * T / S
                col = (220, 30, 30) if j.startswith('left') else (30, 90, 230) if j.startswith('right') else (0, 150, 0)
                dr.ellipse([x - 3, y - 3, x + 3, y + 3], outline=col, width=2)
            dr.text((4, 4), f'{ck} i={i}', fill='black')
            sheet.paste(im, (c_ * T, 20 + r_ * T))
    d.text((4, 4), 'kp3d overlay: red = left, blue = right, green = pelvisCenter / pelvisRoot', fill='black')
    sheet.save(os.path.join(root, '_qa', 'kp3d-overlay.jpg'), quality=90)
    res = {'ok': True, 'file': of, 'sha256': sha(of), 'frames': n, 'stats': stats}
    json.dump(res, open(os.path.join(root, '_qa', 'kp3d-selfcheck.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(json.dumps({'ok': True, 'file': OUT_NAME, 'sha256': res['sha256'], 'frames': n,
                      'worstOffAlphaPx': {k: v['onAlpha']['worstPx'] for k, v in stats.items() if isinstance(v, dict)},
                      'reprojMaxErrClipPx': {k: v['reprojMaxErrClipPx'] for k, v in stats.items() if isinstance(v, dict)}}, ensure_ascii=False))


if __name__ == '__main__':
    main()
