// Right foot planted, left knee on the side wall. The first and last
// seconds are the approach and release, with four seconds of stillness.
import old from './h-wall-hip-press-hold.js';
import { build, keys } from './_home-armfix-r1.mjs';
import { TH, SH, add, bodyX, reach } from './_fb4a-body.mjs';

const press = keys([[0, 0], [1, 1], [5, 1]], 6);
const hips = { up: [0, 1, 0], front: [0, 0, 1] };
const hip = bodyX([0, 0, 0], hips).hip('left');
const stance = [.002, .08435, 0];
const height = stance[1] + Math.sqrt(reach(TH, SH, 174) ** 2 - (stance[0] + hip[0]) ** 2);
const pelvis = [0, height - hip[1], -hip[2]];

// The outer surface of the V6 knee travels about 10 mm to the wall.
// Keep the thigh horizontal. A small inward tuck clears the shoe,
// with a forward offset that keeps the shin perpendicular to the thigh.
function lifted(t) {
  const x = .1518 + .0105 * press(t), z = Math.sqrt(TH ** 2 - x ** 2);
  const knee = [hip[0] + x, height, z];
  const dx = -.075, dz = -x * dx / z;
  const dy = -Math.sqrt(SH ** 2 - dx ** 2 - dz ** 2);
  return { knee, ankle: add(knee, [dx, dy, dz]) };
}

// The hip surface on the raised side has a different slope. Angle the
// palms independently and keep the elbows behind the plane of the wall.
function hand(sign) {
  const left = sign > 0;
  return {
    mode: 'free', frame: 'world', relax: 0,
    wrist: [left ? .1551 : -.1767, height + .169, -.058],
    finger: [left ? .177 : .130, -.68, .75], normal: [-sign, -.33, -.10],
    pole: [sign * .224, 1.13, -.42],
  };
}

const g = build(6, {
  pelvis, hips, hands: { left: hand(1), right: hand(-1) },
  feet: {
    left: {
      mode: 'free', frame: 'world',
      ankle: t => lifted(t).ankle, pole: t => lifted(t).knee,
      rot: [[[1, 0, 0], 12], [[0, 0, 1], -9], [[0, 1, 0], 18]],
    },
    right: { mode: 'free', frame: 'world', ankle: stance, pole: [stance[0], .50, .75], rot: [] },
  },
  constraints: [], solve: { vars: [], reg: {} },
}, { press });

export default {
  ...old, id: 'h-wall-hip-press-hold-r2', revisionOf: old.id, alignBendPlanes: true,
  timeline: { duration: 6, tracks: g.tracks }, pose: { base: g.base, deltas: g.deltas },
  reviewed: false, releaseEligible: false,
};
