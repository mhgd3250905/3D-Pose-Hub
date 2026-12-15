// Right-leg figure-four squat. Keep the original eight-second rhythm
// and a two-second low hold with both hands reaching forward.
import old from './h-standing-figure4-squat.js';
import { build, keys, sg, DEG } from './_home-armfix-r1.mjs';
import { add, sub, mul, nrm, cross, TH, SH, UA, FA, bodyX, reach, midJoint } from './_fb4a-body.mjs';

const squat = keys([[0, 0], [.8, 0], [3.8, 1], [5.8, 1], [7.8, 0]], 8);
const lean = t => 8 + 32 * squat(t);
const hips = t => ({ up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], lean(t)]] });

// Keep the shoe fixed and account for the lateral component of each
// segment before computing the knee and hip in the sagittal plane.
const right = [-.075, .0844, .020];
const shin = t => (6 + 18 * squat(t)) * DEG;
const thigh = t => (12 + 43 * squat(t)) * DEG;
const shinLength = Math.sqrt(SH ** 2 - .038 ** 2), thighLength = Math.sqrt(TH ** 2 - .050 ** 2);
const knee = t => add(right, [-.038, shinLength * Math.cos(shin(t)), shinLength * Math.sin(shin(t))]);
const supportHip = t => add(knee(t), [-.050, thighLength * Math.cos(thigh(t)), -thighLength * Math.sin(thigh(t))]);
const pelvis = t => sub(supportHip(t), bodyX([0, 0, 0], hips(t)).hip('right'));
const body = t => bodyX(pelvis(t), hips(t));

// The ankle stays 105 mm above the knee along the right thigh. The
// radial distance follows the width of the V6 shoe as the thigh tips.
const offset = t => .12015 - .00535 * squat(t);
function ankle(t) {
  const k = knee(t), axis = nrm(sub(supportHip(t), k)), n = nrm(cross([1, 0, 0], axis));
  return add(add(add(k, mul(axis, .105)), mul(n, offset(t))), mul(cross(axis, n), -.012));
}
const pole = t => add(body(t).hip('left'), [.72, -.28 * (1 - squat(t)), .68]);

// Flex the foot in the plane of the shin so its outer edge rests on
// the thigh without forcing the toes to face a fixed world direction.
function orientation(t) {
  const h = body(t).hip('left'), end = ankle(t), k = midJoint(h, end, TH, SH, pole(t));
  const y = nrm(sub(k, end)), x = nrm(cross(sub(k, h), sub(end, k))), z = cross(x, y);
  const angle = Math.acos((x[0] + y[1] + z[2] - 1) / 2) / DEG;
  return [nrm([y[2] - z[1], z[0] - x[2], x[1] - y[0]]), angle];
}

function hand(side) {
  const sign = sg(side), dir = nrm([sign * .04, -.12, 1]);
  const shoulder = t => body(t).shoulder(side);
  return {
    mode: 'free', frame: 'world', relax: 0,
    wrist: t => add(shoulder(t), mul(dir, reach(UA, FA, 174))), finger: dir, normal: [-sign, 0, 0],
    pole: t => add(shoulder(t), [sign * .22, -1, 0]),
  };
}

const g = build(8, {
  pelvis, hips: { ...hips(0), rot: [[[1, 0, 0], lean]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: {
    right: { mode: 'free', frame: 'world', ankle: right, pole: knee, rot: [[[0, 1, 0], -6]] },
    left: {
      mode: 'free', frame: 'world', ankle, pole,
      rot: [[[1, 0, 0], 7], [[0, 1, 0], t => -10 + 6 * squat(t)], [t => orientation(t)[0], t => orientation(t)[1]]],
    },
  },
  constraints: [], solve: { vars: [], reg: {} },
}, { squat });
export default {
  ...old, id: 'h-standing-figure4-squat-r2', alignBendPlanes: true,
  timeline: { duration: 8, tracks: g.tracks }, pose: { base: g.base, deltas: g.deltas },
  reviewed: false, releaseEligible: false,
};
