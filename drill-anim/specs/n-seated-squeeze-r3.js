import source from './n-seated-squeeze-lfx1.js';

import { keys } from '../lib/home-anim.mjs';

const s = structuredClone(source);
s.id = 'n-seated-squeeze-r3';
s.revisionOf = source.id;
const b = s.pose.base;
b.pelvis[1] = .607;
// The mat rim extends 2 mm past each face. Fit both inner knees at rest.
s.props.find(p => p.role === 'yoga-block').size[0] = .146;
// One second in, five seconds held, one second out, half a second idle at each end.
const squeeze = keys([[0, 0], [.5, 0], [1.5, 1], [6.5, 1], [7.5, 0]], 8);
for (const key of s.timeline.tracks.work) key[1] = squeeze(key[0]);
s.keyFrames = [.5, 2, 7.5];
for (const [side, g] of [['left', 1], ['right', -1]]) {
  // Scale the original pole excursion and synchronize with the adductor highlight.
  const offset = g === 1 ? 0 : 3;
  for (let i = 0; i < 3; ++i) {
    const track = s.timeline.tracks['k' + (offset + i)];
    const start = track[0][1];
    const end = track.find(([t]) => t === 2)[1];
    for (const key of track) key[1] = start + .42*(end - start)*squeeze(key[0]);
  }
  const hand = b.hands[side];
  Object.assign(hand, {pole: [.32*g, .78, -.14], elbowTwist: 28*g});
  hand.touch.clear = 0;
  Object.assign(hand, {palmAt: [.14*g, .62, .30], finger: [.03*g, -.20, .98]});
  Object.assign(b.feet[side], {thighTwist: -7.6*g, kneeTwist: -8.6*g});
}
export default s;
