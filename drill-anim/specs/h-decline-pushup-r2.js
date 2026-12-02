import original from './h-decline-pushup.js';

const spec = structuredClone(original);
spec.id = 'h-decline-pushup-r2';

// Leave a small reach margin for the knees throughout the press. The ankles
// then remain exactly at the prescribed targets above the stool.
for (const constraint of spec.pose.base.constraints) {
  if (constraint.type === 'reach' && constraint.limb.endsWith('Leg')) {
    constraint.angle = 175;
    constraint.weight = 8;
  }
}

export default spec;
