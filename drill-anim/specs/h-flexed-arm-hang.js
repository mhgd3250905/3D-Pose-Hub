// h-flexed-arm-hang 单杠屈臂悬垂 (flexed-arm hang on a pull-up bar) · fitness-r14 batch 9 (qua, 2026-12-06, branch qua/fitness-r14).
// Chin above the bar, elbows bent, hold still with the legs hanging (knees a little bent); after the hold lower slowly to straight arms
// (elbow >= 172), short dead hang, pull back up to the chin-over-bar hold. Loop 8 s, starts and ends in the hold:
// 0-3.0 hold, 3.0-5.6 slow lower, 5.6-6.0 straight-arm hang, 6.0-7.3 pull up, 7.3-8.0 hold.
// Camera from the front (round 2; the chin-up camera [0.82, 0.16, -1] looks at the back and hides the chin). HOLD_Y 1.434 (round 2) puts
// the hub neck joint 2 cm over the bar top.
// Geometry, bar, grip (supinated, frozen 32 mm fixed-bar grip), pelvis/legs and camera = h-doorway-bar-full-chin-up (-r2: raised lintel)
// via a copy of _r3-doorway-pull-up.mjs doorwayPull (assisted false); only the effort timeline and the two end heights change:
// HOLD_Y = requested pelvis height in the hold (chin over the bar), HANG_Y = requested pelvis height at the bottom (lower than the chin-up
// start, so the solver-free reach floor minY decides and the arms straighten).
// Grip (CAL.PRON): pronated, hands 0.235 m out, depth / lean of the doorway foot-assisted full pull-up. Fixed bar grip only allows static
// hand settings (no hand deltas), so the forearm roll cannot follow the motion with a time-varying elbowTwist: the static elbow pole
// CAL.POLE (elbows out to the sides and up) is chosen so the V5 elbow twist stays small from the bent hold to the straight hang
// (metrics-only probes: pole [0.58, 1.2, -0.17] read twist -90 deg in the hold, [0.9, 1.5, 0.05] -47, [1.2, 2.0, 0.15] +41, [1.06, 1.77, 0.10] about 0).
import { build, keys, DEG, REST } from './_home-armfix-r1.mjs';
import doorway, { bar } from './h-doorway-bar-negative-pull-up-r2.js';
import { gripPoseFixed } from '../../tools/action-completion-v3-r2/fixed-bar-grip-r1.mjs';
import { raiseDoorLintel } from './_r3-doorway-head-clearance-r2.mjs';

export const CAL = { HOLD_Y: 1.434, HANG_Y: 0.889, REACH: 0.48442, DEPTH_HOLD: -0.224, DEPTH_HANG: -0.012, ETW: 0, PRON: true, POLE: [1.06, 1.77, 0.10] };
// pronated variant (CAL.PRON): grip, hand width, elbow pole, depth and lean of the doorway foot-assisted full pull-up (assisted = true branch)
if (CAL.PRON) Object.assign(CAL, { DEPTH_HOLD: -0.246, DEPTH_HANG: -0.175, HANG_Y: 0.936 });
const sides = [['left', 1], ['right', -1]];
const doorwayProps = doorway.props.filter(prop => prop.type !== 'chair')
  .map((prop, index) => index === 3 ? { ...prop, at: [0, 2.10, prop.at[2]] } :
    index === 1 || index === 2 ? { ...prop, size: [prop.size[0], 2.156, prop.size[2]] } : prop);
const duration = 8;
const effort = keys([[0, 1], [3.0, 1], [5.6, 0], [6.0, 0], [7.3, 1], [8, 1]], duration);
const position = (a, b) => t => a + (b - a) * effort(t);
const depth = position(CAL.DEPTH_HANG, CAL.DEPTH_HOLD);
const upperLean = position(CAL.PRON ? -2 : -1, 1);
const requestedHeight = position(CAL.HANG_Y, CAL.HOLD_Y);
const palms = CAL.PRON ? bar.palm : [0, Math.sin(-8 * DEG), Math.cos(-8 * DEG)];
const handWidth = CAL.PRON ? bar.handX : 0.213;
const grips = Object.fromEntries(sides.map(([side, sign]) => [side, { bar: [sign * handWidth, bar.y, bar.z], axis: [CAL.PRON ? -sign : sign, 0, 0], palm: palms }]));
const pin = side => { const g = grips[side]; return gripPoseFixed(side, g.bar, g.axis, g.palm); };
const wrists = Object.fromEntries(sides.map(([side]) => [side, pin(side).wrist]));
// hub elbowTwist = minus the V5 elbow twist read (right arm, metrics-only probe of the bare pose) as a table on the pelvis height y
// (the elbow angle is a function of y here); left = mirror
export const TW = [[0.889, 4.2], [0.9011, 3.75], [0.9541, -47.5], [1.0096, -74.19], [1.0662, -94.96], [1.1224, -110.98], [1.1768, -122.12],
  [1.228, -128.15], [1.2746, -129.6], [1.3155, -127.86], [1.3495, -124.63], [1.3758, -121.27], [1.3938, -118.63], [1.404, -117.0]];
const tab = (T, x) => { if (x <= T[0][0]) return T[0][1]; for (let i = 1; i < T.length; i++) if (x <= T[i][0]) { const [a, u] = T[i - 1], [c, v] = T[i]; return u + (v - u) * (x - a) / (c - a); } return T[T.length - 1][1]; };
const twist = t => tab(TW, pelvis(t)[1]);
const hand = (side, sign) => ({ mode: 'free', frame: 'world', relax: 0, ...pin(side), pole: CAL.PRON ? [sign * CAL.POLE[0], CAL.POLE[1], CAL.POLE[2]] : [sign * 0.25, 1.20, 0.04],
  elbowTwist: +(sign * CAL.ETW).toFixed(3) });
export function pelvis(t) {
  const z = depth(t), cos = Math.cos(upperLean(t) * DEG), sin = Math.sin(upperLean(t) * DEG);
  const minY = sides.map(([side]) => {
    const shoulder = REST.shoulder(side), wrist = wrists[side];
    const dy = shoulder[1] - REST.waist[1], dz = shoulder[2] - REST.waist[2];
    const offsetY = REST.waist[1] - REST.pelvis[1] + dy * cos - dz * sin;
    const offsetZ = REST.waist[2] - REST.pelvis[2] + dy * sin + dz * cos;
    const xGap = wrist[0] - shoulder[0], zGap = wrist[2] - offsetZ - z;
    return wrist[1] - Math.sqrt(CAL.REACH ** 2 - xGap ** 2 - zGap ** 2) - offsetY;
  });
  return [0, Math.max(requestedHeight(t), ...minY), z];
}
const foot = sign => ({ mode: 'floor', at: t => [sign * 0.104, depth(t) - 0.196], heading: sign * 3, pitch: 0,
  lift: t => pelvis(t)[1] - 0.790, pole: t => [sign * 0.18, pelvis(t)[1] - 0.31, 0.38 + depth(t)] });
const motion = build(duration, {
  pelvis, hips: { up: [0, 1, 0], front: [0, 0, 1] },
  chest: { waist: [[[1, 0, 0], upperLean]] },
  hands: { left: hand('left', 1), right: hand('right', -1) },
  feet: { left: foot(1), right: foot(-1) },
  constraints: [], solve: { vars: [] },
}, { effort });
const spec = {
  id: 'h-flexed-arm-hang', name: '单杠屈臂悬垂', nameEn: 'Flexed-Arm Hang', sourceBatch: 'fitness-r14', fps: 30, size: 1080,
  alignClavicles: false, v5: { groundShadow: false, hubGraspHands: ['left', 'right'] },
  timeline: { duration, tracks: motion.tracks }, pose: { base: motion.base, deltas: motion.deltas },
  highlight: { groups: ['lats', 'biceps', 'scapular'], pulseTrack: 'effort', pulseBase: 0.3 },
  camera: { ...doorway.camera, dir: [0.55, 0.2, 1], at: 1.5, pad: 0.40 },
  frame: doorway.frame, stillAt: 1.5, keyFrames: [0, 1.5, 4.3, 5.8, 6.65, 8],
  props: doorwayProps,
  qa: { pins: ['handL', 'handR'].map(c => ({ c, when: 'always' })), allowContact: [] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
// Align the hanging shoes with the bent shins (as h-doorway-bar-full-chin-up). Keep both legs still relative to the pelvis.
for (const f of Object.values(spec.pose.base.feet)) f.pitch = 35;
for (const [track, delta] of Object.entries(spec.pose.deltas)) {
  const f = delta.feet?.left ?? delta.feet?.right;
  const offset = f?.at?.[1] === 1 ? 0.18 : f?.lift === 1 ? -0.06 : 0;
  if (offset) spec.timeline.tracks[track] = spec.timeline.tracks[track].map(([time, value, easing]) => [time, +(value + offset).toFixed(5), easing]);
}
const out = raiseDoorLintel(spec);
out.id = 'h-flexed-arm-hang'; delete out.revisionOf;
export const probe = { pelvis, effort };
export default out;
