import baseline from './n-straddle-fold-r4.js';

// Increase the knee-to-ankle reach along the mat, keeping each heel's
// height and lateral placement and both hands' brick targets.
const pose = structuredClone(baseline.pose);
for (const side of ['left', 'right']) {
  pose.base.feet[side].ankle[2] = 0.5495;
}

export default {
  ...baseline,
  id: 'n-straddle-fold-r4-va1',
  pose,
};
