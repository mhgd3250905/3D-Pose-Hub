// The old stretch tucked the pelvis but never brought the held foot
// forward. Keep the same end pose and the rigid left hand-to-instep grip.
// Move the ankle on a shin-length arc and advance the hip by 20 mm.
import prior from './h-half-kneeling-quad-stretch-lfx2.js';
import { rot } from '../lib/ss-geo.mjs';

const spec = structuredClone(prior);
spec.id = 'h-half-kneeling-quad-stretch-lfx3';
spec.revisionOf = prior.id;
spec.props[0].size = [.61, 1.24, .006];
const { tracks } = spec.timeline;
const original = prior.timeline.tracks;
const read = (n, i) => [0, 1, 2].map(j => original['k' + (n + j)][i][1]);
const add = (a, b) => a.map((x, i) => x + b[i]);
const sub = (a, b) => a.map((x, i) => x - b[i]);
const deg = Math.PI / 180;
const shin = Math.sqrt(.416772719 ** 2 - .003 ** 2);
const x = [1, 0, 0];
for (const [i, [, p]] of tracks.open.entries()) {
  const u = 1 - p;
  // V5 contact height varies with the angle of the folded knee.
  const kneeY = .01665 + .00145 * u;
  const z = .015 + .020 * p;
  const hip = [.081543, kneeY + Math.sqrt(.409739814 ** 2 - (.081543 - .087) ** 2 - (z + .04) ** 2), z];
  const tilt = -6 * p;
  const pelvis = sub(hip, rot([.081543, -.0475906, -.0045312], x, tilt));
  const phi = (18 + 7.6 * u) * deg;
  const ankle = [.09, kneeY + shin * Math.cos(phi), -.04 - shin * Math.sin(phi)];
  const swivel = v => rot(v, x, -2 * u);
  const wrist = add(ankle, swivel(sub(read(6, i), read(18, i))));
  const guide = [.31 * u + .48815 * p, .84 * u + .83054 * p, -.52 * u - .39066 * p];
  // Start square so the V5 spine is stable at the loop seam.
  const values = [...pelvis, tilt, 4 * p, 8 * p, ...wrist, ...swivel(read(9, i)),
    ...swivel(read(12, i)), ...guide, ...ankle, 200 - 2 * u];
  values.forEach((value, k) => { tracks['k' + k][i][1] = value; });
}
export default spec;
