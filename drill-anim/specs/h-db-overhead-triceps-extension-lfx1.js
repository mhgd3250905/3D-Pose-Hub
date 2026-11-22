// h-db-overhead-triceps-extension-lfx1 (legacy-fix r2 batch 2, 2026-11-23, codex/legacy-fix-r2-b2): built on h-db-overhead-triceps-extension-r5-ht1-kn1.js (unchanged file).
// Rule hub (tools/legacy-fix-r2/b2/grip-rules.mjs): recipe hands dumbbell-grasp/dumbbell-grasp already install the hub's accepted fixed fist with the
// implement rigid in it, but V5 drew its own open hand. v5.hubGraspHands ["left","right"] (V5 shows that fist in the V5 look).
// Pose, timeline, props, camera unchanged.
import base from './h-db-overhead-triceps-extension-r5-ht1-kn1.js';
export default { ...base, id: 'h-db-overhead-triceps-extension-lfx1', revisionOf: base.id, v5: {"hubGraspHands":["left","right"]} };
