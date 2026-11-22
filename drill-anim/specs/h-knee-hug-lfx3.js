// h-knee-hug-lfx3 (legacy-fix r2 batch 2 item 2b round 2, 2026-11-23, codex/legacy-fix-r2-b2): built on h-knee-hug-lfx2 (unchanged file).
// lfx2 (round 1) cleared the shin on the relaxed frames (f80 2 mm, f40 6.6 mm in) but at the hug frames (f0 / f120) the hooked fingers still
// read 30-34 mm into the shin. Change: a second additive palmAt offset per hand from offset.py on the lfx2 dump (hips frame, 2 mm clear of
// the shin). Pose, fingers, props, timeline, camera unchanged.
import base from './h-knee-hug-lfx2.js';
import { addHandOffset } from '../lib/lfx-offset-r1.mjs';
const K0 = [[0.0, [0.01597, -0.01074, 0.02538]], [1.3333, [0.00597, -0.00358, 0.00475]], [2.6667, [-0.0002, 0.00025, -9e-05]], [4.0, [0.01751, -0.00993, 0.02458]], [5.3333, [0.00594, -0.00357, 0.00472]], [6.6667, [-0.0002, 0.00025, -9e-05]], [8.0, [0.01597, -0.01074, 0.02538]]];
const K1 = [[0.0, [-0.01649, -0.01076, 0.02511]], [1.3333, [-0.0052, -0.00253, 0.00403]], [2.6667, [2e-05, 1e-05, -1e-05]], [4.0, [-0.01653, -0.01078, 0.02516]], [5.3333, [-0.00517, -0.00251, 0.00401]], [6.6667, [2e-05, 1e-05, -1e-05]], [8.0, [-0.01649, -0.01076, 0.02511]]];
export default { ...addHandOffset(addHandOffset(base, 'lfxOffL', 'left', 'palmAt', K0), 'lfxOffR', 'right', 'palmAt', K1), id: 'h-knee-hug-lfx3', revisionOf: 'h-knee-hug-lfx2' };
