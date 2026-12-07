// h-pigeon-back-leg-lift 鸽子式后腿主动抬起 (Pigeon Back-Leg Lift, hands on blocks) · fitness-r14 batch 16 (qua, 2026-12-06,
// branch qua/fitness-r14).
// Pigeon set-up (s-pigeon frame and trunk: pelvis tilt 48 deg, waist -43 deg, sitting tall): RIGHT shin across the front of the body,
// outer shin / knee / outer thigh on the mat; LEFT leg straight back (knee >= 172 deg), front of the knee and the instep on the mat.
// Both palms flat on two yoga blocks (15 cm side up) either side of the front leg. Squeezing the back-side glute, the back knee and
// thigh lift 3-5 cm off the mat while the instep stays where it is (the straight back leg pivots about the ankle), hold 2 s, lower
// softly. Unilateral: right leg in front shown (the app mirrors for the other side).
// Not s-pigeon (static hold on a hip support), not h-double-pigeon (seated, shins stacked), not h-9090-liftoff (90/90, back shin
// lifts, knee down) / t-9090-back-knee-lift (90/90, back foot planted, knee orbits up): here the back leg is straight behind.
// Closed form, no solver. Lift l(t) 0..1: the pelvis rolls ROLL*l about world Z (left side up) and rises DY*l; its z is solved per
// frame so the left hip stays legLen(KNEE) from the fixed left ankle (straight back leg pivots about the instep). The chest counter-
// rolls and its forward bend is bisected per frame so the farther shoulder sits ARM(ELB) from its block-top wrist.
// Frame: +Z front, +X = body left, floor y = 0.
import { build } from '../lib/home-anim.mjs';
import { bisect } from './_fb4a-body.mjs';
import { bodyX, add, sub, mul, nrm, dot, cross, len, TH, SH, UA, FA, D2R, legLen } from './_fr14q.mjs';

const DUR = 9;
const r4 = a => a.map(v => +v.toFixed(5));
export const CAL = { PY: 0.154, TILT: 48, WAIST: -43, AY: 0.0365, KRY: 0.040, KRY_UP: 0.044, ARY: 0.066, KNEE: 173, ROLL: 16, DY: 0.047, CROLL: 1.0, WX: 1,
  FOOT: 161.8, RA: [0.06, 0.30], ELB: 150, ELB_UP: 173, BH: 0.15, PALM: 0.03, BL: 0.10, BW: 0.23, HX: 0.25 };
// one rep 4.5 s: rest 0.3, lift 1.0, hold 2.0, lower 1.1, rest 0.1 (the last frame is already back down); two reps per loop
const ez = x => (1 - Math.cos(Math.PI * Math.min(1, Math.max(0, x)))) / 2;
const rep = u => u < 0.3 ? 0 : u < 1.3 ? ez((u - 0.3) / 1.0) : u < 3.3 ? 1 : u < 4.4 ? 1 - ez((u - 3.3) / 1.1) : 0;
export const lOf = t => rep(((t % 4.5) + 4.5) % 4.5);
const hipsOf = (l, dz = 0) => ({ up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], CAL.TILT], [[0, 0, 1], +(CAL.ROLL * l).toFixed(5)]] });
// rest: left ankle (instep on the mat, joint height AY) straight behind the left hip at legLen(KNEE); the knee (IK pole below) rests on the mat
const H0 = bodyX([0, CAL.PY, 0], hipsOf(0)).hip('left');
const D0 = legLen(CAL.KNEE);
export const AL = [H0[0], CAL.AY, H0[2] - Math.sqrt(D0 * D0 - (H0[1] - CAL.AY) ** 2)];
// pelvis for lift l: roll + rise, z solved so |left hip - AL| = D0
function pelvisOf(l) {
  const h = hipsOf(l), y = CAL.PY + CAL.DY * l;
  const x = -CAL.WX * bodyX([0, y, 0], h).W[0];               // keep the waist (and chest) over the mat centre line
  const f = z => len(sub(bodyX([x, y, z], h).hip('left'), AL)) - D0;
  const z = l < 1e-9 ? 0 : bisect(f, -0.1, 0.2);
  return { P: [x, y, z], h };
}
// blocks: wrist above the block top, x = shoulder x +- HX, z so the rest shoulder-wrist distance = ARM
const ARM = Math.sqrt(UA * UA + FA * FA - 2 * UA * FA * Math.cos(CAL.ELB * D2R));
const waistL = (l, w) => [[[0, 0, 1], -CAL.CROLL * CAL.ROLL * l], [[1, 0, 0], w]];
const B0 = bodyX([0, CAL.PY, 0], hipsOf(0), waistL(0, CAL.WAIST));
const wristOf = s => { const S = B0.shoulder(s), x = S[0] + (s === 'left' ? 1 : -1) * CAL.HX, y = CAL.BH + CAL.PALM;
  return [x, y, S[2] + Math.sqrt(ARM * ARM - (S[0] - x) ** 2 - (S[1] - y) ** 2)]; };
export const WR = { left: wristOf('left'), right: wristOf('right') };
export const BLK = { left: [WR.left[0], CAL.BH, WR.left[2]], right: [WR.right[0], CAL.BH, WR.right[2]] };
// top of the lift: forward bend so the farther shoulder sits ARM_UP (elbow ELB_UP) from its wrist; in between linear in l (the
// elbows straighten from ELB toward ELB_UP as the hips rise)
const ARM_UP = Math.sqrt(UA * UA + FA * FA - 2 * UA * FA * Math.cos(CAL.ELB_UP * D2R));
const farDist = (l, w) => { const { P, h } = pelvisOf(l), B = bodyX(P, h, waistL(l, w));
  return Math.max(len(sub(B.shoulder('left'), WR.left)), len(sub(B.shoulder('right'), WR.right))); };
const W1 = farDist(1, CAL.WAIST) <= ARM_UP ? CAL.WAIST : bisect(w => farDist(1, w) - ARM_UP, CAL.WAIST, 10);
function waistOf(l) { return CAL.WAIST + (W1 - CAL.WAIST) * l; }
// front (right) knee: on the hip-ankle circle at height KRY on the outer (-X) side, so the outer knee / shin rest on the mat; the IK
// pole is pushed out through that point (the floor-mode right ankle sits at ARY, read from the engine)
const AR = [CAL.RA[0], CAL.ARY, CAL.RA[1]];
function kneeROf(l) {
  const { P, h } = pelvisOf(l), H = bodyX(P, h).hip('right'), d = sub(AR, H), L = len(d), u = mul(d, 1 / L);
  const x = (TH * TH - SH * SH + L * L) / (2 * L), r = Math.sqrt(TH * TH - x * x), C = add(H, mul(u, x));
  const e1 = nrm(sub([0, 1, 0], mul(u, u[1]))), e2 = cross(u, e1);           // y = C.y + r (cos a e1.y + sin a e2.y), e2.y = 0
  const a = Math.acos(Math.max(-1, Math.min(1, (CAL.KRY + (CAL.KRY_UP - CAL.KRY) * l - C[1]) / (r * e1[1]))));
  const K1 = add(C, add(mul(e1, r * Math.cos(a)), mul(e2, r * Math.sin(a)))), K2 = add(C, add(mul(e1, r * Math.cos(a)), mul(e2, -r * Math.sin(a))));
  const K = K1[0] < K2[0] ? K1 : K2;
  return { K, pole: add(K, mul(sub(K, C), 2)) };
}
const N = 101, PT = Array.from({ length: N }, (_, i) => pelvisOf(i / (N - 1)).P), KP = Array.from({ length: N }, (_, i) => kneeROf(i / (N - 1)).pole), WT = Array.from({ length: N }, (_, i) => waistOf(i / (N - 1)));
const tab = (T, l) => { const x = l * (N - 1), i = Math.min(N - 2, Math.floor(x)), f = x - i; return Array.isArray(T[0]) ? T[i].map((v, k) => v + (T[i + 1][k] - v) * f) : T[i] + (T[i + 1] - T[i]) * f; };
const P = build(DUR, {
  pelvis: t => r4(tab(PT, lOf(t))),
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], CAL.TILT], [[0, 0, 1], t => +(CAL.ROLL * lOf(t)).toFixed(4)]] },
  chest: { waist: [[[0, 0, 1], t => +(-CAL.CROLL * CAL.ROLL * lOf(t)).toFixed(4)], [[1, 0, 0], t => +tab(WT, lOf(t)).toFixed(4)]] },
  hands: {
    left: { mode: 'free', frame: 'world', relax: 0, wrist: r4(WR.left), finger: [0.05, 0, 1], normal: [0, -1, 0], pole: [0.75, 0.35, -0.2] },
    right: { mode: 'free', frame: 'world', relax: 0, wrist: r4(WR.right), finger: [-0.05, 0, 1], normal: [0, -1, 0], pole: [-0.75, 0.35, -0.2] },
  },
  feet: {
    right: { mode: 'floor', at: CAL.RA, heading: 90, roll: 90, pole: t => r4(tab(KP, lOf(t))), thighTwist: 90 },
    left: { mode: 'free', frame: 'world', ankle: r4(AL), rot: [[[1, 0, 0], CAL.FOOT]], pole: t => r4([AL[0], -1.0, tab(PT, lOf(t))[2] - 0.45]) },
  },
  constraints: [], solve: { vars: [], reg: {} },
}, { lift: lOf });
export const probe = { kneeROf, CAL, lOf, pelvisOf, waistOf, farDist, ARM_UP, W1, WR, BLK, AL, D0, ARM, H0 };
export default {
  id: 'h-pigeon-back-leg-lift', name: '鸽子式后腿主动抬起', nameEn: 'Pigeon Back-Leg Lift',
  sourceBatch: 'fitness-r14',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['glute-max'], side: 'left', pulseTrack: 'lift', pulseBase: 0.35 },
  camera: { dir: [0.9, 0.3, 0.3], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee'], pad: 0.12, k: 1, drift: 0, at: 2.3, fitTimeline: true },
  frame: { mode: 'fit', width: 880, cx: 512, cy: 520 },
  stillAt: 2.3,
  shadow: { joints: [], blobs: [], bands: [] },
  props: ['left', 'right'].map(k => ({ type: 'mat', block: true, required: true, role: 'yoga-block', at: BLK[k], size: [CAL.BL, CAL.BW, CAL.BH], colour: '#c9a26a', edgeColour: '#b48d58' })),
  keyFrames: [0.15, 0.8, 2.3, 3.85],
  qa: { pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }, { c: 'handL', when: 'always' }, { c: 'handR', when: 'always' }],
    straight: [{ j: 'knee.left', min: 172, when: [0, 9] }],
    // real contacts: front shin / knee / outer thigh on the mat, back instep on the mat (always), back knee on the mat (down phase
    // only, off during the lift), both palms on the blocks
    allowContact: ['shin|mat', 'thigh|mat', 'foot|mat', 'knee|mat', 'handL|block', 'handR|block'] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
