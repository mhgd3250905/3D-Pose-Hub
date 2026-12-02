#!/usr/bin/env python3
"""Video clip library r7 (2026-12-02, Breaking popular-science static pose No.6, one-hand handstand freeze): deliverables of
vid-d-bboy-onehand from one check-freeze-v7.mjs run of catalog/production/vid-library-r7/recipes/vid-d-bboy-onehand-q34.json (--views
'q34:-0.62,0.38,0.69;side:0,0.02,1', --view-radius VIEW_R = 1.205, the No.5 two-hand handstand radius, kept so No.5 and No.6 share one
scale; the No.6 straddle fits inside it: alpha box q34 top 14 px / side top 6 px, right 19 px of 480) and its vid-d-bboy-onehand-selfcheck.py JSON. Copy of
vid-d-bboy-handstand-deliver.py (unchanged) with the one-palm support polygon and the No.6 caption; that file was a copy of vid-d-bboy-airchair-a-deliver.py:
Derived from still-deliver-v4.py (unchanged):
  - <out>/<id>-q34.png, <id>-side.png: the transparent stills as rendered;
  - <out>/<id>.keypoints.json: 2D keypoints per view (0..1, origin top-left) + camera + 3D world joints, with a projection self-check;
  - <out>/<id>-preview.png: both views on a light background; each panel marks the right-palm support polygon (green), the centre of
    mass and its ground projection (red), and (side) the floor line; Chinese numbers caption underneath.
   python3 tools/vid-library-r7/vid-d-bboy-onehand-deliver.py <res.json> <selfcheck.json> <png-dir> <out-dir> <font.otf> [id]"""
import json, math, os, shutil, sys
from PIL import Image, ImageDraw, ImageFont
res, sc, pdir, out, font = json.load(open(sys.argv[1])), json.load(open(sys.argv[2])), sys.argv[3], sys.argv[4], sys.argv[5]
ID = sys.argv[6] if len(sys.argv) > 6 else 'vid-d-bboy-onehand'
VIEW_R = 1.205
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
kp = {'id': ID, 'spec': 'drill-anim/specs/%s.js' % ID, 'frame': 0, 'still': True, 'viewRadiusM': VIEW_R,
      'coords': 'x, y in 0..1 of the PNG (x right, y down, origin top-left); world in metres (floor y = 0, head down, chest toward +Z (the side camera), back and fingers toward -Z, body right toward +X; right wrist joint at x = z = 0)',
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
O = sc['onehand']; CM, PA, AR, TR, FA, LG, HD, CL = O['com'], O['palm'], O['arm'], O['trunk'], O['freeArm'], O['legs'], O['head'], O['clips']
seg = PA['segments']
lines = [
    '%s（Breaking 科普静态姿态 No.6：单手倒立 freeze）静态定格 · 透明底 %d×%d · 两机位同比例；取景半径 %s m（与 No.5 双手倒立相同）' % (ID, W, H, VIEW_R),
    '支撑：只有右掌着地（%d 个顶点 ≤4 mm：掌跟 %d / 掌指 %d / 手指 %d，最低 %s mm）；其余部位最低：右前臂 %s mm、头 %s mm · 重心投影在右掌支撑多边形内 %s mm（这个掌面多边形最多只能给 %s mm），重心高 %s m' % (
        PA['contact4mmVerts'], seg['heel']['contact4mm'], seg['knuckle']['contact4mm'], seg['finger']['contact4mm'], PA['lowestMm'], CM['nextLowestMm'].get('forearmR'), HD['headMinAboveFloorMm'], CM['marginMm'], CM['bestPossibleMm'], CM['heightM']),
    '右手臂：掌平贴（手指离地 %s°），五指张开，手指朝背侧、外旋 %s° · 腕背伸 %s° · 前臂离竖直 %s° · 肘 %s°（锁直）· 右肩关节在腕关节正上方（水平偏差 %s mm）· 上臂与躯干 %s°' % (
        PA['fingerVsFloorDeg'], PA['fingerTurnOutDeg(+ toward body right)'], AR['wristExtDeg'], AR['forearmOffVerticalDeg'], AR['elbowDeg'], AR['shoulderOverWristMm'], AR['armVsTrunkDeg(180 = overhead in line)']),
    '身体：躯干向支撑手一侧倾 %s°（前后 %s°），左肩比右肩高 %s° · 左手侧伸（肘 %s°，高于水平 %s°，手最低点离地 %s mm，不碰地）' % (
        TR['lateralDeg(+ hips toward body right / the hand)'], TR['sagittalDeg(+ hips toward the chest side)'], TR['shoulderLineVsHorizontalDeg(+ left shoulder higher)'], FA['elbowDeg'], FA['armVsHorizontalDeg(+ toward the feet)'], FA['handLowestAboveFloorMm']),
    '腿：宽分腿（两腿夹角 %s°），膝 %s° / %s° 伸直，脚背绷直 · 左腿离竖直 %s°、右腿 %s° · 高度：脚尖 左 %s m / 右 %s m，脚最低点 左 %s m / 右 %s m · 头：仰头 %s°，视线低于水平 %s°，落点离右掌 %s mm' % (
        LG['straddleDeg(hip->ankle lines)'], LG['kneesDeg']['left'], LG['kneesDeg']['right'], LG['legVsVerticalDeg']['left'], LG['legVsVerticalDeg']['right'], LG['toeTipM']['left'], LG['toeTipM']['right'],
        LG['footLowestM']['left'], LG['footLowestM']['right'], HD['flexDeg'], HD['gazeBelowHorizDeg'], HD['gazeHitFromPalmMm']),
    '穿模（网格级，正 = 压入）：腹股沟 躯干>大腿 左 %s / 右 %s mm · 肩根 躯干>上臂 右 %s / 左 %s mm（都在根部 35 %% 混合区，远端不压入）· 膝 / 肘关节混合 ≤ %s mm · 两大腿 %s / %s mm（不碰）· 其余 %d 对全部不碰 · 头与手臂间隙 ≥ %s mm' % (
        CL['torso>thighL']['mm'], CL['torso>thighR']['mm'], CL['torso>upperArmR']['mm'], CL['torso>upperArmL']['mm'],
        max(CL[k]['mm'] for k in ('thighR>shinR', 'shinR>thighR', 'thighL>shinL', 'shinL>thighL', 'forearmR>upperArmR', 'forearmL>upperArmL', 'upperArmL>forearmL') if k in CL),
        CL['thighL>thighR']['mm'], CL['thighR>thighL']['mm'], CL['nonTouchingPairs'], HD['minGapToArmsMm']),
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
