import { build, keys } from './_home-armfix-r1.mjs';

const duration = 8;
const cycle = 4;
const slide = keys([[0, 0], [0.25, 0], [1.55, 1], [2.65, 1], [3.75, 0]], cycle);
const lift = keys([[0, 0], [1.55, 0], [1.95, 1], [2.25, 1], [2.65, 0]], cycle);
const footX = 0.56;
const wallHands = {
  left: { wristX: 0.027990604, finger: [-0.067557894, 0.962929977, -0.261154710], normal: [-0.981322860, -0.111384723, -0.156840315] },
  right: { wristX: 0.028446362, finger: [-0.078369417, 0.961738976, 0.262519275], normal: [-0.981559268, -0.120492586, 0.148401267] },
};

// Face the wall (x = 0) and keep the feet planted. The hands travel up
// first, move away briefly, reconnect at the same height and slide down.
const hand = (side, sign) => {
  const { wristX, finger, normal } = wallHands[side];
  return {
    mode: 'free', frame: 'world', finger, normal, elbowTwist: sign * 73.5,
    wrist: t => [wristX + 0.0004 + 0.088 * lift(t), 1.450 + 0.225 * slide(t) + 0.066 * lift(t), sign * 0.171],
    pole: t => [-0.22 + 0.08 * slide(t), 1.06, sign * (0.191 + 0.022 * slide(t))],
  };
};
const foot = sign => ({ mode: 'floor', at: [footX, sign * 0.093], heading: -90, pitch: 0 });
const motion = build(duration, {
  pelvis: [0.435, 0.940, 0],
  hips: { up: [0, 1, 0], front: [-1, 0, 0], rot: [[[0, 0, 1], 12]] },
  hands: { left: hand('left', 1), right: hand('right', -1) },
  feet: { left: foot(1), right: foot(-1) },
  constraints: [], solve: { vars: [], reg: {} },
}, { slide, lift });

export default {
  id: 'h-wall-slide-lift-off-r3', revisionOf:'h-wall-slide-lift-off-r2', alignBendPlanes:true, name: '面墙上滑离墙', nameEn: 'Wall Slide with Lift-Off',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  timeline: { duration, tracks: motion.tracks }, pose: { base: motion.base, deltas: motion.deltas },
  highlight: { groups: ['serratus', 'scapular'], side: 'both', pulseTrack: 'slide', pulseBase: 0.3 },
  camera: { dir: [0.43, 0.15, 1], fit: ['head', 'pelvis', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow', 'leftToe', 'rightToe'], pad: 0.15, k: 1, at: 2.1, drift: 0 },
  frame: { mode: 'fit', width: 790, cx: 512, cy: 520 },
  props: [{ type: 'wall', at: [0, 0, 0], yaw: 90, size: [0.78, 1.94, 0.08] }],
  stillAt: 2.1, keyFrames: [0, 0.95, 1.55, 2.1, 2.65, 3.2, 4],
  qa: { jointPins: ['leftAnkle', 'rightAnkle'].map(j => ({ j })), pins: [], straight: [], allowContact: [] },
};
