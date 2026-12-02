#!/usr/bin/env python3
"""Video clip library r7 (2026-12-02, crossed-knee baby): deliverables of the crossed-knee baby-freeze stills (vid-d-baby-freeze-cross and
-cross-alt) from one check-freeze.mjs run each (--views 'q34:...;side:...' and --view-radius = the v2 open-baby radius 1.01155 m, so
these stills have the same scale as the v2 ones). Copy of still-deliver-open.py (unchanged) with the id as an argument:
  - preview sheet: BOTH panels mark the support polygon (green, floor hull of the hand + head contact vertices) and the centre of mass
    with its ground projection (red); the side panel also draws the floor line;
  - <out>/<id>-vs-open-side.png: v2 open baby (vid-d-baby-freeze-open) vs this one, side view, both rescaled to the same pixels per
    metre and aligned on the right wrist (right arm / head / trunk identical) and the floor line.
   python3 tools/vid-library-r7/still-deliver-cross.py <res.json> <selfcheck-cross.json> <png-dir> <out-dir> <font.otf> <id> [<v2 res.json> <v2 side png>]"""
import json, math, os, shutil, sys
from PIL import Image, ImageDraw, ImageFont
res, sc, pdir, out, font = json.load(open(sys.argv[1])), json.load(open(sys.argv[2])), sys.argv[3], sys.argv[4], sys.argv[5]
ID = sys.argv[6]
prev = (json.load(open(sys.argv[7])), sys.argv[8]) if len(sys.argv) > 8 else None
ALT = ID.endswith('-alt')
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
kp['projectionCheckMaxErr'] = {k: round(x, 6) for k, x in check.items()}
json.dump(kp, open(os.path.join(out, '%s.keypoints.json' % ID), 'w'), ensure_ascii=False, indent=1)
F, Fs = ImageFont.truetype(font, 22), ImageFont.truetype(font, 15)
# preview sheet
W, H = Image.open(os.path.join(pdir, '0000-q34.png')).size; pad, top = 24, 56
sheet = Image.new('RGB', (2 * W + 3 * pad, H + top + pad + 88), (244, 243, 238)); d = ImageDraw.Draw(sheet)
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
    else:
        d.line(poly + [poly[0]], fill=(40, 150, 60), width=2)
    a, b = px(c), px(g); d.line([a, b], fill=(220, 60, 40), width=2); d.ellipse([a[0] - 5, a[1] - 5, a[0] + 5, a[1] + 5], outline=(220, 60, 40), width=2)
    d.ellipse([b[0] - 4, b[1] - 4, b[0] + 4, b[1] + 4], fill=(220, 60, 40))
d.text((pad + W + pad + 8, top + H - 28), '灰线 = 地面；绿 = 支撑范围（双手 + 头）；红 = 重心及其地面投影', fill=(70, 70, 70), font=Fs)
d.text((pad + 8, top + H - 28), '绿框 = 支撑多边形（地面）；红 = 重心及投影', fill=(70, 70, 70), font=Fs)
L = sc['legs']
KE, HP = sc['kneeElbow'], sc['hips']
d.text((pad, top + H + 12), '%s（右膝搭左肘外后侧，左腿%s）静态定格 · 透明底 %d×%d · 两机位同比例（同 v2）' % (ID, '伸直打开' if ALT else '屈膝叠放', W, H), fill=(60, 60, 60), font=Fs)
d.text((pad, top + H + 36), '重心投影在支撑多边形内 %s mm · 头侧接触 %s mm · 右肘—体侧最近 %s mm（压入 %s mm）· 腕背伸 L %s° / R %s°' % (sc['com']['marginMm'], sc['head']['minMm'], sc['elbowHip']['closestMm'], sc['elbowHip']['depthMm'], sc['hands']['left']['wristExtDeg'], sc['hands']['right']['wristExtDeg']), fill=(60, 60, 60), font=Fs)
d.text((pad, top + H + 60), '右膝—左肘 网格 %s mm（关节距 %s mm，肘后侧 cos %s）· 右髋屈 %s° · 膝角 右 %s° / 左 %s° · 双脚离地 右 %s mm / 左 %s mm' % (KE['contactMm'], KE['jointDistMm'], KE['sideOfElbow']['backCos'], HP['right']['flexionDeg'], L['kneeDeg']['right'], L['kneeDeg']['left'], sc['feet']['footR_minMm'], sc['feet']['footL_minMm']), fill=(60, 60, 60), font=Fs)
sheet.save(os.path.join(out, '%s-preview.png' % ID))
# previous vs new, side view, same pixels per metre, aligned on the right wrist and the floor
if prev:
    pres, ppng = prev; PS = next(s for s in pres['samples'] if s['f'] == 0)
    def ppm(cam, h): return h / (2 * math.dist(cam['pos'], cam['target']) * math.tan(math.radians(cam['fov']) / 2))
    cn, co = res['viewKp']['0-side']['cam'], pres['viewKp']['0-side']['cam']
    imn, imo = Image.open(os.path.join(pdir, '0000-side.png')).convert('RGBA'), Image.open(ppng).convert('RGBA')
    k = ppm(cn, imn.size[1]) / ppm(co, imo.size[1]); imo = imo.resize((round(imo.size[0] * k), round(imo.size[1] * k)), Image.LANCZOS)
    Pn, Po = projector(cn), projector(co)
    an = [v * s for v, s in zip(Pn(S['J']['rightHand']), imn.size)]; ao = [v * s for v, s in zip(Po(PS['J']['rightHand']), imo.size)]
    fn = Pn([S['J']['rightHand'][0], 0, S['J']['rightHand'][2]])[1] * imn.size[1]
    cw, ch = imn.size; comp = Image.new('RGB', (2 * cw + 3 * pad, ch + top + 40), (244, 243, 238)); dd = ImageDraw.Draw(comp)
    for i, (im, anc, lab) in enumerate(((imo, ao, 'v2 vid-d-baby-freeze-open（开放式）'), (imn, an, '%s（右膝搭左肘）' % ID))):
        x0 = pad + i * (cw + pad); panel = Image.new('RGBA', (cw, ch), (255, 255, 255, 255))
        panel.alpha_composite(im, (round(an[0] - anc[0]), round(an[1] - anc[1]))) if True else None
        pd = ImageDraw.Draw(panel); pd.line([4, fn, cw - 4, fn], fill=(150, 150, 150), width=1)
        comp.paste(panel.convert('RGB'), (x0, top)); dd.rectangle([x0, top, x0 + cw - 1, top + ch - 1], outline=(200, 198, 190)); dd.text((x0, 18), lab, fill=(40, 40, 40), font=F)
    dd.text((pad, top + ch + 10), 'side 正侧面 · 两图同比例（每米像素相同）、按右腕与地面线对齐；右臂 / 头 / 躯干两版相同；新版左手腕移 45 mm、左肘外摆 15°，右膝搭左肘', fill=(60, 60, 60), font=Fs)
    comp.save(os.path.join(out, '%s-vs-open-side.png' % ID))
print(json.dumps({'out': out, 'projectionCheckMaxErr': kp['projectionCheckMaxErr']}))
