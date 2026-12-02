#!/usr/bin/env python3
"""Video clip library r7 (2026-12-02): deliverables of the baby-freeze still from one tools/vid-library-r7/check-freeze.mjs run
(--views 'q34:...;side:...', shared view radius, so both views have the same scale):
  <out>/vid-d-baby-freeze-q34.png, -side.png   transparent PNGs (copies of the view renders)
  <out>/vid-d-baby-freeze.keypoints.json        2D keypoints per view: V5 bone origins (hip = thigh origin, knee = shin, ankle = foot,
                                                shoulder = upper arm, elbow = forearm, wrist = hand) in 0..1 of the image (x right,
                                                y down, origin top-left), plus the camera and the 3D world positions (m, floor y = 0)
  <out>/vid-d-baby-freeze-preview.png           light-background sheet, both views side by side, labelled; the side panel also marks
                                                the floor line, the centre-of-mass ground projection and the support points
   python3 tools/vid-library-r7/still-deliver.py <res.json> <selfcheck.json> <png-dir> <out-dir> [font.otf]"""
import json, math, os, shutil, sys
from PIL import Image, ImageDraw, ImageFont
res, sc, pdir, out = json.load(open(sys.argv[1])), json.load(open(sys.argv[2])), sys.argv[3], sys.argv[4]
font = sys.argv[5] if len(sys.argv) > 5 else None
os.makedirs(out, exist_ok=True)
NAMES = {'pelvis': 'pelvis', 'spineLower': 'spineLower', 'spineUpper': 'spineUpper', 'torso': 'chest', 'neck': 'neck', 'head': 'head',
         'leftUpperArm': 'leftShoulder', 'leftForearm': 'leftElbow', 'leftHand': 'leftWrist', 'rightUpperArm': 'rightShoulder', 'rightForearm': 'rightElbow',
         'rightHand': 'rightWrist', 'leftThigh': 'leftHip', 'leftShin': 'leftKnee', 'leftFoot': 'leftAnkle', 'rightThigh': 'rightHip', 'rightShin': 'rightKnee', 'rightFoot': 'rightAnkle'}
S = next(s for s in res['samples'] if s['f'] == 0)
sub = lambda a, b: [x - y for x, y in zip(a, b)]; dot = lambda a, b: sum(x * y for x, y in zip(a, b))
cross = lambda a, b: [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
nrm = lambda a: [x / math.sqrt(dot(a, a)) for x in a]
def projector(cam):
    f = nrm(sub(cam['target'], cam['pos'])); r = nrm(cross(f, cam['up'])); u = cross(r, f); t = math.tan(math.radians(cam['fov']) / 2)
    def P(p):
        d = sub(p, cam['pos']); z = dot(d, f); return [(1 + dot(d, r) / (z * t * cam['aspect'])) / 2, (1 - dot(d, u) / (z * t)) / 2]
    return P
kp = {'id': 'vid-d-baby-freeze', 'spec': 'drill-anim/specs/vid-d-baby-freeze.js', 'frame': 0, 'still': True,
      'coords': 'x, y in 0..1 of the PNG (x right, y down, origin top-left); world in metres (floor y = 0, head toward -X, body right side down)',
      'joints3d': {NAMES[k]: [round(x, 4) for x in S['J'][k]] for k in NAMES}, 'views': {}}
check = {}
for v in ('q34', 'side'):
    key = '0-' + v; V = res['viewKp'][key]; im = Image.open(os.path.join(pdir, '0000-%s.png' % v))
    shutil.copy(os.path.join(pdir, '0000-%s.png' % v), os.path.join(out, 'vid-d-baby-freeze-%s.png' % v))
    P = projector(V['cam'])
    check[v] = max(max(abs(a - b) for a, b in zip(P(S['J'][k]), V['kp'][k])) for k in NAMES)
    kp['views'][v] = {'png': 'vid-d-baby-freeze-%s.png' % v, 'size': list(im.size), 'camera': V['cam'], 'keypoints': {NAMES[k]: V['kp'][k] for k in NAMES}}
kp['projectionCheckMaxErr'] = {k: round(x, 6) for k, x in check.items()}
json.dump(kp, open(os.path.join(out, 'vid-d-baby-freeze.keypoints.json'), 'w'), ensure_ascii=False, indent=1)
# preview sheet
W, H = Image.open(os.path.join(pdir, '0000-q34.png')).size; pad, top = 24, 56
sheet = Image.new('RGB', (2 * W + 3 * pad, H + top + pad + 64), (244, 243, 238)); d = ImageDraw.Draw(sheet)
F = ImageFont.truetype(font, 22) if font else ImageFont.load_default(); Fs = ImageFont.truetype(font, 15) if font else ImageFont.load_default()
for i, (v, lab) in enumerate((('q34', 'q34 斜前 3/4'), ('side', 'side 正侧面'))):
    x0 = pad + i * (W + pad); im = Image.open(os.path.join(pdir, '0000-%s.png' % v)).convert('RGBA')
    bg = Image.new('RGBA', im.size, (255, 255, 255, 255)); bg.alpha_composite(im); sheet.paste(bg.convert('RGB'), (x0, top))
    d.rectangle([x0, top, x0 + W - 1, top + H - 1], outline=(200, 198, 190)); d.text((x0, 18), lab, fill=(40, 40, 40), font=F)
    if v == 'side':
        P = projector(res['viewKp']['0-side']['cam']); px = lambda p: (x0 + P(p)[0] * W, top + P(p)[1] * H)
        c = sc['com']['world']; g = [c[0], 0, c[2]]
        xs = [px([p[0], 0, p[1]])[0] for p in sc['com']['supportHullXZ']]; fy = px(g)[1]
        d.line([x0 + 4, fy, x0 + W - 4, fy], fill=(150, 150, 150), width=1)
        d.line([min(xs), fy + 3, max(xs), fy + 3], fill=(40, 150, 60), width=4)
        a, b = px(c), px(g); d.line([a, b], fill=(220, 60, 40), width=2); d.ellipse([a[0] - 5, a[1] - 5, a[0] + 5, a[1] + 5], outline=(220, 60, 40), width=2)
        d.ellipse([b[0] - 4, b[1] - 4, b[0] + 4, b[1] + 4], fill=(220, 60, 40))
        d.text((x0 + 8, top + H - 52), '灰线 = 地面；绿 = 支撑范围（双手 + 头）；红 = 重心及其地面投影', fill=(70, 70, 70), font=Fs)
d.text((pad, top + H + 14), 'vid-d-baby-freeze  Breaking baby freeze（右侧着地）静态定格 · V5 光头平涂 · 透明底原图 480×480（沙箱预览）· 两机位同取景同比例', fill=(60, 60, 60), font=Fs)
d.text((pad, top + H + 38), '重心投影在支撑多边形内 %s mm · 头侧接触 %s mm · 肘—髋最近 %s mm（压入 %s mm）· 腕背伸 L %s° / R %s°' % (sc['com']['marginMm'], sc['head']['minMm'], sc['elbowHip']['closestMm'], sc['elbowHip']['depthMm'], sc['hands']['left']['wristExtDeg'], sc['hands']['right']['wristExtDeg']), fill=(60, 60, 60), font=Fs)
sheet.save(os.path.join(out, 'vid-d-baby-freeze-preview.png'))
print(json.dumps({'out': out, 'projectionCheckMaxErr': kp['projectionCheckMaxErr']}))
