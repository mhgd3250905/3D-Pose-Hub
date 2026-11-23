// h-bilateral-upper-back-hug-lfx3 (legacy-fix r2 batch 2 item 2b, 2026-11-23, codex/legacy-fix-r2-b2): built on h-bilateral-upper-back-hug-lfx2 (unchanged file).
// lfx2 brought the left hand onto the right upper arm, but the right hand's hooked fingers read 5.0 mm into the left upper arm (target <= 3 mm).
// Change: one additive wrist offset on the right hand (drill-anim/lib/lfx-offset-r1.mjs, world frame, sampled every 40 frames, linear, loop
// closed) from tools/legacy-fix-r2/b2/offset.py on the lfx2 dump, along the left upper arm normal to 2 mm clear. Everything else unchanged.
import base from './h-bilateral-upper-back-hug-lfx2.js';
import { addHandOffset } from '../lib/lfx-offset-r1.mjs';
const K0 = [[0.0, [0.00549, -0.00194, 0.00286]], [1.3333, [0.00558, -0.00211, 0.00288]], [2.6667, [0.00564, -0.0024, 0.00286]], [4.0, [0.00564, -0.0024, 0.00286]], [5.3333, [0.00564, -0.0024, 0.00286]], [6.6667, [0.00561, -0.00213, 0.0029]], [8.0, [0.00549, -0.00194, 0.00286]]];
export default { ...addHandOffset(base, 'lfxOffR', 'right', 'wrist', K0), id: 'h-bilateral-upper-back-hug-lfx3', revisionOf: 'h-bilateral-upper-back-hug-lfx2' };
