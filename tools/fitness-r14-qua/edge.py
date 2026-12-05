#!/usr/bin/env python3
"""fitness-r14 (qua): out-of-frame check on the preview stills (recipe camera). Counts non-background pixels on a 2 px border of every
   still (background = the corner colour, tolerance 12 per channel); neutral greys (channel spread < 12: the wall / mat
   props of the wall actions) are not body pixels and are skipped; prints JSON {frames, framesTouchingEdge, worst}."""
import glob, json, sys
from PIL import Image
fs = sorted(glob.glob(sys.argv[1] + '/*.png')); worst = (0, None); touch = 0
for f in fs:
    im = Image.open(f).convert('RGB'); w, h = im.size; px = im.load(); bg = px[0, 0]
    body = lambda c: max(abs(a - b) for a, b in zip(c, bg)) > 12 and max(c) - min(c) >= 12
    n = sum(1 for x in range(w) for y in (0, 1, h - 2, h - 1) if body(px[x, y]))
    n += sum(1 for y in range(h) for x in (0, 1, w - 2, w - 1) if body(px[x, y]))
    if n: touch += 1
    if n > worst[0]: worst = (n, f.split('/')[-1])
print(json.dumps({'edge': {'frames': len(fs), 'framesTouchingEdge': touch, 'worstPixels': worst[0], 'worstFrame': worst[1]}}))
