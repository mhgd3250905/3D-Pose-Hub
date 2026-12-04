// h-kneel-to-squat 跪立到深蹲往返 (Kneel to Squat Transition) · fitness-b4 (2026-12-04, sandbox draft).
// Tall kneel on the mat, hips over the knees, toes tucked under. The right foot steps forward and lands flat (half kneel); the
// weight moves forward onto the right foot, the left knee lifts while its toes push, and the left foot steps up beside the right one
// into a full squat with both heels down. Hold, then go back the same way foot by foot: left foot back and left knee down, right
// foot back and right knee down, tall kneel. Hands never touch the floor (arms reach forward for balance).
// Frame: head +Y, front +Z, body left +X. No solver. Feet are floor-mode (lowest foot point on the floor); a tucked foot is the
// rigid foot pitched toes-down, its toe tip anchored (ankle xz = toe - toeDz(pitch)). Knees on the mat come from the geometry: the
// hip sits TH from the planted knee and the ankle SH from it, so the IK lands the knee on the mat.
// Master phase p: 0 tall kneel, 1 half kneel, 2 full squat. Loop 10 s: kneel 0.8, step 1.8, rise 1.8, hold 1.2, back 1.8, back 1.8, 0.8.
import { armWrist, armDir, build, keys, REST, TH, SH, restPtW, r4, DEG } from './_home-armfix-r1.mjs';
const DUR = 10;
const P = keys([[0, 0], [0.8, 0], [2.6, 1], [4.4, 2], [5.6, 2], [7.4, 1], [9.2, 0]], DUR);
const add = (a, b) => a.map((x, i) => x + b[i]), sub = (a, b) => a.map((x, i) => x - b[i]), mul = (a, k) => a.map(x => x * k);
const lerp = (a, b, u) => Array.isArray(a) ? a.map((x, i) => x + (b[i] - x) * u) : a + (b - a) * u;
const ss = u => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
const cl = u => Math.max(0, Math.min(1, u));
// tucked-toe foot geometry: rigid V5 foot, lowest point (toe tip) ~0.225 m ahead of / 0.084 m below the ankle (fitted to the
// rendered ankle height: 0.084 flat, 0.239 at pitch 64)
const toeDz = p => -0.084 * Math.sin(p * DEG) + 0.225 * Math.cos(p * DEG);
const ankH = p => 0.084 * Math.cos(p * DEG) + 0.225 * Math.sin(p * DEG);
const KH = 0.034, KX = 0.09, TUCK = 64;   // KH: knee joint centre over the mat when the knee skin touches it
const ankZk = Math.sqrt(SH * SH - (ankH(TUCK) - KH) ** 2);           // ankle behind the knee in the kneel
const TOEZ = -ankZk + toeDz(TUCK);
const FZ = 0.45, FXS = 0.165, HEAD = 18;                               // squat foot placement and toe-out
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], nrm = a => mul(a, 1 / Math.hypot(...a));
// everything below is a function of the master phase q (0 kneel, 1 half kneel, 2 squat); time functions wrap it
const U1 = q => cl(q), U2 = q => cl(q - 1);
const SW1 = q => ss((U1(q) - 0.06) / 0.86);                            // right foot swing
const A2 = q => ss(U2(q) / 0.45), B2 = q => ss((U2(q) - 0.25) / 0.55), C2 = q => ss((U2(q) - 0.55) / 0.45);
const HINGE = q => 3 + 9 * Math.sin(Math.PI * U1(q)) + 27 * A2(q) + 8 * C2(q);
const ROLL = q => -8 * Math.sin(Math.PI * ss((U1(q) - 0.02) / 0.6));   // right hip hikes ~2 cm as the right knee lifts
const hipsQ = q => ({ up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], HINGE(q)], [[0, 0, 1], ROLL(q)]] });
const hipOffQ = (q, s) => restPtW(hipsQ(q), [0, 0, 0], REST.hip(s));
// kneel / half kneel: the left hip on the sphere TH about the left knee, shifted left while the right foot is in the air
function pelvisKQ(q) {
  const u = U1(q), dx = 0.035 * Math.sin(Math.PI * u), dz = 0.02 * Math.sin(Math.PI * u) + 0.035 * ss(u);
  return sub([KX + dx, KH + Math.sqrt(TH * TH - dx * dx - dz * dz), dz], hipOffQ(q, 'left'));
}
const P2 = [0, 0.515, 0.235], P3 = [0, 0.315, FZ - 0.045];
const pelvisQ = q => { const k = pelvisKQ(q); if (U2(q) <= 0) return k; return add(add(k, mul(sub(P2, k), A2(q))), mul(sub(P3, P2), C2(q))); };
const hipQ = (q, s) => add(pelvisQ(q), hipOffQ(q, s));
const sgn = s => (s === 'left' ? 1 : -1);
// poles: a kneeling knee is held exactly on its mat point; a stepping knee bends forward in the leg's sagittal plane
const poleThrough = (K, H, A) => { const d = sub(A, H), M = add(H, mul(d, dot(sub(K, H), d) / dot(d, d))); return add(K, mul(sub(K, M), 3)); };
const sagPoleRaw = (s, H, A) => { const dy = A[1] - H[1], dz = A[2] - H[2], l = Math.hypot(dy, dz) || 1;
  return add(mul(add(H, A), 0.5), [sgn(s) * 0.04, 0.6 * dz / l, -0.6 * dy / l]); };
const SQ_POLE = s => [sgn(s) * 0.75, 0.6, 1.4];
function ik(H, A, pole) {
  const d = Math.hypot(...sub(A, H)), u = nrm(sub(A, H)); const al = (TH * TH - SH * SH + d * d) / (2 * d), h = Math.sqrt(Math.max(0, TH * TH - al * al));
  const pv = sub(pole, H), v = nrm(sub(pv, mul(u, dot(pv, u)))); return add(add(H, mul(u, al)), mul(v, h));
}
// a tucked foot pivoting on its toe tip
const tuckAnkle = (s, p) => [sgn(s) * KX, ankH(p), TOEZ - toeDz(p)];
const plantAnkle = s => [sgn(s) * FXS, ankH(0), FZ];
// swing: thigh and shin unit vectors blend from the lift-off state to the landing state (knee rises and leads forward, the foot
// follows clear of the mat); the last 20 % eases the ankle onto the exact landing point
function swingState(s, q0, q1, A0, A1, pole0, pole1) {
  const H0 = hipQ(q0, s), K0 = ik(H0, A0, pole0(H0, A0)), H1 = hipQ(q1, s), K1 = ik(H1, A1, pole1(H1, A1));
  return { u0: nrm(sub(K0, H0)), s0: nrm(sub(A0, K0)), u1: nrm(sub(K1, H1)), s1: nrm(sub(A1, K1)), A1 };
}
const slerp = (a, b, u) => { const c = Math.max(-1, Math.min(1, dot(a, b))), om = Math.acos(c); if (om < 1e-4) return nrm(lerp(a, b, u));
  return add(mul(a, Math.sin((1 - u) * om) / Math.sin(om)), mul(b, Math.sin(u * om) / Math.sin(om))); };
function swingAt(S, s, q, w) {
  // knee flexes first (heel comes up behind, toes leave the mat), then the thigh swings forward and the shin comes through
  const H = hipQ(q, s), u = slerp(S.u0, S.u1, ss((w - 0.12) / 0.8));
  const sMid = nrm([S.s0[0] * 0.5, Math.sin(46 * DEG), -Math.cos(46 * DEG)]);
  const sh = w < 0.3 ? slerp(S.s0, sMid, ss(w / 0.3)) : slerp(sMid, S.s1, ss((w - 0.3) / 0.7));
  const K = add(H, mul(u, TH)); let A = add(K, mul(sh, SH)); A = lerp(A, S.A1, ss((w - 0.8) / 0.2));
  // landing: the foot stays clear of the mat until it is over its landing spot (no sliding in)
  const dxz = Math.hypot(A[0] - S.A1[0], A[2] - S.A1[2]), floorY = ankH(S.p(w));
  A[1] = Math.max(A[1], floorY + Math.min(0.07, 0.6 * dxz) * ss(w / 0.15));
  return { K, A, H };
}
// right foot: tuck -> half kneel plant
const qR0 = 0.06, qR1 = 0.92;
const SR0 = swingState('right', qR0, qR1, tuckAnkle('right', TUCK), plantAnkle('right'),
  (H, A) => poleThrough([-KX, KH, 0], H, A), (H, A) => sagPoleRaw('right', H, A));
const pitchRQ = q => TUCK * (1 - ss(SW1(q) / 0.6));
function rightQ(q) {
  const w = SW1(q), p = pitchRQ(q);
  if (w <= 0) { const A = tuckAnkle('right', p), H = hipQ(q, 'right'); return { A, lift: 0, pole: poleThrough([-KX, KH, 0], H, A) }; }
  const st = swingAt(SR, 'right', q, w), A = st.A;
  const pole = w >= 1 ? lerp(sagPoleRaw('right', st.H, A), SQ_POLE('right'), C2(q)) : poleThrough(st.K, st.H, A);
  return { A, lift: Math.max(0, A[1] - ankH(p)), pole };
}
const SR = { ...SR0, p: w => TUCK * (1 - ss(w / 0.6)) };
// left foot: toes pivot while the hips move forward (knee lifts), then the swing to the squat plant
const qL0 = 1.25, qL1 = 1.8;
const pitchLQ = q => (TUCK + 14 * A2(q)) * (1 - ss(B2(q) / 0.6));
const poleLpre = (q, H, A) => { const P0 = poleThrough([KX, KH, 0], H, A), P1 = sagPoleRaw('left', H, A); P1[0] = P0[0];
  return lerp(P0, P1, ss(U2(q) / 0.2)); };   // knee leaves the mat straight up/forward, no sideways slide
const SL0 = swingState('left', qL0, qL1, tuckAnkle('left', pitchLQ(qL0)), plantAnkle('left'),
  (H, A) => poleLpre(qL0, H, A), (H, A) => lerp(sagPoleRaw('left', H, A), SQ_POLE('left'), C2(qL1)));
const SL = { ...SL0, p: w => (TUCK + 14 * A2(qL0)) * (1 - ss(w / 0.6)) };
function leftQ(q) {
  const w = B2(q), p = pitchLQ(q);
  if (w <= 0) { const A = tuckAnkle('left', p), H = hipQ(q, 'left'); return { A, lift: 0, pole: poleLpre(q, H, A) }; }
  const st = swingAt(SL, 'left', q, w), A = st.A;
  const pole = w >= 1 ? lerp(sagPoleRaw('left', st.H, A), SQ_POLE('left'), C2(q)) : poleThrough(st.K, st.H, A);
  return { A, lift: Math.max(0, A[1] - ankH(p)), pole };
}
// time wrappers
const u1 = t => U1(P(t)), u2 = t => U2(P(t)), a2 = t => A2(P(t)), c2 = t => C2(P(t));
const hinge = t => HINGE(P(t));
const pelvis = t => r4(pelvisQ(P(t)));
const footR = {
  mode: 'floor', at: t => { const A = rightQ(P(t)).A; return r4([A[0], A[2]]); }, pitch: t => +pitchRQ(P(t)).toFixed(3),
  heading: t => -HEAD * SW1(P(t)), lift: t => +rightQ(P(t)).lift.toFixed(4), pole: t => r4(rightQ(P(t)).pole),
};
const footL = {
  mode: 'floor', at: t => { const A = leftQ(P(t)).A; return r4([A[0], A[2]]); }, pitch: t => +pitchLQ(P(t)).toFixed(3),
  heading: t => HEAD * B2(P(t)), lift: t => +leftQ(P(t)).lift.toFixed(4), pole: t => r4(leftQ(P(t)).pole),
};
// arms forward for balance, never to the floor
const arm = t => 62 + hinge(t) + 10 * u1(t) + 14 * c2(t);
const hand = s => ({ mode: 'free', frame: 'chest', wrist: t => r4(armWrist(s, arm(t), 4, 0.4855, 0.02)),
  finger: t => r4(armDir(s, arm(t), 4)), normal: [s === 'left' ? -1 : 1, 0, 0], poleUp: [s === 'left' ? 0.35 : -0.35, 1.1, -0.2] });
const controls = build(DUR, {
  pelvis,
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], hinge], [[0, 0, 1], t => ROLL(P(t))]] },
  chest: { waist: [[[1, 0, 0], t => -4 * a2(t)], [[0, 0, 1], t => -ROLL(P(t))]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: { right: footR, left: footL },
}, { phase: t => P(t) / 2 });
export default {
  id: 'h-kneel-to-squat', name: '跪立到深蹲往返', nameEn: 'Kneel to Squat Transition',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: controls.tracks },
  pose: { base: controls.base, deltas: controls.deltas },
  camera: { dir: [1, 0.3, 0.6], fit: ['head', 'pelvis', 'leftKnee', 'rightKnee', 'leftToe', 'rightToe', 'leftPalm', 'rightPalm'],
    pad: 0.06, k: 1, at: 5, drift: 0, fitTimeline: true },
  frame: { mode: 'fit', width: 930, height: 900, cx: 512, cy: 520 },
  props: [{ type: 'mat', at: [0, 0, 0.12], size: [0.9, 1.5, 0.006] }],
  highlight: { groups: ['quadriceps', 'glute-max'], side: 'both', pulseTrack: 'phase', pulseBase: 0.3 },
  stillAt: 5, keyFrames: [0, 0.8, 1.7, 2.6, 3.5, 4.4, 5, 5.6, 6.5, 7.4, 8.3, 9.2],
  qa: { pins: [], allowContact: ['thighL|shinL', 'thighR|shinR', 'thighR|torso', 'thighL|torso'] },
};
