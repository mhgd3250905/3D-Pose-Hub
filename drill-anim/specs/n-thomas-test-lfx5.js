// n-thomas-test-lfx5 (legacy-fix r2 batch 2 item 2b, new hark-sk wording 2026-11-23, codex/legacy-fix-r2-b2): built on n-thomas-test-lfx4 (unchanged file;
// v5r2.hands 'together' closed flat hands, render-masters-v5r2, crotch patch r2 by its default). lfx4 sandbox probe2 + measure: the flat hands
// lie on the front of the left shin at -2.5..17 mm (left) / 7..15 mm (right). Change: one additive palmAt offset per hand
// (drill-anim/lib/lfx-offset-r1.mjs, hips frame, sampled every 40 frames, linear, loop closed) from tools/legacy-fix-r2/b2/offset.py on the
// lfx4 dump: each hand moved along the shin normal to 2 mm clear of the left shin. Pose, fingers, props, timeline, camera unchanged.
import base from './n-thomas-test-lfx4.js';
import { addHandOffset } from '../lib/lfx-offset-r1.mjs';
const K0 = [[0.0, [0.00133, -0.00061, 0.00255]], [1.3333, [-0.0017, 0.00355, -0.00575]], [2.6667, [-0.0038, 0.00253, -0.01445]], [4.0, [0.00143, -0.00066, 0.00274]], [5.3333, [-0.00188, 0.00351, -0.00578]], [6.6667, [-0.0038, 0.00253, -0.01445]], [8.0, [0.00133, -0.00061, 0.00255]]];
const K1 = [[0.0, [0.00934, 0.00085, -0.00893]], [1.3333, [0.00561, 0.00169, -0.01032]], [2.6667, [0.00186, 0.00228, -0.00434]], [4.0, [0.00948, 0.00138, -0.00857]], [5.3333, [0.0042, 0.00147, -0.00978]], [6.6667, [0.00186, 0.00228, -0.00434]], [8.0, [0.00934, 0.00085, -0.00893]]];
export default { ...addHandOffset(addHandOffset(base, 'lfxOffL', 'left', 'palmAt', K0), 'lfxOffR', 'right', 'palmAt', K1), id: 'n-thomas-test-lfx5', revisionOf: 'n-thomas-test-lfx4' };
