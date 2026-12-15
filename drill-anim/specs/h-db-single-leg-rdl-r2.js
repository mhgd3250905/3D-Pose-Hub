// Left-foot stance, right-hand dumbbell. Keep the original six-second
// demonstration and the independent controls for the two V5 hands.
import original from './h-db-single-leg-rdl.js';
import { build } from '../lib/home-anim.mjs';
import { TH, SH, UA, FA, ez, bodyX, reach, midJoint, add, sub, mul, nrm, cross, dot, rotV } from './_fb4a-body.mjs';

const duration = 6, rad = Math.PI / 180;
const x = [1, 0, 0], up = [0, 1, 0], front = [0, 0, 1];
const hips = lean => ({ up, front, rot: [[x, lean]] });
const hinge = t => ez((t - .30) / 1.90) - ez((t - 2.85) / 1.90);
const stance = [.085, .084021, 0];
const supportSpan = reach(TH, SH, 160), rearSpan = reach(TH, SH, 175);
const armSpan = reach(UA, FA, 174);

// The knee pole is a world-space point. It must stay in front of the
// supporting leg as the pelvis tips, including at the deepest hinge.
function leg(H, A, guide, lean, sign) {
  const K = midJoint(H, A, TH, SH, add(H, guide));
  const upper = nrm(sub(K, H)), lower = nrm(sub(A, K));
  const axis = nrm(cross(upper, lower));
  function turn(bone, bind) {
    const from = rotV(nrm(bind), x, lean);
    const v = cross(from, bone), w = cross(v, x);
    const ref = add(add(x, w), mul(cross(v, w), 1 / (1 + dot(from, bone))));
    return Math.atan2(dot(cross(ref, axis), bone), dot(ref, axis)) / rad;
  }
  return { A, K, thigh: turn(upper, [sign * .001029, -.999995, .002965]),
    shin: turn(lower, [sign * .002093, -.998097, -.061633]) };
}
function sample(t) {
  const h = hinge(t), lean = 10 + 76 * h;
  const pose = hips(lean), hx = .16, hz = .015 - .15 * h;
  const hy = stance[1] + Math.sqrt(supportSpan ** 2 - (hx - stance[0]) ** 2 - hz ** 2);
  const H = [hx, hy, hz];
  const pelvis = sub(H, bodyX([0, 0, 0], pose).hip('left'));
  const body = bodyX(pelvis, pose);
  const left = leg(H, stance, [.066, 0, 1], lean, 1);
  // Keep the raised foot clear of the floor at the start. The free leg
  // joins the line of the trunk as the ankle reaches a neutral angle.
  const start = (1 - h) ** 2;
  const lift = lean + 11 * start;
  const rearHip = body.hip('right');
  const rearAnkle = add(rearHip, rotV([0, -rearSpan, 0], x, lift));
  const right = leg(rearHip, rearAnkle, rotV(front, x, lift), lean, -1);
  const foot = lift + 2.5 - 20 * start;

  const S = body.shoulder('right'), L = body.shoulder('left');
  const wrist = add(S, [-off[0], -Math.sqrt(armSpan ** 2 - off[0] ** 2 - off[2] ** 2), -off[2]]);
  const hang = { W: wrist, pole: add(S, [-.06, -.2, -.4]) };
  const free = nrm([.38 + .20 * h, -.90, -.10 - .10 * h]);
  const balance = { W: add(L, mul(free, armSpan)), pole: add(L, [.22, -.2, -.4]),
    finger: free, normal: nrm([-.85, -.35, .1]) };
  return { lean, pelvis, left, right, foot, hang, balance };
}
// Rotate the right hand so local Z, the dumbbell axis, lies across
// the body. The grip centre, not the wrist, hangs beneath the shoulder.
const grip = ([a, b, c]) => rotV([c, a, b], up, -18);
const off = grip(original.props[0].offset);
const finger = grip([-.98253144, .05483374, .17783482]);
const normal = grip([-.06068526, -.99777448, -.02762938]);

const cycle = Array.from({ length: duration * 30 }, (_, i) => sample(i / 30));
const at = t => cycle[Math.round(t * 30) % cycle.length];
const foot = s => ({
  pole: t => at(t)[s].K,
  thighTwist: t => at(t)[s].thigh, kneeTwist: t => at(t)[s].shin,
});
const motion = build(duration, {
  pelvis: t => at(t).pelvis, hips: hips(t => at(t).lean),
  hands: {
    left: {
      mode: 'free', frame: 'world', relax: .4,
      wrist: t => at(t).balance.W, pole: t => at(t).balance.pole,
      finger: t => at(t).balance.finger, normal: t => at(t).balance.normal,
      upperArmTwist: t => -28 * hinge(t), elbowTwist: t => -53 * hinge(t),
    },
    right: {
      mode: 'free', frame: 'world', relax: 0, finger, normal,
      wrist: t => at(t).hang.W, pole: t => at(t).hang.pole,
      upperArmTwist: t => -18 * (1 - hinge(t)), elbowTwist: t => -34 * (1 - hinge(t)),
    },
  },
  feet: {
    left: { ...foot('left'), mode: 'floor', at: [stance[0], stance[2]], heading: 4, pitch: 0 },
    right: { ...foot('right'), mode: 'free', frame: 'world',
      ankle: t => at(t).right.A, rot: [[x, t => at(t).foot]] },
  },
  constraints: [], solve: { vars: [], reg: {} },
}, { hinge });

export default {
  ...original, id: 'h-db-single-leg-rdl-r2', revisionOf: original.id,
  timeline: { duration, tracks: motion.tracks },
  pose: { base: motion.base, deltas: motion.deltas },
};
