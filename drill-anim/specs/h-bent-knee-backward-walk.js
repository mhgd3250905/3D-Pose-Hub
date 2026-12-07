// h-bent-knee-backward-walk 屈膝倒走 (Bent-Knee Backward Walk) · fitness-yao (Hark, 2026-12-07, branch hark/fitness-yao).
// Source: B站「刀刻特Yao」#211 BV1bJQHB6EYm / #202 BV1iJRNBjERV / #200 BV11iRWB7EZk (backward walking, the bodyweight entry to the
// backward sled drag). Standing in a high half squat (knees soft and forward, trunk leaning slightly forward, elbows bent at the
// sides), take small steps straight back: the reaching foot lands on the ball first and the heel lowers as the weight moves onto it,
// the knee of the standing leg stays bent and may travel past the toes, the hips stay low and level. Four steps back (the last one
// closes the feet), a short stop, then four steps forward to the start.
// Closed form, no solver (pattern of h-lateral-squat-walk): feet are 'floor' points stepping along -Z with a lift / toe-down pitch
// during each swing; the pelvis rides over the standing foot (PZ behind it), shifting to the new foot after it lands; the arms swing
// a little opposite to the legs in the chest frame.
// Loop 9 s: still 0.3, back steps at 0.3 / 1.2 / 2.1 / 3.0 (0.5 s swing + 0.4 s weight shift), stop to 4.5, forward steps at
// 4.5 / 5.4 / 6.3 / 7.2, still to 9.0.
// Frame: front +Z, up +Y, body left +X.
import { armDir, armWrist, build, keys, sg, r4 } from './_home-armfix-r1.mjs';

const DUR = 9, fps = 30;
// HX half stance, STEP foot travel per step, PY pelvis height, TILT trunk lean (deg), PZ pelvis behind the standing ankle, LIFT swing
// clearance, PITCH toe-down on the back-step landing
export const CAL = { HX: 0.10, STEP: 0.26, PY: 0.80, TILT: 18, PZ: -0.045, LIFT: 0.045, PITCH: 14, SW: 0.5, SH: 0.4 };
const S = CAL.STEP;
// [side, start t, from z, to z, back?]
const steps = [
  ['right', 0.3, 0, -S, true], ['left', 1.2, 0, -2 * S, true], ['right', 2.1, -S, -3 * S, true], ['left', 3.0, -2 * S, -3 * S, true],
  ['right', 4.5, -3 * S, -2 * S, false], ['left', 5.4, -3 * S, -S, false], ['right', 6.3, -2 * S, 0, false], ['left', 7.2, -S, 0, false],
];
const sm = x => { x = Math.min(1, Math.max(0, x)); return (1 - Math.cos(Math.PI * x)) / 2; };
function footAt(side, t) {
  let z = 0, lift = 0, pitch = 0;
  for (const [s, t0, a, b, back] of steps) {
    if (s !== side) continue;
    if (t >= t0) z = b;
    const u = (t - t0) / CAL.SW;
    if (u >= 0 && u < 1) { z = a + (b - a) * sm(u); lift = CAL.LIFT * Math.sin(Math.PI * u) ** 2; if (back) pitch = CAL.PITCH * sm(u / 0.6); }
    const v = (t - t0 - CAL.SW) / CAL.SH;
    if (back && v >= 0 && v < 1) pitch = CAL.PITCH * (1 - sm(v));
  }
  return { z, lift, pitch };
}
// pelvis z keys: over the standing foot during each swing, shifting to the landed foot during the weight shift
const pk = [[0, CAL.PZ]];
{ const zs = { left: 0, right: 0 };
  steps.forEach(([s, t0, a, b], i) => { const other = s === 'left' ? 'right' : 'left';
    pk.push([t0, zs[other] + CAL.PZ], [t0 + CAL.SW, zs[other] + CAL.PZ]); zs[s] = b;
    const tgt = (i === 3 || i === 7) ? (zs.left + zs.right) / 2 : b; pk.push([t0 + CAL.SW + CAL.SH, tgt + CAL.PZ]); }); }
const pz = keys(pk.filter((k, i) => i === 0 || k[0] > pk[i - 1][0]), DUR);
// side shift: a little over the standing foot during each swing
const xk = [[0, 0]]; steps.forEach(([s, t0]) => { const x = -sg(s) * 0.022; xk.push([t0 + 0.08, x], [t0 + CAL.SW - 0.05, x], [t0 + CAL.SW + CAL.SH, 0]); });
const px = keys(xk, DUR);
const swingOf = s => t => { let w = 0; for (const [ss, t0, , , ] of steps) { const u = (t - t0) / (CAL.SW + CAL.SH); if (u >= 0 && u < 1) w += (ss === s ? 1 : -1) * Math.sin(Math.PI * u); } return w; };
const legSwing = { left: swingOf('left'), right: swingOf('right') };
const foot = side => ({
  mode: 'floor', at: t => [sg(side) * CAL.HX, +footAt(side, t).z.toFixed(4)], lift: t => +footAt(side, t).lift.toFixed(4),
  pitch: t => +footAt(side, t).pitch.toFixed(3), heading: sg(side) * 6,
  pole: t => [sg(side) * (CAL.HX + 0.03), 0.6, footAt(side, t).z + 0.95],
});
// arms: elbows bent at the sides; the arm opposite the stepping leg swings forward a little
const armPhi = s => t => 48 - 9 * legSwing[s](t);
const hand = s => ({ mode: 'free', frame: 'chest', wrist: t => r4(armWrist(s, armPhi(s)(t), 9, 0.40)), finger: t => r4(armDir(s, armPhi(s)(t) + 30, 9)),
  normal: [-sg(s), 0, 0], poleUp: [sg(s) * 0.42, 0.95, -0.12] });
const P = build(DUR, {
  pelvis: t => r4([px(t), CAL.PY, pz(t)]),
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], CAL.TILT]] },
  hands: { left: hand('left'), right: hand('right') }, feet: { left: foot('left'), right: foot('right') },
  constraints: [], solve: { vars: [], reg: {} },
}, { effort: t => Math.min(1, Math.max(footAt('left', t).lift, footAt('right', t).lift) / CAL.LIFT) });
export const probe = { footAt, pz, px };
export default {
  id: 'h-bent-knee-backward-walk', name: '屈膝倒走', nameEn: 'Bent-Knee Backward Walk',
  sourceBatch: 'fitness-yao',
  modelProfile: 'training-human-v2plus', alignClavicles: false, fps, size: 1080,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  pose: { base: P.base, deltas: P.deltas }, timeline: { duration: DUR, tracks: P.tracks },
  props: [], highlight: { groups: ['quadriceps', 'glute-max'], side: 'both', pulseTrack: 'effort', pulseBase: 0.45 },
  camera: { dir: [1, 0.2, 0.3], fit: ['head', 'leftShoulder', 'rightShoulder', 'pelvis', 'leftKnee', 'rightKnee', 'leftToe', 'rightToe'], pad: 0.16, k: 1, drift: 0, at: 1.5, fitTimeline: true },
  frame: { mode: 'fit', width: 900, cx: 512, cy: 512 }, keyFrames: [0.15, 1.5, 3.3, 4.2, 6.6], stillAt: 1.5,
  shadow: { joints: ['pelvis', 'leftToe', 'rightToe'], blobs: [], bands: [] },
  qa: { pins: [], straight: [], allowContact: [] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
