// h-db-halo 哑铃绕头 (dumbbell halo, one dumbbell, both hands) · fitness-r14 batch 7 (qua, 2026-12-06, branch qua/fitness-r14).
// Standing, feet about hip width. Both hands hold ONE dumbbell upright in front of the chest (bell up), the two hands stacked on the
// handle (right hand above the left). Bending the elbows, the dumbbell is carried close round the head: up past one side of the head,
// behind the head, past the other side and back down in front of the chest; trunk and hips stay still. Rep 1 goes right side first,
// rep 2 left side first (alternating direction). 2 reps in 8 s: 0.3 s still, 3.4 s circle, 0.3 s still per 4.0 s rep; first frame = last frame.
// Closed form on the training-human-v3-armfix rest (drill-anim/specs/_home-armfix-r1.mjs), no solver. Body: the h-db-hang-clean standing
// pose, still. Hands (world frame): the handle centre Q(theta) runs on a closed path round the head (theta 0 = chest front, 90 = right
// side, 180 = behind the head, 270 = left side); the right hand's grip channel sits DL above Q and the left hand's DL below it, both on
// the handle axis u. The two-hand grip uses the measured h-db-overhead-squat grip (dumbbell centre / axis in the wrist-target frame,
// LOC, left = mirror), so each hand target is the one that puts its v5.grip channel on the shared handle. Each arm's elbow comes from
// the two-bone IK toward a pole (the arm on the far side of the dumbbell lifts its elbow up and forward, over the head), the hand turns
// so the wrist stays neutral (finger along the forearm projected off the handle), and the handle axis follows the two forearms
// (u = left forearm x right forearm, sign kept continuous). Everything is tabulated at 60 Hz along the cycle at load time.
// Dumbbell: one prop on the right hand (v5.grip right); the left hand has a v5.grip2 fist on the same handle and no prop of its own.
// Frame: +Z front, +X = body left, floor y = 0.
import { build, REST, UA, FA, sg, r4 } from './_home-armfix-r1.mjs';
import { add, sub, mul, nrm, dot, cross, ez, midJoint } from './_fb3h-body.mjs';

const DUR = 8, REP = 4, D2R = Math.PI / 180;
export const CAL = { ANK: [0.13, 0.084, 0.04], HD: 12, P: [0, 0.9545, 0.0],
  // handle-centre path (m): front (chest) Y F / Z F, sides at +-R x, YS high, ZS; back YB, ZB; YE / ZE shape the front half
  R: 0.06, YF: 1.27, ZF: 0.30, YS: 1.84, ZS: 0.08, YB: 1.81, ZB: -0.19, YE: 2, ZE: 0.5,
  // elbow poles (offsets from the shoulder): PX out, PU up (off the chest front), TU / TX / TZ for the arm on the far side
  PX: 0.6, PU: 1.0, PZ: 0.1, TU: 1.0, TX: 0.6, TZ: 0.3,
  DL: 0.058, LEN: 0.46, PLATE: 0.040, CX: -0.09564, CY: -0.02992, DBZ: -0.006, DBS: 0.0127, ETW: 1 };
// dumbbell centre c and axis a in the wrist-target frame [finger, normal (orthogonalised), finger x normal], read from h-db-overhead-squat
// (fitness-r14 batch 6) at t = 0: right hand; the left hand is its mirror
const LOC = { right: { c: [0.0915, 0.0358, -0.0216], a: [0.1778, -0.0276, 0.9837] }, left: { c: [0.0915, 0.0358, 0.0216], a: [0.1778, -0.0276, -0.9837] } };
const OFF = sub(CAL.P, REST.pelvis);
const SH = s => add(REST.shoulder(s), OFF);
const seg = (t, a, b) => ez(Math.min(1, Math.max(0, (t - a) / (b - a))));
const loc = t => ((t % REP) + REP) % REP;
const repOf = t => Math.floor((((t % DUR) + DUR) % DUR) / REP);
export const thOf = t => (repOf(t) === 0 ? 1 : -1) * 360 * seg(loc(t), 0.3, 3.7);
export function Qof(th) {
  const c = Math.cos(th * D2R), s = Math.sin(th * D2R), K = CAL;
  const z = c > 0 ? K.ZS + (K.ZF - K.ZS) * Math.pow(c, K.ZE) : K.ZS + (K.ZS - K.ZB) * c;
  const y = c > 0 ? K.YS + (K.YF - K.YS) * Math.pow(c, K.YE) : K.YS + (K.YB - K.YS) * c * c;
  return [-K.R * s, y, z];
}
function poleOf(side, th) {
  const g = sg(side), c = Math.cos(th * D2R), s = Math.sin(th * D2R), K = CAL;
  const near = g * (-s), tr = Math.max(0, -near), fr = Math.max(0, c);
  return add(SH(side), [g * K.PX * (1 - K.TX * tr), -0.3 * fr + K.PU * (1 - fr) + K.TU * tr, K.PZ + K.TZ * tr]);
}
function basis(side, u, w2) {
  const L = LOC[side], l1 = nrm(L.a), x = [1, 0, 0], l2 = nrm(sub(x, mul(l1, dot(l1, x)))), l3 = cross(l1, l2), w3 = cross(u, w2);
  return v => add(add(mul(u, dot(l1, v)), mul(w2, dot(l2, v))), mul(w3, dot(l3, v)));
}
function solve(Q, th, u0) {
  let u = u0, out;
  for (let it = 0; it < 14; it++) {
    out = {};
    for (const s of ['right', 'left']) {
      const S = SH(s), ch = add(Q, mul(u, s === 'right' ? CAL.DL : -CAL.DL)), pole = poleOf(s, th);
      let w2 = nrm(sub(sub(ch, S), mul(u, dot(sub(ch, S), u)))), W, E, F;
      for (let k = 0; k < 8; k++) { const B = basis(s, u, w2); W = sub(ch, B(LOC[s].c)); E = midJoint(S, W, UA, FA, pole); F = nrm(sub(W, E)); w2 = nrm(sub(F, mul(u, dot(F, u)))); }
      const B = basis(s, u, w2);
      out[s] = { W, E, F, pole, finger: B([1, 0, 0]), normal: B([0, 1, 0]), elbow: 180 - Math.acos(Math.max(-1, Math.min(1, dot(nrm(sub(E, S)), F)))) / D2R };
    }
    let un = nrm(cross(out.left.F, out.right.F)); if (dot(un, u0) < 0) un = mul(un, -1);
    const nu = nrm(add(mul(u, 0.5), mul(un, 0.5))); if (Math.hypot(...sub(nu, u)) < 1e-7) { u = nu; break; } u = nu;
  }
  return { u, Q, ...out };
}
// 60 Hz table over the whole 8 s (u carried frame to frame); linear interpolation between rows
const HZ = 60, N = DUR * HZ, TAB = [];
{ let u = [0, 1, 0]; for (let i = 0; i <= N; i++) { const th = thOf(i / HZ - (i === N ? 1e-9 : 0)), r = solve(Qof(th), th, u); u = r.u; TAB.push(r); } }
const lerp3 = (a, b, f) => a.map((x, i) => x + (b[i] - x) * f);
export function at(t) {
  const x = ((((t % DUR) + DUR) % DUR) * HZ), i = Math.min(N - 1, Math.floor(x)), f = x - i, A = TAB[i], B = TAB[i + 1];
  const H = s => ({ W: lerp3(A[s].W, B[s].W, f), finger: nrm(lerp3(A[s].finger, B[s].finger, f)), normal: nrm(lerp3(A[s].normal, B[s].normal, f)), pole: lerp3(A[s].pole, B[s].pole, f), E: lerp3(A[s].E, B[s].E, f), elbow: A[s].elbow + (B[s].elbow - A[s].elbow) * f });
  return { u: nrm(lerp3(A.u, B.u, f)), Q: lerp3(A.Q, B.Q, f), right: H('right'), left: H('left') };
}
// hub elbowTwist per arm = minus the V5 elbow twist read without compensation (round 1b: every 2nd frame of rep 1, after the chest move),
// minus the residual read again in round 3 (higher, farther-back path behind the head);
// rep 2 is rep 1 run backwards (the same poses at 8 - t), so it reads the table at 8 - t
const TW = {"left":[[0,-49.7],[0.067,-49.7],[0.133,-49.7],[0.2,-49.7],[0.267,-49.7],[0.333,-49.5],[0.4,-47.6],[0.467,-43.5],[0.533,-36.7],[0.6,-25.6],[0.667,-8.1],[0.733,18.7],[0.8,55.4],[0.867,92.6],[0.933,117.1],[1,125.8],[1.067,120.4],[1.133,104.2],[1.2,81.5],[1.267,58.1],[1.333,39.1],[1.4,28.1],[1.467,15.5],[1.533,4.1],[1.6,-7.4],[1.667,-16.8],[1.733,-22.7],[1.8,-25.6],[1.867,-25.9],[1.933,-23.9],[2,-19.6],[2.067,-20.7],[2.133,-20.6],[2.2,-18.7],[2.267,-14.7],[2.333,-8.3],[2.4,0.5],[2.467,10.3],[2.533,19.3],[2.6,28.6],[2.667,31.2],[2.733,34.8],[2.8,36.6],[2.867,32.5],[2.933,17.4],[3,-8.3],[3.067,-31.2],[3.133,-42.6],[3.2,-46.9],[3.267,-48.2],[3.333,-48.7],[3.4,-49.0],[3.467,-49.3],[3.533,-49.5],[3.6,-49.6],[3.667,-49.7],[3.733,-49.7],[3.8,-49.7],[3.867,-49.7],[3.933,-49.7],[4,-49.7]],"right":[[0,77.5],[0.067,77.5],[0.133,77.5],[0.2,77.5],[0.267,77.5],[0.333,77.5],[0.4,77.1],[0.467,76.3],[0.533,75.2],[0.6,73.4],[0.667,70.7],[0.733,66.2],[0.8,58.3],[0.867,46.5],[0.933,31.3],[1,12.1],[1.067,-6.5],[1.133,-18.0],[1.2,-21.8],[1.267,-21.1],[1.333,-18.5],[1.4,-14.8],[1.467,-0.2],[1.533,10.6],[1.6,21.5],[1.667,30.4],[1.733,36.5],[1.8,40.1],[1.867,41.5],[1.933,41.2],[2,39.9],[2.067,46.5],[2.133,50.4],[2.2,51.7],[2.267,49.9],[2.333,44.8],[2.4,35.3],[2.467,22.4],[2.533,8.1],[2.6,-12.1],[2.667,-19.6],[2.733,-31.5],[2.8,-49.4],[2.867,-70.4],[2.933,-88.0],[3,-97.0],[3.067,-94.0],[3.133,-77.5],[3.2,-45.8],[3.267,-6.1],[3.333,26.9],[3.4,48.9],[3.467,62.4],[3.533,70.4],[3.6,75.1],[3.667,77.3],[3.733,77.5],[3.8,77.5],[3.867,77.5],[3.933,77.5],[4,77.5]]};
const twAt = (s, t) => { t = ((t % DUR) + DUR) % DUR; if (t > REP) t = DUR - t; const A = TW[s];
  for (let i = 1; i < A.length; i++) if (t <= A[i][0]) { const [a, u] = A[i - 1], [b, v] = A[i]; return u + (v - u) * (t - a) / ((b - a) || 1); } return A[A.length - 1][1]; };
const hand = s => ({ mode: 'free', frame: 'world', relax: 0, wrist: t => r4(at(t)[s].W), finger: t => r4(at(t)[s].finger), normal: t => r4(at(t)[s].normal), pole: t => r4(at(t)[s].pole),
  ...(CAL.ETW ? { elbowTwist: t => +(CAL.ETW * twAt(s, t)).toFixed(3) } : {}) });
const ankle = s => [sg(s) * CAL.ANK[0], CAL.ANK[1], CAL.ANK[2]];
const foot = s => { const h = sg(s) * CAL.HD * D2R;
  return { mode: 'free', frame: 'world', ankle: r4(ankle(s)), rot: [[[0, 1, 0], sg(s) * CAL.HD], [[1, 0, 0], 0]], pole: r4(add(ankle(s), [2 * Math.sin(h), 0.5, 2 * Math.cos(h)])) }; };
// circle pulse (highlight / cue points): 0 at the chest, 1 behind the head
const circ = t => (1 - Math.cos(thOf(t) * D2R)) / 2;
const P = build(DUR, {
  pelvis: () => r4(CAL.P),
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], 0]] },
  chest: { waist: [[[1, 0, 0], 0]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [], solve: { vars: [], reg: {} },
}, { circle: circ });
export const probe = { at, thOf, Qof, TAB };
const GRIP = { cx: CAL.CX, cy: CAL.CY, r: 0.016, thumbXs: -0.06, thumbLift: 0.006, dumbbell: false };
export default {
  id: 'h-db-halo', name: '哑铃绕头', nameEn: 'Dumbbell Halo',
  sourceBatch: 'fitness-r14',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  v5: { grip: { side: 'right', ...GRIP }, grip2: { side: 'left', ...GRIP } },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['deltoids', 'upper-traps', 'triceps', 'abs'], side: 'both', pulseTrack: 'circle', pulseBase: 0.3 },
  camera: { dir: [-0.6, 0.15, 0.8], fit: ['head', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee'], pad: 0.14, k: 1, drift: 0, at: 2.0, fitTimeline: true },
  frame: { mode: 'fit', width: 800, cx: 512, cy: 520 },
  stillAt: 2.0,
  shadow: { joints: [], blobs: [], bands: [] },
  props: [{ type: 'dumbbell', length: CAL.LEN, plate: CAL.PLATE, attach: 'rightHand', offset: [CAL.CX, CAL.CY, CAL.DBZ - CAL.DL + CAL.DBS], rot: [[[0, 1, 0], -90]] }],
  keyFrames: [0.2, 1.1, 2.0, 2.9],
  qa: { pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }], allowContact: [] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
