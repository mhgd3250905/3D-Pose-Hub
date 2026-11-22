"""Contact sheet: python sheet.py <out.jpg> <cols> <img1> [img2 ...]  (label = file stem; bg light grey for transparent PNGs)"""
import sys, os
from PIL import Image, ImageDraw
out, cols, files = sys.argv[1], int(sys.argv[2]), sys.argv[3:]
ims = [Image.open(f).convert('RGBA') for f in files]
w, h = ims[0].size
rows = (len(ims) + cols - 1) // cols
S = Image.new('RGB', (cols * w, rows * (h + 20)), (236, 236, 232))
d = ImageDraw.Draw(S)
for i, (f, im) in enumerate(zip(files, ims)):
    x, y = (i % cols) * w, (i // cols) * (h + 20)
    bg = Image.new('RGBA', im.size, (243, 242, 239, 255)); bg.alpha_composite(im)
    S.paste(bg.convert('RGB'), (x, y + 20))
    lab = os.path.splitext(os.path.basename(f))[0]
    par = os.path.basename(os.path.dirname(f))
    d.text((x + 4, y + 4), f'{par}/{lab}', fill=(0, 0, 0))
S.save(out, quality=88)
print(out, S.size)
