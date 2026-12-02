#!/usr/bin/env python3
"""Video clip library r7 v6 (2026-12-02, folded-waist crossed-knee baby, left hip flexed toward the body front / camera): deliverables of
vid-d-baby-freeze-v6 from one check-freeze.mjs run (--views 'q34:...;side:...;ref:0,0.05,-1', --view-radius 1.01155 m = the v2 - v5 radius).
Copy of still-deliver-v5.py (unchanged) with v6 numbers on the sheets (selfcheck-r7-v6.py JSON); instead of v5's -vs-v4-side.png:
  - <out>/<id>-vs-v5.png: the v5 'ref' still next to the v6 'ref' still (same camera 0, 0.05, -1 and radius), each on a white panel;
  - <out>/<id>-thigh-options.png (only with the two optional arguments): the two readings of "the whole left leg toward the camera",
    q34 and ref views side by side: A = the body front (hip flexion; = v6) and B = toward the ref camera (-Z: hip extension + slight
    adduction, LEG_L [-50, 95, 15, 30], a probe of the same spec with only LEG_L changed, not a deliverable).
Inherited: transparent q34 / side PNGs + keypoints.json (ref keypoints under views.ref, comparison only); preview sheet (support polygon,
centre of mass + ground projection, side floor line and the left hip -> ankle line); <id>-vs-ref.png (owner's photo 1 vs the ref view).
   python3 tools/vid-library-r7/still-deliver-v6.py <res.json> <selfcheck-v6.json> <png-dir> <out-dir> <font.otf> <id> <reference photo>
       <v5 ref png> [<option-B png dir> <option-B frame> <option-B selfcheck-v6.json>]"""
import json, math, os, shutil, sys
from PIL import Image, ImageDraw, ImageFont
res, sc, pdir, out, font = json.load(open(sys.argv[1])), json.load(open(sys.argv[2])), sys.argv[3], sys.argv[4], sys.argv[5]
ID = sys.argv[6]
REF = sys.argv[7]
V5REF = sys.argv[8]
OPTB = (sys.argv[9], int(sys.argv[10]), json.load(open(sys.argv[11]))) if len(sys.argv) > 11 else None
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
H6 = sc['v6']['hipAnatomical']['left']; FT = sc['v6']['feetM']; TL = sc['meshClip'].get('torso>thighL', {}).get('mm'); CR = sc['meshClip'].get('thighR>thighL', {}).get('mm')
d.text((pad, top + H + 12), '%s（折腰；右膝搭左肘外后侧；左腿屈髋朝前 / 镜头、屈膝上勾）· 透明底 %d×%d · 两机位同比例' % (ID, W, H), fill=(60, 60, 60), font=Fs)
d.text((pad, top + H + 36), '重心余量 %s mm · 头侧接触 %s mm · 右肘—体侧 %s mm（压入 %s mm）· 腕背伸 L %s° / R %s° · 踝高 右 %s / 左 %s m' % (sc['com']['marginMm'], sc['head']['minMm'], sc['elbowHip']['closestMm'], sc['elbowHip']['depthMm'], sc['hands']['left']['wristExtDeg'], sc['hands']['right']['wristExtDeg'], V4['heightsM']['ankle']['right'], V4['heightsM']['ankle']['left']), fill=(60, 60, 60), font=Fs)
d.text((pad, top + H + 60), '左髋 屈 %s° / 外展 %s° / 内旋 %s° · 左大腿朝镜头 cos q34 %s / side %s · 膝角 右 %s° / 左 %s° · 腰折同 v5' % (H6['flexionDeg'], H6['abductionDeg'], H6['rotationDeg'], H6['thighDotCamera']['q34'], H6['thighDotCamera']['side'], L['kneeDeg']['right'], L['kneeDeg']['left']), fill=(60, 60, 60), font=Fs)
d.text((pad, top + H + 84), '右膝—左肘 网格 %s mm（肘后侧 cos %s）· 右大腿入腹 %s mm @ %d %% · 左大腿根入腹 torso>thighL %s mm · 裆部 thighR>thighL %s mm' % (KE['contactMm'], KE['sideOfElbow']['backCos'], TI['mmBeyond35'], round(TI['tBd'] * 100), TL, CR), fill=(60, 60, 60), font=Fs)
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
dd.text((pad, top + ph + 12), 'ref 机位（方向 0, 0.05, -1）只用于这张对比图，交付机位仍是 q34 / side，取景半径相同（同 v4 / v5）。', fill=(60, 60, 60), font=Fs)
dd.text((pad, top + ph + 36), 'v6：左髋屈 %s° / 外展 %s°，大腿朝身体前侧（= q34 / side 镜头方向）。参考图拍正面，这里只能从背侧看，左大腿朝远离镜头一侧。' % (H6['flexionDeg'], H6['abductionDeg']), fill=(60, 60, 60), font=Fs)
comp.save(os.path.join(out, '%s-vs-ref.png' % ID))
# v5 ref vs v6 ref (same camera direction / radius)
a5 = Image.open(V5REF).convert('RGBA'); a6 = Image.open(os.path.join(pdir, '0000-ref.png')).convert('RGBA')
cmp_ = Image.new('RGB', (a5.size[0] + a6.size[0] + 3 * pad, H + top + 64), (244, 243, 238)); dc = ImageDraw.Draw(cmp_)
for x0, im, lab in ((pad, a5, 'v5（vid-d-baby-freeze-v5）ref 机位：左髋后伸 48° / 外展 38°'), (2 * pad + a5.size[0], a6, '%s ref 机位：左髋屈 %s° / 外展 %s°' % (ID, H6['flexionDeg'], H6['abductionDeg']))):
    bg = Image.new('RGBA', im.size, (255, 255, 255, 255)); bg.alpha_composite(im); cmp_.paste(bg.convert('RGB'), (x0, top))
    dc.rectangle([x0, top, x0 + im.size[0] - 1, top + im.size[1] - 1], outline=(200, 198, 190)); dc.text((x0, 18), lab, fill=(40, 40, 40), font=Fs)
dc.text((pad, top + H + 10), '同一 ref 机位（0, 0.05, -1）、同一取景半径 1.01155 m；只改了左大腿方向（左膝折角 85°、勾脚、右腿、上半身、支撑、腰折与 v5 相同）。', fill=(60, 60, 60), font=Fs)
dc.text((pad, top + H + 34), 'ref 机位从背侧看：v6 的左大腿朝身体前侧，即朝 q34 / side 机位，在这里是朝远离镜头的方向；小腿上勾露在躯干上方。', fill=(60, 60, 60), font=Fs)
cmp_.save(os.path.join(out, '%s-vs-v5.png' % ID))
# the two readings of "toward the camera" (optional)
if OPTB:
    bd, bf, bsc = OPTB; HB = bsc['v6']['hipAnatomical']['left']; w2 = 300
    cells = [('A 身体前侧（= v6，采用）', os.path.join(pdir, '0000-q34.png'), os.path.join(pdir, '0000-ref.png'), H6, sc['com']['marginMm']),
             ('B 朝 ref 机位（-Z，仅对比）', os.path.join(bd, '%04d-q34.png' % bf), os.path.join(bd, '%04d-ref.png' % bf), HB, bsc['com']['marginMm'])]
    op = Image.new('RGB', (2 * w2 * 2 + 5 * pad, w2 + top + 64), (244, 243, 238)); do = ImageDraw.Draw(op)
    for i, (lab, pq, pr, hh, cm) in enumerate(cells):
        for j, (pp, vl) in enumerate(((pq, 'q34'), (pr, 'ref'))):
            x0 = pad + (2 * i + j) * (w2 + pad) + i * pad; im = Image.open(pp).convert('RGBA').resize((w2, w2), Image.LANCZOS)
            bg = Image.new('RGBA', im.size, (255, 255, 255, 255)); bg.alpha_composite(im); op.paste(bg.convert('RGB'), (x0, top))
            do.rectangle([x0, top, x0 + w2 - 1, top + w2 - 1], outline=(200, 198, 190)); do.text((x0, 30), vl, fill=(90, 90, 90), font=Fs)
        do.text((pad + 2 * i * (w2 + pad) + i * pad, 6), lab, fill=(40, 40, 40), font=Fs)
        fx = ('屈 %s°' % hh['flexionDeg']) if hh['flexionDeg'] >= 0 else ('后伸 %s°' % -hh['flexionDeg']); ab = ('外展 %s°' % hh['abductionDeg']) if hh['abductionDeg'] >= 0 else ('内收 %s°' % -hh['abductionDeg'])
        do.text((pad + 2 * i * (w2 + pad) + i * pad, top + w2 + 10), '左髋 %s / %s / 内旋 %s° · 重心余量 %s mm' % (fx, ab, hh['rotationDeg'], cm), fill=(60, 60, 60), font=Fs)
    do.text((pad, top + w2 + 36), '两种都保留 v6 其余全部（左膝 85°、勾脚、右腿、上半身、支撑、腰折）；B 的大腿朝 ref 镜头 = 身体背侧（后伸）。', fill=(60, 60, 60), font=Fs)
    op.save(os.path.join(out, '%s-thigh-options.png' % ID))
print(json.dumps({'out': out, 'projectionCheckMaxErr': kp['projectionCheckMaxErr']}))
