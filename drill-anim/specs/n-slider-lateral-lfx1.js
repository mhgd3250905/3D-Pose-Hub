// n-slider-lateral-lfx1 (legacy-fix r2 batch 3b, 2026-11-23, codex/legacy-fix-r2-b3): built on n-slider-lateral-kn1.js (unchanged file).
// Palms together at the chest (两手胸前合十) were 60 mm apart (legacy-audit-r2 ~60 mm). Additive palmAt offsets (chest frame, lfx-offset-r1)
// from the 6-frame V5 mesh probe: each hand covers half of the gap toward the other hand's nearest point, so the palms meet 2 mm apart in
// the middle. Pose otherwise unchanged.
import base from './n-slider-lateral-kn1.js';
import { addHandOffset } from '../lib/lfx-offset-r1.mjs';
const K0 = [[0.0, [-0.02915, 0.00017, 3e-05]], [1.3333, [-0.02915, 0.00017, 3e-05]], [2.6667, [-0.02915, 0.00017, 3e-05]], [4.0, [-0.02915, 0.00017, 3e-05]], [5.3333, [-0.02915, 0.00017, 3e-05]], [6.6667, [-0.02915, 0.00017, 3e-05]], [8.0, [-0.02915, 0.00017, 3e-05]]];
const K1 = [[0.0, [0.02915, -0.00017, -3e-05]], [1.3333, [0.02915, -0.00017, -3e-05]], [2.6667, [0.02915, -0.00017, -3e-05]], [4.0, [0.02915, -0.00017, -3e-05]], [5.3333, [0.02915, -0.00017, -3e-05]], [6.6667, [0.02915, -0.00017, -3e-05]], [8.0, [0.02915, -0.00017, -3e-05]]];
export default { ...addHandOffset(addHandOffset(base, 'lfxOffL', 'left', 'palmAt', K0), 'lfxOffR', 'right', 'palmAt', K1), id: 'n-slider-lateral-lfx1', revisionOf: 'n-slider-lateral-kn1' };
