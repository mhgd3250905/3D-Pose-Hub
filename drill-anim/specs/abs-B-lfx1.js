// abs-B-lfx1 (legacy-fix r2 batch 1, 2026-11-23, codex/legacy-fix-r2): built on abs-B (unchanged file). The recipe holds the parallettes with
// bar-grasp (the hub's accepted fixed grasp fist, baked lib/grip.mjs grip round the 32 mm bar), but V5 drew its own open hand on both sides,
// so the bars looked as if they floated next to flat hands. Change: v5.hubGraspHands ['left', 'right'] (tools/v5/runtime/v5-hub.js, opt-in,
// Thomas supplement r3; 开哥「单杠双杠应该用我们专门的抓握手模」): V5 shows the hub fist in the V5 look on both hands, the palm wrapped round
// the bar. Pose, timeline, props, camera unchanged.
// Fix round 1 (same day): the source presses the shoulders down 3 cm the whole loop (abs-B.js shoulders.shift [0, -0.03, 0], hub scapula translation);
// plain V5 copies rotations only, so its shoulders stayed 3 cm high and the hands (and the hub fist rigid with them) sat ~3 cm off the bar
// (probe: fist 15-20 mm into the bar, V5 vs hub joint error 30 mm). Change: v5.scapulaShift true (tools/v5/runtime/v5-hub.js, opt-in; same pair as
// t-pbar-support-swing): V5 scapula pivots follow the hub's, the arms follow by FK, the fists land on the bars.
import base from './abs-B.js';
export default { ...base, id: 'abs-B-lfx1', revisionOf: 'abs-B', v5: { ...(base.v5 || {}), scapulaShift: true, hubGraspHands: ['left', 'right'] } };
