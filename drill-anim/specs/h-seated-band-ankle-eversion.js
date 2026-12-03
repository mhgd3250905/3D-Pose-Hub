import { build, keys, leg, REST, restPtW, rot } from './_home-armfix-r1.mjs';

const duration = 8;
const effort = keys([[0, 0], [0.35, 0], [1.55, 1], [2.05, 1], [3.65, 0],
  [4.35, 0], [5.55, 1], [6.05, 1], [7.65, 0]], duration);
const hips = { up: [0, 1, 0], front: [0, 0, 1] };
const pelvis = [0, 0.602, -0.055];
const legPose = leg('right', 85, 65, [[[0, 1, 0], -9]]);
const ankle = restPtW(hips, pelvis, legPose.ankle);
const knee = restPtW(hips, pelvis, legPose.knee);
const shoeAxis = rot([0, 0, 1], [1, 0, 0], 4);
const thighHand = (side, wrist, pole) => ({
  mode: 'free', frame: 'world', wrist, finger: [0, -0.18, 1], normal: [0, -1, 0],
  pole, elbowTwist: side === 'right' ? -42 : 42, relax: 1,
});
const motion = build(duration, {
  pelvis, hips,
  hands: {
    left: thighHand('left', [0.144774, 0.640610, 0.179925], [0.42, 0.82, 0.09]),
    right: thighHand('right', [-0.138456, 0.663531, 0.190672], [-0.40, 0.82, 0.10]),
  },
  feet: {
    left: { mode: 'floor', at: [0.265, 0.199], heading: 10, pitch: 0, pole: [0.255, 0.84, 0.68] },
    right: { mode: 'free', frame: 'world', ankle,
      rot: [[[1, 0, 0], 4], [shoeAxis, t => -17 * effort(t)]], pole: knee },
  },
  constraints: [], solve: { vars: [] },
}, { effort });

const chair = { type: 'chair', at: [0, 0, -0.064], width: 0.47, depth: 0.45, height: 0.445,
  colour: '#60584c', padColour: '#837565' };
const anchor = [0.505, 0.089, ankle[2] + 0.12];
const shoeRing = [
  [0.06075, -0.07854, 0.126], [0.06075, -0.05503, 0.126],
  [0.04440, -0.02672, 0.126], [0.02312, -0.01443, 0.126],
  [-0.02576, -0.01443, 0.126], [-0.05226, -0.02973, 0.126],
  [-0.06886, -0.05849, 0.126], [-0.06886, -0.07876, 0.126],
  [-0.06560, -0.08441, 0.126], [-0.06049, -0.08736, 0.126],
  [0.05224, -0.08736, 0.126], [0.05737, -0.08440, 0.126],
];
const band = (from, to, r) => ({ type: 'band', from, to, r, sag: 0, colour: '#b94d38' });
const footPoint = offset => ({ bone: 'rightFoot', offset });
const props = [
  chair,
  { type: 'bandPost', at: [0.54, 0, anchor[2]], height: 0.16, r: 0.031, tieY: anchor[1] },
  ...shoeRing.map((p, i) => band(footPoint(p), footPoint(shoeRing[(i + 1) % shoeRing.length]), 0.0035)),
  band(anchor, footPoint(shoeRing[0]), 0.0055),
];

export default {
  id: 'h-seated-band-ankle-eversion', name: '坐椅弹力带踝外翻',
  nameEn: 'Seated Resistance Band Ankle Eversion', sourceBatch: 'full-body-gaps-r3',
  fps: 30, size: 1080, alignClavicles: false,
  v5: { groundShadow: false },
  timeline: { duration, tracks: motion.tracks }, pose: { base: motion.base, deltas: motion.deltas },
  highlight: { groups: [], side: 'right', pulseTrack: 'effort' },
  camera: { dir: [-0.58, 0.30, 1], fit: ['head', 'pelvis', 'rightKnee', 'leftKnee', 'rightToe', 'leftToe'],
    pad: 0.25, at: 1.85, drift: 0, fitTimeline: true },
  stillAt: 1.85, keyFrames: [0, 0.35, 0.95, 1.85, 2.85, 3.65, 5.85, 7.65, 8],
  frame: { mode: 'fit', width: 880, height: 850, cx: 512, cy: 516 },
  props,
  qa: { pins: [{ c: 'footL', when: 'always' }], allowContact: ['handL|thighL', 'handR|thighR'] },
};
