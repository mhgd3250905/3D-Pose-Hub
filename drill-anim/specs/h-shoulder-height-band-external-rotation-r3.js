import original from './h-shoulder-height-band-external-rotation-r2.js';

// Pin the accepted first-frame stance. The inherited leg-reach solver can settle
// to a different fore-aft pelvis position when subsequent frames reuse its state.
const base = {
  ...original.pose.base,
  pelvis: [2.3269947864099487e-12, 0.9561138107792053, -0.020735161359714056],
};
delete base.constraints;
delete base.solve;

export default {
  ...original,
  pose: { ...original.pose, base },
};
