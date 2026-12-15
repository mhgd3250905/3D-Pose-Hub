// Two four-second cycles with a one-second rise, half-second pause
// and a slower return. The left palm stays put while the elbow yields.
import original from './h-db-supported-calf-raise-lfx1.js';
import { build, keys } from '../lib/home-anim.mjs';
import { TH, SH, UA, FA, reach, add, midJoint, bodyX } from './_fb4a-body.mjs';

const duration = 8, rad = Math.PI / 180;
const work = keys([[0, 0], [.50, 0], [1.50, 1], [2.0, 1], [3.50, 0]], 4);
const axes = { up: [0, 1, 0], front: [0, 0, 1] };
const leg = reach(TH, SH, 174.5), arm = reach(UA, FA, 174);
const pad = .00008;
const wall = [.24, 1.32, .4301];
const grip = ([x, y, z]) => [-y, x, z];
const finger = grip([-.98253144, .05483374, .17783482]);
const normal = grip([-.06068526, -.99777448, -.02762938]);
const offset = grip(original.props[2].offset);

function sample(t) {
  const u = work(t), a = 24 * u * rad;
  // Roll the rigid V5 sole from heel to toe. The support envelope is
  // measured at the V5 heel, forefoot and shoe tip relative to the ankle.
  const y = pad + Math.max(.084021, .08381 * Math.cos(a) + .2137 * Math.sin(a),
    .08186 * Math.cos(a) + .22614 * Math.sin(a));
  const z = .2261355 * (1 - Math.cos(a)) + .0818124 * Math.sin(a);
  const hipZ = .001468 + z + .117 * u;
  const hipY = y + Math.sqrt(leg ** 2 - (.12 - .081543) ** 2 - (hipZ - z) ** 2);
  const pelvis = [0, hipY + .04759, hipZ + .004532];
  const body = bodyX(pelvis, axes);
  const L = body.shoulder('left'), R = body.shoulder('right');
  const leftPole = add(L, [.24, -.42, -.03]);
  // Keep the weight beside the right thigh, with the handle horizontal.
  const dx = -.060 - offset[0], dz = .020 - offset[2];
  const wrist = add(R, [dx, -Math.sqrt(arm ** 2 - dx ** 2 - dz ** 2), dz]);
  const rightPole = add(R, [-.14, -.2, -.40]);
  const A = [.12, y, z], H = body.hip('left');
  const K = midJoint(H, A, TH, SH, add(H, [0, 0, 1]));
  return { pelvis, z, leftPole, wrist, rightPole, K };
}
const cycle = Array.from({ length: duration * 30 }, (_, i) => sample(i / 30));
const at = t => cycle[Math.round(t * 30) % cycle.length];
const foot = sign => ({
  mode: 'floor', at: t => [sign * .12, at(t).z], heading: 0,
  pitch: t => 24 * work(t), lift: pad,
  pole: t => { const [x, y, z] = at(t).K; return [sign * x, y, z]; },
});
const motion = build(duration, {
  pelvis: t => at(t).pelvis, hips: axes,
  hands: {
    left: { mode: 'free', frame: 'world', wrist: wall, finger: axes.up,
      normal: axes.front, pole: t => at(t).leftPole },
    right: { mode: 'free', frame: 'world', relax: 0, wrist: t => at(t).wrist,
      finger, normal, pole: t => at(t).rightPole },
  },
  feet: { left: foot(1), right: foot(-1) },
  constraints: [], solve: { vars: [], reg: {} },
}, { work });
export default {
  ...original, id: 'h-db-supported-calf-raise-r2', revisionOf: original.id, fps: 30,
  timeline: { duration, tracks: motion.tracks },
  pose: { base: motion.base, deltas: motion.deltas },
};
