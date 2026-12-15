import old from './h-plank-alternating-arm-reach.js';
import { build } from '../lib/home-anim.mjs';
import { bodyX, reach, TH, SH } from './_fb4a-body.mjs';

// Reuse the original alternating cadence including the hold and both-hand pause.
const phase = t => old.timeline.tracks.reach[Math.round(t * 30) % 180][1];
const hips = { up: [-1, 0, 0], front: [0, -1, 0], rot: [[[0, 0, 1], -14]] };
const [sx, sy] = bodyX([0, 0, 0], hips).shoulder('left');
const pelvis = [-sx, .51319 - sy, 0];
const body = bodyX(pelvis, hips);

// The wrist follows a shoulder-centred arc with the palm facing down.
function hand(side, sign) {
  const [, y] = body.shoulder(side);
  const dy = y - (sign === 1 ? .02975 : .02899);
  const r = Math.hypot(.015, dy);
  const initial = Math.atan2(.015, dy);
  const angle = t => initial + (Math.PI / 2 - initial) * ((t < 3) === (sign === 1) ? phase(t) : 0);
  return {
    mode: 'free', frame: 'world', relax: 0,
    wrist: t => [-r * Math.sin(angle(t)), y - r * Math.cos(angle(t)), sign * .196],
    finger: [-1, 0, 0], normal: [0, -1, 0],
    elbowTwist: t => sign * (3 - 50 * (angle(t) - initial)),
    pole: t => [.26 * Math.cos(angle(t)), y - .26 * Math.sin(angle(t)), sign * .36],
  };
}

const [hx, hy, hz] = body.hip('left');
const ay = .17693, az = .228;
const ax = hx + Math.sqrt(reach(TH, SH, 174) ** 2 - (ay - hy) ** 2 - (az - hz) ** 2);
const foot = sign => ({
  mode: 'free', frame: 'world', ankle: [ax, ay, sign * az],
  rot: [[[1, 0, 0], 56], [[0, 1, 0], -90]], pole: [.79, -.38, sign * .16],
});
const motion = build(6, {
  pelvis, hips,
  hands: { left: hand('left', 1), right: hand('right', -1) },
  feet: { left: foot(1), right: foot(-1) },
  constraints: [], solve: { vars: [], reg: {} },
}, { reach: phase, hinge: () => -56 });
export default {
  ...old, id: 'h-plank-alternating-arm-reach-r2', revisionOf: old.id,
  timeline: { duration: 6, tracks: motion.tracks },
  pose: { base: motion.base, deltas: motion.deltas },
  v6: { forefoot: { left: 'hinge', right: 'hinge' } },
  props: [{ type: 'mat', at: [.36, 0, 0], size: [2.04, .66, .006] }],
  reviewed: false, releaseEligible: false,
};
