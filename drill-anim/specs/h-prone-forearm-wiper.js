// h-prone-forearm-wiper 俯卧屈肘前臂左右摆 (prone forearm wiper) · fitness-yao (Hark, 2026-12-07, branch hark/fitness-yao).
// Source: B站「刀刻特Yao」云上雨刷 (candidates-yao-w1 #4).
// Lying face down, legs long. Elbows on the mat out to the sides of the shoulders, bent 90 deg, forearms flat on the mat pointing toward
// the head. The elbows stay put while both forearms sweep together across the mat like windscreen wipers: to the body's left, back
// through the middle, to the body's right, back to the middle (slow, forearms pressing lightly into the mat).
// Body (pelvis, hips, waist, legs, feet) unchanged from t-prone-t-w (frame of w-prone-swimmer: head +X, body faces the floor -Y, body
// left = -Z). Arms in world: each elbow on a fixed mat point (EL), the wrist on a circle of radius FA around it (wrist centre height WY),
// angle TH(t) from straight toward the head (+X); both arms turn the same way, so one elbow closes while the other opens. Hands flat on the
// mat (palm down, fingers along the forearm). The elbow pole is pushed out from the shoulder-wrist line through EL, so the two-bone solve lands on EL.
// Loop 8 s: middle 0.4, sweep to the left 1.6, hold 0.4, sweep through the middle to the right 3.2, hold 0.4, back to the middle 1.6, 0.4.
import { build, keys } from '../lib/home-anim.mjs';
import { SHAPES, perFrame } from '../lib/flare2-r3.mjs';
const DUR = 8;
export const CAL = { EX: -0.086, EZ: 0.404, EY: 0.051, WY: 0.037, FA: 0.2281, TH: 35 };
// + = toward the body's left (-Z)
const th = keys([[0, 0], [0.4, 0], [2.0, 1], [2.4, 1], [5.6, -1], [6.0, -1], [7.6, 0]], DUR);
const r4 = a => a.map(x => +x.toFixed(4));
const SH = s => [-0.046, 0.183, s === 'left' ? -0.188 : 0.188];   // V5 shoulder joint centres in this body pose (check run)
const elbow = s => [CAL.EX, CAL.EY, s === 'left' ? -CAL.EZ : CAL.EZ];
const dir = t => { const a = CAL.TH * th(t) * Math.PI / 180; return [Math.cos(a), 0, -Math.sin(a)]; };
const wrist = (s, t) => { const E = elbow(s), d = dir(t); return r4([E[0] + d[0] * CAL.FA, CAL.WY, E[2] + d[2] * CAL.FA]); };
const hand = s => ({ mode: 'free', frame: 'world', wrist: t => wrist(s, t), finger: t => r4(dir(t)), normal: [0, -1, 0],
  pole: t => { const E = elbow(s), S = SH(s), W = wrist(s, t); return r4(E.map((x, i) => x + 2 * (x - (S[i] + W[i]) / 2))); } });
const P = build(DUR, {
  pelvis: [-0.45, 0.141, 0],
  hips: { up: [1, 0, 0], front: [0, -1, 0], rot: [[[0, 0, 1], 0]] },
  chest: { waist: [[[0, 0, 1], 6]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: {
    left: { mode: 'free', frame: 'hips', ankle: [0.083, 0.098, 0.108], rot: [[[0, 0, 1], -80]], poleLow: [0.09, 0.5, -0.6] },
    right: { mode: 'free', frame: 'hips', ankle: [-0.083, 0.098, 0.108], rot: [[[0, 0, 1], -80]], poleLow: [-0.09, 0.5, -0.6] },
  },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { sweep: t => Math.abs(th(t)) });
export const probe = { wrist, dir, th };
export default {
  id: 'h-prone-forearm-wiper', name: '俯卧屈肘前臂左右摆', nameEn: 'Prone Forearm Wiper',
  sourceBatch: 'fitness-yao',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: { fps: 30, hands: { left: perFrame(DUR, () => SHAPES.flat), right: perFrame(DUR, () => SHAPES.flat) } },
  highlight: { groups: ['rotator-cuff', 'scapular'], side: 'both', pulseTrack: 'sweep', pulseBase: 0.3 },
  camera: { dir: [0.55, 0.75, 0.6], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftElbow', 'rightElbow'], pad: 0.12, k: 1, drift: 0, at: 2.2, fitTimeline: true },
  frame: { mode: 'fit', width: 880, cx: 520, cy: 540 },
  stillAt: 2.2,
  shadow: { joints: ['pelvis', 'shoulderCenter', 'leftPalm', 'rightPalm'], blobs: [], bands: [] },
  props: [{ type: 'mat', at: [-0.2, 0, 0], size: [2.05, 0.95, 0.006] }],
  keyFrames: [0.2, 2.2, 4.0, 5.8],
  qa: { pins: [], jointPins: [{ j: 'leftElbow' }, { j: 'rightElbow' }], straight: [{ j: 'knee.left', min: 170 }, { j: 'knee.right', min: 170 }], allowContact: ['thighL|thighR', 'shinL|shinR'] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
