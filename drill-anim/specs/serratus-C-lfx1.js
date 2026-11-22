// serratus-C-lfx1 (legacy-fix r2 batch 2, 2026-11-23, codex/legacy-fix-r2-b2): built on serratus-C-r2.js (unchanged file).
// Rule hub (tools/legacy-fix-r2/b2/grip-rules.mjs): recipe hands bar-grasp/bar-grasp already install the hub's accepted fixed fist with the
// implement rigid in it, but V5 drew its own open hand. v5.hubGraspHands ["left","right"] (V5 shows that fist in the V5 look);
// v5.scapulaShift true (the source translates the shoulders, plain V5 copies rotations only, so the fist would sit off the implement).
// Pose, timeline, props, camera unchanged.
import base from './serratus-C-r2.js';
export default { ...base, id: 'serratus-C-lfx1', revisionOf: base.id, v5: {"scapulaShift":true,"hubGraspHands":["left","right"]} };
