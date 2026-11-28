import json, math, numpy as np
from PIL import Image, ImageDraw, ImageFont
M = json.load(open('rend/arm_meta.json')); font = ImageFont.truetype('/workspace/work/NotoSansSC.otf', 17); fb = ImageFont.truetype('/workspace/work/NotoSansSC.otf', 22)
S = 300
def proj(X, p, t, fov, W=450, H=450):
    p, t, X = map(np.array, (p, t, X)); z = p - t; z /= np.linalg.norm(z); x = np.cross([0, 1, 0], z); x /= np.linalg.norm(x); y = np.cross(z, x)
    v = X - p; cx, cy, cz = v @ x, v @ y, -(v @ z); f = (H / 2) / math.tan(math.radians(fov) / 2)
    return (W / 2 + f * cx / cz, H / 2 - f * cy / cz)
names = ['起步 1 号手（右）S2–S5', '入圈 2 号手（左）', '圈1 右手', '圈2 左手', '圈2 右手', '圈3 左手', '圈3 右手', '收势 左手']
img = Image.new('RGB', (4 * S + 170, 8 * S + 50), 'white'); d = ImageDraw.Draw(img)
for c, h in enumerate(['r8 正面（径向）', 'r8 侧面（切向）', 'r9 正面（径向）', 'r9 侧面（切向）']): d.text((170 + c * S + 10, 10), h, fill='black', font=fb)
for k in range(8):
    for c, (tag, vn) in enumerate((('r8', 'front'), ('r8', 'side'), ('r9', 'front'), ('r9', 'side'))):
        m = [q for q in M[tag] if q['k'] == k and q['view'] == vn][0]
        im = Image.open(f'rend/a{tag[1]}-{k}-{vn}.png').convert('RGB'); dd = ImageDraw.Draw(im)
        a = proj(m['sh'], m['p'], m['t'], 32); b = proj(m['wr'], m['p'], m['t'], 32); top = proj(np.array(m['wr']) + [0, 0.55, 0], m['p'], m['t'], 32)
        for yy in range(int(top[1]), int(b[1]), 8): dd.line([(b[0] + (top[0] - b[0]) * (yy - b[1]) / (top[1] - b[1]), yy), (b[0] + (top[0] - b[0]) * (yy + 4 - b[1]) / (top[1] - b[1]), yy + 4)], fill=(0, 160, 0), width=3)
        dd.line([a, b], fill=(230, 0, 0), width=4); dd.ellipse([a[0] - 5, a[1] - 5, a[0] + 5, a[1] + 5], fill=(230, 0, 0)); dd.ellipse([b[0] - 5, b[1] - 5, b[0] + 5, b[1] + 5], fill=(0, 0, 230))
        im = im.resize((S, S)); dd = ImageDraw.Draw(im)
        dd.text((6, 4), f"f{m['f']}  偏角 {m['ang']:.1f}°", fill=(200, 0, 0), font=fb, stroke_width=2, stroke_fill='white')
        dd.text((6, 34), f"峰值段≤{m['peak']:.1f}° 整段≤{m['whole']:.1f}°", fill='black', font=font, stroke_width=2, stroke_fill='white')
        img.paste(im, (170 + c * S, 45 + k * S))
    d.text((8, 45 + k * S + 120), names[k], fill='black', font=font)
    d.text((8, 45 + k * S + 145), f"f{M['r9'][2*k]['f0']}–{M['r9'][2*k]['f1']}", fill='gray', font=font)
img.save('out/arms.jpg', quality=88); print(img.size)
