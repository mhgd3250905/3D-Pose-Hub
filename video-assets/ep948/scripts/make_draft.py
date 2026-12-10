# -*- coding: utf-8 -*-
"""EP.948 @hook draft: key frames (720) + contact sheet + low-res animatic (360) from V5 masters.

usage: python video-assets/ep948/scripts/make_draft.py <keys_root> <draft360_root>
  <keys_root>     output/v5render/hook_keys2     (720 px masters, frames 0,36,72,108,119)
  <draft360_root> output/v5render/hook_draft360  (360 px masters, frames 0..120)
Writes video-assets/ep948/drafts/hook/ (key-*.png, sheet.png, hook.draft-animatic.rgb-alpha.mp4,
hook.draft-preview.dark.mp4). Draft only: the formal 720 px clip waits for acceptance.
"""
import os
import subprocess
import sys
import tempfile

from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.normpath(os.path.join(HERE, '..', 'drafts', 'hook'))
BG = (16, 18, 22)
KEYS = [(0, 'seated'), (36, 'seated'), (72, 'slouch'), (108, 'slouch'), (119, 'slouch')]
ANIMATIC_FRAMES = 120  # frames 0..119 = 4.0 s @ 30 fps (frame 120 is the loop-closure endpoint, not used)


def masters(root):
    return os.path.join(root, 'masters', 'sit-slouch', 'v5-toon', 'body')


def on_bg(path):
    im = Image.open(path).convert('RGBA')
    bg = Image.new('RGBA', im.size, BG + (255,))
    bg.alpha_composite(im)
    return bg.convert('RGB')


def font(px):
    for name in (r'C:\Windows\Fonts\msyh.ttc', r'C:\Windows\Fonts\arial.ttf'):
        if os.path.exists(name):
            return ImageFont.truetype(name, px)
    return ImageFont.load_default()


def caption(im, text):
    draw = ImageDraw.Draw(im)
    draw.rectangle([0, im.size[1] - 40, im.size[0], im.size[1]], fill=(0, 0, 0))
    draw.text((12, im.size[1] - 34), text, fill=(255, 255, 255), font=font(22))
    return im


def encode(pattern, target):
    subprocess.run(
        ['ffmpeg', '-y', '-loglevel', 'error', '-framerate', '30', '-i', pattern,
         '-c:v', 'libx264', '-crf', '18', '-pix_fmt', 'yuv420p', '-r', '30', target],
        check=True,
    )


def main():
    keys_root, low_root = sys.argv[1], sys.argv[2]
    os.makedirs(OUT, exist_ok=True)

    key_dir = masters(keys_root)
    tiles = []
    for index, (frame, phase) in enumerate(KEYS, 1):
        im = caption(on_bg(os.path.join(key_dir, 'm-%04d.png' % frame)), 'f%d  t=%.2fs  %s' % (frame, frame / 30, phase))
        im.save(os.path.join(OUT, 'key-%02d_%s_f%03d.png' % (index, phase, frame)))
        tiles.append(im.resize((360, 360), Image.LANCZOS))
    sheet = Image.new('RGB', (360 * len(tiles), 360), BG)
    for index, tile in enumerate(tiles):
        sheet.paste(tile, (index * 360, 0))
    sheet.save(os.path.join(OUT, 'sheet.png'))

    low_dir = masters(low_root)
    with tempfile.TemporaryDirectory() as tmp:
        for frame in range(ANIMATIC_FRAMES):
            im = Image.open(os.path.join(low_dir, 'm-%04d.png' % frame)).convert('RGBA')
            size = im.size[0]
            top = Image.new('RGBA', (size, size), (255, 255, 255, 255))
            top.alpha_composite(im)
            alpha = im.getchannel('A')
            stacked = Image.new('RGB', (size, 2 * size), (0, 0, 0))
            stacked.paste(top.convert('RGB'), (0, 0))
            stacked.paste(Image.merge('RGB', (alpha, alpha, alpha)), (0, size))
            stacked.save(os.path.join(tmp, 's%04d.png' % frame))
            on_bg(os.path.join(low_dir, 'm-%04d.png' % frame)).save(os.path.join(tmp, 'd%04d.png' % frame))
        encode(os.path.join(tmp, 's%04d.png'), os.path.join(OUT, 'hook.draft-animatic.rgb-alpha.mp4'))
        encode(os.path.join(tmp, 'd%04d.png'), os.path.join(OUT, 'hook.draft-preview.dark.mp4'))

    print('draft written to', OUT)


if __name__ == '__main__':
    main()
