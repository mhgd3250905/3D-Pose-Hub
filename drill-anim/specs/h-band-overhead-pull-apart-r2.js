import original from './h-band-overhead-pull-apart.js';

// Share the palms-forward grip rotation with the forearms while
// keeping the same hands, band path behind the head and soft elbows.
const s = structuredClone(original);
s.id = 'h-band-overhead-pull-apart-r2';
s.revisionOf = original.id;
s.pose.base.hands.left.elbowTwist = -35;
s.pose.base.hands.right.elbowTwist = 35;
export default s;
