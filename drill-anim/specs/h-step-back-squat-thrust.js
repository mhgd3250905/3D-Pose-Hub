import { build, keys, REST, restPtW, sg } from './_home-armfix-r1.mjs';

const duration = 8;
const curve = points => keys(points, duration);
const crouch = curve([[0, 0], [0.15, 0], [1.48, 1], [6.51, 1], [7.84, 0]]);
const back = {
  right: curve([[0, 0], [1.70, 0], [2.55, 1], [4.48, 1], [5.34, 0]]),
  left: curve([[0, 0], [2.65, 0], [3.50, 1], [5.47, 1], [6.32, 0]]),
};
// A little trunk travel accompanies each step. The planted hands stay put
// as the feet change between the squat and the high plank.
const extend = t => (back.left(t) + back.right(t)) / 2;
const swing = t => Math.sin(Math.PI * back.left(t)) + Math.sin(Math.PI * back.right(t));
const tilt = t => 3 + 91 * crouch(t) - 18 * extend(t) + 14 * swing(t);
const hips = t => ({ up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], tilt(t)]] });
// Before the first foot leaves and the last foot returns, shift the hips
// toward the grounded foot and the two planted palms.
const stanceShift = curve([[0, 0], [1.45, 0], [1.83, 1], [2.40, 1], [2.68, 0],
  [5.28, 0], [5.63, -1], [6.19, -1], [6.55, 0]]);
const frontFootSwing = t => Math.sin(Math.PI * back.right(t)) * (1 - back.left(t))
  + Math.sin(Math.PI * back.left(t)) * (1 - back.right(t));
const pelvis = t => [0.080 * stanceShift(t) + 0.017 * (back.right(t) - back.left(t)),
  0.940 - 0.436 * crouch(t) - 0.1035 * extend(t) + 0.076 * swing(t),
  -0.014 - 0.035 * crouch(t) + 0.084 * extend(t) - 0.070 * swing(t) + 0.120 * frontFootSwing(t)];
const looseHands = curve([[0, 1], [1.29, 1], [1.59, 0], [6.42, 0], [6.72, 1]]);
const handWidth = 0.208, wristZ = 0.449;
function hand(side) {
  const sign = sg(side);
  const freeWrist = t => {
    const s = restPtW(hips(t), pelvis(t), REST.shoulder(side));
    return [s[0] + sign * 0.044, s[1] - 0.456 + 0.060 * crouch(t), s[2] + 0.057 + 0.023 * crouch(t)];
  };
  return {
    plant: { mode: 'floor', at: [sign * handWidth, wristZ], finger: [sign * 0.045, 1],
      pole: [sign * 0.23, 0.20, 0.17] },
    free: { mode: 'free', frame: 'world', wrist: freeWrist,
      finger: t => [sign * 0.04, -1 + 0.93 * crouch(t), 0.12 + 0.84 * crouch(t)],
      normal: t => [-sign * (1 - 0.76 * crouch(t)), -0.08 - 0.91 * crouch(t), -0.06],
      pole: t => [sign * (0.43 - 0.22 * crouch(t)), pelvis(t)[1] + 0.07, pelvis(t)[2] - 0.15] },
    w: looseHands, blendPole: true, relax: t => 0.75 * looseHands(t),
  };
}
function foot(side) {
  const sign = sg(side), phase = back[side];
  const at = t => [sign * (0.225 - 0.106 * phase(t)), -0.822 * phase(t)];
  const pitch = t => 74 * phase(t);
  const clear = t => 0.115 * Math.sin(Math.PI * phase(t));
  function kneePole(t) {
    const [x, z] = at(t), a = pitch(t) * Math.PI / 180;
    const ankleY = 0.084 * Math.cos(a) + 0.227 * Math.sin(a) + clear(t);
    const hip = restPtW(hips(t), pelvis(t), REST.hip(side));
    const dy = ankleY - hip[1], dz = z - hip[2], length = Math.hypot(dy, dz);
    // Follow the anatomical bend plane as the foot passes underneath the
    // hips, without flipping the knee pole from world-forward to world-down.
    return [(hip[0] + x) / 2 + sign * (0.16 + 0.66 * crouch(t) * (1 - phase(t)) + 0.14 * Math.sin(Math.PI * phase(t))),
      (hip[1] + ankleY) / 2 + dz / length, (hip[2] + z) / 2 - dy / length];
  }
  return {
    mode: 'floor', at, heading: t => sign * 20 * (1 - phase(t)), pitch, lift: clear, pole: kneePole,
  };
}
const motion = build(duration, {
  pelvis, hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], tilt]] },
  hands: { left: hand('left'), right: hand('right') }, feet: { left: foot('left'), right: foot('right') },
  constraints: [], solve: { vars: [], reg: {} },
}, { handsFree: looseHands, backL: back.left, backR: back.right, effort: crouch });

export default {
  id: 'h-step-back-squat-thrust', name: '逐脚后撤立卧撑', nameEn: 'Step-Back Squat Thrust',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration, tracks: motion.tracks }, pose: { base: motion.base, deltas: motion.deltas },
  highlight: { groups: ['quadriceps', 'glute-max', 'abs'], side: 'both', pulseTrack: 'effort', pulseBase: 0.3 },
  camera: { dir: [1, 0.32, 0.41], fit: ['head', 'pelvis', 'leftPalm', 'rightPalm', 'leftKnee',
    'rightKnee', 'leftToe', 'rightToe'], pad: 0.13, k: 1, drift: 0, at: 4 },
  frame: { mode: 'fit', width: 820, cx: 512, cy: 512 },
  props: [], keyFrames: [0, 1.60, 2.55, 3.60, 5.34, 6.36, 7.84], stillAt: 2.55,
  qa: { pins: [{ c: 'handL', when: 'params.handsFree<0.001' }, { c: 'handR', when: 'params.handsFree<0.001' }],
    allowContact: [] },
};
