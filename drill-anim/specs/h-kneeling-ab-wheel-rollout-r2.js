import rollout from './h-kneeling-ab-wheel-rollout.js';

export default {
  ...rollout,
  id: 'h-kneeling-ab-wheel-rollout-r2',
  v5: { ...rollout.v5, garmentFit: 'ab-wheel-left-waist-r1' },
};
