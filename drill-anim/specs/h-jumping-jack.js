import { armDir, armWrist, build, keys, sg } from './_home-armfix-r1.mjs';

const fps = 30;
const beat = 0.8; // One hop per beat, two hops per jack.
const rep = 2 * beat;
const duration = 5 * rep;
const liftOff = 8 / fps;
const contact = 16 / fps;
const phase = t => t % beat;
function clearance(t) {
  const u = phase(t) - liftOff;
  return u > 0 && u < contact - liftOff ? 0.5 * 9.81 * u * (contact - liftOff - u) : 0;
}
const spread = keys([[0, 0], [liftOff, 0], [contact, 1],
  [beat + liftOff, 1], [beat + contact, 0]], rep);
const sweep = keys([[0, 10], [0.10, 10], [contact + 0.10, 173],
  [beat, 173], [beat + contact + 0.10, 10]], rep);
const kneeAngle = keys([[0, 150], [liftOff, 169], [0.4, 159],
  [contact, 153], [0.68, 139]], beat);
const pitch = keys([[0, 0], [0.10, 0], [liftOff, 14],
  [contact, 10], [0.68, 0]], beat);

const hand = side => ({
  mode: 'free', frame: 'chest',
  wrist: t => armWrist(side, 9, sweep(t), 0.477),
  finger: t => armDir(side, 9, sweep(t)),
  normal: t => { const a = sweep(t) * Math.PI / 180; return [-sg(side) * Math.cos(a), -Math.sin(a), 0]; },
  poleUp: [sg(side) * 0.39, 1.05, -0.32],
});
const foot = side => ({
  mode: 'floor', at: t => [sg(side) * (0.084 + 0.236 * spread(t)), 0.0015 * pitch(t)],
  heading: sg(side) * 5, pitch, lift: clearance,
  pole: t => [sg(side) * (0.12 + 0.20 * spread(t)), 0.48, 0.75],
});
const animation = build(duration, {
  pelvis: t => [0, 0.84 + clearance(t), -0.024], hips: { up: [0, 1, 0], front: [0, 0, 1] },
  feet: { left: foot('left'), right: foot('right') }, hands: { left: hand('left'), right: hand('right') },
  constraints: ['leftLeg', 'rightLeg'].map(limb => ({ type: 'reach', limb, angle: kneeAngle, weight: 8 })),
  solve: { vars: ['py'], reg: { py: 0.015 } },
}, { open: spread });

export default {
  id: 'h-jumping-jack', name: '标准开合跳', nameEn: 'Jumping Jack',
  modelProfile: 'training-human-v2plus', fps, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  pose: { base: animation.base, deltas: animation.deltas },
  timeline: { duration, tracks: animation.tracks },
  highlight: { groups: ['calves', 'hip-abductors', 'deltoids'], side: 'both', pulseTrack: 'open', pulseBase: 0.35 },
  camera: { dir: [0.20, 0.12, 1], fit: ['head','leftPalm','rightPalm','leftKnee','rightKnee','leftToe','rightToe'], pad: 0.16, k: 1, at: 0.68, drift: 0 },
  frame: { mode: 'fit', width: 820, cx: 512, cy: 515 }, props: [], stillAt: 0.68,
  keyFrames: [0, 0.4, 0.68, 1.2, 1.48],
  qa: { pins: [], straight: [], allowContact: [] },
};
