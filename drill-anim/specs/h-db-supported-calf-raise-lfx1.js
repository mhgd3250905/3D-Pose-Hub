// h-db-supported-calf-raise-lfx1 (legacy-fix r2 batch 2, 2026-11-23, codex/legacy-fix-r2-b2): built on h-db-supported-calf-raise-kn1.js (unchanged file).
// Rule grip1 (tools/legacy-fix-r2/b2/grip-rules.mjs): one native hand holds a dumbbell (the hub fixed fist is two-hand only), V5 drew its
// open hand round the handle. v5.grip right (V5 fingers and thumb wrapped once at install round a 32 mm handle on the hand bone +Z axis,
// centre -0.09564/-0.02992, thumb wrap -0.06 / lift 0.006, no V5 dumbbell) and the spec dumbbell (props[2]) re-aimed onto that channel:
// offset [-0.0987,-0.0336,0.0205] -> [-0.09564,-0.02992,0.0205], rot [[[0,-0.9858,-0.1679],97.609]] -> [[[0,1,0],-90]] (axis was 12.3 deg off +Z).
// Pose, timeline, other props, camera unchanged.
import base from './h-db-supported-calf-raise-kn1.js';
export default { ...base, id: 'h-db-supported-calf-raise-lfx1', revisionOf: base.id, v5: {"grip":{"side":"right","dumbbell":false,"cx":-0.09564,"cy":-0.02992,"r":0.016,"thumbXs":-0.06,"thumbLift":0.006}},
  props: base.props.map((p, i) => i === 2 ? { ...p, offset: [-0.09564,-0.02992,0.0205], rot: [[[0,1,0],-90]] } : p) };
