// Keep both V5 hooks on the toe boxes through the two six-second cycles.
// Body forward is +X, body left is -Z. Shoe coordinates use local +Z forward.
import original, { uOf } from './h-squat-to-stand.js';
import { build } from '../lib/home-anim.mjs';
import { REST, TH, SH, UA, FA, sg, add, sub, mul, len, nrm, dot, cross, lerp, bisect, bodyX, rotV, restToWorld, reach, midJoint } from './_fb3h-body.mjs';

const up = [0, 1, 0], side = [0, 0, 1], front = [1, 0, 0];
const rad = Math.PI / 180, duration = 12;
const width = .238, toe = 36;
const hips = th => ({ up, front, rot: [[side, -th]] });
const offset = sub([0, ...REST.hip('left').slice(1)], REST.pelvis);
const ankle = s => [0, .0844, -sg(s) * width];
const foot = (s, p) => rotV(p, up, 90 + sg(s) * toe);
const wrist = s => add(ankle(s), foot(s, [-sg(s) * .086, .062, .172]));

function sample(u) {
  const x = lerp(-.155, -.065, u);
  const r = reach(TH, SH, lerp(158, 36, u));
  const center = [x, ankle('left')[1] + Math.sqrt(r * r - x * x - (width - REST.hip('left')[0]) ** 2), 0];
  // Let the spine unfold as the hips descend. Solve the pitch at the
  // shoulder with both hands constrained, keeping the elbows bent.
  const w = lerp(56, 16, u ** 3);
  function body(th) {
    const p = th - 24 * u, h = hips(p), P = sub(center, restToWorld(h, offset));
    const low = bodyX(P, h), high = bodyX(P, hips(th), [[side, -w]]);
    return { th, w, p, P, X: { hip: low.hip, shoulder: high.shoulder } };
  }
  const arm = reach(UA, FA, lerp(161, 141, u));
  const state = body(bisect(th => len(sub(body(th).X.shoulder('left'), wrist('left'))) - arm, -10, 123));
  // Intersect the hip/ankle IK circle with the shoe's sagittal plane.
  // Allow five millimetres of outward pressure at the bottom.
  function pose(s) {
    const H = state.X.hip(s), A = ankle(s), dist = len(sub(A, H));
    const axis = nrm(sub(A, H)), d = (TH * TH - SH * SH + dist * dist) / (2 * dist);
    const edge = foot(s, front), radius = Math.sqrt(TH * TH - d * d);
    const across = nrm(sub(edge, mul(axis, dot(edge, axis))));
    const c = (dot(edge, axis) * (dist - d) + sg(s) * .005 * u) / (radius * dot(edge, across));
    const guide = add(mul(across, c), mul(cross(axis, across), Math.sqrt(1 - c * c)));
    const K = add(add(H, mul(axis, d)), mul(guide, radius));
    const S = state.X.shoulder(s), W = wrist(s);
    const angle = lerp(8, 55, u) * rad;
    const E = midJoint(S, W, UA, FA, add(S, [-Math.cos(angle), 0, sg(s) * Math.sin(angle)]));
    return { K, E };
  }
  return { th: state.th, p: state.p, P: state.P, w, left: pose('left'), right: pose('right') };
}

const cycle = Array.from({ length: 180 }, (_, i) => sample(uOf(i / 30)));
const at = t => cycle[Math.round(t * 30) % cycle.length];
const feet = s => ({
  mode: 'free', frame: 'world', ankle: ankle(s),
  rot: [[up, 90 + sg(s) * toe]], pole: t => at(t)[s].K,
});
const hands = s => ({
  mode: 'free', frame: 'world', relax: 0, wrist: wrist(s),
  finger: rotV(rotV(side, front, 35), up, 90 + sg(s) * (toe + 24)),
  normal: [0, -1, 0], pole: t => at(t)[s].E,
});
const motion = build(duration, {
  pelvis: t => at(t).P, hips: { up, front, rot: [[side, t => -at(t).p]] },
  chest: { body: [[side, t => at(t).p - at(t).th]], waist: [[side, t => -at(t).w]] },
  hands: { left: hands('left'), right: hands('right') },
  feet: { left: feet('left'), right: feet('right') },
  constraints: [], solve: { vars: [], reg: {} },
}, { squat: uOf });

export default {
  ...original, id: 'h-squat-to-stand-r2', revisionOf: original.id,
  alignBendPlanes: true, breath: 0,
  v5: { segmentedSpine: true, segmentedSpineAnchor: 'chest' },
  timeline: { duration, tracks: motion.tracks },
  pose: { base: motion.base, deltas: motion.deltas },
};
