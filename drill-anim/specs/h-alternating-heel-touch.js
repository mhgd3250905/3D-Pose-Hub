import { build, keys } from './_home-armfix-r1.mjs';

const duration = 8;
const sideBend = keys([[0, 0], [0.85, 1], [1.08, 1], [2, 0],
  [2.85, -1], [3.08, -1]], 4);
const floor = 0.006;
function foot(side) {
  return { mode: 'floor', at: [0.311, side * 0.148], heading: 90, pitch: 0,
    floor, pole: [0.16, 0.8, side * 0.15] };
}
function hand(side) {
  return { mode: 'free', frame: 'world',
    wrist: t => [0.047 + 0.095 * side * sideBend(t), 0.077, side * 0.211],
    finger: [1, -0.08, -0.12 * side], normal: [0, -1, 0], pole: [-0.26, 0.10, side * 0.36] };
}
const motion = build(duration, {
  pelvis: [0, 0.121, 0], hips: { up: [-1, 0, 0], front: [0, 1, 0] },
  chest: { waist: [[[0, 0, 1], -22], [[0, 1, 0], t => 19 * sideBend(t)]] },
  hands: { right: hand(1), left: hand(-1) }, feet: { right: foot(1), left: foot(-1) },
  constraints: [], solve: { vars: [], reg: {} },
}, { reach: t => Math.abs(sideBend(t)) });

export default {
  id: 'h-alternating-heel-touch', name: '仰卧左右交替摸脚跟', nameEn: 'Alternating Heel Touch',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration, tracks: motion.tracks }, pose: { base: motion.base, deltas: motion.deltas },
  highlight: { groups: ['obliques', 'abs'], side: 'both', pulseTrack: 'reach', pulseBase: 0.35 },
  camera: { dir: [-0.20, 1, 0.62], fit: ['head','pelvis','leftPalm','rightPalm','leftToe','rightToe','leftKnee','rightKnee'], pad: 0.14, k: 1, at: 0.95, drift: 0 },
  frame: { mode: 'fit', width: 820, cx: 512, cy: 525 }, stillAt: 0.95, keyFrames: [0, 0.95, 2, 2.95, 4],
  props: [{ type: 'mat', at: [0, floor, 0], size: [1.65, 0.81, floor] }],
  qa: { pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }], allowContact: ['handR|footR', 'handL|footL'] },
};
