// abs-C-lfx1 (legacy-fix r2 batch 1, 2026-11-23, codex/legacy-fix-r2): built on abs-C-r2 (unchanged file). The recipe holds the dip bars with
// bar-grasp (the hub's accepted fixed grasp fist), but V5 drew its own open hand on both sides, so the bars looked as if they floated next to
// flat hands. Change: v5.hubGraspHands ['left', 'right'] (tools/v5/runtime/v5-hub.js, opt-in, Thomas supplement r3, same as t-pbar-support-swing
// on the same dip bars): V5 shows the hub fist in the V5 look on both hands, the palm wrapped round the bar. Pose, timeline, props, camera unchanged.
// Fix round 1 (same day): the source presses the shoulders down 3 cm the whole loop (abs-C-r2.js shoulders.shift [0, -0.03, 0], hub scapula translation);
// plain V5 copies rotations only, so its shoulders stayed 3 cm high and the hands (and the hub fist rigid with them) sat ~3 cm off the bar
// (probe: fist 15-20 mm into the bar, V5 vs hub joint error 30 mm). Change: v5.scapulaShift true (tools/v5/runtime/v5-hub.js, opt-in; same pair as
// t-pbar-support-swing): V5 scapula pivots follow the hub's, the arms follow by FK, the fists land on the bars.
// Fix round 2 (same day): with the fists on the bars the probe still found them 4.2 mm inside the bar on every frame: the hub fist is baked
// round the 32 mm bar (lib/grip.mjs), these dip bars are 40 mm (r 0.02), so the bar shows through the fingers. Change: bar radius
// 0.02 -> 0.016 (32 mm, the parallette bar of abs-B / triceps-B) and the wrist target 4 mm closer to the bar (GN 0.039 -> 0.035, the
// abs-C-r2 formula GN = 0.035 + (BR - 0.016) with the new BR), so the fist channel and the bar coincide. Bar axis, height, gap, length,
// timeline, legs, camera unchanged. (t-pbar-support-swing keeps its 40 mm bars.)
import base from './abs-C-r2.js';
const BX = 0.25, BH = 1.15, BR = 0.016;
const A = 65 * Math.PI / 180, GF = 0.148, GN = 0.035 + (BR - 0.016);
const fdir = sg => [sg * Math.cos(A), -Math.sin(A), 0], ndir = sg => [-sg * Math.sin(A), -Math.cos(A), 0];
const wristAt = sg => { const f = fdir(sg), n = ndir(sg); return [sg * BX - f[0] * GF - n[0] * GN, BH - f[1] * GF - n[1] * GN, 0]; };
const hand = sg => ({ ...base.pose.base.hands[sg < 0 ? 'right' : 'left'], wrist: wristAt(sg) });
export default { ...base, id: 'abs-C-lfx1', revisionOf: 'abs-C-r2',
  pose: { ...base.pose, base: { ...base.pose.base, hands: { right: hand(-1), left: hand(1) } } },
  props: base.props.map(p => p.type === 'dipBars' ? { ...p, r: BR } : p),
  v5: { ...(base.v5 || {}), scapulaShift: true, hubGraspHands: ['left', 'right'] } };
