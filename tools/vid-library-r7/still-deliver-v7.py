#!/usr/bin/env python3
"""Video clip library r7 v7 (2026-12-02, folded-waist crossed-knee baby, left thigh front to the front camera, shank / foot tucked behind
the thigh): deliverables of vid-d-baby-freeze-v7 from one check-freeze-v7.mjs run (--views 'q34:...;side:...;front:0.388,0.02,0.921;ref:0,0.05,-1',
--view-radius 1.01155 m = the v2 - v6 radius). Copy of still-deliver-v6.py (unchanged) with v7 numbers (selfcheck-r7-v7.py JSON) and:
  - <id>-front.png too (transparent, same radius): the front view (camera at the pelvis front, see selfcheck-r7-v7.py v7.frontView) is
    23 deg from the side camera, so it is delivered as its own still; keypoints.json carries views.front;
  - the preview sheet has three panels (q34 / side / front);
  - <out>/<id>-vs-v6.png (instead of -vs-v5): the v6 'front' still next to the v7 'front' still (same camera and radius), each with the
    left shank + foot pixels marked (red = visible, green = hidden behind the left thigh; occlusion-v7.py z-buffer of the --mesh-dump);
  - no thigh-options sheet.
Inherited: transparent q34 / side PNGs + keypoints.json (ref keypoints under views.ref, comparison only); support polygon, centre of mass
+ ground projection, side floor line; <id>-vs-ref.png (owner's photo 1 vs the ref view).
   python3 tools/vid-library-r7/still-deliver-v7.py <res.json> <selfcheck-v7.json> <png-dir> <mesh-dir> <out-dir> <font.otf> <id> <reference photo>
       <v6 res.json> <v6 png-dir> <v6 mesh-dir> <v6 selfcheck-v7.json>"""
import importlib.util, json, math, os, shutil, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
res, sc, pdir, mdir, out, font = json.load(open(sys.argv[1])), json.load(open(sys.argv[2])), sys.argv[3], sys.argv[4], sys.argv[5], sys.argv[6]
ID = sys.argv[7]
REF = sys.argv[8]
V6RES, V6P, V6M, V6SC = sys.argv[9], sys.argv[10], sys.argv[11], json.load(open(sys.argv[12]))
HERE = os.path.dirname(os.path.abspath(__file__))
_sp = importlib.util.spec_from_file_location('occ', os.path.join(HERE, 'occlusion-v7.py')); OC = importlib.util.module_from_spec(_sp); _sp.loader.exec_module(OC)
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
for v in ('q34', 'side', 'front'):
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
# preview sheet (q34 / side / front)
W, H = Image.open(os.path.join(pdir, '0000-q34.png')).size; pad, top = 24, 56
sheet = Image.new('RGB', (3 * W + 4 * pad, H + top + pad + 136), (244, 243, 238)); d = ImageDraw.Draw(sheet)
c = sc['com']['world']; g = [c[0], 0, c[2]]; hull = sc['com']['supportHullXZ']
for i, (v, lab) in enumerate((('q34', 'q34 斜前 3/4'), ('side', 'side 正侧面'), ('front', 'front 正面（骨盆正前方，距 side 23°）'))):
    x0 = pad + i * (W + pad); im = Image.open(os.path.join(pdir, '0000-%s.png' % v)).convert('RGBA')
    bg = Image.new('RGBA', im.size, (255, 255, 255, 255)); bg.alpha_composite(im); sheet.paste(bg.convert('RGB'), (x0, top))
    d.rectangle([x0, top, x0 + W - 1, top + H - 1], outline=(200, 198, 190)); d.text((x0, 18), lab, fill=(40, 40, 40), font=F)
    P = projector(res['viewKp']['0-' + v]['cam']); px = lambda p: (x0 + P(p)[0] * W, top + P(p)[1] * H)
    poly = [px([a, 0, b]) for a, b in hull]
    if v in ('side', 'front'):
        fy = px(g)[1]; d.line([x0 + 4, fy, x0 + W - 4, fy], fill=(150, 150, 150), width=1)
        xs = [p[0] for p in poly]; d.line([min(xs), fy + 3, max(xs), fy + 3], fill=(40, 150, 60), width=4)
    else:
        d.line(poly + [poly[0]], fill=(40, 150, 60), width=2)
    a, b = px(c), px(g); d.line([a, b], fill=(220, 60, 40), width=2); d.ellipse([a[0] - 5, a[1] - 5, a[0] + 5, a[1] + 5], outline=(220, 60, 40), width=2)
    d.ellipse([b[0] - 4, b[1] - 4, b[0] + 4, b[1] + 4], fill=(220, 60, 40))
    oc = sc['v7']['occlusion'].get(v); lt = sc['v7']['leftThigh']['perCamera'][v]
    d.text((x0 + 8, top + H - 50), '左大腿 轴·镜头 %s · 前侧法向·镜头 %s' % (lt['thighAxisDotCam'], lt['anteriorNormalDotCam']), fill=(40, 90, 220), font=Fs)
    d.text((x0 + 8, top + H - 28), '左小腿+脚 被左大腿挡住 %d %%（被任何部位挡住 %d %%）' % (round(oc['hiddenByThighL'] * 100), round(oc['hiddenAny'] * 100)), fill=(40, 90, 220), font=Fs)
d.text((pad + 8, top + 8), '绿框 = 支撑多边形（地面）；红 = 重心及投影', fill=(70, 70, 70), font=Fs)
d.text((pad + W + pad + 8, top + 8), '灰线 = 地面；绿 = 支撑范围；红 = 重心及投影', fill=(70, 70, 70), font=Fs)
L, V4, V5 = sc['legs'], sc['v4'], sc['v5']
KE, HP, TI = sc['kneeElbow'], sc['hips'], V4['thighIntoTorso']['torso>thighR']
H6 = sc['v6']['hipAnatomical']['left']; FT = sc['v6']['feetM']; MC = sc['meshClip']
mm = lambda k: MC.get(k, {}).get('mm')
rot = ('外旋 %s°' % -H6['rotationDeg']) if H6['rotationDeg'] < 0 else ('内旋 %s°' % H6['rotationDeg'])
abd = ('外展 %s°' % H6['abductionDeg']) if H6['abductionDeg'] >= 0 else ('内收 %s°' % -H6['abductionDeg'])
d.text((pad, top + H + 12), '%s（折腰；右膝搭左肘外后侧；左大腿前侧正对正面机位，小腿和脚收在大腿后）· 透明底 %d×%d · 三机位同比例' % (ID, W, H), fill=(60, 60, 60), font=Fs)
d.text((pad, top + H + 36), '重心余量 %s mm · 头侧接触 %s mm · 右肘—体侧 %s mm（压入 %s mm）· 腕背伸 L %s° / R %s° · 踝高 右 %s / 左 %s m · 左脚最低点 %s m' % (sc['com']['marginMm'], sc['head']['minMm'], sc['elbowHip']['closestMm'], sc['elbowHip']['depthMm'], sc['hands']['left']['wristExtDeg'], sc['hands']['right']['wristExtDeg'], V4['heightsM']['ankle']['right'], V4['heightsM']['ankle']['left'], FT['left']['lowestFootVertex']), fill=(60, 60, 60), font=Fs)
d.text((pad, top + H + 60), '左髋 屈 %s° / %s / %s · 膝角（夹角）右 %s° / 左 %s° · 腰折、上半身、右腿、支撑同 v6' % (H6['flexionDeg'], abd, rot, L['kneeDeg']['right'], L['kneeDeg']['left']), fill=(60, 60, 60), font=Fs)
d.text((pad, top + H + 84), '右膝—左肘 网格 %s mm（肘后侧 cos %s）· 右大腿入腹 %s mm @ %d %% · 左大腿根入腹 torso>thighL %s mm · 裆部 thighR>thighL %s / thighL>thighR %s mm' % (KE['contactMm'], KE['sideOfElbow']['backCos'], TI['mmBeyond35'], round(TI['tBd'] * 100), mm('torso>thighL'), mm('thighR>thighL'), mm('thighL>thighR')), fill=(60, 60, 60), font=Fs)
d.text((pad, top + H + 108), '正面机位方向 (0.388, 0.02, 0.921) = 骨盆前向 %s 去掉朝下分量（腹面朝地，镜头放不到地面以下），与 side 机位夹 %s°' % (tuple(sc['v7']['frontView']['pelvisFrontWorld']), sc['v7']['frontView']['frontToSideDeg']), fill=(60, 60, 60), font=Fs)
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
dd.text((pad, top + ph + 12), 'ref 机位（方向 0, 0.05, -1）只用于这张对比图，交付机位仍是 q34 / side（另附 front 正面），取景半径相同（同 v4–v6）。', fill=(60, 60, 60), font=Fs)
dd.text((pad, top + ph + 36), 'v7：左髋屈 %s° / %s，左大腿横在身体前侧、前面朝正面机位；这里从背侧看，看到的是大腿后侧和收在后面的小腿、脚。' % (H6['flexionDeg'], abd), fill=(60, 60, 60), font=Fs)
comp.save(os.path.join(out, '%s-vs-ref.png' % ID))
# v6 front vs v7 front (same camera direction / radius), left shank + foot marked
def marked(rf, md, pd, fr=0):
    R = json.load(open(rf)); cam = R['viewKp']['%d-front' % fr]['cam']
    M = json.load(open(os.path.join(md, '%04d-mesh.json' % fr))); Vv = np.array(M['pos']).reshape(-1, 3); Ff = np.array(M['idx']).reshape(-1, 3); rg = np.array(M['reg']); nm = M['names']
    r3 = rg[Ff]; tr = np.where((r3[:, 0] == r3[:, 1]) | (r3[:, 0] == r3[:, 2]), r3[:, 0], np.where(r3[:, 1] == r3[:, 2], r3[:, 1], r3[:, 0]))
    tid = [nm.index('shinL'), nm.index('footL')]; th = nm.index('thighL')
    _, idA = OC.raster(Vv, Ff, cam, W); _, idT = OC.raster(Vv, Ff[np.isin(tr, tid)], cam, W)
    fr_ = np.where(idA >= 0, tr[np.maximum(idA, 0)], -1); cov = idT >= 0
    im = np.array(Image.open(os.path.join(pd, '%04d-front.png' % fr)).convert('RGBA')).astype(float)
    a = im[..., 3:] / 255; im = im * a + 255 * (1 - a); im[..., 3] = 255
    for msk, col in ((cov & np.isin(fr_, tid), (230, 40, 40)), (cov & (fr_ == th), (30, 170, 60))):
        im[msk, :3] = im[msk, :3] * 0.45 + np.array(col) * 0.55
    return Image.fromarray(im.astype(np.uint8)).convert('RGB')
H6v6 = V6SC['v6']['hipAnatomical']['left']; O6 = V6SC['v7']['occlusion']['front']; O7 = sc['v7']['occlusion']['front']
T6 = V6SC['v7']['leftThigh']['perCamera']['front']; T7 = sc['v7']['leftThigh']['perCamera']['front']
cmp_ = Image.new('RGB', (2 * W + 3 * pad, H + top + 88), (244, 243, 238)); dc = ImageDraw.Draw(cmp_)
for x0, im, lab in ((pad, marked(V6RES, V6M, V6P), 'v6 front 正面：左髋屈 %s° / 外展 %s° · 大腿轴·镜头 %s' % (H6v6['flexionDeg'], H6v6['abductionDeg'], T6['thighAxisDotCam'])),
                    (2 * pad + W, marked(sys.argv[1], mdir, pdir), 'v7 front 正面：左髋屈 %s° / %s · 大腿轴·镜头 %s' % (H6['flexionDeg'], abd, T7['thighAxisDotCam']))):
    cmp_.paste(im, (x0, top)); dc.rectangle([x0, top, x0 + W - 1, top + H - 1], outline=(200, 198, 190)); dc.text((x0, 18), lab, fill=(40, 40, 40), font=Fs)
dc.text((pad, top + H + 10), '同一 front 机位（0.388, 0.02, 0.921）、同一取景半径 1.01155 m。红 = 看得见的左小腿 + 左脚；绿 = 被左大腿挡住的左小腿 + 左脚。', fill=(60, 60, 60), font=Fs)
dc.text((pad, top + H + 34), 'v6：左小腿+脚 被左大腿挡住 %d %%（大腿前侧法向·镜头 %s）· v7：%d %%（前侧法向·镜头 %s）。只改了左腿；右腿、上半身、支撑、腰折相同。' % (round(O6['hiddenByThighL'] * 100), T6['anteriorNormalDotCam'], round(O7['hiddenByThighL'] * 100), T7['anteriorNormalDotCam']), fill=(60, 60, 60), font=Fs)
dc.text((pad, top + H + 58), '重心余量 v6 %s mm → v7 %s mm。' % (V6SC['com']['marginMm'], sc['com']['marginMm']), fill=(60, 60, 60), font=Fs)
cmp_.save(os.path.join(out, '%s-vs-v6.png' % ID))
print(json.dumps({'out': out, 'projectionCheckMaxErr': kp['projectionCheckMaxErr']}))
