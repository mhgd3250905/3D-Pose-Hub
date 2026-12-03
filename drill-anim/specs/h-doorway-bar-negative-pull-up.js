import { build, keys, DEG, REST } from './_home-armfix-r1.mjs';
import { gripPoseFixed } from '../../tools/action-completion-v3-r2/fixed-bar-grip-r1.mjs';

export const duration = 12;
export const eccentric = { start: 3.65, end: 7.65 };
export const bar = { y: 1.86, z: 0.02, width: 0.94, handX: 0.235, palm: [0, 0.33513, -0.94217] };
export const chair = { type: 'chair', at: [0, 0, -0.29], yaw: 0,
  height: 0.465, width: 0.56, depth: 0.53, back: 0, colour: '#6f5748', padColour: '#8e7360' };
const toTrack = points => keys(points, duration);
const height = toTrack([[0, 0.928], [0.40, 0.928], [1.18, 0.931], [1.34, 0.958], [1.80, 1.194],
  [2.42, 1.377], [eccentric.start, 1.377], [eccentric.end, 0.911], [8.88, 0.912],
  [9.18, 0.938], [9.58, 0.928], [11.3, 0.928]]);
const depth = toTrack([[0, -0.022], [0.40, -0.022], [0.88, -0.027], [1.32, -0.043], [1.91, -0.179],
  [2.42, -0.247], [eccentric.start, -0.247], [4.35, -0.247], [5.1, -0.225], [6.0, -0.149], [eccentric.end, -0.078],
  [8.3, -0.079], [8.94, -0.093], [9.45, -0.051], [10.70, -0.022], [11.3, -0.022]]);
const pelvisShift = toTrack([[0, 0], [0.55, 0.018], [1.12, -0.025], [1.78, -0.042], [2.42, 0],
  [2.72, 0.019], [3.15, -0.022], [eccentric.start, 0], [8.1, 0], [8.93, -0.037],
  [9.6, 0.014], [10.45, 0], [11.3, 0]]);
const upperLean = toTrack([[0, -2], [0.6, -2], [1.4, 3], [2.42, 1], [eccentric.start, 1],
  [5.7, 0], [eccentric.end, -2], [11.3, -2]]);
const feetFloor = 0.113;
const seatDepth = -0.289;
const onSeat = chair.height + 0.002;
const phase = {
  right: {
    height: [[0, 0], [0.42, 0], [0.91, onSeat + 0.065], [1.14, onSeat + 0.050], [1.34, onSeat],
      [2.81, onSeat], [3.02, onSeat + 0.095], [3.46, onSeat + 0.100], [3.65, 0.54], [4.5, 0.53],
      [5.9, 0.35], [7.65, 0.105], [7.95, 0.105], [8.40, onSeat + 0.115], [8.63, onSeat + 0.087],
      [8.92, onSeat], [9.56, onSeat], [9.79, onSeat + 0.066], [10.05, onSeat + 0.07], [10.66, 0], [11.3, 0]],
    depth: [[0, feetFloor], [0.87, feetFloor], [1.19, seatDepth], [2.98, seatDepth], [3.38, feetFloor],
      [4.55, 0.124], [5.65, 0.138], [7.65, 0.121], [8.35, 0.121], [8.73, seatDepth],
      [9.78, seatDepth], [10.12, feetFloor], [11.3, feetFloor]],
  },
  left: {
    height: [[0, 0], [1.20, 0], [1.58, 0.185], [1.93, onSeat + 0.100], [2.17, onSeat + 0.063], [2.42, onSeat],
      [3.11, onSeat], [3.28, onSeat + 0.091], [3.57, onSeat + 0.085], [3.65, 0.54], [4.5, 0.53],
      [5.9, 0.35], [7.65, 0.105], [8.90, 0.105], [9.54, 0], [11.3, 0]],
    depth: [[0, feetFloor], [1.90, feetFloor], [2.25, seatDepth], [3.26, seatDepth], [3.63, feetFloor],
      [4.55, 0.124], [5.65, 0.138], [7.65, 0.121], [9.54, feetFloor], [11.3, feetFloor]],
  },
};
const foot = (side, sign) => {
  const y = toTrack(phase[side].height);
  const z = toTrack(phase[side].depth);
  return { mode: 'floor', at: t => [sign * 0.104, z(t)], heading: sign * 3, pitch: 0,
    lift: y, pole: t => [sign * 0.17, 0.42 + 0.37 * (height(t) - 0.911) / 0.47, z(t) + 0.68] };
};
const fixedGrip = (side, sign) => gripPoseFixed(side, [sign * bar.handX, bar.y, bar.z], [-sign, 0, 0], bar.palm);
const hand = (side, sign) => ({
  mode: 'free', frame: 'world', relax: 0, ...fixedGrip(side, sign),
  pole: [sign * 0.58, 1.22, -0.145],
});
const sides = [['left', 1], ['right', -1]];
const grips = sides.map(([side, sign]) => fixedGrip(side, sign).wrist);

function pelvis(t) {
  const x = pelvisShift(t), z = depth(t);
  const cos = Math.cos(upperLean(t) * DEG), sin = Math.sin(upperLean(t) * DEG);
  const reachLimit = 0.48410;
  const minY = sides.map(([side], index) => {
    const shoulder = REST.shoulder(side), wrist = grips[index];
    const offsetY = REST.waist[1] - REST.pelvis[1]
      + (shoulder[1] - REST.waist[1]) * cos - (shoulder[2] - REST.waist[2]) * sin;
    const offsetZ = REST.waist[2] - REST.pelvis[2]
      + (shoulder[1] - REST.waist[1]) * sin + (shoulder[2] - REST.waist[2]) * cos;
    const dx = wrist[0] - shoulder[0] - x;
    const dz = wrist[2] - offsetZ - z;
    return wrist[1] - Math.sqrt(reachLimit ** 2 - dx ** 2 - dz ** 2) - offsetY;
  });
  return [x, Math.max(height(t), ...minY), z];
}
const effort = toTrack([[0, 0], [2.0, 0.20], [2.42, 0.65], [eccentric.start, 1],
  [eccentric.end, 0.33], [8.92, 0], [11.3, 0]]);
const motion = build(duration, {
  pelvis,
  hips: { up: [0, 1, 0], front: [0, 0, 1] },
  chest: { waist: [[[1, 0, 0], upperLean]] },
  hands: { left: hand('left', 1), right: hand('right', -1) },
  feet: { left: foot('left', 1), right: foot('right', -1) },
  constraints: [], solve: { vars: [] },
}, { effort });

const frameBase = '#a38f7c';
const doorway = [
  { type: 'wall', at: [-0.499, 0, 0.068], size: [0.102, 2.013, 0.154], base: frameBase },
  { type: 'wall', at: [0.499, 0, 0.068], size: [0.102, 2.013, 0.154], base: frameBase },
  { type: 'wall', at: [0, 1.957, 0.068], size: [1.101, 0.069, 0.154], base: frameBase },
];

export default {
  id: 'h-doorway-bar-negative-pull-up', name: '门框单杠负向引体', nameEn: 'Doorway Bar Eccentric Pull-Up',
  sourceBatch: 'full-body-gaps-r2-batch3', fps: 30, size: 1080, alignClavicles: false,
  v5: { hubGraspHands: ['left', 'right'] },
  timeline: { duration, tracks: motion.tracks }, pose: { base: motion.base, deltas: motion.deltas },
  highlight: { groups: ['lats', 'biceps', 'scapular'], pulseTrack: 'effort', pulseBase: 0.3 },
  camera: { dir: [0.49, 0.12, -1], fit: ['head', 'pelvis', 'leftElbow', 'rightElbow', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe'],
    pad: 0.27, k: 1, at: 3.65, fitTimeline: true, drift: 0, orbitDegrees: 0, frontSweepDegrees: 0 },
  frame: { mode: 'fit', width: 840, height: 900, cx: 512, cy: 498 }, stillAt: 3.65,
  keyFrames: [0, 0.65, 1.34, 1.95, 2.42, 3.02, eccentric.start, 4.65, 5.65, 6.65, eccentric.end, 8.92, 9.54, 10.66, 12],
  props: [{ type: 'pullupBar', at: [0, 0, bar.z], width: bar.width, height: bar.y }, ...doorway, chair],
  qa: { pins: ['handL', 'handR'].map(c => ({ c, when: 'always' })), allowContact: [] },
};
