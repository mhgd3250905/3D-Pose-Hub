import source from './h-chair-side-sit-hip-flexor-stretch-r2.js';

const s = structuredClone(source);
s.id = 'h-chair-side-sit-hip-flexor-stretch-r3';
s.revisionOf = source.id;
const b = s.pose.base;
for (const row of s.timeline.tracks.k1) row[1] = .5774;
b.feet.left = {mode: 'free', frame: 'world', ankle: [.133, .17573, -.514], rot: [[[1, 0, 0], 78]], pole: [.12, .13, -.17]};
Object.assign(b.feet.left, {thighTwist: 2, kneeTwist: -14});
Object.assign(b.feet.right, {thighTwist: 14, kneeTwist: 4});
Object.assign(b.hands.left, {upperArmTwist: -14, elbowTwist: -28});
s.v6 = {forefoot: {left: 'pad'}};
s.timeline.tracks.pad = [[0, -78], [6, -78]];
export default s;
