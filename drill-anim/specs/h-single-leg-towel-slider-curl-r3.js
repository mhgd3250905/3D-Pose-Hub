// Keep the r2 heel slide and bent free leg. Re-anchor the head and shoulder
// blades while the lower trunk follows the hips.
import previous from './h-single-leg-towel-slider-curl-r2.js';
import { build, keys, rot, sub } from './_home-armfix-r1.mjs';

const duration = 8;
const slide = keys([[0, 0], [.70, 0], [3.05, 1], [3.55, 1], [6.30, 0]], duration);
const Z = [0,0,1], upper = 10.23, shoulder = [-.468,.0965,0];
const tilt = t => 41 - 21*slide(t);
const lower = t => 51 - 33*slide(t);
// Supine rest offsets from the pelvis to the waist, then to the shoulders.
// Reverse both transforms to keep the upper anchor fixed in world space.
const waist = sub(shoulder, rot([-.28470529,-.00869729,0], Z, upper));
const pelvis = t => sub(waist, rot([-.12201651,-.00372741,0], Z, lower(t)));

const hands = {};
for (const [s,g] of [['left',-1],['right',1]]) {
  hands[s] = {
    mode: 'free', frame: 'world', wrist: [.00554,g < 0 ? .02992 : .02922,g*.265],
    finger: [1,0,g*.05], normal: [0,-1,0], relax: 0,
    poleUp: [-.35*g,1.1,-.1], upperArmTwist: -60*g, elbowTwist: -74*g,
  };
}

const motion = build(duration, {
  pelvis, hips: { up: [-1,0,0], front: [0,1,0], rot: [[Z,tilt]] },
  chest: { body: [[Z,t => lower(t) - tilt(t)]], waist: [[Z,t => upper - lower(t)]] },
  hands,
  feet: {
    left: structuredClone(previous.pose.base.feet.left),
    // Retain 0.2 mm clearance above the 6 mm prop for the V6 heel mesh.
    right: { mode: 'floor', at: t => [.500 + .265*slide(t),.110], heading: 90,
      pitch: t => -13 - 34*slide(t), floor: previous.props[0].floorY + .0002,
      pole: [.34,.60,.099], thighTwist: t => -1.84 + 1.88*slide(t),
      kneeTwist: t => .15 + .6*slide(t) },
  },
  constraints: [], solve: { vars: [], reg: {} },
}, { slide });

export default {
  ...previous, id: 'h-single-leg-towel-slider-curl-r3',
  revisionOf: 'h-single-leg-towel-slider-curl-r2', breath: 0,
  v5: { headFlexDeg: 19 },
  timeline: { duration, tracks: motion.tracks },
  pose: { base: motion.base, deltas: motion.deltas },
  reviewed: false, releaseEligible: false,
};
