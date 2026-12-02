#!/usr/bin/env python3
"""Video clip library r7 (2026-12-02, Breaking popular-science static pose No.4, air chair B): deliverables of vid-d-bboy-airchair-b from one
check-freeze-v7.mjs run of catalog/production/vid-library-r7/recipes/vid-d-bboy-airchair-b-q34.json (--views 'q34:-0.62,0.38,0.69;side:0,0.02,1',
--view-radius 1.01155 m = the baby-freeze v7 radius, so the stills have the baby-freeze scale) and its vid-d-bboy-airchair-b-selfcheck.py JSON (frame 0, with --mesh-dump).
Copy of vid-d-bboy-airchair-a-deliver.py (unchanged) with the B caption (figure-4 legs, foot-to-knee gap):
  - <out>/<id>-q34.png, <id>-side.png: the transparent stills as rendered;
  - <out>/<id>.keypoints.json: 2D keypoints per view (0..1, origin top-left) + camera + 3D world joints, with a projection self-check;
  - <out>/<id>-preview.png: both views on a light background; each panel marks the right-palm support polygon (green), the centre of
    mass and its ground projection (red), and (side) the floor line; Chinese numbers caption underneath.
   python3 tools/vid-library-r7/vid-d-bboy-airchair-b-deliver.py <res.json> <selfcheck.json> <png-dir> <out-dir> <font.otf> [id]"""
import json, math, os, shutil, sys
from PIL import Image, ImageDraw, ImageFont
res, sc, pdir, out, font = json.load(open(sys.argv[1])), json.load(open(sys.argv[2])), sys.argv[3], sys.argv[4], sys.argv[5]
ID = sys.argv[6] if len(sys.argv) > 6 else 'vid-d-bboy-airchair-b'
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
kp = {'id': ID, 'spec': 'drill-anim/specs/%s.js' % ID, 'frame': 0, 'still': True, 'viewRadiusM': 1.01155,
      'coords': 'x, y in 0..1 of the PNG (x right, y down, origin top-left); world in metres (floor y = 0, head toward -X, right side down, body front toward +Z / up; right wrist joint at x = z = 0)',
      'support': {'rightPalmHullXZ': sc['com']['supportHullXZ'], 'comWorld': sc['com']['world'], 'comMarginMm': sc['com']['marginMm']},
      'joints3d': {NAMES[k]: [round(x, 4) for x in S['J'][k]] for k in NAMES}, 'views': {}}
check = {}
for v in ('q34', 'side'):
    V = res['viewKp']['0-' + v]; src = os.path.join(pdir, '0000-%s.png' % v); im = Image.open(src)
    shutil.copy(src, os.path.join(out, '%s-%s.png' % (ID, v)))
    P = projector(V['cam'])
    check[v] = max(max(abs(a - b) for a, b in zip(P(S['J'][k]), V['kp'][k])) for k in NAMES)
    kp['views'][v] = {'png': '%s-%s.png' % (ID, v), 'size': list(im.size), 'camera': V['cam'], 'keypoints': {NAMES[k]: V['kp'][k] for k in NAMES}}
kp['projectionCheckMaxErr'] = {k: round(x, 6) for k, x in check.items()}
json.dump(kp, open(os.path.join(out, '%s.keypoints.json' % ID), 'w'), ensure_ascii=False, indent=1)
F, Fs = ImageFont.truetype(font, 22), ImageFont.truetype(font, 15)
W, H = Image.open(os.path.join(pdir, '0000-q34.png')).size; pad, top = 24, 56
A = sc['airchair']; SU, WR, EH, BO, HP, HT, CL = A['support'], A['wrist'], A['elbowHip'], A['body'], A['hips'], A['heightsM'], A['clips']['meshClipMm']
F4 = sc['figure4']; LG, FK = F4['legs'], F4['footToKnee']
lines = [
    '%s（Breaking 科普定格 No.4：air chair B 版 = 开腿 4 字版）静态定格 · 透明底 %d×%d · 两机位同比例（取景半径 1.01155 m，同 baby freeze v7 / air chair A）' % (ID, W, H),
    '支撑：只有右掌着地（%d 个顶点 ≤4 mm，其余部位最低：右前臂 %s mm、躯干 %s mm、头 %s mm）· 重心投影在右掌接触多边形内 %s mm（此多边形最大可能 %s mm，面积 %s cm²）' % (
        SU['contacts']['handR4mmVerts'], HT['lowestSkinMmPerRegion']['forearmR'], HT['lowestSkinMmPerRegion']['torso'], HT['lowestSkinMmPerRegion']['headBone'], SU['comMarginMm'], SU['bestPossibleMarginMm'], SU['hullAreaCm2']),
    '右手：腕背伸 %s° · 前臂离竖直 %s° · 手指朝 -Z（向背后 / 远离身体）· 右肘 %s° · 右肘—右侧腰：皮肤最近 %s mm，最深压入 %s mm，%d 个顶点 ≤4 mm（接触在腰侧、髂嵴上方）' % (
        WR['wristExtDeg'], WR['forearmVsVerticalDeg'], round(EH['elbowDeg'], 1), EH['closestSkinMm'], EH['deepestArmVertexInTorsoMm'], EH['armVertsWithin4mmOfTorso']),
    '身体：骨盆前侧朝上 %s° · 躯干髋→肩 头端抬高 %s° · 脸朝上 %s° · 腰右侧屈 %s° · 左臂外伸（离地 %s°，肘 %s°）' % (
        BO['pelvisFrontElevDeg'], BO['trunkHipToShoulderElevDeg'], BO['faceElevDeg'], BO['pelvisToChestSideBendRightDeg'], A['leftArm']['armElevDeg'], round(A['leftArm']['elbowDeg'])),
    '双腿 4 字：左腿（上）伸直 膝 %s°，斜向上远离身体（离地 %s°）· 右腿（下）弯曲 膝夹角 %s°，右小腿与左膝下皮肤相贴（压入 %s mm），右脚在左膝后侧，离左腿皮肤 %s mm（不穿）· 两大腿夹角 %s°' % (
        LG['leftKneeIncludedDeg'], LG['leftLegElevDeg'], LG['rightKneeIncludedDeg'], CL['shinR>thighL']['mm'], min(FK['shinL']['closestMm'], FK['thighL']['closestMm']), HP['thighToThighDeg']),
    '高度：头最低 %s m · 骨盆 %s m · 膝 右 %s / 左 %s m · 脚最低 右 %s / 左 %s m · 左手 %s m · 穿模：右上臂压入体侧 %s mm · 右大腿根入腹 %s mm / 左 %s mm（腹股沟混合区）· 右膝窝 %s mm' % (
        HT['headLowestVertexM'], HT['pelvisM'], HT['kneeM']['right'], HT['kneeM']['left'], round(F4['feet']['lowestSkinMm']['footR'] / 1000, 3), round(F4['feet']['lowestSkinMm']['footL'] / 1000, 3), HT['leftHandM'],
        CL['torso>upperArmR']['mm'], CL['torso>thighR']['mm'], CL['torso>thighL']['mm'], CL['shinR>thighR']['mm']),
]
def wrap(t, width):   # break a caption line at character boundaries to the sheet width (CJK text has no spaces)
    meas = ImageDraw.Draw(Image.new('RGB', (8, 8))); outl, cur = [], ''
    for ch in t:
        if meas.textlength(cur + ch, font=Fs) > width: outl.append(cur); cur = '  ' + ch
        else: cur += ch
    return outl + [cur]
lines = [x for t in lines for x in wrap(t, 2 * W + pad)]
sheet = Image.new('RGB', (2 * W + 3 * pad, H + top + pad + 22 * len(lines) + 8), (244, 243, 238)); d = ImageDraw.Draw(sheet)
c = sc['com']['world']; g = [c[0], 0, c[2]]; hull = sc['com']['supportHullXZ']
for i, (v, lab) in enumerate((('q34', 'q34 斜前上 3/4'), ('side', 'side 正侧面'))):
    x0 = pad + i * (W + pad); im = Image.open(os.path.join(pdir, '0000-%s.png' % v)).convert('RGBA')
    bg = Image.new('RGBA', im.size, (255, 255, 255, 255)); bg.alpha_composite(im); sheet.paste(bg.convert('RGB'), (x0, top))
    d.rectangle([x0, top, x0 + W - 1, top + H - 1], outline=(200, 198, 190)); d.text((x0, 18), lab, fill=(40, 40, 40), font=F)
    P = projector(res['viewKp']['0-' + v]['cam']); px = lambda p: (x0 + P(p)[0] * W, top + P(p)[1] * H)
    poly = [px([a, 0, b]) for a, b in hull]
    if v == 'side':
        fy = px(g)[1]; d.line([x0 + 4, fy, x0 + W - 4, fy], fill=(150, 150, 150), width=1)
        xs = [p[0] for p in poly]; d.line([min(xs), fy + 3, max(xs), fy + 3], fill=(40, 150, 60), width=4)
    else:
        d.line(poly + [poly[0]], fill=(40, 150, 60), width=2)
    a, b = px(c), px(g); d.line([a, b], fill=(220, 60, 40), width=2); d.ellipse([a[0] - 5, a[1] - 5, a[0] + 5, a[1] + 5], outline=(220, 60, 40), width=2)
    d.ellipse([b[0] - 4, b[1] - 4, b[0] + 4, b[1] + 4], fill=(220, 60, 40))
    d.text((x0 + 8, top + H - 26), ('灰线 = 地面；' if v == 'side' else '') + '绿 = 右掌支撑多边形；红 = 重心及其地面投影', fill=(70, 70, 70), font=Fs)
for k, t in enumerate(lines):
    d.text((pad, top + H + 12 + 22 * k), t, fill=(60, 60, 60), font=Fs)
sheet.save(os.path.join(out, '%s-preview.png' % ID))
print(json.dumps({'out': out, 'projectionCheckMaxErr': kp['projectionCheckMaxErr']}))
