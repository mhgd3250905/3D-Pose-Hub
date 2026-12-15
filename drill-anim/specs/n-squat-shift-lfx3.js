// Stay low and shift left, then right. Keep the original 76 cm stance,
// 30 cm lateral travel and one-second pauses. Feet stay flat on the floor.
import old from './n-squat-shift-lfx2.js';
import { build, keys, sg } from './_home-armfix-r1.mjs';
import { add, sub, mul, dot, bodyX, rotV, TH, SH, UA, FA } from './_fb4a-body.mjs';

const shift = keys([[0, 0], [.3, 0], [1.8, 1], [2.8, 1], [4, 0], [4.3, 0], [5.8, -1], [6.8, -1]], 8);
const work = t => Math.abs(shift(t));
const x = [1, 0, 0], up = [0, 1, 0], front = [0, 0, 1];
const lean = t => 24 + 4 * work(t);
const hips = a => ({ up, front, rot: [[x, a]] });
const pelvis = t => [.15 * shift(t), .53 - .03 * work(t), -.111];
const body = t => bodyX(pelvis(t), hips(lean(t)));

function foot(side) {
  const sign = sg(side), toe = sign * 42;
  const ankle = [sign * .38, .0844, 0];
  const edge = rotV(x, up, toe), forward = rotV(front, up, toe);

  // The loaded knee tracks the forward line of its shoe. Move only the
  // lengthening knee slightly inward as the hips travel away from it.
  // Intersect the two leg segments in that vertical plane.
  function pole(t) {
    const offset = -sign * .061 * Math.max(0, -sign * shift(t));
    const base = add(ankle, mul(edge, offset));
    const h = sub(body(t).hip(side), base), y = h[1], z = dot(h, forward);
    const d = Math.hypot(y, z), r2 = SH ** 2 - offset ** 2;
    const u = (r2 + dot(h, h) - TH ** 2) / (2 * d);
    const v = Math.sqrt(r2 - u ** 2);
    return add(base, add(mul(up, (u * y - v * z) / d), mul(forward, (u * z + v * y) / d)));
  }
  return { mode: 'free', frame: 'world', ankle, rot: [[up, toe]], pole };
}

// Raise the joined palms to the chest. Keep elbows below the hands,
// leaving the wrists close enough for the V6 palm surfaces to meet.
function hand(side) {
  const sign = sg(side), elbowX = .17, wristX = .02935;
  const dx = elbowX - bodyX([0, 0, 0], hips(0)).shoulder('left')[0];
  const a = [sign * dx, -Math.sqrt(UA ** 2 - dx ** 2 - .13 ** 2), .13];
  const b = [sign * (wristX - elbowX), .14, Math.sqrt(FA ** 2 - (elbowX - wristX) ** 2 - .14 ** 2)];
  const elbow = t => add(body(t).shoulder(side), a);
  return {
    mode: 'free', frame: 'world', relax: 0, pole: elbow, wrist: t => add(elbow(t), b),
    finger: rotV(up, x, 26), normal: [-sign, 0, 0], elbowTwist: 5 * sign,
  };
}

const g = build(8, {
  pelvis, hips: hips(lean), feet: { left: foot('left'), right: foot('right') },
  hands: { left: hand('left'), right: hand('right') }, constraints: [], solve: { vars: [], reg: {} },
}, { shift: work });

export default {
  ...old, id: 'n-squat-shift-lfx3', revisionOf: old.id, alignBendPlanes: true,
  timeline: { duration: 8, tracks: g.tracks }, pose: { base: g.base, deltas: g.deltas },
  reviewed: false, releaseEligible: false,
};
