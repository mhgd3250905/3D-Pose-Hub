// Reverse tabletop with two distinct phases: knee over the hip first,
// then extend the leg vertically. Hold for one second and retrace.
import original from './t-tabletop-leg-raise.js';
import { build, keys } from '../lib/home-anim.mjs';
import { TH, SH, bodyX, sub, add } from './_fb3h-body.mjs';

const duration = 10, rad = Math.PI / 180;
const z = [0, 0, 1];
const hips = { up: [-1, 0, 0], front: [0, 1, 0], rot: [[z, -2.48]] };
const phase = t => keys([[0, 0], [t, 0], [t + 1, 1], [t + 2, 2],
  [t + 3, 2], [t + 3.9, 1], [t + 4.7, 0]], duration);
const right = phase(.3), left = phase(5.3);
const halfWidth = (.105 - .081543) / 2;
const hipY = .08418 + Math.sqrt(SH ** 2 - halfWidth ** 2);
const hip = sign => [.443, hipY, sign * .081543];
const pelvis = sub(hip(1), bodyX([0, 0, 0], hips).hip('right'));
const hand = sign => ({
  mode: 'free', frame: 'world', relax: 0,
  wrist: [.010, sign > 0 ? .02897 : .02973, sign * .206],
  finger: [1, 0, 0], normal: [0, -1, 0], pole: [-.31, .22, sign * .233],
  upperArmTwist: -sign * 74, elbowTwist: -sign * 123,
});

function leg(sign, progress) {
  const lift = Math.min(1, progress), push = Math.max(0, progress - 1);
  // A small residual bend keeps the knee away from hyperextension while
  // putting the ankle directly above the hip, including unequal bone lengths.
  const bend = 5;
  const offset = Math.atan2(SH * Math.sin(bend * rad), TH + SH * Math.cos(bend * rad)) / rad;
  const thigh = 90 * lift + offset * push;
  const shin = thigh - 90 + (90 - bend) * push;
  const side = sign * halfWidth * (1 - lift);
  function link(length, angle) {
    const r = Math.sqrt(length ** 2 - side ** 2);
    return [r * Math.cos(angle * rad), r * Math.sin(angle * rad), side];
  }
  const K = add(hip(sign), link(TH, thigh));
  return { K, A: add(K, link(SH, shin)), incline: shin + 90 };
}
function foot(sign, phase) {
  const at = t => leg(sign, phase(t));
  return {
    mode: 'free', frame: 'world', ankle: t => at(t).A,
    pole: t => at(t).K, rot: [[[0, 1, 0], 90], [z, t => at(t).incline]],
  };
}
const motion = build(duration, {
  pelvis, hips, hands: { left: hand(-1), right: hand(1) },
  feet: { left: foot(-1, left), right: foot(1, right) },
  constraints: [], solve: { vars: [], reg: {} },
}, { lift: () => 1, raiseR: t => Math.min(1, right(t)), raiseL: t => Math.min(1, left(t)) });
export default {
  ...original, id: 't-tabletop-leg-raise-r2', revisionOf: original.id,
  v5: { ...original.v5, headFlexDeg: 8 },
  timeline: { duration, tracks: motion.tracks },
  pose: { base: motion.base, deltas: motion.deltas },
};
