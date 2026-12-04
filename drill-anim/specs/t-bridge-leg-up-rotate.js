// t-bridge-leg-up-rotate 臀桥单腿上举左右转 (single-leg glute bridge with hip rotation) · fitness-b3 (Hark, 2026-12-04,
// branch qua/fitness-b3-hark).
// Lying on the back, knees bent, feet flat hip-width on the mat, arms long on the mat ~20 deg out, palms down. Press the hips up into a
// bridge (shoulders on the mat, shoulders - hips - knees in one line), straighten the RIGHT leg toward the ceiling, then keep the hips
// high and turn the pelvis to one side (the raised leg tips with it), back to centre, to the other side, back to centre; lower the
// leg, raise the LEFT leg and repeat; lower the leg and the hips. The planted foot stays flat and still the whole time. What sets it
// apart from h-bridge-march / glute-max-A (single-leg bridge) is the pelvis turning about the long axis of the body.
// Tempo: hips up 1 s; leg up 1 s; each turn 2-1-2 (turn 2 s, hold 1 s, back 2 s), outward side first then inward; leg down 1 s;
// other leg; hips down 1 s. One loop = both legs, 27 s.
// Closed form, no in-page solver (drill-anim/specs/_fb3h-body.mjs mirrors engine body()):
//   - the upper back contact S0 (a rest point on the back at shoulder-blade height) stays on the mat point it rests on lying down:
//     the chest tilts CHEST deg about it and the pelvis BR deg (hips rot about world Z); the pelvis turn ROLL is a rotation about the
//     body's long axis applied after the tilt, and the waist takes the inverse turn, so the chest never rolls (both shoulders down);
//     the pelvis position follows from the contact (the turn pivots about the posed waist);
//   - the planted foot is a floor foot (flat, pinned); the moving leg is a free world foot: planted pose (flat, the floor foot's
//     ankle height from the hub floor-foot table, see FOOT0) <-> straight leg (knee 178) at hip flexion FLEX so it points at the ceiling
//     with the hips up, carried by the pelvis turn; ankle path = hip-relative direction slerp + length blend, foot rotation slerp;
//   - arms = the approved supine floor arms (drill-anim/lib/neck-relief-floor-r1.mjs supineBody, h-bridge-march-r3);
//   - head: v5r2 chin-in flexion = chest tilt, so the back of the head stays on the mat while the chest slopes.
// Frame (supine): head -X, face up +Y, body left -Z, mat top y = 0.
import { build, r4 } from '../lib/home-anim.mjs';
import { perFrame } from '../lib/flare2-r2.mjs';
import { supineBody, MAT } from '../lib/neck-relief-floor-r1.mjs';
import { REST, TH, SH, sg, add, sub, mul, nrm, len, lerp, ez, bodyX, reach, rotV, qList, qSlerp, qToAxisDeg, qRot, slerpV } from './_fb3h-body.mjs';

export const DUR = 27;
export const CAL = { BR: 40, CHEST: 13, ROLL: 20, S0: [0, 1.31, -0.105], FX: 0.56, FZ: 0.11, PF: 20, HEAD: 2.1, HEAD0: -6, DROP0: 0.010, CDROP: 0.003 };
const P0 = [0, 0.122, 0];
const B0 = supineBody();
// schedule (s)
const T = { up: [0.3, 1.3], down: [25.3, 26.3] };
const LEGS = [{ side: 'right', up: [1.3, 2.3], down: [12.3, 13.3], t0: 2.3 }, { side: 'left', up: [13.3, 14.3], down: [24.3, 25.3], t0: 14.3 }];
const win = (t, a, b) => ez((t - a) / (b - a));
const bridgeK = t => win(t, T.up[0], T.up[1]) * (1 - win(t, T.down[0], T.down[1]));
// turn: + = pelvis turns about the long axis so its front faces body left (left hip drops, a raised leg tips to the left); per leg: outward (toward the raised leg's side) 2-1-2, then inward 2-1-2
const turnOf = t => { for (const L of LEGS) { const x = t - L.t0; if (x < 0 || x >= 10) continue;
    const s = L.side === 'right' ? -1 : 1, one = y => y < 2 ? ez(y / 2) : y < 3 ? 1 : ez((5 - y) / 2);
    return x < 5 ? s * one(x) : -s * one(x - 5); } return 0; };
const legW = (t, side) => { const L = LEGS.find(l => l.side === side); return win(t, L.up[0], L.up[1]) * (1 - win(t, L.down[0], L.down[1])); };
const hipsOf = (br, axis, roll) => ({ up: [-1, 0, 0], front: [0, 1, 0], rot: [[[0, 0, 1], br], [axis, roll]] });
export const C = add([0, -CAL.CDROP, 0], add(P0, bodyX(P0, { up: [-1, 0, 0], front: [0, 1, 0], rot: [] }).up(CAL.S0).map((x, i) => x - P0[i])));
function state(t) {
  const k = bridgeK(t), br = CAL.BR * k, ch = CAL.CHEST * k, roll = CAL.ROLL * turnOf(t);
  const axis = [-Math.cos(br * Math.PI / 180), -Math.sin(br * Math.PI / 180), 0];          // long axis toward the head after the tilt
  const hips = hipsOf(br, axis, roll), waist = [[axis, -roll], [[0, 0, 1], ch - br]];
  // pelvis position: the chest maps S0 onto C. chest = Rz(ch) * basis; up(S0) = W + Rz(ch) B (S0 - waist), W = low(waist)
  const Xz = bodyX([0, 0, 0], hips, waist);                                                 // P = 0 probe
  const P = add(sub(C, Xz.up(CAL.S0)), [0, -(CAL.DROP0 - CAL.CDROP) * (1 - k), 0]);   // lying: whole body DROP0 lower (sandbox v1: trunk 11.7 mm up)
  return { k, br, ch, roll, axis, hips, waist, P, X: bodyX(P, hips, waist) };
}
// planted foot: flat, heading +X, ankle at the hub floor-foot height (pitch 0: 0.0840 m, drill-anim/specs/vid-c-worlds-greatest-stretch.js FOOT)
const FOOT0 = 0.0840, LEGR = reach(TH, SH, 176);
const plantA = s => [CAL.FX, FOOT0, -sg(s) * CAL.FZ];
const qPlant = qList([[[0, 1, 0], 90]]);
function movingFoot(t, s) {
  const S = state(t), w = legW(t, s), H = S.X.hip(s);
  // raised: straight leg pointing at the ceiling at zero turn, carried by the turn
  const up = rotV([0, 1, 0], S.axis, S.roll), alpha = 90;
  const qUp = qList([[[1, 0, 0], -90], [[0, 1, 0], 90], [[0, 0, 1], alpha - CAL.PF], [S.axis, S.roll]]);
  const rA = sub(plantA(s), H), dir = slerpV(rA, up, w), L = lerp(len(rA), LEGR, w);
  const A = add(add(H, mul(dir, L)), [0, 0.06 * Math.sin(Math.PI * w), 0]);
  const q = qSlerp(qPlant, qUp, w);
  const toe = qRot(q, [0, 0, 1]);
  const mid = lerp(H, A, 0.5), poleP = add(mid, [0.25, 0.5, -sg(s) * 0.035]), poleU = add(mid, mul(toe, 0.6));
  return { A, rot: qToAxisDeg(q), pole: lerp(poleP, poleU, w) };
}
const footDesc = s => ({ mode: 'free', frame: 'world', ankle: t => r4(movingFoot(t, s).A),
  rot: [[t => r4(movingFoot(t, s).rot[0]), t => +movingFoot(t, s).rot[1].toFixed(4)]], pole: t => r4(movingFoot(t, s).pole) });
const P = build(DUR, {
  pelvis: t => r4(state(t).P),
  hips: { up: [-1, 0, 0], front: [0, 1, 0], rot: [[[0, 0, 1], t => +state(t).br.toFixed(4)], [t => r4(state(t).axis), t => +state(t).roll.toFixed(4)]] },
  chest: { waist: [[t => r4(state(t).axis), t => +(-state(t).roll).toFixed(4)], [[0, 0, 1], t => +(state(t).ch - state(t).br).toFixed(4)]] },
  // supine floor arms, palms 1.3 cm closer to the head than supineBody: with the shoulders carried toward the head by the bridge the
  // original spot was a few mm past the straight arm (engine clamped the trunk, sandbox v1)
  hands: Object.fromEntries(['left', 'right'].map(s => [s, { ...B0.hands[s], at: [0.02, B0.hands[s].at[1]] }])),
  feet: { left: footDesc('left'), right: footDesc('right') },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { lift: bridgeK, turn: t => Math.abs(turnOf(t)) });
export const probe = { state, movingFoot, plantA, LEGR };
export default {
  id: 't-bridge-leg-up-rotate', name: '臀桥单腿上举左右转', nameEn: 'Single-Leg Bridge with Hip Turn',
  sourceBatch: 'fitness-b3',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: { fps: 30, head: perFrame(DUR, t => [+(CAL.HEAD0 + CAL.HEAD * state(t).ch).toFixed(2), 0, 0]) },
  highlight: { groups: ['glute-max', 'obliques'], side: 'both', pulseTrack: 'turn', pulseBase: 0.35 },
  camera: { dir: [0.45, 0.6, 0.8], fit: ['head', 'pelvis', 'leftKnee', 'rightKnee', 'leftToe', 'rightToe', 'leftPalm', 'rightPalm'], pad: 0.13, k: 1, drift: 0, at: 4.0, fitTimeline: true },
  frame: { mode: 'fit', width: 900, cx: 512, cy: 540 },
  stillAt: 4.0,
  shadow: { joints: [], blobs: [], bands: [] },
  props: [{ ...MAT, at: [0.05, 0, 0] }],
  keyFrames: [0.2, 2.3, 4.5, 9.5, 15.5],
  qa: { pins: [{ c: 'handL', when: 'always' }, { c: 'handR', when: 'always' }], straight: [], allowContact: ['upperArmL|torso', 'upperArmR|torso'] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
