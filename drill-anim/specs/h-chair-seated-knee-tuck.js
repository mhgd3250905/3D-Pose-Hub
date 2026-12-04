// h-chair-seated-knee-tuck 坐椅后靠收腹抬膝 (chair-seated knee tuck) · fitness-b10 (Hark, 2026-12-04, branch qua/fitness-b10-hark).
// Sitting on the front half of a chair, hands on the seat on either side of the hips, upper body leaning back about LEAN deg in one
// line from the hips to the head (neck neutral). Knees together, toes resting lightly on the floor. Draw both knees up toward the chest,
// hold 1 s, lower until the toes touch the floor again. Seat bones and hands stay where they are.
// 8 s loop = 2 reps x 4 s: still 0-0.4 s, tuck 0.4-1.5 s, hold 1.5-2.5 s, down 2.5-3.6 s, still 3.6-4.0 s; t = 0 = 8 s (loop closes).
// Closed form on the training-human-v3-armfix rest (drill-anim/specs/_home-armfix-r1.mjs leg()/REST), no solver. Pelvis + chest one
// rigid block turned LEAN deg back about world X (pelvis frame), so a thigh flexion f in the pelvis frame is f + LEAN from the world
// vertical. Legs: thigh flexion and knee flexion lerp from the start (toes on the floor, solved by bisect on the knee angle for the
// ankle height) to the tuck; feet turn with the shins. Hands: wrists fixed in the world over the seat beside the hips, palms down,
// fingers forward; elbows by two-bone IK (pole behind).
// Chair as n-seated-knee-lift (seat 0.45 m); the front edge of the seat is at z = CZ + 0.21.
// SKIPPED after two rounds (sandbox self-check, not on the render card):
// Round 1 (PY 0.585, F1 98, K1 128, toes 0.09): pins 0 mm, hands on the seat 0.2 / 1.0 mm, warnings 0, V5 elbow pinch 0.851, but the
// thigh skin sat 12.9 mm into the seat at the start, the pelvis-weighted seat skin floated 10.7 mm, and at the tuck the thighs went
// 39-45 mm into the belly (thigh:torso skin penetration).
// Round 2 (PY 0.593, F1 88, K1 120, toes 0.085): thigh -5.6 mm, toes 1 mm, but the hands now over-reach (elbow 179.9, solver warnings
// on 41/41 samples, hands 7 mm off the seat), V5 pinch 0.844, the pelvis skin still 18.7 mm above the seat and thigh:torso 36 mm.
// Next try: lower the wrists with the pelvis (WY), seat the pelvis on the thigh-root contact, smaller tuck (F1 ~80) or more lean.
// Frame: +Z front, +X = body left, floor y = 0.
import { build, REST, TH, SH, UA, FA, sg, r4, leg } from './_home-armfix-r1.mjs';
import { add, sub, mul, nrm, dot, len, win, bisect, bodyX, midJoint, lerp } from './_fb3h-body.mjs';

const DUR = 8, REP = 4, SEAT = 0.45;
export const CAL = { CZ: -0.10, PY: 0.593, PZ: -0.045, LEAN: 20, F0: 62, F1: 88, K1: 120, ANK_Y: 0.085,
  HX: 0.205, HZ: -0.13, WY: 0.03 };
const D2R = Math.PI / 180;
export const tOf = t => { const x = ((t % REP) + REP) % REP; return x < 2.5 ? win(x, 0.4, 1.5) : 1 - win(x, 2.5, 3.6); };
const hips = { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], -CAL.LEAN]] };
const P = [0, CAL.PY, CAL.PZ], B = bodyX(P, hips);
// leg() is in rest (standing) coordinates: thigh flexion f, knee flexion k (0 = straight); knees together (hip width)
const legW = (s, f, k) => { const L = leg(s, f, k); return { H: B.low(L.hip), K: B.low(L.knee), A: B.low(L.ankle) }; };
export const K0 = bisect(k => legW('left', CAL.F0, k).A[1] - CAL.ANK_Y, 30, 95);
const legAt = (s, u) => legW(s, lerp(CAL.F0, CAL.F1, u), lerp(K0, CAL.K1, u));
const shinAng = (s, u) => { const l = legAt(s, u), d = sub(l.A, l.K); return Math.atan2(d[2], -d[1]) / D2R; };   // + = shin tips forward
const A0ang = shinAng('left', 0);
const foot = s => ({ mode: 'free', frame: 'world', ankle: t => r4(legAt(s, tOf(t)).A),
  rot: [[[1, 0, 0], t => +(-(shinAng(s, tOf(t)) - A0ang)).toFixed(3)]],
  pole: t => { const l = legAt(s, tOf(t)), m = mul(add(l.A, l.H), 0.5); return r4(add(l.K, mul(sub(l.K, m), 2))); } });
export function armS(s) {
  const g = sg(s), S = B.shoulder(s), W = [g * CAL.HX, SEAT + CAL.WY, CAL.PZ + CAL.HZ];
  const E = midJoint(S, W, UA, FA, add(S, [g * 0.15, -0.3, -1]));
  const elb = Math.acos(dot(nrm(sub(S, E)), nrm(sub(W, E)))) / D2R;
  return { S, E, W, elb, reach: len(sub(W, S)) };
}
const hand = s => { const A = armS(s), g = sg(s);
  return { mode: 'free', frame: 'world', relax: 0, wrist: r4(A.W), finger: [0, 0, 1], normal: [0, -1, 0], poleUp: r4(add(A.E, mul(nrm([g * 0.15, 0, -1]), 0.3))) }; };
const PB = build(DUR, {
  pelvis: r4(P), hips, chest: { waist: [[[1, 0, 0], 0]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [], solve: { vars: [], reg: {} },
}, { tuck: tOf });
export const probe = { tOf, legAt, armS, K0, shinAng };
export default {
  id: 'h-chair-seated-knee-tuck', name: '坐椅后靠收腹抬膝', nameEn: 'Chair-Seated Knee Tuck',
  sourceBatch: 'fitness-b10',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: PB.tracks },
  pose: { base: PB.base, deltas: PB.deltas },
  highlight: { groups: ['abs', 'hip-flexors'], side: 'both', pulseTrack: 'tuck', pulseBase: 0.4 },
  camera: { dir: [-1, 0.25, 0.6], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee'], pad: 0.14, k: 1, drift: 0, at: 2.0, fitTimeline: true },
  frame: { mode: 'fit', width: 800, cx: 512, cy: 520 },
  stillAt: 2.0,
  shadow: { joints: [], blobs: [], bands: [] },
  props: [{ type: 'chair', at: [0, 0, CAL.CZ], yaw: 0, height: SEAT, width: 0.44, depth: 0.42 }],
  keyFrames: [0, 2.0, 3.8],
  qa: { pins: [{ c: 'handL', when: 'always' }, { c: 'handR', when: 'always' }], allowContact: ['thighL|thighR', 'shinL|shinR'] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
