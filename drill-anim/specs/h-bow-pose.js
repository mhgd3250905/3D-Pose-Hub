// h-bow-pose 弓式 (Bow Pose) · fitness-r14 batch 8 (2026-12-06, sandbox draft, Hark).
// Prone on the mat. Both knees bend, the shins point up (and a little toward the head); both hands reach straight back and
// hold the ankles from the outside (palm on the outer ankle), the feet press back and up into the hands so the chest and both
// thighs lift off the mat together; the belly / front of the pelvis stays on the mat. Quiet 8 s hold: one still pose.
// Head points +X, face down (-Y), body left = -Z (frame of h-superman / h-cobra); floor y = 0, mat top y = 0.006.
// Closed form: pelvis tipped HR deg (head up) about world Z, waist extension WA deg; thigh = hip + TH along a direction LIFT deg
// above horizontal (knees OUT m outside the hips); shin = knee + SH along a direction PHI deg from vertical toward the head, PHI
// bisected so the wrist (outer ankle + GRIP) sits at reach(UA, FA, ELB) from the shoulder (straight arms).
import { build } from '../lib/home-anim.mjs';
import { add, sub, mul, nrm, len, cross, bodyX, reach, bisect, TH, SH, UA, FA } from './_fb4a-body.mjs';

const DUR = 8;
const r4 = a => a.map(v => +v.toFixed(5));
const D = Math.PI / 180;
export const CAL = { PY: 0.141, PX: -0.45, HR: 10, WA: 30, LIFT: 20, OUT: 0, GOUT: 0.065, GBACK: 0.06, ELB: 176, TOE: 95 };
const hips = { up: [1, 0, 0], front: [0, -1, 0], rot: [[[0, 0, 1], CAL.HR]] };
const P0 = [CAL.PX, CAL.PY, 0];
const B = bodyX(P0, hips, [[[0, 0, 1], CAL.WA]]);
const AREACH = reach(UA, FA, CAL.ELB);
const sz = s => (s === 'left' ? -1 : 1);                       // body left = -Z
const leg = (s, phi) => {
  const H = B.hip(s), th = [-Math.cos(CAL.LIFT * D), Math.sin(CAL.LIFT * D), 0];
  const K = add(add(H, mul(th, TH)), [0, 0, sz(s) * CAL.OUT]);
  const A = add(K, mul([Math.sin(phi * D), Math.cos(phi * D), 0], SH));
  return { H, K, A };
};
const wristOf = (s, A) => {
  const S = B.shoulder(s), u = nrm(sub(A, S));
  return add(add(A, [0, 0, sz(s) * CAL.GOUT]), mul(u, -CAL.GBACK));
};
const PHI = s => bisect(phi => len(sub(wristOf(s, leg(s, phi).A), B.shoulder(s))) - AREACH, 10, 80);
const L = {}, Wr = {};
for (const s of ['left', 'right']) { const phi = PHI(s); L[s] = { ...leg(s, phi), phi }; Wr[s] = r4(wristOf(s, L[s].A)); }
export const GEO = { L, Wr };
const hand = s => {
  const S = B.shoulder(s), u = nrm(sub(Wr[s], S));
  const n0 = [0, 0, -sz(s)], n = nrm(sub(n0, mul(u, u[2] * n0[2])));  // palm faces the ankle (toward the midline)
  const mid = add(S, mul(u, 0.24));
  return { mode: 'free', frame: 'world', relax: 0, wrist: Wr[s], finger: r4(u), normal: r4(n), pole: r4(add(mid, [0, 0.25, sz(s) * 0.25])) };
};
const foot = s => ({ mode: 'free', frame: 'world', ankle: r4(L[s].A), rot: [[[0, 1, 0], 90], [[0, 0, 1], CAL.TOE]],
  pole: r4(add(L[s].K, [-0.15, -0.5, 0])) });
const P = build(DUR, {
  pelvis: P0, hips, chest: { waist: [[[0, 0, 1], CAL.WA]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [], solve: { vars: [], reg: {} },
}, { hold: () => 1 });
export default {
  id: 'h-bow-pose', name: '弓式', nameEn: 'Bow Pose',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['erectors', 'quadriceps'], side: 'both', pulseTrack: 'hold', pulseBase: 0.5 },
  camera: { dir: [0.35, 0.3, 1], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee'], pad: 0.14, k: 1, drift: 0, at: 2, fitTimeline: true },
  frame: { mode: 'fit', width: 860, cx: 512, cy: 540 },
  stillAt: 2,
  props: [{ type: 'mat', at: [-0.3, 0, 0], size: [1.83, 0.61, 0.006] }],
  keyFrames: [0, 2, 4, 6],
  qa: { pins: [], straight: [{ j: 'elbow.left', min: 172 }, { j: 'elbow.right', min: 172 }],
    allowContact: ['handL|footL', 'handL|shinL', 'handR|footR', 'handR|shinR'] },
};
