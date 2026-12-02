from PIL import Image, ImageDraw, ImageFont
F = ImageFont.truetype('/workspace/work/NotoSansSC.otf', 17); FB = ImageFont.truetype('/workspace/work/NotoSansSC.otf', 22)
# (前缀, 帧, 说明, 列定义)
AFc = [('r9-off', '原 r9 修复前'), ('r9b-off', 'r9b 修复前'), ('r9b-def', 'r9b 默认(v3)')]
NAc = [('old', '修复前(旧页面)'), ('new', '默认(新页面)'), ('on', '强制开 cf2=1')]
rows = [('AF', 'f0', 'AF S1 f0 起势：r9b 两腿夹角 21°，v3 门关闭；默认 vs cf2=0 位移 0.0 mm（逐字节相同）', AFc),
        ('AF', 'f315', 'AF f315（夹角 106°）：v3 生效 45.5 mm（扭转分配，表面绕腿轴回转）', AFc),
        ('AF', 'f345', 'AF f345（夹角 91°）：23.1 mm', AFc),
        ('fl', 'f46', '托马斯 flare f46 开腿最大：默认逐字节相同；强制开也逐字节相同（扭转 ≤7°，扭转门关）', NAc),
        ('fl', 'f118', '托马斯 flare f118：默认 / 强制开 均逐字节相同', NAc),
        ('b2', 'f362', '2000 f362（夹角 118°）：默认逐字节相同；强制开 72.9 mm（右腿扭转 67°，过门）', NAc),
        ('fit', 'f0', '健身 站立：默认 / 强制开 均逐字节相同', NAc), ('fit', 'f1', '健身 深蹲底部：同上', NAc), ('fit', 'f2', '健身 弓步：同上', NAc),
        ('fit', 'f3', '健身 站姿侧压腿（夹角 124°，扭转 0）：同上', NAc), ('fit', 'f4', '健身 平板支撑：同上', NAc)]
s = 170; W = 6 * s; im = Image.new('RGB', (W, 40 + len(rows) * (s + 46)), 'white'); d = ImageDraw.Draw(im)
d.text((6, 6), 'regress：crotchfix-v3（默认只在 AF 加载；非 AF 默认不加载，另给强制开检验姿态门/扭转门）', font=FB, fill='black')
for r, (t, f, lab, cols) in enumerate(rows):
    y = 40 + r * (s + 46); d.text((4, y), lab, font=F, fill='black')
    for c, (m, cl) in enumerate(cols):
        for v, vv in enumerate(('v0', 'front')):
            fn = f'shots/g-{m}-{f}-{vv}.png' if t == 'AF' else f'shots/g-{t}-{m}-{f}-{vv}.png'
            x = (c * 2 + v) * s; im.paste(Image.open(fn).convert('RGB').resize((s, s)), (x, y + 44))
            d.text((x + 3, y + 22), cl + ('' if v == 0 else '·近'), font=F, fill=(90, 90, 90))
im.save('out/regress.jpg', quality=85); print(im.size)
