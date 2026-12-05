// h-tall-kneeling-overhead-reach 跪立双臂上举 (tall-kneeling overhead reach) · fitness-b11 (Hark, 2026-12-04, branch qua/fitness-b11-hark).
// Tall kneeling on the mat, knees hip-width, shins and insteps flat (toes pointing back), glutes squeezed, pelvis neutral, trunk tall.
// Both straight arms come up forward to shoulder height, pause, continue overhead, hold, then lower; ribs down, no arching.
// 10 s loop (300 frames) = 2 reps of 5 s: still 0-0.3, forward raise to level 0.3-1.3, pause 1.3-1.6, up overhead 1.6-2.4,
// hold 2.4-3.4, lower 3.4-4.8, still 4.8-5.0 (last frame = first frame).
// Stance = h-tall-kneeling-hip-hinge (fitness-b2, branch qua/fitness-b2-hark) at hinge 0: knees fixed world points, thighs vertical,
// pelvis solved so the hip joints sit one thigh length above the knees; free world ankles one shin length behind the knees, instep down.
// Arms = the b11 raise helpers (drill-anim/specs/_fb11h-raise.mjs), chest coordinates, elbow pit forward (hanging) -> toward the midline
// (arms level) -> forward (overhead), as h-split-stance-overhead-reach round 2 (V5 0.852).
// Frame (as the hinge): front +X, up +Y, body left -Z. Chest coordinates for the arms: +Z front, +X body left.
import { build, r4 } from '../lib/home-anim.mjs';
import { MAT } from '../lib/neck-relief-floor-r1.mjs';
import { REST, TH, SH, sg, add, sub, mul, win, restToWorld } from './_fb3h-body.mjs';
import { D2R, armOf, handOf, nrm, slerpV } from './_fb11h-raise.mjs';

const DUR = 10, REP = 5;
export const CAL = { KX: 0.05, KY: 0.054, AY: 0.036, FOOT: 161.8, PHI0: 4, PHIL: 90, PHI1: 170, ABD: 8, ELB: 6 };
const x5 = t => ((t % REP) + REP) % REP;
// arm flexion (deg)
export const phiOf = t => { const x = x5(t), c = CAL;
  if (x < 1.6) return c.PHI0 + (c.PHIL - c.PHI0) * win(x, 0.3, 1.3);
  if (x < 3.4) return c.PHIL + (c.PHI1 - c.PHIL) * win(x, 1.6, 2.4);
  return c.PHI0 + (c.PHI1 - c.PHI0) * (1 - win(x, 3.4, 4.8)); };
const liftOf = t => (phiOf(t) - CAL.PHI0) / (CAL.PHI1 - CAL.PHI0);
const kneeOf = s => [CAL.KX, CAL.KY, -sg(s) * 0.0815];
const H = { up: [0, 1, 0], front: [1, 0, 0] };
const hipL = add(kneeOf('left'), [0, TH, 0]);
export const PELVIS = r4(sub(hipL, restToWorld(H, sub(REST.hip('left'), REST.pelvis))));
const ankleOf = s => { const K = kneeOf(s); const dx = Math.sqrt(SH * SH - (CAL.KY - CAL.AY) ** 2); return [K[0] - dx, CAL.AY, K[2]]; };
export function armU(phi, s, c = CAL) {
  const g = sg(s), f = phi * D2R, ab = c.ABD * D2R;
  const a = nrm([g * Math.sin(ab), -Math.cos(f) * Math.cos(ab), Math.sin(f) * Math.cos(ab)]);
  const u = f / (90 * D2R), pit = u <= 1 ? slerpV([0, 0, 1], [-g, 0, 0.0001], u) : slerpV([-g, 0, 0.0001], [0, 0, 1], Math.min(1, u - 1));
  return armOf(s, a, pit, [-g, 0, 0], c.ELB);
}
const hand = s => handOf(s, t => armU(phiOf(t), s));
const P = build(DUR, {
  pelvis: PELVIS, hips: H,
  chest: { waist: [[[0, 0, 1], 0]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: Object.fromEntries(['left', 'right'].map(s => [s, { mode: 'free', frame: 'world', ankle: r4(ankleOf(s)),
    rot: [[[1, 0, 0], CAL.FOOT], [[0, 1, 0], 90]], pole: r4(add(kneeOf(s), [0.5, -0.25, 0])) }])),
  constraints: [],
  solve: { vars: [], reg: {} },
}, { lift: liftOf });
export const probe = { phiOf, armU, PELVIS };
export default {
  id: 'h-tall-kneeling-overhead-reach', name: '跪立双臂上举', nameEn: 'Tall-Kneeling Overhead Reach',
  sourceBatch: 'fitness-b11',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['deltoids', 'abs', 'glutes'], side: 'both', pulseTrack: 'lift', pulseBase: 0.4 },
  camera: { dir: [0.55, 0.15, 1], fit: ['head', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee'], pad: 0.14, k: 1, drift: 0, at: 2.9, fitTimeline: true },
  frame: { mode: 'fit', width: 800, cx: 512, cy: 520 },
  stillAt: 2.9,
  shadow: { joints: ['leftKnee', 'rightKnee', 'leftToe', 'rightToe', 'pelvis'], blobs: [], bands: [] },
  props: [{ ...MAT, at: [-0.15, 0, 0] }],
  keyFrames: [0.2, 1.45, 2.9, 4.1],
  qa: { pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }], jointPins: [{ j: 'rightKnee' }, { j: 'leftKnee' }], straight: [],
    allowContact: ['thighL|shinL', 'thighR|shinR'] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
