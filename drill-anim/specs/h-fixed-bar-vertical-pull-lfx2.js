// h-fixed-bar-vertical-pull-lfx2 (legacy-fix r2 batch 3b bar, 2026-11-23, codex/legacy-fix-r2-b3): built on h-fixed-bar-vertical-pull-rr7.js (unchanged file). Redo of the withdrawn b2 lfx1
// (hark-sk 11:45). v5.hubGraspHands ['left','right'] (the hub's accepted bar-grasp fist drawn in the V5 look) and, in the legacy-fix-r2
// recipe, fixedBarGrip.bars = the drawn pull-up bar (y 2.15, z 0.02, axis X) with the fists at x +-0.19 (= V5 shoulder joint x 0.188:
// shoulder-width grip) instead of the recovered +-0.33854. The fist holds the bar obliquely across the palm (shaft axis 60 deg from the
// finger axis): with the 68 cm grip the straight arms ran 21 deg outward and the wrist deviation read 47-50 deg (b2 ②); over the shoulders
// the forearms hang plumb (offline estimate ~30 deg) and the shoulder-to-bar distance is 33 mm shorter, so the hanging hands reach the bar.
// Pose, timeline, props, camera unchanged.
import base from './h-fixed-bar-vertical-pull-rr7.js';
export default { ...base, id: 'h-fixed-bar-vertical-pull-lfx2', revisionOf: base.id, v5: { ...(base.v5 || {}), hubGraspHands: ['left', 'right'] } };
