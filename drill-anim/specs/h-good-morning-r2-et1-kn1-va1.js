import baseline from './h-good-morning-r2-et1-kn1.js';

// Teach the catalog's hand placement without loading the neck or crossing the rigid head.
// Hand targets follow the chest through the original hinge.
function besideHead(side) {
  return {
    mode: 'free',
    frame: 'chest',
    wrist: [side * 0.151, 1.542, -0.103],
    finger: [-side * 0.18, 0.91, -0.36],
    normal: [-side * 0.956, -0.12, -0.25],
    poleUp: [side * 0.8, 1.35, -0.48],
  };
}

export default {
  ...baseline,
  id: 'h-good-morning-r2-et1-kn1-va1',
  pose: {
    ...baseline.pose,
    base: {
      ...baseline.pose.base,
      hands: {left: besideHead(1), right: besideHead(-1)},
    },
  },
  qa: {
    ...baseline.qa,
    allowContact: ['handR|head', 'handL|head'],
  },
};
