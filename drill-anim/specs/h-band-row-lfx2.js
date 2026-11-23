// h-band-row-lfx2 (legacy-fix r2 batch 4, 2026-11-23, codex/legacy-fix-r2-b4): built on h-band-row.js (unchanged file).
// Band / towel grip (tools/legacy-fix-r2/b4/bandgrip.mjs): the recipe hands are fixed-grasp but V5 drew the open hand round the band.
// V5 native grip on left + right (v5.grip / v5.grip2: fingers and thumb wrapped once at install round a 32 mm channel on the hand
// bone +Z axis, centre -0.09564 / -0.02992, thumb wrap -0.06 / lift 0.006, no V5 dumbbell), v5.scapulaShift true (the source translates the shoulders);
// every band end on that hand bone moved by one (dx, dy) in the hand frame so the band runs through the channel: left [-0.000198,0], right [0.000198,0].
// --exit -0.058: each single hand end of a band is split into an inner piece along the channel (centre -> z -0.058) and the outer piece from there,
// so the band leaves the fist at its little-finger end instead of through the fingers.
// Pose, timeline, other props, camera unchanged.
import base from './h-band-row.js';
const D = {"left":[-0.000198,0],"right":[0.000198,0]};
const mv = e => (e && typeof e === 'object' && !Array.isArray(e) && typeof e.bone === 'string' && D[e.bone.replace(/Hand$/, '')] && /Hand$/.test(e.bone))
  ? { ...e, offset: [+(e.offset[0] + D[e.bone.replace(/Hand$/, '')][0]).toFixed(6), +(e.offset[1] + D[e.bone.replace(/Hand$/, '')][1]).toFixed(6), e.offset[2]] } : e;
const Z = -0.058, isH = e => e && typeof e === 'object' && !Array.isArray(e) && typeof e.bone === 'string' && /Hand$/.test(e.bone) && D[e.bone.replace(/Hand$/, '')];
const atZ = e => ({ ...e, offset: [e.offset[0], e.offset[1], Z] });
// split: [hand end -> other] becomes [hand end -> hand end at Z] + [hand end at Z -> other]; a segment with both ends on hands splits at both
const split = p => { const f = mv(p.from), t = mv(p.to), out = [];
  if (isH(p.from)) out.push({ ...p, from: f, to: atZ(f) });
  out.push({ ...p, from: isH(p.from) ? atZ(f) : f, to: isH(p.to) ? atZ(t) : t });
  if (isH(p.to)) out.push({ ...p, from: atZ(t), to: t });
  return out; };
export default { ...base, id: 'h-band-row-lfx2', revisionOf: base.id, v5: {"scapulaShift":true,"grip":{"side":"left","dumbbell":false,"cx":-0.09564,"cy":-0.02992,"r":0.016,"thumbXs":-0.06,"thumbLift":0.006},"grip2":{"side":"right","dumbbell":false,"cx":-0.09564,"cy":-0.02992,"r":0.016,"thumbXs":-0.06,"thumbLift":0.006}},
  props: base.props.flatMap(p => p.type === 'band' ? split(p) : [p]) };
