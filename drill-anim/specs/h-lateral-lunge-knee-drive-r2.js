// Step into a side lunge, drive the same knee forward, then lower the foot.
// The standing shoe never moves. Mirror the five-second sequence on the left.
import original from './h-lateral-lunge-knee-drive.js';
import { build } from '../lib/home-anim.mjs';
import { TH, SH, UA, FA, sg, reach, midJoint, bodyX, rotV, nrm, cross, dot, add, sub, mul, lerp, win } from './_fb4a-body.mjs';

const duration = 10, rad = Math.PI / 180;
const x = [1, 0, 0], up = [0, 1, 0], front = [0, 0, 1];
const hips = pitch => ({ up, front, rot: [[x, pitch]] });
const narrow = .09, wide = .69, ground = .08415;
const straight = reach(TH, SH, 172);

// Align both segment axes with the knee bend plane, including the extended leg.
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
  const i = Math.round(t * 30) % 150, sign = t < 5 ? -1 : 1;
  const step = win(i, 5, 29), load = win(i, 3, 49) * (1 - win(i, 64, 90));
  const rise = win(i, 69, 99);
  // A near-uniform extension with zero velocity at both ends.
  const u = Math.max(0, i - 129) / 20 - .5;
  const lower = .5 + 1.25 * u - 4 * u ** 5;
  const drive = rise * (1 - lower);
  // The planted hip determines the pelvis height from the support leg length.
  const middle = (wide - narrow) / 2;
  const tilt = 2 + 25 * load - drive;
  const h = hips(tilt);
  const origin = bodyX([0, 0, 0], h).hip('left');
  const dx = middle * step * (1 - rise) + (.48 - middle) * load - .08 * drive;
  const dz = -.18 * load - .03 * drive;
  const y = ground + Math.sqrt(straight ** 2 - (dx + narrow - origin[0]) ** 2 - dz ** 2);
  const pelvis = [sign * dx, y - origin[1], dz - origin[2]];
  const body = bodyX(pelvis, h);
  function pose(s) {
    const side = sg(s), lead = side === sign;
    const H = body.hip(s);
    let A = [side * narrow, ground, 0], pitch = 0;
    if (lead) {
      const from = [sign * lerp(narrow, wide, step), ground + .052 * Math.sin(Math.PI * step), 0];
      // At the top the thigh is horizontal and the heel trails the knee by 6 degrees.
      const target = add(H, [0, -SH * Math.cos(6 * rad), TH - SH * Math.sin(6 * rad)]);
      if (i <= 129) {
        A = lerp(from, target, rise);
        A[1] += .044 * Math.sin(Math.PI * rise);
      } else {
        A = lerp(target, A, lower);
        const length = reach(TH, SH, lerp(84, 172, lower));
        A[1] = H[1] - Math.sqrt(length ** 2 - (A[0] - H[0]) ** 2 - (A[2] - H[2]) ** 2);
      }
      pitch = -6 * drive;
    }
    // Guide the bent knee outward through touchdown and line it up with the toes.
    const guide = [lead ? sign * (.194 * load + .265 * Math.sin(Math.PI * load)) : 0, A[2] - H[2], H[1] - A[1]];
    return { ...leg(H, A, guide, tilt, side), pitch, S: body.shoulder(s) };
  }
  return { pelvis, tilt, work: Math.max(load, drive), left: pose('left'), right: pose('right') };
}

const cycle = Array.from({ length: 30 * duration }, (_, i) => sample(i / 30));
const at = t => cycle[Math.round(30 * t) % cycle.length];
const foot = s => ({
  mode: 'free', frame: 'world', ankle: t => at(t)[s].A,
  rot: [[x, t => at(t)[s].pitch]], pole: t => at(t)[s].K,
  thighTwist: t => at(t)[s].thigh, kneeTwist: t => at(t)[s].shin,
});
function hand(s) {
  const sign = sg(s), finger = nrm([sign * .07, 0, 1]);
  return {
    mode: 'free', frame: 'world', relax: 0, finger, normal: [0, -1, 0],
    wrist: t => add(at(t)[s].S, mul(finger, reach(UA, FA, 175))),
    pole: t => add(at(t)[s].S, [sign * .36, -.12, -.05]),
  };
}
const motion = build(duration, {
  pelvis: t => at(t).pelvis, hips: hips(t => at(t).tilt),
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [], solve: { vars: [], reg: {} },
}, { work: t => at(t).work });

export default {
  ...original, id: 'h-lateral-lunge-knee-drive-r2', revisionOf: original.id,
  timeline: { duration, tracks: motion.tracks },
  pose: { base: motion.base, deltas: motion.deltas },
};
