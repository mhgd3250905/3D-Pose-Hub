import original from './h-chair-tspine.js';

const spec = structuredClone(original);
spec.id = 'h-chair-tspine-r2';
const base = spec.pose.base;
// Keep the tucked toes and solve the knee targets together so the hip
// joints stay above the kneecaps through both phases of the stretch.
for (const side of ['left', 'right']) {
  base.hands[side].palmAt[1] = .4545;
  base.feet[side].at[0] = -.931;
}
for (const target of base.constraints.filter(c => c.type === 'mid')) {
  target.at[0] -= .063;
  target.at[1] = .064;
}
export default spec;
