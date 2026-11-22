// n-thomas-test-lfx2 (legacy-fix r2 batch 2 item 2b, 2026-11-23, codex/legacy-fix-r2-b2): built on n-thomas-test-lfx1 (unchanged file; v5r2.hands
// 'hook' fingers, render-masters-v5r2, crotch patch r2 by its default). lfx1 sandbox probe2 + measure: the hooked fingers of both hands went
// 17-28 mm into the left shin they hold. Change: one additive palmAt offset per hand (drill-anim/lib/lfx-offset-r1.mjs, hips frame, sampled
// every 40 frames, linear, loop closed) from tools/legacy-fix-r2/b2/offset.py on the lfx1 dump: each hand moved along the shin normal to
// 2 mm clear of the left shin. Pose, fingers, props, timeline, camera unchanged.
import base from './n-thomas-test-lfx1.js';
import { addHandOffset } from '../lib/lfx-offset-r1.mjs';
const K0 = [[0.0, [0.02249, 0.00237, 0.00897]], [1.3333, [0.01218, -0.00556, 0.02136]], [2.6667, [0.00818, -0.00429, 0.01644]], [4.0, [0.023, 0.00242, 0.00917]], [5.3333, [0.01212, -0.00553, 0.02125]], [6.6667, [0.00818, -0.00429, 0.01644]], [8.0, [0.02249, 0.00237, 0.00897]]];
const K1 = [[0.0, [0.00445, 0.00096, -0.00035]], [1.3333, [-0.00792, -0.00167, 0.00725]], [2.6667, [-0.02018, -0.00621, 0.02101]], [4.0, [0.00439, -0.00083, -0.00081]], [5.3333, [-0.00901, -0.0019, 0.00825]], [6.6667, [-0.02018, -0.00621, 0.02101]], [8.0, [0.00445, 0.00096, -0.00035]]];
export default { ...addHandOffset(addHandOffset(base, 'lfxOffL', 'left', 'palmAt', K0), 'lfxOffR', 'right', 'palmAt', K1), id: 'n-thomas-test-lfx2', revisionOf: 'n-thomas-test-lfx1' };
