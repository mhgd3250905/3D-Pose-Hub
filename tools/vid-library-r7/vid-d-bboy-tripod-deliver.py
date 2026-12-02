#!/usr/bin/env python3
"""Video clip library r7 (2026-12-02), Breaking popular-science static pose No.2, tripod freeze tucked (vid-d-bboy-tripod): deliverables
from one check-freeze-v7.mjs run of catalog/production/vid-library-r7/recipes/vid-d-bboy-tripod-q34.json (--views 'q34:-0.62,0.38,0.69;
side:0,0.02,1;front:-1,0.05,0', --view-radius 1.01155 = the baby freeze v7 scale). Based on still-deliver-v4.py (unchanged):
  - <id>-q34.png / <id>-side.png: the transparent renders as they are; <id>.keypoints.json: 2D keypoints of both views (+ the 'front'
    check view, keypoints only, not a deliverable camera), cameras, 3D joints, projection check;
  - <id>-preview.png: both views on a light background; each panel marks the support triangle (green, the floor hull of head + palm
    contact vertices), the three contact centroids (green dots) and the centre of mass with its floor projection (red); the side panel
    also draws the floor line and the hip-joint height (blue); the tripod numbers (vid-d-bboy-tripod-selfcheck.py) in Chinese underneath.
   python3 tools/vid-library-r7/vid-d-bboy-tripod-deliver.py <res.json> <selfcheck.json> <png-dir> <out-dir> <font.otf> [id]"""
import json, math, os, shutil, sys
from PIL import Image, ImageDraw, ImageFont
res, sc, pdir, out, font = json.load(open(sys.argv[1])), json.load(open(sys.argv[2])), sys.argv[3], sys.argv[4], sys.argv[5]
ID = sys.argv[6] if len(sys.argv) > 6 else 'vid-d-bboy-tripod'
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
      'coords': 'x, y in 0..1 of the PNG (x right, y down, origin top-left); world in metres (floor y = 0, inverted on head + hands, body front / face / hands toward -X, body left = -Z)',
      'joints3d': {NAMES[k]: [round(x, 4) for x in S['J'][k]] for k in NAMES}, 'views': {}}
check = {}
for v in ('q34', 'side', 'front'):
    key = '0-' + v
    if key not in res['viewKp']: continue
    V = res['viewKp'][key]; P = projector(V['cam'])
    check[v] = max(max(abs(a - b) for a, b in zip(P(S['J'][k]), V['kp'][k])) for k in NAMES)
    src = os.path.join(pdir, '0000-%s.png' % v); im = Image.open(src)
    if v == 'front':
        kp['views'][v] = {'png': None, 'note': 'self-check view only (camera from the face side, -X), not a deliverable camera', 'size': list(im.size), 'camera': V['cam'], 'keypoints': {NAMES[k]: V['kp'][k] for k in NAMES}}
        continue
    shutil.copy(src, os.path.join(out, '%s-%s.png' % (ID, v)))
    kp['views'][v] = {'png': '%s-%s.png' % (ID, v), 'size': list(im.size), 'camera': V['cam'], 'keypoints': {NAMES[k]: V['kp'][k] for k in NAMES}}
kp['projectionCheckMaxErr'] = {k: round(x, 6) for k, x in check.items()}
json.dump(kp, open(os.path.join(out, '%s.keypoints.json' % ID), 'w'), ensure_ascii=False, indent=1)
F, Fs = ImageFont.truetype(font, 22), ImageFont.truetype(font, 15)
T = sc['tripod']; tri, hd, ar, ka, hp, ft = T['triangle'], T['head'], T['arms'], T['kneeArm'], T['hips'], T['feet']
W, H = Image.open(os.path.join(pdir, '0000-q34.png')).size; pad, top, lines = 24, 56, 11
sheet = Image.new('RGB', (2 * W + 3 * pad, H + top + pad + 24 * lines + 8), (244, 243, 238)); d = ImageDraw.Draw(sheet)
c = sc['com']['world']; g = [c[0], 0, c[2]]; hull = sc['com']['supportHullXZ']
cents = [[tri[k][0], 0, tri[k][1]] for k in ('headXZ', 'palmLXZ', 'palmRXZ')]
for i, (v, lab) in enumerate((('q34', 'q34 斜前 3/4（看正面 / 脸 / 膝搭臂）'), ('side', 'side 正侧面（看右侧）'))):
    x0 = pad + i * (W + pad); im = Image.open(os.path.join(pdir, '0000-%s.png' % v)).convert('RGBA')
    bg = Image.new('RGBA', im.size, (255, 255, 255, 255)); bg.alpha_composite(im); sheet.paste(bg.convert('RGB'), (x0, top))
    d.rectangle([x0, top, x0 + W - 1, top + H - 1], outline=(200, 198, 190)); d.text((x0, 18), lab, fill=(40, 40, 40), font=F)
    P = projector(res['viewKp']['0-' + v]['cam']); px = lambda p: (x0 + P(p)[0] * W, top + P(p)[1] * H)
    poly = [px([a, 0, b]) for a, b in hull]
    if v == 'side':
        fy = px(g)[1]; d.line([x0 + 4, fy, x0 + W - 4, fy], fill=(150, 150, 150), width=1)
        xs = [p[0] for p in poly]; d.line([min(xs), fy + 3, max(xs), fy + 3], fill=(40, 150, 60), width=4)
        hy = hp['hipJointY_m']['right']; hj = S['J']['rightThigh']; a0, b0 = px(hj), px([hj[0], 0, hj[2]])
        d.line([a0, b0], fill=(40, 90, 220), width=2); d.text((b0[0] - 70, b0[1] + 10), '髋高 %.2f m' % hy, fill=(40, 90, 220), font=Fs)
    else:
        d.line(poly + [poly[0]], fill=(40, 150, 60), width=2)
    for p in cents:
        q = px(p); d.ellipse([q[0] - 3, q[1] - 3, q[0] + 3, q[1] + 3], fill=(40, 150, 60))
    a, b = px(c), px(g); d.line([a, b], fill=(220, 60, 40), width=2); d.ellipse([a[0] - 5, a[1] - 5, a[0] + 5, a[1] + 5], outline=(220, 60, 40), width=2)
    d.ellipse([b[0] - 4, b[1] - 4, b[0] + 4, b[1] + 4], fill=(220, 60, 40))
d.text((pad + 8, top + H - 28), '绿框 = 支撑三角；绿点 = 头 / 双掌接触中心；红 = 重心及投影', fill=(70, 70, 70), font=Fs)
d.text((pad + W + pad + 8, top + H - 28), '灰线 = 地面；绿 = 支撑范围；红 = 重心；蓝 = 髋关节高度', fill=(70, 70, 70), font=Fs)
mc = T['meshClipAll']; L, R = ka['left'], ka['right']
txt = [
    '%s 三角支撑 tripod freeze（收腿）静态定格 · 透明底 %d×%d · 两机位同比例（取景半径 1.01155 m，同 baby freeze v7）' % (ID, W, H),
    '重心投影在支撑三角内 %s mm · 重心高 %.2f m · 头到两掌连线 %.2f m（到手腕 %.2f m）' % (sc['com']['marginMm'], sc['com']['heightM'], tri['headToPalmLine_m'], tri['headToWristLine_m']),
    '三角边长：头—左掌 %.2f / 头—右掌 %.2f / 两掌 %.2f m（两肩关节 %.2f m）' % (tri['sides_m']['head-palmL'], tri['sides_m']['head-palmR'], tri['sides_m']['palmL-palmR'], tri['shoulderJointSpacing_m']),
    '头接触：头顶往前 %s°（0 = 头顶，约 45–50° = 发际线），%s 个顶点，最低 %s mm' % (hd['angleForwardOfCrownDeg'], hd['contact4mmVerts'], hd['minMm']),
    '双掌平贴：4 mm 内顶点 L %s / R %s，最低 %s / %s mm；头和双掌以外不着地' % (sc['hands']['left']['contact4mmVerts'], sc['hands']['right']['contact4mmVerts'], sc['hands']['left']['handMinMm'], sc['hands']['right']['handMinMm']),
    '腕背伸 L %s° / R %s° · 前臂离竖直 %s° · 肘角 %s°（肘尖朝后 cos %s）' % (ar['left']['wristExtDeg'], ar['right']['wristExtDeg'], ar['right']['forearmOffVerticalDeg'], ar['right']['elbowDeg'], ar['right']['elbowPointsAwayFromHeadCos']),
    '膝—上臂：网格最近 L %s / R %s mm（贴住），膝在肘上方 %d mm，上臂后外侧' % (L['closestMm'], R['closestMm'], round(R['kneeAlongArmFromElbow_mm'])),
    '髋关节高 %.3f m · 骨盆 %.3f m · 髋投影在支撑三角内 %s mm（距三角重心 %s mm）' % (hp['hipJointY_m']['right'], hp['pelvisY_m'], hp['midHipInsideSupportHull_mm'], hp['midHipFromTriangleCentroid_mm']),
    '屈髋 %s° · 膝夹角 %d° · 双脚最低 %.2f m 离地 · 脚尖绷（PF 40）' % (hp['hipFlexionDeg']['right'], round(hp['kneeIncludedDeg']['right']), ft['right']['footMinMm'] / 1000),
    '穿模（正 = 压入）：大腿根入腹 %s / %s mm（根部混合区，远端 %s mm）· 腋下 %s mm（根部）' % (mc['torso>thighR']['mm'], mc['torso>thighL']['mm'], max(mc['torso>thighR']['mmBeyond35'], mc['torso>thighL']['mmBeyond35']), max(mc['torso>upperArmR']['mm'], mc['torso>upperArmL']['mm'])),
    '膝窝 %s mm（膝夹角 50° 的正常挤压）· 小腿—背 %s mm（贴边）· 两腿之间、腿—前臂 均不碰' % (max(mc['shinR>thighR']['mm'], mc['shinL>thighL']['mm']), max(mc['torso>shinR']['mm'], mc['torso>shinL']['mm'])),
]
for k, t in enumerate(txt):
    d.text((pad, top + H + 12 + 24 * k), t, fill=(60, 60, 60), font=Fs)
sheet.save(os.path.join(out, '%s-preview.png' % ID))
print(json.dumps({'out': out, 'projectionCheckMaxErr': kp['projectionCheckMaxErr']}))
