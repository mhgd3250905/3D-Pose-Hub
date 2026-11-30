import baseline from './w-bird-dog-r1.js';

const candidate = structuredClone(baseline);
candidate.id = 'w-bird-dog-r1-va1';
candidate.revisionOf = baseline.id;

// Keep the right foot's original extension direction. The full reach is
// measured from the right hip in the published V5 hold on the armfix-r2 rig.
const hip = [-0.503195, 0.443362, 0.077496];
const foot = candidate.pose.deltas.ext.feet.right;
const offset = foot.ankle.map((value, axis) => value - hip[axis]);
const scale = 0.8255 / Math.hypot(...offset);
foot.ankle = offset.map((value, axis) => hip[axis] + value * scale);

export default candidate;
