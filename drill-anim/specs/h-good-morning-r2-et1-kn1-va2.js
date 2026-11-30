import baseline from './h-good-morning-r2-et1-kn1.js';

function behindEar(side) {
  return {
    mode: 'free',
    frame: 'chest',
    wrist: [side * 0.224315, 1.522885, -0.025963],
    finger: [-side * 0.978131, 0.191396, -0.081411],
    normal: [-side * 0.040351, -0.216673, 0.975410],
    poleUp: [side * 0.88, 1.35, -0.043906],
  };
}

export default {
  ...baseline,
  id: 'h-good-morning-r2-et1-kn1-va2',
  pose: {
    ...baseline.pose,
    base: {
      ...baseline.pose.base,
      hands: { left: behindEar(1), right: behindEar(-1) },
    },
  },
  qa: { ...baseline.qa, allowContact: [] },
};
