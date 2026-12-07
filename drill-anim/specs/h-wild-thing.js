// h-wild-thing 翻转犬式 (Wild Thing / flip dog) · fitness-r14 batch 11 (qua, 2026-12-06, branch qua/fitness-r14).
// From downward dog, lift one leg (three-legged dog), bend that knee and open the hip, flip over the supporting hand: the lifted foot
// lands on the mat behind and outside the standing foot, the same-side hand leaves the mat and reaches over the head, the chest turns
// up and the hips press up into a one-arm-supported arch; hold 3 s, then flip back the same way to three-legged dog and down dog.
// One side shown (right leg / right hand flip, left hand and left foot support); the app mirrors. 9 s: 0.5 dog, 1.0 lift, 1.5 flip,
// 3.0 hold, 1.5 flip back, 1.0 lower, 0.5 dog.
// Frame of h-three-legged-dog / _floor-pushup-r1 (head -X, face down, body left +Z at the start). Closed form, no solver:
// pose A = the solved down dog of h-three-legged-dog (pelvis frozen, hips rot 51.55 deg about Z) with its lifted right leg;
// pose B (wild thing) = hips rot [[X, ROLL], [Z, PITCH]] (roll about the body's long axis lifts the right side up and over), chest
// arched EXT deg about the body's left axis; the pelvis is placed so the LEFT shoulder sits straight above the supporting hand along SDIR
// at the straight-arm reach (shoulder -> hand); the left ankle is put at the straight-leg reach from the left hip toward the standing
// spot, the right ankle at the bent-knee reach (KR) from the right hip toward the landing spot behind and outside the left foot.
// Between A and B (q) the hips and chest rotations are quaternion-slerped, the left shoulder direction over the hand is slerped (arm
// stays straight), the feet ankles / rotations are interpolated (right foot on a raised arc) and the right hand peels off the mat
// after LIFTQ and swings over to its reach above the head.
import { build } from '../lib/home-anim.mjs';
import { bodyX, legLen, add, sub, mul, nrm, len, dot, cross, UA, FA, REST } from './_fr14q.mjs';
import { reach, qList, qSlerp, qToAxisDeg, qRot, qAxis, qMul } from './_fb3h-body.mjs';
import { CAL as TCAL } from './h-three-legged-dog.js';

const DUR = 9, D2R = Math.PI / 180;
export const CAL = { ROLL: 140, PITCH: -25, EXT: 40, TW: 0, KL: 176, KR: 125, SDIR: [0.2, 1, 0.05], ELB: 176,
  ALT: [1.27, 0.084, 0.12], ART: [1.05, 0.084, 0.47], HL: [0.05, 0.031, 0.215], HR: [0.05, 0.031, -0.215],
  RDIR: [-0.75, 0.45, -0.2], LIFTQ: 0.0, ARC: 0.22, LHEAD: 180, RHEAD: 70, LROLL: 60, FLY: 0.014, FLM: 0.032 };
const AR = reach(UA, FA, CAL.ELB);
const ez = u => 0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, Math.max(0, u)));
// timeline: lift l (three-legged dog), flip q
export const lOf = t => t < 0.5 ? 0 : t < 1.5 ? ez(t - 0.5) : t < 7.5 ? 1 : t < 8.5 ? 1 - ez(t - 7.5) : 0;
export const qOf = t => t < 1.5 ? 0 : t < 3.0 ? ez((t - 1.5) / 1.5) : t < 6.0 ? 1 : t < 7.5 ? 1 - ez((t - 6.0) / 1.5) : 0;
// pose A: down dog (h-three-legged-dog FIX)
const hipsA = { up: [-1, 0, 0], front: [0, -1, 0], rot: [[[0, 0, 1], TCAL.HROT]] };
const PA = TCAL.PEL;
const BA = bodyX(PA, hipsA);
const SLA = BA.shoulder('left');
// pose B
const hipsB = { up: [-1, 0, 0], front: [0, -1, 0], rot: [[[1, 0, 0], CAL.ROLL], [[0, 0, 1], CAL.PITCH]] };
const B0 = bodyX([0, 0, 0], hipsB);
const LB = nrm(sub(B0.hip('left'), B0.hip('right')));
const UB = nrm(sub(B0.up(REST.shoulderCenter), B0.W));
const waistB = [[LB, -CAL.EXT], [UB, CAL.TW]];
const PITCHA = 76.2 - 38 * 0.45;
const ANKA_L = [TCAL.ANK[0], TCAL.ANK[1], 0.1];
const LGA_L = len(sub(BA.hip('left'), ANKA_L));
const qHA = qList(hipsA.rot), qHB = qList(hipsB.rot), qWB = qList(waistB);
const dA = nrm(sub(SLA, CAL.HL)), dB = nrm(CAL.SDIR);
const rotAx = (v, a, deg) => { const c = Math.cos(deg * D2R), sn = Math.sin(deg * D2R); return add(add(mul(v, c), mul(cross(a, v), sn)), mul(a, dot(a, v) * (1 - c))); };
const slerpV = (a, b, s) => { const d = Math.max(-1, Math.min(1, dot(a, b))), w = Math.acos(d); if (w < 1e-6) return a; return nrm(add(mul(a, Math.sin((1 - s) * w) / Math.sin(w)), mul(b, Math.sin(s * w) / Math.sin(w)))); };
function body(t) {
  const q = qOf(t);
  const hq = qSlerp(qHA, qHB, q), wq = qSlerp([0, 0, 0, 1], qWB, q);
  const [hax, hdeg] = qToAxisDeg(hq), [wax, wdeg] = qToAxisDeg(wq);
  const hips = { up: [-1, 0, 0], front: [0, -1, 0], rot: [[hax, hdeg]] }, waist = [[wax, wdeg]];
  const Bz = bodyX([0, 0, 0], hips, waist);
  const place = d => { const S = add(CAL.HL, mul(d, AR)); const P = sub(S, Bz.shoulder('left')); return { P, B: bodyX(P, hips, waist) }; };
  if (q <= 0) return { q, hips, waist, P: PA.slice(), B: BA, hax, hdeg, wax, wdeg };
  let d = slerpV(dA, dB, q), r = place(d);
  // keep the standing (left) foot planted: if the left hip is out of straight-leg reach of the foot spot, tip the shoulder (about the
  // hand, toward the foot) until it is just in reach (bisection on the tip angle)
  const TL = add(ANKA_L, mul(sub(CAL.ALT, ANKA_L), q)), Lg = legLen(CAL.KL);
  if (len(sub(r.B.hip('left'), TL)) > Lg) {
    const ax = nrm(cross(d, nrm(sub(TL, CAL.HL)))); let lo = 0, hi = 60;
    for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2, rr = place(rotAx(d, ax, m)); if (len(sub(rr.B.hip('left'), TL)) > Lg) lo = m; else hi = m; }
    d = rotAx(d, ax, hi); r = place(d);
  }
  return { q, hips, waist, P: r.P, B: r.B, hax, hdeg, wax, wdeg, TL };
}
// three-legged dog lifted ankle for lift l (h-three-legged-dog ankleAt: rotation about world Z through the right hip, SHORT 0)
const liftAnkle = l => { const a = TCAL.THETA * l * D2R, d0 = sub(TCAL.ANK, TCAL.HIP);
  return add(TCAL.HIP, [d0[0] * Math.cos(a) - d0[1] * Math.sin(a), d0[0] * Math.sin(a) + d0[1] * Math.cos(a), d0[2]]); };
const at = (H, Lg, T) => add(H, mul(nrm(sub(T, H)), Lg));
// point at height T[1], distance Lg from H, toward T in plan view (falls back to the straight line when out of reach)
const floorAt = (H, Lg, T) => { const dy = H[1] - T[1]; if (Lg <= Math.abs(dy)) return at(H, Lg, T);
  const rr = Math.sqrt(Lg * Lg - dy * dy), d = nrm([T[0] - H[0], 0, T[2] - H[2]]); return [H[0] + d[0] * rr, T[1], H[2] + d[2] * rr]; };
// left foot: A = planted dog foot (ankle / rot as h-three-legged-dog's liftFoot at lift 0), B = flat foot turned out, on its outer edge
const qFA = qList([[[1, 0, 0], PITCHA], [[0, 1, 0], -90]]);
const qFLB = qList([[[0, 1, 0], CAL.LHEAD], [[0, 0, 1], CAL.LROLL]]);   // toes toward the chest side, rolled LROLL deg onto the outer edge
const qFRB = qList([[[0, 1, 0], CAL.RHEAD]]);
function legs(t) {
  const b = body(t), q = b.q, hipL = b.B.hip('left'), hipR = b.B.hip('right');
  const TL = add(ANKA_L, mul(sub(CAL.ALT, ANKA_L), q));
  // rolling the left foot onto its outer edge lowers its lowest point: lift the ankle target by FLY (end) + FLM (mid-roll bump)
  TL[1] += CAL.FLY * q + CAL.FLM * Math.sin(Math.PI * q);
  // standing leg kept straight: the ankle sits on the floor-height circle at the leg length (dog length -> KL) toward the spot
  const AL = q > 0 ? floorAt(hipL, LGA_L + (legLen(CAL.KL) - LGA_L) * q, TL) : ANKA_L;
  const rqL = qSlerp(qFA, qFLB, q);
  // right: three-legged dog lifted ankle (lift l) -> landing spot (q) on an arc
  const l = lOf(t), A0 = liftAnkle(l);
  const T = add(add(A0, mul(sub(CAL.ART, A0), q)), [0, CAL.ARC * Math.sin(Math.PI * q), 0]);
  const dmax = legLen(q < 1 ? 178 - (178 - CAL.KR) * Math.sin(Math.PI / 2 * Math.min(1, q * 1.6)) : CAL.KR);
  const AR_ = q > 0 ? (len(sub(T, hipR)) > dmax ? at(hipR, dmax, T) : T) : A0;
  const rqR = qSlerp(qList([[[0, 0, 1], 0], [[1, 0, 0], PITCHA], [[0, 1, 0], -90], [[0, 0, 1], TCAL.THETA * l]]), qFRB, q);
  return { b, AL, AR: AR_, rqL, rqR, hipL, hipR };
}
const axd = qq => { const [a, d] = qToAxisDeg(qq); return { a, d }; };
// right hand: planted until LIFTQ, then from the mat point to the overhead reach
function rhand(t) {
  const b = body(t), q = b.q, SR = b.B.shoulder('right');
  const u = Math.max(0, Math.min(1, (q - CAL.LIFTQ) / (1 - CAL.LIFTQ))), s = ez(u);
  const d0 = nrm(sub(CAL.HR, SR)), r0 = Math.min(len(sub(CAL.HR, SR)), AR);
  const W = s <= 0 ? CAL.HR : add(SR, mul(slerpV(d0, nrm(CAL.RDIR), s), r0 + (AR - r0) * s));
  const dir = nrm(sub(W, SR));
  const finger = nrm(add(mul([-1, 0, 0], 1 - s), mul(dir, s)));
  const n0 = [0, -1, 0], nB = nrm(sub([0, 0, -1], mul(dir, dot([0, 0, -1], dir))));
  let n = nrm(add(mul(n0, 1 - s), mul(nB, s))); n = nrm(sub(n, mul(finger, dot(n, finger))));
  const pole = add(SR, add(mul(dir, 0.25), mul(nrm(add(mul([0.42, 0.29, -0.3], 1 - s), mul([0, 0.6, -0.3], s))), 0.3)));
  return { W, finger, normal: n, pole };
}
const r5 = v => v.map(x => +x.toFixed(5));
const P = build(DUR, {
  pelvis: t => r5(body(t).P),
  hips: { up: [-1, 0, 0], front: [0, -1, 0], rot: [[t => r5(body(t).hax), t => +body(t).hdeg.toFixed(4)]] },
  chest: { waist: [[t => r5(body(t).wax), t => +body(t).wdeg.toFixed(4)]] },
  hands: {
    left: { mode: 'floor', at: [CAL.HL[0], CAL.HL[2]], finger: [-1, 0], pole: [0.42, 0.29, 0.215 + 0.30] },
    right: { mode: 'free', frame: 'world', relax: 0, wrist: t => r5(rhand(t).W), finger: t => r5(rhand(t).finger), normal: t => r5(rhand(t).normal), pole: t => r5(rhand(t).pole) },
  },
  feet: {
    left: { mode: 'free', frame: 'world', ankle: t => r5(legs(t).AL), rot: [[t => r5(axd(legs(t).rqL).a), t => +axd(legs(t).rqL).d.toFixed(4)]],
      pole: t => { const g = legs(t); return r5(add(mul(add(g.hipL, g.AL), 0.5), [0, 0.3, 0.1])); } },
    right: { mode: 'free', frame: 'world', ankle: t => r5(legs(t).AR), rot: [[t => r5(axd(legs(t).rqR).a), t => +axd(legs(t).rqR).d.toFixed(4)]],
      pole: t => { const g = legs(t), q = g.b.q; return r5(add(mul(add(g.hipR, g.AR), 0.5), add(mul([0, 0.3, -0.1], 1 - q), mul([0, 0.5, 0.4], q)))); } },
  },
  constraints: [], solve: { vars: [] },
}, { flip: qOf, lift: lOf });
export const probe = { body, legs, rhand, lOf, qOf, AR, LB, UB };
export default {
  id: 'h-wild-thing', name: '翻转犬式', nameEn: 'Wild Thing (Flip Dog)',
  sourceBatch: 'fitness-r14',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['deltoids', 'glute-max', 'obliques'], side: 'both', pulseTrack: 'flip', pulseBase: 0.3 },
  camera: { dir: [-0.3, 0.3, 1], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftShoulder', 'rightShoulder'], pad: 0.12, k: 1, drift: 0, at: 4.5, fitTimeline: true },
  frame: { mode: 'fit', width: 820, cx: 512, cy: 520 },
  keyFrames: [0.2, 1.5, 2.3, 4.5],
  stillAt: 4.5,
  props: [{ type: 'mat', at: [0.6, 0, 0.1], size: [1.93, 0.9, 0.006] }],
  qa: { pins: [{ c: 'handL', when: 'always' }], allowContact: [] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
