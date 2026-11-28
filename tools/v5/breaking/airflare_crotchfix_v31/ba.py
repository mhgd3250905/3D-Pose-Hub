import json
from PIL import Image, ImageDraw, ImageFont
from proj import proj, info
FN='/workspace/work/NotoSansSC.otf'
F = ImageFont.truetype(FN, 26); FS = ImageFont.truetype(FN, 21); FB = ImageFont.truetype(FN, 34)
C = [('off', '修复前（r9，cf2=0）'), ('bv3', 'r9b + v3（上一版）'), ('v31', 'r9b + v3.1（本次）')]
I = {'off': info('i_off.json'), 'bv3': {**info('i_bv3.json'), **info('i_bv3z.json')}, 'v31': info('i_v31.json')}
S = 440; W = S * 3; k = S / 720
NK = {201: ('右胯外侧细颈 5.7 → 1.3 → 0.6 cm（静止参照 0.8，左腿 0）', '右胯外侧'), 136: ('三处：右细颈 8.6 → 0.1 → 0.1 cm（不回退）', None), 576: ('右 0.8 → 0.0 → 0.0 cm；左 0.3 → 0.0 cm（不回退）', None)}
SPOT = {('f136-front', 'crotch'): '裆部正中', ('f136-back', 'crotch'): '臀下两腿根', ('f136-low', 'rootR'): '髋侧→右腿根',
        ('f201-front', 'rootR'): '右胯外侧', ('f201-back', 'rootR'): '右胯外侧', ('f201-low', 'rootR'): '右胯外侧', ('z201-front', 'rootR'): '右胯外侧',
        ('f576-front', 'crotch'): '胯根', ('f576-back', 'crotch'): '胯根', ('f576-low', 'rootR'): '胯根'}
VN = {'front': '正面', 'back': '背面', 'low': '斜下方'}
def pt3(pp, pt): return pp[pt] if pt == 'crotch' else [a + 0.55 * (b - a) for a, b in zip(pp['jr'], pp['rootR'])]
def tile(tag, nm, zoom=False):
    im = Image.open(f'shots/A-{tag}-{nm}.png').convert('RGB'); i = I[tag][nm]
    if zoom:
        x, y = proj(i['cam'], pt3(i['pts'], 'rootR')); c = 230; x = min(max(x, c), 720 - c); y = min(max(y, c), 720 - c); box = (int(x - c), int(y - c), int(x + c), int(y + c)); im = im.crop(box); sc = S / (2 * c); off = box[:2]
    else: sc = k; off = (0, 0)
    im = im.resize((S, S)); d = ImageDraw.Draw(im)
    for (sn, pt), lab in SPOT.items():
        if sn != nm: continue
        x, y = proj(i['cam'], pt3(i['pts'], pt)); x = (x - off[0]) * sc; y = (y - off[1]) * sc; r = 52 if not zoom else 80
        d.ellipse([x - r, y - r, x + r, y + r], outline=(230, 0, 0), width=5); d.text((max(4, x - r), min(S - 30, y + r + 2)), lab, font=FS, fill=(230, 0, 0))
    return im
blocks = []
hdr = Image.new('RGB', (W, 170), 'white'); d = ImageDraw.Draw(hdr)
d.text((12, 8), 'Air Flare 胯根 v3.1：f201 右胯外侧内收修复', font=FB, fill='black')
d.text((12, 58), 'v3.1 = v3 扭转分配 + 大摆动角胯根体积补偿（只向外补、只在胯根下方 3–14 cm 的混合带）。', font=FS, fill=(40, 40, 40))
d.text((12, 88), '红圈 = 问题处 / 回归检查处。r9b 动画数据不变，glb/权重不变。', font=FS, fill=(40, 40, 40))
d.text((12, 124), '第一行：f201 右胯外侧特写（正面）', font=F, fill=(180, 0, 0)); blocks.append(hdr)
row = Image.new('RGB', (W, S + 40), 'white'); d = ImageDraw.Draw(row)
for c, (tag, lab) in enumerate(C): row.paste(tile(tag, 'z201-front', zoom=True), (c * S, 40)); d.text((c * S + 8, 6), lab, font=FS, fill=(0, 110, 0) if tag == 'v31' else (20, 20, 20))
for c in (1, 2): d.line([(c * S, 40), (c * S, S + 40)], fill='white', width=4)
blocks.append(row)
for f in (201, 136, 576):
    t = Image.new('RGB', (W, 96), (235, 238, 245)); d = ImageDraw.Draw(t); d.text((12, 6), f'f{f}', font=FB, fill='black'); d.text((110, 16), NK[f][0], font=FS, fill=(40, 40, 40))
    for c, (tag, lab) in enumerate(C): d.text((c * S + 10, 60), lab, font=FS, fill=(0, 110, 0) if tag == 'v31' else (0, 0, 0))
    blocks.append(t)
    for v in ('front', 'back', 'low'):
        nm = f'f{f}-{v}'; row = Image.new('RGB', (W, S + 4), 'white'); d = ImageDraw.Draw(row)
        for c, (tag, _) in enumerate(C): row.paste(tile(tag, nm), (c * S, 0)); d.text((c * S + 8, 6), VN[v], font=FS, fill=(90, 90, 90))
        for c in (1, 2): d.line([(c * S, 0), (c * S, S)], fill='white', width=4)
        blocks.append(row)
H = sum(b.size[1] for b in blocks); out = Image.new('RGB', (W, H), 'white'); y = 0
for b in blocks: out.paste(b, (0, y)); y += b.size[1]
out.save('out/before-after.jpg', quality=86); print(out.size)
