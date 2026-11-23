// o-seated-ham-lfx1 (legacy-fix r2 batch 3b, 2026-11-23, codex/legacy-fix-r2-b3): built on o-seated-ham-r1.js (unchanged file).
// Left hand on the thigh (手放在大腿上) did not touch: palm 25-38 mm off the thigh (legacy-audit-r2 32 mm). Additive left palmAt offset (world
// frame, lfx-offset-r1) from the 6-frame V5 mesh probe: the palm moves onto the nearer thigh, 2 mm off the skin. The right hand (not on the
// thigh in this drill) and the rest of the pose unchanged.
import base from './o-seated-ham-r1.js';
import { addHandOffset } from '../lib/lfx-offset-r1.mjs';
const K0 = [[0.0, [0.00275, -0.02789, -0.00568]], [1.3333, [0.0001, -0.02133, -0.00912]], [2.6667, [-0.00336, -0.02909, -0.0108]], [4.0, [-0.00707, -0.03337, -0.01069]], [5.3333, [-0.00245, -0.02857, -0.00739]], [6.6667, [0.00348, -0.02634, -0.00606]], [8.0, [0.00275, -0.02789, -0.00568]]];
export default { ...addHandOffset(base, 'lfxOffL', 'left', 'palmAt', K0), id: 'o-seated-ham-lfx1', revisionOf: 'o-seated-ham-r1' };
