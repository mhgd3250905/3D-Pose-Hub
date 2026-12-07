// h-chair-pigeon-hip-rock 椅面鸽子式前后送胯 (Chair Pigeon Hip Rock), bodyweight · fitness-yao (hark-sk, 2026-12-07, sandbox draft).
// Source: 刀刻特Yao BV1gyP2zCEPn (front shin across a sofa seat, back leg long: lean over the shin to stretch the buttock, then come
// up and push the hips forward) and BV1cKJ2zeEPi (same leg on a table). Here: a sturdy chair in front, seat toward the body. The
// right knee rests on the near half of the seat, the right shin lies across the seat toward the left with the outer ankle on the
// seat, foot flexed. The left foot stands on the floor behind. Rock between (A) trunk folded forward over the shin, hips back and
// down, back knee softly bent, and (B) trunk upright, hips pushed forward and up, back leg long. Hands loosely in front of the chest.
// One side; 6 s per rep: A hold, up/forward, B hold, back down.
// Closed form, no in-page solver: the right knee and ankle are fixed world points on the seat; per frame the pelvis gets a forward
// lean and a hip-joint forward position, and its height is solved so the right hip joint sits one thigh length from the knee (the
// knee stays planted). The right knee pole is rebuilt each frame so the leg IK lands the knee exactly on its point; the right foot
// is turned from the shin direction (h-standing-figure4-squat footRotL method). Left foot flat on the floor.
// Frame: head +Y, front +Z, body left +X (h-standing-figure4-squat).
import { build, keys, r4, DEG } from './_home-armfix-r1.mjs';
import { REST, TH, SH, add, sub, mul, nrm, dot, cross, lerp, restToWorld, bodyX } from './_fb3h-body.mjs';

const DUR = 6;
export const CAL = { K: [-0.12, 0.517, 0.36], SHIN: [1, 0, 0.35], AY: 0.517, FOOTL: [0.10, -0.20], ANK_Y: 0.089, HX: 0.0,
  HZ_B: 0.11, HZ_A: 0.04, LEAN_B: -4, LEAN_A: 42, WAIST_A: 6, ROLL: -3, HAND: [0.075, 1.205, 0.30], ELB_POLE: [0.32, 1.05, -0.12],
  SEAT: 0.45, CZ: 0.50, CX: 0.07 };
// v: 0 = B (upright, hips forward), 1 = A (folded over the shin)
export const v = keys([[0, 1], [0.8, 1], [2.4, 0], [3.4, 0], [5.0, 1]], DUR);
const KN = CAL.K, AN = (() => { const s = nrm(CAL.SHIN); const dy = CAL.AY - KN[1], h = Math.sqrt(SH * SH - dy * dy);
  const hs = nrm([s[0], 0, s[2]]); return [KN[0] + hs[0] * h, CAL.AY, KN[2] + hs[2] * h]; })();
const hipsOf = vv => ({ up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], lerp(CAL.LEAN_B, CAL.LEAN_A, vv)], [[0, 0, 1], CAL.ROLL]] });
const waistOf = vv => [[[1, 0, 0], CAL.WAIST_A * vv]];
const hipOff = (H, side) => restToWorld(H, sub(REST.hip(side), REST.pelvis));
export function pelvisOf(vv) {
  const H = hipsOf(vv), o = hipOff(H, 'right');
  const hx = KN[0] + 0.02 + CAL.HX, hz = lerp(CAL.HZ_B, CAL.HZ_A, vv);    // right hip joint on the mat plane
  const dx = hx - KN[0], dz = hz - KN[2], hy = KN[1] + Math.sqrt(TH * TH - dx * dx - dz * dz);
  return { P: sub([hx, hy, hz], o), H };
}
const hipW = (vv, side) => { const { P, H } = pelvisOf(vv); return add(P, hipOff(H, side)); };
function kneePole(t) {
  const Hp = hipW(v(t), 'right'), u = nrm(sub(AN, Hp)), w = sub(KN, Hp), c = add(Hp, mul(u, dot(w, u)));
  return add(KN, mul(nrm(sub(KN, c)), 0.5));
}
// right foot flexed: sole along the shin direction, toes forward (+Z)
const FOOTROT = (() => {
  const s = nrm(sub(AN, KN)), toe = nrm(sub([0, 0, 1], mul(s, dot([0, 0, 1], s)))), third = cross(s, toe);
  const m = [[-third[0], -s[0], toe[0]], [-third[1], -s[1], toe[1]], [-third[2], -s[2], toe[2]]];
  const tr = m[0][0] + m[1][1] + m[2][2], ang = Math.acos(Math.max(-1, Math.min(1, (tr - 1) / 2)));
  let ax = [m[2][1] - m[1][2], m[0][2] - m[2][0], m[1][0] - m[0][1]]; const l = Math.hypot(...ax);
  ax = l < 1e-6 ? [1, 0, 0] : mul(ax, 1 / l); return [r4(ax), +(ang / DEG).toFixed(3)];
})();
function hand(t, side) {
  const vv = v(t), { P, H } = pelvisOf(vv), X = bodyX(P, H, waistOf(vv)), g = side === 'left' ? 1 : -1;
  return { W: X.up([g * CAL.HAND[0], CAL.HAND[1], CAL.HAND[2]]), finger: nrm(X.dirUp([-g * 0.15, 0.55, 1])), normal: nrm(X.dirUp([-g, 0, 0.1])),
    pole: X.up([g * CAL.ELB_POLE[0], CAL.ELB_POLE[1], CAL.ELB_POLE[2]]) };
}
const P = build(DUR, {
  pelvis: t => r4(pelvisOf(v(t)).P),
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], t => +lerp(CAL.LEAN_B, CAL.LEAN_A, v(t)).toFixed(4)], [[0, 0, 1], CAL.ROLL]] },
  chest: { waist: [[[1, 0, 0], t => +(CAL.WAIST_A * v(t)).toFixed(4)]] },
  hands: Object.fromEntries(['left', 'right'].map(side => [side, { mode: 'free', frame: 'world', relax: 0,
    wrist: t => r4(hand(t, side).W), finger: t => r4(hand(t, side).finger), normal: t => r4(hand(t, side).normal), pole: t => r4(hand(t, side).pole) }])),
  feet: {
    right: { mode: 'free', frame: 'world', ankle: r4(AN), rot: [[FOOTROT[0], FOOTROT[1]]], pole: t => r4(kneePole(t)) },
    left: { mode: 'floor', at: CAL.FOOTL, heading: 4, pitch: 0, pole: t => r4(add(hipW(v(t), 'left'), [0, -0.3, 0.6])) },
  },
  constraints: [], solve: { vars: [], reg: {} },
}, { rock: v });
export const probe = { pelvisOf, hipW, kneePole, KN, AN, v, hand };
export default {
  id: 'h-chair-pigeon-hip-rock', name: '椅面鸽子式前后送胯', nameEn: 'Chair Pigeon Hip Rock',
  sourceBatch: 'fitness-yao',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['glute-max', 'hip-flexors'], side: 'right', pulseTrack: 'rock', pulseBase: 0.3 },
  camera: { dir: [1, 0.25, 0.35], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee'], pad: 0.14, k: 1.0, drift: 0, at: 0.4, fitTimeline: true },
  frame: { mode: 'fit', width: 900, cx: 512, cy: 540 },
  stillAt: 0.4,
  shadow: { joints: ['leftAnkle', 'leftToe', 'pelvis'], blobs: [], bands: [] },
  props: [{ type: 'chair', at: [CAL.CX, 0, CAL.CZ], yaw: 180, height: CAL.SEAT, width: 0.5, depth: 0.42 }],
  keyFrames: [0.4, 1.6, 2.9, 4.2],
  qa: { pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }], jointPins: [{ j: 'rightKnee' }], straight: [], allowContact: [] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-review' },
};
