# -*- coding: utf-8 -*-
"""EP.948 @cause -- assemble DRAFT keyframes for 开哥 review (draft only, NOT the final render).

Reads the composited preview frames produced by render_draft.ps1 / render_draft below
(output/draftrender/{A,B}/comp/*.png, 720x720 dark v7 look) and writes:
  - named keyframe PNGs into video-assets/ep948/drafts/cause/
  - a labeled contact sheet (A row + B row) for quick review.

Why a preview-body draft:  see DELIVERY.md. The NEW sit-slouch motion is solved by the same
PoseHub pose engine as production; V6-toon output is blocked on this headless box (WebGL shader
compile error), so this draft previews the MOTION on the default body and stops for review.
"""
import os, shutil
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))      # repo/  (scripts -> ep948 -> video-assets -> repo)
OUT  = os.path.abspath(os.path.join(HERE, "..", "drafts", "cause"))
os.makedirs(OUT, exist_ok=True)

A = os.path.join(ROOT, "output", "draftrender", "A", "comp")
B = os.path.join(ROOT, "output", "draftrender", "B", "comp")

FONT  = r"C:\Windows\Fonts\msyh.ttc"
FONTB = r"C:\Windows\Fonts\msyhbd.ttc"
def font(sz, bold=False): return ImageFont.truetype(FONTB if bold else FONT, sz)

# (source png, output name, caption)
SHOTS_A = [
    ("0005.png", "A_01_stand_0.2s.png",      "A / q34 全景 · 站到椅子前 (t≈0.2s)"),
    ("0027.png", "A_02_sitting_0.9s.png",    "A / q34 全景 · 坐下中 (t≈0.9s)"),
    ("0084.png", "A_03_leaned_2.8s.png",     "A / q34 全景 · 靠回椅背 (t≈2.8s)"),
    ("0147.png", "A_04_settled_4.9s.png",    "A / q34 全景 · 坐定 (t≈4.9s)"),
    ("0231.png", "A_05_slouching_7.7s.png",  "A / q34 全景 · 慢慢塌腰 (t≈7.7s)"),
    ("0312.png", "A_06_slouch_10.4s.png",    "A / q34 全景 · 塌腰到位 躯干前塌≈25° (t≈10.4s)"),
]
SHOTS_B = [
    ("0147.png", "B_04_settled_side_4.9s.png",   "B / side 右侧近景 · 坐定 (t≈4.9s)"),
    ("0231.png", "B_05_slouching_side_7.7s.png", "B / side 右侧近景 · 慢慢塌腰 (t≈7.7s)"),
    ("0312.png", "B_06_slouch_side_10.4s.png",   "B / side 右侧近景 · 塌腰到位 (t≈10.4s)"),
]

def save(src_dir, name, dstname):
    src = os.path.join(src_dir, name)
    im = Image.open(src).convert("RGB")
    im.save(os.path.join(OUT, dstname))
    return im

imgs_a = [(save(A, s, d), c) for s, d, c in SHOTS_A]
imgs_b = [(save(B, s, d), c) for s, d, c in SHOTS_B]

# contact sheet: A row (6) over B row (3)
TILE = 360; PAD = 10; CAPH = 34
cols = 6
def row_h(n): return TILE + CAPH
W = cols * (TILE + PAD) + PAD
H = 2 * (TILE + CAPH + PAD) + PAD + 46
sheet = Image.new("RGB", (W, H), (24, 24, 28))
d = ImageDraw.Draw(sheet)
d.text((PAD, 10), "EP.948 @cause · sit-slouch 新动作草稿（draft，等开哥验收）", font=font(22, True), fill=(255, 150, 90))

def draw_row(items, y0):
    for i, (im, cap) in enumerate(items):
        x = PAD + i * (TILE + PAD)
        sheet.paste(im.resize((TILE, TILE), Image.LANCZOS), (x, y0))
        d.text((x, y0 + TILE + 4), cap, font=font(13), fill=(225, 225, 230))

draw_row(imgs_a, 46)
draw_row(imgs_b, 46 + TILE + CAPH + PAD)
sheet.save(os.path.join(OUT, "contact-sheet.png"))
print("wrote", len(imgs_a) + len(imgs_b), "keyframes + contact-sheet.png ->", OUT)
