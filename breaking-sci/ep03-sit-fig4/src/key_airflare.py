"""EP.03: Air Flare joke shot. Pose-Hub breaking-airflare (r7 release, airflare/r7/dist, anim frames 150..350 step 8 = one rotation, rendered
900x900 with airflare/r7/shot.mjs on the flat Pose Studio background) -> key out the background + floor band (flood fill from the border,
beige family only; the toon outline closes the figure) -> 720x1440 rgb-over-alpha mp4 (15 fps source, each frame doubled to 30 fps).
Usage: python key_airflare.py /tmp/afr ../media/airflare/breaking-airflare-r7.rgb-alpha.mp4"""
import glob, subprocess, sys
import numpy as np
from PIL import Image
from scipy import ndimage
src, out = sys.argv[1], sys.argv[2]
fs = sorted(glob.glob(src + '/af-*.png')); frames = []; box = None
for f in fs:
    a = np.asarray(Image.open(f).convert('RGB')).astype(int); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    bgl = (r > 200) & (r - g >= -2) & (r - g <= 16) & (g - b >= -2) & (g - b <= 26)
    lab, n = ndimage.label(bgl)
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bg = np.isin(lab, list(edge))
    fg = ndimage.binary_fill_holes(~bg)
    al = ndimage.gaussian_filter(fg.astype(float), .7)
    frames.append((a.astype(np.uint8), al))
    ys, xs = np.nonzero(fg); bb = [xs.min(), ys.min(), xs.max(), ys.max()]
    box = bb if box is None else [min(box[0], bb[0]), min(box[1], bb[1]), max(box[2], bb[2]), max(box[3], bb[3])]
# square crop around the union box (+8 % margin), centred
cx, cy = (box[0] + box[2]) / 2, (box[1] + box[3]) / 2; s = int(max(box[2] - box[0], box[3] - box[1]) * 1.16)
x0, y0 = int(cx - s / 2), int(cy - s / 2)
p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '720x1440', '-r', '30', '-i', '-',
                      '-c:v', 'libx264', '-crf', '14', '-pix_fmt', 'yuv420p', out], stdin=subprocess.PIPE)
for rgb, al in frames:
    pad = lambda im, c: np.pad(im, ((s, s), (s, s)) + ((0, 0),) * (im.ndim - 2), constant_values=c)[y0 + s:y0 + 2 * s, x0 + s:x0 + 2 * s]
    rc, ac = pad(rgb * (al[..., None] > 0.01), 0), pad(al, 0)
    top = Image.fromarray(rc.astype(np.uint8)).resize((720, 720), Image.LANCZOS)
    bot = Image.fromarray((ac * 255).astype(np.uint8)).resize((720, 720), Image.LANCZOS).convert('RGB')
    fr = Image.new('RGB', (720, 1440)); fr.paste(top, (0, 0)); fr.paste(bot, (0, 720)); bts = fr.tobytes()
    p.stdin.write(bts); p.stdin.write(bts)
p.stdin.close(); p.wait(); print(out, len(frames), 'src frames, crop', x0, y0, s, 'box', box)
