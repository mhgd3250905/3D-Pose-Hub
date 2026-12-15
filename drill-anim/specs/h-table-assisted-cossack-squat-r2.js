// Cossack with both palms on the original 81 cm table. Start on the
// right and come back to centre before switching sides.
import original from './h-table-assisted-cossack-squat.js';
import { build } from '../lib/home-anim.mjs';
import { TH, SH, sg, add, sub, mul, len, nrm, dot, cross, lerp, win, bodyX, rotV, reach } from './_fb3h-body.mjs';

const x = [1, 0, 0], up = [0, 1, 0], front = [0, 0, 1];
const rad = Math.PI / 180, duration = 8;
const width = .458, toe = 32;

// The rounded V6 heel envelope and pivot are shared with adductors-A-lfx3.
const heel = [0, -.0824, -.0456];
const edge = [[.084021, .03972], [.08381, .04350], [.08349, .04487], [.08181, .04697], [.08087, .04739]];
function shoe(s, lift) {
  const sign = sg(s), pitch = -64 * lift, yaw = sign * (toe + 45 * lift);
  const rolled = rotV(rotV(heel, x, pitch), up, yaw);
  const pivot = sub(rotV(heel, up, sign * toe), rolled);
  const p = -pitch * rad;
  const y = .00026 + Math.max(...edge.map(([a, b]) => a * Math.cos(p) + b * Math.sin(p)));
  return { ankle: [sign * width + pivot[0], y, pivot[2]], yaw, pitch };
}

function sample(frame) {
  const i = frame % 120, sign = frame < 120 ? -1 : 1;
  const u = win(i, 0, 45) * (1 - win(i, 69, 114)), w = u ** 1.27;
  const th = lerp(20, 27, u), tilt = sign * 15 * w, waist = -3 * u;
  const hips = { up, front, rot: [[x, th]] };
  const chest = { up, front, rot: [[x, th], [front, tilt]] };
  const free = sign < 0 ? 'left' : 'right', swing = shoe(free, w ** 1.18);

  // Derive height from the long leg. The working side can flex without
  // dragging the opposite heel or snapping through full extension.
  const off = bodyX([0, 0, 0], hips).hip(free);
  const dx = sign * .42 * w, dz = lerp(-.077, -.136, w);
  const r = reach(TH, SH, lerp(171, 176, u));
  const dy = swing.ankle[1] + Math.sqrt(r * r - (swing.ankle[0] - dx - off[0]) ** 2
    - (swing.ankle[2] - dz - off[2]) ** 2) - off[1];
  const pelvis = [dx, dy, dz], low = bodyX(pelvis, hips), high = bodyX(pelvis, chest, [[x, waist]]);

  function pose(s) {
    const f = s === free ? swing : shoe(s, 0);
    const H = low.hip(s), span = sub(f.ankle, H), dist = len(span);
    const axis = nrm(span), d = (TH * TH - SH * SH + dist * dist) / (2 * dist);
    const lateral = rotV(x, up, f.yaw), radius = Math.sqrt(TH * TH - d * d);
    const across = nrm(sub(lateral, mul(axis, dot(lateral, axis))));
    // Follow the shoe as the long leg turns up. On the loaded side,
    // steer the knee into the toe plane while the weight shifts across.
    const target = dot(lateral, axis) * (dist - d) / (radius * dot(lateral, across));
    const c = s === free ? 0 : u * (2 - u) * Math.max(-.64, Math.min(.64, target));
    const guide = add(mul(across, c), mul(cross(axis, across), Math.sqrt(1 - c * c)));
    const elbow = add(high.shoulder(s), [sg(s), -.85, -.22]);
    return { ...f, pole: add(H, guide), elbow };
  }
  return { u, sign, th, tilt, waist, pelvis, left: pose('left'), right: pose('right') };
}

const cycle = Array.from({ length: duration * 30 }, (_, i) => sample(i));
const at = t => cycle[Math.round(t * 30) % cycle.length];
const foot = s => ({
  mode: 'free', frame: 'world', ankle: t => at(t)[s].ankle,
  rot: [[x, t => at(t)[s].pitch], [up, t => at(t)[s].yaw]], pole: t => at(t)[s].pole,
});
// The two V6 palm surfaces differ in height by 0.76 mm. Keep their
// contact points on the top, just under 5 cm in from the near edge.
const hand = s => ({
  mode: 'free', frame: 'world', relax: 0,
  wrist: [sg(s) * .18, original.props[0].height + (s === 'left' ? .02988 : .02912), .285],
  finger: rotV(front, up, -sg(s) * 15), normal: [0, -1, 0],
  pole: t => at(t)[s].elbow, elbowTwist: sg(s) * 23,
});
const motion = build(duration, {
  pelvis: t => at(t).pelvis, hips: { up, front, rot: [[x, t => at(t).th]] },
  chest: { body: [[front, t => at(t).tilt]], waist: [[x, t => at(t).waist]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [], solve: { vars: [], reg: {} },
}, {
  depth: t => at(t).u,
  loadingRight: t => at(t).sign < 0 ? at(t).u : 0,
  loadingLeft: t => at(t).sign > 0 ? at(t).u : 0,
});

export default {
  ...original, id: 'h-table-assisted-cossack-squat-r2', revisionOf: original.id,
  alignBendPlanes: true,
  timeline: { duration, tracks: motion.tracks },
  pose: { base: motion.base, deltas: motion.deltas },
};
