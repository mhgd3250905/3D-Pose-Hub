import json
from PIL import Image, ImageDraw, ImageFont
from proj import proj, info
F = ImageFont.truetype('/workspace/work/NotoSansSC.otf', 22); FS = ImageFont.truetype('/workspace/work/NotoSansSC.otf', 17); FB = ImageFont.truetype('/workspace/work/NotoSansSC.otf', 28)
C = [('off', '修复前（r9，cf2=0）'), ('v21', 'v2.1（上一版）'), ('v3', 'v3 扭转分配（r9）'), ('bv3', 'r9b + v3（交付）')]
I = {k: info(f'i_{k}.json') for k, _ in C}
S = 380; k = S / 720; W = S * 4
SPOT = {('f136-front', 'crotch'): '1 裆部正中', ('f136-back', 'crotch'): '2 臀下两腿根交汇', ('f136-low', 'rootR'): '3 髋侧→右大腿根', ('f201-front', 'rootR'): '4 骨盆外侧（右）'}
VN = {'front': '正面', 'back': '背面', 'low': '斜下方'}
TW = {136: 'r9 扭转 左+7° / 右+161°（外旋为正）→ r9b 左+29° / 右+40°', 201: 'r9 左+84° / 右+130° → r9b 左+40° / 右+37°', 576: 'r9 左+60° / 右+47° → r9b 左+60°（左脚着地段不改）/ 右+40°', 303: 'r9 左+29° / 右+25° → r9b 左+21° / 右+32°', 401: 'r9 左−6° / 右+44° → r9b 左+3° / 右+42°'}
def crop(tag, name, pt, sz=470):
    i = I[tag][name]; x1, y1 = proj(i['cam'], i['pts'][pt]); x0, y0 = proj(i['cam'], i['pts']['crotch']); x, y = 0.45 * x0 + 0.55 * x1, 0.45 * y0 + 0.55 * y1; im = Image.open(f'shots/A-{tag}-{name}.png').convert('RGB')
    x = min(max(x, sz / 2), 720 - sz / 2); y = min(max(y, sz / 2), 720 - sz / 2)
    return im.crop((int(x - sz / 2), int(y - sz / 2), int(x + sz / 2), int(y + sz / 2))).resize((S, S))
blocks = []
# 特写组：正常腿 vs 问题腿
hdr = Image.new('RGB', (W, 150), 'white'); d = ImageDraw.Draw(hdr)
d.text((10, 8), '胯根修复 v3：before / after（AF r9，f136 · f201 · f576 · f303 · f401）', font=FB, fill='black')
d.text((10, 52), '结论：细颈来自右大腿的异常轴向扭转（f136 外旋 161°、f201 130°，真人上限约 50°），左腿 f136 只有 7°，所以只有右腿脱节。', font=FS, fill=(40, 40, 40))
d.text((10, 78), '交付 = 动画层 r9b（扭转限到 −30°~+40°）+ 蒙皮层 v3（剩余扭转从胯根 0% 渐增到大腿中段 100%）。红圈 = 开哥标的 4 处。', font=FS, fill=(40, 40, 40))
d.text((10, 108), '第一组：f136/f201 胯根特写「正常腿（左）vs 问题腿（右）」', font=F, fill=(180, 0, 0)); blocks.append(hdr)
cols = [('off', 'z136-front', 'rootL', '修复前·左腿（正常）'), ('off', 'z136-front', 'rootR', '修复前·右腿（问题）'), ('v3', 'z136-front', 'rootR', 'v3·右腿'), ('bv3', 'z136-front', 'rootR', 'r9b+v3·右腿')]
for nm, lab in (('z136-front', 'f136 正面特写'), ('z136-low', 'f136 斜下方特写'), ('z201-front', 'f201 正面特写')):
    row = Image.new('RGB', (W, S + 62), 'white'); d = ImageDraw.Draw(row); d.text((6, 2), lab, font=F, fill='black')
    for c, (tag, _, pt, cl) in enumerate(cols):
        row.paste(crop(tag, nm, pt), (c * S, 62)); d.text((c * S + 8, 34), cl, font=FS, fill=(200, 0, 0) if '问题' in cl else (0, 120, 0) if '正常' in cl else (20, 20, 20))
    for c in range(1, 4): d.line([(c * S, 62), (c * S, S + 62)], fill='white', width=3)
    blocks.append(row)
# 主表
for f in (136, 201, 576, 303, 401):
    t = Image.new('RGB', (W, 74), (235, 238, 245)); d = ImageDraw.Draw(t); d.text((10, 6), f'f{f}', font=FB, fill='black'); d.text((100, 14), TW[f], font=FS, fill=(40, 40, 40))
    for c, (_, cl) in enumerate(C): d.text((c * S + 10, 46), cl, font=FS, fill=(0, 0, 0) if c < 3 else (0, 110, 0))
    blocks.append(t)
    for v in ('front', 'back', 'low'):
        nm = f'f{f}-{v}'; row = Image.new('RGB', (W, S + 4), 'white'); d = ImageDraw.Draw(row)
        for c, (tag, _) in enumerate(C):
            row.paste(Image.open(f'shots/A-{tag}-{nm}.png').convert('RGB').resize((S, S)), (c * S, 0))
            for (sn, pt), lab in SPOT.items():
                if sn != nm: continue
                pp = I[tag][nm]['pts']; X3 = pp[pt] if pt == 'crotch' else [a + 0.55 * (b - a) for a, b in zip(pp['jr'], pp['rootR'])]; x, y = proj(I[tag][nm]['cam'], X3); x *= k; y *= k; r = 46
                d.ellipse([c * S + x - r, y - r, c * S + x + r, y + r], outline=(230, 0, 0), width=4); d.text((c * S + x - r, y + r + 2), lab, font=FS, fill=(230, 0, 0))
            d.text((c * S + 6, 4), VN[v], font=FS, fill=(90, 90, 90))
        for c in range(1, 4): d.line([(c * S, 0), (c * S, S)], fill='white', width=3)
        blocks.append(row)
H = sum(b.size[1] for b in blocks); out = Image.new('RGB', (W, H), 'white'); y = 0
for b in blocks: out.paste(b, (0, y)); y += b.size[1]
out.save('out/before-after.jpg', quality=86); print(out.size)
