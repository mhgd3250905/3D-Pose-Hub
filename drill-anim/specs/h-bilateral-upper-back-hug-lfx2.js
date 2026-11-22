// h-bilateral-upper-back-hug-lfx2 (legacy-fix r2 batch 2 item 2b, 2026-11-23, codex/legacy-fix-r2-b2): built on h-bilateral-upper-back-hug-lfx1 (unchanged
// file; v5r2.hands 'hook' fingers, render-masters-v5r2, crotch patch r2 by its default). lfx1 sandbox probe2 + measure: the right hand now holds
// the left upper arm (0.4-0.9 mm) but the left hand, reaching round to the right side, stayed 27-29 mm off the right upper arm / back.
// Change: one additive wrist offset on the left hand (drill-anim/lib/lfx-offset-r1.mjs, world frame, sampled every 40 frames, linear, loop
// closed) from tools/legacy-fix-r2/b2/offset.py on the lfx1 dump, toward the right upper arm to 2 mm clear. Everything else unchanged.
import base from './h-bilateral-upper-back-hug-lfx1.js';
import { addHandOffset } from '../lib/lfx-offset-r1.mjs';
const K0 = [[0.0, [0.02006, -0.01347, -0.01254]], [1.3333, [0.01997, -0.01328, -0.01243]], [2.6667, [0.02032, -0.00979, -0.01414]], [4.0, [0.02032, -0.00979, -0.01414]], [5.3333, [0.02032, -0.00979, -0.01414]], [6.6667, [0.01995, -0.01329, -0.01243]], [8.0, [0.02006, -0.01347, -0.01254]]];
export default { ...addHandOffset(base, 'lfxOffL', 'left', 'wrist', K0), id: 'h-bilateral-upper-back-hug-lfx2', revisionOf: 'h-bilateral-upper-back-hug-lfx1' };
