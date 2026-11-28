// glute-max-A-straight-line 单腿臀桥（顶点一直线） (single-leg glute bridge, full hip extension at the top, free leg ~45 deg)
// · Flare 练前热身 r4 (2026-11-27, branch codex/flare-warmup-r4). Standard: tools/flare-warmup-r4/standards/glute-max-A-straight-line.md.
// 开哥 2026-11-27 22:00：仰卧，左腿屈膝踩地、脚跟靠近臀部，右腿伸直抬起（与地面约 45°），双手放体侧；脚跟蹬地顶髋到肩—髋—膝一直线，
// 顶点停 1 秒，控制放下；两侧骨盆水平；每侧 8 次；节奏有控制。
// Variant of glute-max-A (live spec glute-max-A-r4.js, imported, file unchanged). Sandbox V5 read-out of the live action
// (2026-11-27, stride 6): top thorax-hip-knee 174.5 deg in the sagittal plane (already ~ a straight line, kept), BUT the free right leg
// is at 7.5 deg above the floor at the bottom and 36.5 deg at the top (not held ~45 deg; at the start it nearly lies on the mat), and
// the V5 palms float 20-21 mm above the mat. So a NEW id (the original stays as it is), changes:
//   - the free right leg is held straight at ~45 deg above the floor through the whole rep: its ankle (hips frame, rest coordinates)
//     turns about the right hip (v3 rig rest joint) by 37.5 - 29 * lift(t) deg of hip flexion on an exact arc (per-frame tracks,
//     home-anim build); the foot turns with it (world Z axis, same angle). Knee stays straight (~176 deg, as the original);
//   - the palms are lowered onto the mat (hub fingertip clearance 25.3 -> 6.7 mm);
//   - tempo: 2 reps / 8 s, each 0.3 s rest, 1.2 s up, 1.0 s hold at the top, 1.3 s down, 0.2 s rest (controlled, no "pop");
//   - highlight glute-max on the planted (LEFT, driving) side only (the original lights both sides).
// Hip lift (29 deg), waist counter-bend, planted left foot, arms, head, camera: unchanged.
// Support side: the LEFT foot is planted, the LEFT glute drives (as glute-max-A). The App mirrors the clip for the other side.
import base from './glute-max-A-r4.js';
import { build, keys, r4 } from '../lib/home-anim.mjs';
import { rotAbout } from '../lib/ss-geo.mjs';
const DUR = 8, ALPHA = 29, LEG45 = 37.5;
const s = structuredClone(base);
s.id = 'glute-max-A-straight-line';
s.name = '单腿臀桥（顶点一直线）';
s.nameEn = 'Single-Leg Glute Bridge (Straight Line at the Top)';
const rep = t0 => [[t0, 0], [t0 + 0.3, 0], [t0 + 1.5, 1], [t0 + 2.5, 1], [t0 + 3.8, 0]];
const lift = keys([...rep(0), ...rep(4)], DUR);
// free right leg: the original ankle (hips frame, rest coords) turned about the right hip about the rest left-right axis (+X);
// negative angle = hip flexion (ankle toward +Z = up when supine)
// the hub's v3 rig (training-human-v3-armfix) rest right hip joint (motion.getMetrics().joints.rightHip), NOT ss-geo REST (v2 rig)
const A0 = base.pose.base.feet.right.ankle, H = [-0.0815, 0.9157, 0.0037];
const extra = t => LEG45 - ALPHA * lift(t);
const P = build(DUR, { feet: { right: { ankle: t => r4(rotAbout(A0, H, [1, 0, 0], -extra(t))) } } }, { lift });
s.timeline = { duration: DUR, tracks: { ...P.tracks } };
s.pose.base.feet.right.ankle = P.base.feet.right.ankle;
// the foot (world rotation list, applied to the carried rest foot): the original -6 deg about world Z plus the same extra flexion
s.pose.base.feet.right.rot = [[[0, 0, 1], -6]];
const R = build(DUR, { r: t => -6 + extra(t) });
for (const [k, v] of Object.entries(R.tracks)) s.timeline.tracks['footRot' + k] = v;
const dl = structuredClone(base.pose.deltas.lift);   // hip lift 29 deg + waist counter-bend 0.6 x, unchanged
s.pose.deltas = { ...P.deltas, lift: dl };
for (const k of Object.keys(R.deltas)) s.pose.deltas['footRot' + k] = { feet: { right: { rot: [[[0, 0, 1], 1]] } } };
s.pose.base.feet.right.rot = [[[0, 0, 1], 0]];
// V5 palms on the mat: hub fingertip clearance 25.3 mm left the V5 palm 20-21 mm above the mat
for (const side of ['left', 'right']) s.pose.base.hands[side].clear = 0.0067;
s.highlight = { groups: ['glute-max'], side: 'left', pulseTrack: 'lift', pulseBase: 0.3 };
s.keyFrames = [0.15, 2.0, 3.2];
s.stillAt = 2.0;
s.camera = { ...s.camera, at: 2.0, drift: 0 };
s.flareWarmup = { version: 'r4', status: 'draft-awaiting-user-review', reviewed: false, releaseEligible: false, variantOf: 'glute-max-A' };
export default s;
