// o-seated-glute-squeeze 坐姿等长夹臀. World up +Y, front +Z, body left +X.
// Seated bilateral isometric squeeze. The 3-degree posterior tilt and matching waist
// counter-rotation show a small cue while the pelvis stays at seat height and the ribcage stays tall.
import { keys, build } from '../lib/home-anim.mjs';

const DURATION = 9;
const squeezeAt = keys([[0, 0], [0.8, 0], [1.6, 1], [7.6, 1], [8.4, 0]], DURATION);
const pitchAxis = [1, 0, 0];

function thighHand(side, sign) {
  // Palm touch and forearm roll follow the V5-checked thigh-rest contact in n-seated-squeeze-lfx1.
  return {
    mode: 'free', frame: 'world', palmAt: [sign * 0.14, 0.615, 0.24],
    finger: [sign * 0.06, -0.25, 0.96], normal: [0, -1, 0],
    pole: [sign * 0.65, 0.85, 0.15], elbowTwist: sign * 55, relax: 1,
    touch: { solve: 'bisect', clear: 0.006, toward: `${side}Knee` },
  };
}

function plantedFoot(sign) {
  return {
    mode: 'floor', at: [sign * 0.15, 0.40], heading: sign * 4, pitch: 0,
    pole: [sign * 0.22, 1.2, 0.95],
  };
}

const motion = build(DURATION, {
  pelvis: [0, 0.588, 0.02],
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[pitchAxis, t => -3 * squeezeAt(t)]] },
  chest: { waist: [[pitchAxis, t => 3 * squeezeAt(t)]] },
  hands: { left: thighHand('left', 1), right: thighHand('right', -1) },
  feet: { left: plantedFoot(1), right: plantedFoot(-1) },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { squeeze: squeezeAt });

export default {
  id: 'o-seated-glute-squeeze',
  name: '坐姿等长夹臀',
  nameEn: 'Seated Isometric Glute Squeeze',
  modelProfile: 'training-human-v3-armfix',
  fps: 30,
  size: 1080,
  alignClavicles: false,
  timeline: { duration: DURATION, tracks: motion.tracks },
  pose: { base: motion.base, deltas: motion.deltas },
  highlight: { groups: ['glute-max'], side: 'both', pulseTrack: 'squeeze', pulseBase: 0.25 },
  camera: {
    dir: [1, 0.16, 0.48],
    fit: ['head', 'pelvis', 'leftPalm', 'rightPalm', 'leftKnee', 'rightKnee', 'leftToe', 'rightToe'],
    pad: 0.19, k: 0.96, drift: 0, at: 4.6, fitTimeline: true,
  },
  frame: { mode: 'fit', width: 800, height: 840, cx: 512, cy: 520 },
  props: [{ type: 'chair', at: [0, 0, -0.03], yaw: 0, height: 0.45, width: 0.44, depth: 0.42 }],
  stillAt: 4.6,
  keyFrames: [0, 1.2, 1.6, 4.6, 7.6, 8.0, 8.967],
  qa: {
    pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }],
    allowContact: ['pelvis|chair-seat', 'thighL|chair-seat', 'thighR|chair-seat', 'handL|thighL', 'handR|thighR'],
  },
};
