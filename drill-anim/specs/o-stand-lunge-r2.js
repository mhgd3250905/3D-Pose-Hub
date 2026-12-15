// Keep the right foot forward and the left heel raised for the full hold.
import source from './o-stand-lunge-kn1.js';
import { build, DEG, keys } from './_home-armfix-r1.mjs';
import { REST, TH, SH, add, sub, mul, nrm, reach, bodyX } from './_fb4a-body.mjs';

const { duration, tracks: { open } } = source.timeline;
const u = keys(open, duration);
const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1];
const width = REST.hip('left')[0], pitch = 38;
// Keep the V6 toe pad flat while the rest of the shoe is pitched.
const padHeight = .02015 + .00065 * pitch / 30 - .000042 * (pitch - 30);
const rise = padHeight + .06402077 * Math.cos(pitch * DEG) + .1457756 * Math.sin(pitch * DEG);
const back = [width, rise, -.44];
const tilt = t => -5 * u(t);
const hips = t => ({ up: Y, front: Z, rot: [[X, tilt(t)]] });
// Solve hip height from the rear leg, preserving the original 70 mm glide.
function pelvis(t) {
  const offset = bodyX([0, 0, 0], hips(t)).hip('left');
  const z = -.02 + .07 * u(t);
  const span = reach(TH, SH, 154 + 12 * u(t));
  const y = rise + Math.sqrt(span ** 2 - (z + offset[2] - back[2]) ** 2);
  return [0, y - offset[1], z];
}
const feet = {
  right: {
    mode: 'free', frame: 'world', ankle: [-width, .08417, .245],
    rot: [], pole: [-width, .46, 1.1],
  },
  left: {
    mode: 'free', frame: 'world', ankle: back, rot: [[X, pitch]],
    pole: [width, .45, .65],
  },
};
// The chair faces -X. The tilted backrest starts at (-.37, .56, .05)
// and extends .50 m along edge. Allow for the palm below the wrist.
const a = 8 * DEG, edge = [Math.sin(a), Math.cos(a), 0];
const top = add([-.37, .56, .05], mul(edge, .5));
const wrist = add(add(top, mul(edge, .02846)), [0, 0, -.03]);
const hands = {
  left: { ...source.pose.base.hands.left, elbowTwist: -32 },
  right: {
    mode: 'free', frame: 'world', relax: 0, wrist,
    finger: nrm([0, -.072, 1]), normal: [-.005, -1, 0], pole: [-.2, 1.22, -.3], elbowTwist: -55,
  },
};
const motion = build(duration, {
  pelvis, hips: { ...hips(0), rot: [[X, tilt]] },
  chest: { waist: [[X, t => -tilt(t)]] }, hands, feet,
  constraints: [], solve: { vars: [], reg: {} },
}, { open, pad: () => -pitch });
export default {
  ...source, id: 'o-stand-lunge-r2', revisionOf: source.id,
  alignBendPlanes: true, breath: 0,
  timeline: { duration, tracks: motion.tracks },
  pose: { base: motion.base, deltas: motion.deltas },
  v6: { forefoot: { left: 'pad' } },
  reviewed: false, releaseEligible: false,
};
