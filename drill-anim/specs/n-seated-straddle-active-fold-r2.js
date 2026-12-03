// R3 review revision of the existing candidate. The stable action ID is preserved.
// Seated straddle active forward fold. Both heels stay put and both hands stay free.
// Forward lean comes chiefly from the pelvis. The slight waist bend keeps a long back.
import { build, keys, armWrist, REST, r4, sg, norm, add, sub, mul } from '../lib/home-anim.mjs';
import { UA, FA } from '../lib/ss-geo.mjs';

const duration = 5.5;
const fold = keys([[0, 0], [0.25, 0], [1.65, 1], [3.65, 1], [5.1, 0]], duration);
const dot = (a, b) => a.reduce((sum, item, index) => sum + item * b[index], 0);

function hand(side) {
  const sign = sg(side);
  const shoulder = REST.shoulder(side);
  const poleUp = [sign * 0.44, 1.02, -0.14];
  // Lift relative to the chest as it tips so the reach reads as suspended in world space.
  const wrist = t => r4(armWrist(side, 88 + 22 * fold(t), 8, 0.418 + 0.025 * fold(t), 0.038));
  const finger = t => {
    const target = wrist(t);
    const shoulderToWrist = sub(target, shoulder);
    const distance = Math.hypot(...shoulderToWrist);
    const axis = norm(shoulderToWrist);
    const along = (UA * UA - FA * FA + distance * distance) / (2 * distance);
    const height = Math.sqrt(UA * UA - along * along);
    const towardPole = sub(poleUp, shoulder);
    const bend = norm(sub(towardPole, mul(axis, dot(towardPole, axis))));
    const elbow = add(shoulder, add(mul(axis, along), mul(bend, height)));
    return r4(norm(sub(target, elbow)));
  };
  return { mode: 'free', frame: 'chest', wrist, finger, normal: [-sign, 0, 0], poleUp, relax: 0.4 };
}

function foot(side) {
  const sign = sg(side);
  return {
    mode: 'free', frame: 'world', ankle: [sign * 0.6813, 0.065, 0.5495],
    rot: [[[1, 0, 0], -78], [[0, 1, 0], sign * 53]],
    pole: [sign * 0.25, 0.9, 0.3],
  };
}

const motion = build(duration, {
  // Counter the rearward motion of the hip sockets as the pelvis tips forward.
  pelvis: t => [0, 0.1355 - 0.009 * fold(t), -0.008 + 0.013 * fold(t)],
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], t => 6 + 17 * fold(t)]] },
  chest: { waist: [[[1, 0, 0], t => 4 + 6 * fold(t)]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { fold });

export default {
  id: 'n-seated-straddle-active-fold',
  name: '分腿坐主动前屈',
  nameEn: 'Active Seated Straddle Forward Fold',
  modelProfile: 'training-human-v3-armfix',
  fps: 30,
  alignClavicles: false,
  timeline: { duration, tracks: motion.tracks },
  pose: { base: motion.base, deltas: motion.deltas },
  highlight: { groups: ['hip-flexors'], side: 'both', pulseTrack: 'fold', pulseBase: 0.3 },
  camera: {
    dir: [0.75, 0.75, 1],
    fit: ['head', 'pelvis', 'leftKnee', 'rightKnee', 'leftToe', 'rightToe', 'leftPalm', 'rightPalm'],
    pad: 0.12, k: 0.9, drift: 0, at: 2.65, fitTimeline: true,
  },
  frame: { mode: 'fit', width: 860, height: 700, cx: 512, cy: 540 },
  props: [],
  stillAt: 2.65,
  keyFrames: [0, 0.95, 1.65, 2.65, 3.65, 4.4, 5.1],
  qa: {
    pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }],
    straight: [{ j: 'knee.left', min: 168 }, { j: 'knee.right', min: 168 }],
    allowContact: [],
  },
};
