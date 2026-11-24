// n-thomas-test-lfx6 (legacy-fix r2 batch 2 item 2b round 2, new hark-sk wording 2026-11-23, codex/legacy-fix-r2-b2): built on
// n-thomas-test-lfx5 (unchanged file). lfx5 sandbox probe2 + measure: both flat 'together' hands on the left shin (left -2.7..8.3 mm,
// right 4.8..7.9 mm), but at the deepest pull (f80 / f200) the right hand lies 4-5 mm into the left hand it rests on.
// Change: one more additive palmAt offset on the right hand (drill-anim/lib/lfx-offset-r1.mjs, hips frame, keys every 40 frames, linear,
// loop closed), zero except at t = 2.6667 / 6.6667 s: 1.2 x the offset.py step out of the left hand (right hand 3 mm clear of it,
// offline: right hand 1.2 mm off the shin, left hand unchanged). Everything else unchanged.
import base from './n-thomas-test-lfx5.js';
import { addHandOffset } from '../lib/lfx-offset-r1.mjs';
const P = [-0.00316, 0.0074, -0.0032], Z = [0, 0, 0];
const K = [[0.0, Z], [1.3333, Z], [2.6667, P], [4.0, Z], [5.3333, Z], [6.6667, P], [8.0, Z]];
export default { ...addHandOffset(base, 'lfxOff2R', 'right', 'palmAt', K), id: 'n-thomas-test-lfx6', revisionOf: 'n-thomas-test-lfx5' };
