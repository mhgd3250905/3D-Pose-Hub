// h-band-d2-raise 弹力带单臂斜上拉 (band D2 diagonal raise) · fitness-r14 batch 13 (qua, 2026-12-06, branch qua/fitness-r14).
// Standing, feet about shoulder-width, one end of a light band stepped on under the left foot; the right fist holds the other end.
// Start: right fist in front of the left hip, arm nearly straight, palm toward the body (the chest turned a little to the left).
// Pull on a diagonal across the front of the chest, up and out to about 45 deg above the horizontal over the right shoulder, elbow
// nearly straight (>= 172 deg), thumb turned up and back (palm forward-out); then lower slowly along the same line back to the start.
// The left arm hangs by the side; feet, pelvis and legs do not move. Right arm shown; the app mirrors. 2 reps x 3.5 s = 7 s:
// 0.3 still, 1.2 raise, 0.4 top, 1.3 lower, 0.3 still. First frame = last frame.
// Closed form, no solver: standing body as h-db-single-arm-snatch STAND (ankles fixed, feet turned out HD deg). The waist turns about
// the vertical by TURN*(1-p) (p = raise progress) so the right shoulder comes forward at the start. Right arm in WORLD coordinates:
// upper-arm direction a and forearm direction F are slerped along three keys on p (start = two-bone IK toward W0 in front of the left
// hip with the elbow turned out and forward (POLE0) at E0 = 166 deg, round 2: a straight arm across the chest sank the upper arm into it;
// middle = forward at shoulder height; top = up and out 45 deg in the scapular plane; middle / top forearms bent toward the palm side
// by 180 - elbow), the palm normal n is slerped back -> down -> forward-out (thumb up and back at the top). Fist = the v5.grip fist channel (h-supine-band-leg-press /
// h-band-bent-over-row way, no dumbbell). Band: one `band` strand from the right fist to a floor point at the inner edge of the left
// forefoot, then a floor strand under the left foot to its outer edge (h-standing-single-arm-band-curl way).
// Frame: +Z front, +X = body left, floor y = 0.
import { build, REST, UA, FA, sg, r4 } from './_home-armfix-r1.mjs';
import { add, sub, mul, nrm, dot, cross, len, bodyX, ez, slerpV, rotV, midJoint } from './_fb3h-body.mjs';
import { D2R } from './_fr14q.mjs';

const DUR = 7, REP = 3.5;
export const CAL = { ANK: [0.165, 0.084, 0.04], HD: 10, P: [0, 0.952, 0.0], TURN: 30,
  W0: [0.06, 1.07, 0.44],                                   // start wrist target (world): in front of the left hip
  MID: [-0.12, 0.02, 1], TOP: [-0.66, 0.66, 0.30],           // upper-arm directions (world), right arm
  E0: 166, EM: 174, ET: 176, POLE0: [-1, 0, 0.6],                                  // elbow angle at start / middle / top
  N0: [-0.3, -0.3, -1], NM: [-0.1, -1, 0.1], NT: [-0.45, 0.1, 1],   // palm normal (world): toward the body -> down -> forward-out
  CX: -0.09564, CY: -0.02992, ETW: 0,
  EXIT: [0.112, 0.006, 0.105], OUTER: [0.232, 0.006, 0.085] };
const seg = (t, a, b) => ez((t - a) / (b - a));
const loc = t => ((t % REP) + REP) % REP;
// p = 0 start (fist by the left hip), 1 top (up and out over the right shoulder)
export const pOf = t => { t = loc(t); return t < 1.7 ? seg(t, 0.3, 1.5) : 1 - seg(t, 1.9, 3.2); };
const hips = { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], 0]] };
const turnOf = p => CAL.TURN * (1 - p);
const shoulderAt = (p, s) => bodyX(CAL.P, hips, [[[0, 1, 0], turnOf(p)]]).shoulder(s);
const S0 = shoulderAt(0, 'right');
const reachOf = e => Math.sqrt(UA * UA + FA * FA - 2 * UA * FA * Math.cos(e * D2R));
// start: wrist on the line toward W0 at the reach of elbow E0, elbow turned out and forward (POLE0) so the upper arm stays off the chest
const W0r = add(S0, mul(nrm(sub(CAL.W0, S0)), reachOf(CAL.E0)));
const E0p = midJoint(S0, W0r, UA, FA, add(S0, CAL.POLE0));
const A0 = nrm(sub(E0p, S0)), F0 = nrm(sub(W0r, E0p));
const key3 = (p, a, b, c) => p < 0.5 ? slerpV(a, b, p * 2) : slerpV(b, c, (p - 0.5) * 2);
const lin3 = (p, a, b, c) => p < 0.5 ? a + (b - a) * p * 2 : b + (c - b) * (p - 0.5) * 2;
const PF = { left: [[0.98253144, 0.05483374, 0.17783482], [0.06068526, -0.99777448, -0.02762938]],
  right: [[-0.98253144, 0.05483374, 0.17783482], [-0.06068526, -0.99777448, -0.02762938]] };
function frameOf(s, S, a, F, nk) {
  const g = sg(s), E = add(S, mul(a, UA)), W = add(E, mul(F, FA));
  const n = nrm(sub(nk, mul(F, dot(nk, F))));
  const xL = s === 'left' ? F : mul(F, -1), yL = mul(n, -1), zL = cross(xL, yL);
  const R = v => add(add(mul(xL, v[0]), mul(yL, v[1])), mul(zL, v[2]));
  const SW = nrm(sub(W, S)), d = sub(a, F), perp = sub(d, mul(SW, dot(d, SW)));
  const pole = add(E, mul(len(perp) > 1e-6 ? nrm(perp) : nrm([g, 0, -0.5]), 0.3));
  const elbow = Math.acos(Math.max(-1, Math.min(1, dot(mul(a, -1), F)))) / D2R;
  return { S, E, W, F, n, a, elbow, pole, finger: R(PF[s][0]), normal: R(PF[s][1]) };
}
export function arm(t, s) {
  const p = pOf(t), S = shoulderAt(p, s);
  if (s === 'left') return frameOf(s, S, nrm([0.12, -1, 0.03]), nrm([0.08, -1, 0.09]), [-1, 0, 0]);
  const a = key3(p, A0, nrm(CAL.MID), nrm(CAL.TOP)), nk = key3(p, nrm(CAL.N0), nrm(CAL.NM), nrm(CAL.NT));
  const bend = (aa, nn, el) => { const b = nrm(sub(nn, mul(aa, dot(nn, aa))));          // forearm bent toward the palm side
    return nrm(add(mul(aa, Math.cos((180 - el) * D2R)), mul(b, Math.sin((180 - el) * D2R)))); };
  const FM = bend(nrm(CAL.MID), nrm(CAL.NM), CAL.EM), FT = bend(nrm(CAL.TOP), nrm(CAL.NT), CAL.ET);
  const F = key3(p, F0, FM, FT);
  return frameOf(s, S, a, F, nk);
}
// optional hub elbowTwist table on p (filled from a read-only probe if V5 shows a forearm twist)
const TW = [[0, 0], [1, 0]];
const twAt = p => { for (let i = 1; i < TW.length; i++) if (p <= TW[i][0]) { const [a, u] = TW[i - 1], [b, v] = TW[i]; return u + (v - u) * (p - a) / ((b - a) || 1); } return TW[TW.length - 1][1]; };
const hand = s => ({ mode: 'free', frame: 'world', relax: 0, wrist: t => r4(arm(t, s).W), finger: t => r4(arm(t, s).finger), normal: t => r4(arm(t, s).normal),
  pole: t => r4(arm(t, s).pole), ...(CAL.ETW && s === 'right' ? { elbowTwist: t => +(CAL.ETW * twAt(pOf(t))).toFixed(3) } : {}) });
const ankle = s => [sg(s) * CAL.ANK[0], CAL.ANK[1], CAL.ANK[2]];
const foot = s => { const h = sg(s) * CAL.HD * D2R;
  return { mode: 'free', frame: 'world', ankle: r4(ankle(s)), rot: [[[0, 1, 0], sg(s) * CAL.HD], [[1, 0, 0], 0]], pole: r4(add(ankle(s), [2 * Math.sin(h), 0.5, 2 * Math.cos(h)])) }; };
const P = build(DUR, {
  pelvis: CAL.P,
  hips,
  chest: { waist: [[[0, 1, 0], t => +turnOf(pOf(t)).toFixed(3)]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [], solve: { vars: [], reg: {} },
}, { raise: pOf });
export const probe = { pOf, arm, shoulderAt, A0, F0 };
const GRIP = { cx: CAL.CX, cy: CAL.CY, r: 0.016, thumbXs: -0.06, thumbLift: 0.006, dumbbell: false };
const FIST = { bone: 'rightHand', offset: [CAL.CX, CAL.CY, 0] };
const BAND = { r: 0.008, sag: 0, colour: '#b5523f', required: true };
export default {
  id: 'h-band-d2-raise', name: '弹力带单臂斜上拉', nameEn: 'Band D2 Diagonal Raise',
  sourceBatch: 'fitness-r14',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  v5: { grip: { side: 'right', ...GRIP } },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['deltoids', 'rotator-cuff'], side: 'right', pulseTrack: 'raise', pulseBase: 0.3 },
  camera: { dir: [-0.4, 0.15, 1], fit: ['head', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee'], pad: 0.14, k: 1, drift: 0, at: 1.7, fitTimeline: true },
  frame: { mode: 'fit', width: 800, cx: 512, cy: 520 },
  stillAt: 1.7,
  shadow: { joints: [], blobs: [], bands: [] },
  props: [{ type: 'band', from: FIST, to: CAL.EXIT, ...BAND }, { type: 'band', from: CAL.EXIT, to: CAL.OUTER, r: 0.006, sag: 0, colour: BAND.colour }],
  keyFrames: [0.2, 0.9, 1.7, 2.6],
  qa: { pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }],
    straight: [{ j: 'elbow.right', min: 172, when: 'params.raise>0.999' }], allowContact: [] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
