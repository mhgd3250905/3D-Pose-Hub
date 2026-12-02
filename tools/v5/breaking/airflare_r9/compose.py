"""compare.mp4: left AF4 source (no mirror needed), right r9 3D at the AF4 camera; 1x then 0.5x. usage: compose.py renders_dir out.mp4"""
import sys, os, subprocess, numpy as np
from PIL import Image, ImageDraw, ImageFont
from srcmap import src
R, OUT = sys.argv[1], sys.argv[2]
font = ImageFont.truetype('/workspace/work/NotoSansSC.otf', 24)
tmp = '/tmp/cmpo9'; os.makedirs(tmp, exist_ok=True); [os.remove(tmp + '/' + f) for f in os.listdir(tmp)]
k = 0
def frame(f, speed):
    global k
    s = int(round(src(f))); a = Image.open(f'/tmp/af4big/{s + 1:05d}.jpg').convert('RGB'); b = Image.open(f'{R}/c-{f:04d}.png').convert('RGB').resize((800, 450))
    im = Image.new('RGB', (1600, 450)); im.paste(a, (0, 0)); im.paste(b, (800, 0)); d = ImageDraw.Draw(im)
    d.text((12, 8), f'原片 AF4  f{s}  {speed}', fill=(255, 255, 255), font=font, stroke_width=2, stroke_fill=(0, 0, 0))
    d.text((812, 8), f'r9 3D（AF4 机位）f{f}  {speed}', fill=(30, 30, 30), font=font)
    im.save(f'{tmp}/{k:05d}.jpg', quality=90); k += 1
for f in range(0, 661, 4): frame(f, '1x')
for f in range(0, 661, 2): frame(f, '0.5x')
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-framerate', '30', '-i', f'{tmp}/%05d.jpg', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '24', '-preset', 'medium', OUT], check=True)
print('frames', k, 'bytes', os.path.getsize(OUT))
