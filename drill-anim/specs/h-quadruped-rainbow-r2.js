// Quadruped rainbow. Preserve the original 4 s sweep and the wide mat.
import old, { sOf } from './h-quadruped-rainbow.js';
import { support } from './_quad-support-r3.mjs';
import { build, DEG } from './_home-armfix-r1.mjs';
import { add, sub, mul, nrm, TH, SH, reach, midJoint, cross, dot } from './_fb4a-body.mjs';

const { base, body, leg, pitch } = support(.0568);
const left = leg('left');
left.ankle = [left.pole[0] - Math.sqrt(SH ** 2 - (.17605 - left.pole[1]) ** 2), .17605, left.pole[2]];
left.rot[0][1] = 78;

// The shoe marks the two taps. Set the first
// yaw from the V6 toe centre and keep the original 40 degree outer sweep.
const hip = body.hip('right'), radius = reach(TH, SH, 176);
const drop = t => 15.94 * (1 - Math.sin(Math.PI * sOf(t)));
const yaw = t => -5.505 + 45.505 * sOf(t);
const axis = [-Math.cos(pitch * DEG), -Math.sin(pitch * DEG), 0];
function point(t) {
  const r = drop(t) * DEG, a = yaw(t) * DEG;
  const ankle = add(hip, [
    -radius * Math.cos(r) * Math.cos(a), -radius * Math.sin(r), radius * Math.cos(r) * Math.sin(a),
  ]);
  const knee = midJoint(hip, ankle, TH, SH, add(hip, [0, -.8, 0]));
  // Keep thigh and shin on the same bend plane as the arc turns outward.
  const normal = [-Math.sin(a), 0, -Math.cos(a)];
  const turn = v => {
    const lateral = add([0, 0, -1], mul(add(axis, v), v[2] / (1 + dot(axis, v))));
    return Math.atan2(dot(cross(lateral, normal), v), dot(lateral, normal)) / DEG;
  };
  return { ankle, knee, thighTurn: turn(nrm(sub(knee, hip))), shinTurn: turn(nrm(sub(ankle, knee))) };
}
const right = {
  mode: 'free', frame: 'world', ankle: t => point(t).ankle, pole: t => point(t).knee,
  thighTwist: t => point(t).thighTurn, kneeTwist: t => point(t).shinTurn,
  rot: [[[1, 0, 0], t => 92 - drop(t)], [[0, 1, 0], t => 90 + yaw(t)]],
};
const g = build(8, { ...base, feet: { left, right } }, { sweep: sOf, hinge: () => -78 });
export default {
  ...old, id: 'h-quadruped-rainbow-r2', revisionOf: old.id,
  pose: { base: g.base, deltas: g.deltas }, timeline: { duration: 8, tracks: g.tracks },
  v6: { forefoot: { left: 'hinge' } }, reviewed: false, releaseEligible: false,
};
