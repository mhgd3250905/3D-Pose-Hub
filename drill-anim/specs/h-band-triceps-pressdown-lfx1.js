// h-band-triceps-pressdown-lfx1 (legacy-fix r2 batch 2, 2026-11-23, codex/legacy-fix-r2-b2): built on h-band-triceps-pressdown-r2.js (unchanged file).
// Rule hub (tools/legacy-fix-r2/b2/grip-rules.mjs): recipe hands fixed-grasp/fixed-grasp already install the hub's accepted fixed fist with the
// implement rigid in it, but V5 drew its own open hand. v5.hubGraspHands ["right"] (V5 shows that fist in the V5 look).
// Pose, timeline, props, camera unchanged.
import base from './h-band-triceps-pressdown-r2.js';
export default { ...base, id: 'h-band-triceps-pressdown-lfx1', revisionOf: base.id, v5: {"hubGraspHands":["right"]} };
