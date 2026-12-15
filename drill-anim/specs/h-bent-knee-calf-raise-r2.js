// Preserve the original two bent-knee repetitions and 0.4 s pauses.
// Pivot about the V6 forefoot while holding hip-to-ankle reach constant.
import original from './h-bent-knee-calf-raise-lfx1.js';
import { TH, SH, REST, reach, sub, sg } from './_fb4a-body.mjs';

const s = structuredClone(original);
s.id = 'h-bent-knee-calf-raise-r2';
s.revisionOf = original.id;
s.fps = 30;
s.breath = 0;
const b = s.pose.base, d = s.pose.deltas, tracks = s.timeline.tracks;
const hip = sub(REST.hip('left'), REST.pelvis);
const length = reach(TH, SH, 139.65), halfWidth = .11;
b.hips.rot = [];
// Keep the existing palm targets in hip space, with a small clearance
// correction at the outer hip on the V6 surface.
for (const side of ['left', 'right']) {
  const shift = side === 'left' ? .0047 : -.0036;
  const key = side === 'left' ? 'lfxOffLx' : 'lfxOffRx';
  for (const row of tracks[key]) row[1] += shift;
  const x = sg(side) * halfWidth;
  b.feet[side] = {
    mode: 'free', frame: 'world', ankle: [x, 0, 0], pole: [x, .60, 1],
    rot: [[[1, 0, 0], 0]],
  };
}
for (const k of ['k3', 'k4', 'k5', 'k6', 'k7', 'k8', 'kn1y']) {
  delete d[k];
  delete tracks[k];
}
for (const k of ['height', 'depth', 'pitch', 'hinge']) tracks[k] = [];
for (const [i, [time, u, ease]] of tracks.up.entries()) {
  const angle = 30 * u, a = angle * Math.PI / 180;
  // Toe bind offsets and the small deformation of the plantar contact patch.
  const y = .0202 + .0640207653 * Math.cos(a) + .1457756 * Math.sin(a) + .00065 * u;
  const z = .1457756 * (1 - Math.cos(a)) + .0640207653 * Math.sin(a) + .00117 * u;
  // Move the upright torso over the forefoot. The knee angle follows
  // from the invariant hip-ankle distance, independent of heel height.
  const hipZ = .070 + .075 * u;
  const hipY = y + Math.sqrt(length ** 2 - (halfWidth - hip[0]) ** 2 - (hipZ - z) ** 2);
  tracks.k1[i][1] = hipY - hip[1];
  tracks.k2[i][1] = hipZ - hip[2];
  tracks.height.push([time, y, ease]);
  tracks.depth.push([time, z, ease]);
  tracks.pitch.push([time, angle, ease]);
  tracks.hinge.push([time, -angle, ease]);
}
const both = value => ({ feet: { left: value, right: structuredClone(value) } });
d.height = both({ ankle: [{}, 1] });
d.depth = both({ ankle: [{}, {}, 1] });
d.pitch = both({ rot: [[{}, 1]] });
s.v6 = { forefoot: { left: 'hinge', right: 'hinge' } };
s.reviewed = false;
s.releaseEligible = false;
export default s;
