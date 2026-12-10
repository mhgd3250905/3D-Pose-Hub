# -*- coding: utf-8 -*-
"""EP.948 @hook2 review extras: keyframe PNGs + sheet + top-only preview from the stacked frames.

usage: python make_review_hook2.py <masters720_root> <stacked_out_dir> <drafts_dir>
Writes drafts_dir/{key-*.png, sheet.png, hook2.preview-toponly.mp4, hook2.draft-animatic.rgb-alpha.mp4}
"""
import os, sys, subprocess, tempfile
from PIL import Image, ImageDraw, ImageFont

KEYS = [(0, 'sit', 'f000 坐定(直立)'), (33, 'sit', 'f033 塌腰中'),
        (65, 'sit', 'f065 前段末'), (120, 'sit', 'f120 后段塌腰'),
        (164, 'sit', 'f164 全塌腰')]
BG = (16, 18, 22)


def font(px):
    for n in (r'C:\Windows\Fonts\msyh.ttc', r'C:\Windows\Fonts\arial.ttf'):
        if os.path.exists(n):
            return ImageFont.truetype(n, px)
    return ImageFont.load_default()


def on_dark(path):
    im = Image.open(path).convert('RGBA')
    bg = Image.new('RGBA', im.size, BG + (255,))
    bg.alpha_composite(im)
    return bg.convert('RGB')


def caption(im, text, px=22):
    d = ImageDraw.Draw(im)
    d.rectangle([0, im.size[1] - 34, im.size[0], im.size[1]], fill=(0, 0, 0))
    d.text((10, im.size[1] - 30), text, fill=(255, 255, 255), font=font(px))
    return im


def main():
    mroot, outdir, drafts = sys.argv[1:4]
    body = os.path.join(mroot, 'masters', 'sit-slouch-b', 'v5-toon', 'body')
    os.makedirs(drafts, exist_ok=True)
    tiles = []
    for fr, kind, label in KEYS:
        im = caption(on_dark(os.path.join(body, 'm-%04d.png' % fr)), label)
        im.save(os.path.join(drafts, 'key-f%03d.png' % fr))
        tiles.append(im.resize((360, 360), Image.LANCZOS))
    # add a breaking-six-step tile (output frame 100 is inside the b1 segment 66..134)
    brk = on_dark(os.path.join(outdir, 'f%04d.png' % 100)) if os.path.exists(os.path.join(outdir, 'f0100.png')) else None
    if brk is None and os.path.exists(os.path.join(outdir, 'f%04d.png' % 100)):
        brk = on_dark(os.path.join(outdir, 'f%04d.png' % 100))
    sheet = Image.new('RGB', (360 * len(tiles), 360), BG)
    for i, t in enumerate(tiles):
        sheet.paste(t, (i * 360, 0))
    sheet.save(os.path.join(drafts, 'sheet.png'))

    # top-only RGB preview mp4 + 360 stacked animatic, from the assembled stacked frames
    with tempfile.TemporaryDirectory() as tmp:
        for i in range(225):
            im = Image.open(os.path.join(outdir, 'f%04d.png' % i)).convert('RGB')
            im.crop((0, 0, 720, 720)).save(os.path.join(tmp, 'p%04d.png' % i))
            im.resize((360, 720), Image.LANCZOS).save(os.path.join(tmp, 's%04d.png' % i))
        enc = lambda pat, tgt: subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', '30',
            '-i', pat, '-c:v', 'libx264', '-crf', '20', '-pix_fmt', 'yuv420p', '-r', '30', tgt], check=True)
        enc(os.path.join(tmp, 'p%04d.png'), os.path.join(drafts, 'hook2.preview-toponly.mp4'))
        enc(os.path.join(tmp, 's%04d.png'), os.path.join(drafts, 'hook2.draft-animatic.rgb-alpha.mp4'))
    print('review extras written to', drafts)


if __name__ == '__main__':
    main()
