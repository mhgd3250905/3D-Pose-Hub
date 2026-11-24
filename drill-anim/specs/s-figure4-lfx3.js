// s-figure4-lfx3 (legacy-fix r2 batch 2 item 2b round 2, 2026-11-23, codex/legacy-fix-r2-b2): built on s-figure4-lfx2 (unchanged file).
// lfx2: right hand on the left thigh 2.4 mm, but over the hold frames the left hand drifted to 14.6 mm off the thigh at f160 (4.6 at f120).
// Change: one additive palmAt offset on the left hand (world frame) from offset.py on the lfx2 dump, only on the hold frames f120 / f160
// (to 2 mm off the left thigh; zero elsewhere, where the hands rest on the mat). Everything else unchanged.
import base from './s-figure4-lfx2.js';
import { addHandOffset } from '../lib/lfx-offset-r1.mjs';
const KL = [[0.0, [0, 0, 0]], [1.3333, [0, 0, 0]], [2.6667, [0, 0, 0]], [4.0, [-0.00042, -0.00094, -0.00244]], [5.3333, [-0.0055, -0.0055, -0.00997]], [6.6667, [0, 0, 0]], [8, [0, 0, 0]]];
export default { ...addHandOffset(base, 'lfxOffL', 'left', 'palmAt', KL), id: 's-figure4-lfx3', revisionOf: 's-figure4-lfx2' };
