// On V6 the front of the shoe hinges separately. Hold both forefoot pads
// stationary under the raised heels, and put the actual knee surface on
// the mat rather than placing its joint centre only 26 mm above the mat.
import original from './h-toe-squat.js';
import { build } from '../lib/home-anim.mjs';
import { REST, TH, SH, sg, add, sub, mul, nrm, lerp, restToWorld } from './_fb4a-body.mjs';

const x = [1, 0, 0];
const pitch = 80, radians = pitch * Math.PI / 180;
const ankleY = .020 + .0640207653 * Math.cos(radians) + .1457756 * Math.sin(radians);
const ankleZ = .165 - Math.sqrt(SH ** 2 - (ankleY - .0546) ** 2);
const width = .095, offset = width - REST.hip('left')[0];
const stretch = original.timeline.tracks.stretch;
const depth = t => stretch[Math.round(t * 30) % stretch.length][1];
const tilt = t => -2 - 3 * depth(t);

function state(side, t) {
  const d = depth(t), sign = sg(side);
  // Follow the moving contact patch while the thigh closes over the shin.
  const kneeY = .0546 - .0112 * d;
  const kneeZ = ankleZ + Math.sqrt(SH ** 2 - (ankleY - kneeY) ** 2);
  const knee = [sign * width, kneeY, kneeZ];
  const hipY = .420 - .1185 * d;
  const hipZ = kneeZ - Math.sqrt(TH ** 2 - offset ** 2 - (hipY - kneeY) ** 2);
  const hip = [REST.hip(side)[0], hipY, hipZ];
  const hips = { up: [0,1,0], front: [0,0,1], rot: [[x, tilt(t)]] };
  const pelvis = sub(hip, restToWorld(hips, sub(REST.hip(side), REST.pelvis)));
  const ankle = [sign * width, ankleY, ankleZ];
  const pole = sub(mul(knee, 3), add(hip, ankle));
  // Bring the palms along the upper surface of the thigh, staying clear
  // of the quadriceps as the hands slide forward on descent.
  const finger = nrm(sub(knee, hip));
  const up = nrm([0, finger[2], -finger[1]]);
  const wrist = add(add(lerp(hip, knee, .04 + .06 * d), mul(up, .114 - .006 * d)), [sign * .068, 0, 0]);
  const normal = nrm([-sign * .38, -up[1], -up[2]]);
  const elbow = add(wrist, [sign * .20, .16, -.30]);
  return { pelvis, pole, ankle, finger, wrist, normal, elbow };
}
const foot = s => ({
  mode: 'free', frame: 'world', ankle: state(s, 0).ankle, rot: [[x, pitch]],
  pole: t => state(s,t).pole,
});
const hand = s => ({
  mode: 'free', frame: 'world', relax: 0,
  wrist: t => state(s,t).wrist, finger: t => state(s,t).finger,
  normal: t => state(s,t).normal, pole: t => state(s,t).elbow,
});
const motion = build(6, {
  pelvis: t => state('left',t).pelvis,
  hips: { up: [0,1,0], front: [0,0,1], rot: [[x, tilt]] },
  chest: { waist: [[x, t => -tilt(t)]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left'), right: foot('right') },
}, { stretch, tuck: () => -pitch });
export default {
  ...original, id: 'h-toe-squat-r2',
  timeline: { duration: 6, tracks: motion.tracks },
  pose: { base: motion.base, deltas: motion.deltas },
  v6: { forefoot: { left: 'tuck', right: 'tuck' } },
};
