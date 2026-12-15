// Squat to a 35-degree side raise. One three-second half on each side.
import old from './h-squat-side-leg-raise.js';
import { build, keys, sg, DEG } from './_home-armfix-r1.mjs';
import { add, mul, nrm, TH, SH, UA, FA, reach, bodyX } from './_fb4a-body.mjs';

const side = t => Math.floor(t / 3) % 2 ? 'left' : 'right';
const squat = keys([[0, 0], [.1, 0], [.95, 1], [1.15, 1], [1.80, 0]], 3);
const shift = keys([[0, 0], [1.30, 0], [1.80, 1], [2.70, 1]], 3);
const raise = keys([[0, 0], [1.80, 0], [2.25, 1], [2.45, 1], [2.865, 0]], 3);
const lean = t => 3 + 33 * squat(t);
const hips = t => ({ up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], lean(t)]] });

// First transfer weight while both shoes are planted, then finish the
// transfer on the standing leg. Blend the two reach heights through lift
// and touchdown instead of switching leg constraints from frame to frame.
const width = .182, floor = .0844, seat = .50;
const offset = t => bodyX([0, 0, 0], hips(t)).hip('left');
const preload = t => .073 * shift(t);
const travel = t => preload(t) + .109 * raise(t);
const gap = t => width + travel(t) - offset(t)[0];
const leg = t => reach(TH, SH, 169 + 6 * raise(t));
function pelvis(t) {
  const d = squat(t), r = raise(t), p = offset(t);
  const grounded = width + preload(t) - p[0];
  const y0 = Math.sqrt(reach(TH, SH, 169) ** 2 - grounded ** 2);
  const y1 = Math.sqrt(reach(TH, SH, 168) ** 2 - (travel(t) + p[0] - width) ** 2);
  const y = floor + y0 * (1 - r) + y1 * r;
  return [-sg(side(t)) * travel(t), y * (1 - d) + seat * d - p[1], -.241 * d - p[2]];
}

// Start on the exact planted ankle. As the leg swings out, let the shoe
// follow the shin while the opposite sole stays flat and stationary.
function foot(s) {
  const sign = sg(s), r = t => side(t) === s ? raise(t) : 0;
  const heading = t => sign * (15 - 10 * r(t));
  function ankle(t) {
    if (!r(t)) return [sign * width, floor, 0];
    const p = bodyX(pelvis(t), hips(t)).hip(s), start = Math.asin(gap(t) / leg(t));
    const a = start + (35 * DEG - start) * r(t);
    return [p[0] + sign * leg(t) * Math.sin(a), p[1] - leg(t) * Math.cos(a), 0];
  }
  return {
    mode: 'free', frame: 'world', ankle,
    pole: t => add(ankle(t), [Math.sin(heading(t) * DEG) + sign * .09 * (squat(t) + Math.sin(Math.PI * squat(t))), 0, Math.cos(heading(t) * DEG)]),
    rot: [[[0, 1, 0], heading], [[0, 0, 1], t => sign * 30 * r(t)]],
  };
}

// Keep the wrists at shoulder height in world space, palms facing inward.
function hand(side) {
  const sign = sg(side), dir = nrm([sign * .07, 0, 1]);
  const shoulder = t => bodyX(pelvis(t), hips(t)).shoulder(side);
  return {
    mode: 'free', frame: 'world', relax: 0,
    wrist: t => add(shoulder(t), mul(dir, reach(UA, FA, 174))), finger: dir, normal: [-sign, 0, 0],
    pole: t => add(shoulder(t), [sign * .27, -1, 0]),
  };
}

const g = build(6, {
  pelvis, hips: { ...hips(0), rot: [[[1, 0, 0], lean]] },
  hands: { left: hand('left'), right: hand('right') }, feet: { left: foot('left'), right: foot('right') },
  constraints: [], solve: { vars: [], reg: {} },
}, { work: t => Math.max(squat(t), raise(t)) });
export default {
  ...old, id: 'h-squat-side-leg-raise-r2', alignBendPlanes: true,
  timeline: { duration: 6, tracks: g.tracks }, pose: { base: g.base, deltas: g.deltas },
  reviewed: false, releaseEligible: false,
};
