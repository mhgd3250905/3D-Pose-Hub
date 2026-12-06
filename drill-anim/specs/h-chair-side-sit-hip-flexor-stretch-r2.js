import original from './h-chair-side-sit-hip-flexor-stretch.js';

const base = original.pose.base;

export default {
  ...original,
  pose: {
    ...original.pose,
    base: {
      ...base,
      hands: {
        ...base.hands,
        right: {
          ...base.hands.right,
          // Keep the palm target on the crest and let the forearm approach it diagonally.
          finger: [-0.46882817, -0.05233596, -0.88173754],
          normal: [-0.07554020, -0.99221020, 0.09905855],
          pole: [-0.27, 0.90, 0.26],
        },
      },
    },
  },
};
