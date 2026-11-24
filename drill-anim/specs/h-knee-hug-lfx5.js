// h-knee-hug-lfx5 (legacy-fix r2 batch 4 b4b, 2026-11-23, codex/legacy-fix-r2-b4b): built on h-knee-hug-lfx3.js (unchanged file).
// lfx3 (b2): the 'hook' fingers (v5r2.hands, flare2-r2 SHAPES.hook, weight 1) curled the index-to-ring fingertips 24-25 mm into the shin at the
// hug frames (f0/20/120/140, b4 close-up). lfx4 (hook 0.45 on every frame) cleared the hug frames but lifted the fingers 20-26 mm off the
// shin on the release frames. Change: hook weight follows the spec's own 'hug' track (0 = knee pulled in, 1 = released):
// w = 0.45 + 0.55 * hug(t), so the fingers lie on the shin when the knee is hugged and wrap as before when released.
// Palm placement (lfx2 / lfx3 offsets), pose, props, timeline, camera unchanged.
import base from './h-knee-hug-lfx3.js';
import { perFrame, mix } from '../lib/flare2-r2.mjs';
const D = base.timeline.duration, K = base.timeline.tracks.hug;
const hug = t => { const T = ((t % D) + D) % D; let i = 0; while (i < K.length - 2 && K[i + 1][0] <= T) i++;
  const [t0, v0] = K[i], [t1, v1] = K[Math.min(i + 1, K.length - 1)]; return t1 > t0 ? v0 + (v1 - v0) * Math.min(1, Math.max(0, (T - t0) / (t1 - t0))) : v0; };
const H = t => mix({ hook: +(0.45 + 0.55 * hug(t)).toFixed(4) });
export default { ...base, id: 'h-knee-hug-lfx5', revisionOf: base.id, v5r2: { ...base.v5r2, hands: { left: perFrame(D, H), right: perFrame(D, H) } } };
