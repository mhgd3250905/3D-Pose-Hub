// h-chair-step-up-lfx1 (legacy-fix r2 batch 3b, 2026-11-23, codex/legacy-fix-r2-b3): built on h-chair-step-up-r2-sc1-kn1.js (unchanged file).
// Hands on the hips (叉腰) did not touch: palms 30-32 mm off the pelvis / waist (legacy-audit-r2). Per-hand additive palmAt offset (hips frame,
// lfx-offset-r1) from the 6-frame V5 mesh probe: each palm moves onto the nearer of pelvis / torso, 2 mm off the skin. Pose otherwise unchanged.
import base from './h-chair-step-up-r2-sc1-kn1.js';
import { addHandOffset } from '../lib/lfx-offset-r1.mjs';
const K0 = [[0.0, [-0.02738, 0.00301, 0.00362]], [1.3333, [-0.02738, 0.00301, 0.00362]], [2.6667, [-0.02738, 0.00302, 0.00361]], [4.0, [-0.02738, 0.00301, 0.00362]], [5.3333, [-0.02738, 0.00301, 0.00362]], [6.6667, [-0.02738, 0.00302, 0.00361]], [8.0, [-0.02738, 0.00301, 0.00362]]];
const K1 = [[0.0, [0.02797, -0.00089, 0.00251]], [1.3333, [0.02797, -0.00089, 0.00251]], [2.6667, [0.02797, -0.0009, 0.00252]], [4.0, [0.02797, -0.00089, 0.00251]], [5.3333, [0.02797, -0.00089, 0.00251]], [6.6667, [0.02797, -0.0009, 0.00252]], [8.0, [0.02797, -0.00089, 0.00251]]];
export default { ...addHandOffset(addHandOffset(base, 'lfxOffL', 'left', 'palmAt', K0), 'lfxOffR', 'right', 'palmAt', K1), id: 'h-chair-step-up-lfx1', revisionOf: 'h-chair-step-up-r2-sc1-kn1' };
