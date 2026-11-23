// lats-B-lfx1 (legacy-fix r2 batch 4, 2026-11-23, codex/legacy-fix-r2-b4): built on lats-B-r5.js (unchanged file).
// Rule hub (tools/legacy-fix-r2/b2/grip-rules.mjs): recipe hands fixed-grasp/fixed-grasp with a dHandle on each side already install the
// hub's accepted fixed fist with the frozen D-handle rigid in it, but V5 drew its own open hand pressed on the handle.
// v5.hubGraspHands ["left","right"] (V5 shows that fist in the V5 look). Pose, timeline, props, camera unchanged.
import base from './lats-B-r5.js';
export default { ...base, id: 'lats-B-lfx1', revisionOf: base.id, v5: {"hubGraspHands":["left","right"]} };
