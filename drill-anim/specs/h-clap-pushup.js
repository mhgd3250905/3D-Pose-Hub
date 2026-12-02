import { floorPushup } from './_floor-pushup-r1.mjs';
import { build, keys } from '../lib/home-anim.mjs';

const spec = floorPushup({
  id: 'h-clap-pushup', name: '击掌俯卧撑', nameEn: 'Clap Push-Up',
  view: [-0.72, 0.30, 1],
});

// Frame times are local to each four-second rep at 30 fps. Propulsion ends
// at frame 50. The hands meet at 57 and return to their marks at 64.
// The chest continues down after touchdown to absorb the landing.
const cycle = 4;
const local = t => (t % cycle) * 30;
const flight = t => {
  const u = (local(t) - 50) / 14;
  return u > 0 && u < 1 ? 4 * u * (1 - u) : 0;
};
const shoulder = keys([[0, 0.5145], [0.35, 0.5145], [1.20, 0.307],
  [1.32, 0.307], [50/30, 0.5145], [64/30, 0.509],
  [2.5, 0.327], [3.44, 0.5145]], cycle);
const ankleRoll = keys([[0, 0], [0.35, 0], [1.20, 1], [1.32, 1],
  [50/30, 0], [64/30, 0], [2.5, 0.93], [3.44, 0]], cycle);
const close = t => {
  const u = flight(t);
  return u * u;
};
const hand = sign => ({
  plant: { mode: 'floor', at: [0, sign * 0.215], finger: [-1, 0], pole: [0.41, 0.30, sign * 0.47] },
  free: {
    mode: 'free', frame: 'world',
    wrist: t => [-0.065 * close(t), 0.031 + 0.235 * flight(t), sign * (0.215 - 0.1900 * close(t))],
    finger: [-1, 0, 0],
    normal: t => [0, -Math.cos(close(t) * Math.PI / 2), -sign * Math.sin(close(t) * Math.PI / 2)],
    pole: [0.41, 0.3, sign * 0.47], relax: 0,
  },
  w: t => Math.min(1, flight(t) * 8), relax: 0,
});
const b = spec.pose.base;
const foot = sign => ({
  mode: 'floor', heading: -90,
  at: t => [1.245 - 0.047 * ankleRoll(t), sign * 0.10],
  pitch: t => 76.2 + 13.8 * ankleRoll(t),
});
const motion = build(8, {
  ...b, hands: { left: hand(1), right: hand(-1) }, feet: { left: foot(1), right: foot(-1) },
  constraints: [
    { type: 'reach', limb: 'leftLeg', angle: 178, weight: 4 },
    { type: 'reach', limb: 'rightLeg', angle: 178, weight: 4 },
    { type: 'legAlign', limb: 'leftLeg', flex: 0, weight: 3 },
    { type: 'legAlign', limb: 'rightLeg', flex: 0, weight: 3 },
    { type: 'joint', joint: 'shoulderCenter', axis: [0, 1, 0],
      value: t => shoulder(t) + 0.095 * flight(t), weight: 7 },
  ],
}, { flight, load: ankleRoll });
spec.pose = { base: motion.base, deltas: motion.deltas };
spec.timeline.tracks = motion.tracks;
spec.highlight.pulseTrack = 'load';
spec.qa.pins = [
  { c: 'handL', when: 'locked.left' }, { c: 'handR', when: 'locked.right' },
  { c: 'footL', when: 'always' }, { c: 'footR', when: 'always' },
];
spec.qa.straight = ['left', 'right'].map(side => ({ j: 'knee.' + side, min: 171 }));
spec.qa.allowContact.push('handL|handR');
spec.keyFrames = [0, 1.20, 50/30, 57/30, 64/30, 2.50];
spec.stillAt = 57/30;
spec.camera.at = spec.stillAt;
export default spec;
