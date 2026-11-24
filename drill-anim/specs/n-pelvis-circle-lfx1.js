// n-pelvis-circle-lfx1 (legacy-fix r2 batch 3b, 2026-11-23, codex/legacy-fix-r2-b3): built on n-pelvis-circle-r2-sc1-kn1.js (unchanged file).
// Hands on the hips (叉腰) did not touch: palms 27-31 mm off the pelvis / waist (legacy-audit-r2). Per-hand additive palmAt offset (hips frame,
// lfx-offset-r1) from the 6-frame V5 mesh probe: each palm moves onto the nearer of pelvis / torso, 2 mm off the skin. Pose otherwise unchanged.
import base from './n-pelvis-circle-r2-sc1-kn1.js';
import { addHandOffset } from '../lib/lfx-offset-r1.mjs';
const K0 = [[0.0, [-0.02738, -0.00463, 0.00093]], [1.3333, [-0.02868, -0.00264, -0.01153]], [2.6667, [-0.02437, 0.00035, 0.00149]], [4.0, [-0.0268, -0.00502, -0.00092]], [5.3333, [-0.02435, 0.00037, 0.00149]], [6.6667, [-0.02875, -0.00271, -0.01154]], [8.0, [-0.02738, -0.00463, 0.00093]]];
const K1 = [[0.0, [0.02661, -0.00624, 0.00193]], [1.3333, [0.02443, -0.00137, 0.00173]], [2.6667, [0.02751, -0.00045, -0.00625]], [4.0, [0.02676, -0.00489, 0.00192]], [5.3333, [0.02753, -0.00046, -0.00625]], [6.6667, [0.02432, -0.00124, 0.00172]], [8.0, [0.02661, -0.00624, 0.00193]]];
export default { ...addHandOffset(addHandOffset(base, 'lfxOffL', 'left', 'palmAt', K0), 'lfxOffR', 'right', 'palmAt', K1), id: 'n-pelvis-circle-lfx1', revisionOf: 'n-pelvis-circle-r2-sc1-kn1' };
