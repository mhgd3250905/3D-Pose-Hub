// h-prone-reverse-snow-angel 俯卧反向雪天使 (prone reverse snow angel, bodyweight) · fitness-b6 (Hark, 2026-12-04, branch qua/fitness-b6-hark).
// Lying face down, legs long, arms straight along the sides with the palms down; neck neutral, eyes to the mat, the head moves only
// with the chest. 1) The chest and both hands lift a little off the mat together; 2) the straight arms sweep out to the sides in a half
// circle just above the mat, through a T to an overhead Y; 3) they sweep back the same way to the sides; 4) the chest and hands lower.
// Elbows straight the whole time; legs and hips stay on the mat. One rep per 8 s loop: 0.3-1.0 s lift, 1.0-3.3 s sweep out, 3.3-3.8 s
// hold in the Y, 3.8-6.1 s sweep back, 6.1-6.9 s lower, 6.9-8 s rest.
// Body of t-prone-y-raise / t-prone-t-w (drill-anim/lib/neck-relief-floor-r1.mjs proneBody: head +X, face down, body left -Z). The chest
// lift is extra waist extension (chest.waist about +Z, 6 -> 6 + LIFT deg about the posed waist point; pelvis, hips and feet unchanged,
// so the hips and legs never leave the mat). Head and neck are rigid with the chest (no v5r2.head), so the head lifts with the chest and
// the face keeps looking at the mat.
// Arms in the chest frame (rest coordinates: +X body left, +Y head, +Z front = floor side, -Z = ceiling): direction at angle A from the
// head line (A = 172 deg: along the side toward the feet; 90: T; 45: Y), elevation E toward the ceiling, reach AR (elbow ~176 deg).
// E(A, k) is solved per sample (bisect on the world wrist height from _fb3h-body bodyX) so the wrist stays at HW + DH*k above the mat
// all through the sweep: the hands rest on the mat at k = 0 and hover DH above it while lifted. Palm toward the floor throughout
// (normal = the floor direction made orthogonal to the arm).
import { build } from '../lib/home-anim.mjs';
import { MAT, r4 } from '../lib/neck-relief-floor-r1.mjs';
import { REST, add, sub, mul, nrm, dot, cross, ez, bisect, bodyX } from './_fb3h-body.mjs';

const DUR = 8, D2R = Math.PI / 180;
export const CAL = { LIFT: 7, AR: 0.4845, A0: 172, A1: 45, HW: 0.054, DH: 0.040 };
const PEL = [-0.45, 0.135, 0], HIPS = { up: [1, 0, 0], front: [0, -1, 0], rot: [[[0, 0, 1], 0]] };
const k = t => ez((t - 0.3) / 0.7) * (1 - ez((t - 6.1) / 0.8));                 // chest + hands up
const sw = t => ez((t - 1.0) / 2.3) * (1 - ez((t - 3.8) / 2.3));               // 0 = sides, 1 = Y
const waistDeg = t => 6 + CAL.LIFT * k(t);
const X = t => bodyX(PEL, HIPS, [[[0, 0, 1], waistDeg(t)]]);
const sx = s => (s === 'left' ? 1 : -1);
const dirOf = (s, A, E) => { const a = A * D2R, e = E * D2R; const d0 = [sx(s) * Math.sin(a), Math.cos(a), 0];
  return nrm(add(mul(d0, Math.cos(e)), mul([0, 0, -1], Math.sin(e)))); };
const wristRest = (s, A, E) => add(REST.shoulder(s), mul(dirOf(s, A, E), CAL.AR));
function arm(s, t) {
  const A = CAL.A0 + (CAL.A1 - CAL.A0) * sw(t), x = X(t), target = CAL.HW + CAL.DH * k(t);
  const E = bisect(e => x.up(wristRest(s, A, e))[1] - target, -80, 60);
  const d = dirOf(s, A, E), fl = nrm(sub([0, 0, 1], mul(d, dot(d, [0, 0, 1]))));    // palm toward the floor
  const side = nrm(cross(d, fl));
  return { wrist: wristRest(s, A, E), finger: d, normal: fl, pole: add(add(REST.shoulder(s), mul(d, 0.25)), mul([0, 0, -1], 0.3)), E, A, side };
}
export const probe = { arm, k, sw, X };
const hand = s => ({ mode: 'free', frame: 'chest', wrist: t => r4(arm(s, t).wrist), finger: t => r4(arm(s, t).finger), normal: t => r4(arm(s, t).normal), poleUp: t => r4(arm(s, t).pole) });
const P = build(DUR, {
  pelvis: PEL, hips: HIPS,
  chest: { waist: [[[0, 0, 1], t => +waistDeg(t).toFixed(4)]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: {
    left: { mode: 'free', frame: 'hips', ankle: [0.083, 0.0965, 0.108], rot: [[[0, 0, 1], -80]], poleLow: [0.09, 0.5, -0.6] },
    right: { mode: 'free', frame: 'hips', ankle: [-0.083, 0.0965, 0.108], rot: [[[0, 0, 1], -80]], poleLow: [-0.09, 0.5, -0.6] },
  },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { lift: k, sweep: sw, effort: t => Math.max(k(t), 0.3) });
export default {
  id: 'h-prone-reverse-snow-angel', name: '俯卧反向雪天使', nameEn: 'Prone Reverse Snow Angel',
  sourceBatch: 'fitness-b6',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['scapular', 'trapezius', 'erectors'], side: 'both', pulseTrack: 'lift', pulseBase: 0.3 },
  camera: { dir: [-0.35, 0.85, 0.55], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftElbow', 'rightElbow'], pad: 0.12, k: 1, drift: 0, at: 3.5, fitTimeline: true },
  frame: { mode: 'fit', width: 880, cx: 520, cy: 540 },
  stillAt: 3.5,
  shadow: { joints: ['pelvis', 'shoulderCenter', 'leftPalm', 'rightPalm'], blobs: [], bands: [] },
  props: [{ ...MAT, at: [-0.15, 0, 0], size: [1.83, 1.5, 0.006] }],
  keyFrames: [0.0, 1.0, 2.15, 3.5],
  qa: { pins: [], straight: [{ j: 'elbow.left', min: 172 }, { j: 'elbow.right', min: 172 }], allowContact: ['thighL|thighR', 'shinL|shinR', 'upperArmL|torso', 'upperArmR|torso'] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
