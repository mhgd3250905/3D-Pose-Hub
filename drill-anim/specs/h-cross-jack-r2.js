// Four jumps per rep. The upper arm and the leading foot change sides
// while the limbs are apart, so the next crossing stays continuous.
import original from './h-cross-jack.js';
import { armDir, build, keys } from './_home-armfix-r1.mjs';
import { REST, sg, TH, SH, reach, midJoint, nrm, add, sub, mul, cross, dot, slerpV } from './_fb3h-body.mjs';

const duration = 6, beat = .75, rep = 4 * beat, liftOff = 7 / 30, contact = 14 / 30;
const rad = Math.PI / 180, x = [1, 0, 0], up = [0, 1, 0];
const spread = keys([[0, 0], [liftOff, 0], [contact, 1], [beat + liftOff, 1], [beat + contact, 0],
  [2 * beat + liftOff, 0], [2 * beat + contact, 1], [3 * beat + liftOff, 1], [3 * beat + contact, 0]], rep);
const arm = keys([[0, 0], [.08, 0], [contact + .08, 1], [beat, 1], [beat + contact + .08, 0],
  [2 * beat + .08, 0], [2 * beat + contact + .08, 1], [3 * beat, 1], [3 * beat + contact + .08, 0]], rep);
const front = (s, t) => (s === 'left') === (t % rep < .7 || t % rep >= 2.2);
const pitch = keys([[0, 0], [.09, 0], [liftOff, 14], [contact, 10], [.62, 0]], beat);
const knee = keys([[0, 152], [liftOff, 163], [.35, 160], [contact, 154], [.62, 142]], beat);
function clearance(t) {
  const u = t % beat - liftOff;
  return Math.max(0, .5 * 9.81 * u * (contact - liftOff - u));
}

// Both segments turn about the actual bending axis of this knee.
function turns(H, K, A, sign) {
  const upper = nrm(sub(K, H)), lower = nrm(sub(A, K));
  const axis = nrm(cross(upper, lower));
  const turn = (bone, bind) => {
    const from = nrm(bind);
    const v = cross(from, bone), w = cross(v, x);
    const ref = add(add(x, w), mul(cross(v, w), 1 / (1 + dot(from, bone))));
    return Math.atan2(dot(cross(ref, axis), bone), dot(ref, axis)) / rad;
  };
  return [turn(upper, [sign * .001029, -.999995, .002965]), turn(lower, [sign * .002093, -.998097, -.061633])];
}
const heading = 5;
function sample(t) {
  const w = spread(t), p = pitch(t), a = p * rad;
  // Roll around a stationary toe hinge. The small vertical correction
  // follows the deforming V6 toe pad.
  const roll = .1457756 * (1 - Math.cos(a)) + .0640208 * Math.sin(a);
  const fx = -.015 + .325 * w + roll * Math.sin(heading * rad);
  const fy = .02014 + .00048 * Math.sin(Math.PI * p / 62)
    + .0640208 * Math.cos(a) + .1457756 * Math.sin(a) + clearance(t);
  const fz = -.03 * (1 - w) + roll * Math.cos(heading * rad);
  // Keep the shoes staggered until the legs have moved apart.
  const stride = .152 * (1 - w ** 2);
  const y = fy + Math.sqrt(reach(TH, SH, knee(t)) ** 2 - (fx - .081543) ** 2 - stride ** 2);
  const origin = sub(REST.pelvis, REST.hip('left'));
  const pelvis = [0, y + origin[1], fz + origin[2]];
  function leg(s) {
    const sign = sg(s), lead = front(s, t);
    const A = [sign * fx, fy, fz + (lead ? stride : -stride)];
    const H = [sign * .081543, y, fz];
    // Make room between the thighs as the knees extend.
    const yaw = .15 + (1 - w) * ((lead ? .03 : .12) + .26 * (knee(t) - 142) / 25);
    const pole = add(mul(add(A, H), .5), [sign * yaw, 0, 1]);
    const K = midJoint(H, A, TH, SH, pole);
    return { A, K, twist: turns(H, K, A, sign) };
  }
  return { pelvis, left: leg('left'), right: leg('right') };
}

// Interpolate directions on the unit sphere so the hands do not accelerate
// through the centre of the swing. Leave space between the two forearms.
function direction(s, t) {
  const across = armDir(s, front(s, t) ? 88.5 : 65.5, -33);
  return slerpV(across, armDir(s, 9, 100), arm(t));
}
const hand = s => ({
  mode: 'free', frame: 'chest',
  wrist: t => add(REST.shoulder(s), mul(direction(s, t), .4839)),
  finger: t => direction(s, t), normal: [0, -1, 0],
  poleUp: t => [sg(s) * .3, .2 + .8 * arm(t), -.6 - .3 * arm(t)],
});
const cycle = Array.from({ length: 30 * duration }, (_, i) => sample(i / 30));
const at = t => cycle[Math.round(30 * t) % cycle.length];
const foot = s => ({
  mode: 'free', frame: 'world', ankle: t => at(t)[s].A, pole: t => at(t)[s].K,
  rot: [[x, pitch], [up, sg(s) * heading]],
  thighTwist: t => at(t)[s].twist[0], kneeTwist: t => at(t)[s].twist[1],
});
const motion = build(duration, {
  pelvis: t => at(t).pelvis, hips: { up, front: [0, 0, 1] },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [], solve: { vars: [], reg: {} },
}, { open: spread, tuck: t => -pitch(t) });
export default {
  ...original, id: 'h-cross-jack-r2', revisionOf: original.id,
  timeline: { duration, tracks: motion.tracks },
  pose: { base: motion.base, deltas: motion.deltas },
  v6: { forefoot: { left: 'tuck', right: 'tuck' } },
  qa: { ...original.qa, allowContact: [] },
};
