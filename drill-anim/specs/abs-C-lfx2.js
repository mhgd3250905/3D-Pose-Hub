// abs-C-lfx2 (legacy-fix r2 batch 2 item abs-C, 2026-11-23, codex/legacy-fix-r2-b2): built on abs-C-lfx1.js (unchanged file).
// Probe (probe2 + measure.py, V5 + crotchfix r2) of lfx1: both hub fists on the 32 mm dip bars (gap 0, pen 0) with the wrist bent 31 deg
// to the side (deviation) on every frame, extension 9 deg. Cause: the bar crosses the hub fist diagonally (its channel axis is tilted in
// the hand, so the knuckle line climbs ~28 deg up the bar), and the forearm stood plumb over the wrist in the bar's vertical plane
// (elbow 8 mm in front of the wrist), so all of that diagonal showed up as deviation.
// Change: both world-pinned wrist targets slid DZ forward ALONG the bar (+Z = the bar axis = the facing direction). The fist channel stays
// on the bar axis (same bar, same height / gap / radius, same GN), only the grip point moves; with the shoulders where they were the
// forearms now lean back from the hands, which takes the diagonal out of the wrist. Legs, trunk path, timeline, camera unchanged.
// NOTE: the bar-grasp recipe's fixedBarGrip (tools/action-completion-v3-r2/fixed-bar-grip-r1.mjs) re-places both wrists from its own bar
// points, so the lfx2 recipe moves those grip points the same DZ (bars.<side>.bar z 0 -> DZ); the wrist here only keeps the spec consistent.
import base from './abs-C-lfx1.js';
const DZ = 0.06;
const mv = h => ({ ...h, wrist: [h.wrist[0], h.wrist[1], +(h.wrist[2] + DZ).toFixed(6)] });
const H = base.pose.base.hands;
for (const d of Object.values(base.pose.deltas || {})) if (d?.hands) throw Error('abs-C-lfx2: hand deltas present');
export default { ...base, id: 'abs-C-lfx2', revisionOf: 'abs-C-lfx1',
  pose: { ...base.pose, base: { ...base.pose.base, hands: { left: mv(H.left), right: mv(H.right) } } } };
