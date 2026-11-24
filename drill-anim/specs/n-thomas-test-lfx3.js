// n-thomas-test-lfx3 (legacy-fix r2 batch 2 item 2b round 2, 2026-11-23, codex/legacy-fix-r2-b2): built on n-thomas-test-lfx2 (unchanged file).
// lfx2 (round 1) brought the right hand to 4.1 mm into the left shin, but the left hand's hooked fingers still read 14.5 mm into it.
// Change: a second additive palmAt offset on the left hand only, from offset.py on the lfx2 dump (hips frame, 2 mm clear of the left shin).
// Everything else unchanged.
import base from './n-thomas-test-lfx2.js';
import { addHandOffset } from '../lib/lfx-offset-r1.mjs';
const K0 = [[0.0, [0.00638, -0.00015, 0.00284]], [1.3333, [0.01017, -0.0031, 0.01258]], [2.6667, [0.00116, -0.00061, 0.00232]], [4.0, [0.00645, -0.00038, 0.0031]], [5.3333, [0.01011, -0.00308, 0.01251]], [6.6667, [0.00116, -0.00061, 0.00232]], [8.0, [0.00638, -0.00015, 0.00284]]];
export default { ...addHandOffset(base, 'lfxOff2L', 'left', 'palmAt', K0), id: 'n-thomas-test-lfx3', revisionOf: 'n-thomas-test-lfx2' };
