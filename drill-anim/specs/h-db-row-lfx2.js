// h-db-row-lfx2 (legacy-fix r2 batch 2 item 2c, 2026-11-23, codex/legacy-fix-r2-b2): built on h-db-row-lfx1 (grip1 rule on the dumbbell hand;
// unchanged file). Live problem (probe2 + measure.py, V5 + crotchfix r2): the left (chair) hand floated 85 mm above the seat with the wrist bent
// back 85 deg on every frame. Cause: after the kn1 leg rescale the left shoulder sits at 1.04 m and the arm is fully straight (shoulder -> wrist
// 0.485 m = upper arm + forearm), so the 0.44 m seat (palm target 0.456) was out of reach and the hub left the hand hanging.
// Change: torso hinged a bit further (hips rot 68 -> 78 deg about +X, shoulders ~6.5 cm lower, a flatter back as in a bent-over row; legs,
// pelvis path, timeline and the right-arm row path in the chest frame unchanged), chair seat 0.44 -> 0.47 m (still a dining-chair height),
// and the palm target on the new seat (palm point 8 mm above it) 5 cm further forward (z 0.371 -> 0.42) so the forearm leans back from the
// hand (less wrist extension than a vertical forearm).
import base from './h-db-row-lfx1.js';
const HIP = 78, SEAT = 0.47;
const L = base.pose.base.hands.left;
export default { ...base, id: 'h-db-row-lfx2', revisionOf: 'h-db-row-lfx1',
  pose: { ...base.pose, base: { ...base.pose.base, hips: { ...base.pose.base.hips, rot: [[[1, 0, 0], HIP]] },
    hands: { ...base.pose.base.hands, left: { ...L, palmAt: [L.palmAt[0], SEAT + 0.008, 0.42] } } } },
  props: base.props.map(p => p.type === 'chair' ? { ...p, height: SEAT } : p) };
