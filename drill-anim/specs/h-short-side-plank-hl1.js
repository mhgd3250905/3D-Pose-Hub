// h-short-side-plank-hl1 (fix-r1, 2026-12-05, qua/fix-r1): built on h-short-side-plank-lfx1 (the r2-v44 render spec, unchanged file).
// Highlight only. lfx1 lit the obliques on the left side alone; the left side is the floor side in this pose (left forearm/knee down,
// pelvis lateral axis points at the floor), so from the front camera the lit area is the underside of the waist and barely shows
// (audit-r1 flag "预览帧几乎看不到侧腰高亮"). The text (v3-text activeMuscles obliques + abs) and the hold work both flanks plus the
// front of the trunk, so the highlight is now obliques + abs on both sides. Pose, supports, timing (8 s hold) and camera unchanged.
import base from './h-short-side-plank-lfx1.js';
const s = structuredClone(base);
s.id = 'h-short-side-plank-hl1';
s.highlight = { ...s.highlight, groups: ['obliques', 'abs'], side: 'both' };
export default s;
