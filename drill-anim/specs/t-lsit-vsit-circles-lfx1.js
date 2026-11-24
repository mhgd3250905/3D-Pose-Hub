// t-lsit-vsit-circles-lfx1 (legacy-fix r2 batch 3a, 2026-11-23, codex/legacy-fix-r2-b3): built on t-lsit-vsit-circles-r6.js (unchanged). The source depresses both shoulders
// 60 mm (pose.base.shoulders.shift [0,-0.06,0]) so the straight arms reach the floor; plain V5 copies bone rotations only, so the V5
// hands hung 57 mm above the floor for the whole loop (audit r2: hands / hips / thighs 58-73 mm up). v5.scapulaShift copies the
// shoulder translation (same opt-in as the 2a hub-grip actions); pose, timeline, props, camera unchanged.
import base from './t-lsit-vsit-circles-r6.js';
export default { ...base, id: 't-lsit-vsit-circles-lfx1', revisionOf: base.id, v5: { ...(base.v5 || {}), scapulaShift: true } };
