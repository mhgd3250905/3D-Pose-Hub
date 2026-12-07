// h-standing-knee-to-elbow 站姿对侧提膝碰肘 · antigravity/fitness-b4
// Fingertips stay near ears/temples with elbows flared wide. Stand on one leg, lift opposite knee to hip height,
// twist & crunch chest toward raised knee so opposite elbow touches lightly (0.5 s hold), lower and alternate (2-1-1, ~4.5 s/side).
import { build } from '../lib/home-anim.mjs';
import { perFrame, SHAPES } from '../lib/flare2-r3.mjs';
import { REST, TH, SH, UA, FA, sg, add, sub, mul, nrm, ez, reach, rotV, bodyX } from './_fb4a-body.mjs';

const DUR = 9.0;
// Rep 1 (0..4.5s): RIGHT stance leg, LEFT knee up, chest turns LEFT (+Y), RIGHT elbow touches LEFT knee.
// Rep 2 (4.5..9.0s): LEFT stance leg, RIGHT knee up, chest turns RIGHT (-Y), LEFT elbow touches RIGHT knee.
// Tempo 2-1-1: 0.2s stand -> 2.0s lift -> 0.5s hold -> 1.3s lower -> 0.5s stand
const repU = (t, t0) => {
  const x = t - t0;
  if (x < 0.2 || x > 4.0) return 0;
  if (x < 2.2) return ez((x - 0.2) / 2.0);
  if (x < 2.7) return 1;
  return 1 - ez((x - 2.7) / 1.3);
};
const uL = t => repU(t, 0);     // Rep 1: Left knee lifts
const uR = t => repU(t, 4.5);   // Rep 2: Right knee lifts

const ANKLE_Y = 0.0842;
const STANCE_R = reach(TH, SH, 176);
const FX = 0.095;
const PY0 = REST.pelvis[1] - (REST.hip('left')[1] - (ANKLE_Y + STANCE_R));

const shiftX = t => -0.026 * uL(t) + 0.026 * uR(t); // shift CoM smoothly over stance leg (-X right, +X left)
const pelAt = t => [shiftX(t), PY0 - 0.004 * (uL(t) + uR(t)), 0];
const hipsDesc = { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], t => 10 * (uL(t) + uR(t))]] };
// Deep twist + crunch so opposite elbow visibly meets lifted knee while fingers stay near ears/temples
const waistDesc = [
  [[0, 1, 0], t => 42 * uL(t) - 42 * uR(t)],
  [[1, 0, 0], t => 38 * (uL(t) + uR(t))],
];

// Chest-frame temple hands: open elbow (~60-68 deg so elbowPinch stays >= 0.85) with fingertips near ears/temples
const earHand = side => ({
  mode: 'free', frame: 'chest', relax: 0,
  wrist: t => {
    const u = uL(t) + uR(t);
    return [sg(side) * (0.23 - 0.02 * u), 1.495 - 0.02 * u, 0.12 + 0.02 * u];
  },
  finger: [-sg(side) * 0.72, 0.62, -0.32].map(v => +v.toFixed(4)),
  normal: [-sg(side) * 0.80, -0.35, -0.48].map(v => +v.toFixed(4)),
  poleUp: t => {
    const u = uL(t) + uR(t);
    // Elbows flared wide at rest, sweeping diagonally across to touch lifted knee at apex
    return [sg(side) * (0.58 - 0.14 * u), 1.44 - 0.22 * u, 0.12 + 0.28 * u].map(v => +v.toFixed(4));
  },
});

function legAt(side, t) {
  const u = side === 'left' ? uL(t) : uR(t);
  const hipsAt = { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], 10 * (uL(t) + uR(t))]] };
  if (u <= 1e-6) {
    return {
      ankle: [sg(side) * FX, ANKLE_Y, 0],
      rot: [[[0, 1, 0], sg(side) * 4]],
      pole: [sg(side) * (FX + 0.015), 0.50, 0.90],
    };
  }
  const X = bodyX(pelAt(t), hipsAt, []);
  const H = X.hip(side);
  // Raise knee high (~108 deg hip flexion -> slightly above hip level) and inward toward opposite elbow
  const flex = 4 + 102 * u;
  const kneeBent = 4 + 102 * u;
  const inTilt = -sg(side) * 14 * u;
  const fR = flex * Math.PI / 180;
  const kR = (flex - kneeBent) * Math.PI / 180;
  let K = add(H, mul([0, -Math.cos(fR), Math.sin(fR)], TH));
  let A = add(K, mul([0, -Math.cos(kR), Math.sin(kR)], SH));
  K = rotV(sub(K, H), [0, 1, 0], inTilt); K = add(H, K);
  A = rotV(sub(A, H), [0, 1, 0], inTilt); A = add(H, A);
  const P = add(K, [0, 0.20, 0.35]);
  return {
    ankle: A.map(v => +v.toFixed(5)),
    pole: P.map(v => +v.toFixed(5)),
  };
}

const P = build(DUR, {
  pelvis: pelAt,
  hips: hipsDesc,
  chest: { waist: waistDesc },
  hands: { left: earHand('left'), right: earHand('right') },
  feet: {
    left: { mode: 'free', frame: 'world', ankle: t => legAt('left', t).ankle, rot: [[[1, 0, 0], t => 22 * uL(t)], [[0, 1, 0], t => 4 * (1 - uL(t))]], pole: t => legAt('left', t).pole },
    right: { mode: 'free', frame: 'world', ankle: t => legAt('right', t).ankle, rot: [[[1, 0, 0], t => 22 * uR(t)], [[0, 1, 0], t => -4 * (1 - uR(t))]], pole: t => legAt('right', t).pole },
  },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { effort: t => Math.max(uL(t), uR(t)) });

const restHand = perFrame(DUR, () => SHAPES.rest);

export default {
  id: 'h-standing-knee-to-elbow',
  name: '站姿对侧提膝碰肘',
  nameEn: 'Standing Cross-Body Knee to Elbow',
  sourceBatch: 'fitness-b4-anti',
  modelProfile: 'training-human-v2plus',
  fps: 30,
  size: 1080,
  alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: { fps: 30, hands: { left: restHand, right: restHand } },
  highlight: { groups: ['obliques', 'hip-flexors'], side: 'both', pulseTrack: 'effort', pulseBase: 0.3 },
  camera: { dir: [0.5, 0.18, 1], fit: ['head', 'leftToe', 'rightToe', 'leftElbow', 'rightElbow', 'leftKnee', 'rightKnee', 'pelvis'], pad: 0.14, k: 1.0, drift: 0, at: 2.4, fitTimeline: true },
  frame: { mode: 'fit', width: 760, height: 820, cx: 512, cy: 520 },
  stillAt: 2.4,
  props: [],
  keyFrames: [0.1, 2.4, 4.6, 6.9],
  qa: {
    pins: [
      { c: 'footR', window: [0, 4.2] },
      { c: 'footL', window: [4.5, 8.7] },
    ],
    straight: [],
    allowContact: [],
  },
};
