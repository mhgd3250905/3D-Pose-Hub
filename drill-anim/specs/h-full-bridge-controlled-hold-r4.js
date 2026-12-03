import bridge from './h-full-bridge-controlled-hold-r3.js';

export default {
  ...bridge,
  id: 'h-full-bridge-controlled-hold-r4',
  v5: { ...bridge.v5, garmentFit: 'bridge-waist-r1' },
};
