// Keep both band endpoints, the two row phases and both fixed shoe transforms.
// The pole directs the bent knee towards the second toe at squat depth.
// Roll both segments about their long axes to align the hinge in that plane.
import original, { probe } from './h-band-squat-to-row.js';
import { add, sub, mul, dot, cross, nrm, bodyX, midJoint, TH, SH, sg } from './_fb4a-body.mjs';
import { track, DEG, r4 } from './_home-armfix-r1.mjs';

const s = structuredClone(original);
s.id = 'h-band-squat-to-row-r2';
s.revisionOf = original.id;
const base = s.pose.base;
for (const side of ['left', 'right']) {
  const foot = base.feet[side], sign = sg(side);
  const phi = sign * 16 * DEG;
  foot.pole = add(foot.ankle, [Math.sin(phi), 0, Math.cos(phi)]);
  // Distribute rotation along the forearm without turning the fist or the band.
  base.hands[side].elbowTwist = -55 * sign;
  function rotation(t, key) {
    const pitch = +probe.lean(t).toFixed(3);
    const hips = { ...base.hips, rot: [[[1, 0, 0], pitch]] };
    const hip = bodyX(r4(probe.pel(t)), hips).hip(side);
    const knee = midJoint(hip, foot.ankle, TH, SH, foot.pole);
    const a = nrm(sub(knee, hip)), b = nrm(sub(foot.ankle, knee));
    const normal = nrm(cross(a, b)), v = key === 'thighTwist' ? a : b;
    const down = [0, -Math.cos(pitch * DEG), -Math.sin(pitch * DEG)];
    const lateral = sub([1, 0, 0], mul(add(down, v), v[0] / (1 + dot(down, v))));
    return Math.atan2(dot(cross(lateral, normal), v), dot(lateral, normal)) / DEG;
  }
  for (const key of ['thighTwist', 'kneeTwist']) {
    foot[key] = 0;
    s.timeline.tracks[side + key] = track(s.timeline.duration, t => rotation(t, key));
    s.pose.deltas[side + key] = { feet: { [side]: { [key]: 1 } } };
  }
}
export default s;
