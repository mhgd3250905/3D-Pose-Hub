// t-frog-stand-lfx1 (legacy-fix r2 batch 3a, 2026-11-23, codex/legacy-fix-r2-b3): built on t-frog-stand.js (unchanged file).
// Audit r2: both feet everted ~27 deg while the forefoot is planted before the jump (probe2 + lfx-b3 foot.py: roll -26.8..-27.5 on the
// 7 planted frames, -32.4 in the air; toes on the floor, ankle tipped outward). Change: one extra world rotation appended to each foot's
// rot chain (engine footPose: rot = world rotations applied after the hips carry, so it turns the foot about its ankle): INV deg of
// inversion about the mean planted ankle->toe direction (L [0.5631, -0.7503, 0.3464], R mirrored), on every frame (the roll is constant
// through the loop). Ankle targets, knees, hands, timeline and camera unchanged.
import base from './t-frog-stand.js';
const INV = 17;
const s = structuredClone(base);
s.pose.base.feet.left.rot.push([[0.5631, -0.7503, 0.3464], -INV]);
s.pose.base.feet.right.rot.push([[-0.5631, -0.7503, 0.3464], INV]);
export default { ...s, id: 't-frog-stand-lfx1', revisionOf: base.id };
