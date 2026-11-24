import previous from './h-kneeling-instep-stretch-rr6-gc1.js';
import { build, keys, r4 } from '../lib/home-anim.mjs';

const duration = 8;
// High kneel -> reach behind -> settle -> hold -> retrace the same path.
const reach = keys([[0, 0], [0.25, 0], [2, 1], [6, 1], [7.75, 0]], duration);
const sit = keys([[0, 0], [2, 0], [4, 1], [5, 1], [6, 0], [7.75, 0]], duration);
const stage = (t, start, supported, end) =>
  start + reach(t) * (supported - start) + sit(t) * (end - supported);
const degrees = Math.PI / 180;
const hipTilt = t => stage(t, 0, -32, -38);
const lowerTilt = t => stage(t, 21, -68, -62);
const upperTilt = t => stage(t, -10, -44, -30);
const kneeY = 0.0478, thighLength = 0.409740, shinLength = 0.416773;
const kneeZ = t => stage(t, 0.052, 0.055, 0.057);
const ankleY = 0.03966;
const pelvis = t => {
  const y = stage(t, 0.5032, 0.325, 0.273);
  const q = hipTilt(t) * degrees;
  const hipY = y - 0.04759 * Math.cos(q) + 0.00453 * Math.sin(q);
  const hipZOffset = -0.04759 * Math.sin(q) - 0.00453 * Math.cos(q);
  const back = Math.sqrt(Math.max(0, thighLength ** 2 - (hipY - kneeY) ** 2 - 0.0035 ** 2));
  return r4([0, y, kneeZ(t) - back - hipZOffset]);
};
function foot(side) {
  const y = ankleY;
  const shinRun = Math.sqrt(shinLength ** 2 - (kneeY - y) ** 2 - 0.005 ** 2);
  return {
    mode: 'free', frame: 'world',
    ankle: t => r4([side * 0.09, y, kneeZ(t) - shinRun]),
    pole: t => r4([side * 0.085, kneeY, kneeZ(t)]),
    rot: [[[1, 0, 0], 158.8]],
  };
}
function hand(side) {
  return {
    mode: 'free', frame: 'world',
    wrist: t => r4([side * stage(t, 0.219, 0.215, 0.215),
      stage(t, 0.445, side === 1 ? 0.0313 : 0.0305, side === 1 ? 0.0313 : 0.0305),
      stage(t, 0.067, -0.640, -0.640)]),
    finger: t => r4([side * 0.14, -0.99 * (1 - reach(t)), 0.99 * reach(t)]),
    normal: t => r4([-side * (1 - reach(t)), -reach(t), 0]),
    pole: t => r4([side * stage(t, 0.24, 0.315, 0.30), stage(t, 0.70, 0.27, 0.23), stage(t, -0.15, -0.71, -0.71)]),
    relax: 1,
  };
}
// Depress the shoulder girdle as the palms take weight, in the upper torso frame.
const shoulder = t => {
  const y = stage(t, 0, -0.062, -0.059), a = upperTilt(t) * degrees;
  return r4([0, y * Math.cos(a), -y * Math.sin(a)]);
};
const motion = build(duration, {
  pelvis, hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], hipTilt]] },
  chest: { body: [[[1, 0, 0], t => lowerTilt(t) - hipTilt(t)]],
    waist: [[[1, 0, 0], t => upperTilt(t) - lowerTilt(t)]] },
  shoulders: { shift: shoulder },
  hands: { left: hand(1), right: hand(-1) }, feet: { left: foot(1), right: foot(-1) },
  constraints: [], solve: { vars: [], reg: {} },
}, { stretch: sit });

export default {
  ...previous, id: 'h-kneeling-instep-stretch-vision-r1', revisionOf: previous.id,
  v5: { ...previous.v5, headFlexDeg: 30, scapulaShift: true },
  props: [{ type: 'mat', at: [0, 0, -0.26], size: [1.30, 0.64, 0.006], yaw: 90 }],
  timeline: { duration, tracks: motion.tracks }, pose: { base: motion.base, deltas: motion.deltas },
};
