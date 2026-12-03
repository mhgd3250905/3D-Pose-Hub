import { build, keys } from '../lib/home-anim.mjs';
import { proneBody, MAT } from '../lib/neck-relief-floor-r1.mjs';

const duration = 5;
const lift = keys([[0, 0], [0.42, 0], [1.65, 1], [2.65, 1], [4.6, 0]], duration);
const body = proneBody({
  left: { mode: 'free', frame: 'world', wrist: [0.397, 0.031, -0.320], finger: [0.92, 0, 0.39],
    normal: [0, -1, 0], pole: [0.155, 0.10, -0.39], relax: 0 },
  // Chest rest frame: -Z is the dorsal side. The back of the right
  // hand faces the lower back and the palm faces the camera.
  right: { mode: 'free', frame: 'chest', relax: 0.12,
    wrist: t => [-0.175, 1.000 + 0.014 * lift(t), -0.122 - 0.058 * lift(t)],
    finger: [0.96, -0.20, 0], normal: [0, 0, -1],
    poleUp: t => [-0.461, 1.159, -0.054 - 0.045 * lift(t)] },
});
body.pelvis[1] = 0.1333;
for (const foot of Object.values(body.feet)) {
  foot.ankle[1] += 0.012;
  foot.ankle[2] += 0.0009;
}
const motion = build(duration, body, { lift });

export default {
  id: 'h-prone-hand-behind-back-lift-off',
  name: '俯卧手背离腰',
  nameEn: 'Prone Hand-Behind-Back Lift-Off',
  sourceBatch: 'full-body-gaps-r3',
  fps: 30, size: 1080, alignClavicles: false, breath: 0,
  timeline: { duration, tracks: motion.tracks },
  pose: { base: motion.base, deltas: motion.deltas },
  // Preserve the static chest anchor without the legacy history-dependent spine fit.
  v5: { segmentedSpine: true, segmentedSpineAnchor: 'chest' },
  props: [{ ...MAT, at: [-0.40, 0, 0], size: [2.08, 0.86, 0.006] }],
  highlight: { groups: ['rotator-cuff'], side: 'right', pulseTrack: 'lift', pulseBase: 0.3 },
  camera: { dir: [-0.25, 0.43, 1], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'rightElbow'],
    pad: 0.13, fitTimeline: true, at: 2.15 },
  frame: { mode: 'fit', width: 870, height: 780, cx: 516, cy: 529 },
  stillAt: 2.15, keyFrames: [0, 0.42, 1.05, 1.65, 2.15, 2.65, 3.65, 4.6, duration],
  qa: { pins: ['handL', 'footL', 'footR'].map(c => ({ c, when: 'always' })), allowContact: [] },
};
