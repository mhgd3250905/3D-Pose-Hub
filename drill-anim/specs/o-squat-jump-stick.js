import { armDir, armWrist, build, keys, sg } from '../lib/home-anim.mjs';

const duration = 8;
const repSeconds = 4;
// Per repetition at 30 fps: countermovement, toe-off at 46, touch at 60,
// flex to receive the landing, hold that stance, then stand for the reset.
const phases = [
  // frame, knee angle, trunk inclination, hip z, foot pitch, arm swing
  [0, 169, 3, 0, 0, 4], [10, 169, 3, 0, 0, 4],
  [36, 95, 34, -0.13, 0, -32], [46, 168, 4, -0.01, 24, 112],
  [53, 159, 4, -0.01, 17, 123], [60, 154, 12, -0.035, 15, 89],
  [69, 104, 29, -0.11, 0, 58], [86, 104, 29, -0.11, 0, 58],
  [108, 169, 3, 0, 0, 4],
];
const signal = column => keys(phases.map(row => [row[0] / 30, row[column]]), repSeconds);
const knee = signal(1), lean = signal(2), hipZ = signal(3), pitch = signal(4), swing = signal(5);
function flight(t) {
  const f = (t % repSeconds) * 30;
  if (f <= 46 || f >= 60) return 0;
  const elapsed = (f - 46) / 30;
  return 0.5 * 9.81 * elapsed * (14 / 30 - elapsed);
}
const foot = side => ({
  mode: 'floor', at: t => [sg(side) * 0.133, 0.0017 * pitch(t)], heading: sg(side) * 7,
  pitch, lift: flight, pole: [sg(side) * 0.16, 0.52, 0.85],
});
const hand = side => ({
  mode: 'free', frame: 'chest', wrist: t => armWrist(side, swing(t) + lean(t), 7, 0.466),
  finger: t => armDir(side, swing(t) + lean(t), 7), normal: [-sg(side), 0, 0],
  poleUp: [sg(side) * 0.35, 1.05, -0.24],
});
const motion = build(duration, {
  pelvis: t => [0, 0.76 + flight(t), hipZ(t)],
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], lean]] },
  feet: { left: foot('left'), right: foot('right') }, hands: { left: hand('left'), right: hand('right') },
  constraints: ['left', 'right'].map(side => ({ type: 'reach', limb: side + 'Leg', angle: knee, weight: 8 })),
  solve: { vars: ['py'], reg: { py: 0.015 } },
}, { effort: t => (169 - knee(t)) / 74, airborne: t => flight(t) / 0.26705 });
export default {
  id: 'o-squat-jump-stick', name: '深蹲跳后站稳', nameEn: 'Squat Jump with Stick Landing',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  pose: { base: motion.base, deltas: motion.deltas }, timeline: { duration, tracks: motion.tracks },
  highlight: { groups: ['quadriceps', 'glute-max', 'calves'], pulseTrack: 'effort', side: 'both' },
  camera: { dir: [0.8, 0.17, 1], fit: ['head','leftPalm','rightPalm','pelvis','leftKnee','rightKnee','leftToe','rightToe'], pad: 0.19, k: 1, drift: 0, at: 53 / 30 },
  keyFrames: [0, 36 / 30, 46 / 30, 53 / 30, 60 / 30, 69 / 30, 86 / 30, 108 / 30],
  stillAt: 53 / 30, frame: { mode: 'fit', width: 770, cx: 512, cy: 512 }, props: [],
  shadow: { joints: ['pelvis','leftToe','rightToe'], blobs: [], bands: [] }, qa: { pins: [], straight: [], allowContact: [] },
};
