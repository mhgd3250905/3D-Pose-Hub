// h-towel-isometric-press 坐椅压毛巾静力推举 (Seated Towel Isometric Press) · fitness-r14 第二路 (Hark hark-r40, 2026-12-06, branch hark/fitness-r14-l2).
// Seated tall on a sturdy chair, feet flat (body, chair and feet of h-chair-seated-db-shoulder-press). A long towel runs across the seat
// under both thighs; each hand holds one end. 1) From resting on the thighs, bring the fists up to the front of the shoulders, palms
// forward, each elbow straight under its hand (the towel goes taut); 2) push up hard against the towel for 6 s while the hands stay
// where they are; 3) let go of the effort and lower the hands back to the thighs; rest 2 s, next rep.
// 10 s loop (300 frames): rest 0-1.0 s, lift 1.0-2.0 s, hold 2.0-8.0 s, lower 8.0-9.0 s, rest 9.0-10.0 s (f0 == f300).
// Closed form on the training-human-v3-armfix rest (drill-anim/specs/_home-armfix-r1.mjs), no solver. Pelvis, hips, chest fixed;
// only the arms move, driven by the lift progress p (chest coordinates = rest coordinates shifted by PEL - REST.pelvis).
// Arms: upper arm direction slerps A_REST -> A_HOLD and the forearm F_REST -> up (reverse-curl path: the palm turns with the
// forearm from facing down on the thigh to facing forward at the shoulder; thumbs stay medial). Hand frame as h-towel-overhead-side-bend.
// Effort during the hold is shown by the highlight pulse only (track push); the hands do not move during the hold.
// Grip: v5.grip right + v5.grip2 left (r 16 mm, no dumbbell). Towel: spec bands from each grip channel centre (fixed in the hand bone)
// down the outside of the thigh (static world waypoints TW: thigh outer side, thigh outer-bottom edge) and across the seat under both
// thighs (pressed into the seat pad), as straight segments (taut).
// Frame: +Z front, +X = body left, floor y = 0.
import { build, REST, UA, FA, sg, r4 } from './_home-armfix-r1.mjs';
import { add, sub, mul, nrm, dot, cross, ez, slerpV } from './_fb3h-body.mjs';

const DUR = 10.0, D2R = Math.PI / 180;
export const CAL = { PEL: [0, 0.602, 0.045], HOLD_IN: 52, HOLD_FWD: 40, REST_E: [0.2, -1, 0.15], REST_W: [0.183, -0.329, 0.203],
  CX: -0.09564, CY: -0.02992, DBZ: -0.006,
  TW: { up: [0.20, 0.52, 0.30], low: [0.185, 0.463, 0.30] }, SEAT_Y: 0.457, TR: 0.011 };
export const pOf = t => t < 5 ? ez((t - 1.0) / 1.0) : 1 - ez((t - 8.0) / 1.0);
const D = sub(CAL.PEL, REST.pelvis);
const PF = { left: [[0.98253144, 0.05483374, 0.17783482], [0.06068526, -0.99777448, -0.02762938]],
  right: [[-0.98253144, 0.05483374, 0.17783482], [-0.06068526, -0.99777448, -0.02762938]] };
// hold: upper arm HOLD_IN deg below horizontal... elbow interior angle HOLD_IN, upper arm swung HOLD_FWD deg forward of lateral
function holdA(g) { const c = Math.cos(CAL.HOLD_IN * D2R), h = Math.sqrt(1 - c * c);
  return nrm([g * h * Math.cos(CAL.HOLD_FWD * D2R), -c, h * Math.sin(CAL.HOLD_FWD * D2R)]); }
function restAF(g) { const S = REST.shoulder(g > 0 ? 'left' : 'right');
  const E = add(S, mul(nrm([g * CAL.REST_E[0], CAL.REST_E[1], CAL.REST_E[2]]), UA));
  const W0 = [g * CAL.REST_W[0], S[1] + CAL.REST_W[1], CAL.REST_W[2]];
  return { a: nrm(sub(E, S)), F: nrm(sub(W0, E)) }; }
// palm normal from forearm: rotate F by +90 deg about the medial-lateral axis (reverse curl), orthogonalised
const palmOf = F => { const n0 = [0, -F[2], F[1]]; return nrm(sub(n0, mul(F, dot(n0, F)))); };
export function arm(t, s) {
  const g = sg(s), p = pOf(t), R0 = restAF(g);
  const a = slerpV(R0.a, holdA(g), p), F = slerpV(R0.F, [0, 1, 0], p), n = palmOf(F);
  const S = REST.shoulder(s), E = add(S, mul(a, UA)), W = add(E, mul(F, FA));
  const pole = add(E, mul(nrm(sub(sub(E, S), mul(F, dot(sub(E, S), F)))), 0.3));
  const xL = s === 'left' ? F : mul(F, -1), yL = mul(n, -1), zL = cross(xL, yL);
  const Rm = v => add(add(mul(xL, v[0]), mul(yL, v[1])), mul(zL, v[2]));
  return { a, F, n, E, W, pole, finger: Rm(PF[s][0]), normal: Rm(PF[s][1]) };
}
const hand = s => ({ mode: 'free', frame: 'chest', relax: 0, wrist: t => r4(arm(t, s).W), finger: t => r4(arm(t, s).finger),
  normal: t => r4(arm(t, s).normal), poleUp: t => r4(arm(t, s).pole) });
const P = build(DUR, {
  pelvis: CAL.PEL,
  hips: { up: [0, 1, 0], front: [0, 0, 1] },
  chest: { waist: [[[1, 0, 0], 0]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: {
    left: { mode: 'floor', at: [0.145, 0.42], heading: 6, pitch: 0, poleLow: [0.16, 0.55, 1.0] },
    right: { mode: 'floor', at: [-0.145, 0.42], heading: -6, pitch: 0, poleLow: [-0.16, 0.55, 1.0] },
  },
  constraints: [], solve: { vars: [], reg: {} },
}, { lift: pOf, push: pOf });
export const probe = { pOf, arm, D };
const GRIP = { cx: CAL.CX, cy: CAL.CY, r: 0.016, thumbXs: -0.06, thumbLift: 0.006, dumbbell: false };
const TC = '#b9b2a4';
const wp = (k, g) => r4([g * CAL.TW[k][0], CAL.TW[k][1], CAL.TW[k][2]]);
const towel = [
  { type: 'band', from: { bone: 'leftHand', offset: [-CAL.CX, CAL.CY, CAL.DBZ] }, to: wp('up', 1), r: CAL.TR, sag: 0, colour: TC },
  { type: 'band', from: wp('up', 1), to: wp('low', 1), r: CAL.TR, sag: 0, colour: TC },
  { type: 'band', from: wp('low', 1), to: r4([0.15, CAL.SEAT_Y, CAL.TW.low[2]]), r: CAL.TR, sag: 0, colour: TC },
  { type: 'band', from: r4([0.15, CAL.SEAT_Y, CAL.TW.low[2]]), to: r4([-0.15, CAL.SEAT_Y, CAL.TW.low[2]]), r: CAL.TR, sag: 0, colour: TC },
  { type: 'band', from: r4([-0.15, CAL.SEAT_Y, CAL.TW.low[2]]), to: wp('low', -1), r: CAL.TR, sag: 0, colour: TC },
  { type: 'band', from: wp('low', -1), to: wp('up', -1), r: CAL.TR, sag: 0, colour: TC },
  { type: 'band', from: wp('up', -1), to: { bone: 'rightHand', offset: [CAL.CX, CAL.CY, CAL.DBZ] }, r: CAL.TR, sag: 0, colour: TC },
];
export default {
  id: 'h-towel-isometric-press', name: '坐椅压毛巾静力推举', nameEn: 'Seated Towel Isometric Press',
  sourceBatch: 'fitness-r14',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  v5: { grip: { side: 'right', ...GRIP }, grip2: { side: 'left', ...GRIP } },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['deltoids', 'triceps'], side: 'both', pulseTrack: 'push', pulseBase: 0.3 },
  camera: { dir: [0.42, 0.16, 1.0], fit: ['head', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow'],
    pad: 0.16, k: 0.88, drift: 0, at: 5.0, fitTimeline: true },
  frame: { mode: 'fit', width: 900, height: 820, cx: 512, cy: 530 },
  stillAt: 5.0,
  shadow: { joints: [], blobs: [], bands: [] },
  props: [{ type: 'chair', at: [0, 0, 0.06], yaw: 0, height: 0.45, width: 0.46, depth: 0.50, back: 0.36 }, ...towel],
  keyFrames: [0.5, 1.5, 5.0, 8.5],
  qa: { pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }], allowContact: [] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
