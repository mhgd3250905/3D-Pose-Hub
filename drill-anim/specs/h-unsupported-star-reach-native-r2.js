// Left leg bears the load while the right forefoot reaches forwards,
// out to the side and backwards. Keep the original eight-second rhythm.
import old from './h-unsupported-star-reach-native.js';
import { build, keys } from './_home-armfix-r1.mjs';
import { TH, SH, add, bodyX, reach } from './_fb4a-body.mjs';

const phase = (a, b, c, d) => keys([[0, 0], [a, 0], [b, 1], [c, 1], [d, 0]], 8);
const front = phase(.25, 1.1, 1.45, 2.2);
const side = phase(2.6, 3.45, 3.8, 4.55);
const back = phase(4.95, 5.8, 6.15, 7);
const work = t => front(t) + side(t) + back(t);
const lean = t => 6 + 3 * front(t) + 5 * side(t) + 8 * back(t);
const hips = pitch => ({ up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], pitch]] });

// The support shoe stays put. Counterbalance the side reach slightly
// and solve the height from the standing knee instead of squatting.
const stance = [.0815, .0842, -.0075];
function pelvis(t) {
  const p = bodyX([0, 0, 0], hips(lean(t))).hip('left');
  const x = .091 + .014 * side(t), z = -.004 - .016 * front(t) - .025 * side(t) - .006 * back(t);
  const span = reach(TH, SH, 166 - 15 * work(t));
  const h = Math.sqrt(span ** 2 - (x + p[0] - stance[0]) ** 2 - (z + p[2] - stance[2]) ** 2);
  return [x, stance[1] + h - p[1], z];
}

// The V6 toe pad touches first. Heights include the change in shoe pitch
// and the small inward edge tilt for the lateral tap. Lift between taps.
const pitch = t => 27 - 19 * front(t) - 6 * side(t) + 26 * back(t);
function ankle(t) {
  const h = work(t);
  const y = .1131 * front(t) + .1453 * side(t) + .18435 * back(t);
  return [-.068 - .270 * side(t), .215 * (1 - h) + y + .018 * Math.sin(Math.PI * h),
    -.038 + .268 * front(t) - .046 * side(t) - .384 * back(t)];
}

// Keep the unsupported balance arms and compensate forearm rotation
// after enabling anatomical bend planes at the elbows and knees.
const hands = structuredClone(old.pose.base.hands);
hands.left.elbowTwist = -40;
hands.right.elbowTwist = 40;
const g = build(8, {
  pelvis, hips: hips(lean), hands,
  feet: {
    left: { mode: 'free', frame: 'world', ankle: stance, rot: [], pole: [.092, .47, .75] },
    right: {
      mode: 'free', frame: 'world', ankle,
      pole: t => add(ankle(t), [-.12 - .26 * side(t), 0, 1]),
      rot: [[[1, 0, 0], pitch], [[0, 0, 1], t => -10 * side(t)], [[0, 1, 0], t => -4 - 11 * side(t)]],
    },
  },
  constraints: [], solve: { vars: [], reg: {} },
}, { reach: work, hinge: t => 8 - pitch(t) });

export default {
  ...old, id: 'h-unsupported-star-reach-native-r2', revisionOf: old.id, fps: 30, alignBendPlanes: true,
  v6: { forefoot: { right: 'hinge' } },
  timeline: { duration: 8, tracks: g.tracks }, pose: { base: g.base, deltas: g.deltas },
  reviewed: false, releaseEligible: false,
};
