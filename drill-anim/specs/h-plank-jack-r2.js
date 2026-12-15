// Four plank jacks, 30 frames per cycle. Keep the shoulders above the
// planted wrists. A small change in trunk inclination absorbs each landing.
import original from './h-plank-jack.js';
import { build } from '../lib/home-anim.mjs';
import { bodyX, reach, TH, SH } from './_fb3h-body.mjs';

const spec = structuredClone(original);
spec.id = 'h-plank-jack-r2';
spec.revisionOf = original.id;
const pitch = 56;
const phase = t => {
  const f = t % 1 * 30;
  const u = Math.max(0, Math.min(1, ((f % 15) - 3) / 10));
  const across = (1 - Math.cos(u * Math.PI)) / 2;
  const open = f < 15 ? across : 1 - across;
  const lift = 4 * u * (1 - u);
  const land = (1 + Math.cos(2 * Math.PI * f / 15)) / 2;
  return { open, lift, land };
};
const tilt = t => -11.2 - .8 * phase(t).land;
const hips = t => ({ up: [-1, 0, 0], front: [0, -1, 0], rot: [[[0, 0, 1], tilt(t)]] });
const pelvis = t => {
  const [x, y] = bodyX([0, 0, 0], hips(t)).shoulder('left');
  return [-x, .51319 - y, 0];
};
const hand = sign => ({
  mode: 'free', frame: 'world', wrist: [-.015, sign === 1 ? .02975 : .02899, sign * .196],
  finger: [-1, 0, 0], normal: [0, -1, 0], pole: [.26, .29, sign * .36], relax: 0,
});
// The forefoot lies flat at each contact and relaxes by eight degrees in
// flight. An extra 9 mm at the ankle compensates for the moving toe pad.
const hip = bodyX(pelvis(0), hips(0)).hip('left');
const ankle = (t, sign) => {
  const { open, lift } = phase(t);
  const [x, y, z] = hip;
  const ay = .17693 + .039 * lift, az = .084 + .15 * open;
  const knee = 172 - 7 * lift;
  const dx = Math.sqrt(reach(TH, SH, knee) ** 2 - (ay - y) ** 2 - (az - z) ** 2);
  return [x + dx, ay, sign * az];
};
const foot = sign => ({
  mode: 'free', frame: 'world', ankle: t => ankle(t, sign),
  rot: [[[1, 0, 0], pitch], [[0, 1, 0], -90]],
  pole: t => [.79, -.38, sign * (.083 + .08 * phase(t).open)],
});
const motion = build(4, {
  pelvis, hips: { ...hips(0), rot: [[[0, 0, 1], tilt]] },
  hands: { left: hand(1), right: hand(-1) },
  feet: { left: foot(1), right: foot(-1) },
  constraints: [], solve: { vars: [], reg: {} },
}, { jack: t => phase(t).open, toe: t => -pitch + 8 * phase(t).lift });
spec.pose = { base: motion.base, deltas: motion.deltas };
spec.timeline.tracks = motion.tracks;
spec.v6 = { forefoot: { left: 'toe', right: 'toe' } };
export default spec;
