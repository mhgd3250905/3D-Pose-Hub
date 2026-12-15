// Keep the original 3/1/2-second slide and overhead reach. Fit the V6
// glutes to the wall independently of the shoulders and the backs of the hands.
import source from './h-wall-slide-squat-overhead.js';
import { build, DEG, UA, FA, sg } from './_home-armfix-r1.mjs';
import { reach } from './_fb4a-body.mjs';

const { duration, tracks: { descent } } = source.timeline;
const down = t => descent[Math.round(t * 30) % descent.length][1];
// Endpoint heights give 174 and 90 degree knees at the new pelvic depths.
const height = t => .904461 + (.641670 - .904461) * down(t);
// The glute surface rounds out near the start of the descent. The offset
// under the root keeps the depth correction smooth at both standing poses.
const depth = t => .10850 + .0052 * (Math.sqrt(down(t) + .01) - .1);
const X = [1, 0, 0];
const waistZ = .1067726, waistY = .12201651, waistBack = -.00372741;
const radius = Math.hypot(waistY, waistBack);
const tilt = t => Math.asin((waistZ - depth(t)) / radius) - Math.atan2(waistBack, waistY);
const shoulderZ = waistZ - .00869729;
const shoulderY = t => height(t) + waistY * Math.cos(tilt(t)) - waistBack * Math.sin(tilt(t)) + .28470529;

const feet = {}, hands = {};
for (const s of ['left', 'right']) {
  const sign = sg(s), heading = sign * 21;
  // Guide the knee along the same line as the shoe, through the ankle.
  feet[s] = {
    mode: 'floor', at: [sign * .184, .375], heading, pitch: 0,
    pole: [sign * .184 + Math.sin(heading * DEG), .084021, .375 + Math.cos(heading * DEG)],
  };
  const z = s === 'left' ? .0206 : .02015;
  const rise = Math.sqrt(reach(UA, FA, 174) ** 2 - (.304 - .1879072) ** 2 - (z - shoulderZ) ** 2);
  hands[s] = {
    mode: 'free', frame: 'world', relax: 0,
    wrist: t => [sign * .304, shoulderY(t) + rise, z],
    finger: [0, 1, 0], normal: [0, 0, 1],
    pole: t => [sign * 1.1879072, shoulderY(t), shoulderZ],
  };
}
const motion = build(duration, {
  pelvis: t => [0, height(t), depth(t)],
  hips: { up: [0, 1, 0], front: [0, 0, 1] },
  chest: { body: [[X, t => tilt(t) / DEG]], waist: [[X, t => -tilt(t) / DEG]] },
  hands, feet,
}, { descent });

export default {
  ...source, id: 'h-wall-slide-squat-overhead-r2', revisionOf: source.id,
  alignBendPlanes: true, reviewed: false, releaseEligible: false,
  timeline: { duration, tracks: motion.tracks },
  pose: { base: motion.base, deltas: motion.deltas },
};
