// Two slow left-leg calf raises. Keep the original wall and peak holds.
import old from './h-supported-single-leg-calf-kn1.js';
import { build, keys, DEG } from './_home-armfix-r1.mjs';
import { add, mul, nrm, TH, SH, UA, FA, reach, bodyX } from './_fb4a-body.mjs';

const lift = keys([[0, 0], [.4, 0], [2, 1], [2.3, 1], [3.7, 0]], 4);
const pitch = t => 30 * lift(t);
const hips = { up: [0, 1, 0], front: [0, 0, 1] };
const offset = bodyX([0, 0, 0], hips).hip('left');
const centreX = .127;

// Turn around the V6 forefoot joint. The toe section stays flat on the
// floor, so a rising heel does not slide the support point forward.
function support(t) {
  const p = pitch(t) * DEG, c = Math.cos(p), s = Math.sin(p);
  return [.12, .02056 + .0640207653 * c + .1457756 * s, .1457756 * (1 - c) + .0640207653 * s];
}

// Carry the hips forward over the ball of the foot, keeping them level
// and maintaining the same small bend in the left knee.
function pelvis(t) {
  const [x, y, z] = support(t), forward = .008 + .064 * lift(t);
  const h = Math.sqrt(reach(TH, SH, 174) ** 2 - (centreX + offset[0] - x) ** 2 - forward ** 2);
  return [centreX, y + h - offset[1], z + forward - offset[2]];
}
const left = {
  mode: 'free', frame: 'world', ankle: support, pole: t => add(support(t), [0, 0, 1]),
  rot: [[[1, 0, 0], pitch]],
};
const right = {
  mode: 'free', frame: 'world', ankle: t => add(pelvis(t), [-.175, -.696, -.245]),
  pole: t => add(pelvis(t), [-.175, -.696, .755]), rot: [[[1, 0, 0], 40]],
};

// The native left palm and fingers face the front surface at z = .46.
// The heel of the hand stays fixed while the elbow bends through the lift.
const onWall = {
  mode: 'free', frame: 'world', relax: 0,
  wrist: [.29, 1.40, .43188], finger: [0, 1, .066], normal: [-.18, 0, 1],
  pole: [.44, 1.08, .18], elbowTwist: 38,
};
const shoulder = t => bodyX(pelvis(t), hips).shoulder('right');
const dir = nrm([-.25, -1, .16]);
const relaxed = {
  mode: 'free', frame: 'world', relax: .5,
  wrist: t => add(shoulder(t), mul(dir, reach(UA, FA, 164))),
  pole: t => add(shoulder(t), [-.25, 0, -1]), finger: dir, normal: [1, 0, 0],
};

const g = build(8, {
  pelvis, hips, hands: { left: onWall, right: relaxed }, feet: { left, right },
  constraints: [], solve: { vars: [], reg: {} },
}, { work: lift, hinge: t => -pitch(t) });
export default {
  ...old, id: 'h-supported-single-leg-calf-r2', revisionOf: old.id, fps: 30, alignBendPlanes: true,
  modelProfile: 'training-human-v2plus',
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: 8, tracks: g.tracks }, pose: { base: g.base, deltas: g.deltas },
  v6: { forefoot: { left: 'hinge' } }, reviewed: false, releaseEligible: false,
};
