// Use the V6 skin contact points to settle both palms and avoid grazing
// the mat with the right kneecap during descent and return.
import original from './h-toe-squat-r2.js';
import { REST, SH, TH, sg, add, sub, mul, lerp, nrm, restToWorld } from './_fb4a-body.mjs';

const s = structuredClone(original);
s.id = 'h-toe-squat-r3';
const tracks = s.timeline.tracks;
const x = [1, 0, 0];
for (const [i, [, d]] of tracks.stretch.entries()) {
  const ky = .0553 - .0113 * d, hy = .420 - .120 * d;
  for (const [side, first, kp] of [['left', 5, 29], ['right', 17, 32]]) {
    const sign = sg(side);
    const ankle = s.pose.base.feet[side].ankle;
    const kz = ankle[2] + Math.sqrt(SH ** 2 - (ankle[1] - ky) ** 2);
    const knee = [ankle[0], ky, kz];
    const lateral = ankle[0] - REST.hip(side)[0];
    const hip = [REST.hip(side)[0], hy, kz - Math.sqrt(TH ** 2 - lateral ** 2 - (hy - ky) ** 2)];
    const hips = { up: [0,1,0], front: [0,0,1], rot: [[x, tracks.k3[i][1]]] };
    const set = (k, values) => values.forEach((v,j) => { tracks['k' + (k + j)][i][1] = +v.toFixed(7); });
    set(0, sub(hip, restToWorld(hips, sub(REST.hip(side), REST.pelvis))));
    set(kp, sub(mul(knee, 3), add(hip, ankle)));
    const finger = nrm(sub(knee, hip));
    const up = nrm([0, finger[2], -finger[1]]);
    const wr = add(add(lerp(hip, knee, .04 + .06 * d), mul(up, .1096 - .006 * d)), [sign * .068, 0, 0]);
    set(first, wr);
    set(first + 3, finger);
    set(first + 6, nrm([-sign * .38, -up[1], -up[2]]));
    set(first + 9, add(wr, [sign * .20, .16, -.30]));
  }
}
export default s;
