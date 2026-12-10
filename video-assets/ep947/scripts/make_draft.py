# -*- coding: utf-8 -*-
"""
EP.947 @cause 概念草稿生成器（draft only, 供开哥验收；非正式成片）

用 PoseHub V5-toon 已渲染成品母帧（o-seated-glute-squeeze / o-standing-glute-squeeze，
与 hook 同角色同画法）合成 4 拍概念关键帧，并按工作台交付格式（720x1440，上半 RGB、
下半 alpha）拼一张 animatic 用的堆叠帧。标注为示意图，非最终画面。

源母帧只读取，不修改。
"""
import os, sys
from PIL import Image, ImageDraw, ImageFont

MASTER_SEATED = r"F:\PoseHub-v3\deliveries\office-glute-squeezes-20261210-r5\masters\o-seated-glute-squeeze\v5-toon\body"
MASTER_STAND  = r"F:\PoseHub-v3\deliveries\office-glute-squeezes-20261210-r5\masters\o-standing-glute-squeeze\v5-toon\body"
OUT = os.path.join(os.path.dirname(__file__), "..", "drafts", "cause")
OUT = os.path.abspath(OUT)
os.makedirs(OUT, exist_ok=True)

FONT = r"C:\Windows\Fonts\msyh.ttc"
FONTB = r"C:\Windows\Fonts\msyhbd.ttc"

WARM = (244, 241, 234, 255)   # 供人看的关键帧底
WHITE = (255, 255, 255, 255)  # 交付格式上半 RGB 底（与 hook 一致）
RED = (214, 40, 40)
REDFILL = (214, 40, 40, 90)
GRAYFILL = (150, 150, 150, 150)
ARROW = (222, 96, 30)
INK = (34, 34, 34)

def font(sz, bold=False):
    return ImageFont.truetype(FONTB if bold else FONT, sz)

def load_master(path):
    im = Image.open(path).convert("RGBA")
    bbox = im.getchannel("A").point(lambda a: 255 if a > 12 else 0).getbbox()
    return im, bbox

def place(im, bbox, canvas_w, canvas_h, top_pad, bottom_pad, max_w_frac=0.94):
    """Scale/place subject so its alpha bbox fits. Returns (subject_rgba, alpha_gray, box)."""
    bx0, by0, bx1, by1 = bbox
    sw, sh = bx1 - bx0, by1 - by0
    box_w = canvas_w * max_w_frac
    box_h = canvas_h - top_pad - bottom_pad
    s = min(box_w / sw, box_h / sh)
    nw, nh = int(round(sw * s)), int(round(sh * s))
    sub = im.crop(bbox).resize((nw, nh), Image.LANCZOS)
    ox = (canvas_w - nw) // 2
    oy = top_pad + (box_h - nh) // 2
    return sub, (ox, oy, ox + nw, oy + nh)

def composite(bg, sub, box, size=(720, 720)):
    canvas = Image.new("RGBA", size, bg)
    canvas.alpha_composite(sub, (box[0], box[1]))
    return canvas

def alpha_canvas(sub, size):
    m = Image.new("L", size, 0)
    m.paste(sub.getchannel("A"), (0, 0))  # placeholder; real paste done by caller
    return m

def draw_text_center(d, cx, cy, text, fnt, fill):
    b = d.textbbox((0, 0), text, font=fnt)
    d.text((cx - (b[2]-b[0]) / 2 - b[0], cy - (b[3]-b[1]) / 2 - b[1]), text, font=fnt, fill=fill)

def make_beat(im, bbox, annotate, caption_lines):
    """Return (preview_720 with caption, stacked_720x1440)."""
    # ---- preview 720x720 warm ----
    sub, box = place(im, bbox, 720, 720, top_pad=18, bottom_pad=104)
    prev = composite(WARM, sub, box)
    ov = Image.new("RGBA", (720, 720), (0, 0, 0, 0))
    d = ImageDraw.Draw(ov)
    annotate(d, box)
    prev = Image.alpha_composite(prev, ov)
    d2 = ImageDraw.Draw(prev)
    # caption
    d2.rectangle([0, 720-96, 720, 720], fill=(30, 30, 34, 255))
    y = 720-88
    for i, (txt, col) in enumerate(caption_lines):
        fnt = font(24 if i == 0 else 19, bold=(i == 0))
        d2.text((20, y), txt, font=fnt, fill=col)
        y += 40 if i == 0 else 30

    # ---- stacked 720x1440 white for delivery format ----
    sub2, box2 = place(im, bbox, 720, 720, top_pad=24, bottom_pad=24)
    top = composite(WHITE, sub2, box2)
    ov2 = Image.new("RGBA", (720, 720), (0, 0, 0, 0))
    d3 = ImageDraw.Draw(ov2)
    annotate(d3, box2)
    top = Image.alpha_composite(top, ov2)
    top_rgb = top.convert("RGB")

    # alpha bottom: union of subject alpha and annotation alpha
    am = Image.new("L", (720, 720), 0)
    am.paste(sub2.getchannel("A"), (box2[0], box2[1]))
    ann_a = ov2.getchannel("A")
    # union
    am = Image.composite(Image.new("L", (720, 720), 255), am, Image.eval(ann_a, lambda v: 255 if v > 20 else 0))
    alpha_rgb = Image.merge("RGB", (am, am, am))

    stacked = Image.new("RGB", (720, 1440), (0, 0, 0))
    stacked.paste(top_rgb, (0, 0))
    stacked.paste(alpha_rgb, (0, 720))
    return prev, stacked

# ---------- annotations ----------
def bbox_geo(box):
    x0, y0, x1, y1 = box
    return x0, y0, x1, y1, (x0 + x1) // 2, (y0 + y1) // 2, x1 - x0, y1 - y0

def ann_none(d, box):
    pass

def ann_hipflexor(d, box):
    x0, y0, x1, y1, cx, cy, w, h = bbox_geo(box)
    ex, ey = cx - int(0.10 * w), y0 + int(0.53 * h)
    rx, ry = int(0.20 * w), int(0.10 * h)
    d.ellipse([ex-rx, ey-ry, ex+rx, ey+ry], fill=REDFILL, outline=(180, 20, 20, 255), width=4)
    f = font(22, True)
    d.text((ex - rx, ey - ry - 34), "髋屈肌·缩短", font=f, fill=(170, 20, 20, 255))

def ann_glute(d, box):
    x0, y0, x1, y1, cx, cy, w, h = bbox_geo(box)
    gx, gy = cx, y0 + int(0.56 * h)
    rx, ry = int(0.20 * w), int(0.11 * h)
    d.ellipse([gx-rx, gy-ry, gx+rx, gy+ry], fill=GRAYFILL, outline=(90, 90, 90, 255), width=4)
    f = font(22, True)
    d.text((gx - rx, gy - ry - 34), "臀大肌·变灰", font=f, fill=(70, 70, 70, 255))
    # weak flash chevrons
    for k in range(3):
        yy = gy + ry + 10 + k * 12
        d.line([gx - 24, yy, gx, yy + 8, gx + 24, yy], fill=(120, 120, 120, 120), width=3)

def ann_stand(d, box):
    x0, y0, x1, y1, cx, cy, w, h = bbox_geo(box)
    hx, hy = cx + int(0.14 * w), y0 + int(0.42 * h)     # hip
    tx, ty = cx + int(0.20 * w), y0 + int(0.60 * h)     # butt/down target
    # curved-ish down arrow (quadratic)
    pts = []
    for i in range(21):
        t = i / 20
        xx = (1-t)**2 * hx + 2*(1-t)*t*((hx+tx)//2 + int(0.10*w)) + t**2 * tx
        yy = (1-t)**2 * hy + 2*(1-t)*t*((hy+ty)//2) + t**2 * ty
        pts.append((xx, yy))
    d.line(pts, fill=ARROW + (255,), width=6, joint="curve")
    # arrowhead
    import math
    ang = math.atan2(ty - pts[-2][1], tx - pts[-2][0])
    for da in (2.6, -2.6):
        d.line([tx, ty, tx + 18*math.cos(ang+da), ty + 18*math.sin(ang+da)], fill=ARROW + (255,), width=6)
    f = font(26, True)
    d.text((tx + 22, ty - 8), "使不上劲", font=f, fill=(190, 60, 20, 255))

beats = []
seated, sb = load_master(os.path.join(MASTER_SEATED, "m-0138.png"))
stand,  tb = load_master(os.path.join(MASTER_STAND,  "m-0138.png"))

specs = [
    ("key-01_seated",   seated, sb, ann_none,
        [("拍1 · 髋屈≈90° 坐姿", (255, 235, 120)), ("现状：仅有三分之四机位成品；正侧面须重渲", (220, 220, 220))]),
    ("key-02_hipflexor", seated, sb, ann_hipflexor,
        [("拍2 · 髋屈肌缩短处红高亮", (255, 200, 160)), ("示意：红区随坐姿落在髋前（非最终）", (220, 220, 220))]),
    ("key-03_glute",    stand,  tb, ann_glute,
        [("拍3 · 臀大肌变灰弱闪", (200, 220, 255)), ("示意：借站姿背视母帧显示臀区（非最终）", (220, 220, 220))]),
    ("key-04_stand",    stand,  tb, ann_stand,
        [("拍4 · 站起髋伸不动，箭头下弯 + 小字「使不上劲」", (255, 220, 160)), ("示意：箭头/小字为示意，须正式渲染", (220, 220, 220))]),
]

for name, im, bbox, ann, cap in specs:
    prev, stacked = make_beat(im, bbox, ann, cap)
    prev.save(os.path.join(OUT, name + ".png"))
    stacked.save(os.path.join(OUT, "..", "cause-frames", name + ".stacked.png") if False else os.path.join(OUT, name + ".stacked.png"))
    print("wrote", name)

print("OUT", OUT)
