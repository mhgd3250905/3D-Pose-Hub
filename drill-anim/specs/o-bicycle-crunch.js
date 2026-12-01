import { build, leg, sg } from './_home-armfix-r1.mjs';

const duration = 8;
// Four seconds per left/right pair. The knee trails the hip slightly, giving
// the ankle an oval pedal path rather than retracing one line at each switch.
const phase = t => Math.PI * t / 2;
const turn = t => Math.sin(phase(t));
function pedal(side, t) {
  const a = phase(t) + (side === 'left' ? 0 : Math.PI);
  const hip = 71 + 53 * Math.sin(a);
  const knee = 65 + 47 * Math.sin(a - 0.34);
  const points = leg(side, hip, knee);
  return { ...points, footPitch: -(hip - knee) - 33 };
}
function foot(side) {
  return {
    mode: 'free', frame: 'hips', ankle: t => pedal(side, t).ankle,
    poleLow: t => pedal(side, t).knee,
    rot: [[[0, 0, 1], t => pedal(side, t).footPitch]],
  };
}
// Chest-frame hands stay beside the head while the ribs carry the shoulders
// across the body. No wrist target is attached to the opposite knee.
function hand(side) {
  const sign = sg(side);
  return {
    mode: 'free', frame: 'chest', wrist: [sign * 0.15, 1.525, 0.035],
    finger: [-sign * 0.28, 0.82, -0.50], normal: [-sign * 0.95, -0.30, 0],
    poleUp: t => [sign * (0.73 - 0.63 * Math.max(0, -sign * turn(t))), 1.35, 0.68],
  };
}
const pose = build(duration, {
  pelvis: [0, 0.124, 0],
  hips: { up: [-1, 0, 0], front: [0, 1, 0] },
  chest: { waist: [
    [[1, 0, 0], t => -33 * turn(t)],
    [[0, 0, 1], t => -32 - 8 * turn(t) ** 2],
    [[0, 1, 0], t => -15 * turn(t)],
  ] },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [], solve: { vars: [], reg: {} },
});

export default {
  id: 'o-bicycle-crunch', name: '仰卧自行车卷腹', nameEn: 'Bicycle Crunch',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration, tracks: pose.tracks }, pose: { base: pose.base, deltas: pose.deltas },
  highlight: { groups: ['abs', 'obliques'], side: 'both', pulseAt: [1, 3, 5, 7], pulseBase: 0.45 },
  camera: { dir: [0.36, 0.85, 1], fit: ['head', 'pelvis', 'leftElbow', 'rightElbow',
    'leftKnee', 'rightKnee', 'leftToe', 'rightToe'], pad: 0.12, k: 1, drift: 0, at: 1 },
  frame: { mode: 'fit', width: 820, cx: 512, cy: 520 },
  props: [{ type: 'mat', at: [0.06, 0, 0], size: [1.86, 0.82, 0.006] }],
  keyFrames: [0, 1, 2, 3, 4], stillAt: 1,
  qa: { pins: [], allowContact: ['handL|head', 'handR|head'] },
};
