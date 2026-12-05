// h-side-plank-reach-through-straight 侧桥穿手转体（直臂版）(straight-arm side plank reach-through / thread the needle) · fitness-b4
// (Hark, 2026-12-04, branch qua/fitness-b4-hark). Straight-arm redo of the forearm version on qua/fitness-b3-hark (h-side-plank-reach-through,
// not passing: upper arm 7 cm into the trunk, elbow twist -128 deg, hand into the mat).
// r3 (Hark, 2026-12-04): the reaching arm is no longer straight; it bends to about 140 deg at the elbow as it threads (the usual way of
// sliding the hand under the chest in a side plank). "Straight-arm" in the name is the side plank: the support arm stays straight; the id
// h-side-plank-reach-through is the forearm version on qua/fitness-b3-hark, so this id is kept.
// Straight-arm side plank on the LEFT hand: palm flat on the mat right under the shoulder, fingers toward the head, elbow straight; legs
// straight and stacked, hips lifted in one line. The top (right) arm first reaches straight up to the ceiling, then the chest turns toward
// the mat while the right arm swings down along the side of the body and, elbow bending to ~140 deg, threads the hand under the chest past
// the support hand (palm up, hand ~5 cm over the mat, no twist at the elbow), holds 1 s, and goes back up to the ceiling as the chest opens.
// Tempo 2-1-2, 2 reps in 11 s, one side (left hand down); the app mirrors for the other side.
// Closed form, no in-page solver (drill-anim/specs/_fb3h-body.mjs mirrors engine body()):
//   - body: pelvis / incline solved so the left shoulder sits straight over the left wrist at arm length (elbow 168 deg) and the bottom
//     ankle at ANK_Y over the mat (t-forearm-side-plank foot height);
//   - thread: the chest turns RHO (125) deg about the axis waist -> LEFT shoulder, the pelvis rolls PEL_RHO (12 %) of it about the body's
//     long axis, and the pelvis is moved so the support shoulder stays exactly over the wrist in all three axes (r2 left z out: shoulder
//     9 cm behind the wrist, palm pulled 7.4 mm off the mat); the top foot slides <= 3 mm along the hip line when the roll would overstretch
//     the straight leg;
//   - right arm: see rightArm() below (arm frame slerp through a side waypoint, elbow 172 -> 140 deg, fingertip kept over the mat).
// Frame (t-forearm-side-plank): body cranial +X tilted up, front +Z (toward the camera), body left = down, mat top y = 0.
import { build, r4 } from '../lib/home-anim.mjs';
import { SHAPES, perFrame } from '../lib/flare2-r3.mjs';
import { UA, FA, add, sub, mul, nrm, len, dot, cross, ez, bodyX, reach, qAxis, qMul, qRot, qSlerp } from './_fb3h-body.mjs';

const DUR = 11, REP = 5.5;
const WY = 0.031, ANK_Y = 0.092, AX = 0.045;
export const CAL = { RHO: 125, PEL_RHO: 0.12, HIP_UP: 0, UH: [-0.4, -0.4, 1], FDIR: [1, -0.4, -0.25], ELB0: 172, ELB: 140, ELB_SUP: 168, LAG: 1.0, BLAG: 1.0, TIP: 0.17, TIP_Y: 0.03, GUARD: true, MID: [-0.7, -0.7, 0.3] };
const LA = reach(UA, FA, CAL.ELB_SUP);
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
  const X1 = bodyX(P, hips); P = add(P, sub(LS0, X1.shoulder('left')));   // r3: z too (r2 left z out: shoulder 9 cm behind the wrist, palm lifted)
  const X0 = bodyX(P, hips), LS = X0.shoulder('left'), axis = nrm(sub(LS, X0.W));
  const waist = [[axis, rho - pr]];
  return { u, rho, pr, hu, th, P, hips, waist, axis, X: bodyX(P, hips, waist) };
}
// chest frame helpers: rest direction -> posed (dirUp) and back (transpose)
const toRest = (X, v) => { const ex = X.dirUp([1, 0, 0]), ey = X.dirUp([0, 1, 0]), ez_ = X.dirUp([0, 0, 1]); return [dot(v, ex), dot(v, ey), dot(v, ez_)]; };
// start frame (u = 0, rest-chest coords): arm straight up in the world, palm to the front (+Z world)
const S0 = state(0);
const A0r = nrm(toRest(S0.X, [0, 1, 0])), N0r = nrm(toRest(S0.X, [0, 0, 1]));
// r3 (2026-12-04): the reaching arm bends to ELB (140 deg) at the hold. Arm frame [a = upper arm, b = flexion side (palm side), h = a x b];
// forearm F = a cos(beta) + b sin(beta), palm n = -a sin(beta) + b cos(beta) (beta = 180 - elbow), so the hand turns with the forearm and
// nothing twists at the elbow. Start frame: arm straight up, palm to the front (b0 = palm); hold frame (rest-chest coords): a1 = UH (out of
// the chest toward the mat, a little toward the feet, not across the chest), b1 = FDIR off a1 (across under the chest to the support side
// and toward the feet). One rigid rotation (slerp) carries frame 0 to frame 1 while the elbow bends from ELB0 to ELB.
const mat2q = m => { const t = m[0][0] + m[1][1] + m[2][2]; let q;
  if (t > 0) { const S = Math.sqrt(t + 1) * 2; q = [(m[2][1] - m[1][2]) / S, (m[0][2] - m[2][0]) / S, (m[1][0] - m[0][1]) / S, S / 4]; }
  else if (m[0][0] > m[1][1] && m[0][0] > m[2][2]) { const S = Math.sqrt(1 + m[0][0] - m[1][1] - m[2][2]) * 2; q = [S / 4, (m[0][1] + m[1][0]) / S, (m[0][2] + m[2][0]) / S, (m[2][1] - m[1][2]) / S]; }
  else if (m[1][1] > m[2][2]) { const S = Math.sqrt(1 + m[1][1] - m[0][0] - m[2][2]) * 2; q = [(m[0][1] + m[1][0]) / S, S / 4, (m[1][2] + m[2][1]) / S, (m[0][2] - m[2][0]) / S]; }
  else { const S = Math.sqrt(1 + m[2][2] - m[0][0] - m[1][1]) * 2; q = [(m[0][2] + m[2][0]) / S, (m[1][2] + m[2][1]) / S, S / 4, (m[1][0] - m[0][1]) / S]; }
  return nrm4(q); };
const nrm4 = q => { const l = Math.hypot(...q); return q.map(x => x / l); };
const frameOf = (a, bRaw) => { const b = nrm(sub(bRaw, mul(a, dot(bRaw, a)))); return [a, b, cross(a, b)]; };
const F0 = frameOf(A0r, N0r), F1 = frameOf(nrm(CAL.UH), CAL.FDIR);
// M = F1 * F0^T (columns a, b, h)
const QIN = mat2q([0, 1, 2].map(i => [0, 1, 2].map(j => F1[0][i] * F0[0][j] + F1[1][i] * F0[1][j] + F1[2][i] * F0[2][j])));
// engine palm frame (bone-local finger / normal of the right hand, drill-anim/lib/grip.mjs PF.right): hand bone local -X along the forearm,
// -Y palm. Bone rotation R (world): local -X -> forearm F, local -Y -> palm n, local +Z -> thumb = R(Z)
// sweep path: a quadratic slerp (de Casteljau) bent through QM, a frame whose upper arm points MID (rest-chest coords: out to the side and
// toward the feet), so the arm swings down along the side of the body before it comes forward under the chest instead of crossing in front
// of the shoulder at shoulder height (the r3 first try pinched the front of the shoulder there, 14.5 mm)
const QM = (() => { if (!CAL.MID) return null; const Qh = qSlerp([0, 0, 0, 1], QIN, 0.5), ah = qRot(Qh, F0[0]), am = nrm(CAL.MID);
  const ax = cross(ah, am), ang = Math.acos(Math.max(-1, Math.min(1, dot(ah, am)))) * 180 / Math.PI; return ang < 1e-6 ? Qh : qMul(qAxis(nrm(ax), ang), Qh); })();
const qPath = s => QM ? qSlerp(qSlerp([0, 0, 0, 1], QM, s), qSlerp(QM, QIN, s), s) : qSlerp([0, 0, 0, 1], QIN, s);
const PF = [[-0.98253144, 0.05483374, 0.17783482], [-0.06068526, -0.99777448, -0.02762938]];
function rightArm(t) {
  const S = state(t), RS = S.X.shoulder('right');
  const q = qPath(Math.pow(S.u, CAL.LAG));
  let a = nrm(S.X.dirUp(qRot(q, F0[0]))), b = nrm(S.X.dirUp(qRot(q, F0[1])));
  const beta = (180 - (CAL.ELB0 + (CAL.ELB - CAL.ELB0) * Math.pow(S.u, CAL.BLAG))) * Math.PI / 180;
  let F = nrm(add(mul(a, Math.cos(beta)), mul(b, Math.sin(beta)))), n = nrm(add(mul(a, -Math.sin(beta)), mul(b, Math.cos(beta))));
  // mat clearance: the fingertip proxy (wrist + TIP along the forearm) kept >= TIP_Y by turning the whole arm up about the shoulder (smooth
  // max on the tip height; one rigid rotation of upper arm, forearm and palm together, so the elbow angle and the hand frame are kept)
  if (CAL.GUARD) { const tipOf = (aa, FF) => RS[1] + aa[1] * UA + FF[1] * (FA + CAL.TIP), y = tipOf(a, F), k = 0.03, yy = (y + CAL.TIP_Y + Math.sqrt((y - CAL.TIP_Y) ** 2 + k * k)) / 2;
    if (y < CAL.TIP_Y + 4 * k && yy > y + 1e-5) { let hz = nrm(cross(nrm(add(mul(a, UA), mul(F, FA + CAL.TIP))), [0, 1, 0]));
      { const q1 = qAxis(hz, 1); if (tipOf(qRot(q1, a), qRot(q1, F)) < y) hz = mul(hz, -1); }
      let lo = 0, hi = 60; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2, qq = qAxis(hz, m); if (tipOf(qRot(qq, a), qRot(qq, F)) < yy) lo = m; else hi = m; }
      const qq = qAxis(hz, (lo + hi) / 2); a = qRot(qq, a); b = qRot(qq, b); F = qRot(qq, F); n = qRot(qq, n); } }
  const xL = mul(F, -1), yL = mul(n, -1), zL = cross(xL, yL);          // bone local axes in world
  const R = v => add(add(mul(xL, v[0]), mul(yL, v[1])), mul(zL, v[2]));
  const E = add(RS, mul(a, UA)), W = add(E, mul(F, FA));
  return { W, finger: R(PF[0]), normal: R(PF[1]), pole: add(E, mul(b, -0.3)), a, b, F, n, E, RS, tip: add(W, mul(F, CAL.TIP)) };
}
// r3: the top (right) foot stays where the u = 0 side plank puts it unless the pelvis roll takes the right hip beyond the u = 0 hip-ankle
// distance (which the engine accepts); then it slides along the hip line by the excess (<= 3 mm), so the engine never clamps the leg
const LEGR0 = len(sub(X00.hip('right'), FOOT('right')));
const footR = t => { const H = state(t).X.hip('right'), A = FOOT('right'), d = sub(A, H), l = len(d); return l <= LEGR0 ? A : add(H, mul(d, LEGR0 / l)); };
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
    right: { mode: 'free', frame: 'world', ankle: t => r4(footR(t)), pole: KNEE('right'), rot: [[[0, 0, 1], +(BODY[2] - 90).toFixed(4)]] },
  },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { thread: uOf });
export const probe = { state, rightArm, footR, BODY, WRIST, LS0 };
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
