// Start with the shoulder blades on the mat. Curl toward the shoes while
// both legs stay vertical. The head follows the chest without thrusting
// the chin forward. Keep the original timing and V5 open-hand timeline.
import previous from './h-supine-toe-reach-crunch.js';
import { build, keys, sg } from './_home-armfix-r1.mjs';
import { TH, SH, UA, FA, add, sub, mul, nrm, bodyX, reach, lerp } from './_fb4a-body.mjs';

const curl = keys([[0, 0], [.25, 0], [1.95, 1], [3.05, 1], [5.35, 0]], 6);
const pelvis = [0, .121, 0];
const hips = previous.pose.base.hips;
const waist = t => lerp(-7.55, 41.5, curl(t));
const body = t => bodyX(pelvis, hips, [[[0, 0, 1], waist(t)]]);

// The ankles sit vertically over the hips in side view. Bring the feet
// together while leaving a narrow gap between the V6 shoes. A small
// amount of ankle flexion brings the toe caps toward the reaching hands.
function foot(side) {
  const sign = sg(side), hip = body(0).hip(side);
  const z = sign * .062;
  const rise = Math.sqrt(reach(TH, SH, 176) ** 2 - (z - hip[2]) ** 2);
  return {
    mode: 'free', frame: 'world', ankle: [hip[0], hip[1] + rise, z],
    pole: [.45, .52, sign * .08], rot: [[[0, 1, 0], -90], [[0, 0, 1], -195.6]],
  };
}

// Aim each straight arm independently in world space. Keeping a constant
// chest-relative angle used to sweep the hands down toward the shins.
function hand(side) {
  const sign = sg(side), shoulder = t => body(t).shoulder(side);
  function direction(t) {
    const d = curl(t);
    const target = [lerp(.35, .142, d), .95, sign * lerp(.18, .064, d)];
    return nrm(sub(target, shoulder(t)));
  }
  return {
    mode: 'free', frame: 'world', relax: 0,
    wrist: t => add(shoulder(t), mul(direction(t), reach(UA, FA, 175))),
    pole: [-1, .5, sign * .19], normal: [0, 0, -sign], finger: direction,
  };
}

const g = build(6, {
  pelvis, hips, chest: { waist: [[[0, 0, 1], waist]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [], solve: { vars: [], reg: {} },
}, { reach: curl });

export default {
  ...previous, id: 'h-supine-toe-reach-crunch-r2', revisionOf: previous.id, alignBendPlanes: true,
  timeline: { duration: 6, tracks: g.tracks }, pose: { base: g.base, deltas: g.deltas },
  reviewed: false, releaseEligible: false,
};
