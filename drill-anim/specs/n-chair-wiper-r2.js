import source from './n-chair-wiper-sc1-et1.js';
import { build, keys } from '../lib/home-anim.mjs';

const s = structuredClone(source);
s.id = 'n-chair-wiper-r2';
s.revisionOf = source.id;
const b = s.pose.base;
b.pelvis[1] = .607;
const drop = keys([[0, 0], [.3, 0], [1.7, 1], [2.6, 1], [3.8, 0]], 8);
for (const [side, g] of [['left', 1], ['right', -1]]) {
  // Preserve the source pole curve and timing, scaling its excursion.
  const offset = g === 1 ? 0 : 3;
  for (let i = 0; i < 3; ++i) {
    const track = s.timeline.tracks['k' + (offset + i)];
    const start = track[0][1];
    for (const key of track) key[1] = start + .72*(key[1] - start);
  }
  const hand = b.hands[side];
  Object.assign(hand, {pole: [.32*g, .78, -.14], elbowTwist: 28*g});
  hand.touch.clear = 0;
  const amount = t => drop(t - (g === 1 ? 4 : 0));
  // Roll around the medial sole edge. Keep the hand over its own thigh.
  Object.assign(b.feet[side], {
    heading: 6*g, at: t => [g*(.25 - .023*amount(t)), .44 + .0024*amount(t)],
    roll: t => 15*g*amount(t),
    thighTwist: t => g*(-14 + 39*amount(t)), kneeTwist: t => g*(-18 + 24*amount(t)),
  });
  Object.assign(hand, {
    palmAt: t => [g*(.17 - .09*amount(t)), .62, .34],
    finger: t => [g*(.03 - .21*amount(t)), -.20 - .04*amount(t), .98],
  });
}
// A small pelvic tilt keeps both sides supported as one thigh rolls in.
const shift = t => drop(t - 4)**2 - drop(t)**2;
b.pelvis = t => [0, .6075 + .0025*Math.abs(shift(t)), .06];
b.hips.rot = [[[0, 0, 1], t => .22 + 1.45*shift(t)]];
const p = build(8, b);
s.pose.base = p.base;
for (const k in p.tracks) {
  s.timeline.tracks['drop' + k] = p.tracks[k];
  s.pose.deltas['drop' + k] = p.deltas[k];
}
export default s;
