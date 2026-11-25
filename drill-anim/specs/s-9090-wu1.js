// s-9090-wu1 90/90 坐姿换髋 (s-9090) · Flare 练前热身 r1 (2026-11-25, branch codex/flare-warmup-r1): s-9090 itself corrected to the
// planted version 开哥 approved for the warm-up (双脚全程不动、坐实在垫上、上身直立). Same id (s-9090), same text
// (catalog/production/legacy-fix-r1/text/s-9090.json, unchanged: 脚跟压稳 / 上身坐直、双手前伸 / 两边都落成 90/90) and the same dose
// (8 s = one left+right rep: per side go 2.2 s + hold 1.8 s; defaultDose 2 x 6, doseRange as published).
// Motion = drill-anim/specs/t-9090-hip-switch-planted.js (the candidate built and checked on V5 in this branch), applied here
// self-contained on s-9090-lfx1 (both files unchanged) so s-9090 does not depend on the candidate id:
//  - feet planted: the s-9090-lfx1 ankle slide (up to 79 mm x / 65 mm z, feet_*_at tracks) is removed; each ankle stays on the middle of
//    its s-9090 range, the foot only pivots / rolls there (heading, pitch, roll tracks unchanged);
//  - seated on the mat: pelvis height track -8 mm (SEAT_DY) and knee pole heights -34 mm (POLE_DY), so the buttocks / backs of the
//    thighs and the shins rest on the mat at the 90/90 holds (s-9090-lfx1: 15-29 mm / ~35 mm over the mat);
//  - trunk upright: chest_body_1_1 = -hips_rot_0_1 - LEAN keeps the thorax 3 deg back all through the switch (s-9090-lfx1: 13 / 23 deg);
//  - arms forward at chest height as s-9090-lfx1 (the text says arms forward, don't lean back on the hands).
// Standard: tools/flare-warmup-r1/standards/s-9090.json (+ .md); legacy audit: tools/legacy-fix-r1/standards/s-9090.json.
import base from './s-9090-lfx1.js';
const s = structuredClone(base);
s.id = 's-9090-wu1'; s.revisionOf = base.id;
s.name = '90/90 坐姿换髋'; s.nameEn = '90/90 Hip Switch';
const FEET = { left: [0.3885, 0.3495], right: [-0.3885, 0.3495] };   // ankle (x, z) = middle of the s-9090-lfx1 at-track ranges
for (const side of ['left', 'right']) {
  for (const i of [0, 1]) { const k = `feet_${side}_at_${i}`; delete s.timeline.tracks[k]; delete s.pose.deltas[k]; }
  s.pose.base.feet[side].at = FEET[side];
}
const SEAT_DY = -0.008;                      // pelvis height track offset (m)
s.timeline.tracks.pelvis_1 = s.timeline.tracks.pelvis_1.map(([t, v, e]) => [t, +(v + SEAT_DY).toFixed(5), e]);
const POLE_DY = -0.034;                      // knee pole heights (feet_*_pole_1, world y): knees turn down onto the mat at the holds
for (const side of ['left', 'right']) { const k = `feet_${side}_pole_1`; s.timeline.tracks[k] = s.timeline.tracks[k].map(([t, v, e]) => [t, +(v + POLE_DY).toFixed(5), e]); }
// chest orientation = R_Y(yaw) R_X(chest_body_1_1 + hips_rot_0_1) -> chest_body_1_1 = -hips_rot_0_1 - LEAN keeps the thorax LEAN deg back
const LEAN = 3;
{ const H = s.timeline.tracks.hips_rot_0_1, C = s.timeline.tracks.chest_body_1_1;
  if (H.length !== C.length || H.some(([t], i) => Math.abs(t - C[i][0]) > 1e-6)) throw Error('hips_rot_0_1 / chest_body_1_1 keys differ');
  s.timeline.tracks.chest_body_1_1 = H.map(([t, v, e]) => [t, +(-v - LEAN).toFixed(4), e]); }
s.flareWarmup = { version: 'r1', change: 's-9090 planted (feet still, seated, upright)', status: 'sample-awaiting-user-review', reviewed: false, releaseEligible: false };
export default s;
