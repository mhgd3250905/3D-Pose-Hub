import json
from PIL import Image, ImageDraw, ImageFont
from srcmap import src
m = json.load(open('out/markers.json')); font = ImageFont.truetype('/workspace/work/NotoSansSC.otf', 18)
items = [(q['id'], q['frame'], q['name']) for q in m['start']] + [(str(q['id']), q['frame'], q['name']) for q in m['loopAngles']['points']]
CW, CH = 400, 225; cols = 7; rows = 2
img = Image.new('RGB', (cols * CW, rows * (2 * CH + 30)), 'white'); d = ImageDraw.Draw(img)
for n, (i, f, nm) in enumerate(items):
    s = int(round(src(f))); a = Image.open(f'/tmp/af4big/{s + 1:05d}.jpg').convert('RGB').resize((CW, CH)); b = Image.open(f'rend/c/c-{f:04d}.png').convert('RGB').resize((CW, CH))
    x = (n % cols) * CW; y = (n // cols) * (2 * CH + 30)
    d.text((x + 6, y + 4), f'{i} {nm}  f{f}（原片 {s}）', fill='black', font=font); img.paste(a, (x, y + 30)); img.paste(b, (x, y + 30 + CH))
img.save('out/keys.jpg', quality=85); print(img.size)
