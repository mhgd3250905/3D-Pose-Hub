# -*- coding: utf-8 -*-
"""EP.948 @hook2 final clip assembler.

Layout (225 frames = 7.5 s @30fps):
  b0  sit-slouch-B side  : 66 frames  (slouch front 2.2 s -> master frames 0..65)
  b1  h-breaking-six-step: 69 frames  (library clip, whole slow cycle 300f compressed to 2.3 s real speed)
  b2  sit-slouch-B side  : 90 frames  (slouch back 3.0 s  -> master frames 75..164)

Output: 720x1440 stacked RGB/alpha mp4 (top 720x720 RGB over white, bottom 720x720 grey alpha).
Clean footage only - the workbench adds 小字/红圈/肌肉高亮/盖章/计时环 overlays.

usage: python compose_hook2.py <masters_root> <breaking_mp4> <out_dir> <out_mp4>
"""
import os, sys, subprocess, tempfile
from PIL import Image

FPS = 30
FRONT = list(range(0, 66))          # 66 frames  (master 0..65)
BACK  = list(range(75, 165))        # 90 frames  (master 75..164)
N_BREAK = 69                        # 69 frames
SRC_BREAK_FRAMES = 300              # library clip length


def sit_stacked(master_path):
    im = Image.open(master_path).convert('RGBA')
    size = im.size[0]
    top = Image.new('RGBA', (size, size), (255, 255, 255, 255))
    top.alpha_composite(im)
    alpha = im.getchannel('A')
    stacked = Image.new('RGB', (size, 2 * size), (0, 0, 0))
    stacked.paste(top.convert('RGB'), (0, 0))
    stacked.paste(Image.merge('RGB', (alpha, alpha, alpha)), (0, size))
    return stacked


def main():
    masters_root, break_mp4, out_dir, out_mp4 = sys.argv[1:5]
    body = os.path.join(masters_root, 'masters', 'sit-slouch-b', 'v5-toon', 'body')
    os.makedirs(out_dir, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        # 1) dump the library breaking clip to stacked frames
        brk = os.path.join(tmp, 'b%04d.png')
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', break_mp4, brk], check=True)
        # 2) assemble 225 stacked frames
        seq = []
        for f in FRONT:
            seq.append(('sit', os.path.join(body, 'm-%04d.png' % f)))
        # breaking: map output 0..68 -> source frame 0..299 evenly (real speed)
        for i in range(N_BREAK):
            s = round(i * (SRC_BREAK_FRAMES - 1) / (N_BREAK - 1))
            seq.append(('brk', os.path.join(tmp, 'b%04d.png' % (s + 1))))
        for f in BACK:
            seq.append(('sit', os.path.join(body, 'm-%04d.png' % f)))
        assert len(seq) == 225, len(seq)
        for i, (kind, path) in enumerate(seq):
            if kind == 'sit':
                img = sit_stacked(path)
            else:
                img = Image.open(path).convert('RGB')
                if img.size != (720, 1440):
                    raise SystemExit('breaking frame size %s' % (img.size,))
            img.save(os.path.join(out_dir, 'f%04d.png' % i))
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', str(FPS),
                        '-i', os.path.join(out_dir, 'f%04d.png'),
                        '-c:v', 'libx264', '-crf', '18', '-pix_fmt', 'yuv420p', '-r', str(FPS),
                        out_mp4], check=True)
    print('wrote', out_mp4)


if __name__ == '__main__':
    main()
