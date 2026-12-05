// h-toy-soldier-kick 原地直腿前踢点手 · antigravity/fitness-b4
// Standing upright, alternate straight-leg forward kick up to touch opposite hand raised forward (1-0-1 tempo, no walking, planted stance foot).
import { build, keys } from '../lib/home-anim.mjs';
import { perFrame, SHAPES } from '../lib/flare2-r3.mjs';
import { REST, TH, SH, UA, FA, sg, add, sub, mul, nrm, ez, reach, rotV, bodyX } from './_fb4a-body.mjs';

const DUR = 6.0;
// Rep 1 (0..3s): RIGHT leg kicks + LEFT arm reaches forward; Rep 2 (3..6s): LEFT leg kicks + RIGHT arm reaches forward.
// Tempo 1-0-1: 0.3s stand -> 1.0s up -> 0.1s apex touch -> 1.0s controlled down -> 0.6s stand
const repU = (t, t0) => {
  const x = t - t0;
  if (x < 0.3 || x > 2.4) return 0;
  if (x < 1.3) return ez((x - 0.3) / 1.0);
  if (x < 1.4) return 1;
  return 1 - ez((x - 1.4) / 1.0);
};
const uR = t => repU(t, 0);
const uL = t => repU(t, 3.0);

const ANKLE_Y = 0.0842;
const STANCE_R = reach(TH, SH, 177);
const KICK_R = reach(TH, SH, 175);
const ARM_R = reach(UA, FA, 172);
const FX = 0.095;
const PY0 = REST.pelvis[1] - (REST.hip('left')[1] - (ANKLE_Y + STANCE_R));

// Shift weight gently over the stance leg during each kick and adjust pelvis Y slightly so stance leg never over-stretches
const shiftX = t => 0.030 * uR(t) - 0.030 * uL(t);
const pelAt = t => [shiftX(t), PY0 - 0.004 * (uR(t) + uL(t)), 0];
const hipsDesc = { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], t => 4 * (uR(t) + uL(t))]] };
const waistDesc = [[[1, 0, 0], t => 10 * (uR(t) + uL(t))]];

function footAt(side, t) {
  const u = side === 'right' ? uR(t) : uL(t);
  const hipsAt = t => ({ up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], 4 * (uR(t) + uL(t))]] });
  const waistAt = t => [[[1, 0, 0], 10 * (uR(t) + uL(t))]];
  const X = bodyX(pelAt(t), hipsAt(t), waistAt(t));
  if (u <= 1e-6) {
    return { ankle: [sg(side) * FX, ANKLE_Y, 0], rot: [[[0, 1, 0], sg(side) * 4]], pole: [sg(side) * (FX + 0.015), 0.50, 0.9] };
  }
  const H = X.hip(side);
  // Kick leg up high (~124 deg) so toe reaches right up into opposite outstretched fingertips
  const phi = (4 + 120 * u) * Math.PI / 180;
  const xTarget = sg(side) * FX * (1 - 0.85 * u);
  const dx = xTarget - H[0];
  const rYZ = Math.sqrt(Math.max(0.01, KICK_R * KICK_R - dx * dx));
  const A = [xTarget, H[1] - rYZ * Math.cos(phi), H[2] + rYZ * Math.sin(phi)];
  const rot = [[[1, 0, 0], -64 * u], [[0, 1, 0], sg(side) * 4 * (1 - u)]];
  const pole = [A[0], A[1] + 0.45, A[2] + 0.25];
  return { ankle: A.map(v => +v.toFixed(5)), rot, pole: pole.map(v => +v.toFixed(5)) };
}

function handAt(side, t) {
  const uReach = side === 'left' ? uR(t) : uL(t);
  const uBack = side === 'right' ? uR(t) : uL(t);
  const hipsAt = t => ({ up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], 4 * (uR(t) + uL(t))]] });
  const waistAt = t => [[[1, 0, 0], 10 * (uR(t) + uL(t))]];
  const X = bodyX(pelAt(t), hipsAt(t), waistAt(t));
  const S = X.shoulder(side);
  // Opposite forward arm reaches forward-slightly-up to meet high toe cleanly (~15-30 mm gap)
  const phi = (14 + 80 * uReach - 18 * uBack) * Math.PI / 180;   // 14 -> 94 at apex
  const psi = (10 * (1 - uReach) - 22 * uReach + 8 * uBack) * Math.PI / 180; // cross midline slightly to touch opposite toe
  const d = nrm([sg(side) * Math.sin(psi), -Math.cos(phi) * Math.cos(psi), Math.sin(phi) * Math.cos(psi)]);
  // Rotate direction slightly with upper body pitch
  const dw = X.dirUp(d);
  // Target wrist cleanly above/behind toe so fingertips land ~20-35 mm from kicking toes
  const W = add(S, mul(dw, ARM_R));
  const f = nrm(dw);
  const lat = nrm([sg(side), 0, -sg(side) * 0.2]);
  const nrmPalm = nrm(sub([0, -1, 0], mul(f, f[1]))); // palm facing mostly down at apex, inward at rest
  const normal = uReach > 0.05 ? nrm(add(mul(nrmPalm, uReach), mul(lat, -(1 - uReach)))) : mul(lat, -1);
  const pole = add(S, add(mul(dw, 0.22), [sg(side) * 0.14, -0.25, -0.18]));
  return {
    wrist: W.map(v => +v.toFixed(5)),
    finger: f.map(v => +v.toFixed(5)),
    normal: normal.map(v => +v.toFixed(5)),
    pole: pole.map(v => +v.toFixed(5)),
  };
}

const P = build(DUR, {
  pelvis: pelAt,
  hips: hipsDesc,
  chest: { waist: waistDesc },
  hands: {
    left: { mode: 'free', frame: 'world', relax: 0, wrist: t => handAt('left', t).wrist, finger: t => handAt('left', t).finger, normal: t => handAt('left', t).normal, pole: t => handAt('left', t).pole },
    right: { mode: 'free', frame: 'world', relax: 0, wrist: t => handAt('right', t).wrist, finger: t => handAt('right', t).finger, normal: t => handAt('right', t).normal, pole: t => handAt('right', t).pole },
  },
  feet: {
    left: { mode: 'free', frame: 'world', ankle: t => footAt('left', t).ankle, rot: [[[1, 0, 0], t => -64 * uL(t)], [[0, 1, 0], t => 4 * (1 - uL(t))]], pole: t => footAt('left', t).pole },
    right: { mode: 'free', frame: 'world', ankle: t => footAt('right', t).ankle, rot: [[[1, 0, 0], t => -64 * uR(t)], [[0, 1, 0], t => -4 * (1 - uR(t))]], pole: t => footAt('right', t).pole },
  },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { kickR: uR, kickL: uL, effort: t => Math.max(uR(t), uL(t)) });

const handPose = perFrame(DUR, () => SHAPES.relax);

export default {
  id: 'h-toy-soldier-kick',
  name: '原地直腿前踢点手',
  nameEn: 'Toy Soldier Kick',
  sourceBatch: 'fitness-b4-anti',
  modelProfile: 'training-human-v2plus',
  fps: 30,
  size: 1080,
  alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: { fps: 30, hands: { left: handPose, right: handPose } },
  highlight: { groups: ['hip-flexors', 'hamstrings'], side: 'both', pulseTrack: 'effort', pulseBase: 0.3 },
  camera: { dir: [1, 0.14, 0.12], fit: ['head', 'leftToe', 'rightToe', 'leftPalm', 'rightPalm', 'pelvis', 'leftKnee', 'rightKnee'], pad: 0.14, k: 1.0, drift: 0, at: 1.35, fitTimeline: true },
  frame: { mode: 'fit', width: 780, height: 820, cx: 512, cy: 520 },
  stillAt: 1.35,
  props: [],
  keyFrames: [0.1, 1.35, 2.8, 4.35],
  qa: {
    pins: [
      { c: 'footL', window: [0, 2.8] },
      { c: 'footR', window: [3.0, 5.8] },
    ],
    straight: [{ j: 'knee.left', min: 170 }, { j: 'knee.right', min: 170 }],
    allowContact: [],
  },
};
