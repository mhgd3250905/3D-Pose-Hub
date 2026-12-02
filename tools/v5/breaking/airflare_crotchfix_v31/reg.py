from PIL import Image, ImageDraw, ImageFont
FN='/workspace/work/NotoSansSC.otf'; F = ImageFont.truetype(FN, 19); FB = ImageFont.truetype(FN, 24)
AFc = [('r9b-off', 'cf2=0（关）'), ('r9b-def', '默认 v3.1')]
NAc = [('old', '旧页面(v3 版)'), ('new', '新页面默认'), ('on', '强制 cf2=1')]
rows = [('r9b', 'f0', 'AF f0 起势：左腿扭转 −107°，v3.1 大扭转门生效（v3 时此帧不动），胯根折痕消失', AFc),
        ('r9b', 'f315', 'AF f315（夹角 106°）', AFc), ('r9b', 'f345', 'AF f345（夹角 91°）', AFc),
        ('fl', 'f46', '托马斯 flare f46：默认逐字节相同；强制开逐字节相同', NAc), ('fl', 'f118', '托马斯 flare f118：同上', NAc),
        ('b2', 'f362', '2000 f362：默认逐字节相同；强制开会变（右腿扭转 67°，过门，最大 73 mm）', NAc), ('b2', 'f600', '2000 f600：默认逐字节相同；强制开 8.3 mm', NAc),
        ('fit', 'f0', '健身 站立：默认 / 强制开 均逐字节相同', NAc), ('fit', 'f1', '健身 深蹲底部：同上', NAc), ('fit', 'f2', '健身 弓步：同上', NAc),
        ('fit', 'f3', '健身 站姿侧压腿：同上', NAc), ('fit', 'f4', '健身 平板支撑：同上', NAc)]
s = 200; W = 6 * s; im = Image.new('RGB', (W, 44 + len(rows) * (s + 54)), 'white'); d = ImageDraw.Draw(im)
d.text((6, 6), 'regress：crotchfix-v3.1（只在 AF 自动加载；非 AF 默认不加载）', font=FB, fill='black')
import os
for r, (t, f, lab, cols) in enumerate(rows):
    y = 44 + r * (s + 54); d.text((4, y), lab, font=F, fill='black')
    for c, (m, cl) in enumerate(cols):
        for v, vv in enumerate(('v0', 'front')):
            fn = f'rg/{m}-{f}-{vv}.png' if t == 'r9b' else f'rg/{t}-{m}-{f}-{vv}.png'
            if not os.path.exists(fn): continue
            x = (c * 2 + v) * s; im.paste(Image.open(fn).convert('RGB').resize((s, s)), (x, y + 52))
            d.text((x + 3, y + 26), cl + ('' if v == 0 else '·近'), font=F, fill=(90, 90, 90))
im.save('out/regress.jpg', quality=85); print(im.size)
