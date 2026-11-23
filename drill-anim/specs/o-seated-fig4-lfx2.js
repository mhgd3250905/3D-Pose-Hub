// o-seated-fig4-lfx2 (legacy-fix r2 batch 3b round 2, 2026-11-23, codex/legacy-fix-r2-b3): built on o-seated-fig4-sc1-ft1.js (unchanged).
// The free right hand (in the air over the right leg) was bent back 86 deg at the wrist (legacy-audit-r2, 14/16 frames > 70; V5 probe
// 68-80 deg). lfx1 turned the hand 20 deg toward flexion (extension 40-52 deg) but its fingers then dipped 5-7 mm into the right thigh at
// the start / end of the rep. lfx2: 12 deg about the hand's own radial-ulnar axis (finger x normal): finger [-0.5, -0.4, 0.75] -> [-0.4492, -0.5868, 0.6737],
// normal [0, -1, 0] -> [0.3255, -0.8097, -0.4882] (the orthonormalised old pair turned), plus a constant 10 mm lift of the palm point (additive palmAt offset,
// world, lfx-offset-r1) so the fingertips clear the thigh. Pole, timing and the rest of the pose unchanged.
import base0 from './o-seated-fig4-sc1-ft1.js';
import { addHandOffset } from '../lib/lfx-offset-r1.mjs';
const s = structuredClone(base0);
s.pose.base.hands.right.finger = [-0.4492, -0.5868, 0.6737];
s.pose.base.hands.right.normal = [0.3255, -0.8097, -0.4882];
const K = [[0, [0, 0.01, 0]], [8, [0, 0.01, 0]]];
export default { ...addHandOffset(s, 'lfxOffR', 'right', 'palmAt', K), id: 'o-seated-fig4-lfx2', revisionOf: base0.id };
