import { build, keys } from '../lib/home-anim.mjs';

// The shoulders and pelvis pivot together around the ankles. Both whole soles stay
// down and the vertical wall sets a fixed plane for the two upward-pointing palms.
const duration = 8;
const down = keys([[0,0],[0.4,0],[1.85,1],[2.15,1],[3.5,0],[4.4,0],[5.85,1],[6.15,1],[7.5,0]], duration);
const angle = t => 17.8 + 10.5 * down(t);
const ankleX = 0.889;
const pelvis = t => {
  const a = angle(t) * Math.PI / 180;
  return [ankleX - 0.868 * Math.sin(a), 0.09 + 0.868 * Math.cos(a), 0];
};
const foot = sign => ({ mode: 'floor', at: [ankleX, sign * 0.088], heading: -90, pitch: 0 });
const hand = sign => ({
  mode: 'free', frame: 'world', wrist: [0.032, 1.245, sign * 0.215],
  finger: [0, 1, sign * 0.04], normal: [-1, 0, 0], relax: 0,
  pole: [0.52, 0.95, sign * 0.43],
});
const motion = build(duration, {
  pelvis,
  hips: { up: [0,1,0], front: [-1,0,0], rot: [[[0,0,1], angle]] },
  feet: { left: foot(1), right: foot(-1) }, hands: { left: hand(1), right: hand(-1) },
  constraints: [], solve: { vars: [] },
}, { down });
export default {
  id: 'h-wall-pushup', name: '靠墙俯卧撑', nameEn: 'Wall Push-Up',
  fps: 30, size: 1080, modelProfile: 'training-human-v2plus', alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration, tracks: motion.tracks }, pose: { base: motion.base, deltas: motion.deltas },
  highlight: { groups: ['chest','triceps','deltoids'], side: 'both', pulseTrack: 'down', pulseBase: 0.3 },
  camera: { dir: [0.18,0.12,1], fit: ['head','rightPalm','leftPalm','pelvis','rightToe','leftToe','leftElbow','rightElbow'], pad: 0.16, k: 1, drift: 0, at: 2 },
  frame: { mode: 'fit', width: 790, height: 840, cx: 512, cy: 515 },
  props: [{ type: 'wall', at: [0,0,0], yaw: 90, size: [0.74,1.54,0.08], rimK: 0 }],
  shadow: { joints: ['leftToe','rightToe','pelvis'], blobs: [], bands: [] },
  keyFrames: [0.2,1.15,2], stillAt: 2,
  qa: { jointPins: [{j:'leftWrist'},{j:'rightWrist'},{j:'leftAnkle'},{j:'rightAnkle'}], pins: [], straight: [], allowContact: [] },
};
