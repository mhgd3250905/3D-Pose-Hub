// t-9090-hip-switch-planted 90/90 左右换髋（双脚不动） (90/90 hip switch, feet planted) · Flare 练前热身（开哥实战版）r1 (2026-11-25,
// branch codex/flare-warmup-r1). Standard: tools/flare-warmup-r1/standards/t-9090-hip-switch-planted.md.
// 开哥定稿：坐地，双腿 90/90。双脚着地不动，双膝同时倒向另一侧换成反向 90/90，一左一右算 1 次，共 10 次。上身直立，手可撑后方地面。
// Candidate ALTERNATIVE to the live s-9090 (90/90 坐姿换髋, legacy-fix r1 s-9090-lfx1, 开哥 2026-11-21 选定). Same motion source, timing,
// trunk and arms as drill-anim/specs/s-9090-lfx1.js (unchanged file, imported); two changes measured on V5 in the sandbox
// (tools/flare-warmup-r1/standards/t-9090-hip-switch-planted.md):
//  - feet planted: s-9090-lfx1 slides each ankle over the mat by up to 79 mm (x) / 65 mm (z) during the switch (feet_*_at tracks);
//    here each ankle stays on one spot (the middle of its s-9090 range), the foot only pivots / rolls there (heading, pitch, roll
//    tracks unchanged: outer edge down in front, inner edge down behind, as the legs turn over);
//  - seated on the mat: at the 90/90 holds the s-9090-lfx1 buttocks / backs of the thighs hover 15-29 mm and both shins ~35 mm over
//    the mat (V5 skin), so the pelvis height track is lowered (SEAT_DY) and the knees are turned down onto the mat (POLE_DY).
//  - trunk upright: thorax 3 deg back all through the switch (s-9090-lfx1: 13 deg at the holds, 23 deg mid-switch), see LEAN.
// Arms: forward at chest height as s-9090-lfx1 (sitting tall). 开哥's 「手可撑后方地面」 is optional; on V5 palms behind the hips cost a
// 25-30 deg lean back (arms too short, measured on t-9090-back-knee-lift r1), which breaks 「上身直立」, so the hands stay forward.
import base from './s-9090-lfx1.js';
const s = structuredClone(base);
s.id = 't-9090-hip-switch-planted'; s.revisionOf = base.id;
s.name = '90/90 左右换髋（双脚不动）'; s.nameEn = '90/90 Hip Switch (Feet Planted)';
const FEET = { left: [0.3885, 0.3495], right: [-0.3885, 0.3495] };   // ankle (x, z) = middle of the s-9090-lfx1 at-track ranges
for (const side of ['left', 'right']) {
  for (const i of [0, 1]) { const k = `feet_${side}_at_${i}`; delete s.timeline.tracks[k]; delete s.pose.deltas[k]; }
  s.pose.base.feet[side].at = FEET[side];
}
const SEAT_DY = -0.008;                      // pelvis height track offset (m)
s.timeline.tracks.pelvis_1 = s.timeline.tracks.pelvis_1.map(([t, v, e]) => [t, +(v + SEAT_DY).toFixed(5), e]);
// shins on the mat: at the holds both s-9090-lfx1 shins hover ~35 mm over the mat (front shin's outer side, back knee's inner side);
// the knee pole heights (feet_*_pole_1, world y) are lowered by POLE_DY so each knee turns down about its hip -> ankle line
const POLE_DY = -0.034;
for (const side of ['left', 'right']) { const k = `feet_${side}_pole_1`; s.timeline.tracks[k] = s.timeline.tracks[k].map(([t, v, e]) => [t, +(v + POLE_DY).toFixed(5), e]); }
// upright trunk (开哥「上身直立」): in s-9090-lfx1 the thorax sits 12.9 deg back at the holds and 23 deg back mid-switch (pelvis tipped
// back 15 deg by hips_rot_0_1 + chest lean chest_body_1_1). The chest orientation there is R_Y(yaw) R_X(chest_body_1_1 + hips_rot_0_1),
// so chest_body_1_1 = -hips_rot_0_1 - LEAN keeps the thorax LEAN deg back all through the switch.
const LEAN = 3;
{ const H = s.timeline.tracks.hips_rot_0_1, C = s.timeline.tracks.chest_body_1_1;
  if (H.length !== C.length || H.some(([t], i) => Math.abs(t - C[i][0]) > 1e-6)) throw Error('hips_rot_0_1 / chest_body_1_1 keys differ');
  s.timeline.tracks.chest_body_1_1 = H.map(([t, v, e]) => [t, +(-v - LEAN).toFixed(4), e]); }
s.flareWarmup = { version: 'r1', status: 'draft-awaiting-user-review', alternativeTo: 's-9090', reviewed: false, releaseEligible: false };
export default s;
