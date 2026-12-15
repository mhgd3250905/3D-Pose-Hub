// Two reps at the local training tempo: descend 1.5 s, hold 2.5 s, stand 1.5 s.
// At the bottom the hands stay together while the elbows press both knees out.
import original from './h-sumo-pry-vfix2.js';
import { build } from '../lib/home-anim.mjs';
import { REST, TH, SH, UA, FA, sg, add, sub, mul, len, nrm, dot, cross, lerp, win, bodyX, rotV, restToWorld, reach } from './_fb3h-body.mjs';

const x = [1, 0, 0], up = [0, 1, 0], front = [0, 0, 1];
const duration = 11;
const width = .233, toe = 29;
const hips = th => ({ up, front, rot: [[x, th]] });
const offset = sub([0, ...REST.hip('left').slice(1)], REST.pelvis);
const ankle = s => [sg(s) * width, .0844, 0];

function sample(i) {
  const u = win(i, 0, 45) * (1 - win(i, 120, 165));
  const press = win(i, 45, 62) * (1 - win(i, 103, 120));
  const z = lerp(-.067, -.109, u);
  const r = reach(TH, SH, lerp(165, 43, u));
  const center = [0, ankle('left')[1] + Math.sqrt(r * r - z * z - (width - REST.hip('left')[0]) ** 2), z];
  const th = lerp(4, 28, u), w = -5 * u;
  const h = hips(th), P = sub(center, restToWorld(h, offset));
  const body = bodyX(P, h, [[x, w]]);
  function pose(s) {
    const sign = sg(s), H = body.hip(s), A = ankle(s), dist = len(sub(A, H));
    const axis = nrm(sub(A, H)), d = (TH * TH - SH * SH + dist * dist) / (2 * dist);
    // Resolve the knee on the hip/ankle IK circle. Let it track the toe
    // line under load and soften the lateral constraint near extension.
    const edge = rotV(x, up, toe * sign), radius = Math.sqrt(TH * TH - d * d);
    const across = nrm(sub(edge, mul(axis, dot(edge, axis))));
    const outward = dot(edge, axis) * (dist - d) + sign * .012 * press;
    const c = outward / (radius * dot(edge, across)) * (.5 + .5 * win(u, 0, .25));
    const guide = add(mul(across, c), mul(cross(axis, across), Math.sqrt(1 - c * c)));
    const K = add(add(H, mul(axis, d)), mul(guide, radius));

    // Solve elbow height and wrist depth from the two segment lengths.
    // Wrist half-spacing is set by the inner surfaces of the V6 palms.
    const S = body.shoulder(s), elbowX = lerp(.216, .223, u) + .010 * press;
    const elbowZ = lerp(S[2] + .12, .156, u);
    const E = [sign * elbowX, S[1] - Math.sqrt(UA ** 2 - (S[0] - sign * elbowX) ** 2 - (elbowZ - S[2]) ** 2), elbowZ];
    const dy = lerp(.09, .065, u);
    const W = [sign * .0295, E[1] + dy, E[2] + Math.sqrt(FA ** 2 - (elbowX - .0295) ** 2 - dy ** 2)];
    return { K, E, W };
  }
  return { u, press, th, w, P, left: pose('left'), right: pose('right') };
}

const cycle = Array.from({ length: 165 }, (_, i) => sample(i));
const at = t => cycle[Math.round(t * 30) % cycle.length];
const foot = s => ({
  mode: 'free', frame: 'world', ankle: ankle(s),
  rot: [[up, sg(s) * toe]], pole: t => at(t)[s].K,
});
const hand = s => ({
  mode: 'free', frame: 'world', relax: 0,
  wrist: t => at(t)[s].W, pole: t => at(t)[s].E,
  finger: rotV(up, x, 31), normal: [-sg(s), 0, 0],
});
const motion = build(duration, {
  pelvis: t => at(t).P, hips: hips(t => at(t).th),
  chest: { waist: [[x, t => at(t).w]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [], solve: { vars: [], reg: {} },
}, { down: t => at(t).u, pry: t => at(t).press });

// The earlier relaxed, spread hands are incompatible with prayer contact.
const { v5r2: relaxedHands, ...base } = original;
export default {
  ...base, id: 'h-sumo-pry-r3', revisionOf: original.id,
  alignBendPlanes: true, breath: 0, props: [],
  v5: { headFlexDeg: -5, segmentedSpine: true, segmentedSpineAnchor: 'chest' },
  timeline: { duration, tracks: motion.tracks },
  pose: { base: motion.base, deltas: motion.deltas },
  keyFrames: [0, .75, 1.5, 2.75, 4.75], stillAt: 2.75,
};
