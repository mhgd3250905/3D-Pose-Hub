// Rearward lunge. Keep the right-left order, four-second sides and low hold.
import old from './h-reverse-lunge-r5.js';
import { build, keys, sg, DEG } from './_home-armfix-r1.mjs';
import { add, bodyX } from './_fb4a-body.mjs';

const sideAt = t => Math.floor(t / 4) % 2 ? 'left' : 'right';
const step = keys([[0, 0], [.20, 0], [.86, 1], [3.17, 1], [3.8, 0]], 4);
const depth = keys([[0, 0], [.15, 0], [1.90, 1], [2.30, 1], [3.85, 0]], 4);
const shift = keys([[0, 0], [.25, .04], [.52, .04], [1.25, 0], [2.8, 0], [3.45, .04], [3.76, .04]], 4);
const travel = t => depth(t) * (1 + .92 * (1 - depth(t)));
const lean = t => 2 + 9 * travel(t);
const hips = t => ({ up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], lean(t)]] });

// Move the pelvis back early enough to avoid straightening the airborne
// leg. At the bottom the front hip sits one femur behind the front ankle.
function pelvis(t) {
  const d = travel(t), hip = bodyX([0, 0, 0], hips(t)).hip('left');
  return [-sg(sideAt(t)) * shift(t), .951 - .403 * d, -.409 * d * (1 + .47 * (1 - d)) - hip[2]];
}

const move = s => t => sideAt(t) === s ? step(t) : 0;
const pitch = keys([[0, 0], [.2, 0], [.87, 54], [1.90, 69], [2.30, 69], [3.15, 54], [3.8, 0]], 4);
const swing = keys([[0, 0], [.15, 0], [.51, 1], [.87, 0], [3.15, 0], [3.50, 1], [3.85, 0]], 4);
const heel = (side, t) => sideAt(t) === side ? pitch(t) : 0;
const hinge = (side, t) => sideAt(t) === side ? -pitch(t) + 9 * swing(t) : 0;
const heading = 3, sx = Math.sin(heading * DEG), cz = Math.cos(heading * DEG);

// Move the rear forefoot only in flight. Counter-rotate the V6 toe section
// around its measured pivot so the ball of the foot stays flat on landing.
function foot(side) {
  const sign = sg(side), u = move(side);
  function ankle(t) {
    const a = heel(side, t) * DEG, c = Math.cos(a), s = Math.sin(a);
    const forward = .1457756 * (1 - c) + .0640207653 * s;
    const lift = sideAt(t) === side ? .063 * swing(t) : 0;
    const y = .02056 + .0640207653 * c + .1457756 * s + lift;
    return [sign * (.10 + forward * sx), y, forward * cz - .948 * u(t)];
  }
  return {
    mode: 'free', frame: 'world', ankle, pole: t => add(ankle(t), [sign * .018, 0, 1]),
    rot: [[[1, 0, 0], t => heel(side, t)], [[0, 1, 0], sign * heading]],
  };
}

// Hold the waist in the hip frame, as in the V6 jump lunge.
function hand(side) {
  const sign = sg(side);
  return {
    mode: 'free', frame: 'hips', palmAt: [sign * .133, 1.109, .033],
    finger: [-sign * .05, -.35, .94], normal: [-sign, 0, 0], poleUp: [sign * .35, 1.1, -.35],
  };
}

const g = build(8, {
  pelvis, hips: { ...hips(0), rot: [[[1, 0, 0], lean]] },
  hands: { left: hand('left'), right: hand('right') }, feet: { left: foot('left'), right: foot('right') },
  constraints: [], solve: { vars: [], reg: {} },
}, {
  down: depth, uR: move('right'), uL: move('left'),
  hingeL: t => hinge('left', t), hingeR: t => hinge('right', t),
});
export default {
  ...old, id: 'h-reverse-lunge-r6', revisionOf: old.id, fps: 30, alignBendPlanes: true,
  timeline: { duration: 8, tracks: g.tracks }, pose: { base: g.base, deltas: g.deltas },
  v6: { forefoot: { left: 'hingeL', right: 'hingeR' } },
  qa: { pins: old.qa.pins, allowContact: old.qa.allowContact }, reviewed: false, releaseEligible: false,
};
