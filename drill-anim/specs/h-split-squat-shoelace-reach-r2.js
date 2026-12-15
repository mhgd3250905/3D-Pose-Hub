// The old knee guide followed the folding torso and swung under the hips.
// Hold the guide in front of the body. Turn the front foot slightly out to
// match the new bend plane. Preserve the back foot and both timed holds.
import original from './h-split-squat-shoelace-reach.js';
import { add, sub, mul, len, nrm, lerp, bodyX, sg, reach, UA, FA } from './_fb4a-body.mjs';

const spec = structuredClone(original);
spec.id = 'h-split-squat-shoelace-reach-r2';
const { right } = spec.pose.base.feet;
delete right.poleLow;
right.heading = -16;
right.pole = [-.735, .60, 1.20];
const tracks = spec.timeline.tracks;
const hangLength = .985 * reach(UA, FA, 172);

// Keep room for the front thigh on the inside of the fold.
function body(d) {
  const P = lerp([0, .88, .105], [-.006, .507, .05], d);
  const hp = 4 + 20 * d;
  const hips = { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], hp]] };
  const waist = [[[1, 0, 0], 66 * d], [[0, 0, 1], -17 * d], [[0, 1, 0], 7 * d]];
  return { P, hp, waist, b: bodyX(P, hips, waist) };
}

// Target the fingertips at the laces rather than moving the wrists down
// into the shoe. Interpolate arm length and direction separately.
const bottom = body(1);
const targets = { left: [-.103, .236, .48], right: [-.259, .233, .48] };
function arm(s, d, sh) {
  const sign = sg(s), end = sub(targets[s], bottom.b.shoulder(s));
  const hang = nrm([sign * .06, -1, .05]);
  const path = lerp(hang, nrm(end), d * d);
  if (s === 'right') {
    path[0] -= .21 * Math.sin(Math.PI * Math.min(1, d / .55)) ** 2;
    path[2] += .52 * Math.sin(Math.PI * d);
  }
  const length = lerp(hangLength, len(end), d * d);
  const wrist = add(sh, mul(nrm(path), length));
  const finger = nrm(lerp(hang, [-sign * .35, -.92, .23], d * d));
  const pole = add(sh, s === 'left' ? [.35, .1, -.25 + .1 * d] : [.04, .08, .35]);
  return [...wrist, ...finger, -sign, 0, 0, ...pole];
}

spec.pose.base.chest.waist.push([[0, 1, 0], 0]);
spec.pose.deltas.turn = { chest: { waist: [{}, {}, [{}, 1]] } };
tracks.turn = [];
for (const [i, [time, d, ease]] of tracks.down.entries()) {
  const { P, hp, waist, b } = body(d);
  const values = [...P, hp, waist[0][1], waist[1][1],
    ...arm('left', d, b.shoulder('left')), ...arm('right', d, b.shoulder('right'))];
  values.forEach((value, j) => { tracks['k' + j][i] = [time, value, ease]; });
  tracks.turn.push([time, waist[2][1], ease]);
}
export default spec;
