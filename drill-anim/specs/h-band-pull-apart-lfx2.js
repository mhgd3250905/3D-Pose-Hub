// h-band-pull-apart-lfx2 (legacy-fix r2 batch 4c, 2026-11-23, codex/legacy-fix-r2-b4c): built on h-band-pull-apart-r3.js (unchanged file).
// 1) Wrist-neutral hand aim. The source (h-band-pull-apart-r2 gripPose(side, fist, [s,0,0], [0,1,0])) aimed the hand bone's finger axis
//    back toward the body (left finger ~ (0.29, 0.36, -0.88) at every frame), so with the straight arm reaching forward the hand folded
//    back 115-150 deg onto the forearm and the band ran through the forearm (tools/legacy-fix-r2/b4b/RESULTS-b4b.md section 4). Here the
//    per-frame finger / normal tracks (left k6-k11, right k15-k20, absolute world vectors: the base finger / normal are 0) are rewritten:
//      finger = the source's own straight-arm direction armDir(side, 86, 12 + 56 * pull(t)) (home-anim.mjs; the wrist sits on that
//               line), so the hand continues the forearm (neutral wrist);
//      normal = world down made orthogonal to the finger: palm down (overhand), the fist's palm side closes on the band and the thumb
//               side points to the other hand, where the band runs.
//    Wrist tracks, kn1 pelvis / hand rise, elbow / upper-arm twist, timeline, camera unchanged: the pull-apart path is the same
//    (hub shoulder / elbow / wrist joints 0 mm change at every probed frame).
// 2) Band grip as lfx1 (tools/legacy-fix-r2/b4/bandgrip.mjs on the step-1 spec, inlined here so the action is one lfx file): V5 native
//    grip on left + right (v5.grip / v5.grip2: fingers and thumb wrapped once at install round a 32 mm channel on the hand bone +Z axis,
//    centre -0.09564 / -0.02992, thumb wrap -0.06 / lift 0.006, no V5 dumbbell), v5.scapulaShift true (the source translates the
//    shoulders); every band end on that hand bone moved by one (dx, dy) in the hand frame so the band runs through the channel:
//    left [-0.000198,0], right [0.000198,0]. Band leaves the channel straight toward the other hand (no --exit).
// Numbers: tools/legacy-fix-r2/b4c/RESULTS-b4c.md.
import base from './h-band-pull-apart-r3.js';
import { armDir } from '../lib/home-anim.mjs';
const s = structuredClone(base);
const T = s.timeline.tracks, K = { left: [['k6', 'k7', 'k8'], ['k9', 'k10', 'k11']], right: [['k15', 'k16', 'k17'], ['k18', 'k19', 'k20']] };
const unit = v => { const n = Math.hypot(...v); return v.map(x => x / n); };
for (const side of ['left', 'right']) {
  const [fk, nk] = K[side];
  T.pull.forEach(([t, p], i) => {
    const f = unit(armDir(side, 86, 12 + 56 * p)), d = -f[1], n = unit([-d * f[0], -1 - d * f[1], -d * f[2]]);
    for (let j = 0; j < 3; j++) {
      if (T[fk[j]][i][0] !== t || T[nk[j]][i][0] !== t) throw Error('track times differ');
      T[fk[j]][i][1] = +f[j].toFixed(5); T[nk[j]][i][1] = +n[j].toFixed(5);
    }
  });
}
const D = {"left":[-0.000198,0],"right":[0.000198,0]};
const mv = e => (e && typeof e === 'object' && !Array.isArray(e) && typeof e.bone === 'string' && D[e.bone.replace(/Hand$/, '')] && /Hand$/.test(e.bone))
  ? { ...e, offset: [+(e.offset[0] + D[e.bone.replace(/Hand$/, '')][0]).toFixed(6), +(e.offset[1] + D[e.bone.replace(/Hand$/, '')][1]).toFixed(6), e.offset[2]] } : e;
export default { ...s, id: 'h-band-pull-apart-lfx2', revisionOf: base.id, v5: {"scapulaShift":true,"grip":{"side":"left","dumbbell":false,"cx":-0.09564,"cy":-0.02992,"r":0.016,"thumbXs":-0.06,"thumbLift":0.006},"grip2":{"side":"right","dumbbell":false,"cx":-0.09564,"cy":-0.02992,"r":0.016,"thumbXs":-0.06,"thumbLift":0.006}},
  props: s.props.map(p => p.type === 'band' ? { ...p, from: mv(p.from), to: mv(p.to) } : p) };
