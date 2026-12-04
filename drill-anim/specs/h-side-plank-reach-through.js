// h-side-plank-reach-through 侧桥穿手转体 (forearm side plank with reach-through / thread the needle) · fitness-b3 (Hark, 2026-12-04,
// branch qua/fitness-b3-hark).
// Straight-leg forearm side plank on the LEFT forearm (t-forearm-side-plank set-up: elbow under the shoulder, forearm flat on the mat
// pointing forward, palm down, legs straight and stacked, hips high, top arm straight up). The top (right) hand sweeps down in front
// of the chest and threads UNDER the trunk toward the back while the chest turns to face the mat; then the arm sweeps back up to the
// ceiling and the chest opens again. The hips stay lifted and stacked, the support forearm stays flat. Tempo 2-1-2 (thread 2 s, hold
// 1 s, open 2 s), 2 reps in 11 s, one side (left forearm down); the app mirrors for the other side.
// Closed form, no in-page solver (drill-anim/specs/_fb3h-body.mjs mirrors engine body()):
//   - body: pelvis / incline solved here so the left shoulder sits straight over the left elbow spot of t-forearm-side-plank
//     ([0, EY, EZ] + upper arm) and the bottom ankle at ANK_Y over the mat (same numbers as that spec);
//   - thread: the chest turns RHO deg about the axis waist -> LEFT shoulder (the support shoulder stays over its elbow, as the WGS twist
//     in drill-anim/specs/vid-c-worlds-greatest-stretch.js), the pelvis turns PEL_RHO of it about the body's long axis;
//   - right arm: free world hand built in the chest frame: straight sweep up -> front, then the elbow folds the forearm under the chest (see rightArm).
// Frame (t-forearm-side-plank): body cranial +X tilted up, front +Z (toward the camera), body left = down, mat top y = 0.
import { build, r4 } from '../lib/home-anim.mjs';
import { SHAPES, perFrame } from '../lib/flare2-r3.mjs';
import { REST, UA, FA, add, sub, mul, nrm, len, lerp, ez, bodyX, rotV, slerpV, dot } from './_fb3h-body.mjs';

const DUR = 11, REP = 5.5;
const EY = 0.048, WY = 0.031, EZ = -0.014, FAL = 0.228, ANK_Y = 0.086, AX = 0.045;   // t-forearm-side-plank
export const CAL = { RHO: 75, PEL_RHO: 0, POLE_ROT: -90, U_MID: [-0.6, -0.1, 1], U_IN: [0.3, -0.15, 1], F_IN: [1, -0.1, -0.2], BEND0: 0.55, L_UP: 0.481 };
// per-rep progress u (0 = arm up, 1 = threaded): up 0-0.25, thread 0.25-2.25, hold to 3.25, open to 5.25, up to 5.5
const uOf = t => { const x = ((t % REP) + REP) % REP; return x < 0.25 ? 0 : x < 2.25 ? ez((x - 0.25) / 2) : x < 3.25 ? 1 : x < 5.25 ? 1 - ez((x - 3.25) / 2) : 0; };
const hipsOf = (th, axis, pr) => ({ up: [1, 0, 0], front: [0, 0, 1], rot: [[[0, 0, 1], th], [axis, pr]] });
// static body: [Px, Py, th] with left shoulder over the elbow spot and the bottom ankle at ANK_Y (Newton on 3 unknowns)
const ankleRest = s => [s === 'left' ? AX : -AX, 0.0900, 0.0057];   // t-forearm-side-plank 0.0892 sat 0.4 mm past the straight leg on the armfix rest (engine clamped the ankles); 0.0935 bent the knees to 170
function solveBody() {
  let x = [-0.506, 0.341, 18.2];
  const F = v => { const X = bodyX([v[0], v[1], 0], hipsOf(v[2], [1, 0, 0], 0)); const S = X.shoulder('left'), A = X.low(ankleRest('left'));
    return [S[0] - 0, S[1] - (EY + UA), A[1] - ANK_Y]; };
  for (let it = 0; it < 30; it++) { const f = F(x), J = [];
    for (let j = 0; j < 3; j++) { const d = j < 2 ? 1e-5 : 1e-3, y = x.slice(); y[j] += d; const g = F(y); J.push(g.map((gi, i) => (gi - f[i]) / d)); }
    // J[j][i] = dF_i/dx_j; solve 3x3 by Cramer
    const M = [[J[0][0], J[1][0], J[2][0]], [J[0][1], J[1][1], J[2][1]], [J[0][2], J[1][2], J[2][2]]];
    const det = m => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
    const D = det(M); const dx = [0, 1, 2].map(k => det(M.map((row, i) => row.map((v, j) => j === k ? -f[i] : v))) / D);
    x = x.map((v, i) => v + dx[i]); if (Math.hypot(...dx.slice(0, 2)) < 1e-7) break; }
  return x;
}
export const BODY = solveBody();
const LONG = (() => { const th = BODY[2] * Math.PI / 180; return [Math.cos(th), Math.sin(th), 0]; })();   // body long axis (toward the head)
function state(t) {
  const u = uOf(t), rho = CAL.RHO * u, pr = CAL.PEL_RHO * rho;
  const hips = hipsOf(BODY[2], LONG, pr);
  const X0 = bodyX([BODY[0], BODY[1], 0], hips);
  const LS = X0.shoulder('left'), axis = nrm(sub(LS, X0.W));
  // the chest turn is rho in total; the pelvis already carries pr of it about LONG, the waist adds the rest about waist->left shoulder
  const waist = [[axis, rho - pr]];
  return { u, rho, pr, hips, waist, axis, X: bodyX([BODY[0], BODY[1], 0], hips, waist) };
}
// right arm, in the chest's own frame (rest directions carried by the posed chest, X.dirUp), so it turns with the chest:
//   upper arm U: from straight up (world) over the front (rest +Z) to U_IN (mostly forward of
//   the chest, a little across), a normalised quadratic Bezier; straight until BEND0, then the elbow folds: the forearm F turns from
//   U to F_IN (across under the chest toward the body's left side, i.e. toward the back of the side plank) - the upper arm clears the
//   chest by pointing forward of it, the forearm lies under the chest above the mat (v2 straight-arm thread went 11-18 cm into the
//   trunk: a straight arm from the top shoulder cannot pass under the chest);
//   palm: the straight sweep's direction of travel (forward, then down), then toward the mat under the chest;
//   elbow pole: the straight-arm pole that kept the elbow untwisted in v3 (travel direction turned -90 deg about the arm) blended
//   into the bend direction as the elbow folds.
const RZ = [0, 0, 1], UP0 = [0, 1, 0];   // start: straight up to the ceiling (world), as t-forearm-side-plank
const bez = (A, M, B, e) => { const C = sub(mul(M, 2), mul(add(A, B), 0.5)); return nrm(add(add(mul(A, (1 - e) ** 2), mul(C, 2 * e * (1 - e))), mul(B, e * e))); };
const bendOf = u => ez((u - CAL.BEND0) / (1 - CAL.BEND0));
function rightArm(t) {
  const S = state(t), RS = S.X.shoulder('right'), u = S.u, D = v => nrm(S.X.dirUp(v));
  const uS = Math.min(1, u / CAL.BEND0 * 0.6 + Math.max(0, u - CAL.BEND0) / (1 - CAL.BEND0) * 0.4);   // sweep parameter 0..1
  const U = bez(UP0, D(nrm(CAL.U_MID)), D(nrm(CAL.U_IN)), uS);
  const bend = bendOf(u), F = slerpV(U, D(nrm(CAL.F_IN)), bend);
  const E = add(RS, mul(U, UA)); let W = add(E, mul(F, FA * (bend > 0 ? 1 : 0.9995)));
  if (bend === 0) W = add(RS, mul(U, UA + FA - 0.0004));
  // travel direction of the straight sweep (numerical), palm normal and straight-arm pole
  const U2 = bez(UP0, D(nrm(CAL.U_MID)), D(nrm(CAL.U_IN)), Math.min(1, uS + 0.01)), Uq = bez(UP0, D(nrm(CAL.U_MID)), D(nrm(CAL.U_IN)), Math.max(0, uS - 0.01));
  let tr = sub(U2, Uq); tr = len(tr) < 1e-6 ? D(RZ) : nrm(sub(tr, mul(U, dot(tr, U))));
  const down = [0, -1, 0];
  let n = slerpV(tr, down, bend); n = nrm(sub(n, mul(F, dot(n, F))));
  const pStraight = rotV(mul(tr, -1), U, CAL.POLE_ROT);
  const pBend = len(sub(U, F)) > 1e-4 ? nrm(sub(U, F)) : pStraight;
  const pole = add(E, mul(nrm(slerpV(pStraight, pBend, Math.min(1, bend * 3))), 0.3));
  return { W, finger: F, normal: n, pole, E };
}
const P = build(DUR, {
  pelvis: r4([BODY[0], BODY[1], 0]),
  hips: { up: [1, 0, 0], front: [0, 0, 1], rot: [[[0, 0, 1], +BODY[2].toFixed(4)], [r4(LONG), t => +state(t).pr.toFixed(4)]] },
  chest: { waist: [[t => r4(state(t).axis), t => +(state(t).rho - state(t).pr).toFixed(4)]] },
  hands: {
    left: { mode: 'free', frame: 'world', wrist: [0, WY, EZ + FAL], finger: [0, 0, 1], normal: [0, -1, 0], pole: [0, -0.6, -0.4] },
    right: { mode: 'free', frame: 'world', relax: 0, wrist: t => r4(rightArm(t).W), finger: t => r4(rightArm(t).finger), normal: t => r4(rightArm(t).normal), pole: t => r4(rightArm(t).pole) },
  },
  feet: {
    left: { mode: 'free', frame: 'hips', ankle: ankleRest('left'), poleLow: [0.07, 0.5, 0.4], rot: [] },
    right: { mode: 'free', frame: 'hips', ankle: ankleRest('right'), poleLow: [-0.07, 0.5, 0.4], rot: [] },
  },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { thread: uOf });
export const probe = { state, rightArm, BODY };
export default {
  id: 'h-side-plank-reach-through', name: '侧桥穿手转体', nameEn: 'Side Plank Reach-Through',
  sourceBatch: 'fitness-b3',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: { fps: 30, hands: { left: perFrame(DUR, () => SHAPES.flat), right: perFrame(DUR, () => SHAPES.rest) } },
  highlight: { groups: ['obliques', 'abs'], side: 'both', pulseTrack: 'thread', pulseBase: 0.35 },
  camera: { dir: [0.3, 0.25, 1], fit: ['head', 'leftPalm', 'rightPalm', 'leftElbow', 'leftToe', 'rightToe', 'pelvis', 'rightElbow'], pad: 0.14, k: 1, drift: 0, at: 2.8, fitTimeline: true },
  frame: { mode: 'fit', width: 820, cx: 512, cy: 540 },
  stillAt: 2.8,
  shadow: { joints: [], blobs: [], bands: [] },
  props: [{ type: 'mat', at: [-0.45, 0, 0.05], size: [1.83, 0.61, 0.006] }],
  keyFrames: [0.1, 1.25, 2.8, 4.25],
  qa: { pins: [{ c: 'handL', when: 'always' }], jointPins: [{ j: 'leftElbow' }, { j: 'leftAnkle' }], allowContact: [] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
