// quadriceps-C-lfx1 (legacy-fix r2 batch 3b, 2026-11-23, codex/legacy-fix-r2-b3): built on quadriceps-C-r2.js (unchanged file).
// Hands holding the seat handles (两手扶住把手) did not reach them: palms 40 mm off the handles (legacy-audit-r2 41 / 46 mm). Additive wrist
// offsets (world frame, lfx-offset-r1) from the 6-frame V5 mesh probe: each hand moves onto its handle, 2 mm off the grip. Pose otherwise
// unchanged.
import base from './quadriceps-C-r2.js';
import { addHandOffset } from '../lib/lfx-offset-r1.mjs';
const K0 = [[0.0, [-0.00035, -0.03754, 0.0]], [1.3333, [-0.00035, -0.03754, 0.0]], [2.6667, [-0.00035, -0.03754, 0.0]], [4.0, [-0.00035, -0.03754, 0.0]], [5.3333, [-0.00035, -0.03754, 0.0]], [6.6667, [-0.00035, -0.03754, 0.0]], [8.0, [-0.00035, -0.03754, 0.0]]];
const K1 = [[0.0, [0.00083, -0.03861, 0.0]], [1.3333, [0.00083, -0.03861, 0.0]], [2.6667, [0.00083, -0.03861, 0.0]], [4.0, [0.00083, -0.03861, 0.0]], [5.3333, [0.00083, -0.03861, 0.0]], [6.6667, [0.00083, -0.03861, 0.0]], [8.0, [0.00083, -0.03861, 0.0]]];
export default { ...addHandOffset(addHandOffset(base, 'lfxOffL', 'left', 'wrist', K0), 'lfxOffR', 'right', 'wrist', K1), id: 'quadriceps-C-lfx1', revisionOf: 'quadriceps-C-r2' };
