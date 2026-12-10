# -*- coding: utf-8 -*-
"""Compose EP.947 @cause final clip from V5 side-view masters.
Seat frames 0..209 (beats 1-3) + Stand frames 30..152 (beat 4) = 333 frames @30fps = 11.1s.
Each master (720 RGBA, straight alpha) -> stacked 720x1440: top = RGB over white, bottom = alpha (white=subject).
"""
import os
from PIL import Image

SEAT = r"E:\AII-3D\3D-Pose-Hub-video\ep947-20261210-141500\output\v5render\seat_full\masters\o-seated-glute-squeeze\v5-toon\body"
STAND = r"E:\AII-3D\3D-Pose-Hub-video\ep947-20261210-141500\output\v5render\stand_full\masters\o-standing-glute-squeeze\v5-toon\body"
OUT = r"E:\AII-3D\3D-Pose-Hub-video\ep947-20261210-141500\output\v5render\cause_frames"
os.makedirs(OUT, exist_ok=True)
W = 720

def f(i): return "m-%04d.png" % i

def stack(src, dst):
    im = Image.open(src).convert("RGBA")
    top = Image.new("RGBA", (W, W), (255, 255, 255, 255))
    top.alpha_composite(im)
    top_rgb = top.convert("RGB")
    am = im.getchannel("A")
    alpha = Image.merge("RGB", (am, am, am))
    out = Image.new("RGB", (W, 2 * W), (0, 0, 0))
    out.paste(top_rgb, (0, 0)); out.paste(alpha, (0, W))
    out.save(dst)

n = 0
for i in range(0, 210):               # beats 1-3 seated
    stack(os.path.join(SEAT, f(i)), os.path.join(OUT, "s%04d.png" % n)); n += 1
for i in range(30, 153):              # beat 4 standing (123 frames)
    stack(os.path.join(STAND, f(i)), os.path.join(OUT, "s%04d.png" % n)); n += 1
print("composed", n, "frames ->", OUT)
