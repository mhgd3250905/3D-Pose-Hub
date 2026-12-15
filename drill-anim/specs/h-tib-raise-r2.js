// Keep the two original toe-lift pulses and their longer eccentric return.
// V6: both the pelvis and shoulder blades stay at the wall, the rounded
// heels roll in place and the knee angle stays just short of lockout.
import source from './h-tib-raise-kn1.js';
import { build, DEG } from './_home-armfix-r1.mjs';
import { TH, SH, UA, FA, sg, add, sub, mul, reach, rotV, nrm, bodyX } from './_fb4a-body.mjs';

const { duration, tracks: { up } } = source.timeline;
const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1];
const hips = { up: Y, front: Z, rot: [[X, -.08]] };
const offset = bodyX([0, 0, 0], hips).hip('left');
const back = source.props[0].at[2] + .11065;
const heading = 2, heel = [0, -.0824, -.0456];
// Support points of the V6 heel, in local coordinates.
const edge = [[.084021, .03972], [.08381, .04350], [.08349, .04487], [.08181, .04697]];
function sample(u) {
  const pitch = -28 * u, p = -pitch * DEG;
  const y = .00028 + Math.max(...edge.map(([a,b]) => a * Math.cos(p) + b * Math.sin(p)));
  const roll = rotV(sub(heel, rotV(heel, X, pitch)), Y, heading);
  const ankle = [.1 + roll[0], y, .30 + roll[2]];
  const height = Math.sqrt(reach(TH, SH, 175) ** 2 - (ankle[0] - offset[0]) ** 2
                         - (ankle[2] - back - offset[2]) ** 2);
  return { ankle, pitch, pelvis: [0, y + height - offset[1], back] };
}

const frames = up.map(([, u]) => sample(u));
const at = t => frames[Math.round(t * 30) % frames.length];
const hands = {}, feet = {};
for (const s of ['left', 'right']) {
  const g = sg(s);
  const forward = rotV(Z, Y, g * heading);
  const ankle = t => {
    const [x, y, z] = at(t).ankle;
    return [g * x, y, z];
  };
  feet[s] = { mode: 'free', frame: 'world', ankle, pole: t => add(ankle(t), forward),
    rot: [[X, t => at(t).pitch], [Y, g * heading]] };
  const shoulder = t => bodyX(at(t).pelvis, hips).shoulder(s);
  const finger = nrm([g * .16, -1, .12]);
  hands[s] = {
    mode: 'free', frame: 'world', relax: 0,
    wrist: t => add(shoulder(t), mul(finger, reach(UA, FA, 166))),
    finger, normal: [-g, 0, 0], pole: t => add(shoulder(t), [g * .18, 0, -1]),
  };
}
const motion = build(duration, {
  pelvis: t => at(t).pelvis, hips, hands, feet,
  constraints: [], solve: { vars: [], reg: {} },
}, { up });
export default {
  ...source, id: 'h-tib-raise-r2', revisionOf: source.id, fps: 30,
  modelProfile: 'training-human-v2plus', alignBendPlanes: true, breath: 0,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration, tracks: motion.tracks }, pose: { base: motion.base, deltas: motion.deltas },
  reviewed: false, releaseEligible: false,
};
