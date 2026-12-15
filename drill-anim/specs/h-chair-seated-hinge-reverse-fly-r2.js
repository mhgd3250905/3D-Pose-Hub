import { build, keys, armWrist, armDir, sg, r4 } from './_home-armfix-r1.mjs';
const DUR = 10, LEAN = 35, A0 = 12, A1 = 88;
const h = keys([[0, 0], [0.3, 0], [1.5, 1], [8.4, 1], [9.6, 0]], DUR);
const op = keys([[0, 0], [1.8, 0], [2.8, 1], [3.6, 1], [4.6, 0], [5.0, 0], [6.0, 1], [6.8, 1], [7.8, 0]], DUR);
const lean = t => LEAN * h(t), L = t => lean(t) * Math.PI / 180;
const HY = -0.048, HZ = -0.005;
const pel = t => r4([0, .5395 - (HY * Math.cos(L(t)) - HZ * Math.sin(L(t)) - HY), 0.02 - (HY * Math.sin(L(t)) + HZ * Math.cos(L(t)) - HZ)]);
const phi = t => 5 + lean(t);
const psi = t => A0 + (A1 - A0) * op(t);
// palm normal = medial tangent of the fly arc (palms in at the bottom, down at the top)
// Rotate the palm with the arc. Keep the elbow behind the reach direction.
const palm = (s, t) => {
  const a = psi(t) * Math.PI / 180, f = phi(t) * Math.PI / 180;
  return r4([-sg(s) * Math.cos(a), -Math.sin(a) * Math.cos(f), Math.sin(a) * Math.sin(f)]);
};
const hand = s => ({
  mode: 'free', frame: 'chest', wrist: t => r4(armWrist(s, phi(t), psi(t), .4838)),
  finger: t => r4(armDir(s, phi(t), psi(t))), normal: t => palm(s, t),
  poleUp: t => armDir(s, phi(t) - 90),
  elbowTwist: t => -sg(s) * phi(t), upperArmTwist: t => -sg(s) * phi(t),
});
const foot = s => ({ mode: 'floor', at: [sg(s) * .106, .425], heading: 0, pitch: 0, pole: [sg(s) * .136, .75, 1] });
const P = build(DUR, {
  pelvis: pel, hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], lean]] },
  chest: { waist: [[[0, 0, 1], 0]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [], solve: { vars: [], reg: {} },
}, { fly: op });
export default {
  id: 'h-chair-seated-hinge-reverse-fly-r2', revisionOf: 'h-chair-seated-hinge-reverse-fly', breath: 0, reviewed: false, releaseEligible: false, name: '坐椅前倾直臂后展', nameEn: 'Chair-Seated Hinged Reverse Fly',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['deltoids', 'trapezius'], side: 'both', pulseTrack: 'fly', pulseBase: 0.3 },
  camera: { dir: [0.5, 0.45, 1], fit: ['head', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee', 'leftPalm', 'rightPalm'], pad: 0.14, k: 0.9, drift: 0, at: 3.2, fitTimeline: true },
  frame: { mode: 'fit', width: 820, height: 820, cx: 512, cy: 515 },
  stillAt: 3.2,
  props: [{ type: 'chair', at: [0, 0, -0.03], yaw: 0, height: 0.3893762758292162, width: 0.44, depth: 0.42 }],
  keyFrames: [0.1, 1.7, 3.2, 9.0],
  qa: { pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }], straight: [], allowContact: [] },
};
