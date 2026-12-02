// Preserve each planted/lifted interval while increasing the accuracy of the
// planted-leg reach constraint. Leave a little knee angle so that the two-bone
// solver never has to shorten a foot target at full extension.
export function refineSupport(source, angle, weight) {
  const spec = structuredClone(source);
  spec.id += '-r2';
  for (const [index, constraint] of spec.pose.base.constraints.entries()) {
    if (constraint.type !== 'reach' || !constraint.limb.endsWith('Leg')) continue;
    constraint.angle = angle;
    constraint.weight *= weight;
    for (const delta of Object.values(spec.pose.deltas)) {
      const key = delta.constraints?.[index];
      if (key?.weight) key.weight *= weight;
    }
  }
  return spec;
}
