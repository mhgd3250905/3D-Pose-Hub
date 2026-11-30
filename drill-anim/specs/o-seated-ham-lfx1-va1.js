import baseline from './o-seated-ham-lfx1.js';

const pose = structuredClone(baseline.pose);

// Extend the moving-leg heel forward along the floor. Keep ankle height,
// shoe rotation, pelvis path, and the original rear-leg and hand support.
pose.base.feet.right.ankle[2] = 0.786;

export default {
  ...baseline,
  id: 'o-seated-ham-lfx1-va1',
  pose,
};
