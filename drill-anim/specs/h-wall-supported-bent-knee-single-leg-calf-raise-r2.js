// Two slow heel raises on the left leg. Keep both hands on the wall,
// a 150-degree support knee and the original pauses at full height.
import old from './h-wall-supported-bent-knee-single-leg-calf-raise.js';
import { build, keys, DEG } from './_home-armfix-r1.mjs';
import { add, bodyX, reach, TH, SH } from './_fb4a-body.mjs';

const lift = keys([[0, 0], [.45, 0], [1.75, 1], [2.1, 1], [3.75, 0]], 4);
const pitch = t => 44.6 * lift(t);
const hips = { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], 8]] };
const offset = bodyX([0, 0, 0], hips).hip('left');
const centreX = .104;

// The V6 ankle arcs about the forefoot joint. Counter-rotate the toe
// section to keep the pad down through the original 78 mm heel rise.
function support(t) {
  const p = pitch(t) * DEG, c = Math.cos(p), s = Math.sin(p);
  return [.13, .02056 + .0640207653 * c + .1457756 * s, .1457756 * (1 - c) + .0640207653 * s];
}
function pelvis(t) {
  const [x, y, z] = support(t), forward = .048 + .038 * lift(t);
  const h = Math.sqrt(reach(TH, SH, 150) ** 2 - (centreX + offset[0] - x) ** 2 - forward ** 2);
  return [centreX, y + h - offset[1], z + forward - offset[2]];
}
const left = {
  mode: 'free', frame: 'world', ankle: support, pole: t => add(support(t), [0, 0, 1]),
  rot: [[[1, 0, 0], pitch]],
};
const right = {
  mode: 'free', frame: 'world', ankle: t => add(pelvis(t), [-.184, -.683, -.245]),
  pole: t => add(pelvis(t), [-.184, -.683, .755]), rot: [[[1, 0, 0], 40]],
};

// Both palms face the existing wall at z=.550. Adjust finger direction
// and depth independently for the two hand surfaces.
function hand(sign) {
  return {
    mode: 'free', frame: 'world', relax: 0,
    wrist: [centreX + sign * .205, 1.374, sign > 0 ? .52188 : .52145],
    finger: [0, 1, sign > 0 ? .066 : .073], normal: [-sign * .18, 0, 1],
    pole: [centreX + sign * .335, 1.02, .27], elbowTwist: sign * 38,
  };
}
const g = build(8, {
  pelvis, hips, hands: { left: hand(1), right: hand(-1) }, feet: { left, right },
  constraints: [], solve: { vars: [], reg: {} },
}, { lift, hinge: t => -pitch(t) });

export default {
  ...old, id: 'h-wall-supported-bent-knee-single-leg-calf-raise-r2', revisionOf: old.id, alignBendPlanes: true,
  timeline: { duration: 8, tracks: g.tracks }, pose: { base: g.base, deltas: g.deltas },
  v6: { forefoot: { left: 'hinge' } }, reviewed: false, releaseEligible: false,
};
