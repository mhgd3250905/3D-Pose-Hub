// h-side-plank-reach-through-straight 侧桥穿手转体（直臂版）(straight-arm side plank reach-through / thread the needle) · fitness-b4
// (Hark, 2026-12-04, branch qua/fitness-b4-hark). Straight-arm redo of the forearm version on qua/fitness-b3-hark (h-side-plank-reach-through,
// not passing: upper arm 7 cm into the trunk, elbow twist -128 deg, hand into the mat).
// Straight-arm side plank on the LEFT hand: palm flat on the mat right under the shoulder, fingers toward the head, elbow straight; legs
// straight and stacked, hips lifted in one line. The top (right) arm first reaches straight up to the ceiling, then the chest turns toward
// the mat and the straight right arm sweeps down in front of the chest and threads through the gap between the chest and the mat toward
// the back (palm up, the arm turns with the chest as one piece, no twist at the elbow), holds 1 s, and sweeps back up to the ceiling as the
// chest opens again. Tempo 2-1-2, 2 reps in 11 s, one side (left hand down); the app mirrors for the other side.
// Closed form, no in-page solver (drill-anim/specs/_fb3h-body.mjs mirrors engine body()):
//   - body: pelvis / incline solved so the left shoulder sits straight over the left wrist at arm length (elbow 177 deg) and the bottom
//     ankle at ANK_Y over the mat (t-forearm-side-plank foot height);
//   - thread: the chest turns RHO deg about the axis waist -> LEFT shoulder (the support shoulder stays over its hand), the pelvis turns
//     PEL_RHO of it about the body's long axis, and the hips lift HIP_UP deg in the body plane (pike) at the thread;
//   - right arm: straight; one rigid rotation (chest frame) from "straight up" to A_IN_W (world direction at the hold) carries the arm and the hand together (so the palm
//     turns from the front to up toward the chest without any roll at the elbow); elbow pole opposite the palm.
// Frame (t-forearm-side-plank): body cranial +X tilted up, front +Z (toward the camera), body left = down, mat top y = 0.
import { build, r4 } from '../lib/home-anim.mjs';
import { SHAPES, perFrame } from '../lib/flare2-r3.mjs';
import { UA, FA, add, sub, mul, nrm, len, dot, cross, ez, bodyX, reach, qAxis, qMul, qRot, qSlerp } from './_fb3h-body.mjs';

const DUR = 11, REP = 5.5;
const WY = 0.031, ANK_Y = 0.092, AX = 0.045;
export const CAL = { RHO: 115, PEL_RHO: 0.25, HIP_UP: 0, A_IN_W: [-0.33, -0.87, -0.37], ELB: 172, ELB_SUP: 168, LAG: 1.0, TIP: 0.17, TIP_Y: 0.0 };
const LA = reach(UA, FA, CAL.ELB_SUP), LR = reach(UA, FA, CAL.ELB);
// per-rep progress u (0 = arm up, 1 = threaded): up 0-0.25, thread 0.25-2.25, hold to 3.25, open to 5.25, up to 5.5
const uOf = t => { const x = ((t % REP) + REP) % REP; return x < 0.25 ? 0 : x < 2.25 ? ez((x - 0.25) / 2) : x < 3.25 ? 1 : x < 5.25 ? 1 - ez((x - 3.25) / 2) : 0; };
const hipsOf = (th, axis, pr) => ({ up: [1, 0, 0], front: [0, 0, 1], rot: [[[0, 0, 1], th], [axis, pr]] });
const ankleRest = s => [s === 'left' ? AX : -AX, 0.0915, 0.0057];
// static body [Px, Py, th]: left shoulder at height WY + LA (x = 0) and the bottom ankle at ANK_Y (Newton on 3 unknowns)
function solveBody() {
  let x = [-0.62, 0.50, 26];
  const F = v => { const X = bodyX([v[0], v[1], 0], hipsOf(v[2], [1, 0, 0], 0)); const S = X.shoulder('left'), A = X.low(ankleRest('left'));
    return [S[0], S[1] - (WY + LA), A[1] - ANK_Y]; };
  for (let it = 0; it < 40; it++) { const f = F(x), J = [];
    for (let j = 0; j < 3; j++) { const d = j < 2 ? 1e-5 : 1e-3, y = x.slice(); y[j] += d; const g = F(y); J.push(g.map((gi, i) => (gi - f[i]) / d)); }
    const M = [[J[0][0], J[1][0], J[2][0]], [J[0][1], J[1][1], J[2][1]], [J[0][2], J[1][2], J[2][2]]];
    const det = m => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
    const D = det(M); const dx = [0, 1, 2].map(k => det(M.map((row, i) => row.map((v, j) => j === k ? -f[i] : v))) / D);
    x = x.map((v, i) => v + dx[i]); if (Math.hypot(...dx) < 1e-8) break; }
  return x;
}
export const BODY = solveBody();
const X00 = bodyX([BODY[0], BODY[1], 0], hipsOf(BODY[2], [1, 0, 0], 0));
const LS0 = X00.shoulder('left');                     // support shoulder (fixed)
const WRIST = [LS0[0], WY, LS0[2]];                   // support wrist straight under it
const FOOT = side => r4(X00.low(ankleRest(side))), KNEE = side => r4(X00.low([side === 'left' ? 0.07 : -0.07, 0.5, 0.4]));
const LONG = (() => { const th = BODY[2] * Math.PI / 180; return [Math.cos(th), Math.sin(th), 0]; })();
// hip lift: the whole body turns about the support shoulder in the body plane (world Z) by -HIP_UP * u ... applied as a pelvis
// rotation about Z through the left shoulder: pelvis position and incline both follow so the shoulder stays put
function state(t) {
  const u = uOf(t), rho = CAL.RHO * u, pr = CAL.PEL_RHO * rho, hu = CAL.HIP_UP * u;
  const th = BODY[2] - hu;
  // rotate the pelvis point about LS0 by -hu about +Z (hips go up when the incline drops: body pivots about the shoulder)
  const c = Math.cos(-hu * Math.PI / 180), s = Math.sin(-hu * Math.PI / 180), d = sub([BODY[0], BODY[1], 0], LS0);
  let P = add(LS0, [d[0] * c - d[1] * s, d[0] * s + d[1] * c, d[2]]);
  const hips = hipsOf(th, LONG, pr);
  // keep the support shoulder exactly over the wrist after the pelvis roll pr (small correction of P)
  const X1 = bodyX(P, hips); P = add(P, sub(LS0, X1.shoulder('left')).map((v, i) => i === 2 ? 0 : v));
  const X0 = bodyX(P, hips), LS = X0.shoulder('left'), axis = nrm(sub(LS, X0.W));
  const waist = [[axis, rho - pr]];
  return { u, rho, pr, hu, th, P, hips, waist, axis, X: bodyX(P, hips, waist) };
}
// chest frame helpers: rest direction -> posed (dirUp) and back (transpose)
const toRest = (X, v) => { const ex = X.dirUp([1, 0, 0]), ey = X.dirUp([0, 1, 0]), ez_ = X.dirUp([0, 0, 1]); return [dot(v, ex), dot(v, ey), dot(v, ez_)]; };
// start frame (u = 0, rest-chest coords): arm straight up in the world, palm to the front (+Z world)
const S0 = state(0);
const A0r = nrm(toRest(S0.X, [0, 1, 0])), N0r = nrm(toRest(S0.X, [0, 0, 1]));
const A1r = nrm(toRest(state(REP / 2).X, nrm(CAL.A_IN_W)));   // threaded arm direction given in the world at the hold
const QIN = (() => { const ax = cross(A0r, A1r), ang = Math.acos(Math.max(-1, Math.min(1, dot(A0r, A1r)))) * 180 / Math.PI; return qAxis(nrm(ax), ang); })();
// engine palm frame (bone-local finger / normal of the right hand, drill-anim/lib/grip.mjs PF.right): hand bone local -X along the arm,
// -Y palm. Bone rotation R (rest-chest): local -X -> arm a, local -Y -> palm n, local +Z -> thumb = R(Z)
const PF = [[-0.98253144, 0.05483374, 0.17783482], [-0.06068526, -0.99777448, -0.02762938]];
function rightArm(t) {
  const S = state(t), RS = S.X.shoulder('right');
  const q = qSlerp([0, 0, 0, 1], QIN, Math.pow(S.u, CAL.LAG));
  const ar = qRot(q, A0r), nr = nrm(qRot(q, sub(N0r, mul(A0r, dot(N0r, A0r)))));
  let a = nrm(S.X.dirUp(ar)), n = nrm(S.X.dirUp(nr));
  // mat clearance: fingertip proxy RS.y + a.y * (LR + TIP) kept >= TIP_Y by turning the straight arm up in its vertical plane (smooth max,
  // one rigid rotation of arm and palm together, so no roll at the elbow)
  { const amin = (CAL.TIP_Y - RS[1]) / (LR + CAL.TIP), k = 0.05, ay = (a[1] + amin + Math.sqrt((a[1] - amin) ** 2 + k * k)) / 2;
    if (a[1] - amin < 4 * k && ay > a[1] + 1e-9 && ay < 0.999) { const h = Math.hypot(a[0], a[2]), hn = Math.sqrt(Math.max(0, 1 - ay * ay)), a2 = [a[0] / h * hn, ay, a[2] / h * hn];
      const ax = nrm(cross(a, a2)), ang = Math.acos(Math.max(-1, Math.min(1, dot(a, a2)))) * 180 / Math.PI, qq = qAxis(ax, ang);
      a = a2; n = nrm(qRot(qq, n)); } }
  const xL = mul(a, -1), yL = mul(n, -1), zL = cross(xL, yL);          // bone local axes in world
  const R = v => add(add(mul(xL, v[0]), mul(yL, v[1])), mul(zL, v[2]));
  const W = add(RS, mul(a, LR)), E = add(RS, mul(a, UA));
  return { W, finger: R(PF[0]), normal: R(PF[1]), pole: add(E, mul(n, -0.3)), a, n, E, RS };
}
const P = build(DUR, {
  pelvis: t => r4(state(t).P),
  hips: { up: [1, 0, 0], front: [0, 0, 1], rot: [[[0, 0, 1], t => +state(t).th.toFixed(4)], [r4(LONG), t => +state(t).pr.toFixed(4)]] },
  chest: { waist: [[t => r4(state(t).axis), t => +(state(t).rho - state(t).pr).toFixed(4)]] },
  hands: {
    left: { mode: 'free', frame: 'world', wrist: r4(WRIST), finger: [1, 0, 0], normal: [0, -1, 0], pole: r4(add(LS0, [0.3, -0.25, -0.1])) },
    right: { mode: 'free', frame: 'world', relax: 0, wrist: t => r4(rightArm(t).W), finger: t => r4(rightArm(t).finger), normal: t => r4(rightArm(t).normal), pole: t => r4(rightArm(t).pole) },
  },
  // feet stay planted where the u = 0 side plank puts them (world), turned as that pelvis turns them; the pelvis roll PEL_RHO at the thread
  // turns the legs in the hips instead of rolling the bottom foot into the mat
  feet: {
    left: { mode: 'free', frame: 'world', ankle: FOOT('left'), pole: KNEE('left'), rot: [[[0, 0, 1], +(BODY[2] - 90).toFixed(4)]] },
    right: { mode: 'free', frame: 'world', ankle: FOOT('right'), pole: KNEE('right'), rot: [[[0, 0, 1], +(BODY[2] - 90).toFixed(4)]] },
  },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { thread: uOf });
export const probe = { state, rightArm, BODY, WRIST, LS0 };
export default {
  id: 'h-side-plank-reach-through-straight', name: '侧桥穿手转体（直臂）', nameEn: 'Straight-Arm Side Plank Reach-Through',
  sourceBatch: 'fitness-b4',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: { fps: 30, hands: { left: perFrame(DUR, () => SHAPES.flat), right: perFrame(DUR, () => SHAPES.rest) } },
  highlight: { groups: ['obliques', 'abs'], side: 'both', pulseTrack: 'thread', pulseBase: 0.35 },
  camera: { dir: [0.25, 0.3, 1], fit: ['head', 'leftPalm', 'rightPalm', 'leftElbow', 'leftToe', 'rightToe', 'pelvis', 'rightElbow'], pad: 0.14, k: 1, drift: 0, at: 2.8, fitTimeline: true },
  frame: { mode: 'fit', width: 820, cx: 512, cy: 540 },
  stillAt: 2.8,
  shadow: { joints: [], blobs: [], bands: [] },
  props: [{ type: 'mat', at: [-0.55, 0, 0.05], size: [1.83, 0.61, 0.006] }],
  keyFrames: [0.1, 1.25, 2.8, 4.25],
  qa: { pins: [{ c: 'handL', when: 'always' }], jointPins: [{ j: 'leftAnkle' }], allowContact: [] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
