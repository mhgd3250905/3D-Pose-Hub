// h-half-kneeling-overhead-reach 半跪双臂上举 (half-kneeling overhead reach) · fitness-b11 (Hark, 2026-12-04, branch qua/fitness-b11-hark).
// Half kneeling on the mat (s-kneel-hipflex stance: back knee, shin and instep on the mat, front foot flat with the knee ~90 deg),
// pelvis tucked (posterior tilt) with the glutes squeezed, trunk tall. Both straight arms come up forward and overhead, hold, lower;
// ribs down, no arching. Then switch legs through tall kneeling (the front foot steps back to kneel, then the other knee comes up
// and that foot steps forward) and repeat on the other side.
// 10.667 s loop (320 frames) = two halves of 5.333 s: A = left knee down / right foot front, B = its mirror. Each half: still
// 0-0.3, raise 0.3-1.5, hold 1.5-2.5, lower 2.5-3.7, still 3.7-3.8, front foot back to kneel 3.8-4.5 (tall kneeling), other knee up
// and foot forward 4.5-5.2, still 5.2-5.333 (last frame = first frame).
// Closed form, no solver. Pelvis is the same in every frame: posterior tilt TILT deg (chest counter-rotated so the trunk stays
// upright), placed so both hip joints sit one thigh length straight above the kneeling points; kneeling points, ankle height and
// instep rotation = h-tall-kneeling-hip-hinge (fitness-b2) so the kneeling legs are exactly its legs. Front foot: free world ankle,
// flat. Moving feet: ankle on a lifted arc, instep pitch eased between flat and instep-down; knees by the engine leg IK.
// Round 2: round 1 swung the stepping foot through toes-down (pitch eased 0 -> 162 deg) on a 7 cm arc and the toes went 90-105 mm
// through the mat mid-step, and the front foot stood 6 mm high: the swing now lifts the ankle at least as far as a 5-point foot model
// (heel, ball, toe tip, instep) needs to clear the floor by 2 cm at that pitch; front ankle 0.084 (as the b10 horse stance).
// Round 3 (fix 2): with toe tip 19 cm the V5 toes still went 18 mm into the mat at pitch ~100 deg: toe tip 24 cm, heel 8 cm, clearance 3 cm.
// Arms = drill-anim/specs/_fb11h-raise.mjs (elbow pit forward -> midline -> forward, as h-split-stance-overhead-reach round 2).
// Frame (as the hinge): front +X, up +Y, body left -Z. Chest coordinates for the arms: +Z front, +X body left.
import { build, r4 } from '../lib/home-anim.mjs';
import { MAT } from '../lib/neck-relief-floor-r1.mjs';
import { REST, TH, SH, sg, add, sub, mul, lerp, win, bodyX } from './_fb3h-body.mjs';
import { D2R, armOf, handOf, nrm, slerpV } from './_fb11h-raise.mjs';

const DUR = 32 / 3, HALF = 16 / 3;
export const CAL = { KX: 0.05, KY: 0.054, AY: 0.036, FOOT: 161.8, TILT: 6, FX: 0.45, FY: 0.084, FW: 0.12, LIFT: 0.07,
  PHI0: 4, PHI1: 170, ABD: 8, ELB: 6 };
const u = t => ((t % DUR) + DUR) % DUR;
export const rOf = t => { const x = u(t) % HALF; return x < 2.5 ? win(x, 0.3, 1.5) : 1 - win(x, 2.5, 3.7); };
const kneeOf = s => [CAL.KX, CAL.KY, -sg(s) * 0.0815];
const H = { up: [0, 1, 0], front: [1, 0, 0], rot: [[[0, 0, 1], CAL.TILT]] };
const WAIST = [[[0, 0, 1], -CAL.TILT]];
const X0 = bodyX([0, 0, 0], H, WAIST);
export const PELVIS = r4(sub(add(kneeOf('left'), [0, TH, 0]), X0.hip('left')));
const kneelAnk = s => { const K = kneeOf(s); const dx = Math.sqrt(SH * SH - (CAL.KY - CAL.AY) ** 2); return [K[0] - dx, CAL.AY, K[2]]; };
const frontAnk = s => [CAL.FX, CAL.FY, -sg(s) * CAL.FW];
// foot points relative to the ankle in rest-foot coordinates [y, z] (sole: heel, ball, toe tip; instep top), for the swing clearance
const FPTS = [[-0.09, -0.08], [-0.08, 0.13], [-0.07, 0.24], [0.04, 0.06], [0.03, 0.16]], CLR = 0.03;
const arc = (y, a, b) => (y > a && y < b) ? Math.sin(Math.PI * (y - a) / (b - a)) : 0;
// k = 0 front foot (flat), 1 kneeling (instep down)
function footAt(t, s) {
  const x = u(t), h = x < HALF ? 0 : 1, y = x - h * HALF;
  const kneelSide = h === 0 ? 'left' : 'right';
  let k, lift;
  if (s === kneelSide) { k = 1 - win(y, 4.5, 5.2); lift = arc(y, 4.5, 5.2); }   // this knee comes up, foot steps forward
  else { k = win(y, 3.8, 4.5); lift = arc(y, 3.8, 4.5); }                         // front foot steps back to kneel
  const B = lerp(frontAnk(s), kneelAnk(s), k), p = CAL.FOOT * k;
  // round 2: lift the swinging foot at least enough that its sole / instep points clear the floor at this pitch
  const need = CLR - Math.min(...FPTS.map(([y, z]) => y * Math.cos(p * D2R) - z * Math.sin(p * D2R)));
  const extra = Math.max(CAL.LIFT * lift, (need - B[1]) * Math.min(1, 4 * lift));
  return { A: add(B, [0, extra, 0]), pitch: p };
}
export function armU(r, s, c = CAL) {
  const g = sg(s), f = (c.PHI0 + (c.PHI1 - c.PHI0) * r) * D2R, ab = c.ABD * D2R;
  const a = nrm([g * Math.sin(ab), -Math.cos(f) * Math.cos(ab), Math.sin(f) * Math.cos(ab)]);
  const w = f / (90 * D2R), pit = w <= 1 ? slerpV([0, 0, 1], [-g, 0, 0.0001], w) : slerpV([-g, 0, 0.0001], [0, 0, 1], Math.min(1, w - 1));
  return armOf(s, a, pit, [-g, 0, 0], c.ELB);
}
const hand = s => handOf(s, t => armU(rOf(t), s));
const P = build(DUR, {
  pelvis: PELVIS, hips: H,
  chest: { waist: WAIST },
  hands: { left: hand('left'), right: hand('right') },
  feet: Object.fromEntries(['left', 'right'].map(s => [s, { mode: 'free', frame: 'world', ankle: t => r4(footAt(t, s).A),
    rot: [[[1, 0, 0], t => +footAt(t, s).pitch.toFixed(3)], [[0, 1, 0], 90]], pole: r4([0.95, 0.25, -sg(s) * 0.09]) }])),
  constraints: [],
  solve: { vars: [], reg: {} },
}, { lift: rOf });
export const probe = { rOf, armU, footAt, PELVIS, kneeOf };
export default {
  id: 'h-half-kneeling-overhead-reach', name: '半跪双臂上举', nameEn: 'Half-Kneeling Overhead Reach',
  sourceBatch: 'fitness-b11',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['deltoids', 'abs', 'glutes'], side: 'both', pulseTrack: 'lift', pulseBase: 0.4 },
  camera: { dir: [0.35, 0.15, 1], fit: ['head', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee'], pad: 0.14, k: 1, drift: 0, at: 2.0, fitTimeline: true },
  frame: { mode: 'fit', width: 800, cx: 512, cy: 520 },
  stillAt: 2.0,
  shadow: { joints: ['leftKnee', 'rightKnee', 'leftToe', 'rightToe', 'pelvis'], blobs: [], bands: [] },
  props: [{ ...MAT, at: [0, 0, 0] }],
  keyFrames: [0.2, 2.0, 4.5, 7.3],
  qa: { pins: [], jointPins: [], straight: [], allowContact: ['thighL|shinL', 'thighR|shinR'] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
