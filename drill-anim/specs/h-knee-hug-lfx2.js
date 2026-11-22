// h-knee-hug-lfx2 (legacy-fix r2 batch 2 item 2b, 2026-11-23, codex/legacy-fix-r2-b2): built on h-knee-hug-lfx1 (unchanged file; v5r2.hands
// 'hook' fingers on both hands, render-masters-v5r2, crotch patch r2 by its default). lfx1 sandbox probe2 + measure: the hugging hands sat in
// the legs (palm 8-10 mm into the thigh at the hug frames; the hooked fingers 8-11 mm into the shin, 30 mm at the hug frames).
// Change: one additive palmAt offset per hand (drill-anim/lib/lfx-offset-r1.mjs, hips frame, sampled every 40 frames, linear, loop closed)
// from tools/legacy-fix-r2/b2/offset.py on the lfx1 dump: each hand moved out along the shin normal to 2 mm clear of the shin.
// Pose, fingers, props, timeline, camera unchanged.
import base from './h-knee-hug-lfx1.js';
import { addHandOffset } from '../lib/lfx-offset-r1.mjs';
const KL = [[0.0, [0.00991, -0.01362, 0.02715]], [1.3333, [0.00777, -0.00545, 0.00895]], [2.6667, [0.00581, -0.00421, 0.00661]], [4.0, [0.00989, -0.0136, 0.02709]], [5.3333, [0.00775, -0.00543, 0.00893]], [6.6667, [0.00581, -0.00421, 0.00661]], [8, [0.00991, -0.01362, 0.02715]]];
const KR = [[0.0, [-0.01133, -0.0141, 0.02629]], [1.3333, [-0.00941, -0.00489, 0.00831]], [2.6667, [-0.00673, -0.0039, 0.00719]], [4.0, [-0.01135, -0.01412, 0.02634]], [5.3333, [-0.00938, -0.00487, 0.00829]], [6.6667, [-0.00673, -0.0039, 0.00719]], [8, [-0.01133, -0.0141, 0.02629]]];
export default { ...addHandOffset(addHandOffset(base, 'lfxHugL', 'left', 'palmAt', KL), 'lfxHugR', 'right', 'palmAt', KR), id: 'h-knee-hug-lfx2', revisionOf: 'h-knee-hug-lfx1' };
