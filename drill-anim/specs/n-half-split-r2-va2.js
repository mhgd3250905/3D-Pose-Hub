import baseline from './n-half-split-r2.js';

const pose = structuredClone(baseline.pose);

// Extend the moving-leg heel forward along the floor. Keep ankle height,
// shoe rotation, pelvis path, and the original rear-leg and hand support.
pose.base.feet.right.ankle[2] = 0.7466;

export default {
  ...baseline,
  id: 'n-half-split-r2-va2',
  pose,
};
