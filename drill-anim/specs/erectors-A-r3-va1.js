import baseline from './erectors-A-r3.js';

// The reverse plank keeps the original palm and heel contacts. Flex the V5
// head toward the torso so the lifted hold does not look up at the ceiling.
export default {
  ...baseline,
  id: 'erectors-A-r3-va1',
  v5: {
    ...baseline.v5,
    headFlexDeg: 24,
  },
};
