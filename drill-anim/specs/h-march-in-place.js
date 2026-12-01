import { build, REST, UA, FA, sg } from './_home-armfix-r1.mjs';

const fps = 30;
const duration = 8;
const pair = 40 / fps;
const phase = t => Math.sin(2 * Math.PI * t / pair);
const rad = degrees => degrees * Math.PI / 180;
const lead = (side, t) => -sg(side) * phase(t);
function swing(side, t) {
  const wave = Math.max(0, (lead(side, t) - 0.19) / 0.81);
  return wave * wave * (3 - 2 * wave);
}
const foot = side => ({
  mode: 'floor', heading: sg(side) * 4,
  at: t => [sg(side) * 0.092, 0.135 * swing(side, t)],
  lift: t => 0.14 * swing(side, t), pitch: t => 4 * swing(side, t),
  pole: [sg(side) * 0.1, 0.44, 0.82],
});
function arm(side, t) {
  const drive = -lead(side, t);
  const shoulderAngle = rad(5 + 24 * drive);
  const forearmAngle = shoulderAngle + rad(68 + 10 * drive);
  const shoulder = REST.shoulder(side);
  return {
    wrist: [shoulder[0] + sg(side) * 0.065,
      shoulder[1] - UA * Math.cos(shoulderAngle) - FA * Math.cos(forearmAngle),
      shoulder[2] + UA * Math.sin(shoulderAngle) + FA * Math.sin(forearmAngle)],
    finger: [0, -Math.cos(forearmAngle), Math.sin(forearmAngle)],
  };
}
const hand = side => ({
  mode: 'free', frame: 'chest', wrist: t => arm(side, t).wrist, finger: t => arm(side, t).finger,
  normal: [-sg(side), 0, 0], poleUp: [sg(side) * 0.32, 0.90, -0.38],
});
const cycle = build(duration, {
  pelvis: t => [0.068 * phase(t), 0.943 + 0.006 * phase(t) ** 2, 0.004],
  hips: { up: [0, 1, 0], front: [0, 0, 1] },
  chest: { waist: [[[0, 1, 0], t => -3 * phase(t)]] },
  hands: { left: hand('left'), right: hand('right') }, feet: { left: foot('left'), right: foot('right') },
  constraints: [], solve: { vars: [], reg: {} },
}, { lift: t => Math.max(swing('left', t), swing('right', t)) });

export default {
  id: 'h-march-in-place', name: '原地踏步摆臂', nameEn: 'March in Place with Arm Swing',
  modelProfile: 'training-human-v2plus', fps, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  pose: { base: cycle.base, deltas: cycle.deltas }, timeline: { duration, tracks: cycle.tracks },
  highlight: { groups: ['hip-flexors', 'quadriceps'], side: 'both', pulseTrack: 'lift', pulseBase: 0.3 },
  camera: { dir: [0.67, 0.12, 1], fit: ['head','leftPalm','rightPalm','leftKnee','rightKnee','leftToe','rightToe','pelvis'], pad: 0.16, k: 1, at: 1 / 3, drift: 0 },
  frame: { mode: 'fit', width: 760, cx: 512, cy: 520 }, props: [],
  keyFrames: [0, 1 / 3, 2 / 3, 1, 4 / 3], stillAt: 1 / 3,
  qa: { pins: [], straight: [], allowContact: [] },
};
