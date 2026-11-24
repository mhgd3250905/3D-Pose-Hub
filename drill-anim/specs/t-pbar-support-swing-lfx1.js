// t-pbar-support-swing-lfx1 (legacy-fix r2 batch 2 item 2a, 2026-11-23, codex/legacy-fix-r2-b2): built on t-pbar-support-swing (unchanged file).
// b1 probe: both hub bar-grasp fists 4.2 mm inside the 40 mm dip bars on every frame (fist baked round 32 mm). hark-sk 2026-11-23 03:49: may
// change the bar to 32 mm like abs-C. Change: drill-anim/lib/dipbar32-r1.mjs (bar r 0.02 -> 0.016, each wrist target 4 mm along its palm
// normal toward the bar = GN 0.039 -> 0.035, the abs-C lfx1 formula). Bars' axis / height / gap / length, swing, solver, camera unchanged.
import base from './t-pbar-support-swing.js';
import { dipbar32 } from '../lib/dipbar32-r1.mjs';
export default { ...dipbar32(base), id: 't-pbar-support-swing-lfx1', revisionOf: 't-pbar-support-swing' };
