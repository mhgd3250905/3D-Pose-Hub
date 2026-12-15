// Lower once, hold a wide squat through two heel raises and then stand.
// The original heel track retains both one-second pauses.
import source from './h-sumo-squat-calf-raise.js';
import { build, DEG, keys } from './_home-armfix-r1.mjs';
import { REST, TH, SH, UA, FA, sg, add, sub, mul, nrm, len, dot, cross, rotV, reach, bodyX, lerp, win } from './_fb4a-body.mjs';

const { duration, tracks: { heel } } = source.timeline;
const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1];
const width = .34, yaw = 45, back = -.04, slope = 5 * DEG;
const depth = keys([[0, 0], [.4, 0], [2, 1], [9, 1], [10.6, 0]], duration);
const hipX = REST.hip('left')[0], floor = .08417;
const front = rotV(Z, Y, yaw), lateral = rotV(X, Y, yaw);
const delta = [width - hipX, 0, -back];
// Start five degrees above horizontal, allowing the knees to rise as
// the heels lift without making the trunk bob up and down.
const travel = Math.sqrt((TH * Math.cos(slope)) ** 2 - dot(delta, lateral) ** 2) - dot(delta, front);
const rise = Math.sqrt(SH ** 2 - travel ** 2), low = rise + TH * Math.sin(slope);
const bent = Math.acos((TH ** 2 + SH ** 2 - low ** 2 - dot(delta, delta)) / (2 * TH * SH)) / DEG;

function sample(i, u) {
  const d = depth(i / 30), tilt = 2 + 15 * d, z = lerp(.005, back, d);
  const reachAtDepth = reach(TH, SH, lerp(171, bent, d));
  const height = floor + Math.sqrt(reachAtDepth ** 2 - delta[0] ** 2 - z ** 2);
  const hip = [hipX, height, z];
  const pelvis = sub(hip, rotV(sub(REST.hip('left'), REST.pelvis), X, tilt));
  const shoulder = bodyX(pelvis, { up: Y, front: Z, rot: [[X, tilt]] }).shoulder('left');
  // Offset the ankle so the V6 toe joint stays above the same point.
  // Compensate the heel rotation in the forefoot hinge.
  const pitch = 26 * u, a = pitch * DEG;
  const roll = .1457756 * (1 - Math.cos(a)) + .0640208 * Math.sin(a);
  const pad = .02015 + .00048 * Math.sin(Math.PI * pitch / 62);
  const y = pad + .1457756 * Math.sin(a) + .0640208 * Math.cos(a);
  const ankle = add([width, y, 0], mul(front, roll));
  // Intersect the knee circle with the shoe centre plane at depth.
  // Let the legs straighten naturally as the wide stance comes upright.
  const leg = sub(ankle, hip), L = len(leg), axis = nrm(leg);
  const center = (TH ** 2 - SH ** 2 + L ** 2) / (2 * L);
  const radius = Math.sqrt(TH ** 2 - center ** 2);
  const across = nrm(sub(lateral, mul(axis, dot(axis, lateral))));
  const guide = nrm(cross(axis, across));
  const k = dot(lateral, leg) * (1 - center / L) / (radius * dot(lateral, across));
  const c = k * win(d, .06, .84);
  const pole = add(hip, add(mul(guide, Math.sqrt(1 - c * c)), mul(across, c)));
  const swing = (12 + 78 * d) * DEG;
  const finger = nrm([.11 - .06 * d, -Math.cos(swing), Math.sin(swing)]);
  const wrist = add(shoulder, mul(finger, reach(UA, FA, 171)));
  const elbow = add(shoulder, [.28, -Math.sin(swing), -Math.cos(swing)]);
  return { pelvis, tilt, wrist, elbow, finger, ankle, pitch, pole };
}

const poses = heel.map(([, u], i) => sample(i, u));
const at = t => poses[Math.round(t * 30) % poses.length];
const hands = {}, feet = {};
for (const side of ['left', 'right']) {
  const g = sg(side);
  const mirror = key => t => {
    const [x, y, z] = at(t)[key];
    return [g * x, y, z];
  };
  hands[side] = {
    mode: 'free', frame: 'world', relax: 0,
    wrist: mirror('wrist'), pole: mirror('elbow'),
    finger: mirror('finger'), normal: [-g, 0, 0], elbowTwist: -20 * g,
  };
  feet[side] = {
    mode: 'free', frame: 'world', ankle: mirror('ankle'), pole: mirror('pole'),
    rot: [[X, t => at(t).pitch], [Y, g * yaw]],
  };
}
const motion = build(duration, {
  pelvis: t => at(t).pelvis, hips: { up: Y, front: Z, rot: [[X, t => at(t).tilt]] },
  chest: { waist: [] }, hands, feet,
  constraints: [], solve: { vars: [], reg: {} },
}, { heel, hinge: t => -at(t).pitch });
export default {
  ...source, id: 'h-sumo-squat-calf-raise-r2', revisionOf: source.id,
  alignBendPlanes: true, breath: 0,
  timeline: { duration, tracks: motion.tracks },
  pose: { base: motion.base, deltas: motion.deltas },
  v6: { forefoot: { left: 'hinge', right: 'hinge' } },
  reviewed: false, releaseEligible: false,
};
