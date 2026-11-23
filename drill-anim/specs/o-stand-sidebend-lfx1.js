// o-stand-sidebend-lfx1 (legacy-fix r2 batch 3b, 2026-11-23, codex/legacy-fix-r2-b3): built on o-stand-sidebend-r2-et1.js (unchanged file).
// Left hand on the outside of the thigh (另一只手放在大腿外面) did not touch: palm 23-33 mm off the thigh (legacy-audit-r2 32 mm). Additive left
// wrist offset (hips frame, lfx-offset-r1) from the 6-frame V5 mesh probe: the hand moves onto the thigh, 2 mm off the skin, all through the
// bend. The raised right arm and the rest of the pose unchanged.
import base from './o-stand-sidebend-r2-et1.js';
import { addHandOffset } from '../lib/lfx-offset-r1.mjs';
const K0 = [[0.0, [-0.02029, 0.00161, -0.00426]], [1.3333, [-0.02646, -0.00045, -0.00143]], [2.6667, [-0.02997, -0.00273, 0.00044]], [4.0, [-0.03073, 0.00085, 0.00407]], [5.3333, [-0.02971, 0.00115, 0.00289]], [6.6667, [-0.02242, 0.00042, 0.00014]], [8.0, [-0.02029, 0.00161, -0.00426]]];
export default { ...addHandOffset(base, 'lfxOffL', 'left', 'wrist', K0), id: 'o-stand-sidebend-lfx1', revisionOf: 'o-stand-sidebend-r2-et1' };
