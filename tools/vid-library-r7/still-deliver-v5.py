#!/usr/bin/env python3
"""Video clip library r7 v5 (2026-12-02, folded-waist crossed-knee baby): deliverables of vid-d-baby-freeze-v5 from one check-freeze.mjs run
(--views 'q34:...;side:...;ref:0,0.05,-1' and --view-radius 1.01155 m = the v2 - v4 radius, so the stills have the v4 scale).
Copy of still-deliver-v4.py (unchanged; itself still-deliver-cross.py) with v5 numbers on the sheets (selfcheck-r7-v5.py JSON) and
  - <out>/<id>-vs-v4-side.png: the v4 side still next to the v5 side still (same camera and radius), each on a white panel.
Inherited from v4:
  - the transparent q34 / side PNGs + keypoints.json (q34 / side; the 'ref' view's keypoints are added under views.ref, comparison only);
  - preview sheet: both panels mark the support polygon (green) and the centre of mass with its ground projection (red); the side
    panel also draws the floor line and the left leg's hip -> ankle line with its angle from the floor (blue); v4 numbers underneath;
  - <out>/<id>-vs-ref.png: the owner's reference photo 1 next to the 'ref' view (camera from the -Z side, slightly above the floor:
    head on the right, raised leg up-left, as in the photo), each on its own panel at the same panel height.
   python3 tools/vid-library-r7/still-deliver-v5.py <res.json> <selfcheck-v5.json> <png-dir> <out-dir> <font.otf> <id> <reference photo> <v4 side png>"""
import json, math, os, shutil, sys
from PIL import Image, ImageDraw, ImageFont
res, sc, pdir, out, font = json.load(open(sys.argv[1])), json.load(open(sys.argv[2])), sys.argv[3], sys.argv[4], sys.argv[5]
ID = sys.argv[6]
REF = sys.argv[7]
V4SIDE = sys.argv[8]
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
kp = {'id': ID, 'spec': 'drill-anim/specs/%s.js' % ID, 'frame': 0, 'still': True,
      'coords': 'x, y in 0..1 of the PNG (x right, y down, origin top-left); world in metres (floor y = 0, head toward -X, body right side down)',
      'joints3d': {NAMES[k]: [round(x, 4) for x in S['J'][k]] for k in NAMES}, 'views': {}}
check = {}
for v in ('q34', 'side'):
    V = res['viewKp']['0-' + v]; src = os.path.join(pdir, '0000-%s.png' % v); im = Image.open(src)
    shutil.copy(src, os.path.join(out, '%s-%s.png' % (ID, v)))
    P = projector(V['cam'])
    check[v] = max(max(abs(a - b) for a, b in zip(P(S['J'][k]), V['kp'][k])) for k in NAMES)
    kp['views'][v] = {'png': '%s-%s.png' % (ID, v), 'size': list(im.size), 'camera': V['cam'], 'keypoints': {NAMES[k]: V['kp'][k] for k in NAMES}}
V = res['viewKp']['0-ref']; P = projector(V['cam']); check['ref'] = max(max(abs(a - b) for a, b in zip(P(S['J'][k]), V['kp'][k])) for k in NAMES)
kp['views']['ref'] = {'png': None, 'note': 'comparison view for <id>-vs-ref.png only (not a deliverable camera)', 'size': list(Image.open(os.path.join(pdir, '0000-ref.png')).size), 'camera': V['cam'], 'keypoints': {NAMES[k]: V['kp'][k] for k in NAMES}}
kp['projectionCheckMaxErr'] = {k: round(x, 6) for k, x in check.items()}
json.dump(kp, open(os.path.join(out, '%s.keypoints.json' % ID), 'w'), ensure_ascii=False, indent=1)
F, Fs = ImageFont.truetype(font, 22), ImageFont.truetype(font, 15)
# preview sheet
W, H = Image.open(os.path.join(pdir, '0000-q34.png')).size; pad, top = 24, 56
sheet = Image.new('RGB', (2 * W + 3 * pad, H + top + pad + 112), (244, 243, 238)); d = ImageDraw.Draw(sheet)
c = sc['com']['world']; g = [c[0], 0, c[2]]; hull = sc['com']['supportHullXZ']
for i, (v, lab) in enumerate((('q34', 'q34 斜前 3/4'), ('side', 'side 正侧面'))):
    x0 = pad + i * (W + pad); im = Image.open(os.path.join(pdir, '0000-%s.png' % v)).convert('RGBA')
    bg = Image.new('RGBA', im.size, (255, 255, 255, 255)); bg.alpha_composite(im); sheet.paste(bg.convert('RGB'), (x0, top))
    d.rectangle([x0, top, x0 + W - 1, top + H - 1], outline=(200, 198, 190)); d.text((x0, 18), lab, fill=(40, 40, 40), font=F)
    P = projector(res['viewKp']['0-' + v]['cam']); px = lambda p: (x0 + P(p)[0] * W, top + P(p)[1] * H)
    poly = [px([a, 0, b]) for a, b in hull]
    if v == 'side':
        fy = px(g)[1]; d.line([x0 + 4, fy, x0 + W - 4, fy], fill=(150, 150, 150), width=1)
        xs = [p[0] for p in poly]; d.line([min(xs), fy + 3, max(xs), fy + 3], fill=(40, 150, 60), width=4)
        h0, a0 = px(S['J']['leftThigh']), px(S['J']['leftFoot']); d.line([h0, a0], fill=(40, 90, 220), width=2)
        d.text((a0[0] - 120, a0[1] + 6), '左腿髋→踝 %s°' % sc['v4']['sideViewFromFloorDeg']['left']['hipToAnkle'], fill=(40, 90, 220), font=Fs)
    else:
        d.line(poly + [poly[0]], fill=(40, 150, 60), width=2)
    a, b = px(c), px(g); d.line([a, b], fill=(220, 60, 40), width=2); d.ellipse([a[0] - 5, a[1] - 5, a[0] + 5, a[1] + 5], outline=(220, 60, 40), width=2)
    d.ellipse([b[0] - 4, b[1] - 4, b[0] + 4, b[1] + 4], fill=(220, 60, 40))
d.text((pad + W + pad + 8, top + H - 28), '灰线 = 地面；绿 = 支撑范围；红 = 重心及投影；蓝 = 左腿髋→踝', fill=(70, 70, 70), font=Fs)
d.text((pad + 8, top + H - 28), '绿框 = 支撑多边形（地面）；红 = 重心及投影', fill=(70, 70, 70), font=Fs)
L, V4, V5 = sc['legs'], sc['v4'], sc['v5']
KE, HP, TI = sc['kneeElbow'], sc['hips'], V4['thighIntoTorso']['torso>thighR']
SPJ = V5['spine']['perJointDeg']; ST = V5['spine']['totalPelvisToChestDeg']; LL = V5['leftLeg']
d.text((pad, top + H + 12), '%s（腰部内折 + 右侧屈；右膝搭左肘外后侧；左腿在后上方屈膝勾起）静态定格 · 透明底 %d×%d · 两机位同比例（同 v4）' % (ID, W, H), fill=(60, 60, 60), font=Fs)
d.text((pad, top + H + 36), '重心余量 %s mm · 头侧接触 %s mm · 右肘—体侧 %s mm（压入 %s mm）· 腕背伸 L %s° / R %s° · 踝高 右 %s / 左 %s m' % (sc['com']['marginMm'], sc['head']['minMm'], sc['elbowHip']['closestMm'], sc['elbowHip']['depthMm'], sc['hands']['left']['wristExtDeg'], sc['hands']['right']['wristExtDeg'], V4['heightsM']['ankle']['right'], V4['heightsM']['ankle']['left']), fill=(60, 60, 60), font=Fs)
d.text((pad, top + H + 60), '脊柱（屈 / 右侧屈 / 旋）总计 %s° / %s° / %s°：L3 %s / %s / %s，T12 %s / %s / %s，T7 %s / %s / %s' % (ST['flex'], ST['lat'], ST['twist'], *[SPJ[k][c] for k in SPJ for c in ('flex', 'lat', 'twist')]), fill=(60, 60, 60), font=Fs)
d.text((pad, top + H + 84), '右膝—左肘 网格 %s mm（肘后侧 cos %s）· 右大腿入腹 %s mm @ %d %% · 膝角 右 %s° / 左 %s° · 左大腿 向后 %s / 向上 %s' % (KE['contactMm'], KE['sideOfElbow']['backCos'], TI['mmBeyond35'], round(TI['tBd'] * 100), L['kneeDeg']['right'], L['kneeDeg']['left'], LL['thighVsPelvis']['back'], LL['thighWorldUp']), fill=(60, 60, 60), font=Fs)
sheet.save(os.path.join(out, '%s-preview.png' % ID))
# reference photo 1 vs the matching v5 view
ref = Image.open(REF).convert('RGB'); imr = Image.open(os.path.join(pdir, '0000-ref.png')).convert('RGBA')
ph = H; rw = round(ref.size[0] * ph / ref.size[1]); ref = ref.resize((rw, ph), Image.LANCZOS)
bg = Image.new('RGBA', imr.size, (255, 255, 255, 255)); bg.alpha_composite(imr)
cw = rw + W + 3 * pad; comp = Image.new('RGB', (cw, ph + top + 64), (244, 243, 238)); dd = ImageDraw.Draw(comp)
Pr = projector(res['viewKp']['0-ref']['cam']); fy = Pr([S['J']['rightHand'][0], 0, S['J']['rightHand'][2]])[1] * H
ImageDraw.Draw(bg).line([4, fy, W - 4, fy], fill=(150, 150, 150), width=1)
for x0, im, lab in ((pad, ref, '参考图 1（开哥）'), (2 * pad + rw, bg.convert('RGB'), '%s · ref 机位（从 -Z 侧看，头在右、举腿在左上）' % ID)):
    comp.paste(im, (x0, top)); dd.rectangle([x0, top, x0 + im.size[0] - 1, top + ph - 1], outline=(200, 198, 190)); dd.text((x0, 18), lab, fill=(40, 40, 40), font=Fs)
dd.text((pad, top + ph + 12), 'ref 机位（方向 0, 0.05, -1）只用于这张对比图，交付机位仍是 q34 / side，取景半径相同（同 v4）。', fill=(60, 60, 60), font=Fs)
dd.text((pad, top + ph + 36), 'v5：腰部内折（屈 %s° / 右侧屈 %s° / 旋 %s°），左腿屈膝 %s° 在后上方勾起；参考图拍的是正面，v5 右侧着地，同构图只能从背侧看。' % (ST['flex'], ST['lat'], ST['twist'], L['kneeDeg']['left']), fill=(60, 60, 60), font=Fs)
comp.save(os.path.join(out, '%s-vs-ref.png' % ID))
# v4 side vs v5 side (same camera direction / radius)
a4 = Image.open(V4SIDE).convert('RGBA'); a5 = Image.open(os.path.join(pdir, '0000-side.png')).convert('RGBA')
cmp_ = Image.new('RGB', (a4.size[0] + a5.size[0] + 3 * pad, H + top + 40), (244, 243, 238)); dc = ImageDraw.Draw(cmp_)
for x0, im, lab in ((pad, a4, 'v4（vid-d-baby-freeze-v4）side'), (2 * pad + a4.size[0], a5, '%s side' % ID)):
    bg = Image.new('RGBA', im.size, (255, 255, 255, 255)); bg.alpha_composite(im); cmp_.paste(bg.convert('RGB'), (x0, top))
    dc.rectangle([x0, top, x0 + im.size[0] - 1, top + im.size[1] - 1], outline=(200, 198, 190)); dc.text((x0, 18), lab, fill=(40, 40, 40), font=Fs)
dc.text((pad, top + H + 10), '同一 side 机位（0, 0.02, 1）、同一取景半径 1.01155 m；上半身（胸、双臂、头、支撑）两版逐点相同。', fill=(60, 60, 60), font=Fs)
cmp_.save(os.path.join(out, '%s-vs-v4-side.png' % ID))
print(json.dumps({'out': out, 'projectionCheckMaxErr': kp['projectionCheckMaxErr']}))
