// The shipped lfx1 revision wraps kn1 with both fixed dumbbell grips.
import base from './h-db-rdl-kn1.js';
import { rot } from '../lib/ss-geo.mjs';

const spec = structuredClone(base);
spec.id = 'h-db-rdl-vision1';
spec.revisionOf = 'h-db-rdl-lfx1';
spec.v5 = { ...spec.v5, hubGraspHands: ['left', 'right'] };

// World-space wrist corrections (millimetres), measured against the front
// surface of the trousers and both real fixed dumbbell assemblies. The same
// path is traversed in reverse on the way up.
const path = [
  [0.0, 5.07, 14.79],
  [0.030154, 1.89, 1.96],
  [0.178606, -6.07, -58.14],
  [0.32899, -11.19, -115.99],
  [0.5, -11.5, -176.28],
  [0.67101, -6.22, -224.87],
  [0.821394, -4.1, -253.42],
  [0.933013, -7.39, -262.23],
  [1.0, -9.16, -268.36],
];
const xAxis = [1, 0, 0];
const restPelvis = [0, 0.9633287, 0.0082285];
const tracks = spec.timeline.tracks;
const read = (keys, i) => keys.map(key => tracks[key][i][1]);
const write = (keys, i, value) => keys.forEach((key, a) => { tracks[key][i][1] = value[a]; });
for (let i = 0; i < tracks.hinge.length; i++) {
  const hinge = tracks.hinge[i][1];
  const next = Math.max(1, path.findIndex(row => row[0] >= hinge));
  const [a, b] = path.slice(next - 1, next + 1);
  const t = (hinge - a[0]) / (b[0] - a[0]);
  const dy = (a[1] + t * (b[1] - a[1])) / 1000;
  const dz = (a[2] + t * (b[2] - a[2])) / 1000;
  const originalPitch = tracks.k3[i][1];
  const pitch = originalPitch + 6 * hinge;
  tracks.k3[i][1] = pitch;
  for (const startKey of [4, 16]) {
    const keys = offset => [0, 1, 2].map(n => 'k' + (startKey + offset + n));
    const wristKeys = keys(0);
    const wrist = read(wristKeys, i).map((v, a) => v - restPelvis[a]);
    const world = rot(wrist, xAxis, originalPitch);
    world[1] += dy;
    world[2] += dz;
    write(wristKeys, i, rot(world, xAxis, -pitch).map((v, a) => v + restPelvis[a]));
    // At the bottom, lower the inner plate three degrees. This puts its
    // closest face against the front of the shin below the kneecap.
    for (const offset of [3, 6]) {
      const axes = keys(offset);
      const worldAxis = rot(read(axes, i), xAxis, originalPitch);
      const tilt = (startKey === 4 ? 3 : -3) * hinge ** 2;
      const adjusted = rot(worldAxis, [0, 0, 1], tilt);
      write(axes, i, rot(adjusted, xAxis, -pitch));
    }
  }
}
export default spec;
