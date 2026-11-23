// h-band-pull-apart-lfx1 (legacy-fix r2 batch 4, 2026-11-23, codex/legacy-fix-r2-b4): built on h-band-pull-apart-r3.js (unchanged file).
// Band / towel grip (tools/legacy-fix-r2/b4/bandgrip.mjs): the recipe hands are fixed-grasp but V5 drew the open hand round the band.
// V5 native grip on left + right (v5.grip / v5.grip2: fingers and thumb wrapped once at install round a 32 mm channel on the hand
// bone +Z axis, centre -0.09564 / -0.02992, thumb wrap -0.06 / lift 0.006, no V5 dumbbell), v5.scapulaShift true (the source translates the shoulders);
// every band end on that hand bone moved by one (dx, dy) in the hand frame so the band runs through the channel: left [-0.000198,0], right [0.000198,0].
// Pose, timeline, other props, camera unchanged.
import base from './h-band-pull-apart-r3.js';
const D = {"left":[-0.000198,0],"right":[0.000198,0]};
const mv = e => (e && typeof e === 'object' && !Array.isArray(e) && typeof e.bone === 'string' && D[e.bone.replace(/Hand$/, '')] && /Hand$/.test(e.bone))
  ? { ...e, offset: [+(e.offset[0] + D[e.bone.replace(/Hand$/, '')][0]).toFixed(6), +(e.offset[1] + D[e.bone.replace(/Hand$/, '')][1]).toFixed(6), e.offset[2]] } : e;
export default { ...base, id: 'h-band-pull-apart-lfx1', revisionOf: base.id, v5: {"scapulaShift":true,"grip":{"side":"left","dumbbell":false,"cx":-0.09564,"cy":-0.02992,"r":0.016,"thumbXs":-0.06,"thumbLift":0.006},"grip2":{"side":"right","dumbbell":false,"cx":-0.09564,"cy":-0.02992,"r":0.016,"thumbXs":-0.06,"thumbLift":0.006}},
  props: base.props.map(p => p.type === 'band' ? { ...p, from: mv(p.from), to: mv(p.to) } : p) };
