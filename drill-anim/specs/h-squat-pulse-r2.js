// Keep five low pulses in the original eight-second loop. The final
// stand-up belongs to the end-of-set instruction, outside the loop.
import source from './h-squat-pulse.js';
import { build, DEG } from './_home-armfix-r1.mjs';
import { REST, TH, SH, UA, FA, sg, add, sub, mul, nrm, reach, bodyX, rotV } from './_fb4a-body.mjs';

const { duration, tracks: { pulse } } = source.timeline;
const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1];
const width = .15, back = .20, floor = .08417, slope = 3 * DEG, lean = 31;
const hipX = REST.hip('left')[0];
const yaw = Math.atan2(width - hipX, back) / DEG;
const forward = rotV(Z, Y, yaw);
// Locate the low hip from a nearly level thigh. Keep the hip, knee
// and ankle in the same vertical plane as the toe throughout.
const travel = TH * Math.cos(slope) - Math.hypot(width - hipX, back);
const lowHip = floor + Math.sqrt(SH ** 2 - travel ** 2) + TH * Math.sin(slope);
const offset = sub(REST.hip('left'), REST.pelvis);
const finger = nrm([.05, 0, 1]);
const lowY = lowHip - rotV(offset, X, lean)[1];

function sample([, depth]) {
  const rise = 1 - depth, tilt = lean - 5 * rise;
  const root = rotV(offset, X, tilt);
  const pelvis = [0, lowY + .10 * rise, -back - root[2]];
  const shoulder = bodyX(pelvis, { up: Y, front: Z, rot: [[X, tilt]] }).shoulder('left');
  const wrist = add(shoulder, mul(finger, reach(UA, FA, 173)));
  return { pelvis, tilt, wrist, elbow: add(shoulder, [.28, -1, 0]) };
}
const poses = pulse.map(sample);
const at = t => poses[Math.round(t * 30) % poses.length];
const hands = {}, feet = {};
for (const side of ['left', 'right']) {
  const g = sg(side);
  const mirror = ([x, y, z]) => [g * x, y, z];
  const ankle = [width, floor, 0];
  feet[side] = {
    mode: 'free', frame: 'world', ankle: mirror(ankle),
    rot: [[Y, g * yaw]], pole: mirror(add(ankle, forward)),
  };
  hands[side] = {
    mode: 'free', frame: 'world', relax: 0,
    wrist: t => mirror(at(t).wrist), pole: t => mirror(at(t).elbow),
    finger: mirror(finger), normal: [-g, 0, 0], elbowTwist: -20 * g,
  };
}
const motion = build(duration, {
  pelvis: t => at(t).pelvis,
  hips: { up: Y, front: Z, rot: [[X, t => at(t).tilt]] },
  chest: { waist: [] }, hands, feet,
  constraints: [], solve: { vars: [], reg: {} },
}, { pulse });
export default {
  ...source, id: 'h-squat-pulse-r2', revisionOf: source.id,
  alignBendPlanes: true, breath: 0,
  timeline: { duration, tracks: motion.tracks },
  pose: { base: motion.base, deltas: motion.deltas },
  reviewed: false, releaseEligible: false,
};
