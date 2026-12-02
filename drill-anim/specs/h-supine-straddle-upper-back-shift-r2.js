import { add, build, keys, leg, mul, norm, REST, restToWorld, rot, sg, sub, UA, FA } from './_home-armfix-r1.mjs';

const duration = 10;
const shift = keys([[0, 0], [2.5, 1], [5, 0], [7.5, -1]], duration);
const roll = t => 7.2 * shift(t);
const legRoll = t => 5.6 * shift(t);
const legYaw = t => -12 * shift(t);
const waistRoll = t => -0.2 * shift(t);
const waistYaw = t => 34 * shift(t);
const torsoYaw = t => 26 * shift(t);
const pelvis = t => [-0.016 * Math.abs(shift(t)), 0.212 + 0.0115 * Math.abs(shift(t)), 0.038 * shift(t)];
const pelvisPitch = -42;
const chestPitch = 37;
// Angle the wide leg plane headward independently of the round of the lower back.
const legTilt = -9;
const hipsAt = t => ({ up: [1, 0, 0], front: [0, 1, 0], rot: [[[1, 0, 0], roll(t)], [[0, 0, 1], pelvisPitch]] });
const hipFlexion = (side, t) => 103 + sg(side) * 4 * shift(t);
const kneeFlexion = 5;
const spread = side => sg(side) * 49.7;
const legFrame = t => ({ up: [1, 0, 0], front: [0, 1, 0],
  rot: [[[1, 0, 0], legRoll(t)], [[0, 0, 1], legTilt], [[0, 1, 0], legYaw(t)]] });
function foot(side) {
  const geometry = t => leg(side, hipFlexion(side, t), kneeFlexion, [[[0, 1, 0], spread(side)]]);
  const point = (t, part) => {
    const g = geometry(t);
    return add(pelvis(t), add(restToWorld(hipsAt(t), sub(g.hip, REST.pelvis)),
      restToWorld(legFrame(t), sub(g[part], g.hip))));
  };
  return {
    mode: 'free', frame: 'world',
    ankle: t => point(t, 'ankle'), pole: t => point(t, 'knee'),
    rot: [
      [[0, 1, 0], -90], [[0, 0, 1], -90], [[1, 0, 0], legRoll], [[0, 0, 1], legTilt], [[0, 1, 0], legYaw],
      [t => restToWorld(legFrame(t), [1, 0, 0]), t => kneeFlexion - hipFlexion(side, t) + 7],
      [t => restToWorld(legFrame(t), [0, 1, 0]), spread(side)],
    ],
  };
}
const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1];
const torsoAxis = t => rot(X, Y, torsoYaw(t));
function foldedArm(side) {
  const sign = sg(side);
  const shoulder = t => {
    const base = rot(restToWorld(hipsAt(t), sub(REST.waist, REST.pelvis)), Y, waistYaw(t));
    const upper = rot(rot(rot(restToWorld(hipsAt(t), sub(REST.shoulder(side), REST.waist)), Z, chestPitch), Y, torsoYaw(t)), torsoAxis(t), waistRoll(t));
    return add(add(pelvis(t), base), upper);
  };
  const downSide = t => Math.sin(Math.PI / 2 * Math.max(0, sign * shift(t)));
  const elbow = t => {
    const [x, y, z] = shoulder(t);
    const down = downSide(t);
    const offload = Math.max(0, (-sign * shift(t) - 0.78) / 0.22);
    const away = offload * offload * (3 - 2 * offload);
    const elbowY = 0.0315 + 0.002 * down - 0.003 * away;
    const elbowZ = sign * (0.171 - 0.067 * down);
    // Keep the elbow on the measured near-floor arc without shortening the upper arm.
    const elbowBackward = Math.sqrt(UA ** 2 - (elbowY - y) ** 2 - (elbowZ - z) ** 2);
    return [x - elbowBackward, elbowY, elbowZ];
  };
  const forearm = t => {
    const down = downSide(t);
    return norm([0.04 - 0.49 * down, 0.98 - 0.58 * down, sign * (0.15 + 0.54 * down)]);
  };
  return {
    mode: 'free', frame: 'world',
    wrist: t => add(elbow(t), mul(forearm(t), FA)),
    finger: forearm, normal: [0, -1, 0], pole: elbow,
  };
}

const motion = build(duration, {
  pelvis,
  hips: { up: [1, 0, 0], front: [0, 1, 0], rot: [[[1, 0, 0], roll], [[0, 0, 1], pelvisPitch]] },
  chest: {
    body: [[[0, 1, 0], waistYaw]],
    waist: [[Y, t => -waistYaw(t)], [Z, chestPitch], [Y, torsoYaw], [torsoAxis, waistRoll]],
  },
  hands: { left: foldedArm('left'), right: foldedArm('right') },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [], solve: { vars: [], reg: {} },
}, { shift });

export default {
  id: 'h-supine-straddle-upper-back-shift',
  name: '仰卧分腿上背慢移重',
  nameEn: 'Supine Straddle Upper-Back Shift',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  v5: { headFlexDeg: 16 },
  timeline: { duration, tracks: motion.tracks }, pose: { base: motion.base, deltas: motion.deltas },
  highlight: { groups: ['abs', 'obliques', 'adductors'], side: 'both', pulseAt: [2.5, 7.5], pulseBase: 0.26 },
  camera: { dir: [-0.94, 0.55, -0.41], fit: ['head', 'pelvis', 'leftKnee', 'rightKnee', 'leftToe', 'rightToe', 'leftPalm', 'rightPalm'],
    pad: 0.16, k: 1, at: 2.5, drift: 0, fitTimeline: true },
  frame: { mode: 'fit', width: 820, cx: 512, cy: 513 },
  props: [], stillAt: 2.5,
  keyFrames: [0, 1.25, 2.5, 3.75, 5, 6.25, 7.5, 8.75, 10],
  qa: { pins: [],
    straight: [{ j: 'knee.left', min: 170 }, { j: 'knee.right', min: 170 }], allowContact: [] },
};
