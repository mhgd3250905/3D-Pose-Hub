// Hold a wide squat on the published ten-second timeline. Both arms
// rise with the descent and remain level through two slow breaths.
import source from './h-horse-stance.js';
import { build, DEG, breath } from './_home-armfix-r1.mjs';
import { REST, TH, SH, UA, FA, sg, add, sub, mul, nrm, dot, cross, rotV, reach, bodyX } from './_fb4a-body.mjs';

const { duration, tracks: { down } } = source.timeline;
const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1];
const width = .34, yaw = 35, back = -.11, top = 171;
const hipX = REST.hip('left')[0], ankle = [width, .084171, 0];
const forward = rotV(Z, Y, yaw), lateral = rotV(X, Y, yaw);
const delta = [width - hipX, 0, -back];
const inhale = breath(2.6, 0);
function sample([t, u]) {
  // At depth the knee lies on the shoe centreline. Solve from the thigh
  // projection rather than assuming a knee angle produces level thighs.
  const phase = t - 2.1;
  const bob = phase > 0 && phase < 5.2 ? Math.sin(Math.PI * phase / 5.2) * inhale(phase) : 0;
  const slope = (3 + .9 * bob) * DEG;
  const travel = Math.sqrt((TH * Math.cos(slope)) ** 2 - dot(delta, lateral) ** 2) - dot(delta, forward);
  const rise = Math.sqrt(SH ** 2 - travel ** 2);
  const lowKnee = add(ankle, add(mul(forward, travel), mul(Y, rise)));
  const height = rise + TH * Math.sin(slope);
  const bottom = Math.acos((TH ** 2 + SH ** 2 - height ** 2 - dot(delta, delta)) / (2 * TH * SH)) / DEG;
  const length = reach(TH, SH, top + (bottom - top) * u);
  const z = .005 + (back - .005) * u;
  const hip = [hipX, ankle[1] + Math.sqrt(length ** 2 - delta[0] ** 2 - z ** 2), z];
  const axis = nrm(sub(ankle, hip));
  const center = add(hip, mul(axis, (TH ** 2 - SH ** 2 + length ** 2) / (2 * length)));
  const alongFoot = nrm(cross(axis, lateral)), guide = nrm(sub(lowKnee, center));
  const steer = u * (2 - u);
  const knee = add(hip, add(mul(alongFoot, 1 - steer), mul(guide, steer)));

  const lean = 1 + 6 * u, hips = { up: Y, front: Z, rot: [[X, lean]] };
  const pelvis = sub(hip, rotV(sub(REST.hip('left'), REST.pelvis), X, lean));
  const shoulder = bodyX(pelvis, hips).shoulder('left');
  // Rotate the elbow plane with the arm, keeping the palms face to face.
  const a = (12 + 78 * u) * DEG;
  // Give both hands room beside the thighs when they hang down.
  const spread = .11 - .06 * u;
  const finger = nrm([spread, -Math.cos(a), Math.sin(a)]);
  const wrist = add(shoulder, mul(finger, reach(UA, FA, 170)));
  const elbow = add(shoulder, [.28, -Math.sin(a), -Math.cos(a)]);
  return { pelvis, lean, knee, wrist, finger, elbow };
}
const poses = down.map(sample);
const at = t => poses[Math.round(t * 30) % poses.length];
const mirrored = (g, key) => t => {
  const [x, y, z] = at(t)[key];
  return [g * x, y, z];
};
const feet = {}, hands = {};
for (const side of ['left', 'right']) {
  const g = sg(side);
  feet[side] = {
    mode: 'floor', at: [g * width, 0], heading: g * yaw, pitch: 0, lift: .00015,
    pole: mirrored(g, 'knee'),
  };
  hands[side] = {
    mode: 'free', frame: 'world', wrist: mirrored(g, 'wrist'), pole: mirrored(g, 'elbow'),
    finger: mirrored(g, 'finger'), normal: [-g, 0, 0], elbowTwist: -18 * g,
  };
}
const motion = build(duration, {
  pelvis: t => at(t).pelvis,
  hips: { up: Y, front: Z, rot: [[X, t => at(t).lean]] },
  chest: { waist: [] }, hands, feet,
  constraints: [], solve: { vars: [], reg: {} },
}, { down });
export default {
  ...source, id: 'h-horse-stance-r3', revisionOf: source.id,
  alignBendPlanes: true, breath: 0,
  timeline: { duration, tracks: motion.tracks },
  pose: { base: motion.base, deltas: motion.deltas },
  reviewed: false, releaseEligible: false,
};
