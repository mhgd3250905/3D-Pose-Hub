// Deep squat. Keep one fixed pelvis position and the original 2-2-2 heel raise.
import old from './h-deep-squat-heel-raise.js';
import { build, keys, DEG, sg } from './_home-armfix-r1.mjs';
import { add, mul, nrm, UA, FA, bodyX, reach } from './_fb4a-body.mjs';

const raise = keys([[0, 0], [.4, 0], [2.4, 1], [4.4, 1], [6.4, 0]], 7);
const pitch = t => 30 * raise(t);
const pelvis = [0, .409, -.069];
const hips = { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], 31]] };
const body = bodyX(pelvis, hips);

function foot(side) {
  // Give the knee, hip and shoe the same direction in the horizontal plane.
  const x = sg(side) * .166, hip = body.hip(side);
  const heading = Math.atan2(x - hip[0], -hip[2]);
  const forward = [Math.sin(heading), 0, Math.cos(heading)];
  function ankle(t) {
    // Rotate around the V6 forefoot joint. The toe section counter-rotates
    // to keep the full width of the front sole on the floor.
    const a = pitch(t) * DEG, c = Math.cos(a), s = Math.sin(a);
    const y = .02056 + .0640207653 * c + .1457756 * s;
    const travel = .1457756 * (1 - c) + .0640207653 * s;
    return add([x, y, 0], mul(forward, travel));
  }
  return {
    mode: 'free', frame: 'world', ankle, pole: add(hip, forward),
    rot: [[[1, 0, 0], pitch], [[0, 1, 0], heading / DEG]],
  };
}

function arm(side) {
  const sign = sg(side), shoulder = body.shoulder(side), finger = nrm([sign * .07, 0, 1]);
  return {
    mode: 'free', frame: 'world', relax: 0,
    wrist: add(shoulder, mul(finger, reach(UA, FA, 176))), finger, normal: [0, -1, 0],
    pole: add(shoulder, [sign * .36, -.12, -.05]),
  };
}

const g = build(7, {
  pelvis, hips,
  hands: { left: arm('left'), right: arm('right') }, feet: { left: foot('left'), right: foot('right') },
  constraints: [], solve: { vars: [], reg: {} },
}, { raise, hinge: t => -pitch(t) });
export default {
  ...old, id: 'h-deep-squat-heel-raise-r2', alignBendPlanes: true,
  timeline: { duration: 7, tracks: g.tracks }, pose: { base: g.base, deltas: g.deltas },
  v6: { forefoot: { left: 'hinge', right: 'hinge' } }, reviewed: false, releaseEligible: false,
};
