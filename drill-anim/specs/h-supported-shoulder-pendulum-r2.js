import { build, keys, DEG, REST, restPtW, add, sub, mul, norm, rot, rotAbout } from './_home-armfix-r1.mjs';

const duration = 8;
const height = 0.72;
const taper = keys([[0, 0], [0.4, 0], [1.15, 1], [6.85, 1], [7.6, 0]], duration);
const turn = t => (t - 0.4) * 2 * Math.PI / 3.6;
const sway = t => [taper(t) * Math.cos(turn(t)), taper(t) * Math.sin(turn(t))];
const pelvis = t => {
  const [x, z] = sway(t);
  return [0.018 * x, 0.884, -0.119 + 0.018 * z];
};
const lean = t => 51 + 1.8 * sway(t)[1];
const hipFrame = angle => ({ up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], angle]] });
const shoulder = (t, side) => restPtW(hipFrame(lean(t)), pelvis(t), REST.shoulder(side));
const supportWrist = [0.249, height + 0.027990604, 0.379];

// Turn each elbow's bend plane around the existing shoulder-to-wrist line.
const supportPole = t => {
  const [x, z] = sway(t);
  const origin = shoulder(t, 'left');
  return rotAbout([0.44, 1.10, -0.15], origin, sub(supportWrist, origin), 44 + 3 * x + 6 * z);
};

// A small shift of weight initiates the swing. The long arm passes under
// the shoulder with a small lag behind the body, as a pendulum would.
const hanging = t => {
  const angle = turn(t) - 35 * DEG;
  const range = 0.14 * taper(t);
  return norm([range * Math.cos(angle) - 0.075, -1, range * Math.sin(angle)]);
};
const hangingPole = t => {
  const [x, z] = sway(t);
  return add(shoulder(t, 'right'), rot([0.02, -0.22, -0.16], hanging(t), -3.5 + 8.5 * x + 8 * z));
};
const motion = build(duration, {
  pelvis,
  hips: hipFrame(lean),
  hands: {
    // A fixed support contact frame keeps the entire palm flat on the stool.
    left: { mode: 'free', frame: 'world', relax: 0, wrist: supportWrist,
      finger: [-0.261154710, -0.067557894, 0.962929977],
      normal: [-0.156840315, -0.981322860, -0.111384723], pole: supportPole },
    right: { mode: 'free', frame: 'world', wrist: t => add(shoulder(t, 'right'), mul(hanging(t), 0.483)),
      finger: hanging, normal: [1, 0, 0], pole: hangingPole },
  },
  feet: {
    left: { mode: 'floor', at: [0.143, 0.068], heading: 7, pitch: 0, pole: [0.18, 0.50, 0.55] },
    right: { mode: 'floor', at: [-0.147, -0.29], heading: -7, pitch: 0, pole: [-0.19, 0.49, 0.35] },
  },
  constraints: [], solve: { vars: [], reg: {} },
}, { taper });

export default {
  id: 'h-supported-shoulder-pendulum-r2', revisionOf: 'h-supported-shoulder-pendulum', name: '扶凳肩部钟摆', nameEn: 'Supported Shoulder Pendulum',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false, alignBendPlanes: true,
  timeline: { duration, tracks: motion.tracks }, pose: { base: motion.base, deltas: motion.deltas },
  highlight: { groups: ['deltoids', 'rotator-cuff'], side: 'right', pulseBase: 0.24 },
  camera: { dir: [-0.83, 0.30, 0.47], fit: ['head', 'pelvis', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow', 'leftToe', 'rightToe'], pad: 0.17, k: 1, at: 2.2, drift: 0 },
  frame: { mode: 'fit', width: 820, cx: 512, cy: 520 },
  props: [{ type: 'chair', at: [0.258, 0, 0.511], yaw: 0, height, width: 0.40, depth: 0.38, back: 0.0001 }],
  stillAt: 2.2, keyFrames: [0.2, 1.55, 2.45, 3.35, 4.25, 7.8],
  qa: { jointPins: ['leftPalm', 'leftAnkle', 'rightAnkle'].map(j => ({ j })), pins: [], straight: [], allowContact: [] },
};
