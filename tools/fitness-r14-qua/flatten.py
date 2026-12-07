#!/usr/bin/env python3
"""fitness-r14 (qua): copy the recipe-camera stills <dir>/NNNN.png into <dir>/seq/0000.png.. flattened on the sheet grey (the stills are
   transparent), for the preview mp4."""
import glob, os, sys
from PIL import Image
d = sys.argv[1]; os.makedirs(d + '/seq', exist_ok=True)
fs = sorted(f for f in glob.glob(d + '/[0-9][0-9][0-9][0-9].png'))
for i, f in enumerate(fs):
    im = Image.open(f).convert('RGBA'); bg = Image.new('RGBA', im.size, (244, 244, 244, 255)); bg.alpha_composite(im)
    bg.convert('RGB').save('%s/seq/%04d.png' % (d, i))
print(len(fs))
