// h-knee-hug-lfx4 (legacy-fix r2 batch 4 b4b, 2026-11-23, codex/legacy-fix-r2-b4b): built on h-knee-hug-lfx3.js (unchanged file).
// lfx3 (b2): the 'hook' fingers (v5r2.hands, flare2-r2 SHAPES.hook) curled the index-to-ring fingertips 24-25 mm into the shin at the hug
// frames (f0/20/120/140, b4 close-up). Change: the fingers curl less (hook weight 1 -> 0.45 on every frame), so the fingertips lie on
// the shin surface instead of digging into it; palm placement (lfx2 / lfx3 offsets), pose, props, timeline, camera unchanged.
// NOT ACCEPTED (tools/legacy-fix-r2/b4b/RESULTS-b4b.md): hug frames cleared (shin -4.0..+1.9 mm) but the release frames f40/80 lifted the
// fingers 20-26 mm off the shin (lfx3 -3.8..+2.0). Superseded by lfx5; kept as the record of the attempt, no recipe points at it.
import base from './h-knee-hug-lfx3.js';
import { perFrame, mix } from '../lib/flare2-r2.mjs';
const D = base.timeline.duration, H = () => mix({ hook: 0.45 });
export default { ...base, id: 'h-knee-hug-lfx4', revisionOf: base.id, v5r2: { ...base.v5r2, hands: { left: perFrame(D, H), right: perFrame(D, H) } } };
