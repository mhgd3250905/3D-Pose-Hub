// h-bent-knee-calf-raise-lfx1 (legacy-fix r2 batch 3b, 2026-11-23, codex/legacy-fix-r2-b3): built on h-bent-knee-calf-raise-rr7-kn1.js (unchanged file).
// Hands on the hips (叉腰) did not touch: palms 30-32 mm off the pelvis / waist (legacy-audit-r2). Per-hand additive palmAt offset (hips frame,
// lfx-offset-r1) from the 6-frame V5 mesh probe: each palm moves onto the nearer of pelvis / torso, 2 mm off the skin. Pose otherwise unchanged.
import base from './h-bent-knee-calf-raise-rr7-kn1.js';
import { addHandOffset } from '../lib/lfx-offset-r1.mjs';
const K0 = [[0.0, [-0.02798, 0.00272, -0.00476]], [1.3333, [-0.02797, 0.00272, -0.0048]], [2.6667, [-0.02797, 0.00273, -0.00482]], [4.0, [-0.02798, 0.00272, -0.00476]], [5.3333, [-0.02797, 0.00272, -0.0048]], [6.6667, [-0.02797, 0.00273, -0.00482]], [8.0, [-0.02798, 0.00272, -0.00476]]];
const K1 = [[0.0, [0.02818, 0.00314, -0.00741]], [1.3333, [0.02817, 0.00315, -0.00744]], [2.6667, [0.02817, 0.00315, -0.00746]], [4.0, [0.02818, 0.00314, -0.00741]], [5.3333, [0.02817, 0.00315, -0.00744]], [6.6667, [0.02817, 0.00315, -0.00746]], [8.0, [0.02818, 0.00314, -0.00741]]];
export default { ...addHandOffset(addHandOffset(base, 'lfxOffL', 'left', 'palmAt', K0), 'lfxOffR', 'right', 'palmAt', K1), id: 'h-bent-knee-calf-raise-lfx1', revisionOf: 'h-bent-knee-calf-raise-rr7-kn1' };
