# -*- coding: utf-8 -*-
"""EP.948 @hook formal clip: 720 px V5 masters (frames 0..119) -> 720x1440 stacked RGB/alpha mp4.

  python video-assets/ep948/scripts/compose_final.py <masters_root> <out_mp4>

<out_mp4> = <key>.rgb-alpha.mp4: top 720x720 = RGB over white, bottom 720x720 = grey alpha (white = subject), 30 fps.
"""
import os
import subprocess
import sys
import tempfile

from PIL import Image

FPS = 30
FRAMES = 120  # 4.0 s; frame 120 is the loop-closure endpoint and is not part of the clip


def main():
    root, out_mp4 = sys.argv[1], sys.argv[2]
    body = os.path.join(root, 'masters', 'sit-slouch', 'v5-toon', 'body')
    with tempfile.TemporaryDirectory() as tmp:
        for frame in range(FRAMES):
            im = Image.open(os.path.join(body, 'm-%04d.png' % frame)).convert('RGBA')
            size = im.size[0]
            if size != 720:
                raise SystemExit('expected 720 px masters, got %d' % size)
            top = Image.new('RGBA', (size, size), (255, 255, 255, 255))
            top.alpha_composite(im)
            alpha = im.getchannel('A')
            stacked = Image.new('RGB', (size, 2 * size), (0, 0, 0))
            stacked.paste(top.convert('RGB'), (0, 0))
            stacked.paste(Image.merge('RGB', (alpha, alpha, alpha)), (0, size))
            stacked.save(os.path.join(tmp, 'f%04d.png' % frame))
        append = ['-y', '-loglevel', 'error', '-framerate', str(FPS), '-i', os.path.join(tmp, 'f%04d.png')]
        subprocess.run(append + ['-c:v', 'libx264', '-crf', '18', '-pix_fmt', 'yuv420p', '-r', str(FPS), out_mp4], check=True)
    print('wrote', out_mp4)


if __name__ == '__main__':
    main()
