// h-wall-hspu-negative 靠墙倒立屈臂下放 (chest-to-wall handstand push-up negative) · fitness-r14 (qua, 2026-12-06, branch qua/fitness-r14).
// Built on t-wall-handstand-hold (same wall, mat, floor hands, legs, feet, camera side; that file is unchanged): chest-to-wall handstand,
// arms straight; then the elbows bend slowly (out to the sides and a little back toward the room) and the body lowers until the head is
// just above the mat, the head going a little toward the wall in front of the hands (tripod line); short pause at the bottom.
// The solver keeps the hands planted: vars px, py, pz; constraints = both arms at the elbow angle ELB(t), pelvis centred, shoulder-centre
// depth SZ(t); the body lean LEAN(t) is a track tuned so the toes stay on the wall while they slide down it.
// Round 2 (2026-12-06): round 1 moved the shoulders 35 mm toward the wall and leaned 11 deg: body 34-158 mm into the wall, V5 pinch 0.779.
// Round 3: elbows 176.5 deg at the top (178.5 clamped the wrists: 2 solver warnings per top frame); residual twist table RES.
// Round 4: reach weight 10 -> 40, shoulder-depth weight 2 -> 0.5 (round 3 still clamped the wrists while the arms were near straight).
// Round 5: shoulder shift 0.032 -> 0.006 (the clamp came from the push-tall shift, not from the weights).
// Loop 10 s: 0-1.0 top hold, 1.0-5.0 lower (4 s, slow), 5.0-5.6 bottom pause, 5.6-8.8 back to the top, 8.8-10 top hold.
// The way back up stands in for the reset (in real practice: bend the knees, come down off the wall and walk back up); see the text.
// Rig frame as the hold: pelvis 'up' = world -Y, 'front' = world -Z (toward the wall), body left = +X; wall face z = 0.
import previous from './t-wall-handstand-hold.js';
import { build, keys } from '../lib/home-anim.mjs';
const T = 10;
export const CAL = { ELB0: 176.5, ELB1: 88, SZ0: 0.205, SZ1: 0.205, LEAN0: -6.2, LEAN1: -6.2, ETW: 0.008 };
const d = keys([[0, 0], [1.0, 0], [5.0, 1], [5.6, 1], [8.8, 0]], T);
const mix = (a, b) => t => +(a + (b - a) * d(t)).toFixed(4);
const s = structuredClone(previous), b = s.pose.base;
b.hips = { ...b.hips, rot: [[[1, 0, 0], mix(CAL.LEAN0, CAL.LEAN1)]] };
b.shoulders = { shift: [0, 0, 0] };   // round 6: no shift (round 5 kept the hold's base 0.006 and still clamped 6 mm at the top) (round 5 dropped the hold's +0.026 push-tall delta: not in the solver, wrists clamped 3 cm)
// round 2: forearm roll that cancels the V5 elbow twist measured in round 1 (left +7 deg at 133, +59 deg at 88: ~ -9 + ETW * flex^2)
const flex = t => 180 - (CAL.ELB0 + (CAL.ELB1 - CAL.ELB0) * d(t));
// round 3: plus the residual twist round 2 still read (left, relative to the -9.5 deg it reads with straight arms), table [flex, deg]
const RES = [[0, 0], [20, -3.2], [33, -8.7], [38, -11.5], [40, -12.5], [47, -1.5], [55, 4], [64, 5.9], [72, 6], [79, 5.2], [87, 3.3], [92, 1.75]];
const res = f => { if (f <= RES[0][0]) return RES[0][1]; for (let i = 1; i < RES.length; i++) if (f <= RES[i][0]) { const [a, u] = RES[i - 1], [c, v] = RES[i]; return u + (v - u) * (f - a) / (c - a); } return RES[RES.length - 1][1]; };
for (const [side, sg] of [['left', 1], ['right', -1]]) b.hands[side] = { ...b.hands[side], elbowTwist: t => +(sg * -140 - sg * CAL.ETW * flex(t) ** 2 - sg * res(flex(t))).toFixed(3) };
b.constraints = [
  { type: 'reach', limb: 'leftArm', angle: mix(CAL.ELB0, CAL.ELB1), weight: 40 }, { type: 'reach', limb: 'rightArm', angle: mix(CAL.ELB0, CAL.ELB1), weight: 40 },
  { type: 'joint', joint: 'pelvis', axis: [1, 0, 0], value: 0.0, weight: 1 },
  { type: 'joint', joint: 'shoulderCenter', axis: [0, 0, 1], value: mix(CAL.SZ0, CAL.SZ1), weight: 0.5 },
];
const S = build(T, b, { lower: d });
s.id = 'h-wall-hspu-negative'; s.name = '靠墙倒立屈臂下放'; s.nameEn = 'Wall Handstand Push-Up Negative';
s.sourceBatch = 'fitness-r14';
s.timeline = { duration: T, tracks: S.tracks };
s.pose = { base: S.base, deltas: S.deltas };
s.highlight = { groups: ['deltoids', 'triceps', 'trapezius'], side: 'both', pulseTrack: 'lower', pulseBase: 0.3 };
s.camera = { ...s.camera, dir: [1, 0.12, 0.35], at: 5.3, drift: 0, fitTimeline: true };
s.stillAt = 5.3; s.keyFrames = [0.5, 3.0, 5.3, 7.2];
s.qa = { ...s.qa, straight: [{ j: 'knee.right', min: 172 }, { j: 'knee.left', min: 172 }] };
delete s.flare2;
s.status = { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' };
export default s;
