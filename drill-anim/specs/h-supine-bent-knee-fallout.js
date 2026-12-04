// h-supine-bent-knee-fallout 仰卧屈膝单腿外倒 (Supine Bent-Knee Fallout) · fitness-b16 (2026-12-04, sandbox draft, Hark).
// Supine base copied from h-supine-cross-knee-press (home-essentials-r2, file unchanged): pelvis 0.113 m, body along X (head -X),
// belly up, knees bent, both feet flat on the mat. Both palms rest on the mat beside the hips (palm-floor, as h-supine-heel-slide).
// Per side 5 s: the right knee slowly falls out to the side (开胯, ~50 deg about the hip-foot line) while the pelvis stays square,
// the foot rolls onto its outer edge (edge stays put); hold; return.  Then the left side.  Loop 10 s.
import { build, keys, r4, DEG } from './_home-armfix-r1.mjs';
const DUR = 10, FX = 0.50, FZ = 0.11, ANG = 50, ROLL = 18, EE = 0.04, EH = 0.07;
const wR = keys([[0, 0], [0.5, 0], [2.0, 1], [3.0, 1], [4.5, 0]], DUR), wL = t => wR(t - 5);
const sgn = s => (s === 'left' ? -1 : 1);            // outward world Z sign of each leg
const W = s => (s === 'left' ? wL : wR);
const PEL = [0, 0.121, 0];
const hipW = s => [0.048, 0.1085, sgn(s) * 0.0815];
// foot: rolls onto its outer edge; ankle shifts outward so the outer edge stays fixed
const footZ = (s, t) => { const th = ROLL * W(s)(t) * DEG; return sgn(s) * (FZ + EE - EE * Math.cos(th) + EH * Math.sin(th)); };
const ankleW = (s, t) => [FX, 0.075, footZ(s, t)];
const rotAx = (v, a, ang) => { const c = Math.cos(ang), sn = Math.sin(ang), d = a[0] * v[0] + a[1] * v[1] + a[2] * v[2];
  const x = [a[1] * v[2] - a[2] * v[1], a[2] * v[0] - a[0] * v[2], a[0] * v[1] - a[1] * v[0]];
  return v.map((vi, i) => vi * c + x[i] * sn + a[i] * d * (1 - c)); };
const nrm = a => { const l = Math.hypot(...a); return a.map(x => x / l); };
const kneePole = s => t => { const H = hipW(s), A = ankleW(s, t), ax = nrm(A.map((x, i) => x - H[i]));
  const up = [0, 1, 0], d0 = nrm(up.map((u, i) => u - ax[i] * ax[1]));
  // rotate the "knee up" direction about the hip->ankle axis toward the outside of this leg
  let n = rotAx(d0, ax, ANG * W(s)(t) * DEG); const n2 = rotAx(d0, ax, -ANG * W(s)(t) * DEG);
  if (n2[2] * sgn(s) > n[2] * sgn(s)) n = n2;
  const M = H.map((x, i) => (x + A[i]) / 2); return r4(M.map((x, i) => x + n[i] * 0.9)); };
const foot = s => ({ mode: 'floor', at: t => r4([FX, footZ(s, t)]), floor: 0.006, heading: 90, pitch: 0,
  roll: t => +(sgn(s) * ROLL * W(s)(t)).toFixed(3), pole: kneePole(s) });
const controls = build(DUR, {
  pelvis: PEL, hips: { up: [-1, 0, 0], front: [0, 1, 0] },
  chest: { waist: [[[0, 0, 1], 2.0]] },
  hands: {
    left: { mode: 'fingertips', at: [0.057, -0.265], finger: [1, 0, -0.05], normal: [0, -1, 0], floor: 0, clear: 0.0155,
      relax: 0, poleUp: [0.35, 1.1, -0.1], elbowTwist: 45, upperArmTwist: 30 },
    right: { mode: 'fingertips', at: [0.057, 0.265], finger: [1, 0, 0.05], normal: [0, -1, 0], floor: 0, clear: 0.0148,
      relax: 0, poleUp: [-0.35, 1.1, -0.1], elbowTwist: -30, upperArmTwist: -30 },
  },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [], solve: { vars: [], reg: {} },
}, { open: t => Math.max(wR(t), wL(t)) });
export default {
  id: 'h-supine-bent-knee-fallout', name: '仰卧屈膝单腿外倒', nameEn: 'Supine Bent-Knee Fallout',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic',
    handPose: { left: 'palm-floor', right: 'palm-floor' } },
  timeline: { duration: DUR, tracks: controls.tracks }, pose: { base: controls.base, deltas: controls.deltas },
  highlight: { groups: ['glute-med', 'adductors', 'obliques'], side: 'both', pulseTrack: 'open', pulseBase: 0.25 },
  camera: { dir: [1, 0.55, 0.12], fit: ['head', 'pelvis', 'leftPalm', 'rightPalm', 'leftKnee', 'rightKnee', 'leftToe', 'rightToe'],
    pad: 0.12, k: 1, drift: 0, at: 2.5, fitTimeline: true },
  frame: { mode: 'fit', width: 800, cx: 512, cy: 525 },
  props: [{ type: 'mat', at: [0.01, 0, 0], size: [1.65, 0.78, 0.006] }],
  keyFrames: [0.25, 2.5, 5.25, 7.5], stillAt: 2.5,
  qa: { pins: [{ c: 'handL', when: 'always' }, { c: 'handR', when: 'always' }, { c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }], allowContact: [] },
};
